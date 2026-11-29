#!/usr/bin/env bash
# MO-044 / ADR-MO-006: build our own libcrypto-only OpenSSL prefab AAR for op-sqlite (SQLCipher)
# from the official OpenSSL release tarball, and publish it into android/third-party-maven/.
#
# Usage: scripts/openssl/build-openssl-aar.sh [work-dir]
#   Needs: curl, perl, make, zip, shasum, Android NDK 27.1 (ANDROID_NDK_HOME or the SDK default),
#          and a PGP verifier: `gpg` on PATH, or PGPY_PYTHON=<python with PGPy> (uses verify-pgp.py).
# Recipe follows ronickg/ndkports openssl/build.gradle.kts (tag openssl-3.6.2-3): same Configure flags,
# but API 24 (our minSdk), libcrypto only (no libssl, review F2), stripped, deterministic zip.
set -euo pipefail

# --- pins (change only together with ADR-MO-006 + verification-metadata.xml) ---
VERSION=3.5.9 # 3.5 LTS, supported to 2030-04-08 (MO-075, REVIEW-ADR-MO-006 M1)
TARBALL_SHA256=603f5602e2eef00d77fbd429d34dcd5822bb301757a1bc9cdb24c670f1eb859a
PGP_FPR=B146647E45A7B33947AB226B2A2C87D161692D40 # OpenSSL release key since 2026-05 (signs 3.5.9 and 3.6.5 via subkey 64ED7B1DCCE71CB2);
# openssl-release-key.asc = openssl-library.org/source/pubkeys.asc, fingerprint cross-checked on keyserver.ubuntu.com
NDK_VERSION=27.1.12297006
API=24
ABIS="arm64-v8a armeabi-v7a x86 x86_64"
GROUP_PATH=com/lord/thirdparty
ARTIFACT=openssl
AAR_VERSION=${VERSION}-lt1
EPOCH=1790640000 # 2026-09-29T00:00:00Z (3.5.9 release day): fixed mtime for reproducible zips/tars
# -------------------------------------------------------------------------------

HERE=$(cd "$(dirname "$0")" && pwd)
MOBILE=$(cd "$HERE/../.." && pwd)
WORK=${1:-$(mktemp -d)}
NDK=${ANDROID_NDK_HOME:-$HOME/Library/Android/sdk/ndk/$NDK_VERSION}
case "$(uname -s)" in Darwin) HOST=darwin-x86_64 ;; *) HOST=linux-x86_64 ;; esac
TC=$NDK/toolchains/llvm/prebuilt/$HOST/bin
REL="https://github.com/openssl/openssl/releases/download/openssl-$VERSION"
TGZ=openssl-$VERSION.tar.gz

grep -q "$NDK_VERSION" "$NDK/source.properties" || { echo "NDK $NDK_VERSION not found at $NDK" >&2; exit 1; }
mkdir -p "$WORK/dl"
cd "$WORK/dl"

# 1. Fetch and verify: pinned sha256, the sha256 published next to the release, and OpenSSL's PGP signature.
for f in "$TGZ" "$TGZ.sha256" "$TGZ.asc"; do [ -s "$f" ] || curl -sSfL -o "$f" "$REL/$f"; done
actual=$(shasum -a 256 "$TGZ" | cut -d' ' -f1)
published=$(cut -d' ' -f1 < "$TGZ.sha256")
[ "$actual" = "$published" ] || { echo "sha256 does not match the published .sha256" >&2; exit 1; }
[ "$actual" = "$TARBALL_SHA256" ] || { echo "sha256 $actual does not match the pinned value" >&2; exit 1; }
KEY="$HERE/openssl-release-key.asc"
if command -v gpg >/dev/null; then
  export GNUPGHOME="$WORK/gnupg"; mkdir -p -m 700 "$GNUPGHOME"
  gpg --batch --quiet --import "$KEY"
  gpg --batch --status-fd 1 --verify "$TGZ.asc" "$TGZ" | grep -q "^\[GNUPG:\] VALIDSIG .* $PGP_FPR$" \
    || { echo "PGP signature is not by $PGP_FPR" >&2; exit 1; }
else
  "${PGPY_PYTHON:?no gpg on PATH; set PGPY_PYTHON to a python with PGPy}" -I "$HERE/verify-pgp.py" "$KEY" "$PGP_FPR" "$TGZ.asc" "$TGZ"
fi
echo "verified $TGZ sha256=$actual pgp=$PGP_FPR"

# 2. Build libcrypto.so per ABI.
export SOURCE_DATE_EPOCH=$EPOCH
export ANDROID_NDK_ROOT=$NDK ANDROID_NDK_HOME=$NDK PATH="$TC:$PATH"
STAGE="$WORK/aar"
rm -rf "$STAGE"
for abi in $ABIS; do
  case $abi in arm64-v8a) t=android-arm64 ;; armeabi-v7a) t=android-arm ;; x86) t=android-x86 ;; x86_64) t=android-x86_64 ;; esac
  src="$WORK/build-$abi"
  rm -rf "$src"; mkdir -p "$src"
  tar -xzf "$TGZ" -C "$src" --strip-components 1
  (cd "$src"
   ./Configure "$t" -D__ANDROID_API__=$API shared no-sctp no-apps no-docs no-tests \
     -Wl,-z,max-page-size=16384 -Wl,-z,common-page-size=16384 \
     -fstack-protector-strong -D_FORTIFY_SOURCE=2 >"$WORK/build-$abi.log" 2>&1
   # Sources compile by relative path; no absolute work dir reaches the binary (CFLAGS are embedded verbatim).
   make -j"$(sysctl -n hw.ncpu 2>/dev/null || nproc)" build_libs SHLIB_EXT=.so >>"$WORK/build-$abi.log" 2>&1) \
    || { echo "build failed for $abi, see $WORK/build-$abi.log" >&2; exit 1; }
  out="$STAGE/prefab/modules/crypto/libs/android.$abi"
  mkdir -p "$out"
  # .comment holds the host clang flavour (Darwin "-bolt" vs Linux "+bolt"): drop it so the AAR is host-independent (F8).
  "$TC/llvm-strip" --strip-unneeded --remove-section=.comment -o "$out/libcrypto.so" "$src/libcrypto.so"
  printf '{"abi":"%s","api":%s,"ndk":27,"stl":"none"}' "$abi" "$API" > "$out/abi.json"
  # Per-ABI headers: configuration.h differs (THIRTY_TWO_BIT vs SIXTY_FOUR_BIT_LONG, BN_LLONG, RC4_INT).
  mkdir -p "$out/include"
  cp -R "$src/include/openssl" "$out/include/"
  echo "built $abi"
done

# 3. Prefab AAR layout (package "openssl", module "crypto": what op-sqlite's CMake links as openssl::crypto).
printf '{"name":"openssl","schema_version":1,"dependencies":[],"version":"%s"}' "$VERSION" > "$STAGE/prefab/prefab.json"
printf '{}' > "$STAGE/prefab/modules/crypto/module.json"
mkdir -p "$STAGE/META-INF"
cp "$WORK/build-arm64-v8a/LICENSE.txt" "$STAGE/META-INF/LICENSE.txt"
printf '<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.lord.thirdparty.openssl">\n  <uses-sdk android:minSdkVersion="%s"/>\n</manifest>\n' "$API" > "$STAGE/AndroidManifest.xml"

REPO="$MOBILE/android/third-party-maven/$GROUP_PATH/$ARTIFACT/$AAR_VERSION"
mkdir -p "$REPO"
AAR="$REPO/$ARTIFACT-$AAR_VERSION.aar"
rm -f "$AAR"
STAMP=$(TZ=UTC date -r $EPOCH +%Y%m%d%H%M.%S 2>/dev/null || TZ=UTC date -d @$EPOCH +%Y%m%d%H%M.%S)
(cd "$STAGE" && TZ=UTC find . -exec touch -h -t "$STAMP" {} + \
  && find . -type f | LC_ALL=C sort | sed 's|^\./||' | TZ=UTC zip -X -q -D "$AAR" -@)
cat > "$REPO/$ARTIFACT-$AAR_VERSION.pom" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.lord.thirdparty</groupId>
  <artifactId>$ARTIFACT</artifactId>
  <version>$AAR_VERSION</version>
  <packaging>aar</packaging>
  <name>OpenSSL libcrypto $VERSION (prefab)</name>
  <description>libcrypto only, built from the PGP-verified openssl-$VERSION release by MOBILE/scripts/openssl/build-openssl-aar.sh (ADR-MO-006).</description>
  <licenses><license><name>Apache-2.0</name><url>https://www.apache.org/licenses/LICENSE-2.0</url></license></licenses>
</project>
EOF
(cd "$REPO" && shasum -a 256 ./*.aar ./*.pom)
