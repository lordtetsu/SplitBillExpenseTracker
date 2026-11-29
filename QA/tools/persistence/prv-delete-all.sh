#!/bin/bash
# PRV-13 / PRV-14 on a RELEASE build, emulator with `adb root` (google_apis image). Synthetic data only.
# usage: prv-delete-all.sh <serial> inv|onboard|delete [killAfterSeconds]|state
# inv      every file in the app data dir (size + path) and the app's AndroidKeyStore entries
#          (API < 28 keystore files are /data/misc/keystore/user_0/<uid>_*; on API 28+ use the debug `aliases` hook)
# onboard  welcome -> notice ack -> base currency BRL -> finish (testIDs from UX-010)
# delete   Settings -> Delete all -> step 1 -> type DELETE -> confirm; with a delay, kill -9 that long after confirm
# state    which root screen is showing (home / onboarding / db-key-missing / db-open-failed ...)
SER=$1; A="adb -s $SER"; PKG=com.lord.expenseTracker
sl() { perl -e "select(undef,undef,undef,$1)"; }
X() { $A shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 </dev/null; $A shell cat /sdcard/ui.xml </dev/null | tr '>' '\n'; }
tap() { local B i P="resource-id=\"$1\""; [ "${1#text=}" != "$1" ] && P="text=\"${1#text=}\""
  for i in 1 2 3 4 5 6 7 8 9 10; do  # wait up to ~10 s for the node, then tap its centre
    B=$(X | grep "$P" | head -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]".*/\1 \2 \3 \4/')
    [ -n "$B" ] && break; sl 1; done
  [ -z "$B" ] && { echo "NOT FOUND $1" >&2; return 1; }; set -- $B; $A shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )) </dev/null; }
state() { X | grep -oE 'resource-id="(home-screen|onboarding-[a-z-]+-screen|db-[a-z-]+|settings-delete-step2-state-[a-z]+)"' | head -2 | tr '\n' ' '; echo; }
case $2 in
  inv) U=$($A shell dumpsys package $PKG | grep -oE 'userId=[0-9]+' | head -1 | cut -d= -f2)
       $A shell "cd /data/data/$PKG && find . -type f -exec ls -ln {} \;" | awk '{print $5, $NF}' | sort -k2
       echo "keystore($U): $($A shell ls /data/misc/keystore/user_0/ 2>/dev/null | grep "^${U}_" | tr '\n' ' ')" ;;
  onboard) tap onboarding-start; tap onboarding-local-only-ack; tap onboarding-field-base-currency && tap currency-picker-field-search \
         && { $A shell input text BRL </dev/null; sl 1; tap currency-picker-all-row-0; } && tap onboarding-finish; sl 2; state ;;
  delete) tap tab-settings; sl 1.5; $A shell input swipe 540 1600 540 400 300; sl 1; tap settings-delete-all || exit 1
       tap dialog-data-delete-step1-confirm && tap settings-delete-step2-field-word || exit 1; sl 0.5; $A shell input text DELETE; sl 0.5
       $A shell input keyevent 111 2>/dev/null; sl 0.5   # hide the keyboard (ESC)
       P=$($A shell pidof $PKG | tr -d '\r'); tap settings-delete-step2-confirm || exit 1
       if [ -n "$3" ]; then sl "$3"; $A shell kill -9 "$P"; echo "killed $P at +$3s"; else sl 4; state; fi ;;
  state) state ;;
esac
