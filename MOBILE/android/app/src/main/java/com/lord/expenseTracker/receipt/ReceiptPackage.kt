package com.lord.expenseTracker.receipt

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class ReceiptPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == ReceiptModule.NAME) ReceiptModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
        ReceiptModule.NAME to
            ReactModuleInfo(ReceiptModule.NAME, ReceiptModule.NAME, false, false, false, true))
  }
}
