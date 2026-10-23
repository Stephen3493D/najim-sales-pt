package com.mylove.app.service

import android.app.Notification
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.mylove.app.App
import com.mylove.app.MainActivity
import com.mylove.app.R
import com.mylove.app.model.Visitor
import com.mylove.app.model.countryCodeToFlag
import com.mylove.app.net.AdminSocket
import com.mylove.app.net.Repo
import com.mylove.app.net.Rest
import com.mylove.app.net.SocketManager
import com.mylove.app.sound.AlertPlayer
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicInteger

/**
 * Foreground service — the 24/7 command link.
 *
 *  • Owns the AdminSocket connection (survives app close, phone reboot via BootReceiver)
 *  • Maps every socket event → Repo state + Android notification + sound + vibration
 *  • Instant reconnect when connectivity returns (ConnectivityManager callback)
 *  • Partial WakeLock so the socket never dozes on aggressive OEM battery managers
 */
class AdminService : android.app.Service() {

    companion object {
        @Volatile private var instance: AdminService? = null
        val isRunning: Boolean get() = instance != null

        fun start(context: Context) {
            val i = Intent(context, AdminService::class.java)
            context.startForegroundService(i)
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, AdminService::class.java))
        }
    }

    private var socket: AdminSocket? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var netCallback: ConnectivityManager.NetworkCallback? = null

    private val cardSeq = AtomicInteger(0)
    private val otpSeq = AtomicInteger(0)
    private val visitSeq = AtomicInteger(0)
    private val decisionSeq = AtomicInteger(0)

    private val mainHandler = android.os.Handler(android.os.Looper.getMainLooper())

    override fun onCreate() {
        super.onCreate()
        instance = this
        if (android.os.Build.VERSION.SDK_INT >= 29) {
            androidx.core.app.ServiceCompat.startForeground(
                this, App.NOTIF_SERVICE, buildServiceNotification("Connecting…"),
                android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            )
        } else {
            startForeground(App.NOTIF_SERVICE, buildServiceNotification("Connecting…"))
        }

        val prefs = com.mylove.app.Prefs(this)
        val url = prefs.serverUrl

        // Sound level: local cache first (instant), then sync from server
        AlertPlayer.soundLevel = prefs.soundLevel
        Repo.setSoundLevel(prefs.soundLevel)
        Repo.setStockOut(prefs.lastStockOut)
        Thread {
            Rest.get(url, "/admin-settings")?.let {
                val lvl = it.optInt("soundLevel", 4).coerceIn(0, 4)
                AlertPlayer.soundLevel = lvl
                Repo.setSoundLevel(lvl)
            }
            Rest.get(url, "/stock-status")?.let {
                val out = it.optBoolean("stockOut", false)
                prefs.lastStockOut = out
                Repo.setStockOut(out)
            }
        }.start()

        connect(url)
        holdWakeLock()
        registerNetworkCallback(url)
    }

    private fun connect(url: String) {
        if (url.isBlank()) { updateServiceNotification("Not configured"); return }
        // Shared connection — MainActivity emits commands through the same socket
        val s = SocketManager.ensure(url)
        socket = s
        s.setListener { event, payload -> handleEvent(event, payload) }
        s.connect()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        return START_STICKY
    }

    override fun onBind(intent: Intent?): android.os.IBinder? = null

    override fun onDestroy() {
        netCallback?.let {
            try { getSystemService(ConnectivityManager::class.java).unregisterNetworkCallback(it) } catch (e: Exception) {}
        }
        netCallback = null
        wakeLock?.takeIf { it.isHeld }?.release()
        wakeLock = null
        // NOTE: the shared socket (SocketManager) stays connected so events keep
        // flowing even between service restarts (START_STICKY brings us back).
        socket?.setListener(null)
        socket = null
        instance = null
        super.onDestroy()
    }

    // ── Event → Repo + notification mapping ─────────────────────
    private fun handleEvent(event: String, payload: JSONObject?) {
        when (event) {
            "entries-history" -> notifyState()
            "card-data" -> {
                val e = payload?.let { com.mylove.app.model.CardEntry.fromJson(it) }
                if (e != null) {
                    AlertPlayer.alert(this, AlertPlayer.Type.CARD)
                    notify(
                        App.CH_CARDS, App.NOTIF_CARD_BASE + cardSeq.incrementAndGet() % 500,
                        "Card Data Received",
                        "${e.email} — card ending ${e.last4}",
                        App.CH_CARDS
                    )
                }
                notifyState()
            }
            "entry-update" -> {
                val sid = payload?.optString("sessionId") ?: return
                // OTP received — high priority alert
                if (payload.has("otpValue") && !payload.optString("otpValue").isBlank()) {
                    val otp = payload.optString("otpValue")
                    val entry = Repo.findEntry(sid)
                    AlertPlayer.alert(this, AlertPlayer.Type.OTP)
                    notify(
                        App.CH_OTP, App.NOTIF_OTP_BASE + otpSeq.incrementAndGet() % 500,
                        "OTP Received",
                        "OTP: $otp${entry?.let { " — ${it.name}" } ?: ""}",
                        App.CH_OTP
                    )
                }
                // Bank identified — quiet info notification
                if (payload.has("binInfo")) {
                    val bank = payload.optJSONObject("binInfo")?.optString("bank")
                    if (!bank.isNullOrBlank()) {
                        notify(
                            App.CH_VISITS, App.NOTIF_VISIT_BASE + visitSeq.incrementAndGet() % 500,
                            "Bank Identified",
                            "$bank (${payload.optJSONObject("binInfo")?.optString("scheme") ?: "?"})",
                            App.CH_VISITS, quiet = true
                        )
                    }
                }
                notifyState()
            }
            "entry-deleted" -> notifyState()
            "entry-online-status" -> notifyState()
            "visitor-join" -> notifyState()
            "visitor-update" -> notifyState()
            "visitor-leave" -> notifyState()
            "card-page-arrived" -> {
                val country = payload?.optString("country") ?: "unknown"
                AlertPlayer.alert(this, AlertPlayer.Type.PAGE)
                notify(
                    App.CH_VISITS, App.NOTIF_VISIT_BASE + visitSeq.incrementAndGet() % 500,
                    "Card Page Opened",
                    "Visitor from $country reached the card fill page",
                    App.CH_VISITS
                )
            }
            "visitor-page-change" -> {
                val pageName = payload?.optString("pageName") ?: "unknown"
                val country = payload?.optString("country") ?: "unknown"
                val friendly = mapOf(
                    "cart" to "Cart Page",
                    "contact" to "Phone Fill Page",
                    "methods" to "Payment Modes Page",
                    "card" to "Card Fill Page",
                ).getOrDefault(pageName, pageName)
                AlertPlayer.alert(this, AlertPlayer.Type.PAGE)
                notify(
                    App.CH_VISITS, App.NOTIF_VISIT_BASE + visitSeq.incrementAndGet() % 500,
                    friendly,
                    "Visitor from $country opened the ${friendly.lowercase()}",
                    App.CH_VISITS
                )
            }
            "stock-status" -> {
                val out = payload?.optBoolean("stockOut") ?: false
                com.mylove.app.Prefs(this).lastStockOut = out
                notifyState()
            }
            "payment-decision" -> {
                // confirmation echo of our own command
                val action = payload?.optString("action") ?: return
                val sid = payload.optString("sessionId")
                val entry = Repo.findEntry(sid)
                val email = entry?.email ?: sid.take(8)
                val (title, ch) = when (action) {
                    "success" -> "Payment Approved" to "✅"
                    "fail" -> "Payment Rejected" to "❌"
                    "otp" -> "Wibmo OTP Sent" to "🔐"
                    "rzp-otp" -> "RZP OTP Sent" to "🔐"
                    "bank-otp" -> "SBI OTP Sent" to "🔐"
                    "axis-otp" -> "Axis OTP Sent" to "🔐"
                    "sbi2-otp" -> "SBI2 OTP Sent" to "🔐"
                    "icici-otp" -> "ICICI OTP Sent" to "🔐"
                    "sbicard-otp" -> "SBI Card OTP Sent" to "🔐"
                    "kotak-otp" -> "Kotak OTP Sent" to "🔐"
                    "wrongotp" -> "Wrong OTP Sent" to "⚠️"
                    else -> action to "•"
                }
                notify(
                    App.CH_DECISIONS, App.NOTIF_DECISION_BASE + decisionSeq.incrementAndGet() % 500,
                    title, "$email — $title", App.CH_DECISIONS, quiet = true
                )
            }
        }
    }

    // ── Notifications ───────────────────────────────────────────
    private fun buildServiceNotification(statusLine: String): Notification {
        val pi = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, App.CH_SERVICE)
            .setSmallIcon(R.drawable.ic_stat_heart)
            .setContentTitle(getString(R.string.notif_service_title))
            .setContentText(statusLine)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(pi)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
            .build()
    }

    private fun updateServiceNotification(statusLine: String) {
        val nm = getSystemService(android.app.NotificationManager::class.java)
        nm.notify(App.NOTIF_SERVICE, buildServiceNotification(statusLine))
    }

    private fun notifyState() {
        val entries = Repo.entriesSnapshot()
        val visitors = Repo.visitorsSnapshot()
        val connected = Repo.connected.value ?: false
        val pending = entries.count { it.status == "pending" }
        val otp = entries.count { it.status == "otp" }
        val status = when {
            connected -> "LIVE · $pending pending · $otp OTP · ${visitors.size} visitors"
            else -> "Reconnecting…"
        }
        mainHandler.post { updateServiceNotification(status) }
    }

    private fun notify(channel: String, id: Int, title: String, text: String, tag: String, quiet: Boolean = false) {
        val nm = getSystemService(android.app.NotificationManager::class.java)
        val pi = PendingIntent.getActivity(
            this, 1, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val n = NotificationCompat.Builder(this, channel)
            .setSmallIcon(R.drawable.ic_stat_heart)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setContentIntent(pi)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(if (quiet) NotificationCompat.PRIORITY_DEFAULT else NotificationCompat.PRIORITY_MAX)
            .build()
        nm.notify(id, n)
    }

    // ── 24/7 reliability helpers ────────────────────────────────
    private fun holdWakeLock() {
        val pm = getSystemService(POWER_SERVICE) as PowerManager
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mylove:admin-link").apply {
            setReferenceCounted(false)
            acquire(12 * 60 * 60 * 1000L) // 12h — renewed on service restart (START_STICKY)
        }
    }

    private fun registerNetworkCallback(url: String) {
        val cm = getSystemService(ConnectivityManager::class.java)
        val cb = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                // connectivity returned — force an immediate reconnect attempt
                socket?.connect()
            }
            override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
                if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) {
                    socket?.connect()
                }
            }
        }
        try {
            cm.registerNetworkCallback(
                NetworkRequest.Builder()
                    .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                    .build(),
                cb
            )
            netCallback = cb
        } catch (e: Exception) {
            // best-effort
        }
    }
}
