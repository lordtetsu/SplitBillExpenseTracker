#!/usr/bin/env bash
# OWNER-ONLY (HUM-009). Generates the Play *upload* key. Never run by an agent, never commit the output.
# Procedure and secret names: RELEASE/SIGNING.md.
# Usage: gen-upload-key.sh [output-dir]   (default: ~/lordtetsu-keys, must be OUTSIDE the repo)
set -euo pipefail

OUT="${1:-$HOME/lordtetsu-keys}"
ALIAS="lordtetsu-splitbill-upload"
KS="$OUT/splitbill-upload.p12"

command -v keytool >/dev/null || { echo "keytool not found: install JDK 17" >&2; exit 1; }
if git -C "$OUT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Refusing: $OUT is inside a git work tree. Pick a folder outside any repo." >&2; exit 1
fi
[[ -e "$KS" ]] && { echo "Refusing: $KS already exists (never overwrite an upload key)." >&2; exit 1; }
mkdir -p "$OUT" && chmod 700 "$OUT"

read -rsp "New keystore password (min 16 chars, save it in your password manager): " PW; echo
read -rsp "Repeat password: " PW2; echo
[[ "$PW" == "$PW2" && ${#PW} -ge 16 ]] || { echo "Passwords differ or shorter than 16 chars." >&2; exit 1; }

# PKCS12: key password == store password. RSA 4096, ~27 years validity (Play recommends upload key >= RSA 2048).
keytool -genkeypair -v -storetype PKCS12 -keystore "$KS" -alias "$ALIAS" \
  -keyalg RSA -keysize 4096 -validity 10000 \
  -dname "CN=lordtetsu, O=lordtetsu" -storepass "$PW" -keypass "$PW"
chmod 600 "$KS"

keytool -export -rfc -keystore "$KS" -alias "$ALIAS" -storepass "$PW" -file "$OUT/upload_certificate.pem"
base64 < "$KS" | tr -d '\n' > "$OUT/splitbill-upload.p12.base64"
chmod 600 "$OUT/splitbill-upload.p12.base64"

echo
echo "Done. Files in $OUT:"
echo "  splitbill-upload.p12          keystore  -> back up to 2 offline places (see SIGNING.md §5)"
echo "  splitbill-upload.p12.base64   for GitHub secret ANDROID_UPLOAD_KEYSTORE_BASE64, delete after upload"
echo "  upload_certificate.pem        public cert, safe to share"
echo "SHA-256 fingerprint (public, paste into RELEASE/SIGNING.md §3):"
keytool -list -v -keystore "$KS" -alias "$ALIAS" -storepass "$PW" | grep -E 'SHA256:'
echo "Key alias: $ALIAS"
