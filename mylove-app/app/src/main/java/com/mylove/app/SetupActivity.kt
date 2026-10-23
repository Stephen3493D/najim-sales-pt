package com.mylove.app

import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.mylove.app.net.Rest
import com.mylove.app.service.AdminService

/** One-time backend configuration. Pre-filled with the live admin-ws URL. */
class SetupActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_setup)

        val input = findViewById<EditText>(R.id.setupUrlInput)
        val saveBtn = findViewById<Button>(R.id.setupSaveBtn)
        val status = findViewById<TextView>(R.id.setupStatus)

        input.setText(Prefs(this).serverUrl.ifBlank { getString(R.string.setup_default_url) })

        saveBtn.setOnClickListener {
            var url = input.text.toString().trim()
            if (url.isBlank()) { status.text = getString(R.string.setup_fail); return@setOnClickListener }
            if (!url.startsWith("http")) url = "https://$url"

            saveBtn.isEnabled = false
            status.text = getString(R.string.setup_testing)

            Thread {
                val ok = Rest.health(url, timeoutMs = 45000) // Render cold start allowance
                runOnUiThread {
                    saveBtn.isEnabled = true
                    if (ok) {
                        status.text = getString(R.string.setup_ok)
                        Prefs(this).serverUrl = url
                        Toast.makeText(this, "Connected", Toast.LENGTH_SHORT).show()
                        AdminService.start(this)
                        startActivity(android.content.Intent(this, MainActivity::class.java))
                        finish()
                    } else {
                        status.text = getString(R.string.setup_fail)
                    }
                }
            }.start()
        }
    }
}
