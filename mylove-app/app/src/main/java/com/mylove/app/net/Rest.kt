package com.mylove.app.net

import android.util.Log
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** Minimal REST helpers against the admin-ws HTTP endpoints. */
object Rest {
    private const val TAG = "Rest"
    private val JSON = "application/json; charset=utf-8".toMediaType()

    private val client: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(20, TimeUnit.SECONDS)
            .writeTimeout(20, TimeUnit.SECONDS)
            .build()
    }

    fun health(baseUrl: String, timeoutMs: Long = 12000): Boolean {
        // Render free tier cold-start can take 30-50s; we retry quickly here
        // and rely on socket reconnection for the rest.
        val deadline = System.currentTimeMillis() + timeoutMs
        while (System.currentTimeMillis() < deadline) {
            try {
                val req = Request.Builder().url("${baseUrl.trimEnd('/')}/health").get().build()
                client.newCall(req).execute().use { r ->
                    if (r.isSuccessful) return true
                }
            } catch (e: Exception) {
                Log.d(TAG, "health retry: ${e.message}")
            }
            Thread.sleep(1500)
        }
        return false
    }

    fun get(baseUrl: String, path: String): JSONObject? = try {
        val req = Request.Builder().url("${baseUrl.trimEnd('/')}$path").get().build()
        client.newCall(req).execute().use { r ->
            if (r.isSuccessful) JSONObject(r.body?.string() ?: "{}") else null
        }
    } catch (e: Exception) {
        Log.d(TAG, "GET $path failed: ${e.message}"); null
    }

    fun post(baseUrl: String, path: String, body: JSONObject): Boolean = try {
        val req = Request.Builder()
            .url("${baseUrl.trimEnd('/')}$path")
            .post(body.toString().toRequestBody(JSON))
            .header("Content-Type", "application/json")
            .build()
        client.newCall(req).execute().use { it.isSuccessful }
    } catch (e: Exception) {
        Log.d(TAG, "POST $path failed: ${e.message}"); false
    }
}
