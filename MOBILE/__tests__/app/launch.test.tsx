/** MO-054 launch routing (ONB §4, onboarding spec §4–5, HO-0159). */
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type { DbOpenError, DbOpenResult } from '../../src/application/ports/persistence';
import { AppRoot } from '../../src/app/AppRoot';
import type { Services } from '../../src/app/container';
import { failureRoute } from '../../src/app/launch';
import { I18nProvider } from '../../src/presentation/i18n';
import { fakeServices } from '../helpers/fakeServices';

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('../../src/app/container', () => require('../helpers/fakeServices').containerMock);

const fail = (code: DbOpenError['code']): DbOpenResult<Services> =>
  ({ ok: false, error: { code } } as DbOpenResult<Services>);

/** `open` returns the queued results in order, then OK. */
function opener(...results: DbOpenResult<Services>[]) {
  const open = jest.fn(async () => results.shift() ?? { ok: true as const, value: fakeServices().services });
  return open;
}

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await ReactTestRenderer.act(async () => mounted.splice(0).forEach(m => m.unmount()));
});

async function render(open: () => Promise<DbOpenResult<Services>>, wipe = jest.fn(async () => {})) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <I18nProvider>
        <AppRoot open={open} wipe={wipe} />
      </I18nProvider>,
    );
  });
  mounted.push(r);
  return r;
}

const has = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props?.testID === id && typeof n.type === 'string').length > 0;

async function press(r: ReactTestRenderer.ReactTestRenderer, id: string) {
  const t = r.root.findAll(n => n.props?.testID === id && typeof n.props.onPress === 'function')[0];
  expect(t).toBeDefined();
  await ReactTestRenderer.act(async () => {
    await t.props.onPress();
  });
}

async function type(r: ReactTestRenderer.ReactTestRenderer, id: string, text: string) {
  const t = r.root.findAll(n => n.props?.testID === id && typeof n.props.onChangeText === 'function')[0];
  await ReactTestRenderer.act(async () => t.props.onChangeText(text));
}

describe('failureRoute', () => {
  it('sends key errors to stage 1 before a retry and stage 2 after, everything else to retry-only', () => {
    expect(failureRoute({ code: 'DB_KEY_MISSING' }, false)).toEqual({ screen: 'dbKeyMissing', stage: 1 });
    expect(failureRoute({ code: 'DB_KEY_INVALID' }, true)).toEqual({ screen: 'dbKeyMissing', stage: 2 });
    expect(failureRoute({ code: 'DB_OPEN_FAILED' }, true)).toEqual({ screen: 'dbOpenFailed' });
    expect(failureRoute({ code: 'DB_SCHEMA_TOO_NEW', found: 9, supported: 3 }, true)).toEqual({ screen: 'dbOpenFailed' });
  });
});

describe('AppRoot launch', () => {
  it('opens into onboarding when no preferences are stored, and into Home when onboarded', async () => {
    expect(has(await render(opener()), 'onboarding-welcome-screen')).toBe(true);
    const done = fakeServices({ baseCurrency: 'IDR', r8AcknowledgedAt: 1, onboardedAt: 2 }).services;
    expect(has(await render(opener({ ok: true, value: done })), 'home-screen')).toBe(true);
  });

  it('DB_OPEN_FAILED: retry only, never reset, however often it fails', async () => {
    const open = opener(fail('DB_OPEN_FAILED'), fail('DB_OPEN_FAILED'));
    const r = await render(open);
    expect(has(r, 'db-open-failed-screen')).toBe(true);
    expect(has(r, 'db-key-missing-reset')).toBe(false);
    await press(r, 'db-open-failed-retry');
    expect(has(r, 'db-open-failed-screen')).toBe(true);
    await press(r, 'db-open-failed-retry');
    expect(has(r, 'onboarding-welcome-screen')).toBe(true);
    expect(open).toHaveBeenCalledTimes(3);
  });

  it('DB_KEY_*: stage 1 has no reset; a failed retry shows stage 2; reset needs step 1 + typed word', async () => {
    const wipe = jest.fn(async () => {});
    const r = await render(opener(fail('DB_KEY_MISSING'), fail('DB_KEY_INVALID')), wipe);
    expect(has(r, 'db-key-missing-screen')).toBe(true);
    expect(has(r, 'db-key-missing-reset')).toBe(false);
    expect(has(r, 'db-key-missing-state-error')).toBe(false);

    await press(r, 'db-key-missing-retry');
    expect(has(r, 'db-key-missing-state-error')).toBe(true);
    expect(has(r, 'db-key-missing-no-export')).toBe(true);

    await press(r, 'db-key-missing-reset');
    await press(r, 'dialog-data-delete-step1-cancel'); // back to stage 2, not stage 1
    expect(has(r, 'db-key-missing-reset')).toBe(true);
    await press(r, 'db-key-missing-reset');
    await press(r, 'dialog-data-delete-step1-confirm');
    expect(has(r, 'settings-delete-step2-screen')).toBe(true);

    const confirm = () =>
      r.root.findAll(n => n.props?.testID === 'settings-delete-step2-confirm' && typeof n.type === 'string')[0];
    expect(confirm().props.accessibilityState).toMatchObject({ disabled: true }); // until the word matches
    await type(r, 'settings-delete-step2-field-word', ' delete ');
    expect(confirm().props.accessibilityState).toMatchObject({ disabled: false });
    expect(wipe).not.toHaveBeenCalled();
    await press(r, 'settings-delete-step2-confirm');
    expect(wipe).toHaveBeenCalledTimes(1);
    expect(has(r, 'onboarding-welcome-screen')).toBe(true);
  });

  it('a retry never wipes; a key error after a DbOpenFailed retry goes straight to stage 2', async () => {
    const wipe = jest.fn(async () => {});
    const r = await render(opener(fail('DB_OPEN_FAILED'), fail('DB_KEY_MISSING')), wipe);
    await press(r, 'db-open-failed-retry');
    expect(has(r, 'db-key-missing-reset')).toBe(true);
    expect(wipe).not.toHaveBeenCalled();
  });

  it('a failed wipe stays on step 2 with the error and a retry', async () => {
    const wipe = jest.fn(async () => {
      throw new Error('WIPE_FAILED');
    });
    const r = await render(opener(fail('DB_KEY_MISSING'), fail('DB_KEY_MISSING')), wipe);
    await press(r, 'db-key-missing-retry');
    await press(r, 'db-key-missing-reset');
    await press(r, 'dialog-data-delete-step1-confirm');
    await type(r, 'settings-delete-step2-field-word', 'DELETE');
    await press(r, 'settings-delete-step2-confirm');
    expect(has(r, 'settings-delete-step2-state-error')).toBe(true);
  });
});
