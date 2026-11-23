#!/bin/bash
# Copied from the QA-013 run 2026-11-23. Env: ACT=pick|pdf, KEYS=1 (API 24 DocumentsUI), DIRO=<device dir>, NOPUSH=1, WAIT=<polls>.
# QA-013 driver. usage: pickq.sh <serial> <fixture> [query]. Based on MO's pick.sh, parameterised by serial.
# Pushes only this fixture, opens ltdebug://receipt/pick, taps the first thumbnail, waits for the result,
# then prints [MO-030] lines, crash markers, pid liveness and the cache/ listing.
SER=$1; FX=$2; Q=${3:-?ocr=0}; N=$(basename "$FX"); A="adb -s $SER"; ACT=${ACT:-pick}; DIR=/sdcard/Pictures/ltfx; [ $ACT = pdf ] && DIR=/sdcard/Download/ltfx; DIR=${DIRO:-$DIR}
sl() { perl -e "select(undef,undef,undef,$1)"; }
[ "$NOPUSH" = 1 ] || $A shell "rm -f /sdcard/Pictures/ltfx/* /sdcard/Download/ltfx/*" >/dev/null 2>&1
[ "$NOPUSH" = 1 ] || $A shell content delete --uri content://media/external/images/media --where "_data\ LIKE\ \'%/ltfx/%\'" >/dev/null 2>&1
[ "$NOPUSH" = 1 ] || { $A shell mkdir -p $DIR; $A push "$FX" $DIR/$N >/dev/null; $A shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file://$DIR/$N >/dev/null 2>&1; }
sl 1.5
$A logcat -c
PID0=$($A shell pidof com.lord.expenseTracker)
$A shell am start -a android.intent.action.VIEW -d "'ltdebug://receipt/$ACT$Q'" >/dev/null
sl 3
bounds() { $A shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; $A shell cat /sdcard/ui.xml | tr '>' '\n' | grep -E "$1" | head -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/'; }
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do B=$(bounds 'content-desc="(Photo|Image) taken[^"]*"|text="'$N'"'); [ -n "$B" ] && break; sl 1; done
if [ -z "$B" ]; then echo "DRIVER: no thumbnail found"
elif [ "$KEYS" = 1 ]; then $A shell input keyevent 20; $A shell input keyevent 66  # API 24 DocumentsUI ignores injected taps on list items
else set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); fi
sl 1.5
B=$(bounds 'text="(Done|Add|Select)"'); [ -n "$B" ] && { set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); }
for i in $(seq 1 ${WAIT:-120}); do
  L=$($A logcat -d -s ReactNativeJS:V)
  echo "$L" | grep -qE "'ocr', '(OK|FAILED|SKIPPED)'|'pick', '[A-Z_]+', '[0-9]+ms'|'pdf', '[A-Z_]+', ''" && { echo "$L" | grep -qE "'pick', 'OK'" && ! echo "$L" | grep -qE "'ocr', " || break; }; [ $ACT = pdf ] && echo "$L" | grep -qE "'pdf', 'OK'" && { P=$(echo "$L" | grep -oE "pages [0-9]+" | head -1 | cut -d' ' -f2); [ $(echo "$L" | grep -cE "'pdf-page', [0-9]+, '[A-Z_]+'") -ge "${P:-99}" ] && [ $(echo "$L" | grep -cE "'ocr', '") -ge $(echo "$L" | grep -cE "'pdf-page', [0-9]+, 'OK'") ] && break; }
  $A logcat -d | grep -qE "FATAL EXCEPTION|ANR in com.lord|lowmemorykiller.*expenseTracker|Process com.lord.expenseTracker .*died" && break
  sl 0.5
done
$A logcat -d | grep -E "MO-030|LtReceipt|FATAL|ANR in com.lord|lowmemorykiller|lmkd.*expenseTracker|com.lord.expenseTracker.*(died|crash)" | sed -E 's/^.*(ReactNativeJS|LtReceipt|AndroidRuntime|ActivityManager|lowmemorykiller|lmkd): /\1: /' | cut -c1-220
echo "pid before=$PID0 after=$($A shell pidof com.lord.expenseTracker)"
echo "cache: $($A shell run-as com.lord.expenseTracker find cache -type f 2>/dev/null | grep -v -E 'http-cache|image_cache' | tr '\n' ' ')"
