// MO-015 bill editor model (flows/SPL.md, ST-SPL-01..03). The draft is plain JSON (bill_draft payload,
// HO-0062): amounts are ISO minor units, people are referenced by person ID so a removal or rename never
// shifts another person's values. Positions are the order of `people` (B2: Me first when included).
import {
  CALCULATION_VERSION,
  ROUNDING_POLICY_ID,
  maxAmountMinor,
} from '../money/amount';
import {
  CURRENCY_REGISTRY_REVISION,
  getCurrency,
  moneyMetaOf,
} from '../money/currency';
import { largestRemainder } from '../money/largestRemainder';
import { personNameKey } from '../people/personName';
import type { EntityId } from '../shared/entityId';
import { err, ok, type Result } from '../shared/result';
import {
  allocateBill,
  type BillAllocation,
  type BillError,
  type BillInput,
  type ComponentInput,
  type ComponentKind,
  type Split,
} from '../split/engine';
import type { AllocationInput, BillRevisionContent } from './bill';

export const DRAFT_VERSION = 1;
export const MAX_QUANTITY = 999;

export type SplitMethod = 'equal' | 'byItem' | 'shares' | 'percent' | 'fixed';

export interface ItemSplit {
  readonly method: SplitMethod;
  /** equal / byItem: included person IDs; null = everyone (follows adds and removes). */
  readonly people: readonly string[] | null;
  /** shares: weight 0-100, percent: basis points, fixed: minor units; keyed by person ID, missing = 0. */
  readonly values: Readonly<Record<string, number>>;
}

export interface DraftItem {
  readonly key: string;
  readonly name: string;
  /** M7: integer 1-999. */
  readonly quantity: number;
  readonly unitPriceMinor: number;
  readonly split: ItemSplit;
}

export type ComponentType =
  | 'discount'
  | 'tax'
  | 'service'
  | 'delivery'
  | 'otherFee'
  | 'adjustment';
export type ComponentBasis = 'proportional' | 'equal' | 'onePerson';

export interface DraftComponent {
  readonly key: string;
  readonly type: ComponentType;
  /** Tax and service only (B4): percentage in basis points; null = amount mode. */
  readonly percentBp: number | null;
  /** Amount mode: minor units, >= 0 (an adjustment may be negative, B6). */
  readonly amountMinor: number;
  readonly beforeDiscount: boolean;
  /** Tax only: base includes the service charge (PB1, B4). */
  readonly includeService: boolean;
  readonly basis: ComponentBasis;
  /** basis onePerson. */
  readonly personId: string | null;
}

export interface DraftPerson {
  readonly id: string;
  readonly name: string;
  readonly isSelf: boolean;
  /** Not saved yet: inserted with the bill on confirm (same unit of work). */
  readonly isNew: boolean;
  /** B7: linked to exactly one saved person by name; the "Not the same person" chip shows. */
  readonly linked: boolean;
}

export interface BillEditorDraft {
  readonly v: typeof DRAFT_VERSION;
  /** IDs held from the start, so a retried confirm can never create a second bill (AGENTS.md). */
  readonly billId: string;
  readonly revisionId: string;
  readonly step: 0 | 1 | 2 | 3;
  readonly merchant: string;
  readonly occurredOn: string;
  readonly occurredTz: string;
  readonly currency: string;
  readonly note: string;
  readonly items: readonly DraftItem[];
  readonly components: readonly DraftComponent[];
  readonly people: readonly DraftPerson[];
  readonly payerId: string | null;
  /** Typed printed total (ST-RCP-03 / B6); null = not entered. */
  readonly receiptTotalMinor: number | null;
  /** Default method for new items and "Use for all items". */
  readonly defaultMethod: SplitMethod;
}

const ENGINE_KIND: Record<ComponentType, ComponentKind> = {
  discount: 'discount',
  tax: 'tax',
  service: 'service',
  delivery: 'fee',
  otherFee: 'fee',
  adjustment: 'adjustment',
};

/** B4: tax and service default to each person's items; discount too (GV-05); fees equal. */
export const defaultBasis = (type: ComponentType): ComponentBasis =>
  type === 'delivery' || type === 'otherFee' ? 'equal' : 'proportional';

export const itemGross = (i: Pick<DraftItem, 'quantity' | 'unitPriceMinor'>) =>
  i.quantity * i.unitPriceMinor;

/** Starting values when a method is picked; percent starts at an exact 100.00 % split (B5). */
export function initialSplit(
  method: SplitMethod,
  people: readonly DraftPerson[],
): ItemSplit {
  const ids = people.map(p => p.id);
  if (method === 'shares') {
    return {
      method,
      people: null,
      values: Object.fromEntries(ids.map(id => [id, 1])),
    };
  }
  if (method === 'percent' && ids.length > 0) {
    const bp = largestRemainder(
      10000n,
      ids.map(() => 1n),
    ).shares;
    return {
      method,
      people: null,
      values: Object.fromEntries(ids.map((id, i) => [id, Number(bp[i])])),
    };
  }
  return { method, people: null, values: {} };
}

function itemSplit(s: ItemSplit, people: readonly DraftPerson[]): Split {
  const value = (id: string) => s.values[id] ?? 0;
  switch (s.method) {
    case 'equal':
    case 'byItem': {
      const included = s.people == null ? null : new Set(s.people);
      return {
        method: 'equal',
        participants: people.flatMap((p, i) =>
          !included || included.has(p.id) ? [i] : [],
        ),
      };
    }
    case 'shares':
      return { method: 'shares', shares: people.map(p => value(p.id)) };
    case 'percent':
      return { method: 'percent', bp: people.map(p => value(p.id)) };
    case 'fixed':
      return { method: 'fixed', amounts: people.map(p => value(p.id)) };
  }
}

function componentSplit(
  c: DraftComponent,
  people: readonly DraftPerson[],
): Split {
  if (c.basis === 'proportional') {
    return { method: 'proportional' };
  }
  if (c.basis === 'equal') {
    return { method: 'equal', participants: people.map((_, i) => i) };
  }
  const pos = people.findIndex(p => p.id === c.personId);
  // A removed or unpicked person leaves the charge with nobody: the engine reports UNASSIGNED (B6).
  return pos < 0
    ? { method: 'equal', participants: [] }
    : { method: 'assign', participant: pos };
}

function toComponents(
  d: BillEditorDraft,
  people: readonly DraftPerson[],
): ComponentInput[] {
  return d.components.map(c => ({
    kind: ENGINE_KIND[c.type],
    amount:
      c.percentBp != null
        ? { percentBp: c.percentBp }
        : { fixed: c.amountMinor },
    ...(c.beforeDiscount ? { beforeDiscount: true } : {}),
    ...(c.type === 'tax' && c.includeService ? { includeService: true } : {}),
    split: componentSplit(c, people),
  }));
}

export function toBillInput(d: BillEditorDraft): BillInput {
  return {
    participantCount: d.people.length,
    quantum: getCurrency(d.currency)?.quantum ?? 1,
    items: d.items.map(i => ({
      net: itemGross(i),
      split: itemSplit(i.split, d.people),
    })),
    components: toComponents(d, d.people),
  };
}

export const allocateDraft = (
  d: BillEditorDraft,
): Result<BillAllocation, BillError> => allocateBill(toBillInput(d));

/**
 * Items step totals before people exist: the same amounts on two stand-in participants with every
 * split equal. Component amounts and the grand total do not depend on who pays what.
 */
export function draftTotals(
  d: BillEditorDraft,
): Result<
  { subtotal: number; components: number[]; grandTotal: number },
  BillError
> {
  const two: DraftPerson[] = [0, 1].map(i => ({
    id: `#${i}`,
    name: '',
    isSelf: false,
    isNew: true,
    linked: false,
  }));
  const everyone: ItemSplit = { method: 'equal', people: null, values: {} };
  const r = allocateBill({
    participantCount: 2,
    quantum: getCurrency(d.currency)?.quantum ?? 1,
    items: d.items.map(i => ({
      net: itemGross(i),
      split: itemSplit(everyone, two),
    })),
    components: toComponents(
      {
        ...d,
        components: d.components.map(c => ({ ...c, basis: 'equal' as const })),
      },
      two,
    ),
  });
  if (!r.ok) {
    return r;
  }
  return ok({
    subtotal: r.value.itemShares.reduce((a, s) => a + s[0] + s[1], 0),
    components: r.value.components.map(c => c.amount),
    grandTotal: r.value.grandTotal,
  });
}

/** B6 / ST-RCP-03: typed receipt total minus the computed grand total (0 = matches; null = none typed). */
export function receiptDifference(d: BillEditorDraft): number | null {
  if (d.receiptTotalMinor == null) {
    return null;
  }
  const t = draftTotals(d);
  return t.ok ? d.receiptTotalMinor - t.value.grandTotal : null;
}

export type ItemError = { code: 'QTY' } | { code: 'AMOUNT_TOO_LARGE' };

/** M7 quantity and GV-15 item gross (qty × price) limits. */
export function checkItem(
  i: Pick<DraftItem, 'quantity' | 'unitPriceMinor' | 'name'>,
  currency: string,
): ItemError | null {
  if (
    !Number.isInteger(i.quantity) ||
    i.quantity < 1 ||
    i.quantity > MAX_QUANTITY
  ) {
    return { code: 'QTY' };
  }
  const c = getCurrency(currency);
  return c && itemGross(i) > maxAmountMinor(c)
    ? { code: 'AMOUNT_TOO_LARGE' }
    : null;
}

/**
 * A14: under-allocated fixed amounts, rest split equally among everyone by largest remainder
 * (whole quanta, ties by position).
 */
export function splitRestEqually(
  d: BillEditorDraft,
  itemIndex: number,
  gapMinor: number,
): ItemSplit {
  const item = d.items[itemIndex];
  const q = BigInt(getCurrency(d.currency)?.quantum ?? 1);
  const add = largestRemainder(
    BigInt(gapMinor) / q,
    d.people.map(() => 1n),
  ).shares;
  const values = { ...item.split.values };
  d.people.forEach(
    (p, i) => (values[p.id] = (values[p.id] ?? 0) + Number(add[i] * q)),
  );
  return { ...item.split, values };
}

/** B7 display names: same-name people get "Budi", "Budi (2)" in the given order (saved first). */
export function nameIndexes(
  people: readonly { id: string; name: string }[],
): Map<string, number> {
  const seen = new Map<string, number>();
  const out = new Map<string, number>();
  for (const p of people) {
    const key = personNameKey(p.name);
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    out.set(p.id, n);
  }
  return out;
}

/** Removes a person and every value that referenced them (VC-08: equal shares recalc). */
export function removePerson(d: BillEditorDraft, id: string): BillEditorDraft {
  const drop = (s: ItemSplit): ItemSplit => {
    const values = Object.fromEntries(
      Object.entries(s.values).filter(([k]) => k !== id),
    );
    return { ...s, people: s.people?.filter(p => p !== id) ?? null, values };
  };
  return {
    ...d,
    people: d.people.filter(p => p.id !== id),
    items: d.items.map(i => ({ ...i, split: drop(i.split) })),
    components: d.components.map(c =>
      c.personId === id ? { ...c, personId: null } : c,
    ),
  };
}

export type ContentError =
  | { code: 'NO_PAYER' }
  | { code: 'CURRENCY' }
  | { code: 'NO_ITEMS' };

/** Rows for the confirmed revision (ST-SPL-04 AC1). allocationInput is what the A3 guard recomputes. */
export function toRevisionContent(
  d: BillEditorDraft,
  a: BillAllocation,
): Result<BillRevisionContent, ContentError> {
  const currency = getCurrency(d.currency);
  if (!currency) {
    return err({ code: 'CURRENCY' });
  }
  if (!d.payerId || !d.people.some(p => p.id === d.payerId)) {
    return err({ code: 'NO_PAYER' });
  }
  if (d.items.length === 0) {
    return err({ code: 'NO_ITEMS' });
  }
  const input = toBillInput(d);
  const allocationInput: AllocationInput = {
    items: input.items.map(i => ({ split: i.split })),
    components: input.components,
  };
  const id = (s: string) => s as EntityId;
  return ok({
    payerPersonId: id(d.payerId),
    totalMinor: a.grandTotal,
    money: moneyMetaOf(currency),
    merchant: d.merchant.trim(),
    note: d.note.trim(),
    occurredOn: d.occurredOn,
    occurredTz: d.occurredTz,
    roundingPolicyId: ROUNDING_POLICY_ID,
    calculationVersion: CALCULATION_VERSION,
    registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput,
    participants: d.people.map((p, position) => ({
      personId: id(p.id),
      position,
      shareMinor: a.totals[position],
    })),
    items: d.items.map((i, k) => ({
      position: k,
      label: i.name.trim(),
      quantity: i.quantity,
      grossMinor: itemGross(i),
      discountMinor: 0,
      // Zero shares are not stored; the A3 guard reads a missing share as 0.
      shares: d.people.flatMap((p, pos) =>
        a.itemShares[k][pos] === 0
          ? []
          : [{ personId: id(p.id), shareMinor: a.itemShares[k][pos] }],
      ),
    })),
  });
}

/** Payload read back from bill_draft: anything of another version or shape is ignored, never trusted. */
export function asDraft(payload: unknown): BillEditorDraft | null {
  const d = payload as Partial<BillEditorDraft> | null;
  return d &&
    d.v === DRAFT_VERSION &&
    typeof d.billId === 'string' &&
    typeof d.revisionId === 'string' &&
    Array.isArray(d.items) &&
    Array.isArray(d.people) &&
    Array.isArray(d.components)
    ? (d as BillEditorDraft)
    : null;
}
