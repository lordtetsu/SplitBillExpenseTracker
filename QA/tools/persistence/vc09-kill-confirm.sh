#!/bin/bash
# VC-09 / A17 / ST-SPL-04 AC1 (HO-0210): kill -9 during bill confirm, N times. DEBUG build only (ltdebug hooks, run-as).
# usage: vc09-kill-confirm.sh <serial> <iterations> [latencyMs=300] [maxKillSec=8]
# Pre: onboarded app on Home. Each iteration gets a draft to Review (resumes a kept draft, or builds a new one:
# item "Kopi" 1 x 30000, people Me + new person "Q<it>", equal), sets <latency> ms before every statement,
# taps Confirm, kill -9 at a random 0.3..max s, relaunches and reads table counts through ltdebug://db/counts.
# Pass per iteration = exactly one of:
#   KEPT     no bill-table count changed, person unchanged, bill_draft = 1 (draft preserved, nothing partial)
#   COMPLETE bill +1, bill_revision +1, bill_item +1, bill_participant +2, bill_item_share +2, person +new, bill_draft = 0
# Anything else = partial write = S1. Needs ui.sh (testID driver) next to this script or at $UI.
SER=$1; N=$2; LAT=${3:-300}; MAXK=${4:-8}
UI=${UI:-$(dirname "$0")/ui.sh}; . "$UI"
counts() { local i; for i in 1 2 3 4; do $A logcat -c; link db/open; sl 1.5
    js | grep -q "'open', 'OK'" && break; sl 1; done
  $A logcat -c; link db/counts; sl 1.5; js | grep -oE "person=[^']*" | head -1; }
get() { echo "$1" | tr ' ' '\n' | grep "^$2=" | cut -d= -f2; }
build() { tap home-quick-split-manual || return 1; sl 1.5
  if has bill-items-item-row-0; then NEWP=$KEEPNEW; else  # no draft: build one
    tap bill-items-add; fill item-sheet-field-name Kopi && fill item-sheet-field-qty 1 && fill item-sheet-field-unit-price 30000 || return 1
    hidekb; mid item-sheet-save; tap item-sheet-save; sl 0.8; NEWP=0; fi
  ftap bill-items-continue; sl 1
  if ! has bill-people-person-row-1; then fill bill-people-field-name "Q$it" && tap bill-people-add || return 1; hidekb; NEWP=1; fi
  ftap bill-people-continue; sl 1; ftap bill-split-continue; sl 1.5; seek bill-review-confirm; }
# Wait for the app's own launch open before the harness opens its second connection: two concurrent opens of
# the encrypted DB race (one side gets DB_OPEN_FAILED; seen 2026-11-24 it 5). LAUNCH = the app's launch code.
relaunch() { local i; $A logcat -c; $A shell am start -n $PKG/.MainActivity >/dev/null </dev/null
  for i in $(seq 1 30); do LAUNCH=$(js | grep -oE "'\[launch\] db', '[A-Z_]+'" | head -1); [ -n "$LAUNCH" ] && break; sl 0.5; done; sl 2; }
BEFORE=$(counts); echo "start: $BEFORE"; pass=0; kept=0; done_=0; KEEPNEW=${KEEPNEW:-0}  # 1 when starting on a kept draft that holds a new person
for it in $(seq 1 "$N"); do
  build || { echo "it $it BUILD FAILED: $(ids | cut -c1-200)"; break; }
  B=$(bounds bill-review-confirm); set -- $B
  link "db/fault?latency=$LAT"; sl 1
  D=$(awk -v s=$RANDOM -v m=$MAXK 'BEGIN { srand(s); printf "%.2f", 0.3 + rand() * (m - 0.3) }')
  PID=$($A shell pidof $PKG | tr -d '\r')
  $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )) </dev/null; sl "$D"
  $A shell run-as $PKG kill -9 "$PID" </dev/null; sl 1; relaunch
  AFTER=$(counts)
  V=$(awk -v b="$BEFORE" -v a="$AFTER" -v np="$NEWP" 'BEGIN { n = split(b, x, " "); for (i = 1; i <= n; i++) { split(x[i], k, "="); B[k[1]] = k[2] }
      n = split(a, x, " "); for (i = 1; i <= n; i++) { split(x[i], k, "="); C[k[1]] = k[2] }
      d = C["bill"] - B["bill"]
      if (d == 0 && C["bill_revision"] == B["bill_revision"] && C["bill_participant"] == B["bill_participant"] && C["bill_item"] == B["bill_item"] \
          && C["bill_item_share"] == B["bill_item_share"] && C["person"] == B["person"] && C["bill_draft"] == 1) print "KEPT"
      else if (d == 1 && C["bill_revision"] - B["bill_revision"] == 1 && C["bill_item"] - B["bill_item"] == 1 && C["bill_participant"] - B["bill_participant"] == 2 \
          && C["bill_item_share"] - B["bill_item_share"] == 2 && C["person"] - B["person"] == np && C["bill_draft"] == 0) print "COMPLETE"
      else print "PARTIAL" }')
  case $V in KEPT) pass=$((pass+1)); kept=$((kept+1)); KEEPNEW=$NEWP ;; COMPLETE) pass=$((pass+1)); done_=$((done_+1)); KEEPNEW=0 ;; esac
  [ "$LAUNCH" = "'[launch] db', 'OK'" ] || V="$V LAUNCH-NOT-OK"
  echo "it $it kill@+${D}s pid $PID newPeople=$NEWP launch=${LAUNCH:-none} -> $AFTER :: $V"
  BEFORE=$AFTER
done
echo "VC-09 $pass/$N PASS (kept=$kept complete=$done_)"
