package com.lord.expenseTracker.vault

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyPermanentlyInvalidatedException
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.lord.expenseTracker.BuildConfig
import java.io.File
import java.security.KeyStore
import java.security.SecureRandom
import java.util.UUID
import javax.crypto.AEADBadTagException
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * DB key management (ADR-MO-004). A random 256-bit DEK is wrapped with a non-exportable
 * Android Keystore AES-256-GCM key (KEK). Only the wrapped blob is stored, in noBackupFilesDir.
 * Never log key bytes, the hex literal, or the blob.
 */
class VaultModule(reactContext: ReactApplicationContext) : NativeLtVaultSpec(reactContext) {

  override fun getName() = NAME

  override fun dbFileName(): String = DB_FILE_NAME

  override fun randomUuid(): String = UUID.randomUUID().toString()

  // Runtime id for the Play link only (MO-057); key and file names stay constant literals.
  override fun packageName(): String = reactApplicationContext.packageName

  override fun loadDbKey(promise: Promise) {
    try {
      promise.resolve(loadOrCreate(reactApplicationContext))
    } catch (e: VaultException) {
      promise.reject(e.code, e.code)
    } catch (e: Exception) {
      promise.reject("KEYSTORE_FAILED", "KEYSTORE_FAILED")
    }
  }

  override fun wipeVault(promise: Promise) {
    try {
      wipe(reactApplicationContext)
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("WIPE_FAILED", "WIPE_FAILED")
    }
  }

  class VaultException(val code: String) : Exception(code)

  companion object {
    const val NAME = "LtVault"
    // Constant literals (HO-0074): never derived from applicationId/packageName.
    const val DB_FILE_NAME = "ledger.db"
    const val KEK_ALIAS = "lt_db_kek_v1"
    private const val WRAPPED_DEK_FILE = "lt_db_dek_v1.bin"
    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    private const val BLOB_FORMAT_V1: Byte = 1
    private const val IV_LEN = 12
    private const val TAG_BITS = 128
    private const val DEK_LEN = 32
    private val AAD = "lt-db-dek-v1".toByteArray(Charsets.US_ASCII)

    private fun keyStore(): KeyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }

    private fun blobFile(ctx: Context) = File(ctx.noBackupFilesDir, WRAPPED_DEK_FILE)

    private fun dbFiles(ctx: Context): List<File> {
      val db = ctx.getDatabasePath(DB_FILE_NAME)
      return listOf("", "-wal", "-shm", "-journal").map { File(db.path + it) }
    }

    /**
     * Debug-harness seam only (K1 evidence): set by the debug-source-set receiver to simulate a
     * transient Keystore error. Nothing in src/main writes it, but the field itself stays in the
     * release dex (R8 keeps a mutable static it cannot prove unused). The call site is guarded by
     * BuildConfig.DEBUG, so release never reads it and R8 removes the invocation (D2, HO-0177).
     */
    internal var debugUnwrapFault: (() -> Unit)? = null

    /** Debug-harness seam (MO-070, PRV-14): called after each wipe delete step; same rules as above. */
    internal var debugWipeStep: ((String) -> Unit)? = null

    private fun wipeStep(what: String) {
      if (BuildConfig.DEBUG) debugWipeStep?.invoke(what)
    }

    // K2: serialised with wipe() so two fresh-install calls can never interleave KEK/blob writes.
    @Synchronized
    fun loadOrCreate(ctx: Context): String {
      val ks = keyStore()
      val hasAlias = ks.containsAlias(KEK_ALIAS)
      val blob = blobFile(ctx)
      if (hasAlias && blob.exists()) return toRawKeyLiteral(unwrap(ks, AtomicFile(blob).readFully()))
      // DB present but key material incomplete: never silently create a new key over it.
      if (ctx.getDatabasePath(DB_FILE_NAME).exists()) throw VaultException("DB_KEY_MISSING")

      // Fresh install (or orphaned key material without a DB): start clean.
      if (hasAlias) ks.deleteEntry(KEK_ALIAS)
      blob.delete()
      val kek = createKek()
      val dek = ByteArray(DEK_LEN).also { SecureRandom().nextBytes(it) }
      try {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, kek) // Keystore generates the IV
        cipher.updateAAD(AAD)
        val ct = cipher.doFinal(dek)
        val iv = cipher.iv
        check(iv.size == IV_LEN)
        val out = AtomicFile(blob)
        val s = out.startWrite()
        try {
          s.write(byteArrayOf(BLOB_FORMAT_V1)); s.write(iv); s.write(ct)
          out.finishWrite(s)
        } catch (e: Exception) {
          out.failWrite(s); throw e
        }
        return toRawKeyLiteral(dek)
      } finally {
        dek.fill(0)
      }
    }

    private fun unwrap(ks: KeyStore, blob: ByteArray): ByteArray {
      if (blob.size != 1 + IV_LEN + DEK_LEN + TAG_BITS / 8 || blob[0] != BLOB_FORMAT_V1) {
        throw VaultException("DB_KEY_INVALID")
      }
      val kek = ks.getKey(KEK_ALIAS, null) as? SecretKey ?: throw VaultException("DB_KEY_MISSING")
      // K1: only a bad tag or a permanently invalidated key is DB_KEY_INVALID (reset-eligible).
      // Everything else (ProviderException, KeyStoreException, busy keystore daemon after boot/OTA)
      // propagates and becomes the retryable KEYSTORE_FAILED; it must never lead to a reset.
      return try {
        if (BuildConfig.DEBUG) debugUnwrapFault?.invoke()
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, kek, GCMParameterSpec(TAG_BITS, blob, 1, IV_LEN))
        cipher.updateAAD(AAD)
        cipher.doFinal(blob, 1 + IV_LEN, blob.size - 1 - IV_LEN)
      } catch (e: AEADBadTagException) {
        throw VaultException("DB_KEY_INVALID")
      } catch (e: KeyPermanentlyInvalidatedException) {
        throw VaultException("DB_KEY_INVALID")
      }
    }

    private fun createKek(): SecretKey {
      val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
      gen.init(
          KeyGenParameterSpec.Builder(KEK_ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
              .setKeySize(256)
              .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
              .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
              .setRandomizedEncryptionRequired(true)
              .build())
      return gen.generateKey()
    }

    /** SQLCipher raw-key form x'<64 hex>': skips PBKDF2 because the key is already random. */
    private fun toRawKeyLiteral(dek: ByteArray): String {
      val sb = StringBuilder(3 + DEK_LEN * 2)
      sb.append("x'")
      for (b in dek) sb.append(String.format("%02x", b))
      sb.append('\'')
      dek.fill(0)
      return sb.toString()
    }

    /**
     * Delete-all order (HO-0062): DB files, app files/cache, wrapped blob, Keystore alias LAST.
     * If anything before the alias fails we stop, so the DB is never left without its key.
     */
    @Synchronized
    fun wipe(ctx: Context) {
      for (f in dbFiles(ctx)) if (f.exists()) {
        if (!f.delete()) throw VaultException("WIPE_FAILED")
        wipeStep(f.name)
      }
      for (dir in listOf(ctx.filesDir, ctx.cacheDir)) {
        dir.listFiles()?.forEach {
          if (!it.deleteRecursively()) throw VaultException("WIPE_FAILED")
          wipeStep("${dir.name}/${it.name}")
        }
      }
      val blob = blobFile(ctx)
      if (blob.exists()) {
        if (!blob.delete()) throw VaultException("WIPE_FAILED")
        wipeStep(blob.name)
      }
      deleteKekAlias()
      wipeStep(KEK_ALIAS)
    }

    fun deleteKekAlias() {
      val ks = keyStore()
      if (ks.containsAlias(KEK_ALIAS)) ks.deleteEntry(KEK_ALIAS)
    }
  }
}
