package com.lord.expenseTracker.vault

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import java.io.File
import java.security.KeyStore
import java.security.ProviderException

/**
 * DEBUG BUILDS ONLY (src/debug; DUMP-guarded, so only adb shell can send it). QA/evidence hooks:
 *   adb shell am broadcast -n com.lord.expenseTracker/.vault.DebugHooksReceiver --es cmd <cmd>
 *   unwrap-fault-on | unwrap-fault-off  K1: next DB key unwrap throws a transient ProviderException
 *   aliases                             HO-0112(3): list AndroidKeyStore aliases of this UID
 *   files                               HO-0107(c)/PRV-13: list app-private files vs the allowlist
 * Logs file names, sizes and alias names only (no content). Tag LtDebug.
 */
class DebugHooksReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (val cmd = intent.getStringExtra("cmd")) {
      "unwrap-fault-on" -> {
        synchronized(VaultModule.Companion) {
          VaultModule.debugUnwrapFault = { throw ProviderException("debug: simulated transient keystore error") }
        }
        log("unwrap-fault ON")
      }
      "unwrap-fault-off" -> {
        synchronized(VaultModule.Companion) { VaultModule.debugUnwrapFault = null }
        log("unwrap-fault OFF")
      }
      "aliases" -> {
        val aliases = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }.aliases().toList()
        val ours = aliases.filter { it.startsWith("lt_") }
        log("aliases total=${aliases.size} ours=${ours.size} ${ours.joinToString(",")}")
        log(if (ours.isEmpty()) "aliases PASS no app aliases" else "aliases FAIL app aliases remain")
      }
      "files" -> listFiles(context.dataDir)
      else -> log("unknown cmd $cmd")
    }
  }

  private fun listFiles(root: File) {
    var unexpected = 0
    root.walkTopDown().filter { it.isFile }.forEach { f ->
      val rel = f.relativeTo(root).path
      val ok = FRESH_INSTALL_ALLOWLIST.any { it.matches(rel) }
      if (!ok) unexpected++
      log("file ${if (ok) "ok" else "UNEXPECTED"} $rel ${f.length()}")
    }
    log("files ${if (unexpected == 0) "PASS" else "FAIL"} unexpected=$unexpected")
  }

  private fun log(msg: String) = Log.i("LtDebug", msg)

  companion object {
    /**
     * PRV-13: files a fresh install may create (observed on lt-api36, debug build, 2026-11-23).
     * Debug-only entries come from RN dev tooling and do not exist in release.
     */
    val FRESH_INSTALL_ALLOWLIST = listOf(
        // Ours: encrypted DB (+ WAL/SHM) and the Keystore-wrapped DB key (ADR-MO-004).
        Regex("databases/ledger\\.db(-wal|-shm|-journal)?"),
        Regex("no_backup/lt_db_dek_v1\\.bin"),
        // Platform / RN runtime.
        Regex("code_cache/.*"),
        Regex("shared_prefs/com\\.lord\\.expenseTracker_preferences\\.xml"), // debug: RN dev settings
        Regex("files/profileInstalled"),
        Regex("files/BridgelessReactNativeDevBundle\\.js"), // debug only: Metro bundle copy
        // Debug only (MO-055, HO-0177): RN dev tooling's fetches make NetworkingModule create
        // CookieManager, which initialises WebView. A release fresh install has neither file
        // (REVIEW-cycle5 D1); PRV-13 judges release with no WebView entry allowed.
        Regex("shared_prefs/WebViewChromiumPrefs\\.xml"), // debug only
        Regex("app_webview/(variations_seed(_new)?|variations_stamp|Default/Cookies(-journal)?)"), // debug only
    )
  }
}
