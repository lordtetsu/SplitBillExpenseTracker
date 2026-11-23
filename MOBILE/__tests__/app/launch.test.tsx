/** MO-054 launch routing (ONB §4, onboarding spec §4–5, HO-0159). */
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type { DbOpenError, DbOpenResult } from '../../src/application/ports/persistence';
import { AppRoot } from '../../src/app/AppRoot';
import type { Services } from '../../src/app/container';
import { failureRoute, launchStage } from '../../src/app/launch';
import { I18nProvider } from '../../src/presentation/i18n';
import { DbSchemaTooNewScreen, openStoreListing } from '../../src/presentation/screens/onboarding/LaunchScreens';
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
  launchStage.retried = false; // the stage is per process (F11); each test is a fresh launch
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
    expect(failureRoute({ code: 'DB_SCHEMA_TOO_NEW', found: 9, supported: 3 }, false)).toEqual({
      screen: 'dbSchemaTooNew',
      found: 9,
      supported: 3,
    });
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

describe('DbSchemaTooNew (onboarding §6, MO-057)', () => {
  it('shows only the update action, never retry/reset/delete', async () => {
    const open = opener({ ok: false, error: { code: 'DB_SCHEMA_TOO_NEW', found: 9, supported: 7 } } as DbOpenResult<Services>);
    const r = await render(open);
    expect(has(r, 'db-schema-too-new-screen')).toBe(true);
    expect(has(r, 'db-schema-too-new-update')).toBe(true);
    for (const id of ['db-open-failed-retry', 'db-key-missing-retry', 'db-key-missing-reset', 'dialog-data-delete-step1']) {
      expect(has(r, id)).toBe(false);
    }
    expect(has(r, 'db-schema-too-new-state-error')).toBe(false);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('openStoreListing tries market:// then https with the runtime id, and reports failure', async () => {
    const tried: string[] = [];
    const reject = async (u: string) => {
      tried.push(u);
      throw new Error('no handler');
    };
    expect(await openStoreListing('com.example.id', reject)).toBe(false);
    expect(tried).toEqual([
      'market://details?id=com.example.id',
      'https://play.google.com/store/apps/details?id=com.example.id',
    ]);
    const web = jest.fn(async (u: string) => {
      if (u.startsWith('market:')) {
        throw new Error('no Play');
      }
    });
    expect(await openStoreListing('com.example.id', web)).toBe(true);
    expect(web).toHaveBeenCalledTimes(2);
  });

  it('shows the noStore banner when both intents fail, and keeps the button', async () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r = ReactTestRenderer.create(
        <I18nProvider>
          <DbSchemaTooNewScreen found={9} supported={7} packageName="com.example.id" openURL={() => Promise.reject(new Error('x'))} />
        </I18nProvider>,
      );
    });
    mounted.push(r);
    await press(r, 'db-schema-too-new-update');
    expect(has(r, 'db-schema-too-new-state-error')).toBe(true);
    expect(has(r, 'db-schema-too-new-update')).toBe(true);
  });
});

describe('stage is per process (UX-005 F11)', () => {
  it('a remount after a failed retry stays at stage 2', async () => {
    const r1 = await render(opener(fail('DB_KEY_MISSING'), fail('DB_KEY_MISSING')));
    await press(r1, 'db-key-missing-retry');
    expect(has(r1, 'db-key-missing-reset')).toBe(true);
    await ReactTestRenderer.act(async () => r1.unmount());
    const r2 = await render(opener(fail('DB_KEY_MISSING')));
    expect(has(r2, 'db-key-missing-reset')).toBe(true);
  });
});

describe('onboarding Finish seeds default categories once (HO-0204)', () => {
  it('seeds 13 in table order with "other" last per kind; a second finish adds none', async () => {
    const f = fakeServices();
    const r = await render(opener({ ok: true, value: f.services }));
    await press(r, 'onboarding-start');
    await press(r, 'onboarding-local-only-ack');
    await press(r, 'onboarding-field-base-currency');
    await press(r, 'currency-picker-all-row-0');
    await press(r, 'onboarding-finish');
    expect(has(r, 'home-screen')).toBe(true);
    expect(f.categories.map(c => `${c.kind}:${c.defaultKey}`)).toEqual([
      'expense:food', 'expense:groceries', 'expense:transport', 'expense:utilities', 'expense:shopping',
      'expense:entertainment', 'expense:health', 'expense:education', 'expense:other',
      'income:salary', 'income:gift', 'income:refund', 'income:other',
    ]);
    // A retry of the same unit (or a later launch) never seeds twice.
    const { seedDefaultCategories } = require('../../src/application/transactions');
    expect(await seedDefaultCategories({}, f.services.repos.categories, f.services.ids)).toBe(0);
    expect(f.categories).toHaveLength(13);
    expect(f.categories.every(c => c.name === null)).toBe(true);
  });
});
