package com.opia.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

object OpiaPalette {
    val LightBgApp = Color(0xFFF5F5F2)
    val LightSurface = Color(0xFFFFFFFF)
    val LightSubtle = Color(0xFFEAEAE4)
    val LightTextPrimary = Color(0xFF181A18)
    val LightTextSecondary = Color(0xFF434743)
    val LightTextMuted = Color(0xFF686D68)

    val DarkBgApp = Color(0xFF101110)
    val DarkSurface = Color(0xFF191B19)
    val DarkSubtle = Color(0xFF232623)
    val DarkTextPrimary = Color(0xFFF4F4F1)
    val DarkTextSecondary = Color(0xFFC8CCC7)
    val DarkTextMuted = Color(0xFF8C918C)
}

private val OpiaLightColors = lightColorScheme(
    primary = OpiaPalette.LightTextPrimary,
    onPrimary = Color.White,
    background = OpiaPalette.LightBgApp,
    onBackground = OpiaPalette.LightTextPrimary,
    surface = OpiaPalette.LightSurface,
    onSurface = OpiaPalette.LightTextPrimary,
    surfaceVariant = OpiaPalette.LightSubtle,
    onSurfaceVariant = OpiaPalette.LightTextSecondary,
)

private val OpiaDarkColors = darkColorScheme(
    primary = OpiaPalette.DarkTextPrimary,
    onPrimary = OpiaPalette.DarkBgApp,
    background = OpiaPalette.DarkBgApp,
    onBackground = OpiaPalette.DarkTextPrimary,
    surface = OpiaPalette.DarkSurface,
    onSurface = OpiaPalette.DarkTextPrimary,
    surfaceVariant = OpiaPalette.DarkSubtle,
    onSurfaceVariant = OpiaPalette.DarkTextSecondary,
)

private val OpiaShapes = Shapes(
    extraSmall = RoundedCornerShape(2.dp),
    small = RoundedCornerShape(4.dp),
    medium = RoundedCornerShape(4.dp),
    large = RoundedCornerShape(4.dp),
    extraLarge = RoundedCornerShape(4.dp)
)

private val OpiaTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 26.sp,
        lineHeight = 32.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 21.sp,
        lineHeight = 27.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)

@Composable
fun OpiaTheme(
    isDark: Boolean,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (isDark) OpiaDarkColors else OpiaLightColors,
        shapes = OpiaShapes,
        typography = OpiaTypography,
        content = content
    )
}
