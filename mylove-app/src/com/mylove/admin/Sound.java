package com.mylove.admin;

/**
 * Alert sounds — mirrors the web panel's WebAudio beeps:
 *   card      → 880 Hz × 2 beeps
 *   otp       → 1100 Hz × 2 beeps
 *   card-page → 660 Hz × 1 beep
 *
 * Volume scales with the 5-level sound selector (Off / Low 0.25 / Medium 0.5 /
 * High 0.75 / Ultra 1.0). Pure AudioTrack sine synthesis — no asset files,
 * works on every device, zero latency.
 *
 * v5: soft cosine-squared attack/decay envelope (no clicks, gentler on the
 * ear), slightly shorter tones, lower peak — a premium "ding" instead of a
 * harsh beep. Frequencies kept identical to stay recognizable.
 */
public final class Sound {

    private Sound() {}

    public static void card(double volume)      { beep(880, 2, volume); }
    public static void otp(double volume)       { beep(1100, 2, volume); }
    public static void cardPage(double volume)  { beep(660, 1, volume); }
    public static void ui(double volume)        { beep(990, 1, volume * 0.6); }

    /** Volume levels 0..4 → 0 / 0.25 / 0.5 / 0.75 / 1.0 */
    public static double levelToVolume(int level) {
        switch (level) {
            case 1: return 0.25;
            case 2: return 0.50;
            case 3: return 0.75;
            case 4: return 1.00;
            default: return 0.0;
        }
    }

    private static void beep(final int freqHz, final int beeps, final double volume) {
        if (volume <= 0.01) return;
        Thread t = new Thread(() -> {
            android.media.AudioTrack at = null;
            try {
                final int rate = 44100;
                final int toneMs = 95;
                final int gapMs = 45;
                final int totalSamples = (toneMs + gapMs) * beeps * rate / 1000;

                short[] pcm = new short[totalSamples];
                final double peak = 0.42 * volume * 32767.0;
                final int toneSamples = toneMs * rate / 1000;
                final int gapSamples = gapMs * rate / 1000;
                final int periodSamples = toneSamples + gapSamples;

                for (int i = 0; i < totalSamples; i++) {
                    int posInPeriod = i % periodSamples;
                    if (posInPeriod < toneSamples) {
                        // soft cosine² envelope — smooth attack and decay
                        double phase = (double) posInPeriod / toneSamples; // 0..1
                        double env = 0.5 - 0.5 * Math.cos(Math.PI * 2.0 * phase);
                        env = env * env;
                        double tSec = posInPeriod / (double) rate;
                        pcm[i] = (short) Math.round(Math.sin(2.0 * Math.PI * freqHz * tSec) * peak * env);
                    } else {
                        pcm[i] = 0;
                    }
                }

                at = new android.media.AudioTrack(
                        android.media.AudioManager.STREAM_MUSIC,
                        rate,
                        android.media.AudioFormat.CHANNEL_OUT_MONO,
                        android.media.AudioFormat.ENCODING_PCM_16BIT,
                        Math.max(pcm.length * 2, 8192),
                        android.media.AudioTrack.MODE_STATIC);
                at.write(pcm, 0, pcm.length);
                at.play();
                // Hold the thread until playback drains (AudioTrack.MODE_STATIC
                // stops playing when the process dies)
                long playMs = (long) ((toneMs + gapMs) * beeps + 60);
                Thread.sleep(playMs);
            } catch (Throwable ignored) {
            } finally {
                if (at != null) {
                    try { at.stop(); } catch (Throwable ignored) {}
                    try { at.release(); } catch (Throwable ignored) {}
                }
            }
        }, "mylove-beep");
        t.setDaemon(true);
        t.start();
    }
}
