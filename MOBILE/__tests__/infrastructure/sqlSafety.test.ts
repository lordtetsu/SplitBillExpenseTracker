/**
 * S1 (REVIEW-ADR-MO-004): op-sqlite enables SQLite extension loading on every connection, so
 * nothing may call loadExtension / load_extension, and repository SQL may interpolate only
 * UPPER_CASE module constants (values always go through `?`).
 */
// Module scope (export {}) keeps these declarations local; the RN tsconfig has no Node types.
export {};
declare const __dirname: string;
declare const process: { getBuiltinModule(m: string): unknown };
const { readdirSync, readFileSync, statSync } = process.getBuiltinModule(
  'node:fs',
) as {
  readdirSync(p: string): string[];
  readFileSync(p: string, enc: 'utf8'): string;
  statSync(p: string): { isDirectory(): boolean };
};
const { join } = process.getBuiltinModule('node:path') as {
  join(...p: string[]): string;
};

const SRC = join(__dirname, '../../src');
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : [];
  });

it('no source file references SQLite extension loading', () => {
  const hits = files(SRC).filter(f =>
    /loadExtension|load_extension/.test(readFileSync(f, 'utf8')),
  );
  expect(hits).toEqual([]);
});

it('repository SQL interpolates only constants', () => {
  const repoFiles = files(join(SRC, 'infrastructure/db/repositories'));
  expect(repoFiles.length).toBeGreaterThan(0);
  const bad = repoFiles.flatMap(f =>
    [...readFileSync(f, 'utf8').matchAll(/\$\{([^}]*)\}/g)]
      .map(m => m[1])
      .filter(expr => !/^[A-Z][A-Z0-9_]*$/.test(expr))
      .map(expr => `${f}: \${${expr}}`),
  );
  expect(bad).toEqual([]);
});
