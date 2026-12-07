package com.opia.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.opia.app.data.OpiaPreferences
import com.opia.app.data.PerfMode
import com.opia.app.haptics.OpiaHaptics
import com.opia.app.model.LabBranch
import com.opia.app.ui.home.OpiaHomeScreen
import com.opia.app.ui.lab.LabWebContainer
import com.opia.app.ui.onboarding.OnboardingGuideScreen
import com.opia.app.ui.settings.OpiaSettingsSheet
import com.opia.app.ui.splash.OpiaSplashScreen
import com.opia.app.ui.theme.OpiaTheme

sealed class OpiaDestination {
    data object Splash : OpiaDestination()
    data object Onboarding : OpiaDestination()
    data object Home : OpiaDestination()
    data class Lab(val branch: LabBranch) : OpiaDestination()
}

@Composable
fun OpiaApp(
    prefs: OpiaPreferences,
    haptics: OpiaHaptics
) {
    var isDark by remember { mutableStateOf(prefs.isDarkTheme) }
    var hapticsEnabled by remember { mutableStateOf(prefs.hapticsEnabled) }
    var perfMode by remember { mutableStateOf(prefs.perfMode) }
    var lastBranch by remember { mutableStateOf(LabBranch.fromId(prefs.lastBranchId)) }
    var destination by remember { mutableStateOf<OpiaDestination>(OpiaDestination.Splash) }
    var showSettings by remember { mutableStateOf(false) }

    LaunchedEffect(hapticsEnabled) {
        haptics.enabled = hapticsEnabled
    }

    val openBranch: (LabBranch) -> Unit = { branch ->
        prefs.lastBranchId = branch.id
        lastBranch = branch
        destination = OpiaDestination.Lab(branch)
    }

    val toggleTheme: () -> Unit = {
        val next = !isDark
        isDark = next
        prefs.isDarkTheme = next
    }

    OpiaTheme(isDark = isDark) {
        AnimatedContent(
            targetState = destination,
            transitionSpec = {
                (fadeIn(tween(240)) + slideInHorizontally(tween(260)) { it / 16 })
                    .togetherWith(fadeOut(tween(180)) + slideOutHorizontally(tween(200)) { -it / 18 })
            },
            label = "opiaNavigation"
        ) { target ->
            when (target) {
                OpiaDestination.Splash -> {
                    OpiaSplashScreen(
                        isDark = isDark,
                        haptics = haptics,
                        onFinished = {
                            destination = if (prefs.onboardingCompleted) {
                                OpiaDestination.Home
                            } else {
                                OpiaDestination.Onboarding
                            }
                        }
                    )
                }

                OpiaDestination.Onboarding -> {
                    OnboardingGuideScreen(
                        isDark = isDark,
                        haptics = haptics,
                        onFinish = {
                            prefs.onboardingCompleted = true
                            destination = OpiaDestination.Home
                        }
                    )
                }

                OpiaDestination.Home -> {
                    OpiaHomeScreen(
                        isDark = isDark,
                        lastBranch = lastBranch,
                        haptics = haptics,
                        onSelectBranch = openBranch,
                        onToggleTheme = toggleTheme,
                        onOpenGuide = { destination = OpiaDestination.Onboarding },
                        onOpenSettings = { showSettings = true }
                    )
                }

                is OpiaDestination.Lab -> {
                    LabWebContainer(
                        branch = target.branch,
                        isDark = isDark,
                        perfMode = perfMode,
                        haptics = haptics,
                        onSwitchBranch = openBranch,
                        onToggleTheme = toggleTheme,
                        onSyncThemeFromWeb = { webDark ->
                            if (isDark != webDark) {
                                isDark = webDark
                                prefs.isDarkTheme = webDark
                            }
                        },
                        onOpenSettings = { showSettings = true },
                        onNavigateHome = { destination = OpiaDestination.Home }
                    )
                }
            }
        }

        if (showSettings) {
            OpiaSettingsSheet(
                isDark = isDark,
                hapticsEnabled = hapticsEnabled,
                perfMode = perfMode,
                haptics = haptics,
                onToggleTheme = toggleTheme,
                onToggleHaptics = { enabled ->
                    hapticsEnabled = enabled
                    prefs.hapticsEnabled = enabled
                    haptics.enabled = enabled
                    if (enabled) haptics.success()
                },
                onSelectPerf = { mode: PerfMode ->
                    perfMode = mode
                    prefs.perfMode = mode
                },
                onOpenGuide = {
                    showSettings = false
                    destination = OpiaDestination.Onboarding
                },
                onDismiss = { showSettings = false }
            )
        }
    }
}
