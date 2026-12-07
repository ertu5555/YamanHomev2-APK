package com.yamanlar.haswave

import android.content.Context
import java.io.File

class RoomPhotoStore(context: Context) {
    private val dir = File(context.filesDir, "room_photos").apply { mkdirs() }

    fun saveBase64(roomId: String, dataUrl: String): Boolean {
        return try {
            val safe = roomId.replace(Regex("[^a-zA-Z0-9_-]"), "")
            File(dir, "$safe.txt").writeText(dataUrl)
            true
        } catch (_: Exception) {
            false
        }
    }

    fun loadBase64(roomId: String): String {
        return try {
            val safe = roomId.replace(Regex("[^a-zA-Z0-9_-]"), "")
            val f = File(dir, "$safe.txt")
            if (f.exists()) f.readText() else ""
        } catch (_: Exception) {
            ""
        }
    }
}
