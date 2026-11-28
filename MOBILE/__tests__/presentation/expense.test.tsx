/**
 * MO-014 / MO-013 screens with spec testIDs, driven through AppRoot on real node:sqlite repositories.
 * Synthetic data only.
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

async function app(prefs = {}) {
  const services = (await sqliteServices({ baseCurrency: 'IDR', r8AcknowledgedAt: 1, onboardedAt: 2, ...prefs })) as unknown as Services;
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <I18nProvider language="en">
        <AppRoot open={async () => ({ ok: true, value: services })} />
      </I18nProvider>,
    );
  });
  mounted.push(r);
  return r;
}

const hosts = (r: R, id: string) => r.root.findAll(n => n.props?.testID === id && typeof n.type === 'string');
const has = (r: R, id: string) => hosts(r, id).length > 0;
const textOf = (n: ReactTestInstance): string =>
  n.children.map(c => (typeof c === 'string' ? c : textOf(c))).join('');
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

/** Adds an expense through the form; leaves the form on success. */
async function addExpense(r: R, amount: string, category: string | null) {
  await press(r, 'home-quick-add');
  await type(r, 'transaction-form-field-amount', amount);
  if (category) {
    await press(r, 'transaction-form-category-add');
    await type(r, 'category-sheet-field-name', category);
    await press(r, 'category-sheet-save');
  } else {
    await press(r, 'transaction-form-category-row-0');
  }
  await press(r, 'transaction-form-save');
}

describe('Home + transaction form (ST-EXP-01, A6, A7)', () => {
  it('first use: empty state and zero hero in the base currency', async () => {
    const r = await app();
    expect(has(r, 'home-state-empty')).toBe(true);
    expect(text(r, 'home-amount-net')).toBe('IDR 0');
  });

  it('blocks invalid input with field errors, rejects extra decimals, then saves and shows the row live', async () => {
    const r = await app();
    await press(r, 'home-quick-add');
    expect(has(r, 'transaction-form-screen')).toBe(true);
    await press(r, 'transaction-form-save');
    expect(has(r, 'transaction-form-state-validation')).toBe(true);
    expect(text(r, 'transaction-form-field-amount-error')).toContain('Enter an amount');
    expect(text(r, 'transaction-form-field-category-error')).toContain('Choose a category');
    await type(r, 'transaction-form-field-amount', '12.5'); // IDR accepts no decimals (B1)
    await press(r, 'transaction-form-save');
    expect(text(r, 'transaction-form-field-amount-error')).toContain('IDR allows no decimals');
    await type(r, 'transaction-form-field-amount', '10000000000000'); // above the IDR maximum
    await press(r, 'transaction-form-save');
    expect(text(r, 'transaction-form-field-amount-error')).toContain('That amount is too large');
    await type(r, 'transaction-form-field-amount', '12,500');
    expect(text(r, 'transaction-form-amount-preview')).toBe('Will be saved as IDR 12,500');
    await press(r, 'transaction-form-category-add');
    await type(r, 'category-sheet-field-name', 'Food');
    await press(r, 'category-sheet-save');
    await press(r, 'transaction-form-save');
    expect(has(r, 'home-screen')).toBe(true);
    expect(has(r, 'transaction-form-screen')).toBe(false);
    expect(text(r, 'home-recent-row-0-amount')).toBe('IDR -12,500');
    expect(text(r, 'home-amount-expense')).toBe('IDR 12,500');
    expect(text(r, 'home-amount-net')).toBe('IDR -12,500');
    expect(text(r, 'snackbar')).toContain('Saved');
  });

  it('moves input and screen-reader focus to the first invalid field; the timer dies with the screen (D-QA-C7-01)', async () => {
    const { AccessibilityInfo } = require('react-native');
    const sendEvent = AccessibilityInfo.sendAccessibilityEvent as jest.Mock;
    const r = await app();
    await press(r, 'home-quick-add');
    const amount = r.root.find(n => n.props?.testID === 'transaction-form-field-amount' && typeof n.instance?.focus === 'function').instance;
    amount.focus.mockClear();
    sendEvent.mockClear();
    jest.useFakeTimers();
    try {
      await press(r, 'transaction-form-save'); // empty form: amount, then category, are invalid
      expect(amount.focus).toHaveBeenCalledTimes(1);
      await ReactTestRenderer.act(async () => jest.advanceTimersByTime(999));
      expect(sendEvent).not.toHaveBeenCalled(); // the error summary is announced first
      await ReactTestRenderer.act(async () => jest.advanceTimersByTime(1));
      expect(sendEvent).toHaveBeenCalledWith(amount, 'focus');

      // Amount fixed: the category is now the first invalid field; it has no text input to focus.
      await type(r, 'transaction-form-field-amount', '12,500');
      amount.focus.mockClear();
      sendEvent.mockClear();
      await press(r, 'transaction-form-save');
      expect(amount.focus).not.toHaveBeenCalled();
      await ReactTestRenderer.act(async () => jest.advanceTimersByTime(1000));
      expect(sendEvent).toHaveBeenCalledTimes(1);
      expect(sendEvent.mock.calls[0][0]).not.toBe(amount);
      expect(sendEvent.mock.calls[0][0]).toBeTruthy();

      // Leaving before the delay ends must not fire on an unmounted screen.
      await type(r, 'transaction-form-field-amount', ''); // the timer then holds the amount input
      sendEvent.mockClear();
      await press(r, 'transaction-form-save');
      await ReactTestRenderer.act(async () => mounted.splice(0).forEach(m => m.unmount()));
      jest.advanceTimersByTime(1000);
      expect(sendEvent).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });

  it('edits, deletes with confirmation, and Undo restores', async () => {
    const r = await app();
    await addExpense(r, '12,500', 'Food');
    await press(r, 'home-recent-row-0');
    expect(text(r, 'transaction-form-screen')).toContain('Edit transaction');
    await type(r, 'transaction-form-field-amount', '15,000');
    await press(r, 'transaction-form-save');
    expect(text(r, 'home-recent-row-0-amount')).toBe('IDR -15,000');

    await press(r, 'home-recent-row-0');
    await press(r, 'transaction-form-more');
    await press(r, 'transaction-form-delete');
    expect(has(r, 'dialog-txn-delete')).toBe(true);
    await press(r, 'dialog-txn-delete-confirm');
    expect(has(r, 'home-state-empty')).toBe(true);
    expect(text(r, 'snackbar')).toContain('Transaction deleted');
    await press(r, 'snackbar-action');
    expect(text(r, 'home-recent-row-0-amount')).toBe('IDR -15,000');
  });

  it('asks before discarding unsaved edits', async () => {
    const r = await app();
    await press(r, 'home-quick-add');
    await type(r, 'transaction-form-field-amount', '1');
    await press(r, 'appbar-back');
    expect(has(r, 'dialog-discard')).toBe(true);
    await press(r, 'dialog-discard-cancel');
    expect(has(r, 'transaction-form-screen')).toBe(true);
  });
});

describe('Transactions list and report (ST-EXP-03, ST-EXP-04)', () => {
  it('lists, filters to empty, and clears; a USD row is its own pending report section', async () => {
    const r = await app();
    await addExpense(r, '12,500', 'Food');
    await press(r, 'home-quick-add');
    await type(r, 'transaction-form-field-amount', '10.00');
    await press(r, 'transaction-form-field-currency');
    await type(r, 'currency-picker-field-search', 'USD');
    await press(r, 'currency-picker-all-row-0');
    await press(r, 'transaction-form-category-row-0');
    await press(r, 'transaction-form-save');

    await press(r, 'tab-transactions');
    expect(text(r, 'transactions-list-row-0-amount')).toMatch(/^(IDR -12,500|USD -10\.00)$/);
    expect(has(r, 'transactions-header-row-0')).toBe(true);
    expect(text(r, 'transactions-list-row-0-amount') + text(r, 'transactions-list-row-1-amount')).toContain('USD -10.00');
    await press(r, 'transactions-filter-open');
    await press(r, 'filter-type-income');
    await press(r, 'filter-apply');
    expect(has(r, 'transactions-state-filtered-empty')).toBe(true);
    expect(has(r, 'transactions-filter-chip-row-0')).toBe(true);
    await press(r, 'transactions-clear');
    expect(has(r, 'transactions-list-row-1')).toBe(true);

    await press(r, 'tab-home');
    await press(r, 'home-hero');
    expect(has(r, 'period-overview-screen')).toBe(true);
    expect(text(r, 'period-overview-currency-row-0-amount-expense')).toBe('IDR 12,500');
    expect(text(r, 'period-overview-currency-row-1')).toContain('Totals in USD');
    expect(has(r, 'period-overview-currency-row-1-status')).toBe(true);
    expect(text(r, 'period-overview-currency-row-1-amount-expense')).toBe('USD 10.00');
  });
});

describe('Settings preferences (MO-013, ONB §2–3)', () => {
  it('changes week start and language, and asks before changing base currency when data exists', async () => {
    const r = await app();
    await press(r, 'tab-settings');
    await press(r, 'settings-week-start');
    expect(has(r, 'pref-picker-screen')).toBe(true);
    await press(r, 'pref-picker-row-0'); // Monday
    expect(text(r, 'settings-week-start')).toContain('Monday');
    expect(text(r, 'snackbar')).toContain('Saved');

    await press(r, 'settings-language');
    await press(r, 'pref-picker-row-2'); // Bahasa Indonesia (row 0 = follow phone, stored NULL)
    expect(text(r, 'settings-language')).toContain('Bahasa aplikasi');

    // No data yet: saved directly.
    await press(r, 'settings-base-currency');
    await type(r, 'currency-picker-field-search', 'USD');
    await press(r, 'currency-picker-all-row-0');
    expect(has(r, 'dialog-prefs-base-currency-change')).toBe(false);
    expect(text(r, 'settings-base-currency')).toContain('USD');

    await press(r, 'tab-home');
    await addExpense(r, '1', 'Kopi');
    await press(r, 'tab-settings');
    await press(r, 'settings-base-currency');
    await type(r, 'currency-picker-field-search', 'IDR');
    await press(r, 'currency-picker-all-row-0');
    expect(has(r, 'dialog-prefs-base-currency-change')).toBe(true);
    await press(r, 'dialog-prefs-base-currency-change-confirm');
    expect(text(r, 'settings-base-currency')).toContain('IDR');
  });
});
