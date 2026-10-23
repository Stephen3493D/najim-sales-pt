package com.mylove.app.ui

import android.app.Dialog
import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.mylove.app.R
import com.mylove.app.model.Visitor
import com.mylove.app.model.countryCodeToFlag
import java.util.concurrent.TimeUnit

/** Live visitors list + detail dialog (same fields as the web widget). */
class VisitorAdapter : RecyclerView.Adapter<VisitorAdapter.VH>() {

    private var items: List<Visitor> = emptyList()

    fun submit(list: List<Visitor>) {
        items = list
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val v = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_visitor, parent, false)
        return VH(v)
    }

    override fun getItemCount(): Int = items.size

    override fun onBindViewHolder(holder: VH, position: Int) {
        holder.bind(items[position])
    }

    inner class VH(v: View) : RecyclerView.ViewHolder(v) {
        private val flag: TextView = v.findViewById(R.id.visitorFlag)
        private val country: TextView = v.findViewById(R.id.visitorCountry)
        private val returning: TextView = v.findViewById(R.id.returningBadge)
        private val ip: TextView = v.findViewById(R.id.visitorIp)
        private val isp: TextView = v.findViewById(R.id.visitorIsp)
        private val device: TextView = v.findViewById(R.id.visitorDevice)
        private val page: TextView = v.findViewById(R.id.visitorPage)
        private val ago: TextView = v.findViewById(R.id.visitorAgo)
        private val root: View = v

        fun bind(visitor: Visitor) {
            val ctx = root.context
            val flagEmoji = countryCodeToFlag(visitor.countryCode)
            flag.text = flagEmoji ?: "🌐"
            country.text = visitor.country.ifBlank { "Unknown" }
            returning.visibility = if (visitor.isReturning) View.VISIBLE else View.GONE
            ip.text = maskIp(visitor.ip)
            isp.text = visitor.isp.ifBlank { "Unknown ISP" }
            device.text = "${visitor.device} · ${visitor.os} · ${visitor.browser}"
            page.text = friendlyPage(visitor.page)
            ago.text = "Active ${ago(visitor.lastSeen)}"

            root.setOnClickListener { showDetail(ctx, visitor) }
        }
    }

    private fun showDetail(ctx: Context, v: Visitor) {
        val dialog = Dialog(ctx, R.style.Theme_MyLove_Dialog)
        val content = LayoutInflater.from(ctx).inflate(R.layout.dialog_visitor_detail, null)
        dialog.setContentView(content)

        val flagEmoji = countryCodeToFlag(v.countryCode)
        content.findViewById<TextView>(R.id.detailFlag).text = flagEmoji ?: "🌐"
        content.findViewById<TextView>(R.id.detailCountry).text =
            "${v.country.ifBlank { "Unknown" }}${if (v.isReturning) "  ·  RETURNING" else ""}"
        content.findViewById<TextView>(R.id.detailIsp).text = v.isp.ifBlank { "Unknown ISP" }

        val rows = content.findViewById<LinearLayout>(R.id.detailRows)
        fun row(label: String, value: String, mono: Boolean = false) {
            val ll = LinearLayout(ctx).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(0, dp(ctx, 10), 0, dp(ctx, 10))
            }
            val l = TextView(ctx).apply {
                text = label.uppercase()
                setTextColor(ctx.getColor(R.color.textFaint))
                textSize = 9f
                letterSpacing = 0.1f
                setTypeface(typeface, Typeface.BOLD)
            }
            val valv = TextView(ctx).apply {
                text = value
                setTextColor(ctx.getColor(R.color.text))
                textSize = 13f
                if (mono) typeface = Typeface.MONOSPACE
                setPadding(0, dp(ctx, 2), 0, 0)
            }
            ll.addView(l); ll.addView(valv)
            rows.addView(ll)
        }

        row("IP Address", v.ip, mono = true)
        row("Device", "${v.device} · ${v.os}")
        row("Browser", v.browser.ifBlank { "Unknown" })
        row("Current Page", friendlyPage(v.page))
        row("First Seen", EntryAdapter.fmtTime(v.firstSeen))
        row("Last Activity", "Active ${ago(v.lastSeen)} ago")
        row("Session", v.sessionId.take(12) + "…")

        dialog.window?.apply {
            setLayout(
                (ctx.resources.displayMetrics.widthPixels * 0.88f).toInt(),
                WindowManager.LayoutParams.WRAP_CONTENT
            )
            setGravity(Gravity.CENTER)
            setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
        }
        dialog.show()
    }

    companion object {
        fun maskIp(ip: String): String {
            if (ip.isBlank()) return "—"
            val parts = ip.split(".")
            return if (parts.size == 4) "${parts[0]}.${parts[1]}.•••.•••" else ip
        }

        fun friendlyPage(page: String): String = when {
            page == "/" -> "Landing page"
            page.contains("cart") -> "Cart"
            page.contains("contact") || page.contains("phone") -> "Phone Fill"
            page.contains("method") || page.contains("payment-mode") -> "Payment Modes"
            page.contains("card") -> "Card Fill"
            page.contains("otp") -> "OTP Entry"
            page.contains("success") || page.contains("done") -> "Payment Success"
            page.contains("fail") || page.contains("declin") -> "Payment Failed"
            else -> page.removePrefix("/").ifBlank { "Landing page" }
        }

        fun ago(ts: Long): String {
            val s = (System.currentTimeMillis() - ts) / 1000
            return when {
                s < 5 -> "just now"
                s < 60 -> "${s}s ago"
                s < 3600 -> "${s / 60}m ago"
                else -> "${s / 3600}h ago"
            }
        }

        fun dp(ctx: Context, v: Int): Int =
            (v * ctx.resources.displayMetrics.density).toInt()
    }
}
