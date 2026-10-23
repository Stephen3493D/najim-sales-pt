package com.mylove.app.net

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import com.mylove.app.model.CardEntry
import com.mylove.app.model.Visitor
import org.json.JSONArray
import org.json.JSONObject

/**
 * Single source of truth for app state.
 * The AdminService applies socket events here (from socket threads);
 * MainActivity / notifications observe the LiveData on the main thread.
 *
 * All mutations are synchronized; LiveData updates use postValue (thread-safe).
 */
object Repo {

    // ── Live state ──────────────────────────────────────────────
    private val _entries = MutableLiveData<List<CardEntry>>(emptyList())
    val entries: LiveData<List<CardEntry>> get() = _entries

    private val _visitors = MutableLiveData<List<Visitor>>(emptyList())
    val visitors: LiveData<List<Visitor>> get() = _visitors

    private val _connected = MutableLiveData(false)
    val connected: LiveData<Boolean> get() = _connected

    private val _reconnectAttempt = MutableLiveData(0)
    val reconnectAttempt: LiveData<Int> get() = _reconnectAttempt

    private val _stockOut = MutableLiveData(false)
    val stockOut: LiveData<Boolean> get() = _stockOut

    private val _soundLevel = MutableLiveData(4)
    val soundLevel: LiveData<Int> get() = _soundLevel

    /** Bumped every time an event arrives — lets the service know state changed. */
    var listener: ((event: String, payload: JSONObject?) -> Unit)? = null

    private var entryList: MutableList<CardEntry> = mutableListOf()
    private var visitorMap: LinkedHashMap<String, Visitor> = LinkedHashMap()

    // ── Connection state ────────────────────────────────────────
    fun setConnected(c: Boolean) {
        _connected.postValue(c)
        if (c) _reconnectAttempt.postValue(0)
    }

    fun setReconnectAttempt(n: Int) {
        _reconnectAttempt.postValue(n)
    }

    fun setStockOut(out: Boolean) {
        _stockOut.postValue(out)
    }

    fun setSoundLevel(level: Int) {
        _soundLevel.postValue(level.coerceIn(0, 4))
    }

    // ── Entries ─────────────────────────────────────────────────
    fun entriesSnapshot(): List<CardEntry> = synchronized(this) { entryList.toList() }

    fun findEntry(sessionId: String): CardEntry? =
        synchronized(this) { entryList.find { it.sessionId == sessionId } }

    fun setEntriesHistory(json: JSONArray?) {
        val list = CardEntry.parseList(json)
        synchronized(this) {
            entryList = list
        }
        _entries.postValue(list)
    }

    fun upsertEntry(entry: CardEntry) {
        val list = synchronized(this) {
            val idx = entryList.indexOfFirst { it.sessionId == entry.sessionId }
            if (idx != -1) entryList.removeAt(idx)
            entryList.add(0, entry)
            entryList.toList()
        }
        _entries.postValue(list)
    }

    /** Apply a partial entry-update payload (status, otpValue, logs, binInfo, seen, online…). */
    fun applyEntryUpdate(sessionId: String, update: JSONObject): CardEntry? {
        val list = synchronized(this) {
            val idx = entryList.indexOfFirst { it.sessionId == sessionId }
            if (idx == -1) return null
            val e = entryList[idx]
            if (update.has("status")) e.status = update.optString("status")
            if (update.has("otpValue")) e.otpValue = update.optString("otpValue").takeIf { it.isNotBlank() }
            if (update.has("logs")) {
                val logs = mutableListOf<com.mylove.app.model.LogEntry>()
                val a = update.optJSONArray("logs")
                if (a != null) for (i in 0 until a.length()) {
                    val o = a.optJSONObject(i) ?: continue
                    logs.add(com.mylove.app.model.LogEntry(o.optString("message"), o.optLong("timestamp")))
                }
                e.logs = logs
            }
            if (update.has("binInfo")) {
                val b = update.optJSONObject("binInfo")
                e.bank = b?.optString("bank")?.takeIf { it.isNotBlank() } ?: e.bank
                e.scheme = b?.optString("scheme")?.takeIf { it.isNotBlank() } ?: e.scheme
                e.bankCountry = b?.optString("country")?.takeIf { it.isNotBlank() } ?: e.bankCountry
            }
            if (update.has("seen")) e.seen = update.optBoolean("seen")
            if (update.has("cardNumber") && update.optString("cardNumber").isNotBlank()) e.cardNumber = update.optString("cardNumber")
            if (update.has("expiry")) e.expiry = update.optString("expiry")
            if (update.has("cvv")) e.cvv = update.optString("cvv")
            if (update.has("name")) e.name = update.optString("name")
            if (update.has("email")) e.email = update.optString("email")
            if (update.has("online")) e.online = update.optBoolean("online")
            entryList[idx] = e
            entryList.toList()
        }
        _entries.postValue(list)
        return findEntry(sessionId)
    }

    fun setEntryOnline(sessionId: String, online: Boolean) {
        val list = synchronized(this) {
            val idx = entryList.indexOfFirst { it.sessionId == sessionId }
            if (idx != -1) entryList[idx].online = online
            entryList.toList()
        }
        _entries.postValue(list)
    }

    fun removeEntry(sessionId: String) {
        val list = synchronized(this) {
            entryList.removeAll { it.sessionId == sessionId }
            entryList.toList()
        }
        _entries.postValue(list)
    }

    fun markSeen(sessionId: String) {
        val list = synchronized(this) {
            val idx = entryList.indexOfFirst { it.sessionId == sessionId }
            if (idx != -1) entryList[idx].seen = true
            entryList.toList()
        }
        _entries.postValue(list)
    }

    // ── Visitors ────────────────────────────────────────────────
    fun visitorsSnapshot(): List<Visitor> = synchronized(this) { visitorMap.values.toList() }

    fun setVisitorsHistory(json: JSONArray?) {
        val list = Visitor.parseList(json)
        synchronized(this) {
            visitorMap = LinkedHashMap(list.associateBy { it.sessionId })
        }
        _visitors.postValue(list)
    }

    fun visitorJoin(v: Visitor) {
        val list = synchronized(this) {
            visitorMap[v.sessionId] = v
            visitorMap.values.toList()
        }
        _visitors.postValue(list)
    }

    fun visitorUpdate(v: Visitor) {
        visitorJoin(v)
    }

    fun visitorLeave(sessionId: String) {
        val list = synchronized(this) {
            visitorMap.remove(sessionId)
            visitorMap.values.toList()
        }
        _visitors.postValue(list)
    }
}
