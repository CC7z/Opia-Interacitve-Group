package com.opia.app.ui.onboarding

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.opia.app.R
import com.opia.app.haptics.OpiaHaptics
import com.opia.app.model.LabBranch
import kotlin.math.cos
import kotlin.math.sin
import kotlinx.coroutines.launch

private data class GuidePage(
    val stepTitle: String,
    val headline: String,
    val description: String,
    val tips: List<String>,
    val branch: LabBranch?
)

private val GUIDE_PAGES = listOf(
    GuidePage(
        stepTitle = "Genel Bakış",
        headline = "Opia Mobil Ekosistemine Hoş Geldiniz",
        description = "FizyOpia, KimyOpia, BiyOpia ve GeOpia tek çevrimdışı uygulamada buluşur. İnternet olmadan tüm deneylere dokunmatik ve titreşim desteğiyle erişebilirsiniz.",
        tips = listOf(
            "Üst geçiş çubuğundan dallar arasında anında geçiş yapın",
            "Aydınlık ve karanlık tema tüm laboratuvarlara eşzamanlı uygulanır",
            "Otomatik performans yöneticisi cihazınıza göre kare hızını korur"
        ),
        branch = null
    ),
    GuidePage(
        stepTitle = "FizyOpia",
        headline = "Fizik Devreleri ve Vektör Analizi",
        description = "Gerçek zamanlı devre elemanları, osiloskop probları, atış mekaniği ve optik kırılma düzeneklerini parmak hareketlerinizle kurun.",
        tips = listOf(
            "İki parmakla tuvale yakınlaşın ve elemanları sürükleyin",
            "Kaydırıcı hareketlerinde hassas titreşim geri bildirimini hissedin",
            "Aşırı yük veya kısa devrede anlık uyarı alın"
        ),
        branch = LabBranch.FIZYOPIA
    ),
    GuidePage(
        stepTitle = "KimyOpia",
        headline = "Canlı İyon Havuzu ve Titrasyon",
        description = "Cam kapları mıknatısla kenetleyin, asit ve baz ekleyin, ispirto ocağı ile ısıtın ve tepkime kaydını canlı izleyin.",
        tips = listOf(
            "Yeni kimyasal tepkimelerde ritmik titreşim uyarısı çalışır",
            "Envanter çekmecesi alt kısımdan tek dokunuşla açılır",
            "Boşta işlemci kullanmayan verimli fizik döngüsü"
        ),
        branch = LabBranch.KIMYOPIA
    ),
    GuidePage(
        stepTitle = "BiyOpia",
        headline = "Mikroskop, Hücre ve Bioenerji",
        description = "Saf su ve tuzlu su reaktifleriyle hücre davranışlarını, fotosentez hızını ve enzim kinetiğini doğrudan gözlemleyin.",
        tips = listOf(
            "Araç kuşağı ekran altından yatay kaydırılabilir",
            "Dinamik tuval ölçekleme ile yüksek kare hızı korunur",
            "Deney istasyonları arasında tek dokunuşla geçiş yapın"
        ),
        branch = LabBranch.BIYOPIA
    ),
    GuidePage(
        stepTitle = "GeOpia",
        headline = "2B Öklid, 3B Açınım ve Grafikler",
        description = "Katı cisimleri 3 boyutta döndürüp 2 boyutlu açınımlarını açın, üçgen ve çokgenler inşa edin veya kutu bloklu grafikler çizin.",
        tips = listOf(
            "Açınım kaydırıcısı 0 dereceden 90 dereceye pürüzsüz açılır",
            "3B sahneyi tek parmakla döndürün, iki parmakla yakınlaştırın",
            "Kalem seti ile soru fotoğrafı üzerine doğrudan çizim yapın"
        ),
        branch = LabBranch.GEOPIA
    )
)

@Composable
fun OnboardingGuideScreen(
    isDark: Boolean,
    haptics: OpiaHaptics,
    onFinish: () -> Unit
) {
    val pagerState = rememberPagerState(pageCount = { GUIDE_PAGES.size })
    val scope = rememberCoroutineScope()
    val currentPage = pagerState.currentPage
    val activeBranch = GUIDE_PAGES[currentPage].branch

    val accentColor by animateColorAsState(
        targetValue = activeBranch?.accentColor(isDark) ?: MaterialTheme.colorScheme.primary,
        animationSpec = tween(220),
        label = "guideAccent"
    )

    LaunchedEffect(currentPage) {
        if (currentPage > 0) {
            haptics.tick()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp)
    ) {
        // Üst Satır: Opia logosu ve Atla
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Image(
                painter = painterResource(
                    id = if (isDark) R.drawable.logo_opia_dark else R.drawable.logo_opia_light
                ),
                contentDescription = "Opia",
                contentScale = ContentScale.Fit,
                modifier = Modifier.height(28.dp)
            )

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .clickable {
                        haptics.tap()
                        onFinish()
                    }
                    .padding(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Text(
                    text = "Atla",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // İlerleme çubukları (4dp keskin köşe)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            GUIDE_PAGES.forEachIndexed { idx, page ->
                val weight by animateFloatAsState(
                    targetValue = if (idx == currentPage) 2.2f else 1f,
                    animationSpec = tween(220),
                    label = "barWeight"
                )
                val barColor = if (idx <= currentPage) {
                    page.branch?.accentColor(isDark) ?: accentColor
                } else {
                    MaterialTheme.colorScheme.surfaceVariant
                }
                Box(
                    modifier = Modifier
                        .weight(weight)
                        .height(5.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(barColor)
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        HorizontalPager(
            state = pagerState,
            modifier = Modifier.weight(1f)
        ) { index ->
            val page = GUIDE_PAGES[index]
            GuidePageCard(
                page = page,
                isDark = isDark,
                accentColor = page.branch?.accentColor(isDark) ?: accentColor
            )
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Alt Navigasyon
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (currentPage > 0) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(4.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant)
                        .clickable {
                            haptics.tap()
                            scope.launch {
                                pagerState.animateScrollToPage(currentPage - 1)
                            }
                        }
                        .padding(horizontal = 18.dp, vertical = 12.dp)
                ) {
                    Text(
                        text = "Geri",
                        color = MaterialTheme.colorScheme.onSurface,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            } else {
                Spacer(modifier = Modifier.width(1.dp))
            }

            val isLast = currentPage == GUIDE_PAGES.lastIndex
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(accentColor)
                    .clickable {
                        if (isLast) {
                            haptics.success()
                            onFinish()
                        } else {
                            haptics.select()
                            scope.launch {
                                pagerState.animateScrollToPage(currentPage + 1)
                            }
                        }
                    }
                    .padding(horizontal = 24.dp, vertical = 12.dp)
            ) {
                Text(
                    text = if (isLast) "Laboratuvarlara Başla" else "Devam Et",
                    color = Color.White,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }
    }
}

@Composable
private fun GuidePageCard(
    page: GuidePage,
    isDark: Boolean,
    accentColor: Color
) {
    val infinite = rememberInfiniteTransition(label = "guideIllustration")
    val phase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "phase"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .clip(RoundedCornerShape(4.dp))
            .background(MaterialTheme.colorScheme.surface)
            .padding(20.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Üst: Dal etiketi + Şeffaf Logo
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(4.dp))
                    .background(
                        page.branch?.softBgColor(isDark) ?: MaterialTheme.colorScheme.surfaceVariant
                    )
                    .padding(horizontal = 10.dp, vertical = 5.dp)
            ) {
                Text(
                    text = page.stepTitle,
                    color = page.branch?.softFgColor(isDark) ?: MaterialTheme.colorScheme.onSurface,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }

            if (page.branch != null) {
                Image(
                    painter = painterResource(id = page.branch.logoRes(isDark)),
                    contentDescription = page.branch.title,
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.height(28.dp)
                )
            }
        }

        // Orta: Özel Vektörel Canvas İllüstrasyonu
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(140.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(MaterialTheme.colorScheme.background),
            contentAlignment = Alignment.Center
        ) {
            val baseStroke = MaterialTheme.colorScheme.onSurface
            Canvas(modifier = Modifier.fillMaxSize()) {
                val cx = size.width / 2f
                val cy = size.height / 2f
                when (page.branch) {
                    null -> {
                        val rBase = size.minDimension * 0.34f
                        drawCircle(
                            color = baseStroke.copy(alpha = 0.2f),
                            radius = rBase,
                            center = Offset(cx, cy),
                            style = Stroke(width = 6f)
                        )
                        LabBranch.entries.forEachIndexed { idx, branch ->
                            val angle = idx * (Math.PI / 2.0) + phase * 0.65
                            val dist = rBase * 0.68f
                            val px = cx + (cos(angle) * dist).toFloat()
                            val py = cy + (sin(angle) * dist).toFloat()
                            drawRect(
                                color = branch.accentColor(isDark),
                                topLeft = Offset(px - 12f, py - 12f),
                                size = Size(24f, 24f)
                            )
                        }
                    }
                    LabBranch.FIZYOPIA -> {
                        val amp = size.height * 0.24f * (0.65f + phase * 0.45f)
                        val wave = Path().apply {
                            val steps = 40
                            for (i in 0..steps) {
                                val t = i / steps.toFloat()
                                val x = size.width * (0.12f + 0.76f * t)
                                val y = cy + sin((t * 3.0 * Math.PI + phase * 2.5)).toFloat() * amp
                                if (i == 0) moveTo(x, y) else lineTo(x, y)
                            }
                        }
                        drawPath(wave, color = accentColor, style = Stroke(width = 7f))
                        drawLine(
                            color = baseStroke.copy(alpha = 0.25f),
                            start = Offset(size.width * 0.1f, cy),
                            end = Offset(size.width * 0.9f, cy),
                            strokeWidth = 3f
                        )
                    }
                    LabBranch.KIMYOPIA -> {
                        val bw = 88f
                        val bh = 104f
                        val left = cx - bw / 2f
                        val top = cy - bh / 2f
                        val level = 0.35f + phase * 0.38f
                        val liqH = bh * level
                        drawRect(
                            color = accentColor.copy(alpha = 0.75f),
                            topLeft = Offset(left + 6f, top + bh - liqH),
                            size = Size(bw - 12f, liqH)
                        )
                        drawRect(
                            color = baseStroke,
                            topLeft = Offset(left, top),
                            size = Size(bw, bh),
                            style = Stroke(width = 5f)
                        )
                    }
                    LabBranch.BIYOPIA -> {
                        val rx = 90f
                        val ry = 46f
                        drawOval(
                            color = accentColor.copy(alpha = 0.22f),
                            topLeft = Offset(cx - rx, cy - ry),
                            size = Size(rx * 2, ry * 2)
                        )
                        drawOval(
                            color = accentColor,
                            topLeft = Offset(cx - rx, cy - ry),
                            size = Size(rx * 2, ry * 2),
                            style = Stroke(width = 5f)
                        )
                        drawCircle(
                            color = accentColor,
                            radius = 16f + phase * 8f,
                            center = Offset(cx - 18f, cy)
                        )
                    }
                    LabBranch.GEOPIA -> {
                        val s = 68f
                        val shift = (phase - 0.5f) * 26f
                        drawRect(
                            color = accentColor.copy(alpha = 0.2f),
                            topLeft = Offset(cx - s / 2f - shift, cy - s / 2f),
                            size = Size(s, s)
                        )
                        drawRect(
                            color = accentColor,
                            topLeft = Offset(cx - s / 2f - shift, cy - s / 2f),
                            size = Size(s, s),
                            style = Stroke(width = 5f)
                        )
                        drawRect(
                            color = baseStroke.copy(alpha = 0.5f),
                            topLeft = Offset(cx - s / 2f + shift, cy - s / 2f),
                            size = Size(s, s),
                            style = Stroke(width = 4f)
                        )
                    }
                }
            }
        }

        // Alt: Başlık, açıklama ve maddeler
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                text = page.headline,
                color = MaterialTheme.colorScheme.onSurface,
                fontSize = 21.sp,
                fontWeight = FontWeight.ExtraBold,
                lineHeight = 26.sp
            )
            Text(
                text = page.description,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                fontSize = 14.sp,
                lineHeight = 20.sp
            )

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                page.tips.forEach { tip ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .width(6.dp)
                                .height(6.dp)
                                .clip(RoundedCornerShape(2.dp))
                                .background(accentColor)
                        )
                        Text(
                            text = tip,
                            color = MaterialTheme.colorScheme.onSurface,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }
    }
}
