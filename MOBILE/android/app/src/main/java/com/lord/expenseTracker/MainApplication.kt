package com.lord.expenseTracker

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.lord.expenseTracker.receipt.ReceiptIntake
import com.lord.expenseTracker.receipt.ReceiptPackage
import com.lord.expenseTracker.vault.VaultPackage

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          add(VaultPackage())
          add(ReceiptPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // I8: delete receipt staging / half-written copies left by a crash or a killed process.
    ReceiptIntake.sweep(this)
    loadReactNative(this)
  }
}
