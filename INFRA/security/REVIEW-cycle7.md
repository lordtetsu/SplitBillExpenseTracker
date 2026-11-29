# Security review: cycle 7, wave C

- **Reviewer:** lt-devops-security · **Date:** 2026-11-29 · **Commit reviewed:** `405c777` (branch `team/v1.0`, working tree)
- **Handoffs answered:** HO-0227 (see `../ENVIRONMENTS.md` §3, `REVIEW-ADR-MO-006.md` M3), HO-0222, HO-0229, HO-0231, HO-0215 (`../ENVIRONMENTS.md` §4).
- **Veto:** none. **G4:** no new critical or high finding. One Medium (repo setting G-1, Dependabot alerts off; owner fix in ENVIRONMENTS §3.2).

## 1. HO-0222: `LtVault.packageName()` and CLDR `currencyNames.json`: ACCEPT

- `packageName()` returns `reactApplicationContext.packageName` (`VaultModule.kt:35`): the public applicationId, sync, no I/O. It does not touch the key, the KEK alias or `dbFileName()` (still the constant literal, HO-0074). Its only use is the Play listing link on `DbSchemaTooNewScreen`, built from our own package, so no caller-controlled intent target. No finding.
- `currencyNames.json` is static data generated from Node's full-ICU CLDR (Unicode License v3). No code, no runtime dependency, no network. **Yes, it belongs in the licences list**, and Release already added it (`RELEASE/LICENSES.md` §1, rev 2). The licences screen must carry the Unicode copyright and permission notice.
- Info (Mobile, optional): the output depends on the Node/ICU version that runs `gen-currency-names.js` (this Mac: Node 20.20.1, CLDR 48.0; `.nvmrc` says 22). Generate with the `.nvmrc` Node and write `process.versions.cldr` into LICENSES.md so "as generated" names a version and `--check` is reproducible.

## 2. HO-0229: S8 per-unit "uniqueness claim" (BACKEND/decisions/REVIEW-ADR-MO-002.md amendment): ACCEPT the baseline; claim only as an optional optimisation under conditions

S6, S7 and S9 have no security finding: atomic units, causal hold-and-retry and structural-only remote validation all fail closed.

**S8 baseline (first unit in server sequence wins on apply, later ones become `sync_conflict`, user resolves) is accepted and stays authoritative** even if a claim is added. Reason: the server is untrusted for integrity under E2EE; a server can drop, reorder or falsely answer `409`, so push-time rejection can never replace the apply-time check.

Recommendation for BE-020: **ship without the claim** unless UX shows push-time rejection is needed. If it is designed in, these conditions apply:

| # | Condition |
|---|---|
| U1 | Claim = HMAC-SHA-256 under a key derived by HKDF from the shared-ledger key with its own domain label (e.g. `"lt/v1/unit-claim"`) over the canonical target (`reverses_event_id`). Never a plain hash of an ID (guessable, linkable across ledgers). |
| U2 | **Every** unit carries exactly one claim of fixed size; units with nothing to claim carry a random value. Otherwise the claim's presence marks the unit as a reversal (the leak Backend named). |
| U3 | Accepted leak, to be written in the BE-020 ADR: two units with the same claim tell the server "these two compete for the same target". The target itself stays hidden. |
| U4 | `409 UNIT_CLAIM_CONFLICT` is advisory: the client still runs S8 on apply and never discards a unit because of a `409` alone. |
| U5 | Claims are scoped per ledger on the server, cannot be listed by other accounts, and are deleted with the ledger. A member who pre-claims a target can block corrections; that is no worse than pushing a conflicting unit and is resolved the same way (S8 baseline). |
| U6 | Crypto review of the KDF labels in the v1.3 JOSE/crypto ADR review (THREAT_MODEL §7). |

## 3. HO-0231: FAQ "Your records can't be opened…" and CLOSED_TEST_PLAYBOOK §4: OK with two wording changes

What is correct: "Nothing has been deleted at this point" (true: the DB file is kept until Reset); the warning that **Reset app data** and Android **Clear storage** delete everything permanently with no backup; "Files you've already exported aren't affected"; "Don't send your records"; the playbook rule "never suggest Clear storage or Reset without saying it deletes everything". The system-update step is harmless.

Changes (the FAQ merges two states; only `dbOpenFailed` is "usually temporary", while `dbKeyMissing` is often permanent, as the in-app body says):

1. Line "This is often temporary…": replace "often" with "sometimes" (matches `state.dbKeyMissing.retryBody`).
   - id: "Ini sering hanya sementara" → "Ini kadang hanya sementara".
2. Add after step 4 (no false hope that support can recover data):
   - en: "We can't recover records from a distance, but we can check with you whether waiting might help before you reset."
   - id: "Kami tidak bisa memulihkan catatan dari jarak jauh, tetapi kami bisa memeriksa bersama Anda apakah menunggu bisa membantu sebelum Anda me-reset."
