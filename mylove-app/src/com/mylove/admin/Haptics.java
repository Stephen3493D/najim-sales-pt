package com.mylove.admin;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

/**
 * Haptics — advanced tactile feedback engine (v5.0).
 *
 * Design goals:
 *  - PREMIUM FEEL: uses the OS-tuned predefined effects (EFFECT_CLICK /
 *    EFFECT_TICK / EFFECT_HEAVY_CLICK) on API 29+ so every device (Pixels,
 *    Samsungs, Xiaomis with their own vibration motors) renders the effect
 *    the way its hardware was tuned for — the same philosophy as iOS Taptic
 *    Engine intents.
 *  - AMPLITUDE WAVEFORMS everywhere else (API 26–28): patterns carry explicit
 *    0–255 amplitudes so even mid-range linear actuators feel intentional
 *    instead of the default "buzz".
 *  - API 24–25 fallback: simple timed pulses.
 *  - SEMANTIC VOCABULARY instead of raw milliseconds: UI code says what the
 *    interaction MEANS (tick / click / success / error / cardArrival …).
 *
 *  Every method is a safe no-op: no vibrator, missing permission, broken
 *  ROM service — nothing ever crashes on touch.
 */
public final class Haptics {

    private static Vibrator vibrator;
    private static boolean ready = false;

    private Haptics() {}

    /** Call once from Application/Service/Activity context. Idempotent. */
    public static void init(Context ctx) {
        if (ready) return;
        try {
            vibrator = (Vibrator) ctx.getApplicationContext().getSystemService(Context.VIBRATOR_SERVICE);
            ready = vibrator != null && vibrator.hasVibrator();
        } catch (Throwable t) {
            ready = false;
        }
    }

    // ── primitive ──────────────────────────────────────────────────────────

    /** Fire a waveform with explicit amplitudes (arrays must be same length). */
    private static void wave(long[] timings, int[] amplitudes) {
        if (!ready) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                vibrator.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1));
            } else {
                long total = 0;
                for (long t : timings) total += Math.max(0, t);
                if (total > 0) vibrator.vibrate(Math.min(total, 900));
            }
        } catch (Throwable ignored) {}
    }

    /** Fire an OS-predefined effect with waveform fallback. */
    private static void predefined(int effectId, long[] fbTiming, int[] fbAmp) {
        if (!ready) return;
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                VibrationEffect e = VibrationEffect.createPredefined(effectId);
                if (e != null) { vibrator.vibrate(e); return; }
            }
            wave(fbTiming, fbAmp);
        } catch (Throwable ignored) {
            wave(fbTiming, fbAmp);
        }
    }

    // Predefined effect ids (API 29+) — compile-time inlined constants, safe on older devices.
    private static final int EFF_CLICK = 0;       // VibrationEffect.EFFECT_CLICK
    private static final int EFF_TICK = 2;         // VibrationEffect.EFFECT_TICK
    private static final int EFF_HEAVY = 5;        // VibrationEffect.EFFECT_HEAVY_CLICK

    private static int[] amps(int... a) { return a; }
    private static long[] tms(long... t) { return t; }

    // ── semantic vocabulary ────────────────────────────────────────────────

    /** Feather-light selection feedback: list rows, chips, value pickers. */
    public static void tick() {
        predefined(EFF_TICK, tms(14), amps(90));
    }

    /** Confident button press: command buttons, pills, primary taps. */
    public static void click() {
        predefined(EFF_CLICK, tms(18), amps(140));
    }

    /** Soft landing: dialog open/close, sheet grab, quiet toggles. */
    public static void soft() {
        wave(tms(28), amps(70));
    }

    /** Medium impact: secondary confirmations, expand/collapse card. */
    public static void medium() {
        wave(tms(26), amps(190));
    }

    /** Heavy impact: destructive confirm (Delete), major state changes. */
    public static void heavy() {
        predefined(EFF_HEAVY, tms(38), amps(255));
    }

    /** Sharp double-tap: invalid action guard, wrong-OTP sent. */
    public static void rigid() {
        wave(tms(0, 22, 60, 22), amps(0, 255, 0, 255));
    }

    /** Rising "ta-dum": Approve, payment success. */
    public static void success() {
        wave(tms(0, 12, 70, 24), amps(0, 120, 0, 230));
    }

    /** Gentle double warning: Reject, stock-out toggled on. */
    public static void warning() {
        wave(tms(0, 20, 90, 20), amps(0, 180, 0, 180));
    }

    /** Hard error buzz: failure states, connection lost. */
    public static void error() {
        wave(tms(0, 30, 70, 30, 70, 45), amps(0, 255, 0, 255, 0, 255));
    }

    /** Escalating triple pulse: NEW CARD submission arrived. */
    public static void cardArrival() {
        wave(tms(0, 14, 65, 14, 65, 28), amps(0, 120, 0, 190, 0, 255));
    }

    /** Two confident pulses: OTP value just arrived. */
    public static void otpArrival() {
        wave(tms(0, 22, 110, 22), amps(0, 200, 0, 255));
    }

    /** Micro tap: visitor page navigation events. */
    public static void pageTick() {
        wave(tms(10), amps(80));
    }

    /** Connection restored — subtle single confirmation. */
    public static void connected() {
        wave(tms(0, 16, 40, 10), amps(0, 140, 0, 80));
    }

    /** Connection lost — soft low thud (non-alarming, service handles alerts). */
    public static void disconnected() {
        wave(tms(0, 26), amps(0, 110));
    }

    /** Toggle-on/off differentiation for switches and pills. */
    public static void toggle(boolean on) {
        if (on) wave(tms(0, 12, 50, 16), amps(0, 110, 0, 180));
        else wave(tms(16), amps(110));
    }
}
