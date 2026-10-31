package com.mylove.admin;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.animation.AlphaAnimation;
import android.view.animation.Animation;
import android.view.animation.ScaleAnimation;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Splash — v5.0 light premium design: light canvas, ink-black wordmark with
 * tight display tracking, black logo chip, gentle scale-up + fade choreography.
 * Kicks off the 24/7 service immediately so the socket connection is warm
 * before the UI even appears.
 *
 * v5.1 ARMOR: CrashGuard is installed before anything else can throw, the UI
 * build is fully guarded (falls back to a plain screen if anything fails),
 * and the hand-off to MainActivity runs on a Handler so it happens even if
 * the animated UI could not be built. This activity can no longer crash the
 * app at open.
 */
public class SplashActivity extends Activity {

    private static final long SPLASH_MS = 950;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Black box FIRST — before any other statement can throw.
        CrashGuard.install(this);

        // v5.6 — resolve the day/night theme before any color is read, and
        // repaint the window background so a night-mode cold start doesn't
        // flash the light canvas from the XML splash theme.
        try {
            Ui.init(this);
            getWindow().setBackgroundDrawable(
                    new android.graphics.drawable.ColorDrawable(Ui.BG));
        } catch (Throwable ignored) {
        }

        try {
            buildUi();
        } catch (Throwable t) {
            CrashGuard.note("splash-ui", t);
            try {
                buildFallbackUi();
            } catch (Throwable ignored) {
            }
        }

        // Start the 24/7 service right away (connection warms up behind the splash)
        startAdminService();

        // Handler-based hand-off: works whether or not the fancy UI was built.
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            try {
                if (isFinishing()) return;
                startActivity(new Intent(SplashActivity.this, MainActivity.class));
                overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
                finish();
            } catch (Throwable t) {
                CrashGuard.note("splash-handoff", t);
                try {
                    finish();
                } catch (Throwable ignored) {
                }
            }
        }, SPLASH_MS);
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Ui.BG);

        LinearLayout center = new LinearLayout(this);
        center.setOrientation(LinearLayout.VERTICAL);
        center.setGravity(Gravity.CENTER_HORIZONTAL);
        FrameLayout.LayoutParams clp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        clp.topMargin = -Ui.dp(this, 40);
        center.setLayoutParams(clp);

        // black logo chip
        TextView mark = Ui.display(this, "m", 34, Ui.ON_INK);
        mark.setGravity(Gravity.CENTER);
        GradientDrawable markBg = new GradientDrawable();
        markBg.setShape(GradientDrawable.OVAL);
        markBg.setColor(Ui.INK);
        mark.setBackground(markBg);
        center.addView(mark, new LinearLayout.LayoutParams(Ui.dp(this, 74), Ui.dp(this, 74)));

        // wordmark
        TextView word = Ui.display(this, "mylove", 32, Ui.INK);
        word.setLetterSpacing(-0.03f);
        LinearLayout.LayoutParams wlp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        wlp.topMargin = Ui.dp(this, 18);
        word.setLayoutParams(wlp);
        center.addView(word, wlp);

        TextView sub = Ui.caps(this, "Payment Control", 9, Ui.INK_SOFT);
        sub.setLetterSpacing(0.32f);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        slp.topMargin = Ui.dp(this, 8);
        sub.setLayoutParams(slp);
        center.addView(sub, slp);

        root.addView(center);
        setContentView(root);

        // Choreography: chip scales in, wordmark + sub fade in staggered
        android.view.animation.AnimationSet set = new android.view.animation.AnimationSet(true);
        ScaleAnimation scale = new ScaleAnimation(0.82f, 1f, 0.82f, 1f,
                Animation.RELATIVE_TO_SELF, 0.5f, Animation.RELATIVE_TO_SELF, 0.5f);
        scale.setDuration(520);
        AlphaAnimation fadeIn = new AlphaAnimation(0f, 1f);
        fadeIn.setDuration(480);
        set.addAnimation(scale);
        set.addAnimation(fadeIn);
        mark.startAnimation(set);
        word.startAnimation(new AlphaAnimation(0f, 1f) {{ setDuration(560); setStartOffset(160); }});
        sub.startAnimation(new AlphaAnimation(0f, 1f) {{ setDuration(560); setStartOffset(280); }});
    }

    /** Absolute-minimum fallback: only APIs that cannot fail. */
    private void buildFallbackUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        try {
            root.setBackgroundColor(Ui.BG);
        } catch (Throwable ignored) {
            root.setBackgroundColor(0xFFF4F4F6);
        }
        TextView word = new TextView(this);
        word.setText("mylove");
        try {
            word.setTextColor(Ui.INK);
        } catch (Throwable ignored) {
            word.setTextColor(0xFF000000);
        }
        word.setTextSize(30);
        root.addView(word);
        setContentView(root);
    }

    private void startAdminService() {
        try {
            Intent i = new Intent(this, AdminService.class);
            if (Build.VERSION.SDK_INT >= 26) {
                startForegroundService(i);
            } else {
                startService(i);
            }
        } catch (Throwable t) {
            CrashGuard.note("splash-service-start", t);
        }
    }

    @Override
    public void onBackPressed() {
        // ignore during splash
    }
}
