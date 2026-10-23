package com.mylove.app.sound

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

/**
 * Plays the same alert vocabulary as the web admin panel:
 *  - card:      2 beeps @ 880 Hz
 *  - otp:       2 beeps @ 1100 Hz
 *  - card-page: 1 beep  @ 660 Hz
 *
 * Volume follows the 5-level selector (Off/Low/Medium/High/Ultra → 0/.25/.5/.75/1),
 * synced with the server-side /admin-settings value so web + app agree.
 *
 * SoundPool with generated PCM WAVs → zero assets, <10ms latency.
 */
object AlertPlayer {

    private var pool: SoundPool? = null
    private var idCard = 0
    private var idOtp = 0
    private var idPage = 0
    private var loaded = false

    @Volatile var soundLevel: Int = 4

    private val vols = floatArrayOf(0f, 0.25f, 0.5f, 0.75f, 1.0f)

    @Synchronized
    fun init(context: Context) {
        if (loaded) return
        try {
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
            val p = SoundPool.Builder().setMaxStreams(4).setAudioAttributes(attrs).build()
            pool = p
            idCard = p.load(AudioTrackGen.tone(context, 880.0, beeps = 2), 1)
            idOtp = p.load(AudioTrackGen.tone(context, 1100.0, beeps = 2), 1)
            idPage = p.load(AudioTrackGen.tone(context, 660.0, beeps = 1), 1)
            loaded = true
        } catch (e: Exception) {
            // sound is best-effort
        }
    }

    fun play(type: Type) {
        val level = soundLevel
        if (level == 0) return
        val p = pool ?: return
        val vol = vols[level.coerceIn(0, 4)]
        val id = when (type) {
            Type.CARD -> idCard
            Type.OTP -> idOtp
            Type.PAGE -> idPage
        }
        p.play(id, vol, vol, 1, 0, 1f)
    }

    fun vibrate(context: Context, pattern: LongArray) {
        try {
            val v: Vibrator = if (Build.VERSION.SDK_INT >= 31) {
                (context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createWaveform(pattern, -1))
            } else {
                @Suppress("DEPRECATION") v.vibrate(pattern, -1)
            }
        } catch (e: Exception) {
            // ignore — vibration is best-effort
        }
    }

    /** Combined alert: beep + vibration (mirrors web panel patterns). */
    fun alert(context: Context, type: Type) {
        init(context)
        play(type)
        val pattern = when (type) {
            Type.CARD, Type.OTP -> longArrayOf(0, 100, 80, 100, 300, 100, 80, 100)
            Type.PAGE -> longArrayOf(0, 150)
        }
        vibrate(context, pattern)
    }

    enum class Type { CARD, OTP, PAGE }
}
