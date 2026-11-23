package com.lord.expenseTracker.receipt

import java.io.InputStream
import java.io.OutputStream
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

/**
 * HO-0167 / MO-030 I1: copyBounded ignores the provider's declared OpenableColumns.SIZE. A provider
 * that reports SIZE = 1024 but streams cap + 1 bytes must be cut off after exactly cap + 1 bytes.
 * (The emulator cannot fake SIZE, so this runs on the JVM.)
 */
class CopyBoundedTest {

  /** Streams `length` bytes and counts what the reader actually pulled. SIZE is irrelevant by design. */
  private class LyingProvider(private val length: Long) : InputStream() {
    @Suppress("unused") val declaredSize = 1024L
    var served = 0L
    override fun read(): Int = if (served < length) { served++; 0x41 } else -1
    override fun read(b: ByteArray, off: Int, len: Int): Int {
      if (served >= length) return -1
      val n = minOf(len.toLong(), length - served).toInt()
      served += n
      return n
    }
  }

  private class CountingSink : OutputStream() {
    var written = 0L
    override fun write(b: Int) { written++ }
    override fun write(b: ByteArray, off: Int, len: Int) { written += len }
  }

  @Test fun `image cap plus one byte is rejected after reading exactly cap plus one`() {
    val cap = ReceiptIntake.IMAGE_CAP
    val src = LyingProvider(cap + 1)
    val sink = CountingSink()
    val e = assertThrows(IntakeException::class.java) { ReceiptIntake.copyBounded(src, sink, cap) }
    assertEquals("TOO_LARGE", e.code)
    assertEquals(64, e.limit)
    assertEquals(cap + 1, src.served)
    assertEquals(true, sink.written <= cap)
  }

  @Test fun `pdf cap plus one byte is rejected with a 20 MB limit`() {
    val src = LyingProvider(Long.MAX_VALUE) // never-ending stream: still stops at cap + 1
    val e = assertThrows(IntakeException::class.java) {
      ReceiptIntake.copyBounded(src, CountingSink(), ReceiptIntake.PDF_CAP)
    }
    assertEquals(20, e.limit)
    assertEquals(ReceiptIntake.PDF_CAP + 1, src.served)
  }

  @Test fun `exactly cap bytes is accepted`() {
    val cap = 1L shl 20
    val sink = CountingSink()
    assertEquals(cap, ReceiptIntake.copyBounded(LyingProvider(cap), sink, cap))
    assertEquals(cap, sink.written)
  }

  @Test fun `empty stream is corrupt`() {
    val e = assertThrows(IntakeException::class.java) { ReceiptIntake.copyBounded(LyingProvider(0), CountingSink(), 1024) }
    assertEquals("CORRUPT", e.code)
  }
}
