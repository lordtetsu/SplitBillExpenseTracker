/**
 * Forward-only schema migrations (ADR-MO-004). Never edit a shipped migration; append a new one.
 * Conventions (ADR-MO-002 Decision 9, REVIEW-MONEY_RULES-B7):
 * - id: client UUIDv4 TEXT (C1). rev starts at 1, +1 per mutation (C2). schema_version per entity type.
 * - created_at / updated_at / deleted_at: UTC epoch milliseconds (INTEGER).
 * - deleted_at = tombstone (C4); reads filter it. Hard delete only via "Delete all data" (file wipe).
 * - Money rows store currency + iso_exponent + app_digits as saved (MONEY_RULES B1, C-1b).
 *   amount_minor is an ISO-minor integer, 0..MAX_AMOUNT_MINOR (10^15 - 1).
 * - Immutable rows (bill_revision, bill_participant, payment_event) are guarded by triggers (C3, C5).
 */
export interface Migration {
  readonly version: number;
  readonly name: string;
  readonly statements: readonly string[];
}

const SYNC_COLS = `
  rev INTEGER NOT NULL DEFAULT 1 CHECK (rev >= 1),
  schema_version INTEGER NOT NULL CHECK (schema_version >= 1),
  created_at INTEGER NOT NULL CHECK (typeof(created_at) = 'integer'),
  updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer')`;

const ID_COL = `id TEXT PRIMARY KEY NOT NULL CHECK (length(id) = 36)`;

const MONEY_META = `
  currency TEXT NOT NULL CHECK (length(currency) = 3 AND currency = upper(currency)),
  iso_exponent INTEGER NOT NULL CHECK (iso_exponent BETWEEN 0 AND 4),
  app_digits INTEGER NOT NULL CHECK (app_digits BETWEEN 0 AND iso_exponent)`;

const amount = (col: string) =>
  `${col} INTEGER NOT NULL CHECK (typeof(${col}) = 'integer' AND ${col} BETWEEN 0 AND 999999999999999)`;

const immutable = (table: string) => [
  `CREATE TRIGGER ${table}_no_update BEFORE UPDATE ON ${table} BEGIN SELECT RAISE(ABORT, 'IMMUTABLE_ROW'); END`,
  `CREATE TRIGGER ${table}_no_delete BEFORE DELETE ON ${table} BEGIN SELECT RAISE(ABORT, 'IMMUTABLE_ROW'); END`,
];

const m001: Migration = {
  version: 1,
  name: 'initial_skeleton',
  statements: [
    `CREATE TABLE app_meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL) WITHOUT ROWID`,

    // K1: Me is an ordinary person row with a random UUID and is_self = 1 (never a constant ID).
    // K3: names live here only; participants reference person_id and "(2)" suffixes are display-only.
    `CREATE TABLE person (
      ${ID_COL},
      is_self INTEGER NOT NULL DEFAULT 0 CHECK (is_self IN (0, 1)),
      display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 200),
      ${SYNC_COLS},
      deleted_at INTEGER)`,
    `CREATE UNIQUE INDEX person_single_self ON person (is_self) WHERE is_self = 1 AND deleted_at IS NULL`,
    `CREATE TRIGGER person_self_keep BEFORE UPDATE OF is_self, deleted_at ON person
      WHEN OLD.is_self = 1 AND (NEW.is_self <> 1 OR NEW.deleted_at IS NOT NULL)
      BEGIN SELECT RAISE(ABORT, 'SELF_IMMUTABLE'); END`,
    `CREATE TRIGGER person_no_delete BEFORE DELETE ON person BEGIN SELECT RAISE(ABORT, 'USE_TOMBSTONE'); END`,

    // Personal expense/income (money row).
    `CREATE TABLE txn (
      ${ID_COL},
      kind TEXT NOT NULL CHECK (kind IN ('expense', 'income')),
      ${amount('amount_minor')},
      ${MONEY_META},
      occurred_on TEXT NOT NULL CHECK (occurred_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
      occurred_tz TEXT NOT NULL,
      ${SYNC_COLS},
      deleted_at INTEGER)`,
    `CREATE INDEX txn_live_by_date ON txn (occurred_on) WHERE deleted_at IS NULL`,

    `CREATE TABLE bill (
      ${ID_COL},
      ${SYNC_COLS},
      deleted_at INTEGER)`,

    // C3: business revision (bill_revision) is a new immutable row; sync `rev` stays 1 on it.
    `CREATE TABLE bill_revision (
      ${ID_COL},
      bill_id TEXT NOT NULL REFERENCES bill (id),
      bill_revision INTEGER NOT NULL CHECK (bill_revision >= 1),
      payer_person_id TEXT NOT NULL REFERENCES person (id),
      ${amount('total_minor')},
      ${MONEY_META},
      rounding_policy_id TEXT NOT NULL,
      calculation_version INTEGER NOT NULL,
      registry_version INTEGER NOT NULL,
      ${SYNC_COLS},
      UNIQUE (bill_id, bill_revision))`,
    ...immutable('bill_revision'),

    // Shares inherit currency/iso_exponent/app_digits from their revision snapshot (MONEY_RULES B1).
    `CREATE TABLE bill_participant (
      ${ID_COL},
      bill_revision_id TEXT NOT NULL REFERENCES bill_revision (id),
      person_id TEXT NOT NULL REFERENCES person (id),
      ${amount('share_minor')},
      ${SYNC_COLS},
      UNIQUE (bill_revision_id, person_id))`,
    ...immutable('bill_participant'),

    // C5: insert-only ledger events; corrections are reversal events.
    `CREATE TABLE payment_event (
      ${ID_COL},
      bill_id TEXT NOT NULL REFERENCES bill (id),
      payer_person_id TEXT NOT NULL REFERENCES person (id),
      payee_person_id TEXT NOT NULL REFERENCES person (id),
      ${amount('amount_minor')},
      ${MONEY_META},
      occurred_at INTEGER NOT NULL,
      reverses_event_id TEXT REFERENCES payment_event (id),
      ${SYNC_COLS},
      CHECK (rev = 1),
      CHECK (payer_person_id <> payee_person_id))`,
    `CREATE INDEX payment_event_by_bill ON payment_event (bill_id)`,
    ...immutable('payment_event'),

    // HO-0062: one open bill draft, device-local, never synced or reported.
    `CREATE TABLE bill_draft (
      ${ID_COL},
      slot INTEGER NOT NULL DEFAULT 1 UNIQUE CHECK (slot = 1),
      bill_id TEXT REFERENCES bill (id),
      payload TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL)`,
  ],
};

// MO-011: bill details, participant positions, items and item shares. Child rows inherit the
// revision's currency/iso_exponent/app_digits snapshot (MONEY_RULES B1). Column defaults exist only
// because SQLite needs them for ADD COLUMN; they fill pre-002 debug rows, never new ones.
const m002: Migration = {
  version: 2,
  name: 'bill_items_and_details',
  statements: [
    `INSERT INTO app_meta (key, value) VALUES ('currency_registry_version', 'iso4217-2026-09-17+app-1')`,

    `ALTER TABLE bill_revision ADD COLUMN merchant TEXT NOT NULL DEFAULT '' CHECK (length(merchant) <= 200)`,
    `ALTER TABLE bill_revision ADD COLUMN note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 2000)`,
    `ALTER TABLE bill_revision ADD COLUMN occurred_on TEXT NOT NULL DEFAULT '1970-01-01'
      CHECK (occurred_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')`,
    `ALTER TABLE bill_revision ADD COLUMN occurred_tz TEXT NOT NULL DEFAULT 'UTC'`,
    // Engine input that is not normalised below (item split specs, components). Positions only, no names.
    `ALTER TABLE bill_revision ADD COLUMN allocation_input TEXT NOT NULL DEFAULT 'null'`,
    `CREATE INDEX bill_revision_by_date ON bill_revision (occurred_on)`,

    // Engine position (B2). Backfill pre-002 rows in insert order; the immutability trigger is
    // lifted only inside this migration's transaction and recreated unchanged.
    `ALTER TABLE bill_participant ADD COLUMN position INTEGER NOT NULL DEFAULT 0 CHECK (position BETWEEN 0 AND 19)`,
    'DROP TRIGGER bill_participant_no_update',
    `UPDATE bill_participant SET position = (SELECT count(*) FROM bill_participant p
      WHERE p.bill_revision_id = bill_participant.bill_revision_id AND p.rowid < bill_participant.rowid)`,
    immutable('bill_participant')[0],
    `CREATE UNIQUE INDEX bill_participant_position ON bill_participant (bill_revision_id, position)`,
    `CREATE INDEX bill_participant_by_person ON bill_participant (person_id)`,

    `CREATE TABLE bill_item (
      ${ID_COL},
      bill_revision_id TEXT NOT NULL REFERENCES bill_revision (id),
      position INTEGER NOT NULL CHECK (position >= 0),
      label TEXT NOT NULL CHECK (length(label) <= 200),
      quantity INTEGER NOT NULL CHECK (typeof(quantity) = 'integer' AND quantity BETWEEN 1 AND 999),
      ${amount('gross_minor')},
      ${amount('discount_minor')},
      ${SYNC_COLS},
      CHECK (discount_minor <= gross_minor),
      UNIQUE (bill_revision_id, position))`,
    ...immutable('bill_item'),

    `CREATE TABLE bill_item_share (
      ${ID_COL},
      bill_item_id TEXT NOT NULL REFERENCES bill_item (id),
      person_id TEXT NOT NULL REFERENCES person (id),
      ${amount('share_minor')},
      ${SYNC_COLS},
      UNIQUE (bill_item_id, person_id))`,
    ...immutable('bill_item_share'),
  ],
};

// MO-054/MO-013: device preferences live in the vault DB (one row), never in AsyncStorage.
// onboarded_at implies the R8 ack and a base currency (ONB §1 step 4).
const m003: Migration = {
  version: 3,
  name: 'preferences',
  statements: [
    `CREATE TABLE preferences (
      slot INTEGER PRIMARY KEY NOT NULL CHECK (slot = 1),
      base_currency TEXT CHECK (base_currency IS NULL OR (length(base_currency) = 3 AND base_currency = upper(base_currency))),
      r8_acknowledged_at INTEGER CHECK (r8_acknowledged_at IS NULL OR typeof(r8_acknowledged_at) = 'integer'),
      onboarded_at INTEGER CHECK (onboarded_at IS NULL OR typeof(onboarded_at) = 'integer'),
      updated_at INTEGER NOT NULL CHECK (typeof(updated_at) = 'integer'),
      CHECK (onboarded_at IS NULL OR (base_currency IS NOT NULL AND r8_acknowledged_at IS NOT NULL)))`,
  ],
};

const LOCAL_DATE_GLOB = `'[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'`;

// MO-059 / BE-006 F1 (MONEY_RULES G-7): a payment stores the local date and the device's IANA zone at
// entry, like txn and bill_revision. ADD COLUMN cannot drop its default, so the columns default to ''
// and an insert trigger refuses any new row without a valid date and zone (new rows: NOT NULL + GLOB).
// Backfill of existing rows (pre-004 debug rows only; no user data exists before v1.0): the UTC
// calendar date of occurred_at, zone 'UTC'. That is the true date of the instant in the zone it
// names; the device zone at entry was never recorded, so none is invented. The immutability trigger
// is lifted only inside this migration's transaction and recreated unchanged (same pattern as m002).
const m004: Migration = {
  version: 4,
  name: 'payment_local_date',
  statements: [
    `ALTER TABLE payment_event ADD COLUMN occurred_on TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE payment_event ADD COLUMN occurred_tz TEXT NOT NULL DEFAULT ''`,
    'DROP TRIGGER payment_event_no_update',
    `UPDATE payment_event SET occurred_on = date(occurred_at / 1000, 'unixepoch'), occurred_tz = 'UTC'`,
    immutable('payment_event')[0],
    `CREATE TRIGGER payment_event_local_date BEFORE INSERT ON payment_event
      WHEN NEW.occurred_on NOT GLOB ${LOCAL_DATE_GLOB} OR length(NEW.occurred_tz) NOT BETWEEN 1 AND 64
      BEGIN SELECT RAISE(ABORT, 'PAYMENT_LOCAL_DATE'); END`,
    `CREATE INDEX payment_event_by_date ON payment_event (occurred_on)`,
  ],
};

// MO-014 / MO-013: categories (ST-EXP-02), transaction category + note (ST-EXP-01 AC3), and the four
// remaining preferences (ST-ONB-02). A default category has default_key (label translated by key,
// AC1) and no name until the user renames it. txn.category_id is NULL only on pre-005 rows; the
// save use case requires it. Preference NULL = follow the device / locale default.
const m005: Migration = {
  version: 5,
  name: 'categories_note_preferences',
  statements: [
    `CREATE TABLE category (
      ${ID_COL},
      kind TEXT NOT NULL CHECK (kind IN ('expense', 'income')),
      name TEXT CHECK (name IS NULL OR length(name) BETWEEN 1 AND 40),
      default_key TEXT CHECK (default_key IS NULL OR length(default_key) BETWEEN 1 AND 40),
      archived_at INTEGER CHECK (archived_at IS NULL OR typeof(archived_at) = 'integer'),
      ${SYNC_COLS},
      deleted_at INTEGER,
      CHECK (name IS NOT NULL OR default_key IS NOT NULL))`,
    `CREATE INDEX category_live ON category (kind) WHERE deleted_at IS NULL`,
    `ALTER TABLE txn ADD COLUMN category_id TEXT REFERENCES category (id)`,
    `ALTER TABLE txn ADD COLUMN note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 2000)`,
    `ALTER TABLE preferences ADD COLUMN language TEXT CHECK (language IS NULL OR length(language) BETWEEN 2 AND 16)`,
    `ALTER TABLE preferences ADD COLUMN format_locale TEXT CHECK (format_locale IS NULL OR length(format_locale) BETWEEN 2 AND 16)`,
    `ALTER TABLE preferences ADD COLUMN time_zone TEXT CHECK (time_zone IS NULL OR length(time_zone) BETWEEN 1 AND 64)`,
    `ALTER TABLE preferences ADD COLUMN week_start INTEGER CHECK (week_start IS NULL OR week_start BETWEEN 1 AND 7)`,
  ],
};

// MO-016 (ST-SET-01/02, R4): an optional evidence note on a payment, the link from a correction's new
// payment to the event it corrects (history label), and at most one reversal per event (A20 / idempotent
// corrections). ADD COLUMN only: existing rows get '' and NULL, so the immutability trigger stays.
const m006: Migration = {
  version: 6,
  name: 'payment_note_correction',
  statements: [
    `ALTER TABLE payment_event ADD COLUMN note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 2000)`,
    `ALTER TABLE payment_event ADD COLUMN corrects_event_id TEXT REFERENCES payment_event (id)`,
    `CREATE UNIQUE INDEX payment_event_one_reversal ON payment_event (reverses_event_id)
      WHERE reverses_event_id IS NOT NULL`,
  ],
};

// MO-077 (REVIEW-MIGRATION-004-006 R1): DB backstop for payment links, so a write path that skips the
// use case (v1.3 remote apply) cannot store a second correction or a mis-shaped link. Rows are immutable,
// so a bad link could never be repaired. A reversal mirrors its target (same bill, people, amount, money
// meta) and never targets a reversal; a correction keeps the target's bill, people and money meta.
const linkTarget = (col: string, sameAmount: boolean) => `NOT EXISTS (
      SELECT 1 FROM payment_event o WHERE o.id = NEW.${col} AND o.reverses_event_id IS NULL
        AND o.bill_id = NEW.bill_id AND o.payer_person_id = NEW.payer_person_id
        AND o.payee_person_id = NEW.payee_person_id${sameAmount ? ' AND o.amount_minor = NEW.amount_minor' : ''}
        AND o.currency = NEW.currency AND o.iso_exponent = NEW.iso_exponent AND o.app_digits = NEW.app_digits)`;
const m007: Migration = {
  version: 7,
  name: 'payment_link_shape',
  statements: [
    `CREATE UNIQUE INDEX payment_event_one_correction ON payment_event (corrects_event_id)
      WHERE corrects_event_id IS NOT NULL`,
    `CREATE TRIGGER payment_event_link_shape BEFORE INSERT ON payment_event
      WHEN (NEW.reverses_event_id IS NOT NULL AND NEW.corrects_event_id IS NOT NULL)
        OR (NEW.reverses_event_id IS NOT NULL AND ${linkTarget('reverses_event_id', true)})
        OR (NEW.corrects_event_id IS NOT NULL AND ${linkTarget('corrects_event_id', false)})
      BEGIN SELECT RAISE(ABORT, 'PAYMENT_LINK'); END`,
  ],
};

export const MIGRATIONS: readonly Migration[] = [m001, m002, m003, m004, m005, m006, m007];
