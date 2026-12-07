package com.opia.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.opia.app.data.OpiaPreferences
import com.opia.app.haptics.OpiaHaptics
import com.opia.app.ui.OpiaApp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val prefs = OpiaPreferences(applicationContext)
        val haptics = OpiaHaptics(applicationContext).apply {
            enabled = prefs.hapticsEnabled
        }

        setContent {
            OpiaApp(prefs = prefs, haptics = haptics)
        }
    }
}
