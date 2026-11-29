package com.lord.expenseTracker.vault

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * DEBUG BUILDS ONLY (src/debug). Simulates key loss for the DbKeyMissing evidence in ADR-MO-004:
 *   adb shell am broadcast -n com.lord.expenseTracker/.vault.DebugDeleteKekReceiver
 * Deletes only the Keystore alias; the DB file and wrapped blob stay.
 */
class DebugDeleteKekReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    VaultModule.deleteKekAlias()
    Log.i("LtVault", "debug: KEK alias deleted")
  }
}
