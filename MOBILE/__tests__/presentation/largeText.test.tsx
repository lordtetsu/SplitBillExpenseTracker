/** COMPONENTS L1–L4 large-text rules (UX-005 F1–F5) at font scale 1.0 vs >= layout.largeTextScale. */
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {Text} from 'react-native';
import App from '../../App';
import {ConfirmDialog, ListRow, ScreenFrame} from '../../src/presentation/components';
import {I18nProvider} from '../../src/presentation/i18n';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('../../src/app/container', () => require('../helpers/fakeServices').containerMock);

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({width: 360, height: 780, scale: 3, fontScale: mockFontScale}),
}));

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await ReactTestRenderer.act(async () => mounted.splice(0).forEach(r => r.unmount()));
  mockFontScale = 1;
});

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<I18nProvider>{el}</I18nProvider>);
  });
  mounted.push(r);
  return r;
}

const host = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props?.testID === id && typeof n.type === 'string');
const texts = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findAllByType(Text).map(t => t.props);

describe('L1 app bar title', () => {
  test('2 lines, tail ellipsis, simple breaks, full label; chip icon-only at large text', async () => {
    const frame = (
      <ScreenFrame testID="s-screen" title="Split Bill" onLocalOnlyPress={() => {}}>
        {null}
      </ScreenFrame>
    );
    let r = await render(frame);
    const title = texts(r).find(p => p.accessibilityRole === 'header')!;
    expect(title).toMatchObject({
      numberOfLines: 2,
      ellipsizeMode: 'tail',
      textBreakStrategy: 'simple',
      accessibilityLabel: 'Split Bill',
    });
    expect(texts(r).some(p => p.children === 'On this phone')).toBe(true);

    mockFontScale = 2;
    r = await render(frame);
    const chip = host(r, 'appbar-local-only-chip')[0];
    expect(chip.props.accessibilityLabel).toBeTruthy();
    expect(texts(r).some(p => p.children === 'On this phone')).toBe(false);
  });
});

describe('L2 tab bar', () => {
  async function onboardedApp() {
    const {fakeServices} = require('../helpers/fakeServices');
    const container = require('../../src/app/container');
    const done = fakeServices({baseCurrency: 'IDR', r8AcknowledgedAt: 1, onboardedAt: 2}).services;
    jest.spyOn(container, 'openServices').mockResolvedValue({ok: true, value: done});
    return render(<App />);
  }

  test('short nav.tab labels at 1.0; icon-only at 2.0 with the label kept for TalkBack', async () => {
    let r = await onboardedApp();
    expect(texts(r).some(p => p.children === 'History')).toBe(true);
    expect(host(r, 'tab-transactions')[0].props.accessibilityLabel).toBe('History');

    mockFontScale = 2;
    r = await onboardedApp();
    expect(texts(r).some(p => p.children === 'History')).toBe(false);
    expect(host(r, 'tab-transactions')[0].props.accessibilityLabel).toBe('History');
    expect(host(r, 'tab-home')[0].props.accessibilityState).toMatchObject({selected: true});
  });
});

describe('L3 list row', () => {
  test('trailing value moves into the text column at large text', async () => {
    const row = <ListRow testID="row" title="Base currency" subtitle="Hint" trailing="Required" chevron onPress={() => {}} />;
    const parentOf = async () => {
      const r = await render(row);
      const value = r.root.findAllByType(Text).find(t => t.props.children === 'Required')!;
      const subtitle = r.root.findAllByType(Text).find(t => t.props.children === 'Hint')!;
      return {r, sameColumn: value.parent?.parent === subtitle.parent?.parent};
    };
    expect((await parentOf()).sameColumn).toBe(false);
    mockFontScale = 1.3;
    expect((await parentOf()).sameColumn).toBe(true);
  });
});

describe('L4 confirm dialog', () => {
  test('title and body scroll; buttons stay outside the scroll view', async () => {
    const r = await render(
      <ConfirmDialog
        name="x"
        visible
        title="T"
        body={'Long body. '.repeat(200)}
        confirmLabel="OK"
        cancelLabel="Cancel"
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
    );
    const {ScrollView} = require('react-native');
    const scroll = r.root.findByType(ScrollView);
    expect(scroll.findAll(n => n.props?.testID === 'dialog-x-confirm')).toHaveLength(0);
    expect(scroll.findAllByType(Text).some(t => t.props.children === 'T')).toBe(true);
    expect(host(r, 'dialog-x-confirm').length).toBeGreaterThan(0);
  });
});
