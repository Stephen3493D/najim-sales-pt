package com.mylove.admin;

import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.Toast;

/**
 * Handles action buttons on system notifications:
 *   Approve / Reject / Delete / Wrong OTP  → forwarded to AdminService (socket emit)
 *   Copy OTP                                → clipboard + toast
 */
public class NotifActionReceiver extends BroadcastReceiver {

    public static final String ACTION_APPROVE = "com.mylove.admin.APPROVE";
    public static final String ACTION_REJECT = "com.mylove.admin.REJECT";
    public static final String ACTION_WRONGOTP = "com.mylove.admin.WRONGOTP";
    public static final String ACTION_DELETE = "com.mylove.admin.DELETE";
    public static final String ACTION_COPY_OTP = "com.mylove.admin.COPY_OTP";

    @Override
    public void onReceive(Context context, Intent intent) {
        CrashGuard.install(context); // black box first — this can be the process entry point
        String action = intent != null ? intent.getAction() : null;
        if (action == null) return;
        String sessionId = intent.getStringExtra("sessionId");
        int notifId = intent.getIntExtra("notifId", 0);

        if (ACTION_COPY_OTP.equals(action)) {
            AppState app = AppState.get(context);
            AppState.Entry e = sessionId != null ? app.findEntry(sessionId) : null;
            String otp = e != null ? e.otpValue : null;
            if (otp != null && !otp.isEmpty()) {
                try {
                    ClipboardManager cm = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("OTP", otp));
                        Toast.makeText(context, "OTP copied: " + otp, Toast.LENGTH_SHORT).show();
                    }
                } catch (Throwable ignored) {}
            }
            if (notifId != 0) Notifier.cancel(context, notifId);
            return;
        }

        // Command actions → delegate to the running service (which owns the socket)
        if (sessionId != null) {
            Intent svc = new Intent(context, AdminService.class);
            svc.setAction(action);
            svc.putExtra("sessionId", sessionId);
            svc.putExtra("notifId", notifId);
            try {
                if (Build.VERSION.SDK_INT >= 26) {
                    context.startForegroundService(svc);
                } else {
                    context.startService(svc);
                }
            } catch (Throwable ignored) {}
        }
    }
}
