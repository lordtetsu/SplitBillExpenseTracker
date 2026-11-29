import { makeBillRepository } from './bill';
import { makeBillDraftRepository } from './billDraft';
import { makeCategoryRepository } from './category';
import type { RepoDeps } from './common';
import { makePaymentEventRepository } from './paymentEvent';
import { makePersonRepository } from './person';
import { makePreferencesRepository } from './preferences';
import { makeTransactionRepository } from './transaction';

/** SQLCipher-backed repositories (MO-011). Built once by the composition root. */
export function makeSqlRepositories(deps: RepoDeps) {
  return {
    people: makePersonRepository(deps),
    transactions: makeTransactionRepository(deps),
    categories: makeCategoryRepository(deps),
    bills: makeBillRepository(deps),
    payments: makePaymentEventRepository(deps),
    billDraft: makeBillDraftRepository(deps),
    preferences: makePreferencesRepository(deps),
  };
}

export type { RepoDeps } from './common';
