package com.mylove.app

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class App : Application() {

    override fun onCreate() {
        super.onCreate()
        createChannels()
    }

    private fun createChannels() {
        val nm = getSystemService(NotificationManager::class.java)

        // Ongoing service channel (silent, low priority)
        nm.createNotificationChannel(
            NotificationChannel(
                CH_SERVICE,
                getString(R.string.notif_channel_service),
                NotificationManager.IMPORTANCE_MIN,
            ).apply { setShowBadge(false) }
        )

        // Card alerts — highest priority, sound handled by app player
        nm.createNotificationChannel(
            NotificationChannel(
                CH_CARDS,
                getString(R.string.notif_channel_cards),
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "New card submissions"
                enableVibration(false)
                setSound(null, null)
            }
        )

        // OTP alerts
        nm.createNotificationChannel(
            NotificationChannel(
                CH_OTP,
                getString(R.string.notif_channel_otp),
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "OTP values submitted by users"
                enableVibration(false)
                setSound(null, null)
            }
        )

        // Visitor activity
        nm.createNotificationChannel(
            NotificationChannel(
                CH_VISITS,
                getString(R.string.notif_channel_visits),
                NotificationManager.IMPORTANCE_DEFAULT,
            ).apply {
                description = "Live visitor page activity"
                enableVibration(false)
                setSound(null, null)
            }
        )

        // Decision confirmations
        nm.createNotificationChannel(
            NotificationChannel(
                CH_DECISIONS,
                getString(R.string.notif_channel_decisions),
                NotificationManager.IMPORTANCE_DEFAULT,
            ).apply {
                description = "Command acknowledgements"
                enableVibration(false)
                setSound(null, null)
            }
        )
    }

    companion object {
        const val CH_SERVICE = "service"
        const val CH_CARDS = "cards"
        const val CH_OTP = "otp"
        const val CH_VISITS = "visits"
        const val CH_DECISIONS = "decisions"

        const val NOTIF_SERVICE = 1
        const val NOTIF_CARD_BASE = 1000     // + sequence
        const val NOTIF_OTP_BASE = 2000
        const val NOTIF_VISIT_BASE = 3000
        const val NOTIF_DECISION_BASE = 4000
    }
}
