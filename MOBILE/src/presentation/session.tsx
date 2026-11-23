import { createContext, useContext } from 'react';
import type {
  Clock,
  IdGenerator,
  UnitOfWork,
} from '../application/ports/persistence';
import type {
  BillDraftRepository,
  BillRepository,
  CategoryRepository,
  PaymentEventRepository,
  PersonRepository,
  Preferences,
  PreferencesRepository,
  TransactionRepository,
} from '../application/ports/repositories';

/** What the composition root hands presentation once the ledger is open (MO-054). */
export interface AppServices {
  repos: {
    people: PersonRepository;
    transactions: TransactionRepository;
    categories: CategoryRepository;
    bills: BillRepository;
    payments: PaymentEventRepository;
    billDraft: BillDraftRepository;
    preferences: PreferencesRepository;
  };
  uow: UnitOfWork;
  ids: IdGenerator;
  clock: Clock;
}

export interface AppSession {
  services: AppServices;
  /** App-wide preferences, fed from the preferences repository (ADR-MO-002). */
  prefs: Preferences;
  /** Saves in one unit of work, then updates `prefs`. Rejects when the write fails. */
  savePrefs(patch: Partial<Preferences>): Promise<void>;
  /** Delete all data (DAT §3), then restart at onboarding. Rejects when the wipe fails. */
  resetAppData(): Promise<void>;
}

export const SessionContext = createContext<AppSession | null>(null);

export function useSession(): AppSession {
  const s = useContext(SessionContext);
  if (!s) {
    throw new Error('NO_SESSION');
  }
  return s;
}
