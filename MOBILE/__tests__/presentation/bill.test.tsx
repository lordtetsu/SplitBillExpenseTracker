/**
 * MO-015 bill editor steps and Bill detail with spec testIDs, driven through AppRoot on real node:sqlite
 * repositories. Synthetic data only.
 */
import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import type { Services } from '../../src/app/container';
import { AppRoot } from '../../src/app/AppRoot';
import { I18nProvider } from '../../src/presentation/i18n';
import { sqliteServices } from '../helpers/sqliteDb';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('../../src/app/container', () => require('../helpers/fakeServices').containerMock);

type R = ReactTestRenderer.ReactTestRenderer;
const mounted: R[] = [];
afterEach(async () => {
  await ReactTestRenderer.act(async () => mounted.splice(0).forEach(m => m.unmount()));
});

async function app() {
  const s = await sqliteServices({ baseCurrency: 'IDR', r8AcknowledgedAt: 1, onboardedAt: 2, language: 'en', formatLocale: 'id-ID' });
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <I18nProvider language="en">
        <AppRoot open={async () => ({ ok: true, value: s as unknown as Services })} />
      </I18nProvider>,
    );
  });
  mounted.push(r);
  return { r, s };
}

const hosts = (r: R, id: string) => r.root.findAll(n => n.props?.testID === id && typeof n.type === 'string');
const has = (r: R, id: string) => hosts(r, id).length > 0;
const textOf = (n: ReactTestInstance): string => n.children.map(c => (typeof c === 'string' ? c : textOf(c))).join('');
const text = (r: R, id: string) => {
  const h = hosts(r, id);
  expect(h.length).toBeGreaterThan(0);
  return textOf(h[0]);
};
const disabled = (r: R, id: string) =>
  r.root.findAll(n => n.props?.testID === id && typeof n.props.onPress === 'function')[0].props.disabled === true;
async function press(r: R, id: string) {
  const t = r.root.findAll(n => n.props?.testID === id && typeof n.props.onPress === 'function')[0];
  expect(t).toBeDefined();
  await ReactTestRenderer.act(async () => {
    await t.props.onPress();
  });
}
async function type(r: R, id: string, value: string) {
  const t = r.root.findAll(n => n.props?.testID === id && typeof n.props.onChangeText === 'function')[0];
  expect(t).toBeDefined();
  await ReactTestRenderer.act(async () => t.props.onChangeText(value));
}

async function addItem(r: R, name: string, qty: string, price: string) {
  await press(r, 'bill-items-add');
  await type(r, 'item-sheet-field-name', name);
  await type(r, 'item-sheet-field-qty', qty);
  await type(r, 'item-sheet-field-unit-price', price);
  await press(r, 'item-sheet-save');
}

/** Items: Nasi goreng 2 × 25.000, Es teh 3 × 5.000; discount 5.000; service 10 %. */
async function itemsStep(r: R) {
  await press(r, 'home-quick-split-manual');
  expect(has(r, 'bill-items-screen')).toBe(true);
  expect(has(r, 'bill-items-state-empty')).toBe(true);
  expect(disabled(r, 'bill-items-continue')).toBe(true);
  expect(has(r, 'bill-items-blocked-reason')).toBe(true);
  await type(r, 'bill-items-field-merchant', 'Warung Uji');
  await addItem(r, 'Nasi goreng', '2', '25.000');
  await addItem(r, 'Es teh', '3', '5.000');
  await press(r, 'bill-items-component-add');
  await press(r, 'component-sheet-type-discount');
  await type(r, 'component-sheet-field-value', '5.000');
  await press(r, 'component-sheet-save');
  await press(r, 'bill-items-component-add');
  await press(r, 'component-sheet-type-service');
  await press(r, 'component-sheet-mode-percent');
  await type(r, 'component-sheet-field-value', '10');
  expect(text(r, 'component-sheet-amount-computed')).toBe('= IDR 6.000');
  await press(r, 'component-sheet-save');
}

describe('bill editor steps (ST-SPL-01..04)', () => {
  it('Items: validation, totals, receipt total mismatch and adjustment', async () => {
    const { r } = await app();
    await itemsStep(r);
    expect(text(r, 'bill-items-item-row-0-amount')).toBe('IDR 50.000');
    expect(text(r, 'bill-items-amount-subtotal')).toBe('IDR 65.000');
    expect(text(r, 'bill-items-component-row-0-amount')).toBe('IDR -5.000');
    expect(text(r, 'bill-items-component-row-1-amount')).toBe('IDR 6.000');
    expect(text(r, 'bill-items-amount-grand-total')).toBe('IDR 66.000');
    // Quantity 0 and extra decimals are rejected at input (M7, B1).
    await press(r, 'bill-items-add');
    await type(r, 'item-sheet-field-name', 'X');
    await type(r, 'item-sheet-field-qty', '0');
    await type(r, 'item-sheet-field-unit-price', '1,5');
    await press(r, 'item-sheet-save');
    expect(text(r, 'item-sheet-field-qty-error')).toContain('1 to 999');
    expect(text(r, 'item-sheet-field-unit-price-error')).toContain('IDR allows no decimals');
    await press(r, 'item-sheet-cancel');
    // Receipt total ≠ computed: blocked until an adjustment is added (B6).
    await type(r, 'bill-items-field-receipt-total', '66.100');
    expect(has(r, 'bill-items-state-validation')).toBe(true);
    expect(text(r, 'bill-items-amount-difference')).toBe('Difference IDR +100');
    expect(disabled(r, 'bill-items-continue')).toBe(true);
    await press(r, 'bill-items-adjust');
    await press(r, 'dialog-bill-adjust-basis-equal');
    await press(r, 'dialog-bill-adjust-confirm');
    expect(has(r, 'bill-items-state-success')).toBe(true);
    expect(text(r, 'bill-items-amount-grand-total')).toBe('IDR 66.100');
    expect(disabled(r, 'bill-items-continue')).toBe(false);
  });

  it('People, Split, Review, confirm, Bill detail and delete', async () => {
    const { r, s } = await app();
    await itemsStep(r);
    await press(r, 'bill-items-continue');
    expect(has(r, 'bill-people-screen')).toBe(true);
    expect(text(r, 'bill-people-person-row-0')).toContain('Me');
    expect(has(r, 'bill-people-state-validation')).toBe(true);
    await press(r, 'bill-people-add');
    expect(text(r, 'bill-people-field-name-error')).toContain('Enter a name');
    await type(r, 'bill-people-field-name', 'Budi');
    await press(r, 'bill-people-add');
    await type(r, 'bill-people-field-name', 'Sari');
    await press(r, 'bill-people-add');
    expect(has(r, 'bill-people-state-validation')).toBe(false);
    await press(r, 'bill-people-person-row-0-remove');
    expect(text(r, 'bill-people-person-row-0-error')).toContain('Choose a different payer');
    await press(r, 'bill-people-continue');

    expect(has(r, 'bill-split-screen')).toBe(true);
    // Everyone equal: [Me, Budi, Sari] -> 22.000 each; discount and item remainders cancel, no marker.
    expect(text(r, 'bill-split-amount-person-0')).toBe('IDR 22.000');
    expect(text(r, 'bill-split-amount-grand-total')).toBe('IDR 66.000');
    expect(has(r, 'bill-split-state-success')).toBe(true);
    // Es teh only Budi and Sari (by item).
    await press(r, 'bill-split-item-row-1');
    await press(r, 'allocation-sheet-method-by-item');
    await press(r, 'allocation-sheet-person-row-0');
    await press(r, 'allocation-sheet-save');
    expect([0, 1, 2].map(i => text(r, `bill-split-amount-person-${i}`))).toEqual(['IDR 16.923', 'IDR 24.539', 'IDR 24.538']);
    // Hand check (B3/B4): items [16.667, 24.167, 24.166]; discount [1.282, 1.859, 1.859]; service 6.000
    // proportional on net [15.385, 22.308, 22.307] -> [1.538, 2.231, 2.231]. remainderMinor: Me +1, Budi +2, Sari 0.
    expect(text(r, 'bill-split-person-row-0-rounding')).toContain('+IDR 1 rounding');
    expect(text(r, 'bill-split-person-row-1-rounding')).toContain('+IDR 2 rounding');
    expect(has(r, 'bill-split-person-row-2-rounding')).toBe(false);
    expect(text(r, 'bill-split-rounding-note')).toContain(': Me and Budi.');
    // Percent 50 + 49,99 -> blocked with the signed gap (B5).
    await press(r, 'bill-split-item-row-0');
    await press(r, 'allocation-sheet-method-percent');
    await type(r, 'allocation-sheet-person-row-0-field-percent', '50');
    await type(r, 'allocation-sheet-person-row-1-field-percent', '49,99');
    await type(r, 'allocation-sheet-person-row-2-field-percent', '0');
    expect(text(r, 'allocation-sheet-amount-remaining')).toBe('Remaining 0,01 %');
    await press(r, 'allocation-sheet-save');
    expect(has(r, 'bill-split-state-validation')).toBe(true);
    expect(text(r, 'bill-split-footer-message')).toContain('Remaining 0,01 %');
    expect(has(r, 'bill-split-item-row-0-error')).toBe(true);
    expect(disabled(r, 'bill-split-continue')).toBe(true);
    await press(r, 'bill-split-item-row-0');
    await press(r, 'allocation-sheet-method-equal');
    await press(r, 'allocation-sheet-save');
    await press(r, 'bill-split-continue');

    expect(has(r, 'bill-review-screen')).toBe(true);
    expect(text(r, 'bill-review-amount-person-1')).toBe('IDR 24.539');
    expect(text(r, 'bill-review-person-row-1-amount-subtotal')).toBe('IDR 24.167');
    expect(text(r, 'bill-review-person-row-1-amount-discount')).toBe('IDR -1.859');
    expect(text(r, 'bill-review-person-row-1-amount-fees')).toBe('IDR 2.231');
    expect(text(r, 'bill-review-sum-check')).toBe('Shares add up to IDR 66.000');
    await press(r, 'bill-review-confirm');

    expect(has(r, 'bill-detail-screen')).toBe(true);
    expect(text(r, 'bill-detail-amount-grand-total')).toBe('IDR 66.000');
    expect(text(r, 'bill-detail-person-row-2-amount-share')).toBe('IDR 24.538');
    expect(await s.repos.billDraft.get()).toBeNull();
    await press(r, 'bill-detail-more');
    expect(disabled(r, 'bill-detail-delete')).toBe(false);
    await press(r, 'bill-detail-delete');
    expect(has(r, 'dialog-bill-delete')).toBe(true);
    await press(r, 'dialog-bill-delete-confirm');
    expect(await s.repos.bills.listLive()).toHaveLength(0);
    expect(await s.count('person')).toBe(3);
  });

  it('a stored draft offers Continue / Discard on the split entry (HO-0062)', async () => {
    const { r, s } = await app();
    await itemsStep(r);
    // Autosave is debounced; wait for it.
    await ReactTestRenderer.act(() => new Promise(res => setTimeout(res, 700)));
    expect((await s.repos.billDraft.get())?.payload).toMatchObject({ merchant: 'Warung Uji' });
    await press(r, 'appbar-back');
    await press(r, 'tab-split');
    expect(has(r, 'receipt-source-state-draft')).toBe(true);
    await press(r, 'receipt-source-draft-continue');
    expect(text(r, 'bill-items-amount-grand-total')).toBe('IDR 66.000');
  });
});
