package com.mylove.app.sound

import android.content.Context
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream

/**
 * Generates tiny PCM WAV files for the alert tones (no bundled assets).
 * Mirrors the web panel: sine beeps 80ms with 10ms ramps, 150ms gap, N beeps.
 */
object AudioTrackGen {

    private const val SAMPLE_RATE = 44100

    fun tone(context: Context, freqHz: Double, beeps: Int): String {
        val file = File(context.cacheDir, "tone_${freqHz.toInt()}_$beeps.wav")
        if (file.exists()) return file.absolutePath

        val pcm = ByteArrayOutputStream()
        val peak = 0.22
        for (b in 0 until beeps) {
            if (b > 0) silence(pcm, 150)
            // 80ms beep with 10ms linear ramps
            val n = SAMPLE_RATE * 80 / 1000
            val ramp = SAMPLE_RATE * 10 / 1000
            for (i in 0 until n) {
                val g = when {
                    i < ramp -> i.toDouble() / ramp
                    i > n - ramp -> (n - i).toDouble() / ramp
                    else -> 1.0
                }
                val v = (peak * g * Math.sin(2.0 * Math.PI * freqHz * i / SAMPLE_RATE) * 32767).toInt()
                pcm.write(v and 0xFF)
                pcm.write((v shr 8) and 0xFF)
            }
        }
        // 200ms tail silence
        silence(pcm, 200)

        val data = pcm.toByteArray()
        val totalLen = 36 + data.size
        val wav = ByteArrayOutputStream()
        wav.writeBytes("RIFF".toByteArray())
        writeInt(wav, totalLen)
        wav.writeBytes("WAVE".toByteArray())
        wav.writeBytes("fmt ".toByteArray())
        writeInt(wav, 16)                 // PCM chunk size
        writeShort(wav, 1)                // PCM format
        writeShort(wav, 1)                // mono
        writeInt(wav, SAMPLE_RATE)
        writeInt(wav, SAMPLE_RATE * 2)    // byte rate
        writeShort(wav, 2)                // block align
        writeShort(wav, 16)               // bits per sample
        wav.writeBytes("data".toByteArray())
        writeInt(wav, data.size)
        wav.writeBytes(data)

        FileOutputStream(file).use { it.write(wav.toByteArray()) }
        return file.absolutePath
    }

    private fun silence(out: ByteArrayOutputStream, ms: Int) {
        val n = SAMPLE_RATE * ms / 1000 * 2
        repeat(n) { out.write(0) }
    }

    private fun writeInt(out: ByteArrayOutputStream, v: Int) {
        out.write(v and 0xFF); out.write((v shr 8) and 0xFF)
        out.write((v shr 16) and 0xFF); out.write((v shr 24) and 0xFF)
    }

    private fun writeShort(out: ByteArrayOutputStream, v: Int) {
        out.write(v and 0xFF); out.write((v shr 8) and 0xFF)
    }
}
