/* ========================================
   KimyOpia - Araç Gereç SVG Tanımları
   2D ama 3B görünümlü cam/metal etkili
   ======================================== */

// Sayfa yüklendiğinde paylaşılan gradient tanımlarını enjekte et
(function injectSharedDefs() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.style.pointerEvents = 'none';
    svg.innerHTML = `
    <defs>
        <!-- Cam gradientleri -->
        <linearGradient id="kop-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(170,220,205,0.5)"/>
            <stop offset="30%" stop-color="rgba(205,240,228,0.2)"/>
            <stop offset="70%" stop-color="rgba(205,240,228,0.15)"/>
            <stop offset="100%" stop-color="rgba(170,220,205,0.45)"/>
        </linearGradient>
        <linearGradient id="kop-glass-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(205,240,228,0.15)"/>
            <stop offset="100%" stop-color="rgba(170,220,205,0.4)"/>
        </linearGradient>
        <radialGradient id="kop-glass-r" cx="0.5" cy="0.5" r="0.5" fx="0.35" fy="0.35" gradientUnits="objectBoundingBox">
            <stop offset="0%" stop-color="rgba(220,245,235,0.15)"/>
            <stop offset="100%" stop-color="rgba(170,220,205,0.45)"/>
        </radialGradient>
        <!-- Metal gradientleri -->
        <linearGradient id="kop-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9aa2aa"/>
            <stop offset="25%" stop-color="#c5cad0"/>
            <stop offset="50%" stop-color="#d8dce0"/>
            <stop offset="75%" stop-color="#bcc2c8"/>
            <stop offset="100%" stop-color="#8e969e"/>
        </linearGradient>
        <linearGradient id="kop-metal-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c5cad0"/>
            <stop offset="100%" stop-color="#8e969e"/>
        </linearGradient>
        <!-- Kauçuk/lastik -->
        <linearGradient id="kop-rubber" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#555"/>
            <stop offset="40%" stop-color="#6a6a6a"/>
            <stop offset="100%" stop-color="#484848"/>
        </linearGradient>
        <!-- Seramik/porselen -->
        <linearGradient id="kop-ceramic" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#e0d8d0"/>
            <stop offset="35%" stop-color="#f2ede6"/>
            <stop offset="100%" stop-color="#d5cdc4"/>
        </linearGradient>
        <linearGradient id="kop-ceramic-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2ede6"/>
            <stop offset="100%" stop-color="#d5cdc4"/>
        </linearGradient>
        <!-- Alev -->
        <radialGradient id="kop-flame" cx="0.5" cy="0.8" r="0.6" fx="0.5" fy="0.6">
            <stop offset="0%" stop-color="#ffe066"/>
            <stop offset="40%" stop-color="#ffaa33"/>
            <stop offset="100%" stop-color="#ff6b35" stop-opacity="0.7"/>
        </radialGradient>
        <!-- Ahşap -->
        <linearGradient id="kop-wood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9e7c5a"/>
            <stop offset="30%" stop-color="#b8976e"/>
            <stop offset="70%" stop-color="#a68660"/>
            <stop offset="100%" stop-color="#8a6e4e"/>
        </linearGradient>
        <!-- Plastik -->
        <linearGradient id="kop-plastic" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(200,230,245,0.7)"/>
            <stop offset="40%" stop-color="rgba(220,240,250,0.5)"/>
            <stop offset="100%" stop-color="rgba(190,220,238,0.65)"/>
        </linearGradient>
        <!-- Cıva/kırmızı sıvı -->
        <linearGradient id="kop-mercury" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e04040"/>
            <stop offset="100%" stop-color="#c02020"/>
        </linearGradient>
        <!-- pH renkleri -->
        <linearGradient id="kop-ph" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e03030"/>
            <stop offset="25%" stop-color="#e0a020"/>
            <stop offset="50%" stop-color="#40b040"/>
            <stop offset="75%" stop-color="#2080c0"/>
            <stop offset="100%" stop-color="#6030a0"/>
        </linearGradient>
    </defs>`;
    document.body.prepend(svg);
})();

// ==========================================
// Kısaltmalar
// ==========================================
const _gs = 'rgba(78,204,163,0.35)';   // cam çizgi
const _gs2 = 'rgba(78,204,163,0.2)';   // açık cam çizgi
const _hl = 'rgba(255,255,255,0.4)';   // yansıma
const _sh = 'rgba(0,0,0,0.06)';        // gölge
const _ms = 'rgba(120,130,140,0.5)';   // metal çizgi

// ==========================================
// Tüm Araç Gereçlerin SVG İçerikleri
// viewBox: 0 0 100 100
// ==========================================
const TOOL_SVGS = {

// ---- BEHERGLAS ----
'beherglas': `
<ellipse cx="50" cy="95" rx="25" ry="3" fill="${_sh}"/>
<path d="M27 12 L24 88 Q24 94 30 94 L70 94 Q76 94 76 88 L73 12" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M27 12 L21 6" fill="none" stroke="${_gs}" stroke-width="1.2" stroke-linecap="round"/>
<line x1="27" y1="12" x2="73" y2="12" stroke="${_gs}" stroke-width="0.8"/>
<path d="M32 18 L30 87" stroke="${_hl}" stroke-width="2" stroke-linecap="round"/>
<line x1="38" y1="32" x2="52" y2="32" stroke="${_gs2}" stroke-width="0.5"/>
<line x1="38" y1="48" x2="48" y2="48" stroke="${_gs2}" stroke-width="0.5"/>
<line x1="38" y1="64" x2="52" y2="64" stroke="${_gs2}" stroke-width="0.5"/>
<line x1="38" y1="80" x2="48" y2="80" stroke="${_gs2}" stroke-width="0.5"/>
`,

// ---- ERLENMAYER ----
'erlenmayer': `
<ellipse cx="50" cy="95" rx="28" ry="3" fill="${_sh}"/>
<path d="M44 10 L44 30 L20 90 Q18 94 24 94 L76 94 Q82 94 80 90 L56 30 L56 10" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2" stroke-linejoin="round"/>
<line x1="44" y1="10" x2="56" y2="10" stroke="${_gs}" stroke-width="1"/>
<path d="M46 14 L46 32 L26 88" stroke="${_hl}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
<line x1="32" y1="72" x2="46" y2="72" stroke="${_gs2}" stroke-width="0.5"/>
<line x1="27" y1="82" x2="42" y2="82" stroke="${_gs2}" stroke-width="0.5"/>
`,

// ---- DERECELİ SİLİNDİR (MEZÜR) ----
'dereceli-silindir': `
<ellipse cx="50" cy="96" rx="18" ry="3" fill="${_sh}"/>
<path d="M40 8 L38 85 Q38 90 34 90 L34 94 Q34 96 36 96 L64 96 Q66 96 66 94 L66 90 Q62 90 62 85 L60 8" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2" stroke-linejoin="round"/>
<line x1="40" y1="8" x2="60" y2="8" stroke="${_gs}" stroke-width="0.8"/>
<path d="M42 12 L41 83" stroke="${_hl}" stroke-width="1.5" stroke-linecap="round"/>
<line x1="44" y1="20" x2="55" y2="20" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="30" x2="52" y2="30" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="40" x2="55" y2="40" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="50" x2="52" y2="50" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="60" x2="55" y2="60" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="70" x2="52" y2="70" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="44" y1="80" x2="55" y2="80" stroke="${_gs2}" stroke-width="0.4"/>
<path d="M40 8 L36 3" fill="none" stroke="${_gs}" stroke-width="1" stroke-linecap="round"/>
`,

// ---- BALON JOJE ----
'balon-joje': `
<ellipse cx="50" cy="96" rx="22" ry="3" fill="${_sh}"/>
<ellipse cx="50" cy="72" rx="24" ry="22" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2"/>
<rect x="46" y="8" width="8" height="52" rx="2" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<line x1="44" y1="42" x2="56" y2="42" stroke="${_gs}" stroke-width="0.8"/>
<path d="M44 8 L44 6 Q44 4 46 4 L54 4 Q56 4 56 6 L56 8" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<path d="M33 65 L35 80" stroke="${_hl}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M48 14 L48 40" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
`,

// ---- CAM BALON ----
'cam-balon': `
<ellipse cx="50" cy="94" rx="8" ry="2" fill="${_sh}"/>
<circle cx="50" cy="62" r="28" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2"/>
<rect x="46" y="8" width="8" height="28" rx="2" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<line x1="46" y1="8" x2="54" y2="8" stroke="${_gs}" stroke-width="0.8"/>
<path d="M30 55 L32 72" stroke="${_hl}" stroke-width="2" stroke-linecap="round"/>
<path d="M48 12 L48 30" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
`,

// ---- DENEY TÜPÜ ----
'deney-tupu': `
<ellipse cx="50" cy="95" rx="10" ry="2" fill="${_sh}"/>
<path d="M42 8 L42 78 Q42 92 50 92 Q58 92 58 78 L58 8" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M40 8 L40 6 Q42 4 42 8" fill="none" stroke="${_gs}" stroke-width="1"/>
<path d="M60 8 L60 6 Q58 4 58 8" fill="none" stroke="${_gs}" stroke-width="1"/>
<line x1="40" y1="8" x2="60" y2="8" stroke="${_gs}" stroke-width="1"/>
<path d="M44 12 L44 76 Q44 86 50 86" stroke="${_hl}" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- BÜRET ----
'buret': `
<ellipse cx="50" cy="97" rx="6" ry="2" fill="${_sh}"/>
<rect x="45" y="5" width="10" height="76" rx="2" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<line x1="45" y1="5" x2="55" y2="5" stroke="${_gs}" stroke-width="0.8"/>
<rect x="43" y="81" width="14" height="5" rx="1.5" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<line x1="50" y1="86" x2="50" y2="95" stroke="${_gs}" stroke-width="1.5"/>
<path d="M44 82 L40 85" stroke="${_ms}" stroke-width="1.2" stroke-linecap="round"/>
<path d="M47 10 L47 76" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
<line x1="48" y1="15" x2="53" y2="15" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="25" x2="53" y2="25" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="35" x2="53" y2="35" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="45" x2="53" y2="45" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="55" x2="53" y2="55" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="65" x2="53" y2="65" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="75" x2="53" y2="75" stroke="${_gs2}" stroke-width="0.4"/>
`,

// ---- AYIRMA HUNİSİ ----
'ayirma-hunisi': `
<ellipse cx="50" cy="97" rx="6" ry="2" fill="${_sh}"/>
<ellipse cx="50" cy="45" rx="22" ry="26" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2"/>
<path d="M46 10 L46 20 M54 10 L54 20" stroke="${_gs}" stroke-width="1"/>
<path d="M44 10 L44 7 Q44 4 47 4 L53 4 Q56 4 56 7 L56 10" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<rect x="47" y="70" width="6" height="5" rx="1" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<line x1="50" y1="75" x2="50" y2="95" stroke="${_gs}" stroke-width="1.5"/>
<path d="M44 75 L40 78" stroke="${_ms}" stroke-width="1.2" stroke-linecap="round"/>
<path d="M34 38 L35 52" stroke="${_hl}" stroke-width="1.8" stroke-linecap="round"/>
`,

// ---- SAAT CAMI ----
'saat-cami': `
<ellipse cx="50" cy="62" rx="32" ry="5" fill="${_sh}"/>
<path d="M16 55 Q50 38 84 55 Q50 62 16 55 Z" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2"/>
<path d="M24 53 Q50 42 76 53" fill="none" stroke="${_hl}" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- PİPET ----
'pipet': `
<ellipse cx="50" cy="97" rx="4" ry="1.5" fill="${_sh}"/>
<rect x="47" y="5" width="6" height="88" rx="3" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<path d="M50 93 L50 96" stroke="${_gs}" stroke-width="1"/>
<path d="M47 93 L49 96 L51 96 L53 93" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="0.8"/>
<line x1="47" y1="5" x2="53" y2="5" stroke="${_gs}" stroke-width="0.8"/>
<path d="M48 10 L48 88" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
<line x1="48" y1="20" x2="52" y2="20" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="35" x2="52" y2="35" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="50" x2="52" y2="50" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="65" x2="52" y2="65" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="48" y1="80" x2="52" y2="80" stroke="${_gs2}" stroke-width="0.4"/>
`,

// ---- PUAR (Lastik balon) ----
'puar': `
<ellipse cx="50" cy="90" rx="10" ry="2" fill="${_sh}"/>
<path d="M42 85 Q30 55 38 30 Q42 18 50 18 Q58 18 62 30 Q70 55 58 85 Z" fill="url(#kop-rubber)" stroke="rgba(80,80,80,0.5)" stroke-width="1.2"/>
<path d="M42 85 L46 90 L54 90 L58 85" fill="url(#kop-rubber)" stroke="rgba(80,80,80,0.5)" stroke-width="1"/>
<path d="M44 78 Q36 50 42 32" stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-linecap="round"/>
`,

// ---- CAM HUNİ ----
'cam-huni': `
<ellipse cx="50" cy="97" rx="5" ry="1.5" fill="${_sh}"/>
<path d="M20 12 L46 65 L46 94 M80 12 L54 65 L54 94" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M20 12 Q50 8 80 12" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<path d="M46 65 L54 65" stroke="${_gs}" stroke-width="0.8"/>
<path d="M26 16 L47 62" stroke="${_hl}" stroke-width="1.5" stroke-linecap="round"/>
<path d="M48 68 L48 90" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
`,

// ---- DAMLALIK ----
'damlalik': `
<ellipse cx="50" cy="97" rx="4" ry="1.5" fill="${_sh}"/>
<path d="M44 35 Q34 15 42 8 Q46 4 50 4 Q54 4 58 8 Q66 15 56 35" fill="url(#kop-rubber)" stroke="rgba(80,80,80,0.5)" stroke-width="1"/>
<rect x="46" y="35" width="8" height="52" rx="2" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<path d="M46 87 L49 95 L51 95 L54 87" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="0.8"/>
<path d="M48 40 L48 84" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
<path d="M46 18 Q40 12 46 8" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- SPATÜL ----
'spatul': `
<ellipse cx="50" cy="58" rx="40" ry="2" fill="${_sh}"/>
<rect x="8" y="48" width="40" height="5" rx="1" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M48 48 L48 53 L92 50.5 Z" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<line x1="12" y1="49" x2="45" y2="49" stroke="rgba(255,255,255,0.25)" stroke-width="0.8"/>
<line x1="52" y1="49.5" x2="88" y2="50.2" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
`,

// ---- BAGET ----
'baget': `
<ellipse cx="50" cy="88" rx="38" ry="2" fill="${_sh}"/>
<line x1="10" y1="50" x2="90" y2="50" stroke="${_gs}" stroke-width="4" stroke-linecap="round"/>
<line x1="10" y1="50" x2="90" y2="50" stroke="url(#kop-glass)" stroke-width="3" stroke-linecap="round"/>
<line x1="14" y1="49" x2="86" y2="49" stroke="${_hl}" stroke-width="1" stroke-linecap="round"/>
`,

// ---- İSPİRTO OCAĞI / BUNSEN BEKİ ----
'ispirto-ocagi': `
<ellipse cx="50" cy="94" rx="22" ry="3" fill="${_sh}"/>
<path d="M30 92 L30 55 Q30 50 35 50 L65 50 Q70 50 70 55 L70 92 Q70 95 65 95 L35 95 Q30 95 30 92 Z" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="1"/>
<rect x="46" y="42" width="8" height="10" rx="1" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M46 42 Q50 20 54 42" fill="url(#kop-flame)" opacity="0.9"/>
<path d="M48 42 Q50 28 52 42" fill="#ffe066" opacity="0.7"/>
<path d="M34 56 L34 88" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- KROZE ----
'kroze': `
<ellipse cx="50" cy="90" rx="22" ry="3" fill="${_sh}"/>
<path d="M26 35 Q24 40 26 88 Q28 92 50 92 Q72 92 74 88 L76 40 Q76 35 74 35" fill="url(#kop-ceramic)" stroke="rgba(180,170,160,0.5)" stroke-width="1.2"/>
<ellipse cx="50" cy="35" rx="24" ry="8" fill="url(#kop-ceramic-v)" stroke="rgba(180,170,160,0.5)" stroke-width="1"/>
<path d="M30 40 L31 84" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- KAPSÜL ----
'kapsul': `
<ellipse cx="50" cy="72" rx="32" ry="4" fill="${_sh}"/>
<path d="M16 50 Q16 68 50 68 Q84 68 84 50" fill="url(#kop-ceramic)" stroke="rgba(180,170,160,0.5)" stroke-width="1.2"/>
<ellipse cx="50" cy="50" rx="34" ry="10" fill="url(#kop-ceramic-v)" stroke="rgba(180,170,160,0.5)" stroke-width="1"/>
<path d="M84 50 L92 46" fill="none" stroke="rgba(180,170,160,0.5)" stroke-width="1.2" stroke-linecap="round"/>
<path d="M22 48 Q50 38 78 48" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
`,

// ---- SAC AYAĞI (ÜÇAYAK) ----
'sac-ayagi': `
<ellipse cx="50" cy="95" rx="30" ry="3" fill="${_sh}"/>
<ellipse cx="50" cy="30" rx="24" ry="6" fill="none" stroke="url(#kop-metal)" stroke-width="3"/>
<line x1="28" y1="33" x2="20" y2="93" stroke="url(#kop-metal)" stroke-width="3" stroke-linecap="round"/>
<line x1="72" y1="33" x2="80" y2="93" stroke="url(#kop-metal)" stroke-width="3" stroke-linecap="round"/>
<line x1="50" y1="36" x2="50" y2="93" stroke="url(#kop-metal)" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="50" cy="30" rx="22" ry="5" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
`,

// ---- AMYANT TEL ----
'amyant-tel': `
<ellipse cx="50" cy="68" rx="30" ry="3" fill="${_sh}"/>
<rect x="20" y="35" width="60" height="30" rx="1" fill="none" stroke="url(#kop-metal)" stroke-width="2"/>
<line x1="30" y1="35" x2="30" y2="65" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="40" y1="35" x2="40" y2="65" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="50" y1="35" x2="50" y2="65" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="60" y1="35" x2="60" y2="65" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="70" y1="35" x2="70" y2="65" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="20" y1="42" x2="80" y2="42" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="20" y1="50" x2="80" y2="50" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<line x1="20" y1="58" x2="80" y2="58" stroke="rgba(180,185,190,0.4)" stroke-width="0.5"/>
<rect x="35" y="42" width="30" height="22" rx="1" fill="rgba(210,210,210,0.25)" stroke="none"/>
`,

// ---- BÜRET KISKACI ----
'buret-kiskaci': `
<ellipse cx="50" cy="80" rx="18" ry="2" fill="${_sh}"/>
<rect x="46" y="10" width="8" height="68" rx="2" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M34 30 Q30 30 30 34 L30 48 Q30 52 34 52 L46 52 L46 30 Z" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M66 30 Q70 30 70 34 L70 48 Q70 52 66 52 L54 52 L54 30 Z" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<circle cx="40" cy="60" r="4" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<line x1="36" y1="60" x2="32" y2="60" stroke="${_ms}" stroke-width="1.5" stroke-linecap="round"/>
<path d="M48 14 L48 72" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
`,

// ---- DESTEK ÇUBUĞU (SPOR) ----
'destek-cubugu': `
<ellipse cx="50" cy="96" rx="26" ry="3" fill="${_sh}"/>
<rect x="24" y="88" width="52" height="6" rx="1" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<rect x="47" y="8" width="6" height="82" rx="2" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M49 12 L49 85" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
<line x1="28" y1="89" x2="28" y2="93" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
`,

// ---- TÜP MAŞASI ----
'tup-masasi': `
<ellipse cx="50" cy="88" rx="24" ry="2" fill="${_sh}"/>
<path d="M20 85 L20 45 Q20 40 24 38 L38 28" stroke="url(#kop-wood)" stroke-width="5" stroke-linecap="round" fill="none"/>
<path d="M80 85 L80 45 Q80 40 76 38 L62 28" stroke="url(#kop-wood)" stroke-width="5" stroke-linecap="round" fill="none"/>
<circle cx="50" cy="25" r="3" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.8"/>
<path d="M38 28 Q44 18 50 22" fill="none" stroke="url(#kop-metal)" stroke-width="2.5" stroke-linecap="round"/>
<path d="M62 28 Q56 18 50 22" fill="none" stroke="url(#kop-metal)" stroke-width="2.5" stroke-linecap="round"/>
`,

// ---- KROZE MAŞASI ----
'kroze-masasi': `
<ellipse cx="50" cy="56" rx="38" ry="2" fill="${_sh}"/>
<path d="M8 50 L40 50 Q44 50 46 46 L48 42" stroke="url(#kop-metal)" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="M8 54 L40 54 Q44 54 46 58 L48 62" stroke="url(#kop-metal)" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="M48 42 Q54 36 60 42 Q66 48 60 52 Q54 58 48 52 Q52 48 48 42 Z" fill="none" stroke="url(#kop-metal)" stroke-width="2"/>
<line x1="12" y1="49" x2="38" y2="49" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
`,

// ---- DENEY TÜPÜ SPORU ----
'deney-tupu-sporu': `
<ellipse cx="50" cy="92" rx="30" ry="3" fill="${_sh}"/>
<rect x="18" y="25" width="64" height="5" rx="1.5" fill="url(#kop-wood)" stroke="rgba(140,110,80,0.4)" stroke-width="0.8"/>
<rect x="18" y="45" width="64" height="5" rx="1.5" fill="url(#kop-wood)" stroke="rgba(140,110,80,0.4)" stroke-width="0.8"/>
<line x1="22" y1="50" x2="22" y2="90" stroke="url(#kop-wood)" stroke-width="4" stroke-linecap="round"/>
<line x1="78" y1="50" x2="78" y2="90" stroke="url(#kop-wood)" stroke-width="4" stroke-linecap="round"/>
<circle cx="32" cy="27" r="4" fill="none" stroke="rgba(140,110,80,0.3)" stroke-width="0.8"/>
<circle cx="44" cy="27" r="4" fill="none" stroke="rgba(140,110,80,0.3)" stroke-width="0.8"/>
<circle cx="56" cy="27" r="4" fill="none" stroke="rgba(140,110,80,0.3)" stroke-width="0.8"/>
<circle cx="68" cy="27" r="4" fill="none" stroke="rgba(140,110,80,0.3)" stroke-width="0.8"/>
`,

// ---- HASSAS TERAZİ ----
'hassas-terazi': `
<ellipse cx="50" cy="92" rx="32" ry="3" fill="${_sh}"/>
<rect x="18" y="55" width="64" height="35" rx="4" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="1"/>
<rect x="22" y="59" width="56" height="15" rx="2" fill="rgba(20,60,50,0.85)" stroke="none"/>
<text x="50" y="71" text-anchor="middle" fill="#4ecca3" font-size="10" font-family="monospace" font-weight="bold">0.00 g</text>
<rect x="32" y="78" width="36" height="2" rx="1" fill="rgba(78,204,163,0.3)"/>
<rect x="20" y="48" width="60" height="8" rx="2" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="0.8"/>
<rect x="34" y="40" width="32" height="10" rx="1" fill="url(#kop-metal)" stroke="${_ms}" stroke-width="0.6"/>
`,

// ---- TERMOMETRE ----
'termometre': `
<ellipse cx="50" cy="96" rx="6" ry="2" fill="${_sh}"/>
<rect x="47" y="8" width="6" height="76" rx="3" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<circle cx="50" cy="88" r="6" fill="url(#kop-glass)" stroke="${_gs}" stroke-width="1"/>
<circle cx="50" cy="88" r="4" fill="url(#kop-mercury)"/>
<rect x="49" y="30" width="2" height="58" rx="1" fill="url(#kop-mercury)"/>
<line x1="47" y1="8" x2="53" y2="8" stroke="${_gs}" stroke-width="0.8"/>
<path d="M48 12 L48 80" stroke="${_hl}" stroke-width="0.8" stroke-linecap="round"/>
<line x1="54" y1="20" x2="58" y2="20" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="54" y1="30" x2="57" y2="30" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="54" y1="40" x2="58" y2="40" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="54" y1="50" x2="57" y2="50" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="54" y1="60" x2="58" y2="60" stroke="${_gs2}" stroke-width="0.4"/>
<line x1="54" y1="70" x2="57" y2="70" stroke="${_gs2}" stroke-width="0.4"/>
`,

// ---- pH KAĞIDI / TURNUSOL KAĞIDI ----
'ph-kagidi': `
<rect x="20" y="20" width="60" height="60" rx="3" fill="white" stroke="rgba(200,200,200,0.5)" stroke-width="0.8"/>
<rect x="26" y="30" width="8" height="40" rx="1" fill="url(#kop-ph)" opacity="0.85"/>
<rect x="38" y="30" width="8" height="40" rx="1" fill="#e0a020" opacity="0.5"/>
<rect x="50" y="30" width="8" height="40" rx="1" fill="#40b040" opacity="0.5"/>
<rect x="62" y="30" width="8" height="40" rx="1" fill="#2080c0" opacity="0.5"/>
<text x="50" y="26" text-anchor="middle" fill="rgba(100,100,100,0.6)" font-size="6" font-family="Inter,sans-serif">pH</text>
`,

// ---- HAVAN VE HAVAN ELİ ----
'havan': `
<ellipse cx="50" cy="90" rx="26" ry="3" fill="${_sh}"/>
<path d="M22 50 Q20 85 50 88 Q80 85 78 50" fill="url(#kop-ceramic)" stroke="rgba(180,170,160,0.5)" stroke-width="1.2"/>
<ellipse cx="50" cy="50" rx="28" ry="10" fill="url(#kop-ceramic-v)" stroke="rgba(180,170,160,0.5)" stroke-width="1"/>
<path d="M62 38 L78 18" stroke="url(#kop-ceramic)" stroke-width="6" stroke-linecap="round"/>
<path d="M62 38 L78 18" stroke="rgba(180,170,160,0.5)" stroke-width="6.5" stroke-linecap="round" fill="none" opacity="0.3"/>
<circle cx="78" cy="18" r="5" fill="url(#kop-ceramic)" stroke="rgba(180,170,160,0.5)" stroke-width="1"/>
<path d="M28 48 Q50 38 72 48" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
`,

// ---- PİSET ----
'piset': `
<ellipse cx="45" cy="94" rx="18" ry="3" fill="${_sh}"/>
<path d="M30 30 L28 88 Q28 93 35 93 L55 93 Q62 93 62 88 L60 30 Q60 25 55 25 L35 25 Q30 25 30 30 Z" fill="url(#kop-plastic)" stroke="rgba(150,190,210,0.5)" stroke-width="1"/>
<path d="M42 25 L42 15 Q42 10 46 8 L70 5" fill="none" stroke="rgba(150,190,210,0.5)" stroke-width="2" stroke-linecap="round"/>
<path d="M70 5 L76 3" fill="none" stroke="rgba(150,190,210,0.5)" stroke-width="1.5" stroke-linecap="round"/>
<rect x="38" y="22" width="14" height="6" rx="2" fill="rgba(78,204,163,0.3)" stroke="rgba(78,204,163,0.4)" stroke-width="0.8"/>
<path d="M33 32 L32 86" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" stroke-linecap="round"/>
`,

// ---- DENEY TÜPÜ FIRÇASI ----
'deney-tupu-fircasi': `
<ellipse cx="50" cy="95" rx="10" ry="2" fill="${_sh}"/>
<line x1="50" y1="8" x2="50" y2="60" stroke="url(#kop-metal)" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="50" cy="68" rx="8" ry="12" fill="none" stroke="rgba(200,200,200,0.6)" stroke-width="3"/>
<ellipse cx="50" cy="68" rx="6" ry="10" fill="none" stroke="rgba(180,180,180,0.4)" stroke-width="2"/>
<ellipse cx="50" cy="68" rx="10" ry="14" fill="none" stroke="rgba(210,210,210,0.3)" stroke-width="1"/>
<path d="M48 12 L48 56" stroke="rgba(255,255,255,0.15)" stroke-width="0.8"/>
`

};

// ==========================================
// SVG Yardımcı Fonksiyon
// ==========================================
function getToolSVG(toolId) {
    return TOOL_SVGS[toolId] || '';
}
