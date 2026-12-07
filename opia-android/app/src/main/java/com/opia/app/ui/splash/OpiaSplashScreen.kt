package com.opia.app.ui.splash

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.opia.app.R
import com.opia.app.haptics.OpiaHaptics
import com.opia.app.model.LabBranch
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun OpiaSplashScreen(
    isDark: Boolean,
    haptics: OpiaHaptics,
    onFinished: () -> Unit
) {
    val ringProgress = remember { Animatable(0.15f) }
    val coreScale = remember { Animatable(0f) }
    val labelAlpha = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        haptics.tap()
        launch {
            ringProgress.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioMediumBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            )
        }
        launch {
            delay(180)
            coreScale.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessMedium
                )
            )
            haptics.select()
        }
        launch {
            delay(280)
            labelAlpha.animateTo(
                targetValue = 1f,
                animationSpec = tween(durationMillis = 360, easing = FastOutSlowInEasing)
            )
        }
        delay(1250)
        onFinished()
    }

    val ringColor = MaterialTheme.colorScheme.onBackground
    val branches = LabBranch.entries

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Canvas(modifier = Modifier.size(164.dp)) {
                val p = ringProgress.value
                val cx = size.width / 2f
                val cy = size.height / 2f
                val maxR = size.minDimension * 0.44f

                val strokeW = maxR * 0.11f
                drawCircle(
                    color = ringColor,
                    radius = maxR * p,
                    center = Offset(cx, cy),
                    style = Stroke(width = strokeW)
                )
                drawCircle(
                    color = ringColor.copy(alpha = 0.88f),
                    radius = maxR * 0.72f * p,
                    center = Offset(cx, cy),
                    style = Stroke(width = strokeW)
                )
                drawCircle(
                    color = ringColor.copy(alpha = 0.76f),
                    radius = maxR * 0.45f * p,
                    center = Offset(cx, cy),
                    style = Stroke(width = strokeW)
                )

                val c = coreScale.value
                if (c > 0.02f) {
                    val squareSize = maxR * 0.14f * c
                    val offsetDist = maxR * 0.12f * c
                    val offsets = listOf(
                        Offset(-offsetDist - squareSize * 0.5f, -offsetDist - squareSize * 0.5f),
                        Offset(offsetDist - squareSize * 0.5f, -offsetDist - squareSize * 0.5f),
                        Offset(-offsetDist - squareSize * 0.5f, offsetDist - squareSize * 0.5f),
                        Offset(offsetDist - squareSize * 0.5f, offsetDist - squareSize * 0.5f)
                    )
                    branches.forEachIndexed { idx, branch ->
                        val topLeft = Offset(cx + offsets[idx].x, cy + offsets[idx].y)
                        drawRect(
                            color = branch.accentColor(isDark),
                            topLeft = topLeft,
                            size = Size(squareSize, squareSize)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(22.dp))

            Image(
                painter = painterResource(
                    id = if (isDark) R.drawable.logo_opia_dark else R.drawable.logo_opia_light
                ),
                contentDescription = "Opia",
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .height(42.dp)
                    .width(160.dp)
                    .alpha(labelAlpha.value)
            )

            Spacer(modifier = Modifier.height(10.dp))

            Box(
                modifier = Modifier
                    .alpha(labelAlpha.value)
                    .clip(RoundedCornerShape(4.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Text(
                    text = "Dört Dal, Çevrimdışı Laboratuvar",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }
        }
    }
}
