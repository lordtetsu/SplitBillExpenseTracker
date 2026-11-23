/** In-memory stand-in for the composition root (src/app/container), for UI tests without op-sqlite. */
import type { DbOpenResult } from '../../src/application/ports/persistence';
import type { Preferences } from '../../src/application/ports/repositories';
import type { Services } from '../../src/app/container';

export function fakeServices(initial: Partial<Preferences> = {}) {
  let prefs: Preferences = {
    baseCurrency: null,
    r8AcknowledgedAt: null,
    onboardedAt: null,
    language: null,
    formatLocale: null,
    timeZone: null,
    weekStart: null,
    ...initial,
  };
  const services = {
    repos: {
      preferences: {
        get: async () => prefs,
        update: async (_tx: unknown, patch: Partial<Preferences>) => (prefs = { ...prefs, ...patch }),
      },
    },
    uow: { run: (work: (tx: unknown) => Promise<unknown>) => work({ enqueue() {} }), subscribe: () => () => {} },
    ids: { newId: () => '00000000-0000-4000-8000-000000000000' },
    clock: { nowMs: () => 1_700_000_000_000 },
    close: jest.fn(),
  } as unknown as Services;
  return { services, prefs: () => prefs };
}

/** jest.mock factory: every open succeeds with fresh in-memory services. */
export const containerMock = {
  openServices: async (): Promise<DbOpenResult<Services>> => ({ ok: true, value: fakeServices().services }),
  wipeAppData: async () => {},
};
