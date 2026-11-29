# Security review: `PdfProbeProvider` (D-1, MO-056) and the `[launch] db` log line

- **Reviewer:** lt-devops-security · **Date:** 2026-11-23 · **HO:** HO-0183 · **Threat model:** T4 (untrusted file parsing), I10 (no paths or content in logs)
- **Code at:** `567cbbf` (working tree). `MOBILE/android/app/src/main/java/com/lord/expenseTracker/receipt/PdfProbeProvider.kt`, `.../receipt/ReceiptIntake.kt` (`isStagingFile` L268-270, `createRenderer` L260-266, gate L249-250), `.../MainApplication.kt`, `MOBILE/android/app/src/main/AndroidManifest.xml` L56-61, `MOBILE/src/app/AppRoot.tsx` L33-34, `MOBILE/src/application/ports/persistence.ts`.
- **Functional evidence:** `QA/reports/2026-11-23-cycle6-verification.md` §1. API 24 and 25: 10 rounds each, alternating bad and good files, app pid unchanged, `cache/` empty, no new tombstones. The negative control without the probe reproduces the SIGSEGV.

## Verdict: ACCEPT (no veto). R1 is required before the G5 release candidate. It is a reliability fix, not a security fix.

| Check | Result | Evidence |
|---|---|---|
| Not exported | Pass | Manifest: `android:exported="false"`, `android:process=":pdf"`, authority `${applicationId}.pdfprobe`. Only the app's own UID (and system/root) can resolve it. No permission is needed or declared. |
| Path confinement | Pass | `isStagingFile`: `f.canonicalFile.parentFile == File(cacheDir, "lt-staging").canonicalFile`. Canonicalisation resolves `..` and symlinks, and only direct children of the staging dir pass. Anything else returns `UNSUPPORTED` before any file is opened. |
| Codes only | Pass | The returned Bundle has one key, `code`, with values `OK`, `UNSUPPORTED`, `ENCRYPTED` or `CORRUPT`. `createRenderer` only throws those fixed codes, and `Throwable` maps to `CORRUPT`. There is no path, page content or exception message in the output, and the provider does no logging. |
| Process exit | Pass, with R1 | After any non-OK result: `poisoned = true` and `killProcess` is posted 100 ms later. A call that reaches a poisoned process kills it at once. The caller treats `null` as "probe died" and retries once on a fresh process. OK results keep the process alive, which is harmless. |
| No React Native in `:pdf` | Pass | `MainApplication.onCreate` returns before `ReceiptIntake.sweep` and `loadReactNative` when the process name is not `packageName`. On API < 28 the name comes from `/proc/self/cmdline`, which is the path that matters here (API 24-25). `reactHost` is `lazy` and is never touched. Library providers without `android:process` run only in the main process. |
| Scope | Pass | The probe runs only when `Build.VERSION.SDK_INT < 26` (`ReceiptIntake.kt` L250). On API ≥ 26 the path is unchanged (QA D1: no `:pdf` process). |

### R1 (Low, availability): use an unstable provider reference in `check()`. Required before the G5 RC.

`ContentResolver.call()` takes a **stable** provider reference (AOSP `acquireProvider`) for the length of the call. If the provider process dies while a client holds a stable reference, ActivityManager kills the client too ("depends on provider … in dying proc"). Two paths can kill `:pdf` while the app still holds that reference:

- the `poisoned` branch, which kills the process inside `call()`; and
- the 100 ms delayed kill, if the app's `releaseProvider` IPC is slower than 100 ms (for example a GC pause on a low-RAM API 24 phone).

In both cases the **app process** dies. That brings back the user-visible D-1 crash, though much more rarely. No data is exposed and nothing is lost: the staged file is swept at the next launch, and the DB commits transactionally. QA's 20 rounds did not hit this race.

**Minimal fix (Mobile, about 6 lines):** in `check()`, use `ctx.contentResolver.acquireUnstableContentProviderClient("${ctx.packageName}.pdfprobe")`. Call `client.call(METHOD, staged.path, null)`, map `DeadObjectException`/`RemoteException` to `null`, and `close()` in `finally` (minSdk 24 has `close()`). Unstable clients get a `DeadObjectException` and are never killed. **Done when** a unit or emulator check runs the poisoned branch, for example two bad files back to back with no delay, and the app pid stays unchanged.

### R2 (Informational, optional): open the canonical file

`isStagingFile` checks `f.canonicalFile`, but `createRenderer(f)` opens the original path, so the check and the open happen at different times. Swapping a symlink in between needs write access to the app's private cache dir, which only the app's own UID has, so this is outside the threat model. Passing `f.canonicalFile` to `createRenderer` would close the gap at no cost.

## `[launch] db <code>` in release builds: ACCEPT

`AppRoot.tsx` L34 logs `console.log('[launch] db', r.ok ? 'OK' : r.error.code)`. The value set is closed: `OK`, `DB_KEY_MISSING`, `DB_KEY_INVALID`, `DB_SCHEMA_TOO_NEW`, `DB_OPEN_FAILED` (`DbOpenError` union). It never prints `found`/`supported`, key material, paths or record data. Logcat is not readable by third-party apps (`READ_LOGS` is signature/privileged since API 16). It is visible over adb and in bug reports, where a status code is acceptable.

**Condition (permanent):** the line logs only `error.code`. Never log the error object, a message, `found`/`supported`, or anything spread from `r`. An object would serialise every field, so any future field added to `DbOpenError` would leak into logcat. QA checks this as part of PER-04 (release logcat grep shows only `[launch] db <CODE>`).
