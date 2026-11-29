import {
  clearDbFaults,
  dbFaults,
  uowKill,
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

it('uow-kill fires once, right after the n-th statement of a unit, and nothing after it runs (MO-070)', async () => {
  const f = fake();
  const realKill = uowKill.kill;
  const kill = jest.fn();
  const log = jest.spyOn(console, 'log').mockImplementation(() => {});
  Object.assign(uowKill, { after: 2, kill });
  try {
    const ran: string[] = [];
    f.db.transaction(async tx => {
      await tx.execute('INSERT INTO a VALUES (?)', ['secret']);
      ran.push('1');
      await tx.executeMany('INSERT INTO b VALUES (?)', [[1]]);
      ran.push('2'); // the process is dead here on device; in the test the unit just hangs
    });
    await new Promise(r => setImmediate(r));
    expect(kill).toHaveBeenCalledTimes(1);
    expect(ran).toEqual(['1']);
    expect(f.committed).toEqual([]); // no COMMIT
    expect(JSON.stringify(log.mock.calls)).not.toContain('secret');

    // Counted per unit: a unit with fewer statements never fires.
    uowKill.after = 3;
    await f.db.transaction(async tx => {
      await tx.execute('INSERT 1');
      await tx.execute('INSERT 2');
    });
    expect(kill).toHaveBeenCalledTimes(1);
  } finally {
    Object.assign(uowKill, { after: 0, kill: realKill });
    log.mockRestore();
  }
});
