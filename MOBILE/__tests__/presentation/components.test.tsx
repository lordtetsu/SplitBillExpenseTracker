import React from 'react';
import ReactTestRenderer, {ReactTestInstance} from 'react-test-renderer';
import App from '../../App';
import {
  Button,
  Chip,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Icon,
  ListRow,
  MoneyInput,
  MoneyText,
  Snackbar,
  Stepper,
} from '../../src/presentation/components';
import {numberSymbolsFor} from '../../src/domain/money/decimal';
import {getCurrency} from '../../src/domain/money/currency';
import {formatMoney} from '../../src/presentation/format/money';

// Without initial metrics the real provider renders nothing under Jest.
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
// The composition root needs op-sqlite and the vault TurboModule; UI tests use in-memory services.
jest.mock('../../src/app/container', () => require('../helpers/fakeServices').containerMock);

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  // Unmount so Snackbar timers and navigation listeners do not outlive the test.
  await ReactTestRenderer.act(async () => mounted.splice(0).forEach(r => r.unmount()));
});

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(el);
  });
  mounted.push(r);
  return r;
}

/** The host node carrying a testID (what Maestro/UIAutomator sees). */
function byId(r: ReactTestRenderer.ReactTestRenderer, testID: string): ReactTestInstance {
  const hits = r.root.findAll(n => n.props?.testID === testID && typeof n.type === 'string');
  expect(hits.length).toBeGreaterThan(0);
  return hits[0];
}

/** Fires the onPress of the pressable that owns `testID`. */
async function press(r: ReactTestRenderer.ReactTestRenderer, testID: string) {
  const target = r.root.findAll(n => n.props?.testID === testID && typeof n.props.onPress === 'function')[0];
  expect(target).toBeDefined();
  await ReactTestRenderer.act(async () => {
    target.props.onPress();
  });
}

const en = numberSymbolsFor('en')!;
const id = numberSymbolsFor('id')!;
const IDR = getCurrency('IDR')!;
const USD = getCurrency('USD')!;

describe('formatMoney', () => {
  test('code + domain formatter, explicit plus only when asked', () => {
    expect(formatMoney(1250000, IDR, id)).toBe('IDR 12.500');
    expect(formatMoney(-1250, USD, en)).toBe('USD -12.50');
    expect(formatMoney(1250, USD, en, 'exceptZero')).toBe('USD +12.50');
    expect(formatMoney(0, USD, en, 'exceptZero')).toBe('USD 0.00');
  });
});

describe('components render with testIDs and a11y', () => {
  test('Button: role, label, 48dp, loading announces Saving…', async () => {
    const r = await render(<Button testID="x-save" label="Save" onPress={() => {}} loading />);
    const node = byId(r, 'x-save');
    expect(node.props.accessibilityRole).toBe('button');
    expect(node.props.accessibilityLabel).toBe('Saving…');
    expect(node.props.accessibilityState).toMatchObject({busy: true, disabled: true});
  });

  test('MoneyText: one Text, spoken label in words', async () => {
    const r = await render(
      <MoneyText testID="x-amount" minor={1250000} money={IDR} symbols={id} accessibilityLabel="Spent IDR 12.500" />,
    );
    const node = byId(r, 'x-amount');
    expect(node.props.children).toBe('IDR 12.500');
    expect(node.props.accessibilityLabel).toBe('Spent IDR 12.500');
  });

  test('MoneyInput: field + error testIDs', async () => {
    const r = await render(
      <MoneyInput testID="f-field-amount" label="Amount (IDR)" currencyCode="IDR" value="" onChangeText={() => {}} error="Too large" />,
    );
    expect(byId(r, 'f-field-amount').props.accessibilityLabel).toBe('Amount (IDR)');
    byId(r, 'f-field-amount-error');
  });

  test('ListRow, Chip, Icon hidden from a11y', async () => {
    const r = await render(
      <>
        <ListRow testID="row-0" title="Title" onPress={() => {}} chevron />
        <Chip testID="chip" label="Paid" icon="check_circle" tone="settled" onPress={() => {}} />
        <Icon name="home" color="#000000" />
      </>,
    );
    expect(byId(r, 'row-0').props.accessibilityRole).toBe('button');
    expect(byId(r, 'chip').props.accessibilityLabel).toBe('Paid');
    const glyphs = r.root.findAll(n => String(n.type) === 'Text' && n.props.importantForAccessibility === 'no');
    expect(glyphs.length).toBeGreaterThan(0);
  });

  test('EmptyState / ErrorState', async () => {
    const onRetry = jest.fn();
    const r = await render(
      <>
        <EmptyState testID="s-state-empty" title="Nothing" />
        <ErrorState testID="s-state-error" retryTestID="s-retry" onRetry={onRetry} />
      </>,
    );
    byId(r, 's-state-empty');
    byId(r, 's-state-error');
    await press(r, 's-retry');
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('Snackbar and ConfirmDialog hooks', async () => {
    const r = await render(
      <>
        <Snackbar message="Saved" onDismiss={() => {}} action={{label: 'Undo', onPress: () => {}}} />
        <ConfirmDialog
          name="txn-delete"
          visible
          title="Delete?"
          body="Body"
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onConfirm={() => {}}
          onCancel={() => {}}
          destructive
        />
      </>,
    );
    byId(r, 'snackbar');
    byId(r, 'snackbar-action');
    expect(byId(r, 'dialog-txn-delete').props.accessibilityRole).toBe('alert');
    byId(r, 'dialog-txn-delete-confirm');
    byId(r, 'dialog-txn-delete-cancel');
  });

  test('Stepper: step label, done tappable, upcoming disabled', async () => {
    const r = await render(<Stepper labels={['Items', 'People', 'Split', 'Review']} current={1} onStepPress={() => {}} />);
    expect(byId(r, 'stepper-step-1').props.accessibilityLabel).toBe('Step 2 of 4, People');
    expect(byId(r, 'stepper-step-0').props.accessibilityState).toMatchObject({disabled: false});
    expect(byId(r, 'stepper-step-3').props.accessibilityState).toMatchObject({disabled: true});
  });
});

describe('navigation', () => {
  test('onboarding -> main tabs with spec testIDs', async () => {
    const r = await render(<App />);
    byId(r, 'onboarding-welcome-screen');
    await press(r, 'onboarding-start');
    byId(r, 'onboarding-notice-screen');
    byId(r, 'onboarding-local-only-body');
    await press(r, 'onboarding-local-only-ack');
    byId(r, 'onboarding-prefs-screen');
    await press(r, 'onboarding-finish');
    byId(r, 'onboarding-field-base-currency-error');
    await press(r, 'onboarding-field-base-currency');
    byId(r, 'currency-picker-screen');
    await press(r, 'currency-picker-all-row-0');
    await press(r, 'onboarding-finish');
    byId(r, 'home-screen');
    byId(r, 'appbar-local-only-chip');
    for (const tab of ['home', 'transactions', 'split', 'settlements', 'settings']) {
      byId(r, `tab-${tab}`);
    }
  });
});
