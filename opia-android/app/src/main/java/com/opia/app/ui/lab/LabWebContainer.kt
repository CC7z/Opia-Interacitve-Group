package com.opia.app.ui.lab

import android.annotation.SuppressLint
import android.net.Uri
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.webkit.WebViewAssetLoader
import com.opia.app.data.PerfMode
import com.opia.app.haptics.OpiaHaptics
import com.opia.app.model.LabBranch
import org.json.JSONObject

private class OpiaJsBridge(
    private val haptics: OpiaHaptics,
    private val onThemeFromWeb: (Boolean) -> Unit,
    private val onOpenHomeFromWeb: () -> Unit
) {
    @JavascriptInterface
    fun postMessage(rawJson: String) {
        try {
            val obj = JSONObject(rawJson)
            when (obj.optString("type")) {
                "haptic" -> haptics.dispatchFromWeb(obj.optString("kind", "tap"))
                "themeChanged" -> {
                    val dark = obj.optString("theme") == "dark"
                    onThemeFromWeb(dark)
                }
                "openHome" -> onOpenHomeFromWeb()
            }
        } catch (_: Exception) {
            // Ignore malformed JS payload
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun LabWebContainer(
    branch: LabBranch,
    isDark: Boolean,
    perfMode: PerfMode,
    haptics: OpiaHaptics,
    onSwitchBranch: (LabBranch) -> Unit,
    onToggleTheme: () -> Unit,
    onSyncThemeFromWeb: (Boolean) -> Unit,
    onOpenSettings: () -> Unit,
    onNavigateHome: () -> Unit
) {
    val context = LocalContext.current
    var isPageLoading by remember(branch) { mutableStateOf(true) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    val assetLoader = remember(context) {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
    }

    val bridgeScript = remember(context) {
        runCatching {
            context.assets.open("labs/opia-native-bridge.js").bufferedReader().use { it.readText() }
        }.getOrDefault("")
    }

    BackHandler {
        haptics.tap()
        onNavigateHome()
    }

    // Apply theme updates cleanly when user switches theme in native sheet or bar
    LaunchedEffect(isDark, webViewRef, isPageLoading) {
        val wv = webViewRef ?: return@LaunchedEffect
        val themeStr = if (isDark) "dark" else "light"
        wv.evaluateJavascript(
            "if(window.__opiaApplyNativeTheme){window.__opiaApplyNativeTheme('$themeStr');}",
            null
        )
    }

    LaunchedEffect(perfMode, webViewRef, isPageLoading) {
        val wv = webViewRef ?: return@LaunchedEffect
        wv.evaluateJavascript(
            "if(window.KimyOpiaPerf && window.KimyOpiaPerf.setMode){window.KimyOpiaPerf.setMode('${perfMode.code}');}",
            null
        )
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.apply {
                stopLoading()
                removeJavascriptInterface("OpiaAndroidBridge")
                destroy()
            }
            webViewRef = null
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        // Kompakt Yerel Kontrol ve Dal Geçiş Çubuğu (Sıfır çerçeve, 4dp köşe)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.surface)
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .clickable {
                        haptics.tap()
                        onNavigateHome()
                    }
                    .padding(horizontal = 10.dp, vertical = 7.dp)
            ) {
                Text(
                    text = "Ana Sayfa",
                    color = MaterialTheme.colorScheme.onSurface,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Row(
                modifier = Modifier
                    .weight(1f)
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                LabBranch.entries.forEach { item ->
                    val selected = item == branch
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .background(
                                if (selected) item.accentColor(isDark)
                                else MaterialTheme.colorScheme.surfaceVariant
                            )
                            .clickable {
                                if (!selected) {
                                    haptics.select()
                                    onSwitchBranch(item)
                                }
                            }
                            .padding(horizontal = 10.dp, vertical = 7.dp)
                    ) {
                        Text(
                            text = item.title,
                            color = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                }
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .clickable {
                        haptics.tap()
                        onToggleTheme()
                    }
                    .padding(horizontal = 9.dp, vertical = 7.dp)
            ) {
                Text(
                    text = if (isDark) "Aydınlık" else "Karanlık",
                    color = MaterialTheme.colorScheme.onSurface,
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(branch.softBgColor(isDark))
                    .clickable {
                        haptics.tap()
                        onOpenSettings()
                    }
                    .padding(horizontal = 9.dp, vertical = 7.dp)
            ) {
                Text(
                    text = "Ayar",
                    color = branch.softFgColor(isDark),
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }

        // Çevrimdışı Laboratuvar Tuval Alanı
        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { ctx ->
                    WebView(ctx).apply {
                        layoutParams = ViewGroup.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT
                        )
                        settings.apply {
                            javaScriptEnabled = true
                            domStorageEnabled = true
                            allowFileAccess = false
                            allowContentAccess = false
                            useWideViewPort = true
                            loadWithOverviewMode = true
                            setSupportZoom(true)
                            builtInZoomControls = true
                            displayZoomControls = false
                            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                        }
                        webChromeClient = WebChromeClient()
                        addJavascriptInterface(
                            OpiaJsBridge(
                                haptics = haptics,
                                onThemeFromWeb = { webDark ->
                                    post { onSyncThemeFromWeb(webDark) }
                                },
                                onOpenHomeFromWeb = {
                                    post { onNavigateHome() }
                                }
                            ),
                            "OpiaAndroidBridge"
                        )
                        webViewClient = object : WebViewClient() {
                            override fun shouldInterceptRequest(
                                view: WebView?,
                                request: WebResourceRequest
                            ): WebResourceResponse? {
                                val cleanUri = Uri.parse(
                                    request.url.toString().substringBefore("?")
                                )
                                return assetLoader.shouldInterceptRequest(cleanUri)
                            }

                            override fun onPageFinished(view: WebView?, url: String?) {
                                val themeStr = if (isDark) "dark" else "light"
                                val syncPre = "try{localStorage.setItem('opia-theme','$themeStr');}catch(e){}"
                                view?.evaluateJavascript(syncPre, null)
                                if (bridgeScript.isNotEmpty()) {
                                    view?.evaluateJavascript(bridgeScript, null)
                                }
                                view?.evaluateJavascript(
                                    "if(window.__opiaApplyNativeTheme){window.__opiaApplyNativeTheme('$themeStr');}",
                                    null
                                )
                                isPageLoading = false
                                haptics.tap()
                            }
                        }
                        webViewRef = this
                        loadUrl(branch.assetUrl)
                    }
                },
                update = { view ->
                    if (view.url != branch.assetUrl) {
                        isPageLoading = true
                        view.loadUrl(branch.assetUrl)
                    }
                }
            )

            androidx.compose.animation.AnimatedVisibility(
                visible = isPageLoading,
                enter = fadeIn(),
                exit = fadeOut(),
                modifier = Modifier.fillMaxSize()
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(MaterialTheme.colorScheme.background),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(4.dp))
                                .background(branch.softBgColor(isDark))
                                .padding(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Text(
                                text = "${branch.title} Yükleniyor",
                                color = branch.softFgColor(isDark),
                                fontSize = 15.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                        Text(
                            text = branch.discipline,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }
    }
}
