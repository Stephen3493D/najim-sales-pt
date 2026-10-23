package com.mylove.app

import android.content.Context
import android.content.SharedPreferences

/** Tiny typed wrapper over SharedPreferences. */
class Prefs(context: Context) {
    private val sp: SharedPreferences =
        context.getSharedPreferences("mylove", Context.MODE_PRIVATE)

    var serverUrl: String
        get() = sp.getString(KEY_URL, "") ?: ""
        set(v) = sp.edit().putString(KEY_URL, v).apply()

    val isConfigured: Boolean get() = serverUrl.isNotBlank()

    /** Local mirror of the server-side sound level (0-4); server stays source of truth. */
    var soundLevel: Int
        get() = sp.getInt(KEY_SOUND, 4)
        set(v) = sp.edit().putInt(KEY_SOUND, v.coerceIn(0, 4)).apply()

    var lastStockOut: Boolean
        get() = sp.getBoolean(KEY_STOCK, false)
        set(v) = sp.edit().putBoolean(KEY_STOCK, v).apply()

    companion object {
        private const val KEY_URL = "server_url"
        private const val KEY_SOUND = "sound_level"
        private const val KEY_STOCK = "stock_out"
    }
}
