# Review: MONEY_RULES B7 (local People list) vs v1.3 guest merge and v1.4 friend linking

- **Handoff:** HO-0055 (lt-product-manager → lt-backend-engineer) · re: BE-006 · **Reviewer:** lt-backend-engineer · **Date:** 2026-11-20
- **Reviewed:** `DOCS/TEAM/product/MONEY_RULES.md` B7; against `DOCS/DATA_MODEL_AND_MIGRATION_PLAN.md` (participant, friend_link, guest merge baseline), `DOCS/ACCOUNTS_FRIENDS_CONTACTS_ASSIGNMENT.md`, `MOBILE/decisions/ADR-MO-002-architecture.md` Decision 9 (C1–C7), `MOBILE/decisions/REVIEW-MONEY_RULES.md` (B7 row, C-4).
- **Must land before:** MO-010/MO-011 freeze the schema.

## Verdict: AGREE, with 3 schema clarifications (no rule change, no golden-vector change)

Stable person IDs are exactly what v1.3 merge and v1.4 linking need. Name-only matching would make both impossible. The three points below only pin down how B7 is stored, so v1.3/v1.4 need additive migrations and no remodel.

| B7 rule | Verdict | v1.3 guest merge | v1.4 friend linking |
|---|---|---|---|
| Stable local person ID | Agree | UUIDv4 (C1) → exact-ID auto-merge is safe; no cross-device collisions | Link is added *to* the person; ID never replaced by email or account ID |
| "Me" is fixed | Agree, **clarify (K1)** | Two devices each have their own Me → needs a merge rule | Me binds to the signed-in account, not to a friend link |
| Rename changes the name everywhere | Agree, **clarify (K3)** | Rename is a person-field edit, synced like any field | Local name is the owner's private alias; shared bills carry a snapshot |
| No delete if referenced | Agree | Merge (K2) is the only way two people become one; history is not rewritten | Unlinking or a friend's account deletion leaves the person and history |
| Settlements group by person ID, per currency | Agree | After v1.3, group by the **canonical** ID (follow the K2 redirect) | Unchanged |
| Same person not twice in one bill | Agree | A merge of two people who appear in the **same bill revision** is refused | Linking two people to one account → offer merge, same refusal rule |
| Name normalisation for matching | Agree | Local only. The server never sees names (E2EE) and never matches people by name | Server matching is by verified Google identity/email at invite time only (AGENTS.md) |

## K1 · "Me" is a flag, not a constant ID (schema ask for MO-010)

- Store Me as an ordinary person row with a **random UUIDv4** and `is_self INTEGER NOT NULL DEFAULT 0`, plus a partial unique index: one `is_self = 1` row per vault (excluding tombstones). Me cannot be deleted or un-flagged.
- Do **not** use a well-known constant ID for Me. Participant IDs must be stable and global (ACCOUNTS §"ID kanonik", line 87): in v1.4 a shared bill carries the sender's participant IDs to the recipient, and a constant Me ID would collide with the recipient's own Me.
- v1.3 merge rule (decided now so v1.0 data fits it): when a guest vault merges into an account that already has a Me, the incoming Me is merged into the existing Me via K2. This is the one merge that happens automatically; it is shown in the merge summary.

## K2 · Person merge = redirect, never a rewrite (v1.3, additive)

- v1.3 adds a nullable `merged_into_person_id` (forward-compatible nullable column; **not needed in v1.0**). The merged row gets a tombstone (C4) and the redirect. Bill revisions and payment events keep the old person ID (C5, no history rewrite); reads resolve to the canonical ID.
- Guest merge baseline (DATA_MODEL): exact-ID matches merge automatically; a same-normalised-name pair across vaults is a **suggestion in the review queue**, never automatic (B7's own "two Budis" reason).
- Refuse a merge when both people appear in the same bill revision.
- Low-cost seam for v1.0 (recommended, not required): Settlements reads person identity through one repository/domain function, so v1.3 only changes that function to follow the redirect.

## K3 · Names: where they live and what is a snapshot

- Bill participants reference `person_id` (FK). Do not copy the name onto the participant row as identity. "Budi (2)" is computed at display time and never stored.
- v1.4: when a bill is shared, the payload carries a **display-name snapshot** per participant, because the sender's local name is a private alias the recipient must not depend on and later renames must not change what was sent. Local rename never edits a sent snapshot.
- Sync conflict on a rename (v1.3): a display name is not a financial fact, so a deterministic per-field rule (higher `rev`, then later `updated_at`, then device ID) is acceptable and is not covered by the no-last-write-wins rule. **PM to confirm** (HO in cycle report).

## v1.4 friend linking fit

- Link stored in the owner's encrypted vault on the person (`friend_link` reference), never in server plaintext. The server sees an account ID only on an obligation/assignment after secure matching (DATA_MODEL line 64).
- At most one live person per linked account per vault. Linking a second person to the same account offers a merge (K2).
- Unlink or block removes the link state only; person, bills and ledger stay (ACCOUNTS rule 8).

## Asks

1. **Mobile (MO-010):** K1 columns/index; participant → `person_id` FK; no stored "(2)" suffix; no name-as-identity on participant rows. BE-006 checks these column by column.
2. **PM:** add to B7 one sentence: "Me is one person per vault, marked by a flag, not a fixed ID". Add a v1.3 story "merge two people" (K2: redirect, refused when they share a bill revision) and confirm K3 rename-conflict rule.
