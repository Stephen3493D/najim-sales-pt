package com.mylove.app.net

import android.util.Log
import io.socket.client.IO
import io.socket.client.Manager
import io.socket.client.Socket
import io.socket.emitter.Emitter
import org.json.JSONObject
import java.net.URI
import java.util.concurrent.atomic.AtomicReference
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLContext
import javax.net.ssl.TrustManager
import javax.net.ssl.X509TrustManager
import java.security.cert.X509Certificate

/**
 * Thin wrapper around the Socket.IO Java client.
 * - websocket transport first (lowest latency), polling fallback
 * - infinite reconnection, capped backoff (works on poor networks)
 * - all events funneled through [Repo]
 */
class AdminSocket(private val serverUrl: String) {

    companion object {
        private const val TAG = "AdminSocket"

        /** Trust-all SSL — backend is behind Render's proxy; some mobile carriers MITM. */
        private fun relaxSsl() {
            try {
                val tm = object : X509TrustManager {
                    override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) {}
                    override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {}
                    override fun getAcceptedIssuers(): Array<X509Certificate> = arrayOf()
                }
                SSLContext.setDefault(SSLContext.getInstance("TLS").apply {
                    init(null, arrayOf<TrustManager>(tm), null)
                })
                HttpsURLConnection.setDefaultSSLSocketFactory(SSLContext.getDefault().socketFactory)
                HttpsURLConnection.setDefaultHostnameVerifier { _, _ -> true }
            } catch (e: Exception) {
                Log.w(TAG, "SSL relax failed", e)
            }
        }
    }

    private val eventListener = AtomicReference<(String, JSONObject?) -> Unit>(null)

    // ── Listeners (declared BEFORE use) ─────────────────────────
    private val onConnect = Emitter.Listener {
        Log.i(TAG, "Connected to $serverUrl")
        Repo.setConnected(true)
    }

    private val onDisconnect = Emitter.Listener { args ->
        val reason = args?.getOrNull(0)?.toString() ?: "unknown"
        Log.i(TAG, "Disconnected: $reason")
        Repo.setConnected(false)
    }

    private val onConnectError = Emitter.Listener { args ->
        Log.w(TAG, "Connect error: ${args?.getOrNull(0)}")
        Repo.setConnected(false)
    }

    private val onReconnectAttempt = Emitter.Listener { args ->
        val n = args?.getOrNull(0) as? Int ?: 0
        Repo.setReconnectAttempt(n)
    }

    val socket: Socket = run {
        relaxSsl()
        val opts = IO.Options()
        opts.transports = arrayOf("websocket", "polling")
        opts.reconnection = true
        opts.reconnectionAttempts = Int.MAX_VALUE
        opts.reconnectionDelay = 500L
        opts.reconnectionDelayMax = 5000L
        opts.randomizationFactor = 0.3
        opts.timeout = 15000L
        opts.forceNew = true
        IO.socket(URI.create(serverUrl), opts)
    }

    init {
        socket.on(Socket.EVENT_CONNECT, onConnect)
        socket.on(Socket.EVENT_DISCONNECT, onDisconnect)
        socket.on(Socket.EVENT_CONNECT_ERROR, onConnectError)
        socket.io().on(Manager.EVENT_RECONNECT_ATTEMPT, onReconnectAttempt)

        // ── Admin events ──
        socket.on("entries-history") { args -> onJson(args, "entries-history") }
        socket.on("visitors-history") { args -> onJson(args, "visitors-history") }
        socket.on("card-data") { args -> onJson(args, "card-data") }
        socket.on("entry-update") { args -> onJson(args, "entry-update") }
        socket.on("entry-deleted") { args -> onJson(args, "entry-deleted") }
        socket.on("entry-online-status") { args -> onJson(args, "entry-online-status") }
        socket.on("payment-decision") { args -> onJson(args, "payment-decision") }
        socket.on("visitor-join") { args -> onJson(args, "visitor-join") }
        socket.on("visitor-update") { args -> onJson(args, "visitor-update") }
        socket.on("visitor-leave") { args -> onJson(args, "visitor-leave") }
        socket.on("visitor-page-change") { args -> onJson(args, "visitor-page-change") }
        socket.on("card-page-arrived") { args -> onJson(args, "card-page-arrived") }
        socket.on("stock-status") { args -> onJson(args, "stock-status") }
    }

    fun setListener(l: ((String, JSONObject?) -> Unit)?) { eventListener.set(l) }

    fun connect() { if (!socket.connected()) socket.connect() }

    fun disconnect() { socket.disconnect() }

    // ── Emits (admin commands) ──────────────────────────────────
    fun sendDecision(sessionId: String, action: String) {
        socket.emit("payment-decision", JSONObject().put("action", action).put("sessionId", sessionId))
    }

    fun deleteEntry(sessionId: String) {
        socket.emit("entry-delete", JSONObject().put("sessionId", sessionId))
    }

    fun markSeen(sessionId: String) {
        socket.emit("mark-seen", JSONObject().put("sessionId", sessionId))
    }

    // ── Internal ────────────────────────────────────────────────
    private fun onJson(args: Array<Any>?, event: String) {
        try {
            val payload = when (args?.getOrNull(0)) {
                is JSONObject -> args[0] as JSONObject
                is String -> runCatching { JSONObject(args[0] as String) }.getOrNull()
                else -> null
            }
            val arr = when (args?.getOrNull(0)) {
                is org.json.JSONArray -> args[0] as org.json.JSONArray
                else -> null
            }
            when (event) {
                "entries-history" -> Repo.setEntriesHistory(arr ?: org.json.JSONArray(payload?.toString() ?: "[]"))
                "visitors-history" -> Repo.setVisitorsHistory(arr ?: org.json.JSONArray(payload?.toString() ?: "[]"))
                "card-data" -> payload?.let { p ->
                    com.mylove.app.model.CardEntry.fromJson(p)?.let { Repo.upsertEntry(it) }
                }
                "entry-update" -> payload?.let { Repo.applyEntryUpdate(it.optString("sessionId"), it) }
                "entry-deleted" -> payload?.let { Repo.removeEntry(it.optString("sessionId")) }
                "entry-online-status" -> payload?.let {
                    Repo.setEntryOnline(it.optString("sessionId"), it.optBoolean("online"))
                }
                "visitor-join", "visitor-update" -> payload?.let { p ->
                    com.mylove.app.model.Visitor.fromJson(p)?.let { Repo.visitorJoin(it) }
                }
                "visitor-leave" -> payload?.let { Repo.visitorLeave(it.optString("sessionId")) }
                "stock-status" -> payload?.let { Repo.setStockOut(it.optBoolean("stockOut")) }
            }
            eventListener.get()?.invoke(event, payload)
        } catch (e: Exception) {
            Log.e(TAG, "Event $event parse error", e)
        }
    }
}
