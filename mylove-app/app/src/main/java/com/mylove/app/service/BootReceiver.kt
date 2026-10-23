package com.mylove.app.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Restarts the 24/7 link after reboot or app update. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        if (action == Intent.ACTION_BOOT_COMPLETED || action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            val prefs = com.mylove.app.Prefs(context)
            if (prefs.isConfigured) {
                AdminService.start(context)
            }
        }
    }
}
