#!/bin/bash
# HO-0188 / PRV: "Reset app data" from DbKeyMissing must wipe the same scope as Settings -> Delete all.
# DEBUG build only (run-as + DebugHooksReceiver). Synthetic data only.
# usage: prv-reset-scope.sh <serial> plant|inv
#   plant  stage marker files where user data could live: files/receipts/qa-plant.jpg, cache/qa-plant.tmp,
#          no_backup/qa-plant.bin, shared_prefs/qa-plant.xml, databases/qa-plant.db
#   inv    sorted listing of every file in the app data dir (size path; code_cache skipped) + our Keystore aliases
SER=$1; A="adb -s $SER"; PKG=com.lord.expenseTracker
case $2 in
  plant) $A shell "run-as $PKG sh -c 'mkdir -p files/receipts cache no_backup shared_prefs databases && echo qa > files/receipts/qa-plant.jpg && echo qa > cache/qa-plant.tmp && echo qa > no_backup/qa-plant.bin && echo \"<map/>\" > shared_prefs/qa-plant.xml && echo qa > databases/qa-plant.db && echo planted'" ;;
  inv) $A shell "run-as $PKG find . -type f" | tr -d '\r' | grep -v '^./code_cache/' | sort | while read -r f; do
         echo "$($A shell "run-as $PKG stat -c %s '$f'" </dev/null | tr -d '\r') $f"; done
       $A logcat -c; $A shell am broadcast -n $PKG/.vault.DebugHooksReceiver --es cmd aliases >/dev/null; sleep 1
       $A logcat -d -s LtDebug:V | grep -oE 'aliases total=.*' | head -1 ;;
esac
