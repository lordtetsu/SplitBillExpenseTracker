#!/bin/bash
# PER-02 (QA-017, HO-0181): kill -9 in the middle of a UnitOfWork, N times, debug build only.
# usage: per02-kill-uow.sh <serial> <iterations> [latencyMs=200]
# Each iteration: open the harness connection, add <latency> ms before every statement, start
# `ltdebug://db/roundtrip` (real repositories + SqlUnitOfWork: person, txn, bill create = bill + revision +
# 2 participants + item + 2 shares, addRevision, payment, draft), kill -9 at a random 2.6-9.0 s (the
# bill-create and addRevision units at 200 ms), relaunch, reopen, read counts and check:
#   bill_participant = 2*rev, bill_item = rev, bill_item_share = 2*rev, bill <= rev <= 2*bill,
#   payment_event <= bill, and no count went down. Any violation = partial write = S1.
SER=$1; N=$2; LAT=${3:-200}; A="adb -s $SER"; PKG=com.lord.expenseTracker
sl() { perl -e "select(undef,undef,undef,$1)"; }
link() { $A shell am start -a android.intent.action.VIEW -d "\"ltdebug://db/$1\"" >/dev/null 2>&1 </dev/null; }
waitfor() { for i in $(seq 1 60); do $A logcat -d -s ReactNativeJS:V </dev/null | grep -qE "$1" && return 0; sl 0.5; done; return 1; }
counts() { $A logcat -c; link open; waitfor "'open', '(OK|FAILED)'" || echo "NO_OPEN"
  $A logcat -d -s ReactNativeJS:V | grep -oE "'open', '(OK|FAILED)'[^\r]*" | head -1 >&2
  link counts; waitfor "'counts', 'person" && $A logcat -d -s ReactNativeJS:V | grep -oE "person=[^']*" | head -1; }
check() { # $1 before counts, $2 after counts -> PASS/FAIL reason
  echo "$1|$2" | awk -F'|' '{ split($1, a, " "); split($2, b, " "); for (i in a) { split(a[i], x, "="); B[x[1]] = x[2] } for (i in b) { split(b[i], x, "="); C[x[1]] = x[2] }
    r = ""; for (k in B) if (C[k] + 0 < B[k] + 0) r = r " " k "-decreased"
    R = C["bill_revision"]; if (C["bill_participant"] != 2 * R) r = r " participants!=2rev"; if (C["bill_item"] != R) r = r " items!=rev"
    if (C["bill_item_share"] != 2 * R) r = r " shares!=2rev"; if (C["bill"] > R || R > 2 * C["bill"]) r = r " bill/rev"; if (C["payment_event"] > C["bill"]) r = r " payment>bill"
    print (r == "" ? "PASS" : "FAIL" r) }'; }
$A shell am start -n $PKG/.MainActivity >/dev/null </dev/null; sl 6
BEFORE=$(counts 2>/dev/null); echo "start: $BEFORE"; pass=0
for it in $(seq 1 "$N"); do
  link "fault?latency=$LAT"; sl 1; $A logcat -c
  D=$(awk -v s=$RANDOM 'BEGIN { srand(s); printf "%.2f", 2.6 + rand() * 6.4 }')
  PID=$($A shell pidof $PKG | tr -d '\r'); link roundtrip; sl "$D"
  $A shell run-as $PKG kill -9 "$PID" </dev/null
  DONE=$($A logcat -d -s ReactNativeJS:V </dev/null | grep -oE "'roundtrip', '[a-z_+]+', 'PASS'" | sed -E "s/'roundtrip', '([a-z_+]+)', 'PASS'/\1/" | tr '\n' ',')
  WAL=$($A shell run-as $PKG stat -c %s databases/ledger.db-wal 2>/dev/null </dev/null | tr -d '\r')
  sl 1; $A logcat -c; $A shell am start -n $PKG/.MainActivity >/dev/null </dev/null
  waitfor "'\[launch\] db', '[A-Z_]+'"; LAUNCH=$($A logcat -d -s ReactNativeJS:V | grep -oE "'\[launch\] db', '[A-Z_]+'" | head -1)
  AFTER=$(counts 2>/dev/null); V=$(check "$BEFORE" "$AFTER"); [ "${V%% *}" = PASS ] && pass=$((pass + 1))
  echo "it $it kill@+${D}s pid $PID passedBeforeKill=[${DONE%,}] wal=${WAL}B relaunch=$LAUNCH -> $AFTER :: $V"
  BEFORE=$AFTER
done
echo "PER-02 $pass/$N PASS"
