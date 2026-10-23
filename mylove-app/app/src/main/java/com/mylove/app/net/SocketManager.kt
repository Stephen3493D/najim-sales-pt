package com.mylove.app.net

/**
 * Single shared Socket.IO connection owner.
 * AdminService and MainActivity both use [ensure] — one socket, one session,
 * zero duplicate connections. The service attaches the event listener;
 * the UI observes Repo LiveData.
 */
object SocketManager {
    @Volatile private var socket: AdminSocket? = null

    @Synchronized
    fun ensure(url: String): AdminSocket {
        socket?.let { return it }
        val s = AdminSocket(url)
        s.connect()
        socket = s
        return s
    }

    fun current(): AdminSocket? = socket

    @Synchronized
    fun reset() {
        socket?.disconnect()
        socket = null
    }
}
