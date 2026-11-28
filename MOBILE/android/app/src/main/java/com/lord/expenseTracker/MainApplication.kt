package com.lord.expenseTracker

import android.app.Application
import android.os.Build
import com.facebook.react.PackageList
import com.facebook.react.ReactPackage
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.lord.expenseTracker.receipt.ReceiptIntake
import com.lord.expenseTracker.receipt.ReceiptPackage
import com.lord.expenseTracker.vault.VaultPackage
import java.io.File

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          add(VaultPackage())
          add(ReceiptPackage())
          // MO-070 debug-only kill hooks; the class exists only in src/debug and R8 drops this branch.
          if (BuildConfig.DEBUG) {
            add(Class.forName("com.lord.expenseTracker.debug.LtDebugPackage")
                .getDeclaredConstructor().newInstance() as ReactPackage)
          }
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // The :pdf probe process (D-1) needs neither React Native nor the sweep, which would delete
    // the staged file being probed.
    if (!isMainProcess()) return
    // I8: delete receipt staging / half-written copies left by a crash or a killed process.
    ReceiptIntake.sweep(this)
    loadReactNative(this)
  }

  private fun isMainProcess(): Boolean {
    val name = if (Build.VERSION.SDK_INT >= 28) Application.getProcessName()
        else File("/proc/self/cmdline").readText().substringBefore('\u0000')
    return name == packageName
  }
}
