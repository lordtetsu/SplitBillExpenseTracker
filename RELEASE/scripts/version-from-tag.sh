#!/usr/bin/env bash
# Derive Android versionName/versionCode from a git tag. Scheme: RELEASE/IDENTITY.md §3.
#   vX.Y.Z-rc.N -> versionName X.Y.Z-rc.N, versionCode X*1000000 + Y*10000 + Z*100 + N   (N = 1..98)
#   vX.Y.Z      -> versionName X.Y.Z,      versionCode X*1000000 + Y*10000 + Z*100 + 99
# Usage: version-from-tag.sh <tag>   -> prints "VERSION_NAME=... VERSION_CODE=..." lines
#        version-from-tag.sh --self-test
set -euo pipefail

derive() {
  local tag="$1" re='^v([0-9]+)\.([0-9]+)\.([0-9]+)(-rc\.([0-9]+))?$'
  [[ "$tag" =~ $re ]] || { echo "bad tag '$tag' (want vX.Y.Z or vX.Y.Z-rc.N)" >&2; return 1; }
  local ma=$((10#${BASH_REMATCH[1]})) mi=$((10#${BASH_REMATCH[2]})) pa=$((10#${BASH_REMATCH[3]})) rc="${BASH_REMATCH[5]:-}"
  local b=99
  if [[ -n "$rc" ]]; then b=$((10#$rc)); fi
  (( mi <= 99 && pa <= 99 && b >= 1 && b <= 99 && ma >= 1 && ma <= 2099 )) || { echo "out of range: $tag" >&2; return 1; }
  if [[ -n "$rc" && $b -eq 99 ]]; then echo "rc.99 collides with final: $tag" >&2; return 1; fi
  echo "VERSION_NAME=${tag#v}"
  echo "VERSION_CODE=$(( ma*1000000 + mi*10000 + pa*100 + b ))"
}

if [[ "${1:-}" == "--self-test" ]]; then
  t() { [[ "$(derive "$1" | tail -1)" == "VERSION_CODE=$2" ]] || { echo "FAIL $1"; exit 1; }; }
  t v1.0.0-rc.1 1000001; t v1.0.0 1000099; t v1.0.1-rc.1 1000101; t v1.1.0 1010099; t v2.3.4-rc.12 2030412
  for bad in 1.0.0 v1.0 v1.100.0 v1.0.0-rc.0 v1.0.0-rc.99 v0.9.0 v1.0.0-beta.1; do
    if derive "$bad" >/dev/null 2>&1; then echo "FAIL accepted $bad"; exit 1; fi
  done
  echo "self-test OK"; exit 0
fi
derive "${1:?tag required}"
