package com.lord.expenseTracker.receipt

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.provider.MediaStore
import android.os.SystemClock
import android.util.Log
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import com.lord.expenseTracker.vault.NativeLtReceiptSpec
import java.io.File
import java.util.UUID
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Receipt intake + OCR TurboModule (ADR-MO-005). One serial executor runs every decode, render and OCR,
 * so only one is in flight (I6). Rejects with codes only; never logs or returns paths, URIs or text (I10).
 */
class ReceiptModule(private val rc: ReactApplicationContext) : NativeLtReceiptSpec(rc), ActivityEventListener {

  private class Pending(val request: Int, val promise: Promise, val cameraFile: File?)

  private val serial = Executors.newSingleThreadExecutor()
  private val timer = Executors.newSingleThreadScheduledExecutor()
  private val recognizer by lazy { TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS) }
  private val pdfs = HashMap<String, Pair<PdfRenderer, File>>() // touched only on `serial`
  @Volatile private var pending: Pending? = null

  init {
    rc.addActivityEventListener(this)
  }

  override fun getName() = NAME

  override fun invalidate() {
    rc.removeActivityEventListener(this)
    serial.execute {
      pdfs.values.forEach { (r, f) -> r.close(); f.delete() }
      pdfs.clear()
    }
    serial.shutdown()
    timer.shutdown()
    super.invalidate()
  }

  override fun pickImage(promise: Promise) {
    val activity = startable(promise) ?: return
    val intent = ActivityResultContracts.PickVisualMedia().createIntent(
        activity, PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
    launch(activity, intent, Pending(REQ_IMAGE, promise, null))
  }

  override fun captureWithCamera(promise: Promise) {
    val activity = startable(promise) ?: return
    val file = ReceiptIntake.newStagingFile(rc, "jpg")
    val uri = FileProvider.getUriForFile(rc, "${rc.packageName}.fileprovider", file)
    val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
        .putExtra(MediaStore.EXTRA_OUTPUT, uri)
        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
    if (intent.resolveActivity(activity.packageManager) == null) {
      promise.reject("NO_CAMERA_APP", "NO_CAMERA_APP")
      return
    }
    launch(activity, intent, Pending(REQ_CAMERA, promise, file))
  }

  override fun openPdf(promise: Promise) {
    val activity = startable(promise) ?: return
    val intent = ActivityResultContracts.OpenDocument().createIntent(activity, arrayOf("application/pdf"))
    launch(activity, intent, Pending(REQ_PDF, promise, null))
  }

  override fun renderPdfPage(pdfId: String, index: Double, promise: Promise) =
      runBounded(promise, DECODE_LIMIT_MS, onLate = ::discardCopy) {
        val (renderer, _) = pdfs[pdfId] ?: throw IntakeException("NOT_FOUND")
        copyMap(ReceiptIntake.renderPdfPage(rc, renderer, index.toInt()))
      }

  override fun closePdf(pdfId: String, promise: Promise) {
    serial.execute {
      pdfs.remove(pdfId)?.let { (r, f) -> r.close(); f.delete() }
      promise.resolve(null)
    }
  }

  override fun takeSharedFile(promise: Promise) {
    val shared = ShareInbox.take() ?: return promise.resolve(null)
    runBounded(promise, DECODE_LIMIT_MS, onLate = ::discardShared) {
      Arguments.createMap().apply {
        putBoolean("firstOnly", shared.firstOnly)
        val r = importAny(shared.uri)
        if (r.hasKey("pdfId")) putMap("pdf", r) else putMap("image", r)
      }
    }
  }

  override fun recognizeText(workingCopyId: String, promise: Promise) =
      runBounded(promise, OCR_LIMIT_MS, onLate = {}) {
        val file = ReceiptIntake.workingCopyFile(rc, workingCopyId)
        if (!file.exists()) throw IntakeException("NOT_FOUND")
        val bmp = BitmapFactory.decodeFile(file.path) ?: throw IntakeException("CORRUPT")
        try {
          val t0 = SystemClock.elapsedRealtime()
          val text = try {
            Tasks.await(recognizer.process(InputImage.fromBitmap(bmp, 0)), OCR_LIMIT_MS, TimeUnit.MILLISECONDS)
          } catch (e: Exception) {
            throw IntakeException(if (e is java.util.concurrent.TimeoutException) "TIMEOUT" else "OCR_FAILED")
          }
          val ms = SystemClock.elapsedRealtime() - t0
          val lines = Arguments.createArray()
          text.textBlocks.flatMap { it.lines }.forEach { l ->
            lines.pushMap(Arguments.createMap().apply {
              putString("text", l.text)
              putDouble("confidence", l.confidence.toDouble())
              // Geometry in working-copy pixels: the MO-031 parser pairs label and amount columns by row.
              val b = l.boundingBox ?: android.graphics.Rect()
              putInt("left", b.left)
              putInt("top", b.top)
              putInt("right", b.right)
              putInt("bottom", b.bottom)
            })
          }
          Arguments.createMap().apply {
            putString("text", text.text)
            putArray("lines", lines)
            putDouble("ms", ms.toDouble())
          }
        } finally {
          bmp.recycle()
        }
      }

  override fun deleteWorkingCopy(workingCopyId: String, promise: Promise) {
    serial.execute {
      try {
        ReceiptIntake.workingCopyFile(rc, workingCopyId).delete()
        promise.resolve(null)
      } catch (e: IntakeException) {
        promise.reject(e.code, e.code)
      }
    }
  }

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
    val p = pending?.takeIf { it.request == requestCode } ?: return
    pending = null
    when (requestCode) {
      REQ_IMAGE -> {
        val uri = ActivityResultContracts.PickVisualMedia().parseResult(resultCode, data)
            ?: return p.promise.reject("CANCELLED", "CANCELLED")
        runBounded(p.promise, DECODE_LIMIT_MS, onLate = ::discardCopy) { importImageUri(uri) }
      }
      REQ_PDF -> {
        val uri = ActivityResultContracts.OpenDocument().parseResult(resultCode, data)
            ?: return p.promise.reject("CANCELLED", "CANCELLED")
        runBounded(p.promise, DECODE_LIMIT_MS, onLate = ::discardPdf) { importPdfUri(uri) }
      }
      REQ_CAMERA -> {
        val file = p.cameraFile!!
        if (resultCode != Activity.RESULT_OK || !file.exists() || file.length() == 0L) {
          file.delete()
          return p.promise.reject("CANCELLED", "CANCELLED")
        }
        // The camera app wrote this file: same untrusted-input path as any other image (I1–I8).
        runBounded(p.promise, DECODE_LIMIT_MS, onLate = ::discardCopy, cleanup = { file.delete() }) {
          try {
            if (file.length() > ReceiptIntake.IMAGE_CAP) throw IntakeException("TOO_LARGE", (ReceiptIntake.IMAGE_CAP shr 20).toInt())
            val kind = ReceiptIntake.sniff(file)
            if (kind == ReceiptIntake.Kind.PDF) throw IntakeException("UNSUPPORTED")
            copyMap(ReceiptIntake.importImage(rc, file, kind))
          } finally {
            file.delete() // I8: no full-resolution capture kept
          }
        }
      }
    }
  }

  override fun onNewIntent(intent: Intent) = Unit

  private fun startable(promise: Promise): Activity? {
    val activity = rc.currentActivity
    when {
      activity == null -> promise.reject("NO_ACTIVITY", "NO_ACTIVITY")
      pending != null -> promise.reject("BUSY", "BUSY")
      else -> return activity
    }
    return null
  }

  private fun launch(activity: Activity, intent: Intent, p: Pending) {
    pending = p
    try {
      activity.startActivityForResult(intent, p.request)
    } catch (e: ActivityNotFoundException) {
      pending = null
      p.cameraFile?.delete()
      // A missing picker is not "file type unsupported" (RCP §1.1): NO_ACTIVITY maps to FAILED in JS.
      p.promise.reject(if (p.request == REQ_CAMERA) "NO_CAMERA_APP" else "NO_ACTIVITY", "UNAVAILABLE")
    }
  }

  private fun importImageUri(uri: Uri): WritableMap {
    val staged = ReceiptIntake.newStagingFile(rc)
    try {
      ReceiptIntake.stage(rc, uri, ReceiptIntake.IMAGE_CAP, staged)
      val kind = ReceiptIntake.sniff(staged)
      if (kind == ReceiptIntake.Kind.PDF) throw IntakeException("UNSUPPORTED")
      return copyMap(ReceiptIntake.importImage(rc, staged, kind))
    } finally {
      staged.delete() // I1: every path
    }
  }

  /** The staged PDF lives until closePdf (page selection needs it); launch sweep covers a crash. */
  private fun importPdfUri(uri: Uri): WritableMap {
    val staged = ReceiptIntake.newStagingFile(rc, "pdf")
    try {
      ReceiptIntake.stage(rc, uri, ReceiptIntake.PDF_CAP, staged)
      return registerPdf(ReceiptIntake.openPdf(rc, staged), staged)
    } catch (t: Throwable) {
      staged.delete()
      throw t
    }
  }

  private fun importAny(uri: Uri): WritableMap {
    val staged = ReceiptIntake.newStagingFile(rc)
    var keep = false
    try {
      ReceiptIntake.stage(rc, uri, ReceiptIntake.IMAGE_CAP, staged)
      val kind = ReceiptIntake.sniff(staged)
      if (kind != ReceiptIntake.Kind.PDF) return copyMap(ReceiptIntake.importImage(rc, staged, kind))
      if (staged.length() > ReceiptIntake.PDF_CAP) throw IntakeException("TOO_LARGE", (ReceiptIntake.PDF_CAP shr 20).toInt())
      val map = registerPdf(ReceiptIntake.openPdf(rc, staged), staged)
      keep = true
      return map
    } finally {
      if (!keep) staged.delete()
    }
  }

  private fun registerPdf(renderer: PdfRenderer, staged: File): WritableMap {
    val id = UUID.randomUUID().toString()
    pdfs[id] = renderer to staged
    return Arguments.createMap().apply {
      putString("pdfId", id)
      putInt("pageCount", renderer.pageCount)
    }
  }

  private fun copyMap(c: ReceiptIntake.WorkingCopy): WritableMap = Arguments.createMap().apply {
    putString("id", c.id)
    putInt("width", c.width)
    putInt("height", c.height)
    putDouble("bytes", c.bytes.toDouble())
    putDouble("decodeMs", c.decodeMs.toDouble())
  }

  private fun discardCopy(m: WritableMap) {
    m.getString("id")?.let { ReceiptIntake.workingCopyFile(rc, it).delete() }
  }

  private fun discardPdf(m: WritableMap) {
    m.getString("pdfId")?.let { id -> pdfs.remove(id)?.let { (r, f) -> r.close(); f.delete() } }
  }

  private fun discardShared(m: WritableMap) {
    if (m.hasKey("image")) m.getMap("image")?.getString("id")?.let { ReceiptIntake.workingCopyFile(rc, it).delete() }
    if (m.hasKey("pdf")) m.getMap("pdf")?.getString("pdfId")?.let { id -> pdfs.remove(id)?.let { (r, f) -> r.close(); f.delete() } }
  }

  /**
   * I6: wall-clock limit per job. Platform decoders cannot be interrupted, so a timeout rejects now and
   * the late result is discarded (its files deleted) when it arrives. `onLate` runs on `serial`.
   */
  private fun runBounded(
      promise: Promise,
      limitMs: Long,
      onLate: (WritableMap) -> Unit,
      cleanup: () -> Unit = {},
      job: () -> WritableMap,
  ) {
    val settled = AtomicBoolean(false)
    val timeout = timer.schedule({
      if (settled.compareAndSet(false, true)) {
        cleanup()
        promise.reject("TIMEOUT", "TIMEOUT")
      }
    }, limitMs, TimeUnit.MILLISECONDS)
    serial.execute {
      try {
        val result = job()
        if (settled.compareAndSet(false, true)) promise.resolve(result) else onLate(result)
      } catch (t: Throwable) {
        // I5: decoder exceptions and OutOfMemoryError become CORRUPT; nothing saved, no crash.
        val code = (t as? IntakeException)?.code ?: "CORRUPT"
        // I10: code + exception class only, never the message (it can carry a path or URI).
        Log.w(NAME, "job rejected $code ${t.javaClass.simpleName}")
        val info = (t as? IntakeException)?.limit?.let { Arguments.createMap().apply { putInt("limit", it) } }
        if (settled.compareAndSet(false, true)) {
          if (info != null) promise.reject(code, code, info) else promise.reject(code, code)
        }
      } finally {
        timeout.cancel(false)
      }
    }
  }

  companion object {
    const val NAME = "LtReceipt"
    private const val REQ_IMAGE = 0x4c01
    private const val REQ_CAMERA = 0x4c02
    private const val REQ_PDF = 0x4c03
    private const val DECODE_LIMIT_MS = 15_000L
    private const val OCR_LIMIT_MS = 30_000L
  }
}

/** Share-in hand-off from MainActivity to the module: content:// only, first file only (ST-RCP-02 AC1). */
object ShareInbox {
  class Shared(val uri: Uri, val firstOnly: Boolean)

  @Volatile private var pending: Shared? = null

  fun capture(intent: Intent?) {
    if (intent == null) return
    val uris: List<Uri> = when (intent.action) {
      Intent.ACTION_SEND ->
        listOfNotNull(androidx.core.content.IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java))
      Intent.ACTION_SEND_MULTIPLE ->
        androidx.core.content.IntentCompat.getParcelableArrayListExtra(intent, Intent.EXTRA_STREAM, Uri::class.java).orEmpty()
      else -> return
    }
    // Consume once, so a recreated activity does not import the same file again.
    intent.removeExtra(Intent.EXTRA_STREAM)
    val first = uris.firstOrNull()?.takeIf { it.scheme == "content" } ?: return
    pending = Shared(first, uris.size > 1)
  }

  fun take(): Shared? = pending.also { pending = null }
}
