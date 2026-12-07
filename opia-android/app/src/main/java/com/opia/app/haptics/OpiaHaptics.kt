package com.opia.app.haptics

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

class OpiaHaptics(context: Context) {

    @Volatile
    var enabled: Boolean = true

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        manager?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    fun tap() = triggerSingle(14L, 70)

    fun tick() = triggerSingle(8L, 48)

    fun select() = triggerSingle(22L, 120)

    fun medium() = triggerSingle(28L, 155)

    fun snap() = triggerWaveform(longArrayOf(0, 12, 22, 20), intArrayOf(0, 110, 0, 175))

    fun reaction() = triggerWaveform(longArrayOf(0, 18, 32, 26, 28, 16), intArrayOf(0, 115, 0, 185, 0, 95))

    fun success() = triggerWaveform(longArrayOf(0, 16, 28, 30), intArrayOf(0, 120, 0, 200))

    fun warning() = triggerWaveform(longArrayOf(0, 35, 35, 40), intArrayOf(0, 190, 0, 210))

    fun dispatchFromWeb(kind: String) {
        when (kind) {
            "tick" -> tick()
            "select" -> select()
            "medium" -> medium()
            "snap" -> snap()
            "reaction" -> reaction()
            "success" -> success()
            "warning" -> warning()
            else -> tap()
        }
    }

    private fun triggerSingle(durationMs: Long, amplitude: Int) {
        if (!enabled) return
        val vib = vibrator ?: return
        if (!vib.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val amp = if (vib.hasAmplitudeControl()) amplitude.coerceIn(1, 255) else VibrationEffect.DEFAULT_AMPLITUDE
                vib.vibrate(VibrationEffect.createOneShot(durationMs, amp))
            } else {
                @Suppress("DEPRECATION")
                vib.vibrate(durationMs)
            }
        } catch (_: SecurityException) {
            // Safe fallback if vibration permission revoked at OS level
        }
    }

    private fun triggerWaveform(timings: LongArray, amplitudes: IntArray) {
        if (!enabled) return
        val vib = vibrator ?: return
        if (!vib.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (vib.hasAmplitudeControl()) {
                    vib.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1))
                } else {
                    vib.vibrate(VibrationEffect.createWaveform(timings, -1))
                }
            } else {
                @Suppress("DEPRECATION")
                vib.vibrate(timings, -1)
            }
        } catch (_: SecurityException) {
            // Safe fallback
        }
    }
}
