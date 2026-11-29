import type {
  IdGenerator,
  OutboxOp,
  TxScope,
  UnitOfWork,
} from '../../application/ports/persistence';
import { isEntityId, type EntityId } from '../../domain/shared/entityId';
import type { SqlDb, SqlExec, SqlTx } from './migrate';

class SqlTxScope implements TxScope {
  readonly touched = new Set<string>();
  constructor(readonly sql: SqlTx) {}
  enqueue(_op: OutboxOp): void {
    // C7: v1.0 has no outbox rows. v1.3 inserts the op here, inside the same transaction.
  }
}

function scopeOf(tx: TxScope): SqlTxScope {
  if (!(tx instanceof SqlTxScope)) {
    throw new Error('FOREIGN_TX_SCOPE');
  }
  return tx;
}

/** Repositories (infrastructure only) get SQL access from the scope; there is no other write path (C6). */
export function sqlOf(tx: TxScope): SqlTx {
  return scopeOf(tx).sql;
}

/** Write access that also records the table for the post-commit change event. */
export function writeSql(tx: TxScope, table: string): SqlTx {
  const scope = scopeOf(tx);
  scope.touched.add(table);
  return scope.sql;
}

/** Reads run inside the caller's unit when one is given, else on the connection. */
export function readSql(db: SqlExec, tx?: TxScope): SqlExec {
  return tx ? sqlOf(tx) : db;
}

export class SqlUnitOfWork implements UnitOfWork {
  private readonly listeners = new Set<
    (tables: ReadonlySet<string>) => void
  >();

  constructor(private readonly db: SqlDb) {}

  async run<T>(work: (tx: TxScope) => Promise<T>): Promise<T> {
    let out: { value: T; touched: ReadonlySet<string> } | undefined;
    // op-sqlite commits when the callback resolves and rolls back (and rethrows) when it throws.
    await this.db.transaction(async tx => {
      const scope = new SqlTxScope(tx);
      out = { value: await work(scope), touched: scope.touched };
    });
    const { value, touched } = out as { value: T; touched: ReadonlySet<string> };
    if (touched.size > 0) {
      // After commit, outside run(): a listener error must not make a committed write look failed.
      this.listeners.forEach(l => Promise.resolve(touched).then(l));
    }
    return value;
  }

  subscribe(listener: (tables: ReadonlySet<string>) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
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
