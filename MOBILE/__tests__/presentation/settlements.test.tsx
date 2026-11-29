/**
 * MO-016 Settlements, Record payment and Bill detail payments with spec testIDs, driven through AppRoot on
 * real node:sqlite repositories (ST-SET-01..03). Synthetic data only.
 */
import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import type { Services } from '../../src/app/container';
import { AppRoot } from '../../src/app/AppRoot';
import { confirmBill, newDraft } from '../../src/application/bills';
import type { EntityId } from '../../src/domain/shared/entityId';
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

/** MO-015 shape: Rp300.000 equal [Me, Budi, Sari], Me paid → each owes Rp100.000. */
async function seedBill(s: Awaited<ReturnType<typeof sqliteServices>>) {
  const d = await newDraft(s, { currency: 'IDR', today: '2023-11-14', timeZone: 'Asia/Jakarta', meName: 'Me' });
  const people = [
    ...d.people,
    ...['Budi', 'Sari'].map(name => ({ id: s.ids.newId() as string, name, isSelf: false, isNew: true, linked: false })),
  ];
  await ReactTestRenderer.act(async () => {
    const r = await confirmBill(s, {
      ...d,
      people,
      merchant: 'Warung Uji',
      items: [{ key: 'i', name: 'Makan', quantity: 1, unitPriceMinor: 30_000_000, split: { method: 'equal', people: null, values: {} } }],
    });
    expect(r.ok).toBe(true);
  });
}

describe('Settlements and payments (ST-SET-01..03)', () => {
  it('empty state offers the split entry', async () => {
    const { r } = await app();
    await press(r, 'tab-settlements');
    expect(has(r, 'settlements-screen')).toBe(true);
    expect(has(r, 'settlements-state-empty')).toBe(true);
    expect(has(r, 'settlements-split-bill')).toBe(true);
  });

  it('record partial, overpay with confirm, correct to 0; balances update in place', async () => {
    const { r, s } = await app();
    await seedBill(s);
    await press(r, 'tab-settlements');
    expect(text(r, 'settlements-currency-row-0-amount-owed-to-you')).toBe('IDR 200.000');
    expect(text(r, 'settlements-currency-row-0-amount-you-owe')).toBe('IDR 0');
    expect(text(r, 'settlements-person-row-0')).toContain('Budi owes you IDR 100.000');
    expect(text(r, 'settlements-person-row-0-status')).toContain('Unpaid');

    // Partial payment from Budi.
    await press(r, 'settlements-person-row-0-expand');
    await press(r, 'settlements-person-row-0-bill-row-0-record');
    expect(has(r, 'record-payment-screen')).toBe(true);
    expect(text(r, 'record-payment-disclaimer')).toContain('does not move or transfer money');
    expect(text(r, 'record-payment-field-currency')).toBe('IDR');
    expect(text(r, 'record-payment-amount-outstanding')).toBe('IDR 100.000');
    expect(text(r, 'record-payment-pay-full')).toContain('Full amount (IDR 100.000)');
    // Validation: 0 and a future date (A19).
    await type(r, 'record-payment-field-amount', '0');
    await type(r, 'record-payment-field-date', '2099-01-01');
    await press(r, 'record-payment-save');
    expect(has(r, 'record-payment-state-validation')).toBe(true);
    expect(text(r, 'record-payment-field-amount-error')).toContain('Amount must be more than 0');
    expect(text(r, 'record-payment-field-date-error')).toContain("The date can't be in the future");
    await type(r, 'record-payment-field-date', '2023-11-14');
    await type(r, 'record-payment-field-amount', '40.000');
    await type(r, 'record-payment-field-note', 'transfer');
    await press(r, 'record-payment-save');
    expect(text(r, 'snackbar')).toContain('Payment recorded');
    expect(text(r, 'settlements-currency-row-0-amount-owed-to-you')).toBe('IDR 160.000');
    expect(text(r, 'settlements-person-row-0-status')).toContain('Partly paid');

    // Sari pays in full via the chip.
    await press(r, 'settlements-person-row-1-expand');
    await press(r, 'settlements-person-row-1-bill-row-0-record');
    await press(r, 'record-payment-pay-full');
    await press(r, 'record-payment-save');
    expect(text(r, 'settlements-currency-row-0-amount-owed-to-you')).toBe('IDR 60.000');

    // Overpay from Budi: confirm dialog, then OVERPAID 20.000 with no credit.
    await press(r, 'settlements-person-row-0-expand');
    await press(r, 'settlements-person-row-0-bill-row-0-record');
    await type(r, 'record-payment-field-amount', '80.000');
    await press(r, 'record-payment-save');
    expect(has(r, 'dialog-payment-overpay')).toBe(true);
    expect(text(r, 'dialog-payment-overpay')).toContain('overpaid by IDR 20.000');
    await press(r, 'dialog-payment-overpay-confirm');
    expect(text(r, 'settlements-currency-row-0-amount-owed-to-you')).toBe('IDR 0');
    expect(has(r, 'settlements-state-success')).toBe(false);

    // By bill → Bill detail: progress, people, history; reverse Budi's 80.000.
    await press(r, 'settlements-view-bill');
    await press(r, 'settlements-bill-row-0');
    expect(has(r, 'bill-detail-screen')).toBe(true);
    expect(text(r, 'bill-detail-person-row-1-status')).toContain('Overpaid IDR 20.000');
    expect(text(r, 'bill-detail-person-row-1-amount-paid')).toBe('IDR 120.000');
    expect(text(r, 'bill-detail-person-row-2-status')).toContain('Paid');
    expect(has(r, 'bill-detail-person-row-2-record')).toBe(false);
    expect(text(r, 'bill-detail-event-row-0-amount')).toBe('IDR 80.000');
    await press(r, 'bill-detail-event-row-0-correct');
    expect(has(r, 'record-payment-correct-screen')).toBe(true);
    expect(text(r, 'record-payment-amount-original')).toBe('IDR 80.000');
    await type(r, 'record-payment-field-amount', '0');
    await press(r, 'record-payment-save');
    expect(text(r, 'snackbar')).toContain('Payment corrected');
    expect(text(r, 'bill-detail-event-row-0')).toContain('Reversal of IDR 80.000');
    expect(text(r, 'bill-detail-event-row-1-status')).toContain('Reversed');
    expect(has(r, 'bill-detail-event-row-0-correct')).toBe(false);
    expect(has(r, 'bill-detail-event-row-1-correct')).toBe(false);
    expect(text(r, 'bill-detail-person-row-1-status')).toContain('Partly paid');
    expect(text(r, 'bill-detail-person-row-1-amount-outstanding')).toBe('IDR 60.000');
    // Payments exist: delete stays blocked (ST-SPL-04 AC5).
    await press(r, 'bill-detail-more');
    expect(has(r, 'bill-detail-delete-reason')).toBe(true);
    expect(await s.count('payment_event')).toBe(4);
    expect(await s.count('txn')).toBe(0);
  });

  it('the payer is never a From option (self-payment impossible by construction)', async () => {
    const { r, s } = await app();
    await seedBill(s);
    const bill = (await s.repos.bills.listLive())[0];
    await press(r, 'tab-settlements');
    await press(r, 'settlements-view-bill');
    await press(r, 'settlements-bill-row-0');
    await press(r, 'bill-detail-person-row-1-record');
    const options = r.root
      .findAll(n => typeof n.props?.testID === 'string' && /^record-payment-field-from-row-\d+$/.test(n.props.testID) && typeof n.type === 'string')
      .map(n => textOf(n).replace(/[^\x20-\x7E]/g, ''));
    expect(options).toEqual(['Budi', 'Sari']);
    expect(text(r, 'record-payment-to')).toBe('Me');
    expect(bill.billId as EntityId).toBeTruthy();
  });
});
