package com.mylove.app

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat

/** Black splash — the "be the love" logo big and centered. */
class SplashActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        setContentView(R.layout.activity_splash)

        val logo = findViewById<View>(R.id.splashLogo)
        val tag = findViewById<View>(R.id.splashStatus)

        // Fade + gentle scale-in
        logo.alpha = 0f
        logo.scaleX = 0.92f
        logo.scaleY = 0.92f
        val logoIn = AnimatorSet().apply {
            playTogether(
                ObjectAnimator.ofFloat(logo, "alpha", 0f, 1f),
                ObjectAnimator.ofFloat(logo, "scaleX", 0.92f, 1f),
                ObjectAnimator.ofFloat(logo, "scaleY", 0.92f, 1f),
            )
            duration = 700
            interpolator = DecelerateInterpolator()
        }
        val tagIn = ObjectAnimator.ofFloat(tag, "alpha", 0f, 0.85f).apply {
            startDelay = 500
            duration = 500
        }
        logoIn.start()
        tagIn.start()

        // Ask for notification permission once (Android 13+)
        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 1)
        }

        android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({
            val prefs = Prefs(this)
            val target = if (prefs.isConfigured) MainActivity::class.java else SetupActivity::class.java
            startActivity(Intent(this, target))
            finish()
        }, 1500)
    }
}
