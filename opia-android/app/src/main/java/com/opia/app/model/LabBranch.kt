package com.opia.app.model

import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color
import com.opia.app.R

enum class LabBranch(
    val id: String,
    val title: String,
    val shortTitle: String,
    val discipline: String,
    val summary: String,
    val accentLight: Color,
    val accentDark: Color,
    val softBgLight: Color,
    val softBgDark: Color,
    val softFgLight: Color,
    val softFgDark: Color,
    @DrawableRes val logoLightRes: Int,
    @DrawableRes val logoDarkRes: Int,
    val highlights: List<String>
) {
    FIZYOPIA(
        id = "fizyopia",
        title = "FizyOpia",
        shortTitle = "Fizik",
        discipline = "Fizik ve STEM Laboratuvarı",
        summary = "Seri ve paralel elektrik devreleri, mekanik hareket, atışlar, optik kırılma ve vektör analizleri.",
        accentLight = Color(0xFF0284C7),
        accentDark = Color(0xFF38BDF8),
        softBgLight = Color(0xFFE0F2FE),
        softBgDark = Color(0xFF0C273B),
        softFgLight = Color(0xFF0369A1),
        softFgDark = Color(0xFFBAE6FD),
        logoLightRes = R.drawable.logo_fizyopia_light,
        logoDarkRes = R.drawable.logo_fizyopia_dark,
        highlights = listOf("Elektrik Devreleri", "Dinamik Vektörler", "Osiloskop Ölçümü")
    ),
    KIMYOPIA(
        id = "kimyopia",
        title = "KimyOpia",
        shortTitle = "Kimya",
        discipline = "Sanal Kimya Laboratuvarı",
        summary = "İyon havuzu dengesi, asit baz titrasyonu, çökelme tepkimeleri ve termodinamik ısıtma deneyleri.",
        accentLight = Color(0xFF65A30D),
        accentDark = Color(0xFF84CC16),
        softBgLight = Color(0xFFECFCCB),
        softBgDark = Color(0xFF1F2F12),
        softFgLight = Color(0xFF3F6212),
        softFgDark = Color(0xFFBEF264),
        logoLightRes = R.drawable.logo_kimyopia_light,
        logoDarkRes = R.drawable.logo_kimyopia_dark,
        highlights = listOf("Titrasyon ve pH", "İyonik Çökelme", "Faz Değişimi")
    ),
    BIYOPIA(
        id = "biyopia",
        title = "BiyOpia",
        shortTitle = "Biyoloji",
        discipline = "İnteraktif Biyoloji Laboratuvarı",
        summary = "Mikroskop slaytları, hücre organelleri, ozmoz reaktif testleri, fotosentez ve kalıtım modelleri.",
        accentLight = Color(0xFF15803D),
        accentDark = Color(0xFF22C55E),
        softBgLight = Color(0xFFDCFCE7),
        softBgDark = Color(0xFF102A1B),
        softFgLight = Color(0xFF166534),
        softFgDark = Color(0xFFBBF7D0),
        logoLightRes = R.drawable.logo_biyopia_light,
        logoDarkRes = R.drawable.logo_biyopia_dark,
        highlights = listOf("Mikroskop İnceleme", "Fotosentez Hızı", "Enzim Kinetiği")
    ),
    GEOPIA(
        id = "geopia",
        title = "GeOpia",
        shortTitle = "Geometri",
        discipline = "Geometri ve Grafik Atölyesi",
        summary = "2B Öklid üçgen ve dörtgen inşası, 3B katı cisim menteşeli açınımları ve bloklu fonksiyon grafikleri.",
        accentLight = Color(0xFFDC2626),
        accentDark = Color(0xFFEF4444),
        softBgLight = Color(0xFFFEE2E2),
        softBgDark = Color(0xFF351517),
        softFgLight = Color(0xFFB91C1C),
        softFgDark = Color(0xFFFECACA),
        logoLightRes = R.drawable.logo_geopia_light,
        logoDarkRes = R.drawable.logo_geopia_dark,
        highlights = listOf("3B Cisim Açınımı", "2B Öklid İnşası", "Kutu Bloklu Grafik")
    );

    fun accentColor(isDark: Boolean): Color = if (isDark) accentDark else accentLight
    fun softBgColor(isDark: Boolean): Color = if (isDark) softBgDark else softBgLight
    fun softFgColor(isDark: Boolean): Color = if (isDark) softFgDark else softFgLight
    fun logoRes(isDark: Boolean): Int = if (isDark) logoDarkRes else logoLightRes

    val assetUrl: String
        get() = "https://appassets.androidplatform.net/assets/labs/$id/index.html"

    companion object {
        fun fromId(id: String?): LabBranch? = entries.firstOrNull { it.id == id }
    }
}
