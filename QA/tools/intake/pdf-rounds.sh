#!/bin/bash
# D-1 / ST-RCP-02 AC3 driver (MO-056). usage: pdf-rounds.sh <serial> <rounds> <valid.pdf>[,<valid2.pdf>] <bad1.pdf> [bad2.pdf ...]
# Round i picks bad[i mod n] then a valid PDF in the SAME app process, through the debug harness
# (ltdebug://receipt/pdf?ocr=0). API 24-25 DocumentsUI ignores taps on list items, so files are chosen
# with DPAD keys: the folder /sdcard/Download/ltfx holds only the file under test, and DocumentsUI must
# already be parked in that folder (navigate there once by hand). Prints one line per pick plus pids.
SER=$1; R=$2; IFS=, read -ra VAL <<< "$3"; shift 3; BAD=("$@"); A="adb -s $SER"
sl() { perl -e "select(undef,undef,undef,$1)"; }
ui() { $A shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; $A shell cat /sdcard/ui.xml; }
pick() {  # $1 fixture -> echoes "<code> <detail>"
  local N; N=$(basename "$1")
  $A shell 'rm -rf /sdcard/Download/ltfx; mkdir -p /sdcard/Download/ltfx' </dev/null
  $A push "$1" /sdcard/Download/ltfx/$N >/dev/null </dev/null
  $A shell content delete --uri content://media/external/file --where "_data\ LIKE\ \'%/Download/ltfx/%\'" >/dev/null 2>&1 </dev/null
  $A shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/ltfx/$N >/dev/null </dev/null
  sl 1; $A logcat -c
  $A shell am start -a android.intent.action.VIEW -d "'ltdebug://receipt/pdf?ocr=0'" >/dev/null 2>&1 </dev/null
  # API 25 opens at Recent until one pick completes: walk storage root > Download > ltfx by taps (API 25 accepts them).
  local X B
  for i in 1 2 3 4 5 6 7 8; do sl 1; X=$(ui | tr '>' '\n')
    echo "$X" | grep -q "text=\"$N\"" && break
    for t in ltfx Download 'Android SDK built for arm64'; do
      B=$(echo "$X" | grep "text=\"$t\"" | tail -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/')
      [ -n "$B" ] && { set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )) </dev/null; break; }
    done
    [ -z "$B" ] && $A shell input tap 73 137 </dev/null  # open the roots drawer
  done
  if [ "${TAPS:-0}" = 1 ]; then B=$(echo "$X" | grep "text=\"$N\"" | tail -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/'); set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )) </dev/null
  else $A shell input keyevent 20 </dev/null; $A shell input keyevent 66 </dev/null; fi  # API 24 DocumentsUI ignores taps on list items
  local L=""
  for i in $(seq 1 40); do
    L=$($A logcat -d 2>/dev/null </dev/null)
    echo "$L" | grep -qE "'pdf', '[A-Z_]+'" && { echo "$L" | grep -qE "'pdf', 'OK'" || break
      P=$(echo "$L" | grep -oE "pages [0-9]+" | head -1 | cut -d' ' -f2)
      [ "$(echo "$L" | grep -cE "'pdf-page', [0-9]+, '")" -ge "${P:-99}" ] && break; }
    echo "$L" | grep -qE "Fatal signal|FATAL EXCEPTION|Process com.lord.expenseTracker \(pid [0-9]+\) has died" && { sl 2; L=$($A logcat -d </dev/null); break; }
    sl 0.5
  done
  local R0 PG CR
  R0=$(echo "$L" | grep -oE "'pdf', '[A-Z_]+', '[^']*'" | head -1)
  PG=$(echo "$L" | grep -oE "'pdf-page', [0-9]+, '[A-Z_]+'" | tr '\n' ' ')
  CR=$(echo "$L" | grep -E "Fatal signal|FATAL EXCEPTION|libpdfium|has died|expenseTracker:pdf" | sed -E 's/^[0-9-]+ [0-9:.]+ +//' | cut -c1-160 | tr '\n' '|')
  echo "${R0:-NO_RESULT} ${PG}${CR:+ CRASHLOG[$CR]}"
}
echo "device $SER sdk $($A shell getprop ro.build.version.sdk | tr -d '\r') start app pid $($A shell pidof com.lord.expenseTracker | tr -d '\r')"
for r in $(seq 1 "$R"); do
  b=${BAD[$(( (r - 1) % ${#BAD[@]} ))]}; v=${VAL[$(( (r - 1) % ${#VAL[@]} ))]}
  echo "round $r bad  $(basename "$b"): $(pick "$b")  app=$($A shell pidof com.lord.expenseTracker | tr -d '\r') pdfproc=$($A shell ps | grep 'expenseTracker:pdf' | awk '{print $2}' | tr -d '\r')"
  echo "round $r good $(basename "$v"): $(pick "$v")  app=$($A shell pidof com.lord.expenseTracker | tr -d '\r') pdfproc=$($A shell ps | grep 'expenseTracker:pdf' | awk '{print $2}' | tr -d '\r')"
done
echo "cache: $($A shell run-as com.lord.expenseTracker find cache -type f 2>/dev/null | grep -v -E 'http-cache|image_cache' | tr '\n' ' ')"
