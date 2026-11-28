package com.lord.expenseTracker.debug

import android.os.Process
import android.util.Log
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.lord.expenseTracker.vault.VaultModule

/**
 * DEBUG BUILDS ONLY (src/debug; added by MainApplication under BuildConfig.DEBUG, so R8 drops the
 * reference from release). MO-070 statement-exact kill for PER-02 / PRV-14, driven from JS by
 * ltdebug://fault/uow-kill?after=<n>. Interop (non-codegen) module: no spec ships in release.
 */
class LtDebugPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == LtDebugModule.NAME) LtDebugModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
        LtDebugModule.NAME to
            ReactModuleInfo(LtDebugModule.NAME, LtDebugModule::class.java.name, false, false, false, false))
  }
}

class LtDebugModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = NAME

  /**
   * Same effect as kill -9 from adb: no SQLite COMMIT, no finally blocks run after it. Async (interop
   * allows only non-void sync methods); the JS caller parks the unit forever, so nothing runs meanwhile.
   */
  @ReactMethod
  fun kill() {
    Log.i(TAG, "uow-kill SIGKILL")
    Process.killProcess(Process.myPid())
  }

  /** Kill after the n-th delete step of VaultModule.wipe (Delete all); 0 disarms. */
  @ReactMethod
  fun armWipeKill(after: Double) {
    val n = after.toInt()
    var step = 0
    synchronized(VaultModule.Companion) {
      VaultModule.debugWipeStep =
          if (n <= 0) null
          else { what ->
            step++
            // File and alias names only, never content.
            Log.i(TAG, "wipe step $step $what")
            if (step == n) kill()
          }
    }
  }

  companion object {
    const val NAME = "LtDebug"
    private const val TAG = "LtDebug"
  }
}
