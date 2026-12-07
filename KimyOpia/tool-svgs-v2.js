/* ========================================
   KimyOpia - Yeniden çizilmiş araçlar (v2)
   tool-svgs.js'den SONRA yüklenir ve ilgili araçların
   çizimlerini daha gerçekçi/3B görünümlü olanlarla değiştirir.
   Değişenler: baget, spatül, deney tüpü fırçası, havan,
   damlalık, cam huni, pH/turnusol kağıdı, termometre, amyant tel
   ======================================== */

(function injectV2Defs() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.style.pointerEvents = 'none';
    svg.innerHTML = `
    <defs>
        <filter id="v2-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.6"/>
        </filter>
        <!-- Cam -->
        <linearGradient id="v2-glass-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="rgba(110,195,180,0.70)"/>
            <stop offset="16%"  stop-color="rgba(238,252,248,0.78)"/>
            <stop offset="42%"  stop-color="rgba(188,232,222,0.34)"/>
            <stop offset="76%"  stop-color="rgba(212,241,233,0.46)"/>
            <stop offset="100%" stop-color="rgba(95,180,165,0.72)"/>
        </linearGradient>
        <linearGradient id="v2-glass-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="rgba(244,253,250,0.95)"/>
            <stop offset="45%"  stop-color="rgba(172,224,212,0.60)"/>
            <stop offset="100%" stop-color="rgba(88,170,155,0.85)"/>
        </linearGradient>
        <!-- Paslanmaz çelik (yatay çizilip döndürülen parçalar için dikey gradient) -->
        <linearGradient id="v2-steel-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#f6f8fa"/>
            <stop offset="30%"  stop-color="#c4cad1"/>
            <stop offset="62%"  stop-color="#8e969f"/>
            <stop offset="100%" stop-color="#d7dce1"/>
        </linearGradient>
        <!-- Kauçuk -->
        <radialGradient id="v2-rubber" cx="0.36" cy="0.3" r="0.8">
            <stop offset="0%"   stop-color="#656b73"/>
            <stop offset="55%"  stop-color="#2c3036"/>
            <stop offset="100%" stop-color="#14161a"/>
        </radialGradient>
        <!-- Porselen -->
        <linearGradient id="v2-por-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="#c9c1b7"/>
            <stop offset="30%"  stop-color="#fcf9f4"/>
            <stop offset="68%"  stop-color="#e8e2d9"/>
            <stop offset="100%" stop-color="#b3aba0"/>
        </linearGradient>
        <linearGradient id="v2-por-in" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#aaa196"/>
            <stop offset="100%" stop-color="#ede8df"/>
        </linearGradient>
        <!-- Fırça kılları -->
        <linearGradient id="v2-bristle-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#f8f2e4"/>
            <stop offset="50%"  stop-color="#d3bf93"/>
            <stop offset="100%" stop-color="#9c8960"/>
        </linearGradient>
        <!-- Kağıt -->
        <linearGradient id="v2-paper" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="#e9e4d8"/>
            <stop offset="45%"  stop-color="#fffdf7"/>
            <stop offset="100%" stop-color="#ddd7c9"/>
        </linearGradient>
        <linearGradient id="v2-blue-paper" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="#5f84cf"/>
            <stop offset="45%"  stop-color="#86a9ec"/>
            <stop offset="100%" stop-color="#5176c0"/>
        </linearGradient>
        <linearGradient id="v2-red-paper" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="#cf5864"/>
            <stop offset="45%"  stop-color="#f08590"/>
            <stop offset="100%" stop-color="#bd4a56"/>
        </linearGradient>
        <!-- Cıva / kırmızı sıvı -->
        <linearGradient id="v2-liquid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stop-color="#a81616"/>
            <stop offset="45%"  stop-color="#ff5a52"/>
            <stop offset="100%" stop-color="#b01a1a"/>
        </linearGradient>
        <radialGradient id="v2-liquid-bulb" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0%"   stop-color="#ff7a70"/>
            <stop offset="60%"  stop-color="#e03a35"/>
            <stop offset="100%" stop-color="#a21414"/>
        </radialGradient>
        <!-- Amyant tel zemini -->
        <linearGradient id="v2-gauze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#c3c8cd"/>
            <stop offset="100%" stop-color="#8f969d"/>
        </linearGradient>
        <radialGradient id="v2-asbestos" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0%"   stop-color="#f4f2ec"/>
            <stop offset="70%"  stop-color="#d9d5cb"/>
            <stop offset="100%" stop-color="#b3aea2"/>
        </radialGradient>
    </defs>`;
    document.body.prepend(svg);
})();

const _edge = 'rgba(52,150,125,0.55)';       // cam kenar çizgisi
const _steelEdge = 'rgba(95,104,114,0.7)';   // metal kenar çizgisi
const _porEdge = 'rgba(120,110,100,0.45)';   // porselen kenar çizgisi

Object.assign(TOOL_SVGS, {

// ---- CAM HUNİ ----
'cam-huni': `
<ellipse cx="50" cy="97" rx="14" ry="2.2" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<path d="M16 14 L44 60 L44 93 Q50 96 56 93 L56 60 L84 14 Z" fill="url(#v2-glass-h)" stroke="${_edge}" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M44 60 L56 60" stroke="rgba(255,255,255,0.55)" stroke-width="0.8"/>
<ellipse cx="50" cy="14" rx="34" ry="7" fill="rgba(215,245,236,0.45)" stroke="${_edge}" stroke-width="1.2"/>
<ellipse cx="50" cy="14.5" rx="29" ry="5" fill="rgba(60,160,140,0.14)"/>
<path d="M17 16 Q50 27 83 16" stroke="rgba(255,255,255,0.6)" stroke-width="1" fill="none"/>
<path d="M23 21 L42 55" stroke="rgba(255,255,255,0.85)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<path d="M76 23 L61 49" stroke="rgba(255,255,255,0.35)" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<path d="M46.5 66 L46.5 90" stroke="rgba(255,255,255,0.8)" stroke-width="1.6" stroke-linecap="round" fill="none"/>
<ellipse cx="50" cy="93" rx="5.5" ry="1.3" fill="rgba(60,160,140,0.4)"/>
`,

// ---- BAGET (cam karıştırma çubuğu) ----
'baget': `
<ellipse cx="50" cy="76" rx="34" ry="3" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-30 50 50)">
  <rect x="6" y="44.5" width="88" height="11" rx="5.5" fill="url(#v2-glass-v)" stroke="${_edge}" stroke-width="1"/>
  <rect x="11" y="46.2" width="78" height="2.4" rx="1.2" fill="rgba(255,255,255,0.88)"/>
  <ellipse cx="10.5" cy="50" rx="2.2" ry="3.6" fill="rgba(255,255,255,0.55)"/>
  <ellipse cx="89.5" cy="50" rx="1.8" ry="3" fill="rgba(255,255,255,0.3)"/>
  <line x1="12" y1="53.4" x2="88" y2="53.4" stroke="rgba(30,120,100,0.3)" stroke-width="0.8"/>
</g>
`,

// ---- SPATÜL (çift uçlu metal) ----
'spatul': `
<ellipse cx="50" cy="76" rx="36" ry="3" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-30 50 50)">
  <rect x="24" y="47.2" width="52" height="5.6" rx="2.8" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.7"/>
  <path d="M25 47.4 L21 44.6 Q7 43.6 5 50 Q7 56.4 21 55.4 L25 52.6 Z" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8" stroke-linejoin="round"/>
  <path d="M75 47.4 L79 44.8 Q95 42.6 96 50 Q95 57.4 79 55.2 L75 52.6 Z" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8" stroke-linejoin="round"/>
  <ellipse cx="87" cy="50" rx="7.4" ry="3.8" fill="rgba(60,68,78,0.28)"/>
  <path d="M81 48.3 Q87 46.8 93 48.6" stroke="rgba(255,255,255,0.7)" stroke-width="0.9" fill="none" stroke-linecap="round"/>
  <line x1="28" y1="48.7" x2="72" y2="48.7" stroke="rgba(255,255,255,0.85)" stroke-width="1" stroke-linecap="round"/>
  <line x1="8" y1="46.5" x2="21" y2="46.2" stroke="rgba(255,255,255,0.8)" stroke-width="1" stroke-linecap="round"/>
</g>
`,

// ---- DENEY TÜPÜ FIRÇASI ----
'deney-tupu-fircasi': `
<ellipse cx="50" cy="78" rx="36" ry="3" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-35 50 50)">
  <line x1="44" y1="50" x2="87" y2="50" stroke="#8d959d" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="44" y1="50" x2="87" y2="50" stroke="#dde1e5" stroke-width="1.2" stroke-dasharray="1.8 1.8"/>
  <circle cx="90.5" cy="50" r="3.7" fill="none" stroke="#8d959d" stroke-width="2"/>
  <circle cx="90.5" cy="50" r="3.7" fill="none" stroke="#dde1e5" stroke-width="0.8" stroke-dasharray="1.6 1.6"/>
  <rect x="38" y="43.5" width="10" height="13" rx="2.2" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.7"/>
  <rect x="5" y="35.5" width="37" height="29" rx="14.5" fill="url(#v2-bristle-v)" stroke="rgba(120,98,58,0.5)" stroke-width="0.8"/>
  ${[9,12.5,16,19.5,23,26.5,30,33.5,37].map(x => `<line x1="${x}" y1="37.5" x2="${x}" y2="62.5" stroke="rgba(110,86,48,0.28)" stroke-width="0.8"/>`).join('')}
  <rect x="9" y="37.6" width="28" height="3.6" rx="1.8" fill="rgba(255,255,255,0.45)"/>
  <ellipse cx="9.5" cy="50" rx="3" ry="9" fill="rgba(255,255,255,0.22)"/>
</g>
`,

// ---- HAVAN ve HAVAN ELİ ----
'havan': `
<ellipse cx="46" cy="94" rx="36" ry="3.5" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<path d="M33 86 L31 93 Q46 97 61 93 L59 86 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1"/>
<path d="M12 46 C12 82 30 88 46 88 C62 88 80 82 80 46 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1.1"/>
<ellipse cx="46" cy="46" rx="34" ry="9" fill="url(#v2-por-in)" stroke="${_porEdge}" stroke-width="1.2"/>
<ellipse cx="46" cy="49" rx="27" ry="5.5" fill="rgba(90,80,70,0.14)"/>
<g transform="translate(50 54) rotate(32)">
  <rect x="-5" y="-62" width="10" height="60" rx="5" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1"/>
  <ellipse cx="0" cy="-2" rx="8.5" ry="9" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1"/>
  <path d="M-2.4 -58 L-2.4 -16" stroke="rgba(255,255,255,0.9)" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-5.5 -4 Q-5 -9 -1 -9.5" stroke="rgba(255,255,255,0.8)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
</g>
<path d="M12 46 Q46 64 80 46 C80 82 62 88 46 88 C30 88 12 82 12 46 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1.1"/>
<path d="M12.6 47 Q46 65 79.4 47" stroke="rgba(255,255,255,0.8)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M20 62 Q24 78 38 84" stroke="rgba(255,255,255,0.75)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
`,

// ---- DAMLALIK ----
'damlalik': `
<ellipse cx="50" cy="97" rx="9" ry="2" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<path d="M42 36 Q35 16 43 8 Q50 2 57 8 Q65 16 58 36 Z" fill="url(#v2-rubber)" stroke="rgba(0,0,0,0.5)" stroke-width="0.8"/>
<ellipse cx="45.5" cy="15" rx="3" ry="6.5" fill="rgba(255,255,255,0.32)" transform="rotate(12 45.5 15)"/>
<rect x="39.5" y="34.5" width="21" height="7" rx="2.4" fill="url(#v2-rubber)" stroke="rgba(0,0,0,0.5)" stroke-width="0.8"/>
<line x1="42" y1="36.4" x2="58" y2="36.4" stroke="rgba(255,255,255,0.28)" stroke-width="0.9"/>
<path d="M43.5 41.5 L43.5 76 Q43.5 84 48.8 92 L50 96.5 L51.2 92 Q56.5 84 56.5 76 L56.5 41.5 Z" fill="url(#v2-glass-h)" stroke="${_edge}" stroke-width="1" stroke-linejoin="round"/>
<path d="M46.4 45 L46.4 78" stroke="rgba(255,255,255,0.88)" stroke-width="1.7" stroke-linecap="round"/>
<path d="M53.8 50 L53.8 72" stroke="rgba(255,255,255,0.3)" stroke-width="1" stroke-linecap="round"/>
`,

// ---- pH KAĞIDI / TURNUSOL KAĞIDI ----
'ph-kagidi': `
<ellipse cx="50" cy="96" rx="30" ry="3" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-17 50 94)">
  <rect x="42.5" y="16" width="15" height="78" rx="1.4" fill="url(#v2-blue-paper)" stroke="rgba(40,70,140,0.5)" stroke-width="0.7"/>
  <rect x="44.5" y="18" width="2.2" height="72" fill="rgba(255,255,255,0.35)"/>
</g>
<g transform="rotate(17 50 94)">
  <rect x="42.5" y="16" width="15" height="78" rx="1.4" fill="url(#v2-red-paper)" stroke="rgba(140,40,50,0.5)" stroke-width="0.7"/>
  <rect x="44.5" y="18" width="2.2" height="72" fill="rgba(255,255,255,0.35)"/>
</g>
<g>
  <rect x="42.5" y="10" width="15" height="84" rx="1.4" fill="url(#v2-paper)" stroke="rgba(110,100,80,0.5)" stroke-width="0.7"/>
  <rect x="44" y="12" width="12" height="26" fill="url(#kop-ph)" opacity="0.95"/>
  <rect x="44" y="12" width="12" height="26" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="0.5"/>
  <rect x="44.6" y="41" width="2" height="49" fill="rgba(255,255,255,0.75)"/>
</g>
`,

// ---- TERMOMETRE ----
'termometre': `
<ellipse cx="50" cy="97" rx="12" ry="2" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<path d="M43.5 12 Q43.5 5 50 5 Q56.5 5 56.5 12 L56.5 72.5 A12 12 0 1 1 43.5 72.5 Z" fill="url(#v2-glass-h)" stroke="${_edge}" stroke-width="1.1"/>
<rect x="48.4" y="14" width="3.2" height="62" rx="1.6" fill="rgba(255,255,255,0.4)"/>
<rect x="48.4" y="38" width="3.2" height="42" rx="1.2" fill="url(#v2-liquid)"/>
<circle cx="50" cy="84" r="7.4" fill="url(#v2-liquid-bulb)"/>
<ellipse cx="47.4" cy="81.5" rx="2" ry="2.8" fill="rgba(255,255,255,0.55)"/>
${[16,21,26,31,36,41,46,51,56,61,66].map((y,i) => `<line x1="${i%2===0 ? 35 : 38}" y1="${y}" x2="42" y2="${y}" stroke="rgba(40,70,80,0.65)" stroke-width="0.8"/>`).join('')}
<path d="M45.4 12 L45.4 66" stroke="rgba(255,255,255,0.85)" stroke-width="1.4" stroke-linecap="round"/>
<ellipse cx="50" cy="6.4" rx="3.2" ry="1.4" fill="rgba(255,255,255,0.55)"/>
`,

// ---- AMYANT TEL ----
'amyant-tel': `
<ellipse cx="54" cy="82" rx="42" ry="5" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<polygon points="12,64 96,64 96,69 12,69" fill="#6f7780" stroke="${_steelEdge}" stroke-width="0.8" stroke-linejoin="round"/>
<polygon points="22,34 86,34 96,64 12,64" fill="url(#v2-gauze)" stroke="${_steelEdge}" stroke-width="1.4" stroke-linejoin="round"/>
${[0,1,2,3,4,5,6,7,8].map(i => { const t = i / 8; const xt = 22 + 64 * t; const xb = 12 + 84 * t; return `<line x1="${xt.toFixed(1)}" y1="34" x2="${xb.toFixed(1)}" y2="64" stroke="rgba(70,78,88,0.55)" stroke-width="0.7"/>`; }).join('')}
${[1,2,3,4,5].map(i => { const t = i / 6; const y = 34 + 30 * t; const xl = 22 - 10 * t; const xr = 86 + 10 * t; return `<line x1="${xl.toFixed(1)}" y1="${y.toFixed(1)}" x2="${xr.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(70,78,88,0.55)" stroke-width="0.7"/>`; }).join('')}
<ellipse cx="54" cy="49" rx="23" ry="9.5" fill="url(#v2-asbestos)" stroke="rgba(120,115,105,0.6)" stroke-width="0.9"/>
<ellipse cx="50" cy="46.5" rx="12" ry="3.6" fill="rgba(255,255,255,0.4)"/>
<line x1="24" y1="35.4" x2="84" y2="35.4" stroke="rgba(255,255,255,0.6)" stroke-width="0.9"/>
`,

// ---- SAC AYAĞI (ÜÇAYAK) ----
'sac-ayagi': `
<ellipse cx="50" cy="95" rx="44" ry="4.5" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<!-- Arka Ayak -->
<line x1="50" y1="34" x2="50" y2="92" stroke="#68717a" stroke-width="4.5" stroke-linecap="round"/>
<line x1="49.2" y1="34" x2="49.2" y2="92" stroke="#abb2b9" stroke-width="1.4"/>
<!-- Çember Taban / Halka -->
<ellipse cx="50" cy="30" rx="38" ry="11" fill="none" stroke="#505861" stroke-width="6"/>
<ellipse cx="50" cy="29" rx="38" ry="11" fill="none" stroke="url(#v2-steel-v)" stroke-width="4.5"/>
<ellipse cx="50" cy="27.8" rx="36" ry="9.5" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.2"/>
<!-- Ön Sol Ayak -->
<line x1="22" y1="34" x2="12" y2="94" stroke="#4a525b" stroke-width="5.5" stroke-linecap="round"/>
<line x1="21" y1="34" x2="11" y2="94" stroke="url(#v2-steel-v)" stroke-width="4" stroke-linecap="round"/>
<line x1="20" y1="35" x2="10.5" y2="93" stroke="rgba(255,255,255,0.85)" stroke-width="1.2"/>
<!-- Ön Sağ Ayak -->
<line x1="78" y1="34" x2="88" y2="94" stroke="#4a525b" stroke-width="5.5" stroke-linecap="round"/>
<line x1="79" y1="34" x2="89" y2="94" stroke="url(#v2-steel-v)" stroke-width="4" stroke-linecap="round"/>
<line x1="79.5" y1="35" x2="89" y2="93" stroke="rgba(255,255,255,0.6)" stroke-width="1.2"/>
<!-- Ayak pabucu / kauçuk uçlar -->
<ellipse cx="12" cy="94" rx="3.5" ry="2" fill="#222"/>
<ellipse cx="88" cy="94" rx="3.5" ry="2" fill="#222"/>
<ellipse cx="50" cy="92" rx="3" ry="1.8" fill="#222"/>
`,

// ---- DESTEK ÇUBUĞU (SPOR) ----
'destek-cubugu': `
<ellipse cx="50" cy="95" rx="38" ry="4" fill="rgba(20,40,40,0.25)" filter="url(#v2-blur)"/>
<!-- Döküm Ağırlık Tabanı -->
<path d="M18 88 L26 84 L74 84 L82 88 L80 94 L20 94 Z" fill="#2e353d" stroke="#1f2329" stroke-width="1" stroke-linejoin="round"/>
<path d="M26 84 L74 84 L80 88 L20 88 Z" fill="#4b5561" stroke="none"/>
<line x1="20" y1="88" x2="80" y2="88" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
<!-- Taban Bağlantı Bloğu -->
<rect x="44" y="78" width="12" height="8" rx="2" fill="url(#v2-steel-v)" stroke="#4b5561" stroke-width="0.8"/>
<!-- Dikey Paslanmaz Çelik Çubuk -->
<rect x="47" y="6" width="6" height="74" rx="3" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.9"/>
<line x1="48.5" y1="8" x2="48.5" y2="78" stroke="rgba(255,255,255,0.9)" stroke-width="1.2"/>
<ellipse cx="50" cy="6.5" rx="3" ry="1.4" fill="rgba(255,255,255,0.8)"/>
`,

// ---- BÜRET KISKACI ----
'buret-kiskaci': `
<ellipse cx="50" cy="75" rx="36" ry="3.5" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<!-- Spor tutma manşonu (arka) -->
<rect x="10" y="44" width="16" height="12" rx="2" fill="#3d444d" stroke="#222" stroke-width="0.8"/>
<circle cx="18" cy="40" r="4.5" fill="url(#v2-steel-v)" stroke="#333" stroke-width="0.8"/>
<line x1="12" y1="40" x2="24" y2="40" stroke="#fff" stroke-width="1.2"/>
<!-- Yatay Bağlantı Mili -->
<rect x="22" y="47.5" width="30" height="5" rx="2.5" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8"/>
<line x1="24" y1="48.5" x2="50" y2="48.5" stroke="#fff" stroke-width="1"/>
<!-- Kıskaç Göbeği ve Sıkıştırma Vidası -->
<circle cx="54" cy="50" r="6" fill="#3d444d" stroke="#222" stroke-width="0.8"/>
<path d="M54 36 L54 44" stroke="url(#v2-steel-v)" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="54" cy="35" rx="5" ry="2.2" fill="url(#v2-steel-v)"/>
<!-- Kıskaç Çeneleri (İki Parmaklı, kauçuklu) -->
<path d="M56 46 Q72 38 86 42 Q88 44 86 47 Q74 46 60 50 Z" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8"/>
<path d="M56 54 Q72 62 86 58 Q88 56 86 53 Q74 54 60 50 Z" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8"/>
<!-- Çene İçi Koruyucu Kauçuk Kaplama -->
<path d="M72 41 Q80 42 86 44" stroke="#d04848" stroke-width="2.5" stroke-linecap="round" fill="none"/>
<path d="M72 59 Q80 58 86 56" stroke="#d04848" stroke-width="2.5" stroke-linecap="round" fill="none"/>
`,

// ---- HASSAS TERAZİ ----
'hassas-terazi': `
<ellipse cx="50" cy="94" rx="42" ry="4.5" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<!-- Ana Gövde -->
<path d="M12 60 L18 52 L82 52 L88 60 L86 92 L14 92 Z" fill="#e9edf0" stroke="#b0b8c0" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M18 52 L82 52 L88 60 L12 60 Z" fill="#f8fafc"/>
<line x1="13" y1="60" x2="87" y2="60" stroke="#cbd5e1" stroke-width="1"/>
<!-- Paslanmaz Çelik Tartım Kefesi (Yuvarlak plaka) -->
<ellipse cx="50" cy="44" rx="30" ry="7" fill="#88919a"/>
<ellipse cx="50" cy="42" rx="30" ry="7" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="1"/>
<ellipse cx="50" cy="41" rx="27" ry="5.5" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1"/>
<ellipse cx="50" cy="42" rx="14" ry="2.8" fill="rgba(0,0,0,0.06)"/>
<!-- Dijital LCD Ekran -->
<rect x="26" y="66" width="48" height="18" rx="3" fill="#111c18" stroke="#334155" stroke-width="1"/>
<rect x="28" y="68" width="44" height="14" rx="2" fill="#0c221c"/>
<text x="68" y="79" text-anchor="end" fill="#4ecca3" font-size="10.5" font-family="'Courier New', monospace" font-weight="bold" letter-spacing="1">0.00</text>
<text x="70" y="79" text-anchor="start" fill="#4ecca3" font-size="6.5" font-family="sans-serif">g</text>
<!-- Dokunmatik Tuşlar -->
<circle cx="21" cy="75" r="3.2" fill="#d1d5db" stroke="#9ca3af" stroke-width="0.8"/>
<circle cx="79" cy="75" r="3.2" fill="#4ecca3" stroke="#2ea882" stroke-width="0.8"/>
<text x="79" y="77" text-anchor="middle" fill="#0f372a" font-size="4" font-weight="bold">TARE</text>
`,

// ---- DENEY TÜPÜ SPORU (AHŞAP TÜPLÜK) ----
'deney-tupu-sporu': `
<ellipse cx="50" cy="94" rx="44" ry="4" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<!-- Alt Taban Tablası -->
<polygon points="8,88 92,88 94,93 6,93" fill="#805b36" stroke="#5c3f20" stroke-width="0.8"/>
<polygon points="12,83 88,83 92,88 8,88" fill="url(#kop-wood)" stroke="#5c3f20" stroke-width="0.8"/>
<!-- Yan Dikmeler -->
<rect x="8" y="32" width="8" height="52" rx="2" fill="url(#kop-wood)" stroke="#5c3f20" stroke-width="0.9"/>
<rect x="84" y="32" width="8" height="52" rx="2" fill="url(#kop-wood)" stroke="#5c3f20" stroke-width="0.9"/>
<!-- Orta Destek Tablası (Delikli) -->
<polygon points="10,54 90,54 92,58 8,58" fill="url(#kop-wood)" stroke="#5c3f20" stroke-width="0.8"/>
<!-- Üst Tabla (Tüp Yuvaları) -->
<polygon points="6,34 94,34 92,30 8,30" fill="url(#kop-wood)" stroke="#5c3f20" stroke-width="0.9"/>
<!-- Delik / Yuva İllüzyonu (6 tüp deliği) -->
${[20, 32, 44, 56, 68, 80].map(x => `
  <ellipse cx="${x}" cy="32" rx="4.5" ry="1.6" fill="#422912" stroke="#6b4624" stroke-width="0.6"/>
  <ellipse cx="${x}" cy="56" rx="4" ry="1.3" fill="#422912" stroke="#6b4624" stroke-width="0.5"/>
`).join('')}
<!-- Kurutma Çubukları (Arkada) -->
${[26, 38, 50, 62, 74].map(x => `
  <line x1="${x}" y1="84" x2="${x}" y2="60" stroke="#714d2a" stroke-width="2.5" stroke-linecap="round"/>
  <ellipse cx="${x}" cy="60" rx="1.2" ry="0.6" fill="#a4774a"/>
`).join('')}
`,

// ---- TÜP MAŞASI (AHŞAP) ----
'tup-masasi': `
<ellipse cx="50" cy="88" rx="36" ry="3.5" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-15 50 50)">
  <!-- Ahşap Kollar -->
  <path d="M12 60 L62 46 Q70 44 76 38 L84 28" stroke="url(#kop-wood)" stroke-width="6.5" stroke-linecap="round" fill="none"/>
  <path d="M12 68 L62 54 Q70 56 76 62 L84 72" stroke="url(#kop-wood)" stroke-width="6.5" stroke-linecap="round" fill="none"/>
  <!-- Çelik Sıkıştırma Yayı / Bilezik -->
  <rect x="44" y="44" width="8" height="18" rx="2" fill="url(#v2-steel-v)" stroke="${_steelEdge}" stroke-width="0.8"/>
  <line x1="45" y1="47" x2="51" y2="47" stroke="#fff" stroke-width="0.8"/>
  <!-- Çene Açıklığı / Kavrama Alanı -->
  <path d="M78 32 Q88 50 78 68" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.2"/>
</g>
`,

// ---- KROZE MAŞASI (METAL) ----
'kroze-masasi': `
<ellipse cx="50" cy="74" rx="42" ry="3.5" fill="rgba(20,40,40,0.2)" filter="url(#v2-blur)"/>
<g transform="rotate(-20 50 50)">
  <!-- Sol Kol ve Tutma Halkası -->
  <circle cx="8" cy="46" r="6" fill="none" stroke="url(#v2-steel-v)" stroke-width="2.8"/>
  <path d="M14 46 L46 49 Q52 49 56 46 L76 38 Q86 36 88 44" fill="none" stroke="url(#v2-steel-v)" stroke-width="2.8" stroke-linecap="round"/>
  <!-- Sağ Kol ve Tutma Halkası -->
  <circle cx="8" cy="56" r="6" fill="none" stroke="url(#v2-steel-v)" stroke-width="2.8"/>
  <path d="M14 56 L46 53 Q52 53 56 56 L76 64 Q86 66 88 58" fill="none" stroke="url(#v2-steel-v)" stroke-width="2.8" stroke-linecap="round"/>
  <!-- Merkez Perçin -->
  <circle cx="51" cy="51" r="2.8" fill="#333" stroke="url(#v2-steel-v)" stroke-width="1"/>
  <!-- Kavisli Kavrama Çenesi (Pota tutucu yay) -->
  <path d="M82 41 Q92 51 82 61" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
</g>
`,

// ---- KROZE (PORSELEN POTASI) ----
'kroze': `
<ellipse cx="50" cy="94" rx="26" ry="3.5" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<!-- Gövde -->
<path d="M22 34 L28 88 Q30 92 50 92 Q70 92 72 88 L78 34 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1.2" stroke-linejoin="round"/>
<!-- İç Boşluk ve Ağız -->
<ellipse cx="50" cy="34" rx="28" ry="8" fill="url(#v2-por-in)" stroke="${_porEdge}" stroke-width="1.2"/>
<ellipse cx="50" cy="36" rx="23" ry="5.5" fill="rgba(60,50,40,0.12)"/>
<path d="M25 40 L30 84" stroke="rgba(255,255,255,0.9)" stroke-width="2" stroke-linecap="round"/>
<path d="M72 42 L68 82" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" stroke-linecap="round"/>
`,

// ---- KAPSÜL (BUHARLAŞMA ÇANAĞI) ----
'kapsul': `
<ellipse cx="50" cy="84" rx="38" ry="4" fill="rgba(20,40,40,0.22)" filter="url(#v2-blur)"/>
<!-- Dış Taban ve Gövde -->
<path d="M10 50 Q12 78 50 78 Q88 78 90 50 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="1.2"/>
<!-- Dökme Gagası (Sol) -->
<path d="M10 50 L4 46 L14 48 Z" fill="url(#v2-por-h)" stroke="${_porEdge}" stroke-width="0.8"/>
<!-- İç Çanak ve Ağız -->
<ellipse cx="50" cy="50" rx="40" ry="11" fill="url(#v2-por-in)" stroke="${_porEdge}" stroke-width="1.2"/>
<ellipse cx="50" cy="52" rx="33" ry="7.5" fill="rgba(60,50,40,0.1)"/>
<path d="M16 54 Q50 44 84 54" stroke="rgba(255,255,255,0.7)" stroke-width="1.2" fill="none"/>
<path d="M16 62 Q26 74 50 76" stroke="rgba(255,255,255,0.85)" stroke-width="2" fill="none" stroke-linecap="round"/>
`,

});

