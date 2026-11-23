"""Fallback PGP check for build-openssl-aar.sh when `gpg` is not installed (needs PGPy).

usage: python -I verify-pgp.py <keyring.asc> <expected-primary-fingerprint> <file.asc> <file>
Exits non-zero unless <file.asc> is a valid signature over <file> made by the pinned key or one of its subkeys.
"""
import sys

import pgpy

keyring_path, want_fpr, sig_path, data_path = sys.argv[1:5]
END = "-----END PGP PUBLIC KEY BLOCK-----"
key = None
for block in open(keyring_path).read().split(END):
    if "BEGIN PGP PUBLIC KEY BLOCK" in block:
        k, _ = pgpy.PGPKey.from_blob(block + END + "\n")
        if str(k.fingerprint).replace(" ", "") == want_fpr:
            key = k
if key is None:
    sys.exit(f"pinned key {want_fpr} not in {keyring_path}")

sig = pgpy.PGPSignature.from_file(sig_path)
signer = next((k for k in [key, *key.subkeys.values()] if k.fingerprint.keyid == sig.signer), None)
if signer is None:
    sys.exit(f"signature issuer {sig.signer} is not {want_fpr} or one of its subkeys")
with open(data_path, "rb") as f:
    if not signer.verify(f.read(), sig):
        sys.exit("BAD signature")
print(f"Good signature by {want_fpr} (subkey {sig.signer}, created {sig.created:%Y-%m-%d})")
