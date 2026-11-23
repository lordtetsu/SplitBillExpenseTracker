package com.lord.expenseTracker.verify

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.os.SystemClock
import android.util.Log
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions

/**
 * releaseVerify build type ONLY (never shipped; MO-068 / F-R8-1). Same R8 config as release.
 * Runs the bundled ML Kit recognizer exactly as ReceiptModule.recognizeText does, on a synthetic image:
 *   adb shell am broadcast -n com.lord.expenseTracker/.verify.OcrVerifyReceiver
 * Logs PASS/FAIL, line count and time only (tag LtVerify). No user data exists or is read here.
 */
class OcrVerifyReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val done = goAsync()
    val bmp = Bitmap.createBitmap(800, 240, Bitmap.Config.ARGB_8888)
    Canvas(bmp).apply {
      drawColor(Color.WHITE)
      val p = Paint().apply { color = Color.BLACK; textSize = 64f; isAntiAlias = true }
      drawText(EXPECTED, 40f, 100f, p)
      drawText("TOTAL 42000", 40f, 190f, p)
    }
    val t0 = SystemClock.elapsedRealtime()
    TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        .process(InputImage.fromBitmap(bmp, 0))
        .addOnSuccessListener { text ->
          val ok = text.text.contains(EXPECTED)
          Log.i(TAG, "ocr ${if (ok) "PASS" else "FAIL"} lines=${text.textBlocks.sumOf { it.lines.size }} ms=${SystemClock.elapsedRealtime() - t0}")
        }
        .addOnFailureListener { e -> Log.w(TAG, "ocr FAIL ${e.javaClass.name}") }
        .addOnCompleteListener {
          bmp.recycle()
          done.finish()
        }
  }

  private companion object {
    const val TAG = "LtVerify"
    const val EXPECTED = "LT VERIFY"
  }
}
