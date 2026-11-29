package com.lord.expenseTracker.receipt

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.ImageDecoder
import android.graphics.Matrix
import android.graphics.pdf.PdfRenderer
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import androidx.annotation.RequiresApi
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.util.UUID
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * Rejection code only (AC5 key mapping in JS). Never carries a path, URI or dimension (I10).
 * `limit`: the cap that rejected the file in whole MB / megapixels / pages (RCP §1.1), never the file's value.
 */
class IntakeException(val code: String, val limit: Int? = null) : Exception(code)

/**
 * Receipt intake per INFRA/security/REVIEW-image-caps.md I1–I9 (ADR-MO-005).
 * Not thread-safe by design: every call runs on ReceiptModule's single serial executor (I6).
 */
object ReceiptIntake {
  const val IMAGE_CAP = 64L shl 20
  const val PDF_CAP = 20L shl 20
  const val MAX_PDF_PAGES = 10
  private const val FREE_SPACE_SLACK = 16L shl 20
  private const val MAX_SIDE = 32_768
  private const val MAX_AREA_CAMERA = 256_000_000L // JPEG, HEIC
  private const val MAX_AREA_LOSSLESS = 50_000_000L // PNG, WebP
  private const val MAX_OUT_SIDE = 4096
  private const val JPEG_QUALITY = 88
  private const val PDF_DPI = 200.0
  private const val STAGING_DIR = "lt-staging"
  private const val RECEIPT_DIR = "receipts"
  private val UUID_RE = Regex("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
  private val HEIC_BRANDS = setOf("heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "msf1")
  private val AVIF_BRANDS = setOf("avif", "avis")

  enum class Kind { JPEG, PNG, WEBP, HEIC, PDF }

  class WorkingCopy(val id: String, val width: Int, val height: Int, val bytes: Long, val decodeMs: Long)

  fun newStagingFile(ctx: Context, ext: String = "bin"): File =
      File(File(ctx.cacheDir, STAGING_DIR).apply { mkdirs() }, "${UUID.randomUUID()}.$ext")

  /** I8: at launch, remove staging and half-written copies left by a crash or a killed process. */
  fun sweep(ctx: Context) {
    File(ctx.cacheDir, STAGING_DIR).listFiles()?.forEach { it.delete() }
    File(ctx.filesDir, RECEIPT_DIR).listFiles { f -> f.name.endsWith(".tmp") }?.forEach { it.delete() }
  }

  /** Path of a stored working copy. The id must be a UUID, so a caller cannot reach outside receipts/. */
  fun workingCopyFile(ctx: Context, id: String): File {
    if (!UUID_RE.matches(id)) throw IntakeException("NOT_FOUND")
    return File(File(ctx.filesDir, RECEIPT_DIR), "$id.jpg")
  }

  /** I1: bounded copy of a content:// stream. Ignores OpenableColumns.SIZE and the declared MIME type. */
  fun stage(ctx: Context, uri: Uri, cap: Long, out: File) {
    if (uri.scheme != "content") throw IntakeException("UNSUPPORTED")
    if (ctx.cacheDir.usableSpace < cap + FREE_SPACE_SLACK) throw IntakeException("NO_SPACE")
    val input = ctx.contentResolver.openInputStream(uri) ?: throw IntakeException("CORRUPT")
    input.use { i -> FileOutputStream(out).use { o -> copyBounded(i, o, cap) } }
  }

  /** Reads at most cap + 1 bytes; one byte past the cap aborts with TOO_LARGE. */
  fun copyBounded(i: InputStream, o: OutputStream, cap: Long): Long {
    val buf = ByteArray(64 * 1024)
    var total = 0L
    while (true) {
      val n = i.read(buf, 0, min(buf.size.toLong(), cap + 1 - total).toInt())
      if (n < 0) break
      total += n
      if (total > cap) throw IntakeException("TOO_LARGE", (cap shr 20).toInt())
      o.write(buf, 0, n)
    }
    if (total == 0L) throw IntakeException("CORRUPT")
    return total
  }

  /** I2: magic bytes decide the type. ISOBMFF brands are checked so AVIF (which also lists mif1) is rejected. */
  fun sniff(f: File): Kind {
    val h = ByteArray(256)
    val n = FileInputStream(f).use { readUpTo(it, h) }
    fun at(off: Int, vararg b: Int) = n >= off + b.size && b.indices.all { (h[off + it].toInt() and 0xFF) == b[it] }
    fun ascii(off: Int, s: String) = at(off, *s.map { it.code }.toIntArray())
    return when {
      at(0, 0xFF, 0xD8, 0xFF) -> Kind.JPEG
      at(0, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A) -> Kind.PNG
      ascii(0, "RIFF") && ascii(8, "WEBP") -> Kind.WEBP
      ascii(0, "%PDF-") -> Kind.PDF
      ascii(4, "ftyp") -> {
        val boxEnd = min(n, ((h[0].toInt() and 0xFF) shl 24) or ((h[1].toInt() and 0xFF) shl 16) or
            ((h[2].toInt() and 0xFF) shl 8) or (h[3].toInt() and 0xFF))
        val brands = mutableListOf(String(h, 8, 4, Charsets.US_ASCII))
        var off = 16
        while (off + 4 <= boxEnd) { brands += String(h, off, 4, Charsets.US_ASCII); off += 4 }
        when {
          brands.any { it in AVIF_BRANDS } -> throw IntakeException("UNSUPPORTED_AVIF")
          brands.any { it in HEIC_BRANDS } ->
            if (Build.VERSION.SDK_INT >= 28) Kind.HEIC else throw IntakeException("UNSUPPORTED_HEIC_OS") // I2
          else -> throw IntakeException("UNSUPPORTED")
        }
      }
      else -> throw IntakeException("UNSUPPORTED")
    }
  }

  private fun readUpTo(i: InputStream, buf: ByteArray): Int {
    var n = 0
    while (n < buf.size) {
      val r = i.read(buf, n, buf.size - n)
      if (r < 0) break
      n += r
    }
    return n
  }

  /** I3: min(64 MiB, maxMemory / 4) at 4 bytes per pixel. */
  fun bitmapBudget(): Long = min(64L shl 20, Runtime.getRuntime().maxMemory() / 4)

  private fun checkBounds(kind: Kind, w: Int, h: Int) {
    if (w < 1 || h < 1) throw IntakeException("CORRUPT")
    if (w > MAX_SIDE || h > MAX_SIDE) throw IntakeException("TOO_LARGE_SIDE")
    if (kind == Kind.JPEG || kind == Kind.HEIC) {
      if (w.toLong() * h > MAX_AREA_CAMERA) throw IntakeException("TOO_MANY_PIXELS", (MAX_AREA_CAMERA / 1_000_000).toInt())
    } else if (w.toLong() * h > MAX_AREA_LOSSLESS) {
      throw IntakeException("TOO_MANY_PIXELS_PNG_WEBP", (MAX_AREA_LOSSLESS / 1_000_000).toInt())
    }
  }

  /** Smallest integer sample with longest side ≤ 4096 and (w/s) × (h/s) × 4 ≤ budget. */
  fun sampleSize(w: Int, h: Int, budget: Long): Int {
    var s = max(1, (max(w, h) + MAX_OUT_SIDE - 1) / MAX_OUT_SIDE)
    while ((w / s).toLong() * (h / s) * 4 > budget) s++
    return s
  }

  /** Longest side ≤ 4096 and w × h × 4 ≤ budget; never upscales. */
  fun targetSize(w: Int, h: Int, budget: Long): Pair<Int, Int> {
    val s = minOf(1.0, MAX_OUT_SIDE.toDouble() / max(w, h), sqrt(budget / 4.0 / (w.toDouble() * h)))
    return max(1, (w * s).toInt()) to max(1, (h * s).toInt())
  }

  private fun mimeMatches(kind: Kind, mime: String?): Boolean = when (kind) {
    Kind.JPEG -> mime == "image/jpeg"
    Kind.PNG -> mime == "image/png"
    Kind.WEBP -> mime == "image/webp"
    Kind.HEIC -> mime == "image/heif" || mime == "image/heic"
    Kind.PDF -> false
  }

  /** Decodes a staged image into a ≤ 4096 px EXIF-free JPEG working copy (I3–I5, I7). */
  fun importImage(ctx: Context, staged: File, kind: Kind): WorkingCopy {
    val t0 = SystemClock.elapsedRealtime()
    val budget = bitmapBudget()
    val bmp = if (Build.VERSION.SDK_INT >= 28) decodeP(staged, kind, budget) else decodeLegacy(staged, kind, budget)
    try {
      val (id, bytes) = writeWorkingCopy(ctx, bmp)
      return WorkingCopy(id, bmp.width, bmp.height, bytes, SystemClock.elapsedRealtime() - t0)
    } finally {
      bmp.recycle()
    }
  }

  @RequiresApi(28)
  private fun decodeP(f: File, kind: Kind, budget: Long): Bitmap =
      ImageDecoder.decodeBitmap(ImageDecoder.createSource(f)) { d, info, _ ->
        if (!mimeMatches(kind, info.mimeType)) throw IntakeException("UNSUPPORTED")
        checkBounds(kind, info.size.width, info.size.height)
        // Integer sampling, not setTargetSize: MO-030 measured setTargetSize(4096, 3072) on a 200 MP JPEG at
        // +137 MiB native (an intermediate buffer), above the I3 2 × budget peak; setTargetSampleSize stays at the
        // output size. EXIF orientation is still applied by ImageDecoder (I4).
        d.setTargetSampleSize(sampleSize(info.size.width, info.size.height, budget))
        d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        d.setOnPartialImageListener { false } // truncated input throws (I5)
      }

  private fun decodeLegacy(f: File, kind: Kind, budget: Long): Bitmap {
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(f.path, bounds)
    if (!mimeMatches(kind, bounds.outMimeType)) throw IntakeException("UNSUPPORTED")
    checkBounds(kind, bounds.outWidth, bounds.outHeight)
    var sample = 1
    while ((bounds.outWidth / sample).toLong() * (bounds.outHeight / sample) * 4 > budget) sample *= 2
    var bmp = BitmapFactory.decodeFile(f.path, BitmapFactory.Options().apply { inSampleSize = sample })
        ?: throw IntakeException("CORRUPT")
    val (tw, th) = targetSize(bmp.width, bmp.height, budget)
    if (tw != bmp.width || th != bmp.height) bmp = replace(bmp, Bitmap.createScaledBitmap(bmp, tw, th, true))
    val degrees = if (kind == Kind.JPEG) exifDegrees(f) else 0
    if (degrees != 0) {
      val m = Matrix().apply { postRotate(degrees.toFloat()) }
      bmp = replace(bmp, Bitmap.createBitmap(bmp, 0, 0, bmp.width, bmp.height, m, true))
    }
    return bmp
  }

  /** Recycles the source as soon as the new copy exists (I3 peak ≤ 2 × budget). */
  private fun replace(old: Bitmap, new: Bitmap): Bitmap {
    if (new !== old) old.recycle()
    return new
  }

  // shortcut: rotation only; mirrored EXIF orientations (2, 4, 5, 7) are rare on phone cameras, add if QA finds one.
  private fun exifDegrees(f: File): Int =
      when (ExifInterface(f.path).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
        ExifInterface.ORIENTATION_ROTATE_90 -> 90
        ExifInterface.ORIENTATION_ROTATE_180 -> 180
        ExifInterface.ORIENTATION_ROTATE_270 -> 270
        else -> 0
      }

  /** I7: Bitmap.compress writes no EXIF/XMP. .tmp then rename, so a crash never leaves a half-written copy. */
  private fun writeWorkingCopy(ctx: Context, bmp: Bitmap): Pair<String, Long> {
    val id = UUID.randomUUID().toString()
    val dst = workingCopyFile(ctx, id).apply { parentFile?.mkdirs() }
    val tmp = File(dst.path + ".tmp")
    try {
      FileOutputStream(tmp).use { o ->
        if (!bmp.compress(Bitmap.CompressFormat.JPEG, JPEG_QUALITY, o)) throw IntakeException("CORRUPT")
        o.fd.sync()
      }
      if (!tmp.renameTo(dst)) throw IOException("rename")
    } finally {
      tmp.delete()
    }
    return id to dst.length()
  }

  /** I9: PdfRenderer only; ≤ 10 pages; a password-protected file is ENCRYPTED. */
  fun openPdf(ctx: Context, staged: File): PdfRenderer {
    if (sniff(staged) != Kind.PDF) throw IntakeException("UNSUPPORTED")
    // D-1: on API < 26 a failed PdfRenderer constructor breaks pdfium for the whole process, so the
    // file is first opened in the :pdf process; only files that open there are opened here.
    if (Build.VERSION.SDK_INT < 26) PdfProbeProvider.check(ctx, staged)
    val renderer = createRenderer(staged)
    if (renderer.pageCount !in 1..MAX_PDF_PAGES) {
      val tooMany = renderer.pageCount > MAX_PDF_PAGES
      renderer.close()
      throw if (tooMany) IntakeException("TOO_MANY_PAGES", MAX_PDF_PAGES) else IntakeException("CORRUPT")
    }
    return renderer
  }

  internal fun createRenderer(staged: File): PdfRenderer = try {
    PdfRenderer(ParcelFileDescriptor.open(staged, ParcelFileDescriptor.MODE_READ_ONLY))
  } catch (e: SecurityException) {
    throw IntakeException("ENCRYPTED")
  } catch (e: IOException) {
    throw IntakeException("CORRUPT")
  }

  /** Only files in our staging dir may be probed or opened by path (the probe provider's input). */
  internal fun isStagingFile(ctx: Context, f: File): Boolean =
      f.canonicalFile.parentFile == File(ctx.cacheDir, STAGING_DIR).canonicalFile

  /** One page at a time; longest side ≤ 4096 and within the I3 budget whatever the page's point size. */
  fun renderPdfPage(ctx: Context, renderer: PdfRenderer, index: Int): WorkingCopy {
    if (index !in 0 until renderer.pageCount) throw IntakeException("NOT_FOUND")
    val t0 = SystemClock.elapsedRealtime()
    renderer.openPage(index).use { page ->
      val pw = page.width.toDouble()
      val ph = page.height.toDouble()
      val s = minOf(PDF_DPI / 72, MAX_OUT_SIDE / max(pw, ph), sqrt(bitmapBudget() / 4.0 / (pw * ph)))
      val bmp = Bitmap.createBitmap(max(1, (pw * s).toInt()), max(1, (ph * s).toInt()), Bitmap.Config.ARGB_8888)
      try {
        bmp.eraseColor(Color.WHITE)
        page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
        val (id, bytes) = writeWorkingCopy(ctx, bmp)
        return WorkingCopy(id, bmp.width, bmp.height, bytes, SystemClock.elapsedRealtime() - t0)
      } finally {
        bmp.recycle()
      }
    }
  }
}
