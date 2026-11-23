import {
  clearDbFaults,
  dbFaults,
  withDbFaults,
  withDeleteFault,
} from '../../src/app/debug/dbFaults';
import type { SqlDb, SqlTx } from '../../src/infrastructure/db/migrate';

function fake() {
  const committed: string[] = [];
  const db: SqlDb = {
    execute: async sql => {
      committed.push(sql);
      return { rows: [{ n: 1 }] };
    },
    async transaction(fn) {
      const pending: string[] = [];
      const tx: SqlTx = {
        execute: async sql => {
          pending.push(sql);
          return { rows: [] };
        },
        executeMany: async sql => {
          pending.push(sql);
        },
      };
      await fn(tx); // throws → nothing committed, like a rollback
      committed.push(...pending);
    },
    close: () => {},
  };
  return { db: withDbFaults(db), committed };
}

afterEach(clearDbFaults);

it('passes through when no fault is set', async () => {
  const f = fake();
  await f.db.transaction(async tx => {
    await tx.execute('INSERT 1');
  });
  expect(f.committed).toEqual(['INSERT 1']);
  expect((await f.db.execute('SELECT 1')).rows).toEqual([{ n: 1 }]);
});

it('read failure rejects SELECTs with SQLITE_IOERR only', async () => {
  const f = fake();
  dbFaults.readFail = true;
  await expect(f.db.execute('SELECT 1')).rejects.toMatchObject({ code: 10 });
  await expect(f.db.execute('PRAGMA x')).resolves.toBeDefined();
});

it.each([
  ['full', 13],
  ['io', 10],
] as const)('write failure %s fails the unit at commit and saves nothing', async (kind, code) => {
  const f = fake();
  dbFaults.writeFail = kind;
  await expect(
    f.db.transaction(async tx => {
      await tx.execute('INSERT 1');
      await tx.executeMany('INSERT MANY', [[1]]);
    }),
  ).rejects.toMatchObject({ code });
  expect(f.committed).toEqual([]);
});

it('latency delays statements', async () => {
  jest.useFakeTimers();
  const f = fake();
  dbFaults.latencyMs = 500;
  let done = false;
  const p = f.db.execute('SELECT 1').then(() => (done = true));
  await jest.advanceTimersByTimeAsync(499);
  expect(done).toBe(false);
  await jest.advanceTimersByTimeAsync(1);
  await p;
  expect(done).toBe(true);
  jest.useRealTimers();
});

it('attachment delete failure keeps the file (delete never runs)', async () => {
  const del = jest.fn(async (_id: string) => {});
  const faulty = withDeleteFault(del);
  dbFaults.attachmentDeleteFail = true;
  await expect(faulty('a')).rejects.toMatchObject({ code: 'DELETE_FAILED' });
  expect(del).not.toHaveBeenCalled();
  dbFaults.attachmentDeleteFail = false;
  await faulty('a');
  expect(del).toHaveBeenCalledWith('a');
});
