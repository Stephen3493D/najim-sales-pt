package com.mylove.admin;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** Restarts the 24/7 service after boot / app update. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        CrashGuard.install(context); // black box first — this can be the process entry point
        String action = intent != null ? intent.getAction() : null;
        if (action == null) return;
        boolean relevant = Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || "android.intent.action.QUICKBOOT_POWERON".equals(action);
        if (!relevant) return;

        Intent svc = new Intent(context, AdminService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                context.startForegroundService(svc);
            } else {
                context.startService(svc);
            }
        } catch (Throwable ignored) {
            // Some Android 12+ OEMs restrict background FGS starts — the
            // safety-net alarm and app launch will retry.
        }
    }
}
