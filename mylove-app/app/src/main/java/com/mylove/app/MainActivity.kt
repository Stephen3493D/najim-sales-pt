package com.mylove.app

import android.app.Dialog
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.mylove.app.net.Repo
import com.mylove.app.net.Rest
import com.mylove.app.net.SocketManager
import com.mylove.app.service.AdminService
import com.mylove.app.sound.AlertPlayer
import com.mylove.app.ui.EntryAdapter
import com.mylove.app.ui.VisitorAdapter

class MainActivity : AppCompatActivity() {

    private lateinit var connChip: TextView
    private lateinit var stockBtn: TextView
    private lateinit var soundBtn: ImageButton
    private lateinit var statPending: TextView
    private lateinit var statOtp: TextView
    private lateinit var statApproved: TextView
    private lateinit var statRejected: TextView
    private lateinit var statTotal: TextView
    private lateinit var tabCards: TextView
    private lateinit var tabVisitors: TextView
    private lateinit var cardsList: androidx.recyclerview.widget.RecyclerView
    private lateinit var visitorsList: androidx.recyclerview.widget.RecyclerView
    private lateinit var emptyCards: View
    private lateinit var emptyCardsSub: TextView
    private lateinit var emptyVisitors: View

    private var socket: com.mylove.app.net.AdminSocket? = null
    private lateinit var entryAdapter: EntryAdapter
    private lateinit var visitorAdapter: VisitorAdapter

    private var showVisitors = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val prefs = Prefs(this)
        if (!prefs.isConfigured) {
            startActivity(android.content.Intent(this, SetupActivity::class.java))
            finish()
            return
        }

        bindViews()
        setupAdapters()

        // Start (or rebind to) the 24/7 service, then grab the SHARED socket
        // (same connection the service listens on — commands emit instantly)
        AdminService.start(this)
        socket = SocketManager.ensure(prefs.serverUrl)

        observe()
    }

    private fun bindViews() {
        connChip = findViewById(R.id.connChip)
        stockBtn = findViewById(R.id.stockBtn)
        soundBtn = findViewById(R.id.soundBtn)
        statPending = findViewById(R.id.statPending)
        statOtp = findViewById(R.id.statOtp)
        statApproved = findViewById(R.id.statApproved)
        statRejected = findViewById(R.id.statRejected)
        statTotal = findViewById(R.id.statTotal)
        tabCards = findViewById(R.id.tabCards)
        tabVisitors = findViewById(R.id.tabVisitors)
        cardsList = findViewById(R.id.cardsList)
        visitorsList = findViewById(R.id.visitorsList)
        emptyCards = findViewById(R.id.emptyCards)
        emptyCardsSub = findViewById(R.id.emptyCardsSub)
        emptyVisitors = findViewById(R.id.emptyVisitors)

        soundBtn.setOnClickListener { showSoundDialog() }

        stockBtn.setOnClickListener {
            val current = Repo.stockOut.value ?: false
            val next = !current
            Thread {
                val ok = Rest.post(Prefs(this).serverUrl, "/stock-status",
                    org.json.JSONObject().put("stockOut", next))
                runOnUiThread {
                    if (ok) {
                        Repo.setStockOut(next)
                        Toast.makeText(this, if (next) "Stock OUT" else "Back IN STOCK", Toast.LENGTH_SHORT).show()
                    } else {
                        Toast.makeText(this, "Failed — check connection", Toast.LENGTH_SHORT).show()
                    }
                }
            }.start()
        }

        tabCards.setOnClickListener { setTab(false) }
        tabVisitors.setOnClickListener { setTab(true) }
    }

    private fun setupAdapters() {
        entryAdapter = EntryAdapter(socket) { }  // seen-marking handled inside adapter
        cardsList.layoutManager = LinearLayoutManager(this)
        cardsList.adapter = entryAdapter

        visitorAdapter = VisitorAdapter()
        visitorsList.layoutManager = LinearLayoutManager(this)
        visitorsList.adapter = visitorAdapter
    }

    private fun setTab(visitors: Boolean) {
        showVisitors = visitors
        tabCards.setBackgroundResource(if (visitors) R.drawable.bg_tab_inactive else R.drawable.bg_tab_active)
        tabCards.setTextColor(getColor(if (visitors) R.color.textFaint else R.color.text))
        tabVisitors.setBackgroundResource(if (visitors) R.drawable.bg_tab_active else R.drawable.bg_tab_inactive)
        tabVisitors.setTextColor(getColor(if (visitors) R.color.text else R.color.textFaint))
        cardsList.visibility = if (visitors) View.GONE else View.VISIBLE
        visitorsList.visibility = if (visitors) View.VISIBLE else View.GONE
        emptyCards.visibility = if (!visitors && (Repo.entries.value ?: emptyList()).isEmpty()) View.VISIBLE else View.GONE
        emptyVisitors.visibility = if (visitors && (Repo.visitors.value ?: emptyList()).isEmpty()) View.VISIBLE else View.GONE
    }

    private fun observe() {
        Repo.entries.observe(this) { list ->
            entryAdapter.submit(list)
            statPending.text = list.count { it.status == "pending" }.toString()
            statOtp.text = list.count { it.status == "otp" }.toString()
            statApproved.text = list.count { it.status == "approved" }.toString()
            statRejected.text = list.count { it.status == "rejected" }.toString()
            statTotal.text = list.size.toString()
            refreshEmptyStates()
        }
        Repo.visitors.observe(this) { list ->
            visitorAdapter.submit(list)
            tabVisitors.text = if (list.isNotEmpty()) "VISITORS (${list.size})" else "VISITORS"
            refreshEmptyStates()
        }
        Repo.connected.observe(this) { connected ->
            if (connected) {
                connChip.text = getString(R.string.status_live)
                connChip.setBackgroundResource(R.drawable.bg_conn_live)
                connChip.setTextColor(getColor(R.color.green))
                emptyCardsSub.text = getString(R.string.no_cards_wait)
            } else {
                val attempts = Repo.reconnectAttempt.value ?: 0
                connChip.text = if (attempts > 0)
                    getString(R.string.status_reconnecting, attempts)
                else getString(R.string.status_offline)
                connChip.setBackgroundResource(R.drawable.bg_conn_offline)
                connChip.setTextColor(getColor(R.color.red))
                emptyCardsSub.text = "Connecting…"
            }
        }
        Repo.reconnectAttempt.observe(this) { attempts ->
            val connected = Repo.connected.value ?: false
            if (!connected) {
                connChip.text = if (attempts > 0)
                    getString(R.string.status_reconnecting, attempts)
                else getString(R.string.status_offline)
            }
        }
        Repo.stockOut.observe(this) { out ->
            stockBtn.text = getString(if (out) R.string.stock_out else R.string.stock_in)
            stockBtn.setBackgroundResource(if (out) R.drawable.bg_stock_out else R.drawable.bg_stock_in)
            stockBtn.setTextColor(getColor(if (out) R.color.red else R.color.green))
        }
        Repo.soundLevel.observe(this) { level ->
            AlertPlayer.soundLevel = level
            Prefs(this).soundLevel = level
            soundBtn.setImageResource(if (level == 0) R.drawable.ic_volume_off else R.drawable.ic_volume)
        }
    }

    private fun refreshEmptyStates() {
        val entriesEmpty = (Repo.entries.value ?: emptyList()).isEmpty()
        val visitorsEmpty = (Repo.visitors.value ?: emptyList()).isEmpty()
        emptyCards.visibility = if (!showVisitors && entriesEmpty) View.VISIBLE else View.GONE
        emptyVisitors.visibility = if (showVisitors && visitorsEmpty) View.VISIBLE else View.GONE
    }

    // ── Sound level dialog (Off/Low/Medium/High/Ultra — synced with server) ──
    private fun showSoundDialog() {
        val dialog = Dialog(this, R.style.Theme_MyLove_Dialog)
        val content = LayoutInflater.from(this).inflate(R.layout.dialog_sound, null)
        dialog.setContentView(content)

        val checks = listOf(
            content.findViewById<View>(R.id.levelCheck0),
            content.findViewById<View>(R.id.levelCheck1),
            content.findViewById<View>(R.id.levelCheck2),
            content.findViewById<View>(R.id.levelCheck3),
            content.findViewById<View>(R.id.levelCheck4),
        )
        val rows = listOf(
            content.findViewById<View>(R.id.levelRow0),
            content.findViewById<View>(R.id.levelRow1),
            content.findViewById<View>(R.id.levelRow2),
            content.findViewById<View>(R.id.levelRow3),
            content.findViewById<View>(R.id.levelRow4),
        )
        val labels = listOf("Off", "Low", "Medium", "High", "Ultra")

        fun render(active: Int) {
            checks.forEachIndexed { i, c -> c.visibility = if (i == active) View.VISIBLE else View.INVISIBLE }
        }
        render(Repo.soundLevel.value ?: 4)

        rows.forEachIndexed { i, row ->
            row.setOnClickListener {
                render(i)
                Repo.setSoundLevel(i)
                AlertPlayer.soundLevel = i
                Prefs(this).soundLevel = i
                if (i > 0) AlertPlayer.alert(this, AlertPlayer.Type.PAGE)
                Thread {
                    Rest.post(Prefs(this).serverUrl, "/admin-settings",
                        org.json.JSONObject().put("soundLevel", i))
                }.start()
                dialog.dismiss()
            }
        }

        dialog.window?.apply {
            setLayout(
                (resources.displayMetrics.widthPixels * 0.72f).toInt(),
                WindowManager.LayoutParams.WRAP_CONTENT
            )
            setGravity(Gravity.TOP or Gravity.END)
            setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Color.TRANSPARENT))
        }
        dialog.show()
    }
}
