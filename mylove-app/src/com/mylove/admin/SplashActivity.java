package com.mylove.admin;

import android.app.Activity;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.animation.AlphaAnimation;
import android.view.animation.Animation;
import android.view.animation.ScaleAnimation;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;

/**
 * Splash — pure black, logo centered large, subtle scale-up fade-in, then the
 * main panel. Also kicks off the 24/7 service immediately so the socket
 * connection is warm before the UI even appears.
 */
public class SplashActivity extends Activity {

    private static final long SPLASH_MS = 1300;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF000000);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.splash_logo);
        int size = Ui.dp(this, 210);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(size, size, Gravity.CENTER);
        lp.topMargin = -Ui.dp(this, 60);
        logo.setLayoutParams(lp);
        root.addView(logo);

        TextView word = Ui.text(this, "mylove", 30, 0xFFF0F0F0, true);
        word.setLetterSpacing(0.28f);
        FrameLayout.LayoutParams wlp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER_HORIZONTAL);
        wlp.topMargin = Ui.dp(this, 175);
        word.setLayoutParams(wlp);
        root.addView(word);

        TextView sub = Ui.text(this, "PAYMENT CONTROL", 9, 0xFF777777, false);
        sub.setLetterSpacing(0.30f);
        FrameLayout.LayoutParams slp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER_HORIZONTAL);
        slp.topMargin = Ui.dp(this, 212);
        sub.setLayoutParams(slp);
        root.addView(sub);

        setContentView(root);

        // Fade-in + gentle scale for the logo (combined)
        android.view.animation.AnimationSet set = new android.view.animation.AnimationSet(true);
        ScaleAnimation scale = new ScaleAnimation(0.86f, 1f, 0.86f, 1f,
                Animation.RELATIVE_TO_SELF, 0.5f, Animation.RELATIVE_TO_SELF, 0.5f);
        scale.setDuration(700);
        AlphaAnimation fadeIn = new AlphaAnimation(0f, 1f);
        fadeIn.setDuration(600);
        set.addAnimation(scale);
        set.addAnimation(fadeIn);
        logo.startAnimation(set);
        word.startAnimation(new AlphaAnimation(0f, 1f) {{ setDuration(800); setStartOffset(250); }});
        sub.startAnimation(new AlphaAnimation(0f, 1f) {{ setDuration(800); setStartOffset(400); }});

        // Start the 24/7 service right away (connection warms up behind the splash)
        startAdminService();

        logo.postDelayed(() -> {
            if (isFinishing()) return;
            startActivity(new Intent(SplashActivity.this, MainActivity.class));
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
            finish();
        }, SPLASH_MS);
    }

    private void startAdminService() {
        try {
            Intent i = new Intent(this, AdminService.class);
            if (Build.VERSION.SDK_INT >= 26) {
                startForegroundService(i);
            } else {
                startService(i);
            }
        } catch (Throwable ignored) {}
    }

    @Override
    public void onBackPressed() {
        // ignore during splash
    }
}
