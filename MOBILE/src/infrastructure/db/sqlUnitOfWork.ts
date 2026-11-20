import type {
  IdGenerator,
  OutboxOp,
  TxScope,
  UnitOfWork,
} from '../../application/ports/persistence';
import { isEntityId, type EntityId } from '../../domain/shared/entityId';
import type { SqlDb, SqlTx } from './migrate';

class SqlTxScope implements TxScope {
  constructor(readonly sql: SqlTx) {}
  enqueue(_op: OutboxOp): void {
    // C7: v1.0 has no outbox rows. v1.3 inserts the op here, inside the same transaction.
  }
}

/** Repositories (infrastructure only) get SQL access from the scope; there is no other write path (C6). */
export function sqlOf(tx: TxScope): SqlTx {
  if (!(tx instanceof SqlTxScope)) {
    throw new Error('FOREIGN_TX_SCOPE');
  }
  return tx.sql;
}

export class SqlUnitOfWork implements UnitOfWork {
  constructor(private readonly db: SqlDb) {}

  async run<T>(work: (tx: TxScope) => Promise<T>): Promise<T> {
    let out: { value: T } | undefined;
    // op-sqlite commits when the callback resolves and rolls back (and rethrows) when it throws.
    await this.db.transaction(async tx => {
      out = { value: await work(new SqlTxScope(tx)) };
    });
    return (out as { value: T }).value;
  }
}

export function makeIdGenerator(randomUuid: () => string): IdGenerator {
  return {
    newId(): EntityId {
      const id = randomUuid().toLowerCase();
      if (!isEntityId(id)) {
        throw new Error('ID_NOT_UUID_V4');
      }
      return id;
    },
  };
}
