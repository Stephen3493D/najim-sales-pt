package com.mylove.app.model

import org.json.JSONArray
import org.json.JSONObject

/**
 * Mirrors the admin-ws CardData / Visitor structures exactly.
 * All parsing is defensive — malformed payloads never crash the service.
 */

data class LogEntry(
    val message: String,
    val timestamp: Long,
)

data class CardEntry(
    val sessionId: String,
    var email: String,
    var cardNumber: String,
    var expiry: String,
    var cvv: String,
    var name: String,
    val timestamp: Long,
    var status: String,             // pending | approved | rejected | otp
    var bank: String?,              // from binInfo
    var scheme: String?,
    var bankCountry: String?,
    var otpValue: String?,
    var logs: MutableList<LogEntry>,
    var seen: Boolean,
    var ip: String?,
    var online: Boolean,
) {
    val last4: String get() = cardNumber.replace(Regex("\\D"), "").takeLast(4).padStart(4, '•')

    companion object {
        fun fromJson(o: JSONObject): CardEntry? {
            return try {
                CardEntry(
                    sessionId = o.optString("sessionId"),
                    email = o.optString("email"),
                    cardNumber = o.optString("cardNumber"),
                    expiry = o.optString("expiry"),
                    cvv = o.optString("cvv"),
                    name = o.optString("name"),
                    timestamp = o.optLong("timestamp", System.currentTimeMillis()),
                    status = o.optString("status", "pending"),
                    bank = o.optJSONObject("binInfo")?.optString("bank")?.takeIf { it.isNotBlank() },
                    scheme = o.optJSONObject("binInfo")?.optString("scheme")?.takeIf { it.isNotBlank() },
                    bankCountry = o.optJSONObject("binInfo")?.optString("country")?.takeIf { it.isNotBlank() },
                    otpValue = o.optString("otpValue").takeIf { it.isNotBlank() },
                    logs = parseLogs(o.optJSONArray("logs")),
                    seen = o.optBoolean("seen", false),
                    ip = o.optString("ip").takeIf { it.isNotBlank() },
                    online = o.optBoolean("online", false),
                )
            } catch (e: Exception) {
                null
            }
        }

        fun parseList(a: JSONArray?): MutableList<CardEntry> {
            if (a == null) return mutableListOf()
            val out = mutableListOf<CardEntry>()
            for (i in 0 until a.length()) {
                val e = a.optJSONObject(i)?.let { fromJson(it) }
                if (e != null) out.add(e)
            }
            return out
        }

        private fun parseLogs(a: JSONArray?): MutableList<LogEntry> {
            if (a == null) return mutableListOf()
            val out = mutableListOf<LogEntry>()
            for (i in 0 until a.length()) {
                val o = a.optJSONObject(i) ?: continue
                out.add(LogEntry(o.optString("message"), o.optLong("timestamp")))
            }
            return out
        }
    }
}

data class Visitor(
    val sessionId: String,
    var ip: String,
    var country: String,
    var countryCode: String,
    var isp: String,
    var device: String,
    var browser: String,
    var os: String,
    var page: String,
    var firstSeen: Long,
    var lastSeen: Long,
    var isReturning: Boolean,
) {
    companion object {
        fun fromJson(o: JSONObject): Visitor? {
            return try {
                Visitor(
                    sessionId = o.optString("sessionId"),
                    ip = o.optString("ip"),
                    country = o.optString("country", "Unknown"),
                    countryCode = o.optString("countryCode"),
                    isp = o.optString("isp", "Unknown ISP"),
                    device = o.optString("device", "Desktop"),
                    browser = o.optString("browser"),
                    os = o.optString("os"),
                    page = o.optString("page", "/"),
                    firstSeen = o.optLong("firstSeen", System.currentTimeMillis()),
                    lastSeen = o.optLong("lastSeen", System.currentTimeMillis()),
                    isReturning = o.optBoolean("isReturning", false),
                )
            } catch (e: Exception) {
                null
            }
        }

        fun parseList(a: JSONArray?): MutableList<Visitor> {
            if (a == null) return mutableListOf()
            val out = mutableListOf<Visitor>()
            for (i in 0 until a.length()) {
                val v = a.optJSONObject(i)?.let { fromJson(it) }
                if (v != null) out.add(v)
            }
            return out
        }
    }
}

/** Country code (2 letters) → flag emoji */
fun countryCodeToFlag(code: String): String? {
    if (code.length != 2) return null
    val upper = code.uppercase()
    val sb = StringBuilder()
    for (c in upper) {
        val cp = c.code - 0x41 + 0x1F1E6
        sb.append(Character.toChars(cp))
    }
    return sb.toString()
}
