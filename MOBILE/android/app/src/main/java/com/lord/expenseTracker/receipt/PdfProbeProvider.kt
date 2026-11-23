package com.lord.expenseTracker.receipt

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Bundle
import android.os.DeadObjectException
import android.os.Handler
import android.os.Looper
import android.os.Process
import java.io.File

/**
 * D-1 (MO-056): API 24–25 only. Runs in the separate `:pdf` process (manifest, not exported).
 * On Android 7 a PdfRenderer constructor that fails (encrypted or corrupt file) unbalances pdfium's
 * library refcount via the failed object's finalizer, and the next render in that process SIGSEGVs in
 * libpdfium. So every PDF is first opened here; after a failure this process exits and the next probe
 * gets a fresh one. The app process only constructs PdfRenderer for files that opened here.
 * Returns codes only, never paths or content (I10).
 */
class PdfProbeProvider : ContentProvider() {

  override fun onCreate() = true

  override fun call(method: String, arg: String?, extras: Bundle?): Bundle? {
    val ctx = context ?: return null
    // A failed probe left pdfium broken in this process: die now so the caller retries on a fresh one.
    if (poisoned) Process.killProcess(Process.myPid())
    if (method != METHOD || arg == null) return null
    // R2: open the resolved file that was checked, not a path whose symlink could change in between.
    val f = File(arg).canonicalFile
    if (!ReceiptIntake.isStagingFile(ctx, f)) return result("UNSUPPORTED")
    val code = try {
      val r = ReceiptIntake.createRenderer(f)
      val pages = r.pageCount
      r.close()
      if (pages >= 1) OK else "CORRUPT" // the page cap is enforced again in the app process
    } catch (e: IntakeException) {
      e.code
    } catch (t: Throwable) {
      "CORRUPT"
    }
    if (code != OK) {
      poisoned = true
      Handler(Looper.getMainLooper()).postDelayed({ Process.killProcess(Process.myPid()) }, 100)
    }
    return result(code)
  }

  private fun result(code: String) = Bundle().apply { putString(KEY_CODE, code) }

  override fun query(u: Uri, p: Array<out String>?, s: String?, a: Array<out String>?, o: String?) = null
  override fun getType(uri: Uri): String? = null
  override fun insert(uri: Uri, values: ContentValues?): Uri? = null
  override fun delete(uri: Uri, s: String?, a: Array<out String>?) = 0
  override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<out String>?) = 0

  companion object {
    private const val METHOD = "probe"
    private const val KEY_CODE = "code"
    private const val OK = "OK"
    @Volatile private var poisoned = false

    /** App-process side. Throws the probe's rejection; a dead probe process is retried once. */
    fun check(ctx: Context, staged: File) {
      val uri = Uri.parse("content://${ctx.packageName}.pdfprobe")
      repeat(2) {
        // null: the probe process died (crash, or exiting after the previous failure).
        val code = probe(ctx, uri, staged)
        when (code) {
          OK -> return
          null -> Unit
          else -> throw IntakeException(code)
        }
      }
      throw IntakeException("CORRUPT")
    }

    /**
     * R1 (HO-0206): an unstable client, so the probe process dying while we hold it is reported as
     * DeadObjectException instead of killing the app process (ContentResolver.call holds a stable ref).
     */
    private fun probe(ctx: Context, uri: Uri, staged: File): String? {
      val client = ctx.contentResolver.acquireUnstableContentProviderClient(uri) ?: return null
      return try {
        client.call(METHOD, staged.path, null)?.getString(KEY_CODE)
      } catch (e: DeadObjectException) {
        null
      } finally {
        client.close()
      }
    }
  }
}
