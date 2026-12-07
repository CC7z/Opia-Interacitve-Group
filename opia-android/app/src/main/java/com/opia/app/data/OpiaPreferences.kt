package com.opia.app.data

import android.content.Context
import android.content.SharedPreferences

enum class PerfMode(val code: String, val label: String) {
    AUTO("AUTO", "Otomatik"),
    HIGH("HIGH", "Yüksek"),
    BALANCED("BALANCED", "Dengeli"),
    LOW("LOW", "Tasarruf");

    companion object {
        fun fromCode(code: String?): PerfMode = entries.firstOrNull { it.code == code } ?: AUTO
    }
}

class OpiaPreferences(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("opia_native_prefs", Context.MODE_PRIVATE)

    var isDarkTheme: Boolean
        get() = prefs.getBoolean(KEY_DARK_THEME, false)
        set(value) = prefs.edit().putBoolean(KEY_DARK_THEME, value).apply()

    var hapticsEnabled: Boolean
        get() = prefs.getBoolean(KEY_HAPTICS, true)
        set(value) = prefs.edit().putBoolean(KEY_HAPTICS, value).apply()

    var onboardingCompleted: Boolean
        get() = prefs.getBoolean(KEY_ONBOARDING_DONE, false)
        set(value) = prefs.edit().putBoolean(KEY_ONBOARDING_DONE, value).apply()

    var lastBranchId: String?
        get() = prefs.getString(KEY_LAST_BRANCH, null)
        set(value) = prefs.edit().putString(KEY_LAST_BRANCH, value).apply()

    var perfMode: PerfMode
        get() = PerfMode.fromCode(prefs.getString(KEY_PERF_MODE, PerfMode.AUTO.code))
        set(value) = prefs.edit().putString(KEY_PERF_MODE, value.code).apply()

    private companion object {
        const val KEY_DARK_THEME = "dark_theme"
        const val KEY_HAPTICS = "haptics_enabled"
        const val KEY_ONBOARDING_DONE = "onboarding_done"
        const val KEY_LAST_BRANCH = "last_branch"
        const val KEY_PERF_MODE = "perf_mode"
    }
}
