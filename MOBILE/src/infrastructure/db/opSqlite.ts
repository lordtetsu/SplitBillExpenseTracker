import type { DB, Scalar } from '@op-engineering/op-sqlite';
import type { SqlDb, SqlValue } from './migrate';

/**
 * Adapts an op-sqlite connection to SqlDb. Bulk writes use a prepared statement on the same
 * connection inside the open transaction: op-sqlite's own executeBatch takes the connection lock,
 * so calling it inside transaction() would wait forever, and it would also bypass the UnitOfWork (C6).
 */
export function fromOpSqlite(db: DB): SqlDb {
  return {
    execute: (sql, params) => db.execute(sql, params as Scalar[] | undefined),
    transaction: fn =>
      db.transaction(tx =>
        fn({
          execute: (sql, params) =>
            tx.execute(sql, params as Scalar[] | undefined),
          async executeMany(sql, rows: readonly SqlValue[][]) {
            const stmt = db.prepareStatement(sql);
            for (const row of rows) {
              stmt.bindSync(row);
              stmt.executeSync();
            }
          },
        }),
      ),
    close: () => db.close(),
  };
}
