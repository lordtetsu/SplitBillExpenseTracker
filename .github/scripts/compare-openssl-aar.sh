#!/usr/bin/env bash
# OPS-010: compare committed vs rebuilt OpenSSL Maven dirs. usage: compare-openssl-aar.sh <committed-dir> <rebuilt-dir>
# Equal files pass. An .aar that differs passes only if every entry is equal, comparing .so files with their
# .comment section removed (host clang build identity, see openssl-aar.yml). Needs OBJCOPY=<llvm-objcopy>, unzip.
set -euo pipefail
old=$1 new=$2
: "${OBJCOPY:?set OBJCOPY to the NDK llvm-objcopy}"
list() { (cd "$1" && find . -type f | LC_ALL=C sort); }
diff <(list "$old") <(list "$new") || { echo "::error::file list differs"; exit 1; }

fail=0
while read -r f; do
  if cmp -s "$old/$f" "$new/$f"; then echo "identical  $f"; continue; fi
  case $f in
    *.aar)
      t=$(mktemp -d); mkdir "$t/a" "$t/b"
      unzip -q "$old/$f" -d "$t/a"; unzip -q "$new/$f" -d "$t/b"
      diff <(list "$t/a") <(list "$t/b") || { echo "::error::$f entry list differs"; fail=1; continue; }
      while read -r e; do
        case $e in *.so) "$OBJCOPY" --remove-section=.comment "$t/a/$e"; "$OBJCOPY" --remove-section=.comment "$t/b/$e" ;; esac
        cmp -s "$t/a/$e" "$t/b/$e" || { echo "::error::$f: $e differs"; fail=1; }
      done < <(list "$t/a")
      [ $fail = 0 ] && echo "equivalent $f (only .so .comment differs)" ;;
    *) echo "::error::$f differs"; fail=1 ;;
  esac
done < <(list "$old")
exit $fail
