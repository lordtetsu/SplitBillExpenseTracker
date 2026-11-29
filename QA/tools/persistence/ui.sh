#!/bin/bash
# QA UI driver (source me): SER must be set. testID taps via uiautomator dump (resource-id = testID in RN).
A="adb -s $SER"; PKG=com.lord.expenseTracker
sl() { perl -e "select(undef,undef,undef,$1)"; }
X() { $A shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 </dev/null; $A shell cat /sdcard/ui.xml </dev/null | tr '>' '\n'; }
bounds() { X | grep "resource-id=\"$1\"" | head -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/'; }
has() { X | grep -q "resource-id=\"$1\""; }
tap() { local B i P="resource-id=\"$1\""; [ "${1#text=}" != "$1" ] && P="text=\"${1#text=}\""
  for i in 1 2 3 4 5 6 7 8; do
    B=$(X | grep "$P" | head -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/')
    [ -n "$B" ] && break; sl 0.7; done
  [ -z "$B" ] && { echo "NOT FOUND $1" >&2; return 1; }; set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )) </dev/null; sl 0.6; }
# scroll down until testID visible (max 8 swipes)
seek() { local i; for i in 1 2 3 4 5 6 7 8; do has "$1" && return 0; $A shell input swipe 540 1500 540 900 400 </dev/null; sl 0.6; done; has "$1"; }
up() { local i; for i in 1 2 3 4 5 6; do $A shell input swipe 540 700 540 1700 300 </dev/null; done; sl 0.5; }
ftap() { seek "$1" && tap "$1"; }
typ() { $A shell input text "$1" </dev/null; sl 0.4; }
clr() { local k="" i; for i in $(seq 1 ${1:-20}); do k="$k 67"; done; $A shell input keyevent KEYCODE_MOVE_END </dev/null; $A shell input keyevent $k </dev/null; sl 0.3; }
focused() { X | grep 'focused="true"' | grep -oE 'resource-id="[^"]+"' | tail -1 | cut -d'"' -f2; }
val() { X | grep "resource-id=\"$1\"" | head -1 | sed -E 's/^.* text="([^"]*)" resource-id.*$/\1/'; }
# bring testID into the upper part of the screen (keyboard-safe): y-centre < MIDY
MIDY=${MIDY:-1000}
mid() { local i b c id="$1"; for i in 1 2 3 4 5 6; do b=$(bounds "$id"); [ -z "$b" ] && { $A shell input swipe 540 1500 540 900 400 </dev/null; sl 0.5; continue; }
  set -- $b; c=$(( ($2+$4)/2 )); [ $c -lt $MIDY ] && [ $c -gt 250 ] && return 0
  if [ $c -ge $MIDY ]; then $A shell input swipe 540 1400 540 $((1400 - (c - MIDY) - 200)) 600 </dev/null; else $A shell input swipe 540 900 540 1300 600 </dev/null; fi; sl 0.6; done; }
fill() { local i n got want; hidekb; mid "$1"; for i in 1 2 3; do tap "$1" || return 1; [ "$(focused)" = "$1" ] && break; sl 0.8; done
  n=$(val "$1" | wc -c); clr $((n + 2)); typ "$2"; sl 0.5; got=$(val "$1"); want=$(printf '%s' "$2" | sed 's/%s/ /g')
  [ "$got" = "$want" ] || { echo "FILL MISMATCH $1 got='$got' want='$want'" >&2; return 1; }; }
back() { $A shell input keyevent 4 </dev/null; sl 0.6; }
# Back closes the IME; only send it when the IME is shown (ESC is Back on API 24, it would leave the screen)
hidekb() { $A shell dumpsys input_method </dev/null | grep -q "mInputShown=true" && { $A shell input keyevent 4 </dev/null; sl 0.5; }; return 0; }
# text/content-desc of the node with testID
txt() { X | grep "resource-id=\"$1\"" | head -1 | grep -oE '(text|content-desc)="[^"]*"' | tr '\n' ' '; echo; }
texts() { X | grep -oE 'resource-id="[^"]+"|text="[^"]+"|content-desc="[^"]+"' | paste -sd' ' -; }
ids() { X | grep -oE 'resource-id="[^"]+"' | sed 's/resource-id=//' | tr -d '"' | grep -v '^android:\|^com\.' | paste -sd' ' -; }
link() { $A shell am start -a android.intent.action.VIEW -d "\"ltdebug://$1\"" >/dev/null 2>&1 </dev/null; }
js() { $A logcat -d -s ReactNativeJS:V </dev/null; }
