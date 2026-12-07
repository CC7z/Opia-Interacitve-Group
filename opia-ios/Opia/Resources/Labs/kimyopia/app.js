/* ========================================
   KimyOpia - Ana Uygulama JavaScript
   ======================================== */

// ==========================================
// Araç Gereç Veritabanı (İsim, Kategori, Hacim ve Kullanım Amacı)
// ==========================================
const TOOLS = [
    // --- Hacim Ölçülebilen Kaplar ---
    {
        id: 'beherglas',
        name: 'Beherglas',
        category: 'Kap',
        hasVolume: true,
        defaultVolume: 250,
        unit: 'mL',
        desc: 'Çözelti hazırlama, maddeleri karıştırma, aktarma ve ısıtma işlemlerinde kullanılır.'
    },
    {
        id: 'erlenmayer',
        name: 'Erlenmayer',
        category: 'Kap',
        hasVolume: true,
        defaultVolume: 250,
        unit: 'mL',
        desc: 'Özellikle titrasyon işlemlerinde, çözelti hazırlama ve çalkalayarak karıştırmada kullanılır.'
    },
    {
        id: 'dereceli-silindir',
        name: 'Dereceli Silindir (Mezür)',
        category: 'Ölçüm',
        hasVolume: true,
        defaultVolume: 100,
        unit: 'mL',
        desc: 'Saf sıvı ve çözeltilerin hacmini yaklaşık duyarlılıkla ölçmek için kullanılır.'
    },
    {
        id: 'balon-joje',
        name: 'Balon Joje',
        category: 'Ölçüm',
        hasVolume: true,
        defaultVolume: 250,
        unit: 'mL',
        desc: 'Belirli derişimdeki standart çözeltileri yüksek hassasiyetle hazırlamak için kullanılır.'
    },
    {
        id: 'cam-balon',
        name: 'Cam Balon',
        category: 'Kap',
        hasVolume: true,
        defaultVolume: 500,
        unit: 'mL',
        desc: 'Çözelti hazırlama, uzun süreli ısıtma, kaynatma ve damıtma düzeneklerinde kullanılır.'
    },
    {
        id: 'deney-tupu',
        name: 'Deney Tüpü',
        category: 'Kap',
        hasVolume: true,
        defaultVolume: 15,
        unit: 'mL',
        desc: 'Küçük miktardaki kimyasal maddelerle tepkime, ısıtma ve gözlem yapmak için kullanılır.'
    },
    {
        id: 'buret',
        name: 'Büret',
        category: 'Ölçüm',
        hasVolume: true,
        defaultVolume: 50,
        unit: 'mL',
        desc: 'Titrasyon deneylerinde sıvıyı musluğuyla damla damla akıtarak harcanan hacmi ölçmede kullanılır.'
    },
    {
        id: 'ayirma-hunisi',
        name: 'Ayırma Hunisi',
        category: 'Ayırma',
        hasVolume: true,
        defaultVolume: 250,
        unit: 'mL',
        desc: 'Zeytinyağı-su gibi birbiriyle karışmayan sıvı-sıvı heterojen karışımları yoğunluk farkıyla ayırır.'
    },
    {
        id: 'pipet',
        name: 'Pipet',
        category: 'Ölçüm',
        hasVolume: true,
        defaultVolume: 10,
        unit: 'mL',
        desc: 'Az miktardaki sıvıları çok hassas hacim ölçümüyle bir kaptan diğerine aktarmada kullanılır.'
    },
    {
        id: 'piset',
        name: 'Piset',
        category: 'Yıkama',
        hasVolume: true,
        defaultVolume: 500,
        unit: 'mL',
        desc: 'İçindeki saf suyu sıkarak cam malzemeleri yıkamak ve çözelti hacmini çizgiye tamamlamak için kullanılır.'
    },

    // --- Hacim Ölçülemeyen Araçlar ---
    {
        id: 'saat-cami',
        name: 'Saat Camı',
        category: 'Kap',
        hasVolume: false,
        desc: 'Az miktardaki katıları tartma, kurutma, kristallendirme veya beherglas kapağı olarak kullanılır.'
    },
    {
        id: 'puar',
        name: 'Puar',
        category: 'Yardımcı',
        hasVolume: false,
        desc: 'Pipetin üst ucuna takılarak sıvıları ağız kullanmadan güvenli vakumla çekmeye yarar.'
    },
    {
        id: 'cam-huni',
        name: 'Cam Huni',
        category: 'Süzme',
        hasVolume: false,
        desc: 'Sıvıları dar ağızlı kaplara dökmek ve süzgeç kağıdıyla katı-sıvı karışımları süzmek için kullanılır.'
    },
    {
        id: 'damlalik',
        name: 'Damlalık',
        category: 'Yardımcı',
        hasVolume: false,
        desc: 'İndikatör veya reaktif gibi az miktardaki sıvıları damla damla alıp eklemek için kullanılır.'
    },
    {
        id: 'spatul',
        name: 'Spatül',
        category: 'Yardımcı',
        hasVolume: false,
        desc: 'Toz veya küçük taneli katı kimyasal maddeleri şişeden alıp tartım kabına aktarmaya yarar.'
    },
    {
        id: 'baget',
        name: 'Baget',
        category: 'Karıştırma',
        hasVolume: false,
        desc: 'Çözelti hazırlarken maddeleri karıştırmak ve süzme işleminde sıvıyı yönlendirmek için kullanılır.'
    },
    {
        id: 'ispirto-ocagi',
        name: 'İspirto Ocağı / Bunsen Beki',
        category: 'Isıtma',
        hasVolume: false,
        desc: 'Deney düzeneklerinde çözeltileri ısıtma, kaynatma ve yakma işlemleri için ısı kaynağı sağlar.'
    },
    {
        id: 'kroze',
        name: 'Kroze',
        category: 'Isıtma',
        hasVolume: false,
        desc: 'Porselenden yapılmış olup maddeleri çok yüksek sıcaklıklarda yakma ve kül etme işleminde kullanılır.'
    },
    {
        id: 'kapsul',
        name: 'Kapsül',
        category: 'Isıtma',
        hasVolume: false,
        desc: 'Çözeltilerdeki çözücüyü ısıtarak buharlaştırmak ve katı maddeyi kristallendirmek için kullanılır.'
    },
    {
        id: 'sac-ayagi',
        name: 'Sac Ayağı (Üçayak)',
        category: 'Destek',
        hasVolume: false,
        desc: 'Altına ısıtıcı, üzerine amyant tel konularak cam kapları güvenli yükseklikte ısıtmak için kullanılır.'
    },
    {
        id: 'amyant-tel',
        name: 'Amyant Tel',
        category: 'Isıtma',
        hasVolume: false,
        desc: 'Sac ayağı üzerine yerleştirilerek ısının cam kaba eşit dağılmasını ve kabın çatlamamasını sağlar.'
    },
    {
        id: 'buret-kiskaci',
        name: 'Büret Kıskacı',
        category: 'Destek',
        hasVolume: false,
        desc: 'Büret, deney tüpü, erlenmayer veya soğutucu gibi araçları destek çubuğuna sabitlemeye yarar.'
    },
    {
        id: 'destek-cubugu',
        name: 'Destek Çubuğu (Spor)',
        category: 'Destek',
        hasVolume: false,
        desc: 'Kıskaç ve halkaların bağlandığı ağır tabanlı metal çubuk olup deney düzeneklerini ayakta tutar.'
    },
    {
        id: 'tup-masasi',
        name: 'Tüp Maşası',
        category: 'Tutma',
        hasVolume: false,
        desc: 'Isıtılan veya sıcak olan deney tüplerini el yakmadan güvenli şekilde tutmak için kullanılır.'
    },
    {
        id: 'kroze-masasi',
        name: 'Kroze Maşası',
        category: 'Tutma',
        hasVolume: false,
        desc: 'Alevde veya fırında çok yüksek sıcaklığa ulaşmış kroze ve kapsülleri tutmak için kullanılır.'
    },
    {
        id: 'deney-tupu-sporu',
        name: 'Deney Tüpü Sporu',
        category: 'Destek',
        hasVolume: false,
        desc: 'Deney tüplerini devrilmeden dik konumda bir arada tutmak ve yıkama sonrası kurutmak için kullanılır.'
    },
    {
        id: 'hassas-terazi',
        name: 'Hassas Terazi',
        category: 'Ölçüm',
        hasVolume: false,
        desc: 'Deneylerde kullanılacak katı ve sıvı kimyasalların kütlesini miligram duyarlılıkla ölçmeye yarar.'
    },
    {
        id: 'termometre',
        name: 'Termometre',
        category: 'Ölçüm',
        hasVolume: false,
        desc: 'Tepkime ortamının veya ısıtılan sıvıların sıcaklığını santigrat derece (°C) cinsinden ölçer.'
    },
    {
        id: 'ph-kagidi',
        name: 'pH Kağıdı / Turnusol Kağıdı',
        category: 'Test',
        hasVolume: false,
        desc: 'Batırıldığı çözeltinin asitlik veya bazlık durumunu renk değişimiyle hızlıca belirlemede kullanılır.'
    },
    {
        id: 'havan',
        name: 'Havan ve Havan Eli',
        category: 'Öğütme',
        hasVolume: false,
        desc: 'Katı ve iri kristalli kimyasal maddeleri döverek veya ezerek ince toz haline getirmeye yarar.'
    },
    {
        id: 'deney-tupu-fircasi',
        name: 'Deney Tüpü Fırçası',
        category: 'Temizlik',
        hasVolume: false,
        desc: 'Deney sonrasında deney tüpü, mezür gibi dar ve derin cam kapların içini temizlemek için kullanılır.'
    }
];

// ==========================================
// DOM Referansları
// ==========================================
const tabBtns = document.querySelectorAll('.tab-btn');
const tabIndicator = document.getElementById('tab-indicator');
const tabSlider = document.getElementById('tab-content-slider');
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');
const toolsList = document.getElementById('tools-list');
const substancesList = document.getElementById('substances-list');
const workspace = document.getElementById('workspace');
const workspaceItems = document.getElementById('workspace-items');
const workspaceEmptyState = document.getElementById('workspace-empty-state');
const zoomInBtn = document.getElementById('zoom-in');
const zoomOutBtn = document.getElementById('zoom-out');
const zoomLevelEl = document.getElementById('zoom-level');
const viewResetBtn = document.getElementById('view-reset');
const panBtns = document.querySelectorAll('[data-pan]');
const reactionLog = document.getElementById('reaction-log');
const reactionLogList = document.getElementById('reaction-log-list');
const reactionLogClear = document.getElementById('reaction-log-clear');

// ==========================================
// Durum
// ==========================================
let expandedCardId = null;
let currentVolumeValue = '';
let expandedSubstanceId = null;
let currentSubstanceAmount = '';
let workspaceItemCounter = 0;
let activeTab = 'araclar';
let activeVesselId = null;

// Kapların Kimyasal ve Termodinamik Durumu (itemId -> Vessel Objesi)
const vesselStates = new Map();

// İçine madde konulabilen / taşıyabilen araçlar
const CONTAINER_TOOLS = new Set([
    'beherglas', 'erlenmayer', 'dereceli-silindir', 'balon-joje',
    'cam-balon', 'deney-tupu', 'buret', 'ayirma-hunisi',
    'pipet', 'piset', 'saat-cami', 'damlalik', 'spatul',
    'kroze', 'kapsul', 'havan'
]);

// Zoom & Pan durumu
let zoomLevel = 1;
let panX = 0;
let panY = 0;

// ==========================================
// Zoom & Tezgah Gezinme (Pan) Sistemi
// ==========================================
const ZOOM_MIN = 0.35;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.15;

function applyTransform() {
    workspaceItems.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
}

function setZoom(newZoom, pivotX, pivotY) {
    const wsRect = workspace.getBoundingClientRect();
    const cx = pivotX !== undefined ? pivotX : wsRect.width / 2;
    const cy = pivotY !== undefined ? pivotY : wsRect.height / 2;

    const oldZoom = zoomLevel;
    zoomLevel = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, newZoom));

    panX = cx - (cx - panX) * (zoomLevel / oldZoom);
    panY = cy - (cy - panY) * (zoomLevel / oldZoom);

    applyTransform();
    zoomLevelEl.textContent = Math.round(zoomLevel * 100) + '%';
}

zoomInBtn.addEventListener('click', () => setZoom(zoomLevel + ZOOM_STEP));
zoomOutBtn.addEventListener('click', () => setZoom(zoomLevel - ZOOM_STEP));

if (viewResetBtn) {
    viewResetBtn.addEventListener('click', () => {
        zoomLevel = 1;
        panX = 0;
        panY = 0;
        applyTransform();
        zoomLevelEl.textContent = '100%';
    });
}

// Alt çubuktaki yön butonları ile kaydırma
let activePanInterval = null;
function stepPan(dir) {
    const step = 36;
    if (dir === 'left') panX += step;
    if (dir === 'right') panX -= step;
    if (dir === 'up') panY += step;
    if (dir === 'down') panY -= step;
    applyTransform();
}

panBtns.forEach(btn => {
    const dir = btn.dataset.pan;
    btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        stepPan(dir);
        clearInterval(activePanInterval);
        activePanInterval = setInterval(() => stepPan(dir), 90);
    });
    btn.addEventListener('mouseup', () => clearInterval(activePanInterval));
    btn.addEventListener('mouseleave', () => clearInterval(activePanInterval));
});

// Mouse tekerleği ile zoom
workspace.addEventListener('wheel', (e) => {
    if (e.target.closest('#canvas-toolbar')) return;
    if (e.shiftKey || e.altKey) return; // Shift/Alt + Wheel araç boyutlandırır

    e.preventDefault();
    const wsRect = workspace.getBoundingClientRect();
    const pivotX = e.clientX - wsRect.left;
    const pivotY = e.clientY - wsRect.top;
    const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    setZoom(zoomLevel + delta, pivotX, pivotY);
}, { passive: false });

// ==========================================
// Doğrudan Tezgah Sürükleme (Boş Alan Pan) & Araç Sürükleme
// ==========================================
let dragState = null;
let canvasPanState = null;
let lastTouchTime = 0;

function setActiveTargetVessel(vesselId) {
    activeVesselId = vesselId || null;
    if (!workspaceItems) return;
    workspaceItems.querySelectorAll('.workspace-item').forEach(el => {
        const isTarget = Boolean(vesselId && el.id === vesselId && CONTAINER_TOOLS.has(el.dataset.toolId));
        el.classList.toggle('is-active-vessel', isTarget);
    });
}

function selectWorkspaceItem(item) {
    workspaceItems.querySelectorAll('.workspace-item.selected').forEach(el => {
        if (el !== item) el.classList.remove('selected');
    });
    if (item) {
        item.classList.toggle('selected');
        if (item.classList.contains('selected') && CONTAINER_TOOLS.has(item.dataset.toolId)) {
            setActiveTargetVessel(item.id);
        }
    }
}

function clearWorkspaceSelection() {
    workspaceItems.querySelectorAll('.workspace-item.selected').forEach(el => {
        el.classList.remove('selected');
    });
}

workspace.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouchTime < 500) return;
    if (e.target.closest('.item-controls, .item-btn')) return;
    if (e.target.closest('#canvas-toolbar, #reaction-log')) return;

    const item = e.target.closest('.workspace-item');
    if (!item) {
        // Boş tezgah alanına tıklandı -> tezgahı kaydır (pan) veya seçimi kapat
        canvasPanState = {
            startX: e.clientX,
            startY: e.clientY,
            origPanX: panX,
            origPanY: panY,
            moved: false
        };
        workspace.classList.add('panning');
        e.preventDefault();
        return;
    }

    startItemDrag(item, e.clientX, e.clientY);
    e.preventDefault();
});

function startItemDrag(item, clientX, clientY) {
    const wsRect = workspace.getBoundingClientRect();
    const mouseItemX = (clientX - wsRect.left - panX) / zoomLevel;
    const mouseItemY = (clientY - wsRect.top - panY) / zoomLevel;
    const currentLeft = parseFloat(item.style.left) || 0;
    const currentTop = parseFloat(item.style.top) || 0;

    item.classList.remove('separating');
    if (CONTAINER_TOOLS.has(item.dataset.toolId)) {
        setActiveTargetVessel(item.id);
    }

    dragState = {
        el: item,
        startClientX: clientX,
        startClientY: clientY,
        moved: false,
        offsetX: mouseItemX - currentLeft,
        offsetY: mouseItemY - currentTop,
        wsRect: wsRect,
        detachedFromId: null
    };
}

// ==========================================
// Laboratuvar Montaj & Mıknatıs Sistemi (Geniş Tutunma Aralığı ve Kararlı Histerezis)
// ==========================================
const RACK_HOLES_X = [0.20, 0.32, 0.44, 0.56, 0.68, 0.80];

const ASSEMBLY_RULES = [
    // --- 1. SAC AYAĞI (ÜÇAYAK) & ISITMA DÜZENEĞİ ---
    { socket: 'sac-ayagi', plug: 'amyant-tel',      sA: [0.50, 0.28], pA: [0.54, 0.52], zOffset: 2, dist: 65 },
    { socket: 'sac-ayagi', plug: 'ispirto-ocagi',   sA: [0.50, 0.98], pA: [0.46, 0.90], zOffset: 1, dist: 72 },
    { socket: 'sac-ayagi', plug: 'kroze',           sA: [0.50, 0.27], pA: [0.50, 0.90], zOffset: 3, dist: 58 },
    { socket: 'sac-ayagi', plug: 'kapsul',          sA: [0.50, 0.27], pA: [0.50, 0.78], zOffset: 3, dist: 58 },

    // --- 2. AMYANT TEL (ÜZERİNE TÜM ISITILABİLİR KAPLAR) ---
    { socket: 'amyant-tel', plug: 'beherglas',      sA: [0.54, 0.48], pA: [0.50, 0.93], zOffset: 2, dist: 62 },
    { socket: 'amyant-tel', plug: 'erlenmayer',     sA: [0.54, 0.48], pA: [0.50, 0.93], zOffset: 2, dist: 62 },
    { socket: 'amyant-tel', plug: 'cam-balon',      sA: [0.54, 0.48], pA: [0.50, 0.93], zOffset: 2, dist: 62 },
    { socket: 'amyant-tel', plug: 'kroze',          sA: [0.54, 0.48], pA: [0.50, 0.90], zOffset: 2, dist: 58 },
    { socket: 'amyant-tel', plug: 'kapsul',         sA: [0.54, 0.48], pA: [0.50, 0.78], zOffset: 2, dist: 58 },
    { socket: 'amyant-tel', plug: 'saat-cami',      sA: [0.54, 0.48], pA: [0.50, 0.88], zOffset: 2, dist: 58 },

    // --- 3. DESTEK ÇUBUĞU (SPOR) & KISKAÇ ---
    { socket: 'destek-cubugu', plug: 'buret-kiskaci', sA: [0.50, 0.36], pA: [0.18, 0.50], zOffset: 1, dist: 64, slideY: true },
    { socket: 'destek-cubugu', plug: 'ispirto-ocagi', sA: [0.50, 0.88], pA: [0.46, 0.92], zOffset: 1, dist: 64 },

    // --- 4. BÜRET KISKACI (TUTUCU) ---
    { socket: 'buret-kiskaci', plug: 'buret',         sA: [0.80, 0.50], pA: [0.50, 0.44], zOffset: 1, dist: 62 },
    { socket: 'buret-kiskaci', plug: 'erlenmayer',    sA: [0.80, 0.50], pA: [0.50, 0.22], zOffset: 1, dist: 62 },
    { socket: 'buret-kiskaci', plug: 'cam-balon',     sA: [0.80, 0.50], pA: [0.50, 0.24], zOffset: 1, dist: 62 },
    { socket: 'buret-kiskaci', plug: 'deney-tupu',    sA: [0.80, 0.50], pA: [0.50, 0.36], zOffset: 1, dist: 58 },
    { socket: 'buret-kiskaci', plug: 'ayirma-hunisi', sA: [0.80, 0.50], pA: [0.50, 0.38], zOffset: 1, dist: 62 },
    { socket: 'buret-kiskaci', plug: 'termometre',    sA: [0.80, 0.50], pA: [0.50, 0.32], zOffset: 1, dist: 58 },

    // --- 5. PUAR + PİPET UYUMLULUĞU ---
    { socket: 'pipet', plug: 'puar',                  sA: [0.50, 0.05], pA: [0.49, 0.91], zOffset: 1, dist: 58 },

    // --- 6. KAP AĞIZLARI & SIVI/KATI AKTARIMI ---
    // ERLENMAYER AĞZI:
    { socket: 'erlenmayer', plug: 'cam-huni',         sA: [0.50, 0.10], pA: [0.50, 0.86], zOffset: 1, dist: 58 },
    { socket: 'erlenmayer', plug: 'ayirma-hunisi',    sA: [0.50, 0.04], pA: [0.50, 0.94], zOffset: 1, dist: 60 },
    { socket: 'erlenmayer', plug: 'buret',            sA: [0.50, 0.04], pA: [0.50, 0.94], zOffset: 1, dist: 60 },
    { socket: 'erlenmayer', plug: 'pipet',            sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 58 },
    { socket: 'erlenmayer', plug: 'damlalik',         sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'spatul',           sA: [0.50, 0.08], pA: [0.50, 0.82], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'piset',            sA: [0.50, 0.06], pA: [0.68, 0.20], zOffset: 1, dist: 60 },
    { socket: 'erlenmayer', plug: 'termometre',       sA: [0.50, 0.10], pA: [0.50, 0.86], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'ph-kagidi',        sA: [0.50, 0.12], pA: [0.50, 0.85], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'baget',            sA: [0.50, 0.10], pA: [0.50, 0.84], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'beherglas',        sA: [0.50, 0.06], pA: [0.50, 0.88], zOffset: 1, dist: 58 },
    { socket: 'erlenmayer', plug: 'deney-tupu',       sA: [0.50, 0.06], pA: [0.50, 0.85], zOffset: 1, dist: 56 },
    { socket: 'erlenmayer', plug: 'dereceli-silindir',sA: [0.50, 0.06], pA: [0.50, 0.88], zOffset: 1, dist: 58 },

    // BEHERGLAS AĞZI:
    { socket: 'beherglas', plug: 'saat-cami',         sA: [0.52, 0.07], pA: [0.50, 0.88], zOffset: 1, dist: 58 },
    { socket: 'beherglas', plug: 'cam-huni',          sA: [0.52, 0.10], pA: [0.50, 0.86], zOffset: 1, dist: 58 },
    { socket: 'beherglas', plug: 'baget',             sA: [0.52, 0.12], pA: [0.50, 0.84], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'termometre',        sA: [0.52, 0.12], pA: [0.50, 0.86], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'ph-kagidi',         sA: [0.52, 0.14], pA: [0.50, 0.85], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'pipet',             sA: [0.52, 0.07], pA: [0.50, 0.94], zOffset: 1, dist: 58 },
    { socket: 'beherglas', plug: 'damlalik',          sA: [0.52, 0.07], pA: [0.50, 0.94], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'spatul',            sA: [0.52, 0.10], pA: [0.50, 0.82], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'piset',             sA: [0.52, 0.06], pA: [0.68, 0.20], zOffset: 1, dist: 60 },
    { socket: 'beherglas', plug: 'buret',             sA: [0.52, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 60 },
    { socket: 'beherglas', plug: 'ayirma-hunisi',     sA: [0.52, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 60 },
    { socket: 'beherglas', plug: 'erlenmayer',        sA: [0.52, 0.06], pA: [0.50, 0.88], zOffset: 1, dist: 58 },
    { socket: 'beherglas', plug: 'deney-tupu',        sA: [0.52, 0.08], pA: [0.50, 0.85], zOffset: 1, dist: 56 },
    { socket: 'beherglas', plug: 'dereceli-silindir', sA: [0.52, 0.06], pA: [0.50, 0.88], zOffset: 1, dist: 58 },

    // DENEY TÜPÜ AĞZI:
    { socket: 'deney-tupu', plug: 'damlalik',           sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'pipet',              sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'spatul',             sA: [0.50, 0.08], pA: [0.50, 0.82], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'cam-huni',           sA: [0.50, 0.08], pA: [0.50, 0.88], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'termometre',         sA: [0.50, 0.08], pA: [0.50, 0.86], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'ph-kagidi',          sA: [0.50, 0.10], pA: [0.50, 0.85], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'baget',              sA: [0.50, 0.08], pA: [0.50, 0.84], zOffset: 1, dist: 54 },
    { socket: 'deney-tupu', plug: 'deney-tupu-fircasi', sA: [0.50, 0.08], pA: [0.35, 0.65], zOffset: 1, dist: 54 },

    // DERECELİ SİLİNDİR (MEZÜR), BALON JOJE & CAM BALON:
    { socket: 'dereceli-silindir', plug: 'cam-huni',   sA: [0.50, 0.07], pA: [0.50, 0.88], zOffset: 1, dist: 56 },
    { socket: 'dereceli-silindir', plug: 'pipet',      sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 56 },
    { socket: 'dereceli-silindir', plug: 'damlalik',   sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 56 },
    { socket: 'balon-joje',        plug: 'cam-huni',   sA: [0.50, 0.13], pA: [0.50, 0.88], zOffset: 1, dist: 58, opensMouth: true },
    { socket: 'balon-joje',        plug: 'pipet',      sA: [0.50, 0.12], pA: [0.50, 0.94], zOffset: 1, dist: 58, opensMouth: true },
    { socket: 'balon-joje',        plug: 'damlalik',   sA: [0.50, 0.12], pA: [0.50, 0.94], zOffset: 1, dist: 56, opensMouth: true },
    { socket: 'cam-balon',         plug: 'cam-huni',   sA: [0.50, 0.08], pA: [0.50, 0.88], zOffset: 1, dist: 58 },
    { socket: 'cam-balon',         plug: 'termometre', sA: [0.50, 0.08], pA: [0.50, 0.86], zOffset: 1, dist: 58 },
    { socket: 'cam-balon',         plug: 'pipet',      sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 58 },
    { socket: 'cam-balon',         plug: 'damlalik',   sA: [0.50, 0.06], pA: [0.50, 0.94], zOffset: 1, dist: 56 },

    // --- 7. HASSAS TERAZİ (ÜZERİNE TARTILABİLİR KAPLAR) ---
    ...['beherglas', 'erlenmayer', 'dereceli-silindir', 'balon-joje', 'cam-balon',
        'deney-tupu', 'saat-cami', 'kroze', 'kapsul', 'havan', 'ph-kagidi',
        'spatul', 'deney-tupu-sporu'].map(toolId => ({
            socket: 'hassas-terazi',
            plug: toolId,
            sA: [0.50, 0.41],
            pA: [0.50, 0.93],
            zOffset: 1,
            dist: 62,
            isScale: true
        })),

    // --- 8. MAŞALAR (TÜP VE KROZE MAŞASI) ---
    { socket: 'tup-masasi',   plug: 'deney-tupu', sA: [0.80, 0.36], pA: [0.50, 0.48], zOffset: 1, dist: 58 },
    { socket: 'kroze-masasi', plug: 'kroze',      sA: [0.84, 0.50], pA: [0.50, 0.58], zOffset: 1, dist: 58 },
    { socket: 'kroze-masasi', plug: 'kapsul',     sA: [0.84, 0.50], pA: [0.50, 0.58], zOffset: 1, dist: 58 },

    // --- 9. DENEY TÜPÜ SPORU (6 DELİKLİ AHŞAP TÜPLÜK) ---
    ...RACK_HOLES_X.map((holeX, idx) => ({
        socket: 'deney-tupu-sporu',
        plug: 'deney-tupu',
        sA: [holeX, 0.72],
        pA: [0.50, 0.93],
        zOffset: 1,
        dist: 48,
        rackHoleIndex: idx
    })),

    // --- 10. SAAT CAMI (ÜZERİNE TEST MADDELERİ) ---
    { socket: 'saat-cami', plug: 'ph-kagidi', sA: [0.50, 0.72], pA: [0.50, 0.85], zOffset: 1, dist: 54 },
    { socket: 'saat-cami', plug: 'damlalik',  sA: [0.50, 0.68], pA: [0.50, 0.94], zOffset: 1, dist: 54 },
    { socket: 'saat-cami', plug: 'spatul',    sA: [0.50, 0.70], pA: [0.50, 0.80], zOffset: 1, dist: 54 },

    // --- 11. HAVAN (ÖĞÜTME VE AKTARMA) ---
    { socket: 'havan', plug: 'baget',  sA: [0.46, 0.48], pA: [0.50, 0.84], zOffset: 1, dist: 54 },
    { socket: 'havan', plug: 'spatul', sA: [0.46, 0.48], pA: [0.50, 0.80], zOffset: 1, dist: 54 },

    // --- 12. pH KAĞIDI ETKİLEŞİMİ ---
    { socket: 'ph-kagidi', plug: 'damlalik', sA: [0.50, 0.35], pA: [0.50, 0.94], zOffset: 1, dist: 50 },
    { socket: 'ph-kagidi', plug: 'baget',    sA: [0.50, 0.35], pA: [0.50, 0.84], zOffset: 1, dist: 50 },
];

let zCounter = 20;

// Tüm çocuk ve torunları özyinelemeli topla
function getAllDescendants(parentId) {
    const list = [];
    const directChildren = [...workspaceItems.querySelectorAll(`.workspace-item[data-attached-to="${parentId}"]`)];
    for (const child of directChildren) {
        list.push(child);
        list.push(...getAllDescendants(child.id));
    }
    return list;
}

// Deney tüpü sporu delik maskesi ve balon joje tıpa görünümü gibi görsel uyum güncellemeleri
function updateAttachmentVisuals() {
    const allItems = [...workspaceItems.querySelectorAll('.workspace-item')];

    allItems.forEach(item => {
        item.classList.remove('mouth-open', 'has-connections');
        item.style.webkitMaskImage = '';
        item.style.maskImage = '';
    });

    allItems.forEach(child => {
        const parentId = child.dataset.attachedTo;
        if (!parentId) return;
        const parent = document.getElementById(parentId);
        if (!parent) return;

        parent.classList.add('has-connections');

        const parentTool = parent.dataset.toolId;
        const childTool = child.dataset.toolId;

        if (parentTool === 'balon-joje' || parentTool === 'ayirma-hunisi') {
            parent.classList.add('mouth-open');
        }

        // Deney tüpü sporu içindeki deney tüpü: temiz katman hizalaması (gradyan maske yok)
        if (parentTool === 'deney-tupu-sporu' && childTool === 'deney-tupu') {
            child.style.webkitMaskImage = '';
            child.style.maskImage = '';
        }
    });
}

// Katman (z-index) hiyerarşisini ağaç boyunca tutarlı güncelle
function syncAssemblyZIndices(rootEl) {
    if (!rootEl) return;
    let root = rootEl;
    const visited = new Set([root.id]);
    while (root.dataset.attachedTo) {
        const p = document.getElementById(root.dataset.attachedTo);
        if (!p || visited.has(p.id)) break;
        visited.add(p.id);
        root = p;
    }

    const baseZ = ++zCounter;
    root.style.zIndex = baseZ;

    function assignChildrenZ(parentEl, parentZ) {
        const children = [...workspaceItems.querySelectorAll(`.workspace-item[data-attached-to="${parentEl.id}"]`)];
        children.forEach(ch => {
            const offset = parseInt(ch.dataset.zOffset, 10) || 1;
            const chZ = parentZ + offset;
            ch.style.zIndex = chZ;
            zCounter = Math.max(zCounter, chZ);
            assignChildrenZ(ch, chZ);
        });
    }

    assignChildrenZ(root, baseZ);
}

// Mıknatıs eşleşmesi ara (extraRange: tutunmuş durumdayken ayrılma eşiği için ek tolerans)
function findAssemblySnap(el, left, top, ignoreTargetId, extraRange = 0) {
    const elId = el.dataset.toolId;
    const elW = el.offsetWidth;
    const elH = el.offsetHeight;

    let best = null;

    workspaceItems.querySelectorAll('.workspace-item').forEach(other => {
        if (other === el) return;
        if (other.id === ignoreTargetId) return;
        if (getAllDescendants(el.id).includes(other)) return;

        const otherId = other.dataset.toolId;
        const otherW = other.offsetWidth;
        const otherH = other.offsetHeight;
        const otherLeft = parseFloat(other.style.left) || 0;
        const otherTop = parseFloat(other.style.top) || 0;

        for (const rule of ASSEMBLY_RULES) {
            if (rule.plug === elId && rule.socket === otherId) {
                if (rule.rackHoleIndex !== undefined) {
                    const holeOccupied = workspaceItems.querySelector(
                        `.workspace-item[data-attached-to="${other.id}"][data-rack-hole="${rule.rackHoleIndex}"]`
                    );
                    if (holeOccupied && holeOccupied !== el) continue;
                }

                let targetSocketY = otherTop + otherH * rule.sA[1];
                if (rule.slideY) {
                    const curPlugY = top + elH * rule.pA[1];
                    const minY = otherTop + otherH * 0.14;
                    const maxY = otherTop + otherH * 0.72;
                    targetSocketY = Math.max(minY, Math.min(maxY, curPlugY));
                }

                const sX = otherLeft + otherW * rule.sA[0];
                const sY = targetSocketY;

                const pX = left + elW * rule.pA[0];
                const pY = top + elH * rule.pA[1];

                const dx = sX - pX;
                const dy = sY - pY;
                const dist = Math.hypot(dx, dy);
                const maxRange = (rule.dist || 58) + extraRange;

                if (dist <= maxRange && (!best || dist < best.dist)) {
                    best = {
                        dist,
                        rule,
                        target: other,
                        left: left + dx,
                        top: top + dy,
                        dx,
                        dy,
                        zOffset: rule.zOffset || 1,
                        isScale: rule.isScale,
                        rackHoleIndex: rule.rackHoleIndex
                    };
                }
            }
        }
    });

    return best;
}

function clearSnapHighlights() {
    workspaceItems.querySelectorAll('.snap-target').forEach(n => n.classList.remove('snap-target'));
}

// Terazi ekranı ağırlık simülasyonu
const TOOL_WEIGHTS = {
    'beherglas': '124.50',
    'erlenmayer': '98.20',
    'dereceli-silindir': '142.10',
    'balon-joje': '115.30',
    'cam-balon': '160.80',
    'deney-tupu': '14.60',
    'saat-cami': '28.40',
    'kroze': '34.15',
    'kapsul': '46.70',
    'havan': '310.50',
    'ph-kagidi': '0.15',
    'spatul': '18.30',
    'deney-tupu-sporu': '210.00'
};

function updateScaleDisplay(scaleEl) {
    if (!scaleEl || scaleEl.dataset.toolId !== 'hassas-terazi') return;
    const placed = workspaceItems.querySelector(`[data-attached-to="${scaleEl.id}"]`);
    const textEl = scaleEl.querySelector('text[letter-spacing="1"]');
    if (textEl) {
        if (!placed) {
            textEl.textContent = '0.00';
            return;
        }
        const tare = parseFloat(TOOL_WEIGHTS[placed.dataset.toolId] || '45.00');
        let contentMass = 0;
        const vessel = vesselStates.get(placed.id);
        if (vessel) {
            if (typeof vessel.total_mass_g === 'number') {
                contentMass = vessel.total_mass_g;
            } else if (Array.isArray(vessel.contents)) {
                contentMass = vessel.contents.reduce((sum, m) => sum + (m.mass || 0), 0);
            }
        }
        textEl.textContent = (tare + contentMass).toFixed(2);
    }
}

// Seçili aracın bağlantısını ayır — SADECE seçili/tutulan cisim hareket eder, diğeri sabit kalır
function separateItemConnections(item) {
    if (!item) return;

    if (item.dataset.attachedTo) {
        const parent = document.getElementById(item.dataset.attachedTo);
        delete item.dataset.attachedTo;
        delete item.dataset.zOffset;
        delete item.dataset.rackHole;
        item.classList.remove('snapped');

        if (parent) {
            const itemCenter = {
                x: (parseFloat(item.style.left) || 0) + item.offsetWidth / 2,
                y: (parseFloat(item.style.top) || 0) + item.offsetHeight / 2
            };
            const pCenter = {
                x: (parseFloat(parent.style.left) || 0) + parent.offsetWidth / 2,
                y: (parseFloat(parent.style.top) || 0) + parent.offsetHeight / 2
            };
            let dx = itemCenter.x - pCenter.x;
            let dy = itemCenter.y - pCenter.y;
            if (Math.hypot(dx, dy) < 2) { dy = -1; }
            const len = Math.hypot(dx, dy);

            // Sadece tıklanan/tutulan cisim dışarı doğru hareket eder, parent sabit kalır
            item.classList.add('separating');
            item.style.left = Math.round((parseFloat(item.style.left) || 0) + (dx / len) * 32) + 'px';
            item.style.top = Math.round((parseFloat(item.style.top) || 0) + (dy / len) * 32) + 'px';

            updateScaleDisplay(parent);
            setTimeout(() => {
                item.classList.remove('separating');
            }, 220);
        }
    } else {
        // Eğer ebeveyn seçiliyse ve bağlı alt elemanları varsa, bağlantıyı çöz ve sadece seçili ebeveyni hafifçe çek
        const attachedChildren = [...workspaceItems.querySelectorAll(`.workspace-item[data-attached-to="${item.id}"]`)];
        if (attachedChildren.length > 0) {
            attachedChildren.forEach(ch => {
                delete ch.dataset.attachedTo;
                delete ch.dataset.zOffset;
                delete ch.dataset.rackHole;
                ch.classList.remove('snapped');
            });
            item.classList.add('separating');
            item.style.left = Math.round((parseFloat(item.style.left) || 0) - 28) + 'px';
            setTimeout(() => item.classList.remove('separating'), 220);
        }
    }

    updateScaleDisplay(item);
    updateAttachmentVisuals();
}

function updateDrag(clientX, clientY) {
    const el = dragState.el;

    if (!dragState.moved) {
        const moveDist = Math.hypot(clientX - dragState.startClientX, clientY - dragState.startClientY);
        if (moveDist < 6) return; // Akıllı tahtada tıklama (tap) ile sürüklemeyi ayırt et
        dragState.moved = true;
        el.classList.add('dragging');
        dragState.startLeft = parseFloat(el.style.left) || 0;
        dragState.startTop = parseFloat(el.style.top) || 0;
        dragState.companions = getAllDescendants(el.id).map(n => ({
            el: n,
            l: parseFloat(n.style.left) || 0,
            t: parseFloat(n.style.top) || 0
        }));
    }

    const mx = (clientX - dragState.wsRect.left - panX) / zoomLevel;
    const my = (clientY - dragState.wsRect.top - panY) / zoomLevel;

    let rawLeft = mx - dragState.offsetX;
    let rawTop = my - dragState.offsetY;

    clearSnapHighlights();

    const currentParentId = el.dataset.attachedTo;

    // Eğer bir cisme tutunmuş durumdaysa: geniş histerezis aralığı (BREAK_EXTRA = 28px) ile çık-gir yapmasını önle
    if (currentParentId) {
        const snap = findAssemblySnap(el, rawLeft, rawTop, null, 28);

        if (snap && snap.target.id === currentParentId) {
            const pullX = rawLeft - snap.left;
            const pullY = rawTop - snap.top;
            const pullDist = Math.hypot(pullX, pullY);

            // İlk 42px içinde tamamen sabit tut, 42px sonrasında hafif esneyerek ayrılma hissiyatı ver
            if (pullDist <= 42) {
                rawLeft = snap.left;
                rawTop = snap.top;
            } else {
                const factor = ((pullDist - 42) / pullDist) * 0.28;
                rawLeft = snap.left + pullX * factor;
                rawTop = snap.top + pullY * factor;
            }
            snap.target.classList.add('snap-target');
        } else {
            // Ayrılma eşiği aşıldı -> SADECE tutulan cisim ayrılır ve hareket eder, diğer cisim (oldParent) sabit kalır!
            const oldParent = document.getElementById(currentParentId);
            delete el.dataset.attachedTo;
            delete el.dataset.zOffset;
            delete el.dataset.rackHole;
            el.classList.remove('snapped');

            if (oldParent) {
                updateScaleDisplay(oldParent);
            }

            // Kullanıcı yeterince uzaklaşana kadar aynı hedefe tekrar yapışmasını engelle (çık-gir önleyici)
            dragState.detachedFromId = currentParentId;
            updateAttachmentVisuals();
        }
    } else {
        // Eğer az önce ayrıldığı hedeften yeterince uzaklaştıysa kilidi kaldır
        if (dragState.detachedFromId) {
            const checkSnap = findAssemblySnap(el, rawLeft, rawTop, null, 32);
            if (!checkSnap || checkSnap.target.id !== dragState.detachedFromId) {
                dragState.detachedFromId = null;
            }
        }

        // Serbest sürüklenirken geniş tutunma aralığı içinde soket ara
        const snap = findAssemblySnap(el, rawLeft, rawTop, dragState.detachedFromId, 0);
        if (snap) {
            rawLeft = snap.left;
            rawTop = snap.top;
            snap.target.classList.add('snap-target');
            el.dataset.attachedTo = snap.target.id;
            el.dataset.zOffset = snap.zOffset;
            if (snap.rackHoleIndex !== undefined) {
                el.dataset.rackHole = snap.rackHoleIndex;
            } else {
                delete el.dataset.rackHole;
            }
            el.classList.add('snapped');
            if (snap.isScale) updateScaleDisplay(snap.target);
            handleSnapChemicalInteraction(el, snap.target);
            updateAttachmentVisuals();
        }
    }

    el.style.left = rawLeft + 'px';
    el.style.top = rawTop + 'px';

    // Bağlı alt elemanları aynı fark kadar taşı
    const ddx = rawLeft - dragState.startLeft;
    const ddy = rawTop - dragState.startTop;
    dragState.companions.forEach(c => {
        c.el.style.left = (c.l + ddx) + 'px';
        c.el.style.top = (c.t + ddy) + 'px';
    });
}

function finishDrag() {
    if (canvasPanState) {
        if (!canvasPanState.moved) {
            // Boş alana tıklandı -> açık olan araç menüsünü kapat
            clearWorkspaceSelection();
        }
        canvasPanState = null;
        workspace.classList.remove('panning');
    }

    if (!dragState) return;
    const el = dragState.el;
    const wasMoved = dragState.moved;
    el.classList.remove('dragging');

    if (!wasMoved) {
        // Sürüklenmedi, üzerine tıklandı (akıllı tahta dokunuşu) -> aracın menüsünü aç/kapat
        selectWorkspaceItem(el);
    }

    syncAssemblyZIndices(el);
    updateAttachmentVisuals();
    clearSnapHighlights();
    dragState = null;
    wakeSimulationLoop();
}

let pointerMoveRafId = null;
let pendingPointerCoords = null;
let pinchState = null;

function flushPointerFrame() {
    pointerMoveRafId = null;
    if (!pendingPointerCoords) return;
    const t0 = performance.now();
    const { x, y } = pendingPointerCoords;
    pendingPointerCoords = null;

    if (canvasPanState) {
        const dist = Math.hypot(x - canvasPanState.startX, y - canvasPanState.startY);
        if (dist >= 5) canvasPanState.moved = true;
        if (canvasPanState.moved) {
            panX = canvasPanState.origPanX + (x - canvasPanState.startX);
            panY = canvasPanState.origPanY + (y - canvasPanState.startY);
            applyTransform();
        }
    } else if (dragState) {
        updateDrag(x, y);
    }

    if (window.KimyOpiaPerf) {
        window.KimyOpiaPerf.recordFrame(performance.now() - t0 + 8);
    }
}

function schedulePointerFrame(x, y) {
    pendingPointerCoords = { x, y };
    if (pointerMoveRafId === null) {
        pointerMoveRafId = requestAnimationFrame(flushPointerFrame);
    }
}

document.addEventListener('mousemove', (e) => {
    if (!canvasPanState && !dragState) return;
    schedulePointerFrame(e.clientX, e.clientY);
    e.preventDefault();
});

document.addEventListener('mouseup', finishDrag);

// Touch sürükleme ve akıllı tahta dokunma desteği
workspace.addEventListener('touchstart', (e) => {
    lastTouchTime = Date.now();
    if (e.target.closest('.item-controls, .item-btn')) return;
    if (e.target.closest('#canvas-toolbar') || e.target.closest('#reaction-log')) return;

    if (e.touches.length === 2) {
        dragState = null;
        canvasPanState = null;
        workspace.classList.remove('panning');
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const wsRect = workspace.getBoundingClientRect();
        pinchState = {
            dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
            zoom: zoomLevel,
            pivotX: ((t1.clientX + t2.clientX) * 0.5) - wsRect.left,
            pivotY: ((t1.clientY + t2.clientY) * 0.5) - wsRect.top,
        };
        return;
    }

    const touch = e.touches[0];
    const item = e.target.closest('.workspace-item');
    if (!item) {
        canvasPanState = {
            startX: touch.clientX,
            startY: touch.clientY,
            origPanX: panX,
            origPanY: panY,
            moved: false
        };
        workspace.classList.add('panning');
        return;
    }

    startItemDrag(item, touch.clientX, touch.clientY);
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    if (pinchState && e.touches.length === 2) {
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        if (pinchState.dist > 10) {
            setZoom(pinchState.zoom * (dist / pinchState.dist), pinchState.pivotX, pinchState.pivotY);
        }
        e.preventDefault();
        return;
    }
    if ((!canvasPanState && !dragState) || e.touches.length === 0) return;
    const touch = e.touches[0];
    schedulePointerFrame(touch.clientX, touch.clientY);
    e.preventDefault();
}, { passive: false });

document.addEventListener('touchend', (e) => {
    lastTouchTime = Date.now();
    if (e.touches.length < 2) {
        pinchState = null;
    }
    if (e.touches.length === 0) {
        finishDrag();
    }
});

// ==========================================
// Dengeli Laboratuvar Boyutlandırması
// Hiçbiri aşırı büyük veya aşırı küçük olmayacak şekilde dengelenmiş oranlar
// ==========================================
const TOOL_BASE_SIZES = {
    // Standlar ve Düzenek Tabanları (112px - 128px)
    'destek-cubugu':      128,
    'buret':              122,
    'sac-ayagi':          122,
    'deney-tupu-sporu':   118,
    'hassas-terazi':      112,

    // Ana Kaplar ve Ölçüm Araçları (92px - 106px)
    'ayirma-hunisi':      106,
    'dereceli-silindir':  102,
    'balon-joje':         100,
    'pipet':              98,
    'cam-balon':          96,
    'beherglas':          95,
    'erlenmayer':         95,
    'piset':              95,
    'amyant-tel':         98,
    'termometre':         92,

    // Orta ve Yardımcı Araçlar (74px - 88px)
    'havan':              88,
    'ispirto-ocagi':      86,
    'kroze-masasi':       86,
    'tup-masasi':         84,
    'baget':              84,
    'buret-kiskaci':      82,
    'spatul':             82,
    'deney-tupu-fircasi': 82,
    'deney-tupu':         78,
    'kapsul':             78,
    'saat-cami':          78,
    'cam-huni':           76,
    'damlalik':           76,
    'kroze':              74,
    'ph-kagidi':          74,
    'puar':               64
};

function getItemSize(toolId, volume) {
    const base = TOOL_BASE_SIZES[toolId] || 92;
    const tool = TOOLS.find(t => t.id === toolId);
    if (!volume || volume <= 0 || !tool || !tool.defaultVolume) return base;

    // Varsayılan hacimde tam base boyutu verir, hacim değişiminde oranı bozmadan yumuşak ölçekler
    const ratio = Math.max(0.25, Math.min(4, volume / tool.defaultVolume));
    const factor = Math.pow(ratio, 0.11);
    return Math.round(base * factor);
}

// Araç Boyutunu Değiştirme (+ / -)
function changeItemSize(item, delta) {
    if (!item) return;
    const curSize = parseFloat(item.style.width) || 92;
    const newSize = Math.max(48, Math.min(240, Math.round(curSize + delta)));
    item.style.width = newSize + 'px';
    const visual = item.querySelector('.tool-img, svg');
    if (visual) {
        visual.setAttribute('width', newSize);
        visual.setAttribute('height', newSize);
    }
    updateAttachmentVisuals();
}

// ==========================================
// Yeni Öğe Konumu — Daima Görünen Alanın İçine Ekle
// ==========================================
function getNextItemPosition(itemSize = 96) {
    const wsRect = workspace.getBoundingClientRect();
    const padLeft = 24;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 58; // Alt araç çubuğu için güvenli boşluk

    // Görünen alanın item uzayındaki (workspaceItems) sınırları
    const minX = (padLeft - panX) / zoomLevel;
    const maxX = (wsRect.width - padRight - panX) / zoomLevel - itemSize;
    const minY = (padTop - panY) / zoomLevel;
    const maxY = (wsRect.height - padBottom - panY) / zoomLevel - itemSize;

    const visCenterX = (wsRect.width / 2 - panX) / zoomLevel - itemSize / 2;
    const visCenterY = ((wsRect.height - padBottom) / 2 - panY) / zoomLevel - itemSize / 2;

    // Görünen alan içindeki mevcut araçları kontrol ederek üst üste binmeyen bir nokta seç
    const existing = [...workspaceItems.querySelectorAll('.workspace-item')].map(el => ({
        x: parseFloat(el.style.left) || 0,
        y: parseFloat(el.style.top) || 0
    }));

    const stepX = Math.min(115, Math.max(60, (maxX - minX) / 4));
    const stepY = Math.min(115, Math.max(60, (maxY - minY) / 3));

    const offsets = [
        [0, 0],
        [-1, 0], [1, 0],
        [0, -1], [0, 1],
        [-1, -1], [1, -1], [-1, 1], [1, 1],
        [-2, 0], [2, 0], [-2, -1], [2, -1], [-2, 1], [2, 1]
    ];

    let chosenX = visCenterX;
    let chosenY = visCenterY;
    let foundFree = false;

    for (const [ox, oy] of offsets) {
        const candX = visCenterX + ox * stepX;
        const candY = visCenterY + oy * stepY;

        // Aday nokta görünen sınırların içinde mi?
        if (maxX >= minX && (candX < minX || candX > maxX)) continue;
        if (maxY >= minY && (candY < minY || candY > maxY)) continue;

        const overlaps = existing.some(pos => Math.hypot(pos.x - candX, pos.y - candY) < 48);
        if (!overlaps) {
            chosenX = candX;
            chosenY = candY;
            foundFree = true;
            break;
        }
    }

    if (!foundFree) {
        // Tüm aday noktalar doluysa merkez etrafında küçük dairesel kaydırma uygula
        const angle = (workspaceItemCounter * 1.35) % (Math.PI * 2);
        const radius = 24 + (workspaceItemCounter % 4) * 18;
        chosenX = visCenterX + Math.cos(angle) * radius;
        chosenY = visCenterY + Math.sin(angle) * radius;
    }

    // Her koşulda görünen alanın içine sıkıca sınırla (clamp)
    const finalX = maxX >= minX
        ? Math.max(minX, Math.min(maxX, chosenX))
        : (minX + maxX) / 2;
    const finalY = maxY >= minY
        ? Math.max(minY, Math.min(maxY, chosenY))
        : (minY + maxY) / 2;

    return {
        x: Math.round(finalX),
        y: Math.round(finalY)
    };
}

// ==========================================
// Araç Görseli (PNG varsa PNG, yoksa SVG)
// ==========================================
function hasToolImage(toolId) {
    return !!(window.TOOL_IMAGES && window.TOOL_IMAGES.has(toolId));
}

function getToolVisualHTML(tool, size) {
    const sizeAttr = size ? ` width="${size}" height="${size}"` : '';
    if (hasToolImage(tool.id)) {
        return `<img class="tool-img" src="assets/tools/${tool.id}.png" alt="${tool.name}"${sizeAttr} draggable="false" loading="lazy" decoding="async">`;
    }
    return `<svg viewBox="0 0 100 100"${sizeAttr} fill="none" xmlns="http://www.w3.org/2000/svg">${getToolSVG(tool.id)}</svg>`;
}

// ==========================================
// Araç Kartı HTML Üreticisi (Panel)
// ==========================================
function createToolCardHTML(tool) {
    const volumeSection = tool.hasVolume ? `
        <div class="volume-input-wrapper">
            <div class="volume-display focused" id="vol-display-${tool.id}">${tool.defaultVolume}</div>
            <span class="volume-unit">${tool.unit}</span>
        </div>
        <div class="numpad">
            <button class="numpad-btn" data-val="7">7</button>
            <button class="numpad-btn" data-val="8">8</button>
            <button class="numpad-btn" data-val="9">9</button>
            <button class="numpad-btn" data-val="4">4</button>
            <button class="numpad-btn" data-val="5">5</button>
            <button class="numpad-btn" data-val="6">6</button>
            <button class="numpad-btn" data-val="1">1</button>
            <button class="numpad-btn" data-val="2">2</button>
            <button class="numpad-btn" data-val="3">3</button>
            <button class="numpad-btn numpad-dot" data-val=".">.</button>
            <button class="numpad-btn" data-val="0">0</button>
            <button class="numpad-btn numpad-delete" data-val="del">⌫</button>
        </div>
    ` : '';

    return `
        <div class="tool-card" data-tool-id="${tool.id}" id="card-${tool.id}">
            <div class="tool-visual">
                ${getToolVisualHTML(tool)}
            </div>
            <div class="tool-label">
                <div class="tool-name">${tool.name}</div>
                <div class="tool-desc">${tool.desc || ''}</div>
            </div>
            <div class="tool-expand-body ${!tool.hasVolume ? 'no-volume' : ''}">
                ${volumeSection}
                <div class="tool-actions">
                    <button class="btn-add" data-add-tool="${tool.id}">Tezgaha Ekle</button>
                    <button class="btn-cancel" data-cancel-tool="${tool.id}" aria-label="İptal">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                            <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// Araç Listesini Render Et
// ==========================================
function renderToolsList(filter = '') {
    const normalizedFilter = normalizeText(filter);
    const filtered = TOOLS.filter(t => {
        if (!normalizedFilter) return true;
        return normalizeText(t.name).includes(normalizedFilter) ||
               normalizeText(t.category).includes(normalizedFilter) ||
               normalizeText(t.desc || '').includes(normalizedFilter);
    });

    if (filtered.length === 0) {
        toolsList.innerHTML = `
            <div class="no-results">
                <p>"${escapeHTML(filter)}" için eşleşen araç bulunamadı.</p>
            </div>
        `;
        return;
    }

    const cardsHTML = filtered.map(t => createToolCardHTML(t)).join('');
    toolsList.innerHTML = `<div class="tools-grid">${cardsHTML}</div>`;

    if (expandedCardId && filtered.find(t => t.id === expandedCardId)) {
        const card = document.getElementById(`card-${expandedCardId}`);
        if (card) {
            card.classList.add('expanded');
            const tool = TOOLS.find(t => t.id === expandedCardId);
            if (tool && tool.hasVolume) {
                const display = document.getElementById(`vol-display-${expandedCardId}`);
                if (display) {
                    display.textContent = currentVolumeValue || tool.defaultVolume;
                }
            }
        }
    }
}

// ==========================================
// Türkçe ve Kimyasal Formül Arama Normalizasyonu
// ("NaCl", "H2SO4", "H₂SO₄", "Sodyum Klorür", "Sofra Tuzu" hepsini eşleştirir)
// ==========================================
function normalizeText(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/₀/g, '0').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4')
        .replace(/₅/g, '5').replace(/₆/g, '6').replace(/₇/g, '7').replace(/₈/g, '8').replace(/₉/g, '9')
        .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u')
        .replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g')
        .replace(/İ/g, 'i').replace(/Ö/g, 'o').replace(/Ü/g, 'u')
        .replace(/Ş/g, 's').replace(/Ç/g, 'c').replace(/Ğ/g, 'g');
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ==========================================
// Kimyasal Maddeler Sekmesi (25 MEB Müfredat Maddesi)
// ==========================================
const STATE_LABELS = {
    SOLID: 'KATI',
    LIQUID: 'SIVI',
    AQUEOUS: 'ÇÖZELTİ',
    GAS: 'GAZ',
    PLASMA: 'PLAZMA'
};

function getSubstanceUnit(sub) {
    return sub.state === 'SOLID' ? 'g' : 'mL';
}

function getDefaultSubstanceAmount(sub) {
    if (sub.state === 'SOLID') return 5;
    if (sub.state === 'GAS') return 30;
    return 40;
}

function getActiveTargetVesselElement() {
    // 1. Seçili olan kap varsa onu döndür
    const selected = workspaceItems.querySelector('.workspace-item.selected');
    if (selected && CONTAINER_TOOLS.has(selected.dataset.toolId)) {
        return selected;
    }
    // 2. Son tıklanan/etkileşime girilen aktif kap hala tezgahtaysa onu döndür
    if (activeVesselId) {
        const activeEl = document.getElementById(activeVesselId);
        if (activeEl && CONTAINER_TOOLS.has(activeEl.dataset.toolId)) {
            return activeEl;
        }
    }
    // 3. Tezgahtaki en son eklenen ana kabı bul
    const allContainers = [...workspaceItems.querySelectorAll('.workspace-item')].filter(
        el => CONTAINER_TOOLS.has(el.dataset.toolId) && el.dataset.toolId !== 'piset'
    );
    return allContainers.length > 0 ? allContainers[allContainers.length - 1] : null;
}

function getTargetVesselHintText() {
    const targetEl = getActiveTargetVesselElement();
    if (!targetEl) {
        return 'Hedef: Otomatik 250 mL Beherglas oluşturulacak';
    }
    const tool = TOOLS.find(t => t.id === targetEl.dataset.toolId);
    return `Hedef Kap: ${tool ? tool.name : targetEl.dataset.toolId}`;
}

function createSubstanceCardHTML(sub) {
    const unit = getSubstanceUnit(sub);
    const defaultAmt = getDefaultSubstanceAmount(sub);
    const phText = (sub.pH !== null && sub.pH !== undefined) ? `pH:${sub.pH}` : 'pH:-';
    const acidBaseText = sub.acidBaseType || STATE_LABELS[sub.state] || '';
    const densityText = `d:${sub.density}`;
    const commonName = sub.commonName || sub.name;
    const systematicName = sub.systematicName || sub.formula;
    const formulaStr = sub.formula || sub.id;
    const formulaSizeClass = formulaStr.length >= 6 ? 'long-formula' : '';

    return `
        <div class="tool-card substance-card" data-substance-id="${sub.id}" id="sub-card-${sub.id}">
            <div class="substance-card-header">
                <div class="substance-top-bar">
                    <span class="sub-top-item sub-top-ph">${escapeHTML(phText)}</span>
                    <span class="sub-top-item sub-top-type">${escapeHTML(acidBaseText)}</span>
                    <span class="sub-top-item sub-top-density">${escapeHTML(densityText)}</span>
                </div>
                <div class="substance-formula-hero ${formulaSizeClass}">${escapeHTML(formulaStr)}</div>
                <div class="substance-names">
                    <div class="substance-common-name">${escapeHTML(commonName)}</div>
                    <div class="substance-systematic-name">${escapeHTML(systematicName)}</div>
                </div>
            </div>
            <div class="tool-expand-body">
                <div class="substance-desc-box">
                    <div class="substance-desc-title">Açıklama</div>
                    <div class="substance-desc-text">${escapeHTML(sub.desc || '')}</div>
                </div>
                <div class="substance-keypad-box">
                    <div class="target-vessel-hint" id="sub-hint-${sub.id}">${getTargetVesselHintText()}</div>
                    <div class="volume-input-wrapper">
                        <div class="volume-display focused" id="sub-amt-display-${sub.id}">${defaultAmt}</div>
                        <span class="volume-unit">${unit}</span>
                    </div>
                    <div class="numpad">
                        <button class="numpad-btn" data-sub-val="7">7</button>
                        <button class="numpad-btn" data-sub-val="8">8</button>
                        <button class="numpad-btn" data-sub-val="9">9</button>
                        <button class="numpad-btn" data-sub-val="4">4</button>
                        <button class="numpad-btn" data-sub-val="5">5</button>
                        <button class="numpad-btn" data-sub-val="6">6</button>
                        <button class="numpad-btn" data-sub-val="1">1</button>
                        <button class="numpad-btn" data-sub-val="2">2</button>
                        <button class="numpad-btn" data-sub-val="3">3</button>
                        <button class="numpad-btn numpad-dot" data-sub-val=".">.</button>
                        <button class="numpad-btn" data-sub-val="0">0</button>
                        <button class="numpad-btn numpad-delete" data-sub-val="del">⌫</button>
                    </div>
                    <div class="tool-actions">
                        <button class="btn-add" data-add-substance="${sub.id}">Kaba Ekle</button>
                        <button class="btn-cancel" data-cancel-substance="${sub.id}" aria-label="İptal">
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

let activeSubstanceCategory = 'Tümü';

function renderSubstancesList(filter = '') {
    if (!substancesList || !window.MaterialRegistry) return;
    const normalizedFilter = normalizeText(filter);
    const allMaterials = MaterialRegistry.getCurriculumMaterials();

    // Maddelerin tags dizisindeki ilk etikete (tags[0]) göre 6 ana kategoriyi otomatik çıkar
    const categoryOrder = [];
    allMaterials.forEach(sub => {
        const firstTag = (Array.isArray(sub.tags) && sub.tags[0]) ? sub.tags[0] : (sub.category || 'Genel');
        if (!categoryOrder.includes(firstTag)) categoryOrder.push(firstTag);
    });

    const filtered = allMaterials.filter(sub => {
        const primaryCat = (Array.isArray(sub.tags) && sub.tags[0]) ? sub.tags[0] : (sub.category || 'Genel');
        if (!normalizedFilter && activeSubstanceCategory !== 'Tümü' && primaryCat !== activeSubstanceCategory) {
            return false;
        }
        if (!normalizedFilter) return true;
        return normalizeText(sub.name).includes(normalizedFilter) ||
               normalizeText(sub.commonName || '').includes(normalizedFilter) ||
               normalizeText(sub.systematicName || '').includes(normalizedFilter) ||
               normalizeText(sub.formula || '').includes(normalizedFilter) ||
               normalizeText(sub.asciiFormula || '').includes(normalizedFilter) ||
               normalizeText(sub.acidBaseType || '').includes(normalizedFilter) ||
               normalizeText(primaryCat).includes(normalizedFilter) ||
               normalizeText(sub.desc || '').includes(normalizedFilter) ||
               (Array.isArray(sub.searchAliases) && sub.searchAliases.some(a => normalizeText(a).includes(normalizedFilter))) ||
               sub.tags.some(tag => normalizeText(tag).includes(normalizedFilter));
    });

    // Kategori filtreleme menüsü (Asit, Baz, Metal, Su, Tuz ve Oksitler, Alkoller, Gazlar)
    let filterBarHTML = `<div class="substance-category-filter-bar" role="tablist" aria-label="Kimyasal madde kategorileri">`;
    filterBarHTML += `<button type="button" class="sub-cat-pill ${activeSubstanceCategory === 'Tümü' ? 'active' : ''}" data-sub-cat="Tümü">Tümü (${allMaterials.length})</button>`;
    for (const catName of categoryOrder) {
        const count = allMaterials.filter(m => ((m.tags && m.tags[0]) || m.category) === catName).length;
        const isActive = activeSubstanceCategory === catName;
        filterBarHTML += `<button type="button" class="sub-cat-pill ${isActive ? 'active' : ''}" data-sub-cat="${escapeHTML(catName)}">${escapeHTML(catName)} (${count})</button>`;
    }
    filterBarHTML += `</div>`;

    if (filtered.length === 0) {
        substancesList.innerHTML = filterBarHTML + `
            <div class="no-results">
                <p>"${escapeHTML(filter)}" için eşleşen kimyasal madde bulunamadı.</p>
            </div>
        `;
        return;
    }

    // Maddelerin tags dizisindeki ilk etikete (tags[0]) göre otomatik grupla
    const groups = new Map();
    filtered.forEach(sub => {
        const cat = (Array.isArray(sub.tags) && sub.tags[0]) ? sub.tags[0] : (sub.category || 'Diğer Kimyasallar');
        if (!groups.has(cat)) groups.set(cat, []);
        groups.get(cat).push(sub);
    });

    let html = filterBarHTML + '<div class="tools-grid">';
    for (const [catName, items] of groups.entries()) {
        html += `<div class="substance-category-title">${escapeHTML(catName)} <span class="cat-count-badge">${items.length}</span></div>`;
        html += items.map(s => createSubstanceCardHTML(s)).join('');
    }
    html += '</div>';

    substancesList.innerHTML = html;

    if (expandedSubstanceId && filtered.find(s => s.id === expandedSubstanceId)) {
        const card = document.getElementById(`sub-card-${expandedSubstanceId}`);
        if (card) {
            card.classList.add('expanded');
            const sub = MaterialRegistry.get(expandedSubstanceId);
            const display = document.getElementById(`sub-amt-display-${expandedSubstanceId}`);
            if (display && sub) {
                display.textContent = currentSubstanceAmount || getDefaultSubstanceAmount(sub);
            }
        }
    }
}

// ==========================================
// Sekme Geçişi
// ==========================================
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        if (tab === activeTab) return;
        activeTab = tab;

        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        tabIndicator.style.left = tab === 'araclar' ? '0%' : '50%';

        if (tab === 'maddeler') {
            tabSlider.classList.add('slide-right');
        } else {
            tabSlider.classList.remove('slide-right');
        }

        searchInput.placeholder = tab === 'araclar' ? 'Araç veya kullanım amacı ara...' : 'Kimyasal madde, formül veya özellik ara...';
        searchInput.value = '';
        searchClear.classList.add('hidden');
        collapseAll();

        if (tab === 'araclar') {
            renderToolsList();
        } else {
            renderSubstancesList();
        }
    });
});

// ==========================================
// Arama
// ==========================================
let searchDebounceTimer = null;
searchInput.addEventListener('input', () => {
    const val = searchInput.value.trim();
    searchClear.classList.toggle('hidden', val.length === 0);
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
        searchDebounceTimer = null;
        if (activeTab === 'araclar') {
            renderToolsList(searchInput.value.trim());
        } else {
            renderSubstancesList(searchInput.value.trim());
        }
    }, 120);
});

searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.classList.add('hidden');
    searchInput.focus();
    if (activeTab === 'araclar') {
        renderToolsList();
    } else {
        renderSubstancesList();
    }
});

// ==========================================
// Araç & Kimyasal Kart Tıklama
// ==========================================
toolsList.addEventListener('click', (e) => {
    const numpadBtn = e.target.closest('.numpad-btn');
    if (numpadBtn) { handleNumpadPress(numpadBtn.dataset.val); return; }

    const addBtn = e.target.closest('.btn-add');
    if (addBtn) { handleAddTool(addBtn.dataset.addTool); return; }

    const cancelBtn = e.target.closest('.btn-cancel');
    if (cancelBtn) { collapseAll(); return; }

    if (e.target.closest('.tool-expand-body')) return;

    const visualOrLabel = e.target.closest('.tool-visual, .tool-label');
    if (visualOrLabel) {
        const card = visualOrLabel.closest('.tool-card');
        if (card) toggleCard(card.dataset.toolId);
        return;
    }

    const card = e.target.closest('.tool-card');
    if (card && !card.classList.contains('expanded')) {
        toggleCard(card.dataset.toolId);
    }
});

if (substancesList) {
    substancesList.addEventListener('click', (e) => {
        const catPill = e.target.closest('.sub-cat-pill');
        if (catPill && catPill.dataset.subCat) {
            activeSubstanceCategory = catPill.dataset.subCat;
            renderSubstancesList(searchInput ? searchInput.value.trim() : '');
            return;
        }

        const numpadBtn = e.target.closest('.numpad-btn');
        if (numpadBtn && numpadBtn.dataset.subVal !== undefined) {
            handleSubstanceNumpadPress(numpadBtn.dataset.subVal);
            return;
        }

        const addBtn = e.target.closest('[data-add-substance]');
        if (addBtn) {
            handleAddSubstance(addBtn.dataset.addSubstance);
            return;
        }

        const cancelBtn = e.target.closest('[data-cancel-substance]');
        if (cancelBtn) {
            collapseAll();
            return;
        }

        if (e.target.closest('.tool-expand-body')) return;

        const card = e.target.closest('.substance-card');
        if (card) {
            toggleSubstanceCard(card.dataset.substanceId);
        }
    });
}

// ==========================================
// Kart Genişletme / Daraltma
// ==========================================
function toggleCard(toolId) {
    if (expandedCardId === toolId) { collapseAll(); return; }
    collapseAll();

    const card = document.getElementById(`card-${toolId}`);
    if (!card) return;

    card.classList.add('expanded');
    expandedCardId = toolId;

    const tool = TOOLS.find(t => t.id === toolId);
    if (tool && tool.hasVolume) {
        currentVolumeValue = String(tool.defaultVolume);
        const display = document.getElementById(`vol-display-${toolId}`);
        if (display) display.textContent = currentVolumeValue;
    } else {
        currentVolumeValue = '';
    }

    setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}

function toggleSubstanceCard(substanceId) {
    if (expandedSubstanceId === substanceId) { collapseAll(); return; }
    collapseAll();

    const card = document.getElementById(`sub-card-${substanceId}`);
    if (!card) return;

    card.classList.add('expanded');
    expandedSubstanceId = substanceId;

    const sub = MaterialRegistry.get(substanceId);
    if (sub) {
        currentSubstanceAmount = String(getDefaultSubstanceAmount(sub));
        const display = document.getElementById(`sub-amt-display-${substanceId}`);
        if (display) display.textContent = currentSubstanceAmount;
        const hintEl = document.getElementById(`sub-hint-${substanceId}`);
        if (hintEl) hintEl.textContent = getTargetVesselHintText();
    }

    setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}

function collapseAll() {
    document.querySelectorAll('.tool-card.expanded').forEach(c => c.classList.remove('expanded'));
    expandedCardId = null;
    currentVolumeValue = '';
    expandedSubstanceId = null;
    currentSubstanceAmount = '';
}

// ==========================================
// Numpad (Araç Hacmi ve Kimyasal Miktarı)
// ==========================================
function handleNumpadPress(val) {
    if (!expandedCardId) return;
    const tool = TOOLS.find(t => t.id === expandedCardId);
    if (!tool || !tool.hasVolume) return;
    const display = document.getElementById(`vol-display-${expandedCardId}`);
    if (!display) return;

    if (val === 'del') {
        currentVolumeValue = currentVolumeValue.slice(0, -1);
    } else if (val === '.') {
        if (currentVolumeValue.includes('.')) return;
        currentVolumeValue = currentVolumeValue === '' ? '0.' : currentVolumeValue + '.';
    } else {
        if (currentVolumeValue === '0' && val !== '0') currentVolumeValue = val;
        else if (currentVolumeValue === '0' && val === '0') return;
        else {
            if (currentVolumeValue.replace('.', '').length >= 7) return;
            currentVolumeValue += val;
        }
    }
    display.textContent = currentVolumeValue || '0';
}

function handleSubstanceNumpadPress(val) {
    if (!expandedSubstanceId) return;
    const display = document.getElementById(`sub-amt-display-${expandedSubstanceId}`);
    if (!display) return;

    if (val === 'del') {
        currentSubstanceAmount = currentSubstanceAmount.slice(0, -1);
    } else if (val === '.') {
        if (currentSubstanceAmount.includes('.')) return;
        currentSubstanceAmount = currentSubstanceAmount === '' ? '0.' : currentSubstanceAmount + '.';
    } else {
        if (currentSubstanceAmount === '0' && val !== '0') currentSubstanceAmount = val;
        else if (currentSubstanceAmount === '0' && val === '0') return;
        else {
            if (currentSubstanceAmount.replace('.', '').length >= 6) return;
            currentSubstanceAmount += val;
        }
    }
    display.textContent = currentSubstanceAmount || '0';
}

// ==========================================
// Kap Geometrisi, İç Sınır Maskeleme (Inner-Bounds Clip-Path) ve Katı Doku Sistemi
// ==========================================
const DEFAULT_CONTAINER_CAPACITIES = {
    'beherglas': 250,
    'erlenmayer': 250,
    'dereceli-silindir': 100,
    'balon-joje': 250,
    'cam-balon': 500,
    'deney-tupu': 15,
    'buret': 50,
    'ayirma-hunisi': 250,
    'pipet': 10,
    'piset': 500,
    'saat-cami': 25,
    'damlalik': 5,
    'spatul': 10,
    'kroze': 50,
    'kapsul': 80,
    'havan': 100
};

// Her aracın 512x512 PNG / 100x100 SVG iç boşluk (inner cavity) koordinatları ve çok noktalı Clip-Path maskeleri
const VESSEL_CHAMBER_GEOMETRY = {
    'beherglas': {
        left: '28.5%', right: '24.0%', top: '17.0%', bottom: '13.0%',
        radius: '2px 2px 10px 10px',
        maxFillPct: 88,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 90%, 95% 97%, 86% 100%, 14% 100%, 5% 97%, 0% 90%)'
    },
    'erlenmayer': {
        left: '27.6%', right: '27.6%', top: '20.0%', bottom: '12.5%',
        radius: '3px 3px 12px 12px',
        maxFillPct: 84,
        clipPath: 'polygon(35% 0%, 65% 0%, 66% 16%, 71% 27%, 87% 56%, 99.5% 83%, 99.5% 90%, 95.5% 96%, 87% 100%, 13% 100%, 4.5% 96%, 0.5% 90%, 0.5% 83%, 13% 56%, 29% 27%, 34% 16%)'
    },
    'dereceli-silindir': {
        left: '44.5%', right: '45.3%', top: '13.5%', bottom: '19.5%',
        radius: '2px 2px 4px 4px',
        maxFillPct: 90,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 97%, 90% 100%, 10% 100%, 0% 97%)'
    },
    'balon-joje': {
        left: '34.5%', right: '34.5%', top: '28.0%', bottom: '11.5%',
        radius: '4px 4px 18px 18px',
        maxFillPct: 78,
        clipPath: 'polygon(41% 0%, 59% 0%, 59% 43%, 70% 50%, 84% 58%, 95% 68%, 100% 78%, 98.5% 86%, 92.5% 94%, 81% 100%, 19% 100%, 7.5% 94%, 1.5% 86%, 0% 78%, 5% 68%, 16% 58%, 30% 50%, 41% 43%)'
    },
    'cam-balon': {
        left: '28.0%', right: '28.0%', top: '22.0%', bottom: '20.5%',
        radius: '4px 4px 42% 42%',
        maxFillPct: 82,
        clipPath: 'polygon(39% 0%, 61% 0%, 61% 24%, 69.5% 30%, 83% 37%, 93.5% 47%, 98.5% 57%, 100% 68%, 97.5% 78%, 91% 89%, 80.5% 96%, 68% 100%, 32% 100%, 19.5% 96%, 9% 89%, 2.5% 78%, 0% 68%, 1.5% 57%, 6.5% 47%, 17% 37%, 30.5% 30%, 39% 24%)'
    },
    'deney-tupu': {
        left: '41.2%', right: '41.8%', top: '14.0%', bottom: '10.5%',
        radius: '2px 2px 18px 18px',
        maxFillPct: 88,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 86%, 95% 93%, 82% 98%, 50% 100%, 18% 98%, 5% 93%, 0% 86%)'
    },
    'buret': {
        left: '47.9%', right: '49.3%', top: '11.0%', bottom: '29.0%',
        radius: '1px',
        maxFillPct: 92,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 96%, 75% 100%, 25% 100%, 0% 96%)'
    },
    'ayirma-hunisi': {
        left: '39.5%', right: '39.5%', top: '21.0%', bottom: '39.5%',
        radius: '12px',
        maxFillPct: 85,
        clipPath: 'polygon(26% 0%, 74% 0%, 96% 20%, 100% 34%, 92% 52%, 78% 74%, 62% 100%, 38% 100%, 22% 74%, 8% 52%, 0% 34%, 4% 20%)'
    },
    'pipet': {
        left: '47.9%', right: '48.1%', top: '16.0%', bottom: '14.5%',
        radius: '1px',
        maxFillPct: 90,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 88%, 68% 100%, 32% 100%, 0% 88%)'
    },
    'piset': {
        left: '32.8%', right: '41.8%', top: '46.0%', bottom: '10.5%',
        radius: '6px 6px 8px 8px',
        maxFillPct: 88,
        clipPath: 'polygon(18% 0%, 82% 0%, 98% 12%, 100% 90%, 90% 98%, 76% 100%, 24% 100%, 10% 98%, 0% 90%, 2% 12%)'
    },
    'damlalik': {
        left: '44.5%', right: '44.5%', top: '42.0%', bottom: '9.0%',
        radius: '2px',
        maxFillPct: 86,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 72%, 62% 100%, 38% 100%, 0% 72%)'
    },
    'saat-cami': {
        left: '14.0%', right: '14.0%', top: '57.0%', bottom: '25.0%',
        radius: '0 0 50% 50%',
        maxFillPct: 78,
        clipPath: 'polygon(0% 0%, 100% 0%, 92% 48%, 76% 84%, 58% 100%, 42% 100%, 24% 84%, 8% 48%)'
    },
    'kroze': {
        left: '26.0%', right: '26.0%', top: '36.0%', bottom: '10.0%',
        radius: '3px 3px 12px 12px',
        maxFillPct: 86,
        clipPath: 'polygon(0% 0%, 100% 0%, 88% 90%, 72% 100%, 28% 100%, 12% 90%)'
    },
    'kapsul': {
        left: '14.0%', right: '14.0%', top: '51.0%', bottom: '23.5%',
        radius: '2px 2px 20px 20px',
        maxFillPct: 82,
        clipPath: 'polygon(0% 0%, 100% 0%, 92% 55%, 75% 92%, 50% 100%, 25% 92%, 8% 55%)'
    },
    'havan': {
        left: '16.0%', right: '24.0%', top: '49.0%', bottom: '14.0%',
        radius: '4px 4px 18px 18px',
        maxFillPct: 82,
        clipPath: 'polygon(0% 0%, 100% 0%, 94% 58%, 76% 90%, 50% 100%, 24% 90%, 6% 58%)'
    },
    'spatul': {
        left: '66.0%', right: '8.0%', top: '25.0%', bottom: '56.0%',
        radius: '4px',
        maxFillPct: 80,
        clipPath: 'polygon(10% 20%, 90% 0%, 100% 50%, 85% 100%, 0% 80%)'
    }
};

const HEATABLE_TOOLS = new Set([
    'beherglas', 'erlenmayer', 'cam-balon', 'deney-tupu', 'kroze', 'kapsul', 'balon-joje'
]);

const SAMPLING_TOOLS = new Set([
    'pipet', 'damlalik', 'spatul'
]);

function getPourButtonLabel(toolId) {
    if (toolId === 'piset') return 'Su Sık';
    if (toolId === 'buret' || toolId === 'ayirma-hunisi') return 'Musluktan Damlat';
    if (toolId === 'pipet' || toolId === 'damlalik') return 'Damlat / Aktar';
    if (toolId === 'spatul') return 'Kaba Aktar';
    return 'Dök / Aktar';
}

function getDrawButtonLabel(toolId) {
    if (toolId === 'pipet') return 'Pipetle Çek';
    if (toolId === 'damlalik') return 'Damlalıkla Al';
    if (toolId === 'spatul') return 'Spatülle Al';
    return 'Numune Al';
}

function createVesselSimLayerHTML(toolId) {
    if (!CONTAINER_TOOLS.has(toolId)) return '';
    const geom = VESSEL_CHAMBER_GEOMETRY[toolId] || {
        left: '26%', right: '26%', top: '20%', bottom: '12%', radius: '4px',
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
    };
    const clipStyle = geom.clipPath ? `clip-path: ${geom.clipPath}; -webkit-clip-path: ${geom.clipPath};` : '';

    return `
        <div class="vessel-sim-layer">
            <div class="vessel-chamber" style="left:${geom.left}; right:${geom.right}; top:${geom.top}; bottom:${geom.bottom}; border-radius:${geom.radius}; ${clipStyle}">
                <div class="vessel-liquid"></div>
                <div class="vessel-oil-layer"></div>
                <div class="vessel-solids-layer"></div>
                <div class="vessel-sediment"></div>
                <div class="vessel-floater" style="display:none;"></div>
                <div class="vessel-bubbles"></div>
                <div class="vessel-gas-cloud"></div>
            </div>
            <div class="vessel-flame"></div>
            <div class="vessel-heat-fx">
                <div class="vessel-heat-glow"></div>
                <svg class="vessel-heat-waves" viewBox="0 0 60 36" xmlns="http://www.w3.org/2000/svg">
                    <path class="heat-wave-line" d="M15,34 Q10,24 16,14 T14,2"/>
                    <path class="heat-wave-line" d="M30,34 Q35,24 29,14 T31,2"/>
                    <path class="heat-wave-line" d="M45,34 Q40,24 46,14 T44,2"/>
                </svg>
            </div>
        </div>
        <div class="vessel-telemetry">
            <div class="tele-contents"></div>
            <div class="tele-metrics"></div>
        </div>
    `;
}

// ==========================================
// Workspace'e Araç Ekleme (Daima Görünen Alan İçinde)
// ==========================================
function handleAddTool(toolId, customVolume = null) {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return null;

    let volume = null;
    if (tool.hasVolume) {
        const val = customVolume !== null ? customVolume : parseFloat(currentVolumeValue);
        if (isNaN(val) || val <= 0) {
            const display = document.getElementById(`vol-display-${toolId}`);
            if (display) {
                display.style.borderColor = '#dc2626';
                display.style.color = '#dc2626';
                setTimeout(() => { display.style.borderColor = ''; display.style.color = ''; }, 600);
            }
            return null;
        }
        volume = val;
    }

    workspaceItemCounter++;
    const itemId = `ws-item-${workspaceItemCounter}`;
    const size = getItemSize(tool.id, volume);
    const pos = getNextItemPosition(size);

    const isContainer = CONTAINER_TOOLS.has(tool.id);
    const isSamplingTool = SAMPLING_TOOLS.has(tool.id);
    const isHeatable = HEATABLE_TOOLS.has(tool.id);
    const isBurner = tool.id === 'ispirto-ocagi';
    const isStirRod = tool.id === 'baget';
    const isBrush = tool.id === 'deney-tupu-fircasi';
    const isBuret = tool.id === 'buret';
    const isSepFunnel = tool.id === 'ayirma-hunisi';
    const isMortar = tool.id === 'havan';
    const hasPartialPour = isContainer && !isSamplingTool && !isBuret && !isSepFunnel && tool.id !== 'piset';

    const itemEl = document.createElement('div');
    itemEl.className = 'workspace-item';
    itemEl.id = itemId;
    itemEl.dataset.toolId = tool.id;
    if (isBurner) {
        itemEl.dataset.lit = 'true';
        itemEl.classList.add('item-heat-btn-visible');
    }
    if (isHeatable) {
        itemEl.classList.add('item-heat-btn-visible');
    }
    if (isSamplingTool) {
        itemEl.classList.add('item-draw-btn-visible');
    }
    if (isStirRod) {
        itemEl.classList.add('item-stir-btn-visible');
    }

    itemEl.style.width = size + 'px';
    itemEl.style.left = pos.x + 'px';
    itemEl.style.top = pos.y + 'px';
    itemEl.style.zIndex = ++zCounter;

    const pourLabel = getPourButtonLabel(tool.id);
    const drawLabel = getDrawButtonLabel(tool.id);
    const heatLabel = isBurner ? 'Alevi Kapat' : 'Isıt';
    const stirLabel = isStirRod ? 'Karıştır' : 'Çalkala';

    itemEl.innerHTML = `
        <div class="item-svg-wrap">
            ${getToolVisualHTML(tool, size)}
            ${isBurner ? `<div class="burner-flame-fx"><div class="burner-flame-outer"></div><div class="burner-flame-inner"></div></div>` : ''}
            ${createVesselSimLayerHTML(tool.id)}
            ${volume !== null ? `<span class="item-volume">${volume} ${tool.unit}</span>` : ''}
        </div>
        <div class="item-controls" aria-label="Araç Kontrolleri">
            <button class="item-btn btn-shrink" data-action="shrink" title="Küçült (−)">−</button>
            <button class="item-btn btn-grow" data-action="grow" title="Büyüt (+)">+</button>
            ${isBuret ? `<button class="item-btn btn-drip btn-action-labeled" data-action="drip-1" title="1 mL Damlat">+1 mL</button><button class="item-btn btn-drip btn-action-labeled" data-action="drip-5" title="5 mL Damlat">+5 mL</button>` : ''}
            ${isSepFunnel ? `<button class="item-btn btn-separate-phase btn-action-labeled" data-action="separate-phase" title="Alt Fazı (Sulu Fazı) Ayır">Alt Fazı Ayır</button>` : ''}
            ${isContainer ? `<button class="item-btn btn-pour btn-action-labeled" data-action="pour" title="${pourLabel}">${pourLabel}</button>` : ''}
            ${hasPartialPour ? `<button class="item-btn btn-pour-partial btn-action-labeled" data-action="pour-partial" title="Kısmi Dök (%25)">%25 Dök</button>` : ''}
            ${isContainer ? `<button class="item-btn btn-draw btn-action-labeled" data-action="draw" title="${drawLabel}">${drawLabel}</button>` : ''}
            ${isMortar ? `<button class="item-btn btn-grind btn-action-labeled" data-action="grind" title="Katıyı Öğüt / Ez">Öğüt</button>` : ''}
            ${isBrush ? `<button class="item-btn btn-brush-clean btn-action-labeled" data-action="brush-clean" title="Deney Tüpünü Fırçala ve Temizle">Fırçala</button>` : ''}
            ${(isHeatable || isBurner) ? `<button class="item-btn btn-heat btn-action-labeled" data-action="heat" title="${heatLabel}">${heatLabel}</button>` : ''}
            ${(isContainer || isStirRod) ? `<button class="item-btn btn-stir btn-action-labeled" data-action="stir" title="${stirLabel}">${stirLabel}</button>` : ''}
            ${isContainer ? `<button class="item-btn btn-empty btn-action-labeled" data-action="empty" title="Kabı Boşalt">Boşalt</button>` : ''}
            <button class="item-btn btn-separate" data-action="separate" title="Tutunan cisimleri ayır">⇄</button>
            <button class="item-btn btn-del" data-action="del" title="Kaldır (×)">×</button>
        </div>
    `;

    workspaceItems.appendChild(itemEl);

    if (isContainer) {
        const defaultCap = DEFAULT_CONTAINER_CAPACITIES[tool.id] || tool.defaultVolume || 100;
        const vesselObj = {
            id: itemId,
            toolId: tool.id,
            capacity: volume || defaultCap,
            temperature: 25.0,
            temperature_C: 25.0,
            manualHeating: false,
            contents: [],
            lastEventLogTimes: new Map()
        };
        if (window.ContainerIonPool) {
            ContainerIonPool.ensureContainerState(vesselObj);
        }
        vesselStates.set(itemId, vesselObj);

        // Piset (yıkama şişesi) tezgaha eklendiğinde içinde kapasitesine uygun hazır Saf Su (H2O) bulunsun
        if (tool.id === 'piset' && window.ContainerIonPool) {
            const initialWater = Math.min(250, vesselObj.capacity * 0.75);
            ContainerIonPool.addMaterialToContainer(vesselObj, 'pure_water', initialWater);
            updateVesselVisuals(itemEl, vesselObj);
        } else if (!isSamplingTool) {
            setActiveTargetVessel(itemId);
        }
    }

    updateEmptyState();
    collapseAll();
    if (typeof closeMobilePanel === 'function' && window.innerWidth <= 768) {
        closeMobilePanel();
    }
    if (typeof wakeSimulationLoop === 'function' && isContainer) {
        wakeSimulationLoop();
    }
    return itemEl;
}

// ==========================================
// Kimyasal Maddeyi Kaba Ekleme (İyon Havuzu ve Stokiyometri Motoru + Kapasite Sınırı)
// ==========================================
function handleAddSubstance(substanceId) {
    if (!window.MaterialRegistry || !window.ContainerIonPool) return;
    const subDef = MaterialRegistry.get(substanceId);
    if (!subDef) return;

    const amount = parseFloat(currentSubstanceAmount);
    if (isNaN(amount) || amount <= 0) {
        const display = document.getElementById(`sub-amt-display-${substanceId}`);
        if (display) {
            display.style.borderColor = '#dc2626';
            display.style.color = '#dc2626';
            setTimeout(() => { display.style.borderColor = ''; display.style.color = ''; }, 600);
        }
        return;
    }

    // Hedef kabı bul; tezgahta hiç kap yoksa otomatik 250 mL Beherglas oluştur
    let targetEl = getActiveTargetVesselElement();
    if (!targetEl) {
        targetEl = handleAddTool('beherglas', 250);
    }
    if (!targetEl) return;

    const vessel = vesselStates.get(targetEl.id);
    if (!vessel) return;

    const addedInfo = ContainerIonPool.addMaterialToContainer(vessel, substanceId, amount);
    if (!addedInfo) return;

    setActiveTargetVessel(targetEl.id);
    const unit = getSubstanceUnit(subDef);
    const vesselLabel = `${targetEl.dataset.toolId.toUpperCase()} (${vessel.capacity} mL)`;

    if (addedInfo.blocked) {
        logReactionEvent(
            'Kapasite Sınırı',
            `${vesselLabel} maksimum kapasitesine ulaştı! Fazla ${subDef.name} kaba alınmadı.`
        );
        collapseAll();
        return;
    }

    if (addedInfo.capped) {
        logReactionEvent(
            'Kapasite Sınırı',
            `${vesselLabel} doldu: İstenen ${amount} ${unit} yerine yalnızca ${addedInfo.addedAmount.toFixed(1)} ${unit} (${addedInfo.addedMass_g.toFixed(1)} g) ${subDef.name} eklendi; taşacak kısım engellendi.`
        );
    } else {
        logReactionEvent(
            'Madde Eklendi',
            `${vesselLabel} içine ${addedInfo.addedAmount} ${unit} (${addedInfo.addedMass_g.toFixed(1)} g) ${subDef.name} eklendi.`
        );
    }

    // Madde ekleme görsel akış/parçacık animasyonunu oynat
    spawnAddSubstanceFX(targetEl, subDef);

    // Anında ilk stokiyometrik denge ve görsel adımını çalıştır
    stepSingleVesselSimulation(targetEl, vessel, 0.15);
    updateAllMeasurementInstruments();
    collapseAll();
    if (typeof closeMobilePanel === 'function' && window.innerWidth <= 768) {
        closeMobilePanel();
    }
    if (typeof wakeSimulationLoop === 'function') {
        wakeSimulationLoop();
    }
}

// ==========================================
// Görsel Akış, Damlatma, Pipetle Çekme, Isıtma ve Karıştırma Animasyon Motoru
// ==========================================
function getVesselPrimaryVisualInfo(vessel) {
    if (!vessel || !vessel.contents || vessel.contents.length === 0) {
        return { color: 'rgba(56, 189, 248, 0.78)', isSolidOnly: false };
    }
    const liquids = vessel.contents.filter(m => m.state === 'LIQUID' || m.state === 'AQUEOUS');
    const solids = vessel.contents.filter(m => m.state === 'SOLID');
    if (liquids.length > 0) {
        return { color: blendLiquidColors(liquids), isSolidOnly: false };
    }
    if (solids.length > 0) {
        return { color: solids[0].color || '#cbd5e1', isSolidOnly: true, solidObj: solids[0] };
    }
    return { color: 'rgba(56, 189, 248, 0.78)', isSolidOnly: false };
}

function spawnStreamFX(x1, y1, x2, y2, color, mode = 'pour', durationMs = 780) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const fxSvg = document.createElementNS(svgNS, 'svg');
    fxSvg.setAttribute('class', 'workspace-fx-svg');

    const strokeCol = color || 'rgba(56, 189, 248, 0.82)';

    if (mode === 'draw') {
        // Aşağıdaki kaptan yukarıdaki pipet/damlalık ucuna doğru emiş akışı
        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5;
        const dPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        const drops = [0, 1, 2, 3].map(idx => {
            const delay = (idx * 0.11).toFixed(2);
            return `
                <circle r="4.2" fill="${strokeCol}" stroke="#ffffff" stroke-width="0.8">
                    <animate attributeName="cx" from="${x1.toFixed(1)}" to="${x2.toFixed(1)}" dur="0.38s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="cy" from="${y1.toFixed(1)}" to="${y2.toFixed(1)}" dur="0.38s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="opacity" values="0;1;1;0" dur="0.38s" begin="${delay}s" fill="freeze"/>
                </circle>
            `;
        }).join('');

        fxSvg.innerHTML = `
            <path class="fx-suction-path" d="${dPath}" stroke="${strokeCol}"/>
            ${drops}
            <circle class="fx-splash-ring" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="8" stroke="${strokeCol}"/>
        `;
    } else if (mode === 'drip') {
        // Büret, Ayırma Hunisi, Damlalık veya Pipetten damla damla akış
        const dropCount = 5;
        const drops = Array.from({ length: dropCount }).map((_, idx) => {
            const delay = (idx * 0.12).toFixed(2);
            return `
                <circle r="4.5" fill="${strokeCol}" stroke="rgba(255,255,255,0.75)" stroke-width="0.8">
                    <animate attributeName="cx" from="${x1.toFixed(1)}" to="${x2.toFixed(1)}" dur="0.36s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="cy" from="${y1.toFixed(1)}" to="${y2.toFixed(1)}" dur="0.36s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="opacity" values="0;1;1;0" dur="0.36s" begin="${delay}s" fill="freeze"/>
                </circle>
            `;
        }).join('');

        fxSvg.innerHTML = `
            <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strokeCol}" stroke-width="2.5" stroke-dasharray="4 7" stroke-linecap="round"/>
            ${drops}
            <circle class="fx-splash-ring" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="9" stroke="${strokeCol}"/>
        `;
    } else if (mode === 'solid') {
        // Spatül veya katı madde eklemede dökülen katı granül parçacıkları
        const pieces = Array.from({ length: 6 }).map((_, idx) => {
            const delay = (idx * 0.08).toFixed(2);
            const jitterX = (idx % 2 === 0 ? -1 : 1) * (3 + idx * 1.5);
            return `
                <polygon points="-4,-3 3,-4 5,2 -2,4" fill="${strokeCol}" stroke="#475569" stroke-width="0.8">
                    <animateTransform attributeName="transform" type="translate" from="${x1.toFixed(1)} ${y1.toFixed(1)}" to="${(x2 + jitterX).toFixed(1)} ${y2.toFixed(1)}" dur="0.38s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="opacity" values="0;1;1;0" dur="0.38s" begin="${delay}s" fill="freeze"/>
                </polygon>
            `;
        }).join('');
        fxSvg.innerHTML = `
            ${pieces}
            <circle class="fx-splash-ring" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="7" stroke="${strokeCol}"/>
        `;
    } else {
        // Normal parabolik sıvı dökme veya piset su sıkma kemeri
        const ctrlX = x1 + (x2 - x1) * 0.65;
        const ctrlY = Math.min(y1, y2) - 18;
        const dPath = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        const drops = [0, 1, 2].map(idx => {
            const delay = (idx * 0.14).toFixed(2);
            return `
                <circle r="3.8" fill="${strokeCol}">
                    <animate attributeName="cx" from="${x1.toFixed(1)}" to="${x2.toFixed(1)}" dur="0.38s" begin="${delay}s" fill="freeze"/>
                    <animate attributeName="cy" from="${y1.toFixed(1)}" to="${y2.toFixed(1)}" dur="0.38s" begin="${delay}s" fill="freeze"/>
                </circle>
            `;
        }).join('');
        fxSvg.innerHTML = `
            <path class="fx-stream-path" d="${dPath}" stroke="${strokeCol}"/>
            <path class="fx-stream-core" d="${dPath}"/>
            ${drops}
            <circle class="fx-splash-ring" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="10" stroke="${strokeCol}"/>
        `;
    }

    workspaceItems.appendChild(fxSvg);
    setTimeout(() => {
        fxSvg.remove();
    }, durationMs);
}

function spawnAddSubstanceFX(targetEl, subDef) {
    if (!targetEl || !subDef) return;
    const tLeft = parseFloat(targetEl.style.left) || 0;
    const tTop = parseFloat(targetEl.style.top) || 0;
    const tW = targetEl.offsetWidth || 100;
    const tH = targetEl.offsetHeight || 100;

    const x1 = tLeft + tW * 0.5;
    const y1 = Math.max(8, tTop - 26);
    const x2 = tLeft + tW * 0.5;
    const y2 = tTop + tH * 0.52;

    const mode = subDef.state === 'SOLID' ? 'solid' : 'pour';
    const col = subDef.color || 'rgba(56, 189, 248, 0.8)';
    spawnStreamFX(x1, y1, x2, y2, col, mode, 560);
}

function findBestTargetVesselForAction(sourceEl, requireContents = false) {
    if (!sourceEl) return null;

    // 1. Önce bağlı (snapped) olduğu ebeveyn veya çocuk kabı kontrol et
    if (sourceEl.dataset.attachedTo) {
        const parentEl = document.getElementById(sourceEl.dataset.attachedTo);
        if (parentEl && parentEl !== sourceEl && CONTAINER_TOOLS.has(parentEl.dataset.toolId)) {
            const pv = vesselStates.get(parentEl.id);
            if (!requireContents || (pv && pv.contents && pv.contents.length > 0)) {
                return parentEl;
            }
        }
    }
    const attachedChildren = [...workspaceItems.querySelectorAll(`.workspace-item[data-attached-to="${sourceEl.id}"]`)];
    for (const childEl of attachedChildren) {
        if (CONTAINER_TOOLS.has(childEl.dataset.toolId)) {
            const cv = vesselStates.get(childEl.id);
            if (!requireContents || (cv && cv.contents && cv.contents.length > 0)) {
                return childEl;
            }
        }
    }

    // 2. Tezgahtaki en yakın uygun kabı bul
    const srcLeft = parseFloat(sourceEl.style.left) || 0;
    const srcTop = parseFloat(sourceEl.style.top) || 0;
    let bestEl = null;
    let bestDist = Infinity;

    workspaceItems.querySelectorAll('.workspace-item').forEach(other => {
        if (other === sourceEl || !CONTAINER_TOOLS.has(other.dataset.toolId)) return;
        const ov = vesselStates.get(other.id);
        if (!ov) return;
        if (requireContents && (!ov.contents || ov.contents.length === 0)) return;
        // Numune alma araçlarına (pipet, damlalık, spatül) dışarıdan dökme yapılmasını önle (onlar kaynak/aktarıcıdır)
        if (!requireContents && SAMPLING_TOOLS.has(other.dataset.toolId) && !SAMPLING_TOOLS.has(sourceEl.dataset.toolId)) return;

        const d = Math.hypot((parseFloat(other.style.left) || 0) - srcLeft, (parseFloat(other.style.top) || 0) - srcTop);
        if (d < bestDist) {
            bestDist = d;
            bestEl = other;
        }
    });

    return bestEl;
}

// 1. DÖKME / AKTARMA / MUSLUKTAN DAMLATMA / PİSETLE SU SIKMA ANİMASYONU
function animatePouringAction(sourceEl, targetEl = null, customFraction = null) {
    if (!sourceEl) return;
    const srcVessel = vesselStates.get(sourceEl.id);
    if (!srcVessel || !srcVessel.contents || srcVessel.contents.length === 0) {
        logReactionEvent('Uyarı', 'Aktarılacak kap şu an boş! Önce kaba bir madde ekleyin veya numune çekin.');
        return;
    }

    const dstEl = targetEl || findBestTargetVesselForAction(sourceEl, false);
    if (!dstEl) {
        logReactionEvent('Uyarı', 'Aktarım yapılacak hedef bir kap bulunamadı! Tezgaha bir beherglas veya erlenmayer ekleyin.');
        return;
    }
    if (sourceEl.dataset.animating === '1') return;
    sourceEl.dataset.animating = '1';
    wakeSimulationLoop();

    const srcTool = sourceEl.dataset.toolId;
    const fraction = customFraction !== null
        ? customFraction
        : (srcTool === 'piset' ? 0.20 : (srcTool === 'buret' || srcTool === 'ayirma-hunisi' ? 0.35 : 1.0));

    const origLeft = parseFloat(sourceEl.style.left) || 0;
    const origTop = parseFloat(sourceEl.style.top) || 0;
    const origZ = sourceEl.style.zIndex;

    const dstLeft = parseFloat(dstEl.style.left) || 0;
    const dstTop = parseFloat(dstEl.style.top) || 0;
    const dstW = dstEl.offsetWidth || 100;
    const dstH = dstEl.offsetHeight || 100;
    const srcW = sourceEl.offsetWidth || 90;
    const srcH = sourceEl.offsetHeight || 90;

    const isVerticalDripTool = ['buret', 'ayirma-hunisi', 'pipet', 'damlalik'].includes(srcTool);
    const pourFromLeft = (origLeft + srcW * 0.5) <= (dstLeft + dstW * 0.5);

    let animLeft, animTop, tiltClass = '';
    if (isVerticalDripTool) {
        animLeft = dstLeft + (dstW - srcW) * 0.5;
        animTop = Math.max(8, dstTop - srcH * 0.78);
    } else if (pourFromLeft) {
        animLeft = dstLeft - srcW * 0.58;
        animTop = Math.max(8, dstTop - srcH * 0.32);
        tiltClass = srcTool === 'piset' ? '' : 'pouring-tilt-right';
    } else {
        animLeft = dstLeft + dstW - srcW * 0.42;
        animTop = Math.max(8, dstTop - srcH * 0.32);
        tiltClass = srcTool === 'piset' ? '' : 'pouring-tilt-left';
    }

    sourceEl.style.zIndex = ++zCounter + 20;
    sourceEl.classList.add('animating-action');
    sourceEl.style.left = `${animLeft.toFixed(1)}px`;
    sourceEl.style.top = `${animTop.toFixed(1)}px`;
    if (tiltClass) sourceEl.classList.add(tiltClass);

    const visInfo = getVesselPrimaryVisualInfo(srcVessel);
    const streamMode = visInfo.isSolidOnly || srcTool === 'spatul'
        ? 'solid'
        : (isVerticalDripTool ? 'drip' : 'pour');

    setTimeout(() => {
        const streamStartX = isVerticalDripTool
            ? (animLeft + srcW * 0.5)
            : (pourFromLeft ? animLeft + srcW * 0.86 : animLeft + srcW * 0.14);
        const streamStartY = isVerticalDripTool
            ? (animTop + srcH * 0.88)
            : (animTop + srcH * 0.36);
        const streamEndX = dstLeft + dstW * 0.5;
        const streamEndY = dstTop + dstH * 0.54;

        spawnStreamFX(streamStartX, streamStartY, streamEndX, streamEndY, visInfo.color, streamMode, 680);
        transferBetweenVessels(sourceEl, dstEl, fraction);
    }, 290);

    setTimeout(() => {
        if (tiltClass) sourceEl.classList.remove(tiltClass);
        // Eğer başka bir kaba sabitlenmemişse orijinal yerine geri dön
        if (!sourceEl.dataset.attachedTo) {
            sourceEl.style.left = `${origLeft.toFixed(1)}px`;
            sourceEl.style.top = `${origTop.toFixed(1)}px`;
        }
        setTimeout(() => {
            sourceEl.classList.remove('animating-action');
            sourceEl.style.zIndex = origZ || ++zCounter;
            delete sourceEl.dataset.animating;
        }, 420);
    }, 960);
}

// 2. PİPETLE / DAMLALIKLA / SPATÜLLE NUMUNE ALMA ANİMASYONU
function animateSampleDrawAction(collectorEl, sourceVesselEl = null, customFraction = null) {
    if (!collectorEl) return;
    const srcEl = sourceVesselEl || findBestTargetVesselForAction(collectorEl, true);
    if (!srcEl) {
        logReactionEvent('Uyarı', 'İçinden numune alınacak dolu bir kap bulunamadı! Önce bir beherglasa madde ekleyin.');
        return;
    }
    const srcVessel = vesselStates.get(srcEl.id);
    if (!srcVessel || !srcVessel.contents || srcVessel.contents.length === 0) {
        logReactionEvent('Uyarı', 'Kaynak kapta numune alınacak madde yok!');
        return;
    }
    if (collectorEl.dataset.animating === '1') return;
    collectorEl.dataset.animating = '1';

    const toolId = collectorEl.dataset.toolId;
    const sampleFraction = customFraction !== null
        ? customFraction
        : (toolId === 'damlalik' ? 0.12 : (toolId === 'pipet' ? 0.22 : (toolId === 'spatul' ? 0.18 : 0.25)));

    const origLeft = parseFloat(collectorEl.style.left) || 0;
    const origTop = parseFloat(collectorEl.style.top) || 0;

    const srcLeft = parseFloat(srcEl.style.left) || 0;
    const srcTop = parseFloat(srcEl.style.top) || 0;
    const srcW = srcEl.offsetWidth || 100;
    const srcH = srcEl.offsetHeight || 100;
    const colW = collectorEl.offsetWidth || 70;
    const colH = collectorEl.offsetHeight || 90;

    const dipLeft = srcLeft + (srcW - colW) * 0.5;
    const dipTop = srcTop - colH * 0.42;

    collectorEl.style.zIndex = ++zCounter + 20;
    collectorEl.classList.add('animating-action');
    collectorEl.style.left = `${dipLeft.toFixed(1)}px`;
    collectorEl.style.top = `${dipTop.toFixed(1)}px`;

    const visInfo = getVesselPrimaryVisualInfo(srcVessel);

    setTimeout(() => {
        collectorEl.classList.add('pipette-drawing');
        const x1 = srcLeft + srcW * 0.5;
        const y1 = srcTop + srcH * 0.62;
        const x2 = dipLeft + colW * 0.5;
        const y2 = dipTop + colH * 0.78;

        spawnStreamFX(x1, y1, x2, y2, visInfo.color, 'draw', 620);
        transferBetweenVessels(srcEl, collectorEl, sampleFraction);
    }, 280);

    setTimeout(() => {
        collectorEl.classList.remove('pipette-drawing');
        // Daldırdıktan sonra kabın hemen üst-yan kısmına çıkar ki kullanıcı başka kaba rahatça aktarabilsin
        const restLeft = !collectorEl.dataset.attachedTo ? origLeft : dipLeft;
        const restTop = !collectorEl.dataset.attachedTo ? origTop : (srcTop - colH * 0.68);
        collectorEl.style.left = `${restLeft.toFixed(1)}px`;
        collectorEl.style.top = `${restTop.toFixed(1)}px`;

        setTimeout(() => {
            collectorEl.classList.remove('animating-action');
            delete collectorEl.dataset.animating;
        }, 400);
    }, 920);
}

// 3. ISITMA VE OCAK YAKMA / KAPATMA ANİMASYONU
function toggleHeatAction(itemEl) {
    if (!itemEl) return;
    const toolId = itemEl.dataset.toolId;

    // A) Doğrudan İspirto Ocağına tıklandıysa: Alevi Aç / Kapat ve yakın kabın altına hizala
    if (toolId === 'ispirto-ocagi') {
        const isLit = itemEl.dataset.lit !== 'false';
        const nextLit = !isLit;
        itemEl.dataset.lit = nextLit ? 'true' : 'false';

        const heatBtn = itemEl.querySelector('.btn-heat');
        if (heatBtn) {
            heatBtn.textContent = nextLit ? '🔥 Alevi Kapat' : '🔥 Ocağı Yak';
        }
        wakeSimulationLoop();

        if (nextLit) {
            // Yakınlarda ısıtılabilir bir kap varsa ve ocak hiçbir yerin altında değilse otomatik altına kaydır
            let nearestVessel = null;
            let bestDist = Infinity;
            const bLeft = parseFloat(itemEl.style.left) || 0;
            const bTop = parseFloat(itemEl.style.top) || 0;
            workspaceItems.querySelectorAll('.workspace-item').forEach(other => {
                if (HEATABLE_TOOLS.has(other.dataset.toolId)) {
                    const d = Math.hypot((parseFloat(other.style.left) || 0) - bLeft, (parseFloat(other.style.top) || 0) - bTop);
                    if (d < bestDist) {
                        bestDist = d;
                        nearestVessel = other;
                    }
                }
            });
            if (nearestVessel && bestDist > 75) {
                const vLeft = parseFloat(nearestVessel.style.left) || 0;
                const vTop = parseFloat(nearestVessel.style.top) || 0;
                const vW = nearestVessel.offsetWidth || 100;
                const vH = nearestVessel.offsetHeight || 100;
                const bW = itemEl.offsetWidth || 86;
                itemEl.classList.add('animating-action');
                itemEl.style.left = `${(vLeft + (vW - bW) * 0.5).toFixed(1)}px`;
                itemEl.style.top = `${(vTop + vH - 8).toFixed(1)}px`;
                setTimeout(() => itemEl.classList.remove('animating-action'), 460);
            }
            logReactionEvent('Isı Kaynağı', 'İspirto ocağı ateşlendi (220W termal güç).');
        } else {
            logReactionEvent('Isı Kaynağı', 'İspirto ocağı söndürüldü.');
        }
        return;
    }

    // B) Isıtılabilir bir kaba (Beher, Erlenmayer, Cam Balon, Deney Tüpü, Kroze, Kapsül) tıklandıysa:
    const vessel = vesselStates.get(itemEl.id);
    if (!vessel) return;

    const currentlyHeating = getExternalHeatingPowerForVessel(itemEl) > 0;
    if (currentlyHeating) {
        vessel.manualHeating = false;
        // Altındaki ocağı da söndür
        const vCx = (parseFloat(itemEl.style.left) || 0) + (itemEl.offsetWidth || 95) * 0.5;
        const vBottom = (parseFloat(itemEl.style.top) || 0) + (itemEl.offsetHeight || 95);
        workspaceItems.querySelectorAll('.workspace-item[data-tool-id="ispirto-ocagi"]').forEach(burner => {
            const bCx = (parseFloat(burner.style.left) || 0) + (burner.offsetWidth || 86) * 0.5;
            const bTop = parseFloat(burner.style.top) || 0;
            if (Math.abs(vCx - bCx) < 75 && (bTop - vBottom) > -100 && (bTop - vBottom) < 85) {
                burner.dataset.lit = 'false';
                const bBtn = burner.querySelector('.btn-heat');
                if (bBtn) bBtn.textContent = '🔥 Ocağı Yak';
            }
        });
        itemEl.classList.remove('is-heating');
        const heatBtn = itemEl.querySelector('.btn-heat');
        if (heatBtn) heatBtn.textContent = '🔥 Isıt';
        logReactionEvent('Termodinamik', `${toolId.toUpperCase()} ısıtma işlemi durduruldu; çözelti oda sıcaklığına soğuyor.`);
    } else {
        vessel.manualHeating = true;
        // Tezgahta ispirto ocağı varsa (veya yoksa yeni oluşturup) kabın altına animasyonla getir ve yak
        let burner = workspaceItems.querySelector('.workspace-item[data-tool-id="ispirto-ocagi"]');
        if (!burner) {
            burner = handleAddTool('ispirto-ocagi');
        }
        if (burner) {
            burner.dataset.lit = 'true';
            const bBtn = burner.querySelector('.btn-heat');
            if (bBtn) bBtn.textContent = '🔥 Alevi Kapat';

            const vLeft = parseFloat(itemEl.style.left) || 0;
            const vTop = parseFloat(itemEl.style.top) || 0;
            const vW = itemEl.offsetWidth || 100;
            const vH = itemEl.offsetHeight || 100;
            const bW = burner.offsetWidth || 86;

            burner.classList.add('animating-action');
            burner.style.left = `${(vLeft + (vW - bW) * 0.5).toFixed(1)}px`;
            burner.style.top = `${(vTop + vH - 8).toFixed(1)}px`;
            setTimeout(() => burner.classList.remove('animating-action'), 460);
        }

        itemEl.classList.add('is-heating');
        const heatBtn = itemEl.querySelector('.btn-heat');
        if (heatBtn) heatBtn.textContent = '🔥 Isıtmayı Durdur';
        logReactionEvent('Termodinamik', `${toolId.toUpperCase()} ısıtılmaya başlandı (Q = m·c·ΔT).`);
        stepSingleVesselSimulation(itemEl, vessel, 0.35);
        wakeSimulationLoop();
    }
}

// 4. KARIŞTIRMA / ÇALKALAMA ANİMASYONU
function animateStirAction(itemEl) {
    if (!itemEl) return;
    const toolId = itemEl.dataset.toolId;

    if (toolId === 'baget') {
        const targetVesselEl = findBestTargetVesselForAction(itemEl, false);
        if (!targetVesselEl) {
            logReactionEvent('Uyarı', 'Bagetle karıştırılacak bir kap bulunamadı!');
            return;
        }
        const origLeft = parseFloat(itemEl.style.left) || 0;
        const origTop = parseFloat(itemEl.style.top) || 0;
        const tLeft = parseFloat(targetVesselEl.style.left) || 0;
        const tTop = parseFloat(targetVesselEl.style.top) || 0;
        const tW = targetVesselEl.offsetWidth || 100;
        const bW = itemEl.offsetWidth || 65;
        const bH = itemEl.offsetHeight || 95;

        itemEl.style.zIndex = ++zCounter + 15;
        itemEl.classList.add('animating-action', 'is-stirring');
        itemEl.style.left = `${(tLeft + (tW - bW) * 0.5).toFixed(1)}px`;
        itemEl.style.top = `${(tTop - bH * 0.25).toFixed(1)}px`;

        targetVesselEl.classList.add('is-stirring');
        const targetVessel = vesselStates.get(targetVesselEl.id);
        if (targetVessel) {
            stepSingleVesselSimulation(targetVesselEl, targetVessel, 0.5);
            wakeSimulationLoop();
            logReactionEvent('Karıştırma', `Cam baget ile çözelti homojen olarak karıştırıldı.`);
        }

        setTimeout(() => {
            itemEl.classList.remove('is-stirring');
            targetVesselEl.classList.remove('is-stirring');
            if (!itemEl.dataset.attachedTo) {
                itemEl.style.left = `${origLeft.toFixed(1)}px`;
                itemEl.style.top = `${origTop.toFixed(1)}px`;
            }
            setTimeout(() => itemEl.classList.remove('animating-action'), 400);
        }, 680);
        return;
    }

    // Kap çalkalama
    itemEl.classList.add('is-stirring');
    const vessel = vesselStates.get(itemEl.id);
    if (vessel) {
        stepSingleVesselSimulation(itemEl, vessel, 0.5);
        logReactionEvent('Karıştırma', `${toolId.toUpperCase()} çalkalandı ve çözelti homojenleştirildi.`);
    }
    setTimeout(() => {
        itemEl.classList.remove('is-stirring');
    }, 660);
}

// ==========================================
// Kaplar Arası Madde Aktarımı (Dökme / Pipet / Damlalık / Spatül — Kapasite Korumalı)
// ==========================================
function formatRetainedSolidLabels(retainedSolids) {
    return (retainedSolids || [])
        .map(s => typeof s === 'string' ? s : (s.formula || s.name || s.id || 'Katı'))
        .filter(Boolean);
}

function updateFunnelResidueBadge(funnelEl, retainedSolids) {
    if (!funnelEl) return;
    const svgWrap = funnelEl.querySelector('.item-svg-wrap');
    if (!svgWrap) return;
    let badge = svgWrap.querySelector('.funnel-residue-badge');
    const existing = [];
    try {
        if (funnelEl.dataset.retainedSolids) {
            existing.push(...JSON.parse(funnelEl.dataset.retainedSolids));
        }
    } catch (_) { /* yoksay */ }

    const merged = existing.filter(x => typeof x === 'string' && x !== '[object Object]');
    for (const label of formatRetainedSolidLabels(retainedSolids)) {
        if (!merged.includes(label)) merged.push(label);
    }
    funnelEl.dataset.retainedSolids = JSON.stringify(merged);

    if (merged.length > 0) {
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'funnel-residue-badge';
            svgWrap.appendChild(badge);
        }
        badge.textContent = `Kalıntı: ${merged.slice(0, 2).join(', ')}`;
        badge.classList.add('visible');
    } else if (badge) {
        badge.classList.remove('visible');
    }
}

function findAttachedFunnelForTarget(targetEl) {
    if (!targetEl || !workspaceItems) return null;
    return workspaceItems.querySelector(`.workspace-item[data-tool-id="cam-huni"][data-attached-to="${targetEl.id}"]`);
}

function transferBetweenVessels(sourceEl, targetEl, maxTransferFraction = 1.0) {
    if (!sourceEl || !targetEl || sourceEl === targetEl) return false;
    const srcVessel = vesselStates.get(sourceEl.id);
    const dstVessel = vesselStates.get(targetEl.id);
    if (!srcVessel || !dstVessel || srcVessel.contents.length === 0) return false;

    const transferredNames = srcVessel.contents
        .filter(m => m.state !== 'PLASMA')
        .map(m => m.formula || m.name);

    const fraction = Math.min(1.0, Math.max(0.05, maxTransferFraction));
    const attachedFunnel = findAttachedFunnelForTarget(targetEl);
    const useFiltration = Boolean(attachedFunnel && typeof ContainerIonPool.filterTransfer === 'function');
    const transferRes = useFiltration
        ? ContainerIonPool.filterTransfer(srcVessel, dstVessel, fraction)
        : ContainerIonPool.transferFraction(srcVessel, dstVessel, fraction);

    if (transferRes && transferRes.blocked) {
        logReactionEvent(
            'Kapasite Sınırı',
            `Hedef ${targetEl.dataset.toolId.toUpperCase()} (${dstVessel.capacity} mL) tamamen dolu olduğu için aktarım durduruldu.`
        );
        return false;
    }

    const retainedLabels = formatRetainedSolidLabels(transferRes && transferRes.retainedSolids);
    if (useFiltration && retainedLabels.length > 0) {
        updateFunnelResidueBadge(attachedFunnel, retainedLabels);
    }

    updateVesselVisuals(sourceEl, srcVessel);
    stepSingleVesselSimulation(targetEl, dstVessel, 0.2);
    updateAllMeasurementInstruments();

    if (useFiltration && retainedLabels.length > 0) {
        logReactionEvent(
            'Süzme (Filtrasyon)',
            `Sıvı faz ${targetEl.dataset.toolId.toUpperCase()} kabına süzüldü; çözünmeyen katı (${retainedLabels.slice(0, 3).join(', ')}) cam huni üzerinde kaldı.`
        );
    } else if (transferredNames.length > 0) {
        if (transferRes && transferRes.capped) {
            logReactionEvent(
                'Kapasite Sınırı',
                `${transferredNames.slice(0, 3).join(' + ')} hedef kabın boş hacmi kadar aktarıldı; fazla kısım kaynak kapta kaldı.`
            );
        } else {
            logReactionEvent('Aktarım', `${transferredNames.slice(0, 3).join(' + ')} hedef kaba aktarıldı.`);
        }
    }
    return true;
}

function animateBuretteDispense(buretEl, targetML = 1.0) {
    if (!buretEl || typeof ContainerIonPool.dispenseVolumeML !== 'function') return;
    const srcVessel = vesselStates.get(buretEl.id);
    if (!srcVessel || !srcVessel.contents || srcVessel.contents.length === 0) {
        logReactionEvent('Uyarı', 'Büret şu an boş! Önce büreti seçip içine titrant (asit/baz) ekleyin.');
        return;
    }

    const dstEl = findBestTargetVesselForAction(buretEl, false);
    if (!dstEl) {
        logReactionEvent('Uyarı', 'Altına damlatılacak hedef bir kap (Erlenmayer/Beherglas) bulunamadı.');
        return;
    }
    const dstVessel = vesselStates.get(dstEl.id);
    if (!dstVessel) return;
    if (buretEl.dataset.animating === '1') return;
    buretEl.dataset.animating = '1';

    const origLeft = parseFloat(buretEl.style.left) || 0;
    const origTop = parseFloat(buretEl.style.top) || 0;
    const origZ = buretEl.style.zIndex;
    const dstLeft = parseFloat(dstEl.style.left) || 0;
    const dstTop = parseFloat(dstEl.style.top) || 0;
    const dstW = dstEl.offsetWidth || 100;
    const dstH = dstEl.offsetHeight || 100;
    const srcW = buretEl.offsetWidth || 80;
    const srcH = buretEl.offsetHeight || 150;
    const isAlreadyAttached = buretEl.dataset.attachedTo === dstEl.id;
    const animLeft = isAlreadyAttached ? origLeft : (dstLeft + (dstW - srcW) * 0.5);
    const animTop = isAlreadyAttached ? origTop : Math.max(8, dstTop - srcH * 0.72);

    buretEl.style.zIndex = ++zCounter + 20;
    if (!isAlreadyAttached) {
        buretEl.classList.add('animating-action');
        buretEl.style.left = `${animLeft.toFixed(1)}px`;
        buretEl.style.top = `${animTop.toFixed(1)}px`;
    }

    const visInfo = getVesselPrimaryVisualInfo(srcVessel);
    setTimeout(() => {
        spawnStreamFX(animLeft + srcW * 0.5, animTop + srcH * 0.88, dstLeft + dstW * 0.5, dstTop + dstH * 0.54, visInfo.color, 'drip', 460);
        const res = ContainerIonPool.dispenseVolumeML(srcVessel, dstVessel, targetML);
        if (res.blocked) {
            logReactionEvent('Kapasite Sınırı', `Hedef ${dstEl.dataset.toolId.toUpperCase()} (${dstVessel.capacity} mL) dolu.`);
        } else {
            updateVesselVisuals(buretEl, srcVessel);
            stepSingleVesselSimulation(dstEl, dstVessel, 0.2);
            updateAllMeasurementInstruments();
            logReactionEvent(
                'Titrasyon',
                `Büretten ${res.movedML.toFixed(1)} mL damlatıldı (Toplam harcanan: ${res.totalDispensedML.toFixed(1)} mL).`
            );
        }
    }, isAlreadyAttached ? 90 : 240);

    setTimeout(() => {
        if (!buretEl.dataset.attachedTo && !isAlreadyAttached) {
            buretEl.style.left = `${origLeft.toFixed(1)}px`;
            buretEl.style.top = `${origTop.toFixed(1)}px`;
        }
        setTimeout(() => {
            buretEl.classList.remove('animating-action');
            buretEl.style.zIndex = origZ || ++zCounter;
            delete buretEl.dataset.animating;
        }, 260);
    }, isAlreadyAttached ? 520 : 720);
}

function animatePhaseDrainAction(funnelEl) {
    if (!funnelEl || typeof ContainerIonPool.transferBottomPhase !== 'function') return;
    const srcVessel = vesselStates.get(funnelEl.id);
    if (!srcVessel || !srcVessel.contents || srcVessel.contents.length === 0) {
        logReactionEvent('Uyarı', 'Ayırma hunisi şu an boş! İçine su ve zeytinyağı ekleyebilirsiniz.');
        return;
    }

    const dstEl = findBestTargetVesselForAction(funnelEl, false);
    if (!dstEl) {
        logReactionEvent('Uyarı', 'Alt fazın boşaltılacağı bir hedef kap (Erlenmayer/Beherglas) bulunamadı.');
        return;
    }
    const dstVessel = vesselStates.get(dstEl.id);
    if (!dstVessel) return;
    if (funnelEl.dataset.animating === '1') return;
    funnelEl.dataset.animating = '1';

    const origLeft = parseFloat(funnelEl.style.left) || 0;
    const origTop = parseFloat(funnelEl.style.top) || 0;
    const origZ = funnelEl.style.zIndex;
    const dstLeft = parseFloat(dstEl.style.left) || 0;
    const dstTop = parseFloat(dstEl.style.top) || 0;
    const dstW = dstEl.offsetWidth || 100;
    const dstH = dstEl.offsetHeight || 100;
    const srcW = funnelEl.offsetWidth || 90;
    const srcH = funnelEl.offsetHeight || 130;
    const animLeft = dstLeft + (dstW - srcW) * 0.5;
    const animTop = Math.max(8, dstTop - srcH * 0.72);

    funnelEl.style.zIndex = ++zCounter + 20;
    funnelEl.classList.add('animating-action');
    funnelEl.style.left = `${animLeft.toFixed(1)}px`;
    funnelEl.style.top = `${animTop.toFixed(1)}px`;

    setTimeout(() => {
        const res = ContainerIonPool.transferBottomPhase(srcVessel, dstVessel);
        const streamColor = res.drainedPhase === 'OIL' ? 'rgba(234, 179, 8, 0.85)' : 'rgba(56, 189, 248, 0.8)';
        spawnStreamFX(animLeft + srcW * 0.5, animTop + srcH * 0.88, dstLeft + dstW * 0.5, dstTop + dstH * 0.55, streamColor, 'pour', 620);

        if (res.blocked) {
            logReactionEvent('Kapasite Sınırı', `Hedef ${dstEl.dataset.toolId.toUpperCase()} (${dstVessel.capacity} mL) dolu.`);
        } else {
            updateVesselVisuals(funnelEl, srcVessel);
            stepSingleVesselSimulation(dstEl, dstVessel, 0.2);
            updateAllMeasurementInstruments();
            if (res.drainedPhase === 'AQUEOUS') {
                logReactionEvent(
                    'Faz Ayırma',
                    `Yoğunluğu büyük alt sulu faz (${res.movedML.toFixed(1)} mL) ${dstEl.dataset.toolId.toUpperCase()} kabına alındı; üst yağ fazı hunide kaldı.`
                );
            } else {
                logReactionEvent(
                    'Faz Ayırma',
                    `Ayırma hunisindeki kalan ${res.movedML.toFixed(1)} mL üst organik/yağ fazı aktarıldı.`
                );
            }
        }
    }, 260);

    setTimeout(() => {
        if (!funnelEl.dataset.attachedTo) {
            funnelEl.style.left = `${origLeft.toFixed(1)}px`;
            funnelEl.style.top = `${origTop.toFixed(1)}px`;
        }
        setTimeout(() => {
            funnelEl.classList.remove('animating-action');
            funnelEl.style.zIndex = origZ || ++zCounter;
            delete funnelEl.dataset.animating;
        }, 360);
    }, 900);
}

function animateBrushCleanAction(brushEl, explicitTargetEl = null) {
    if (!brushEl) return;
    let targetEl = explicitTargetEl;
    if (!targetEl && brushEl.dataset.attachedTo) {
        const cand = document.getElementById(brushEl.dataset.attachedTo);
        if (cand && CONTAINER_TOOLS.has(cand.dataset.toolId)) targetEl = cand;
    }
    if (!targetEl) {
        const bLeft = parseFloat(brushEl.style.left) || 0;
        const bTop = parseFloat(brushEl.style.top) || 0;
        let bestTube = null;
        let bestDist = Infinity;
        workspaceItems.querySelectorAll('.workspace-item').forEach(el => {
            const tid = el.dataset.toolId;
            if (!CONTAINER_TOOLS.has(tid) || el === brushEl) return;
            const d = Math.hypot((parseFloat(el.style.left) || 0) - bLeft, (parseFloat(el.style.top) || 0) - bTop);
            const bonus = tid === 'deney-tupu' ? 0 : 120;
            if (d + bonus < bestDist) {
                bestDist = d + bonus;
                bestTube = el;
            }
        });
        targetEl = bestTube;
    }

    if (!targetEl) {
        logReactionEvent('Uyarı', 'Fırçalanacak bir deney tüpü veya cam kap bulunamadı.');
        return;
    }
    const targetVessel = vesselStates.get(targetEl.id);
    if (!targetVessel) return;
    if (brushEl.dataset.animating === '1') return;
    brushEl.dataset.animating = '1';

    const origLeft = parseFloat(brushEl.style.left) || 0;
    const origTop = parseFloat(brushEl.style.top) || 0;
    const origZ = brushEl.style.zIndex;
    const tLeft = parseFloat(targetEl.style.left) || 0;
    const tTop = parseFloat(targetEl.style.top) || 0;
    const tW = targetEl.offsetWidth || 64;
    const bW = brushEl.offsetWidth || 72;
    const bH = brushEl.offsetHeight || 82;

    brushEl.style.zIndex = ++zCounter + 20;
    brushEl.classList.add('animating-action', 'is-stirring');
    brushEl.style.left = `${(tLeft + (tW - bW) * 0.5).toFixed(1)}px`;
    brushEl.style.top = `${Math.max(8, tTop - bH * 0.42).toFixed(1)}px`;

    setTimeout(() => {
        targetVessel.manualHeating = false;
        ContainerIonPool.clearContainer(targetVessel);
        updateVesselVisuals(targetEl, targetVessel);
        updateAllMeasurementInstruments();
        logReactionEvent('Temizlik', `Deney tüpü fırçası ile ${targetEl.dataset.toolId.toUpperCase()} fırçalanarak temizlendi.`);
    }, 360);

    setTimeout(() => {
        brushEl.classList.remove('is-stirring');
        if (!brushEl.dataset.attachedTo) {
            brushEl.style.left = `${origLeft.toFixed(1)}px`;
            brushEl.style.top = `${origTop.toFixed(1)}px`;
        }
        setTimeout(() => {
            brushEl.classList.remove('animating-action');
            brushEl.style.zIndex = origZ || ++zCounter;
            delete brushEl.dataset.animating;
        }, 320);
    }, 760);
}

function animateGrindAction(mortarEl) {
    if (!mortarEl) return;
    const vessel = vesselStates.get(mortarEl.id);
    if (!vessel) return;
    const hasSolids = (vessel.contents || []).some(m => m.state === 'SOLID');
    if (!hasSolids) {
        logReactionEvent('Uyarı', 'Havan içinde öğütülecek bir katı madde bulunmuyor.');
        return;
    }

    mortarEl.classList.add('is-stirring');
    const cLeft = (parseFloat(mortarEl.style.left) || 0) + (mortarEl.offsetWidth || 88) * 0.5;
    const cTop = (parseFloat(mortarEl.style.top) || 0) + (mortarEl.offsetHeight || 70) * 0.35;
    spawnStreamFX(cLeft - 10, cTop - 16, cLeft + 8, cTop + 6, 'rgba(203, 213, 225, 0.9)', 'solid', 420);
    stepSingleVesselSimulation(mortarEl, vessel, 0.25);
    logReactionEvent('Öğütme', 'Havan içindeki katı madde ezilerek toz haline getirildi ve tepkime yüzey alanı artırıldı.');

    setTimeout(() => {
        mortarEl.classList.remove('is-stirring');
    }, 620);
}

// Mıknatısla tutunma (snap) anında otomatik numune çekme veya aktarma (Animasyonlu)
function handleSnapChemicalInteraction(plugEl, socketEl) {
    if (!plugEl || !socketEl) return;
    const plugTool = plugEl.dataset.toolId;
    const socketTool = socketEl.dataset.toolId;

    // 1. Damlalık veya baget pH kağıdına değdiğinde pH kağıdını güncelle
    if (socketTool === 'ph-kagidi' || plugTool === 'ph-kagidi') {
        updateAllMeasurementInstruments();
        return;
    }

    // 2. Deney tüpü fırçası kaba/tüpe tutunduğunda kabı fırçalayıp temizle
    if (plugTool === 'deney-tupu-fircasi' && CONTAINER_TOOLS.has(socketTool)) {
        const sv = vesselStates.get(socketEl.id);
        if (sv && sv.contents && sv.contents.length > 0) {
            animateBrushCleanAction(plugEl, socketEl);
        }
        return;
    }

    if (!CONTAINER_TOOLS.has(plugTool) || !CONTAINER_TOOLS.has(socketTool)) return;

    const plugVessel = vesselStates.get(plugEl.id);
    const socketVessel = vesselStates.get(socketEl.id);
    if (!plugVessel || !socketVessel) return;

    // Büret ve ayırma hunisi snap anında otomatik boşaltma yapmaz; musluk butonlarıyla kontrollü damlatma yapar.
    const isTransferTool = ['damlalik', 'pipet', 'spatul', 'piset'].includes(plugTool);

    if (plugVessel.contents.length > 0 && isTransferTool) {
        wakeSimulationLoop();
        const fraction = plugTool === 'piset' ? 0.15 : 1.0;
        const visInfo = getVesselPrimaryVisualInfo(plugVessel);
        const pLeft = parseFloat(plugEl.style.left) || 0;
        const pTop = parseFloat(plugEl.style.top) || 0;
        const pW = plugEl.offsetWidth || 70;
        const pH = plugEl.offsetHeight || 85;
        const sLeft = parseFloat(socketEl.style.left) || 0;
        const sTop = parseFloat(socketEl.style.top) || 0;
        const sW = socketEl.offsetWidth || 100;
        const sH = socketEl.offsetHeight || 100;
        spawnStreamFX(pLeft + pW * 0.5, pTop + pH * 0.78, sLeft + sW * 0.5, sTop + sH * 0.55, visInfo.color, 'drip', 560);
        transferBetweenVessels(plugEl, socketEl, fraction);
    } else if (isTransferTool && socketVessel.contents.length > 0) {
        // Eğer pipet/damlalık/spatül boşsa ve dolu bir kaba daldırıldıysa -> içinden animasyonla numune çek!
        const sampleFraction = plugTool === 'damlalik' ? 0.08 : (plugTool === 'pipet' ? 0.18 : 0.15);
        const visInfo = getVesselPrimaryVisualInfo(socketVessel);
        const pLeft = parseFloat(plugEl.style.left) || 0;
        const pTop = parseFloat(plugEl.style.top) || 0;
        const pW = plugEl.offsetWidth || 70;
        const pH = plugEl.offsetHeight || 85;
        const sLeft = parseFloat(socketEl.style.left) || 0;
        const sTop = parseFloat(socketEl.style.top) || 0;
        const sW = socketEl.offsetWidth || 100;
        const sH = socketEl.offsetHeight || 100;
        plugEl.classList.add('pipette-drawing');
        setTimeout(() => plugEl.classList.remove('pipette-drawing'), 620);
        spawnStreamFX(sLeft + sW * 0.5, sTop + sH * 0.62, pLeft + pW * 0.5, pTop + pH * 0.78, visInfo.color, 'draw', 580);
        transferBetweenVessels(socketEl, plugEl, sampleFraction);
    }
}

// ==========================================
// Canlı Tepkime Gözlem Kaydı (#reaction-log)
// ==========================================
function logReactionEvent(ruleTitle, messageText) {
    if (!reactionLog || !reactionLogList) return;
    reactionLog.classList.remove('hidden');

    const entry = document.createElement('div');
    entry.className = 'reaction-log-entry';
    entry.innerHTML = `<span class="reaction-log-rule">[${escapeHTML(ruleTitle)}]</span>${escapeHTML(messageText)}`;
    reactionLogList.prepend(entry);

    while (reactionLogList.children.length > 25) {
        reactionLogList.removeChild(reactionLogList.lastChild);
    }
}

if (reactionLogClear) {
    reactionLogClear.addEventListener('click', () => {
        if (reactionLogList) reactionLogList.innerHTML = '';
        if (reactionLog) reactionLog.classList.add('hidden');
    });
}

// ==========================================
// Isı Kaynağı Kontrolü (İspirto Ocağı / Bunsen Beki + Doğrudan Isıtma Butonu)
// ==========================================
function getExternalHeatingPowerForVessel(vesselEl) {
    if (!vesselEl) return 0;
    const vessel = vesselStates.get(vesselEl.id);
    let power = 0;

    if (vessel && vessel.manualHeating) {
        power = 220;
    }

    const burners = [...workspaceItems.querySelectorAll('.workspace-item[data-tool-id="ispirto-ocagi"]')];
    if (burners.length > 0) {
        const vRect = {
            cx: (parseFloat(vesselEl.style.left) || 0) + (vesselEl.offsetWidth || 95) * 0.5,
            bottom: (parseFloat(vesselEl.style.top) || 0) + (vesselEl.offsetHeight || 95)
        };

        for (const burner of burners) {
            if (burner.dataset.lit === 'false') continue;
            const bCx = (parseFloat(burner.style.left) || 0) + (burner.offsetWidth || 86) * 0.5;
            const bTop = (parseFloat(burner.style.top) || 0);
            const dx = Math.abs(vRect.cx - bCx);
            const dy = bTop - vRect.bottom;

            // Sac ayağı + amyant tel üzerinde veya doğrudan ispirto ocağının üstündeyse ısıt
            if (dx < 68 && dy > -95 && dy < 75) {
                power = 220; // Watt eşdeğeri ısıtma gücü
                break;
            }
        }
    }

    vesselEl.classList.toggle('is-heating', power > 0);
    const heatBtn = vesselEl.querySelector('.btn-heat');
    if (heatBtn && HEATABLE_TOOLS.has(vesselEl.dataset.toolId)) {
        heatBtn.textContent = power > 0 ? '🔥 Isıtmayı Durdur' : '🔥 Isıt';
    }
    return power;
}

// ==========================================
// Katı Maddelerin (state: "SOLID") Özgün Dokulu ve Karışmayan Vektörel Render Sistemi
// ==========================================
function getDeterministicHash(str, idx) {
    let h = 2166136261 ^ (idx * 16777619);
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
}

function renderSingleSolidPieceSVG(solidOrId, cx, cy, scale, rotDeg, pieceIdx) {
    const transform = `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${scale.toFixed(2)})`;
    const solidObj = typeof solidOrId === 'object' && solidOrId !== null
        ? solidOrId
        : (window.MaterialRegistry ? MaterialRegistry.get(solidOrId) : null) || { id: String(solidOrId) };
    const solidId = solidObj.id || String(solidOrId);
    const tex = solidObj.textureType || '';

    // 1. Alüminyum (Al): Köşeli, kıvrımlı parlak metalik folyo parçaları
    if (solidId === 'aluminum_metal' || tex === 'foil') {
        return `
            <g transform="${transform}">
                <polygon points="-7,-3 -2,-6 7,-4 5,4 -1,6 -8,3" fill="#cbd5e1" stroke="#64748b" stroke-width="0.7" stroke-linejoin="round"/>
                <polygon points="-7,-3 -2,-6 3,-1 -1,6 -8,3" fill="#f1f5f9"/>
                <polygon points="-2,-6 7,-4 5,4 1,0" fill="#94a3b8"/>
                <polyline points="-5,-2 0,-4 4,2" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round"/>
            </g>
        `;
    }

    // 2. Altın (Au): Parlak altın külçe ve granül parçacıkları
    if (solidId === 'gold_metal' || tex === 'gold_nugget') {
        return `
            <g transform="${transform}">
                <path d="M-6,-2 C-7,-5 -2,-7 3,-5 C7,-4 8,1 5,4 C2,6 -4,6 -6,2 Z" fill="#eab308" stroke="#854d0e" stroke-width="0.75"/>
                <path d="M-5,-2 C-4,-5 1,-5 4,-3 C5,-1 2,2 -2,2 Z" fill="#facc15"/>
                <path d="M-4,2 C0,4 4,3 5,1 C4,4 -1,5 -4,2 Z" fill="#a16207"/>
                <circle cx="-1.8" cy="-2.6" r="1.3" fill="#fef9c3"/>
            </g>
        `;
    }

    // 3. Bakır (Cu): Kızıl-kahve bakır talaş ve kıvrımlı tel parçaları
    if (solidId === 'copper_metal' || tex === 'copper_turnings') {
        if (pieceIdx % 2 === 0) {
            return `
                <g transform="${transform}">
                    <path d="M-8,2 C-6,-5 -1,-5 1,0 C3,5 7,4 9,-2" fill="none" stroke="#7c2d12" stroke-width="3.0" stroke-linecap="round"/>
                    <path d="M-8,2 C-6,-5 -1,-5 1,0 C3,5 7,4 9,-2" fill="none" stroke="#d97706" stroke-width="2.0" stroke-linecap="round"/>
                    <path d="M-7,1 C-5,-4 -1,-4 1,0" fill="none" stroke="#fdba74" stroke-width="0.8" stroke-linecap="round"/>
                </g>
            `;
        }
        return `
            <g transform="${transform}">
                <path d="M-7,-2 Q0,-7 7,-1 Q4,5 -3,4 Q-8,2 -7,-2 Z" fill="#b45309" stroke="#7c2d12" stroke-width="0.7"/>
                <path d="M-5,-2 Q0,-5 5,-1 Q2,2 -3,1 Z" fill="#f59e0b"/>
                <path d="M-4,-2 Q0,-4 4,-1" fill="none" stroke="#ffedd5" stroke-width="0.75" stroke-linecap="round"/>
            </g>
        `;
    }

    // 4. Demir (Fe): Koyu çelik çivi ve metal talaş parçaları
    if (solidId === 'iron_metal' || tex === 'nail') {
        if (pieceIdx % 2 === 0) {
            return `
                <g transform="${transform}">
                    <rect x="-8.5" y="-2.6" width="2.4" height="5.2" rx="0.6" fill="#1e293b" stroke="#0f172a" stroke-width="0.5"/>
                    <polygon points="-6.2,-1.5 6.5,-1.2 9.5,0 6.5,1.2 -6.2,1.5" fill="#475569" stroke="#1e293b" stroke-width="0.65"/>
                    <line x1="-5.5" y1="-0.6" x2="6.0" y2="-0.5" stroke="#cbd5e1" stroke-width="0.75" stroke-linecap="round"/>
                </g>
            `;
        }
        return `
            <g transform="${transform}">
                <polygon points="-6,-3 1,-5 7,-2 5,4 -3,5 -7,1" fill="#334155" stroke="#0f172a" stroke-width="0.7"/>
                <polygon points="-5,-2 1,-4 4,-1 -1,2" fill="#64748b"/>
                <line x1="-4" y1="-2" x2="2" y2="-3" stroke="#94a3b8" stroke-width="0.8"/>
            </g>
        `;
    }

    // 5. Çinko (Zn): Mavimsi-gri fasetli metalik granüller
    if (solidId === 'zinc_metal' || tex === 'granule_zinc') {
        return `
            <g transform="${transform}">
                <polygon points="-6,-2 -2,-6 5,-5 7,1 3,5 -4,5" fill="#64748b" stroke="#334155" stroke-width="0.75" stroke-linejoin="round"/>
                <polygon points="-6,-2 -2,-6 5,-5 1,0 -4,1" fill="#94a3b8"/>
                <polygon points="1,0 5,-5 7,1 3,5 -4,5" fill="#475569"/>
                <line x1="-2" y1="-5" x2="3" y2="-3" stroke="#e2e8f0" stroke-width="0.85" stroke-linecap="round"/>
            </g>
        `;
    }

    // 6. Magnezyum (Mg): Gümüşi-beyaz kıvrımlı magnezyum şeritler
    if (solidId === 'magnesium_metal' || tex === 'ribbon') {
        return `
            <g transform="${transform}">
                <path d="M-8,-2 Q-3,-6 2,-1 Q6,3 8,-1 L8,3 Q5,7 1,2 Q-3,-2 -8,2 Z" fill="#cbd5e1" stroke="#475569" stroke-width="0.7"/>
                <path d="M-7,-1 Q-3,-4 2,0 Q6,4 7,0" fill="none" stroke="#f8fafc" stroke-width="1.1" stroke-linecap="round"/>
            </g>
        `;
    }

    // 7. Cıva (Hg): Dibe çöken parlak gümüşi sıvı metal küreleri
    if (solidId === 'mercury_metal' || tex === 'mercury_globule') {
        return `
            <g transform="${transform}">
                <ellipse cx="0" cy="0" rx="6.5" ry="4.8" fill="#94a3b8" stroke="#334155" stroke-width="0.7"/>
                <ellipse cx="-1.0" cy="-1.0" rx="4.5" ry="3.0" fill="#e2e8f0"/>
                <ellipse cx="-2.4" cy="-1.8" rx="2.0" ry="1.2" fill="#ffffff"/>
            </g>
        `;
    }

    // 8. Bizmut (Bi): İridize renkli basamaklı kristal
    if (solidId === 'bismuth_metal' || tex === 'bismuth_crystal') {
        return `
            <g transform="${transform}">
                <polygon points="-6,-4 5,-4 6,4 -5,5" fill="#7e22ce" stroke="#3b0764" stroke-width="0.7"/>
                <polygon points="-4,-2 3,-2 4,2 -3,3" fill="#0ea5e9"/>
                <polygon points="-2,-1 1,-1 2,1 -1,1" fill="#facc15"/>
            </g>
        `;
    }

    // 9. Kurşun (Pb): Ağır mat koyu gri bilye
    if (solidId === 'lead_metal' || tex === 'lead_shot') {
        return `
            <g transform="${transform}">
                <circle cx="0" cy="0" r="5.3" fill="#334155" stroke="#0f172a" stroke-width="0.75"/>
                <circle cx="-1.6" cy="-1.6" r="2.2" fill="#64748b"/>
                <circle cx="-2.2" cy="-2.2" r="0.9" fill="#cbd5e1"/>
            </g>
        `;
    }

    // 10. Titanyum (Ti), Kobalt (Co), Nikel (Ni), Platin (Pt), Krom (Cr), Antimon (Sb), Gümüş (Ag), Kadmiyum (Cd), Kalay (Sn)
    if (tex === 'cylinder_metal' || tex === 'disc_cobalt' || tex === 'plate_silver' || tex === 'mirror_shard' || tex === 'bead_silver') {
        if (tex === 'cylinder_metal') {
            return `
                <g transform="${transform}">
                    <rect x="-6" y="-4" width="12" height="8" rx="2" fill="#64748b" stroke="#1e293b" stroke-width="0.7"/>
                    <rect x="-4.5" y="-2.5" width="9" height="2.2" rx="1" fill="#cbd5e1"/>
                </g>
            `;
        }
        if (tex === 'disc_cobalt') {
            return `
                <g transform="${transform}">
                    <ellipse cx="0" cy="0" rx="6.2" ry="4.4" fill="#64748b" stroke="#1e3a8a" stroke-width="0.7"/>
                    <ellipse cx="-1" cy="-0.8" rx="4.2" ry="2.6" fill="#93c5fd"/>
                </g>
            `;
        }
        if (tex === 'plate_silver' || tex === 'mirror_shard') {
            return `
                <g transform="${transform}">
                    <polygon points="-7,-3 4,-5 7,2 -4,5" fill="#cbd5e1" stroke="#475569" stroke-width="0.7"/>
                    <polygon points="-5,-2 3,-4 5,1 -3,3" fill="#f8fafc"/>
                    <line x1="-4" y1="-2" x2="3" y2="0" stroke="#ffffff" stroke-width="1.0"/>
                </g>
            `;
        }
        return `
            <g transform="${transform}">
                <ellipse cx="0" cy="0" rx="6.0" ry="4.5" fill="#cbd5e1" stroke="#475569" stroke-width="0.7"/>
                <ellipse cx="-0.8" cy="-0.8" rx="4.4" ry="3.0" fill="#f1f5f9"/>
                <ellipse cx="-2.0" cy="-1.5" rx="1.8" ry="1.1" fill="#ffffff"/>
            </g>
        `;
    }

    // 11. Alkali ve Toprak Alkali Metaller (Li, K, Rb, Na, Ba, Ca, Mn)
    if (tex === 'alkali_chunk' || tex === 'granule_dark' || tex === 'granule_matte') {
        const baseFill = solidId === 'potassium_metal' ? '#e9d5ff' : (tex === 'granule_dark' ? '#475569' : '#cbd5e1');
        const hiFill = solidId === 'potassium_metal' ? '#faf5ff' : (tex === 'granule_dark' ? '#94a3b8' : '#f8fafc');
        return `
            <g transform="${transform}">
                <polygon points="-6,-3 3,-5 7,-1 5,4 -4,5 -7,1" fill="${baseFill}" stroke="#334155" stroke-width="0.7"/>
                <polygon points="-5,-2 2,-4 5,-1 0,2" fill="${hiFill}"/>
            </g>
        `;
    }

    // 12. Altın Yağmuru Çökeltisi (PbI2) ve Sarı Çökeltiler (AgI, Ag2CO3, AgBr)
    if (tex === 'precipitate_gold_rain' || tex === 'precipitate_yellow' || tex === 'precipitate_cream') {
        const mainCol = tex === 'precipitate_cream' ? '#fef08a' : '#facc15';
        const strokeCol = tex === 'precipitate_cream' ? '#ca8a04' : '#a16207';
        return `
            <g transform="${transform}">
                <polygon points="0,-6 5,-3 5,3 0,6 -5,3 -5,-3" fill="${mainCol}" stroke="${strokeCol}" stroke-width="0.7"/>
                <polygon points="0,-4 3,-2 0,1 -3,-2" fill="#fef9c3"/>
                <circle cx="-1.2" cy="-1.5" r="1.1" fill="#ffffff"/>
            </g>
        `;
    }

    // 13. Renkli Hidroksit ve Oksit Çökeltileri: Cu(OH)2 (Mavi Jel), Fe(OH)3 / Fe2O3 (Kızıl-Kahve Pas), Fe(OH)2 (Kirli Yeşil)
    if (tex === 'precipitate_blue' || tex === 'precipitate_rust' || tex === 'precipitate_green') {
        const fillCol = tex === 'precipitate_blue' ? '#0ea5e9' : (tex === 'precipitate_rust' ? '#b45309' : '#4d7c0f');
        const hiCol = tex === 'precipitate_blue' ? '#7dd3fc' : (tex === 'precipitate_rust' ? '#d97706' : '#84cc16');
        const strokeCol = tex === 'precipitate_blue' ? '#0369a1' : (tex === 'precipitate_rust' ? '#7c2d12' : '#365314');
        return `
            <g transform="${transform}">
                <path d="M-6,1 C-7,-3 -3,-6 1,-5 C5,-5 8,-2 6,2 C5,5 -4,6 -6,1 Z" fill="${fillCol}" stroke="${strokeCol}" stroke-width="0.7"/>
                <ellipse cx="-1" cy="-1.5" rx="3.4" ry="2.0" fill="${hiCol}"/>
            </g>
        `;
    }

    // 14. Renkli Kristal Tuzlar: KMnO4 (Mor), K2Cr2O7 (Turuncu), CuSO4 (Mavi), FeSO4 (Yeşil), FeCl3 (Kehribar), Fenol (Pembe)
    if (tex === 'crystal_purple' || tex === 'crystal_orange' || tex === 'crystal_blue' || tex === 'crystal_green' || tex === 'crystal_amber' || tex === 'crystal_pink') {
        const palette = {
            'crystal_purple': ['#7e22ce', '#c084fc', '#4c1d95'],
            'crystal_orange': ['#ea580c', '#fdba74', '#9a3412'],
            'crystal_blue':   ['#0284c7', '#7dd3fc', '#075985'],
            'crystal_green':  ['#10b981', '#6ee7b7', '#065f46'],
            'crystal_amber':  ['#d97706', '#fde047', '#78350f'],
            'crystal_pink':   ['#f472b6', '#fce7f3', '#9d174d']
        }[tex];
        return `
            <g transform="${transform}">
                <polygon points="0,-6 6,-2 4,5 -4,5 -6,-2" fill="${palette[0]}" stroke="${palette[2]}" stroke-width="0.7"/>
                <polygon points="0,-6 5,-2 0,1 -4,-2" fill="${palette[1]}"/>
            </g>
        `;
    }

    // 15. Kum / Kuvars (SiO2): Sarımsı-beyaz kuvars kum tanecikleri
    if (solidId === 'silicon_dioxide' || tex === 'sand_grains') {
        return `
            <g transform="${transform}">
                <circle cx="-3" cy="1" r="2.8" fill="#fde68a" stroke="#b45309" stroke-width="0.6"/>
                <circle cx="2.5" cy="-1" r="3.1" fill="#fcd34d" stroke="#b45309" stroke-width="0.6"/>
                <circle cx="0.5" cy="2.5" r="2.5" fill="#fef3c7" stroke="#b45309" stroke-width="0.55"/>
            </g>
        `;
    }

    // 16. İğne Kristaller (KNO3, Benzoik Asit)
    if (tex === 'needle_crystal') {
        return `
            <g transform="${transform}">
                <polygon points="-8,-1.5 8,-0.8 7,1.6 -7,1.2" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.6"/>
                <polygon points="-6,2.0 6,-2.5 5,-0.5 -5,3.2" fill="#ffffff" stroke="#94a3b8" stroke-width="0.55"/>
            </g>
        `;
    }

    // 17. Buz (H2O(k)): Yarı saydam buz kristali küpleri
    if (solidId === 'ice_solid' || tex === 'ice_cube') {
        return `
            <g transform="${transform}">
                <polygon points="0,-6 6,-3 6,4 0,7 -6,4 -6,-3" fill="rgba(224, 242, 254, 0.88)" stroke="#38bdf8" stroke-width="0.7"/>
                <polygon points="0,-6 6,-3 0,0 -6,-3" fill="#f0f9ff"/>
                <line x1="-3" y1="-2" x2="3" y2="2" stroke="#ffffff" stroke-width="0.9"/>
            </g>
        `;
    }

    // 18. Kübik Tuz Kristalleri (NaCl, KCl, KI, Şap, Sitrik Asit vb.)
    if (tex === 'crystal_cube' || tex === 'crystal_white') {
        return `
            <g transform="${transform}">
                <polygon points="0,-6 6,-3 6,4 0,7 -6,4 -6,-3" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.7"/>
                <polygon points="0,-6 6,-3 0,0 -6,-3" fill="#ffffff"/>
                <polygon points="0,0 6,-3 6,4 0,7" fill="#e2e8f0"/>
                <line x1="0" y1="-6" x2="0" y2="7" stroke="#cbd5e1" stroke-width="0.6"/>
            </g>
        `;
    }

    // 19. Beyaz Toz, Mermer, Kireç, Beyaz Çökelti (AgCl, BaSO4, CaCO3, Al2O3, ZnO, CaO, MgO vb.)
    return `
        <g transform="${transform}">
            <polygon points="-6,-1 -2,-5 4,-4 7,0 4,4 -3,5" fill="${solidObj.color || '#f8fafc'}" stroke="#94a3b8" stroke-width="0.7" stroke-linejoin="round"/>
            <polygon points="-5,-1 -2,-4 3,-3 1,1 -4,1" fill="#ffffff"/>
            <polygon points="1,1 4,-4 7,0 4,4 -3,5" fill="#e2e8f0"/>
            <circle cx="-2" cy="-2" r="0.9" fill="#cbd5e1"/>
        </g>
    `;
}

function renderSolidParticlesHTML(sunkenSolids) {
    if (!sunkenSolids || sunkenSolids.length === 0) return '';

    const groupCount = sunkenSolids.length;
    const piecesSVG = [];

    // Her katı madde türü kendi kimliğini ve dokusunu korur; renkler asla birbirine karışmaz (No Blending).
    // Birden fazla katı aynı kaba atıldığında kabın tabanında yan yana ve katmanlı fiziksel yığın oluştururlar.
    sunkenSolids.forEach((solid, groupIdx) => {
        const mass = Math.max(0.5, solid.mass || 3.0);
        const pieceCount = Math.min(11, Math.max(4, Math.ceil(mass / 1.4) + 2));

        // Birden fazla katı varsa tabanı yatay bölgelere ayır + doğal sınır geçişi sağla
        const spanWidth = 64 / groupCount;
        const zoneLeft = 18 + groupIdx * spanWidth;

        for (let i = 0; i < pieceCount; i++) {
            const h1 = getDeterministicHash(solid.id, i * 3 + 1);
            const h2 = getDeterministicHash(solid.id, i * 3 + 2);
            const h3 = getDeterministicHash(solid.id, i * 3 + 3);

            const row = Math.floor(i / 4);
            const colInRow = i % 4;
            const colRatio = (colInRow + 0.25 + (h1 - 0.5) * 0.45) / Math.min(4, pieceCount);

            const cx = Math.max(15, Math.min(85, zoneLeft + colRatio * spanWidth + (h2 - 0.5) * 6));
            const cy = Math.max(30, Math.min(55, 53.5 - row * 5.2 - h2 * 3.0));
            const rotDeg = (h3 - 0.5) * 52;
            const scale = 0.82 + (h1 * 0.28);

            piecesSVG.push(renderSingleSolidPieceSVG(solid, cx, cy, scale, rotDeg, i));
        }
    });

    return `
        <svg class="solids-svg" viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
            ${piecesSVG.join('')}
        </svg>
    `;
}

// ==========================================
// Kap Görsellerini ve Telemetriyi Güncelleme
// ==========================================
function blendLiquidColors(liquids) {
    if (!liquids || liquids.length === 0) return 'rgba(186, 230, 253, 0.45)';

    // pH veya indikatör/tuz durumuna göre gerçekçi çözelti rengi
    let totalVol = 0;
    let rSum = 0, gSum = 0, bSum = 0, aSum = 0;

    for (const m of liquids) {
        const v = Math.max(0.1, m.volume);
        totalVol += v;
        const rgba = parseColorToRGBA(m.color || 'rgba(186, 230, 253, 0.45)');
        rSum += rgba.r * v;
        gSum += rgba.g * v;
        bSum += rgba.b * v;
        aSum += rgba.a * v;
    }

    const r = Math.round(rSum / totalVol);
    const g = Math.round(gSum / totalVol);
    const b = Math.round(bSum / totalVol);
    const a = Math.min(0.88, Math.max(0.35, +(aSum / totalVol).toFixed(2)));
    return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function parseColorToRGBA(colorStr) {
    if (!colorStr) return { r: 186, g: 230, b: 253, a: 0.45 };
    if (colorStr.startsWith('#')) {
        const hex = colorStr.slice(1);
        const bigint = parseInt(hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex, 16);
        return {
            r: (bigint >> 16) & 255,
            g: (bigint >> 8) & 255,
            b: bigint & 255,
            a: 0.75
        };
    }
    const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
        return {
            r: parseInt(match[1], 10),
            g: parseInt(match[2], 10),
            b: parseInt(match[3], 10),
            a: match[4] !== undefined ? parseFloat(match[4]) : 0.65
        };
    }
    return { r: 186, g: 230, b: 253, a: 0.45 };
}

function hasAnyOtherVesselWithContents(excludeId) {
    for (const [id, v] of vesselStates.entries()) {
        if (id !== excludeId && v && v.contents && v.contents.length > 0) {
            return true;
        }
    }
    return false;
}

function refreshAllActionButtonsVisibility() {
    for (const [id, v] of vesselStates.entries()) {
        const el = document.getElementById(id);
        if (!el) continue;
        const hasContents = !!(v.contents && v.contents.length > 0);
        const hasSolids = Boolean(v.contents && v.contents.some(m => m.state === 'SOLID'));
        const toolId = el.dataset.toolId;
        const isSampling = SAMPLING_TOOLS.has(toolId);

        el.classList.toggle('item-empty-btn-visible', hasContents);
        el.classList.toggle('item-pour-btn-visible', hasContents);
        el.classList.toggle('item-draw-btn-visible', isSampling || hasAnyOtherVesselWithContents(id));
        el.classList.toggle('item-stir-btn-visible', hasContents && !isSampling && toolId !== 'piset');
        el.classList.toggle('item-has-solids', toolId === 'havan' && hasSolids);
    }
}

function updateVesselVisuals(itemEl, vessel) {
    if (!itemEl || !vessel) return;
    const liquidEl = itemEl.querySelector('.vessel-liquid');
    const oilEl = itemEl.querySelector('.vessel-oil-layer');
    const solidsLayerEl = itemEl.querySelector('.vessel-solids-layer');
    const floaterEl = itemEl.querySelector('.vessel-floater');
    const bubblesEl = itemEl.querySelector('.vessel-bubbles');
    const gasCloudEl = itemEl.querySelector('.vessel-gas-cloud');
    const flameEl = itemEl.querySelector('.vessel-flame');
    const telemetryEl = itemEl.querySelector('.vessel-telemetry');

    const contents = vessel.contents || [];
    const hasContents = contents.length > 0;
    const toolId = itemEl.dataset.toolId;
    const isSampling = SAMPLING_TOOLS.has(toolId);

    itemEl.classList.toggle('item-empty-btn-visible', hasContents);
    itemEl.classList.toggle('item-pour-btn-visible', hasContents);
    itemEl.classList.toggle('item-draw-btn-visible', isSampling || hasAnyOtherVesselWithContents(itemEl.id));
    itemEl.classList.toggle('item-stir-btn-visible', hasContents && !isSampling && toolId !== 'piset');
    refreshAllActionButtonsVisibility();

    if (!hasContents) {
        if (liquidEl) liquidEl.style.height = '0%';
        if (oilEl) {
            oilEl.style.display = 'none';
            oilEl.style.height = '0%';
            oilEl.style.bottom = '0%';
        }
        if (solidsLayerEl) {
            solidsLayerEl.innerHTML = '';
            solidsLayerEl.dataset.renderKey = '';
        }
        if (floaterEl) {
            floaterEl.style.display = 'none';
            floaterEl.innerHTML = '';
        }
        if (bubblesEl) bubblesEl.innerHTML = '';
        if (gasCloudEl) gasCloudEl.style.opacity = '0';
        if (flameEl) flameEl.classList.remove('active');
        if (telemetryEl) telemetryEl.classList.remove('visible');
        return;
    }

    // Sadece LIQUID ve AQUEOUS fazdaki maddeler sıvı olarak render edilir; SOLID maddeler sıvı katmanına asla dahil edilmez
    const liquids = contents.filter(m => m.state === 'LIQUID' || m.state === 'AQUEOUS');
    const aqueousLiquids = liquids.filter(m => m.layerPosition !== 'UPPER_IMMISCIBLE');
    const oilLiquids = liquids.filter(m => m.layerPosition === 'UPPER_IMMISCIBLE');
    const solids = contents.filter(m => m.state === 'SOLID');
    const gases = contents.filter(m => m.state === 'GAS');
    const plasmas = contents.filter(m => m.state === 'PLASMA');

    const aqLiquidVol = aqueousLiquids.reduce((s, m) => s + (m.volume || 0), 0);
    const oilLiquidVol = oilLiquids.reduce((s, m) => s + (m.volume || 0), 0);
    const totalLiquidVol = aqLiquidVol + oilLiquidVol;
    const sunkenSolids = solids.filter(m => m.layerPosition !== 'SURFACE_FLOAT');
    const floatingSolids = solids.filter(m => m.layerPosition === 'SURFACE_FLOAT');

    const geom = VESSEL_CHAMBER_GEOMETRY[vessel.toolId] || {};
    const maxFillPct = geom.maxFillPct || 86;
    const cap = Math.max(1, vessel.capacity || DEFAULT_CONTAINER_CAPACITIES[vessel.toolId] || 250);
    const clampedLiquidVol = Math.min(cap, totalLiquidVol);
    const liquidPct = clampedLiquidVol > 0
        ? Math.min(maxFillPct, Math.max(8, (clampedLiquidVol / cap) * maxFillPct))
        : 0;
    const aqPct = totalLiquidVol > 0 && aqLiquidVol > 0
        ? Math.max(4, (aqLiquidVol / totalLiquidVol) * liquidPct)
        : 0;
    const oilPct = totalLiquidVol > 0 && oilLiquidVol > 0
        ? Math.min(maxFillPct - aqPct, Math.max(aqLiquidVol > 0 ? 5 : 8, (oilLiquidVol / totalLiquidVol) * liquidPct))
        : 0;

    if (liquidEl) {
        liquidEl.style.height = `${aqPct.toFixed(1)}%`;
        if (aqLiquidVol > 0) {
            const baseLiqColor = blendLiquidColors(aqueousLiquids);
            liquidEl.style.backgroundColor = baseLiqColor;

            // Kireç suyu + CO2 çökelmesi (renksiz çözeltide CaCO3) varsa sıvıyı hafif bulandır
            const hasCarbonatePrecip = sunkenSolids.some(s => s.solubility_in_water === 0.0 && Array.isArray(s.tags) && s.tags.includes('carbonate'));
            if (hasCarbonatePrecip && (baseLiqColor.includes('186, 230, 253') || baseLiqColor.includes('219, 234, 254'))) {
                liquidEl.style.backgroundColor = 'rgba(241, 245, 249, 0.78)';
            }
        }
    }

    if (oilEl) {
        if (oilPct > 0) {
            oilEl.style.display = 'block';
            oilEl.style.bottom = `${aqPct.toFixed(1)}%`;
            oilEl.style.height = `${oilPct.toFixed(1)}%`;
        } else {
            oilEl.style.display = 'none';
            oilEl.style.bottom = '0%';
            oilEl.style.height = '0%';
        }
    }

    // Dibe çöken katıları (state: "SOLID") bağımsız dokulu vektör parçacıklar olarak render et
    if (solidsLayerEl) {
        const renderKey = sunkenSolids.map(s => `${s.id}:${Math.ceil((s.mass || 0) * 2)}`).join('|');
        if (solidsLayerEl.dataset.renderKey !== renderKey) {
            solidsLayerEl.dataset.renderKey = renderKey;
            solidsLayerEl.innerHTML = renderSolidParticlesHTML(sunkenSolids);
        }
    }

    // Yüzeyde yüzen katılar (Örn: Li, K, Na d < 1.0)
    if (floaterEl) {
        if (floatingSolids.length > 0) {
            floaterEl.style.display = 'block';
            floaterEl.style.bottom = `${Math.max(4, liquidPct - 3).toFixed(1)}%`;
            const floatSolid = floatingSolids[0];
            floaterEl.innerHTML = `
                <svg viewBox="-10 -8 20 16" width="18" height="12" xmlns="http://www.w3.org/2000/svg">
                    ${renderSingleSolidPieceSVG(floatSolid, 0, 0, 1.0, -6, 0)}
                </svg>
            `;
            const isReactingWithLiquid = totalLiquidVol > 0 && floatSolid.reactivity >= 8.5;
            floaterEl.classList.toggle('reacting', isReactingWithLiquid);
        } else {
            floaterEl.style.display = 'none';
            floaterEl.innerHTML = '';
            floaterEl.classList.remove('reacting');
        }
    }

    // Gaz çıkışı ve kaynama kabarcıkları (performans kademesine duyarlı)
    const isBoiling = liquids.some(l => l.temperature >= l.boiling_point - 0.5);
    const totalGasVol = gases.reduce((s, g) => s + g.volume, 0);
    const maxBubbles = window.KimyOpiaPerf ? window.KimyOpiaPerf.getSettings().maxBubbles : 8;
    if (bubblesEl) {
        if (maxBubbles > 0 && (totalGasVol > 0.6 || isBoiling) && (totalLiquidVol > 0 || gases.length > 0)) {
            const hasToxicFume = gases.some(g => g.tags.includes('toxic_fume'));
            const bubbleCount = Math.min(maxBubbles, Math.max(3, Math.ceil(totalGasVol / 8)));
            if (bubblesEl.children.length !== bubbleCount) {
                bubblesEl.innerHTML = Array.from({ length: bubbleCount }).map((_, idx) => {
                    const left = 16 + ((idx * 19) % 68);
                    const size = 4 + (idx % 3) * 2;
                    const delay = (idx * 0.17).toFixed(2);
                    return `<span class="sim-bubble ${hasToxicFume ? 'fume-bubble' : ''}" style="left:${left}%; width:${size}px; height:${size}px; animation-delay:${delay}s"></span>`;
                }).join('');
            }
        } else if (bubblesEl.children.length > 0) {
            bubblesEl.innerHTML = '';
        }
    }

    // Üst veya taban gaz bulutu (NO2 kızıl-kahverengi duman, CO2 taban bulutu, Su buharı)
    if (gasCloudEl) {
        if (gases.length > 0 && totalGasVol > 1.2) {
            const mainGas = gases[0];
            gasCloudEl.style.opacity = Math.min(0.85, 0.25 + totalGasVol / 50).toFixed(2);
            gasCloudEl.style.backgroundColor = mainGas.color || 'rgba(226, 232, 240, 0.45)';
            if (mainGas.layerPosition === 'BOTTOM_BLANKET') {
                gasCloudEl.style.bottom = `${Math.max(4, liquidPct).toFixed(0)}%`;
                gasCloudEl.style.top = 'auto';
            } else {
                gasCloudEl.style.top = '4%';
                gasCloudEl.style.bottom = 'auto';
            }
        } else {
            gasCloudEl.style.opacity = '0';
        }
    }

    // Ateş / Plazma (Kural 6 Yanma & Patlama)
    if (flameEl) {
        flameEl.classList.toggle('active', plasmas.length > 0);
    }

    // Canlı Telemetri Rozeti (Dinamik Tuz/İçerik Formülleri, Sıcaklık °C, Gerçek pH, Korunan Kütle g)
    if (telemetryEl) {
        telemetryEl.classList.add('visible');
        const contentsTextEl = telemetryEl.querySelector('.tele-contents');
        const metricsTextEl = telemetryEl.querySelector('.tele-metrics');

        const visibleItems = contents.filter(m => m.state !== 'PLASMA');
        const formulaList = visibleItems.map(m => m.formula || m.name).slice(0, 3).join(' + ');
        if (contentsTextEl) {
            contentsTextEl.textContent = formulaList || 'Plazma / Alev';
        }

        // Suyun oto-iyonizasyonu (Kw = 10^-14) dahil gerçek stokiyometrik pH
        let exactPH = vessel.currentPH;
        if (window.ChemicalEquilibriumSolver) {
            exactPH = ChemicalEquilibriumSolver.computeInstantPH(vessel);
            vessel.currentPH = exactPH;
        }

        const tempVal = typeof vessel.temperature_C === 'number' ? vessel.temperature_C : (vessel.temperature || 25.0);
        const tempStr = `${tempVal.toFixed(1)}°C`;
        const phStr = (exactPH !== null && exactPH !== undefined) ? `pH ${exactPH.toFixed(2)}` : '';
        const conservedMass = (typeof vessel.total_mass_g === 'number')
            ? vessel.total_mass_g
            : visibleItems.reduce((s, m) => s + m.mass, 0);
        const massStr = `${conservedMass.toFixed(1)}g`;

        // Kabın içindeki maddelerin anlık toplam hacmi (Likit + Çözünen + Çökelti Katı Hacmi - mL)
        let substanceVol_mL = 0.0;
        if (window.ContainerIonPool && typeof ContainerIonPool.getOccupiedVolumeML === 'function') {
            substanceVol_mL = ContainerIonPool.getOccupiedVolumeML(vessel);
        }
        if ((!substanceVol_mL || substanceVol_mL <= 0) && visibleItems.length > 0) {
            const liqVol = visibleItems.filter(m => m.state === 'LIQUID' || m.state === 'AQUEOUS')
                .reduce((s, m) => s + (m.volume || 0), 0);
            const solVol = visibleItems.filter(m => m.state === 'SOLID')
                .reduce((s, m) => s + ((m.mass || 0) / Math.max(0.2, m.density || 2.0)), 0);
            substanceVol_mL = liqVol + solVol;
        }

        const volStr = `${substanceVol_mL.toFixed(1)} mL`;
        const volBadgeHTML = substanceVol_mL > 0 ? `<span>, ${volStr}</span>` : '';
        const buretDispHTML = (toolId === 'buret' && typeof vessel.dispensed_mL === 'number')
            ? `<span>, Harcanan: ${vessel.dispensed_mL.toFixed(1)} mL</span>`
            : '';

        if (metricsTextEl) {
            metricsTextEl.innerHTML = `<span>${tempStr}</span>${phStr ? `<span>, ${phStr}</span>` : ''}${volBadgeHTML}<span>, ${massStr}</span>${buretDispHTML}`;
        }

        // Kap üzerindeki hacim etiketine de doluluk bilgisi tooltip olarak eklensin
        const itemVolEl = itemEl.querySelector('.item-volume');
        if (itemVolEl) {
            if (substanceVol_mL > 0) {
                itemVolEl.title = `Kap Kapasitesi: ${vessel.capacity} mL | İçerik Hacmi: ${volStr}`;
            } else {
                itemVolEl.title = `Kap Kapasitesi: ${vessel.capacity} mL (Boş)`;
            }
        }
    }
}

// ==========================================
// Ölçüm Araçlarını Canlı Güncelleme (Termometre, pH Kağıdı, Hassas Terazi)
// ==========================================
function getPhIndicatorColor(pH) {
    if (pH === null || pH === undefined) return null;
    if (pH < 2.0) return '#ef4444'; // Güçlü asit - Kırmızı
    if (pH < 4.5) return '#f97316'; // Turuncu
    if (pH < 6.5) return '#eab308'; // Zayıf asit - Sarı
    if (pH <= 7.5) return '#22c55e'; // Nötr - Yeşil
    if (pH < 9.5) return '#06b6d4'; // Zayıf baz - Turkuaz
    if (pH < 12.0) return '#3b82f6'; // Baz - Mavi
    return '#6366f1'; // Güçlü baz - İndigo/Mor
}

function updateAllMeasurementInstruments() {
    if (!workspaceItems) return;

    // 1. Tüm Hassas Terazileri güncelle
    const scales = workspaceItems.querySelectorAll('.workspace-item[data-tool-id="hassas-terazi"]');
    scales.forEach(scaleEl => updateScaleDisplay(scaleEl));

    // 2. Termometreleri güncelle
    const therms = workspaceItems.querySelectorAll('.workspace-item[data-tool-id="termometre"]');
    therms.forEach(thermEl => {
        let badge = thermEl.querySelector('.vessel-telemetry');
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'vessel-telemetry';
            badge.innerHTML = '<div class="tele-contents"></div>';
            thermEl.querySelector('.item-svg-wrap')?.appendChild(badge);
        }
        const parentId = thermEl.dataset.attachedTo;
        const parentVessel = parentId ? vesselStates.get(parentId) : null;
        if (parentVessel) {
            badge.classList.add('visible');
            badge.querySelector('.tele-contents').textContent = `${parentVessel.temperature.toFixed(1)} °C`;
        } else {
            badge.classList.remove('visible');
        }
    });

    // 3. pH Kağıtlarını güncelle
    const phStrips = workspaceItems.querySelectorAll('.workspace-item[data-tool-id="ph-kagidi"]');
    phStrips.forEach(phEl => {
        let badge = phEl.querySelector('.vessel-telemetry');
        if (!badge) {
            badge = document.createElement('div');
            badge.className = 'vessel-telemetry';
            badge.innerHTML = '<div class="tele-contents"></div>';
            phEl.querySelector('.item-svg-wrap')?.appendChild(badge);
        }

        let measuredPH = null;
        const parentId = phEl.dataset.attachedTo;
        if (parentId && vesselStates.has(parentId)) {
            measuredPH = vesselStates.get(parentId).currentPH;
        } else {
            const attachedChild = workspaceItems.querySelector(`.workspace-item[data-attached-to="${phEl.id}"]`);
            if (attachedChild && vesselStates.has(attachedChild.id)) {
                measuredPH = vesselStates.get(attachedChild.id).currentPH;
            }
        }

        if (measuredPH !== null && measuredPH !== undefined) {
            const color = getPhIndicatorColor(measuredPH);
            badge.classList.add('visible');
            badge.querySelector('.tele-contents').textContent = `Turnusol: pH ${measuredPH.toFixed(2)}`;
            phEl.style.filter = (window.KimyOpiaPerf && !window.KimyOpiaPerf.getSettings().enableDropShadows)
                ? ''
                : `drop-shadow(0 0 5px ${color})`;
        } else {
            badge.classList.remove('visible');
            phEl.style.filter = '';
        }
    });
}

// ==========================================
// Gerçek Zamanlı Tepkime ve Fizik Döngüsü (Tick Loop)
// ==========================================
function stepSingleVesselSimulation(itemEl, vessel, dt = 0.25) {
    if (!vessel || !window.ThermodynamicsAndPhaseSolver || !window.ChemicalEquilibriumSolver) return;

    const heatPower = getExternalHeatingPowerForVessel(itemEl);
    const chemEvents = ChemicalEquilibriumSolver.solveEquilibrium(vessel, dt);
    const thermoEvents = ThermodynamicsAndPhaseSolver.stepThermodynamics(vessel, dt, heatPower);

    const now = Date.now();
    for (const ev of [...chemEvents, ...thermoEvents]) {
        const key = `${ev.type}:${ev.text.slice(0, 28)}`;
        const lastTime = vessel.lastEventLogTimes.get(key) || 0;
        if (now - lastTime > 3200) {
            vessel.lastEventLogTimes.set(key, now);
            logReactionEvent(ev.rule || 'Termodinamik', ev.text);
        }
    }

    updateVesselVisuals(itemEl, vessel);
}

let simLoopTimerId = null;
let simIdleTicks = 0;

function wakeSimulationLoop() {
    simIdleTicks = 0;
    if (simLoopTimerId !== null) return;
    const delay = window.KimyOpiaPerf ? window.KimyOpiaPerf.getSettings().tickIntervalMs : 250;
    simLoopTimerId = setTimeout(runAdaptiveSimulationStep, Math.min(80, delay));
}

function runAdaptiveSimulationStep() {
    simLoopTimerId = null;
    if (document.hidden || vesselStates.size === 0) {
        simIdleTicks = 0;
        return;
    }

    const perf = window.KimyOpiaPerf ? window.KimyOpiaPerf.getSettings() : { tickIntervalMs: 250 };
    if (window.KimyOpiaPerf) {
        window.KimyOpiaPerf.setComplexity(vesselStates.size);
    }
    const t0 = performance.now();
    const dtSec = Math.min(0.5, perf.tickIntervalMs / 1000);
    let anyActive = false;
    for (const [itemId, vessel] of vesselStates.entries()) {
        const itemEl = document.getElementById(itemId);
        if (!itemEl) {
            vesselStates.delete(itemId);
            continue;
        }
        const heatPower = getExternalHeatingPowerForVessel(itemEl);
        if (vessel.contents.length > 0 || Math.abs(vessel.temperature - 25.0) > 0.2 || heatPower > 0) {
            stepSingleVesselSimulation(itemEl, vessel, dtSec);
            anyActive = true;
        }
    }
    if (anyActive) {
        simIdleTicks = 0;
        updateAllMeasurementInstruments();
        if (window.KimyOpiaPerf) {
            window.KimyOpiaPerf.recordFrame(performance.now() - t0 + 4);
        }
    } else {
        simIdleTicks++;
    }

    if (anyActive || simIdleTicks < 2) {
        const nextDelay = window.KimyOpiaPerf ? window.KimyOpiaPerf.getSettings().tickIntervalMs : 250;
        simLoopTimerId = setTimeout(runAdaptiveSimulationStep, nextDelay);
    }
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && vesselStates.size > 0) {
        wakeSimulationLoop();
    }
});

// ==========================================
// Workspace Araç Kontrolleri (Büyüt, Küçült, Dök, Pipetle Al, Isıt, Karıştır, Boşalt, Ayır, Kaldır)
// ==========================================
workspaceItems.addEventListener('click', (e) => {
    const btn = e.target.closest('.item-btn');
    if (!btn) return;
    e.stopPropagation();

    const item = btn.closest('.workspace-item');
    if (!item) return;

    const action = btn.dataset.action;
    if (action === 'shrink') {
        changeItemSize(item, -10);
    } else if (action === 'grow') {
        changeItemSize(item, +10);
    } else if (action === 'drip-1') {
        animateBuretteDispense(item, 1.0);
    } else if (action === 'drip-5') {
        animateBuretteDispense(item, 5.0);
    } else if (action === 'pour') {
        animatePouringAction(item);
    } else if (action === 'pour-partial') {
        animatePouringAction(item, null, 0.25);
    } else if (action === 'separate-phase') {
        animatePhaseDrainAction(item);
    } else if (action === 'grind') {
        animateGrindAction(item);
    } else if (action === 'brush-clean') {
        animateBrushCleanAction(item);
    } else if (action === 'draw') {
        animateSampleDrawAction(item);
    } else if (action === 'heat') {
        toggleHeatAction(item);
    } else if (action === 'stir') {
        animateStirAction(item);
    } else if (action === 'empty') {
        const vessel = vesselStates.get(item.id);
        if (vessel) {
            vessel.manualHeating = false;
            if (window.ContainerIonPool) {
                ContainerIonPool.clearContainer(vessel);
            } else {
                vessel.contents = [];
                vessel.temperature = 25.0;
                vessel.currentPH = null;
            }
            updateVesselVisuals(item, vessel);
            updateAllMeasurementInstruments();
        }
    } else if (action === 'separate') {
        separateItemConnections(item);
    } else if (action === 'del') {
        const id = item.id;
        vesselStates.delete(id);
        if (activeVesselId === id) {
            const remaining = [...workspaceItems.querySelectorAll('.workspace-item')].filter(
                el => el !== item && CONTAINER_TOOLS.has(el.dataset.toolId) && el.dataset.toolId !== 'piset'
            );
            setActiveTargetVessel(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
        }

        workspaceItems.querySelectorAll(`[data-attached-to="${id}"]`).forEach(n => {
            delete n.dataset.attachedTo;
            delete n.dataset.zOffset;
            delete n.dataset.rackHole;
            n.classList.remove('snapped');
        });
        if (item.dataset.attachedTo) {
            const parent = document.getElementById(item.dataset.attachedTo);
            delete item.dataset.attachedTo;
            if (parent && parent.dataset.toolId === 'hassas-terazi') {
                setTimeout(() => updateScaleDisplay(parent), 50);
            }
        }
        updateAttachmentVisuals();
        refreshAllActionButtonsVisibility();
        item.style.transition = 'opacity 140ms ease, transform 140ms ease';
        item.style.opacity = '0';
        item.style.transform = 'scale(0.88)';
        setTimeout(() => { item.remove(); updateEmptyState(); }, 150);
    }
});

// Shift + MouseWheel ile imleç altındaki aracı hızlıca büyütüp küçültme
workspace.addEventListener('wheel', (e) => {
    if (e.shiftKey || e.altKey) {
        const item = e.target.closest('.workspace-item');
        if (item) {
            e.preventDefault();
            e.stopPropagation();
            const delta = e.deltaY > 0 ? -10 : 10;
            changeItemSize(item, delta);
        }
    }
}, { passive: false });

// ==========================================
// Boş Durum
// ==========================================
function updateEmptyState() {
    const hasItems = workspaceItems.children.length > 0;
    workspaceEmptyState.style.display = hasItems ? 'none' : '';
}

// ==========================================
// Mobil Envanter Çekmecesi, Tema ve Performans Modu
// ==========================================
const sidePanelEl = document.getElementById('side-panel');
const panelToggleBtn = document.getElementById('panel-toggle');
const panelCloseBtn = document.getElementById('panel-close');
const panelBackdropEl = document.getElementById('panel-backdrop');

function openMobilePanel() {
    if (sidePanelEl) sidePanelEl.classList.add('mobile-open');
    if (panelBackdropEl) panelBackdropEl.classList.remove('hidden');
}

function closeMobilePanel() {
    if (sidePanelEl) sidePanelEl.classList.remove('mobile-open');
    if (panelBackdropEl) panelBackdropEl.classList.add('hidden');
}

if (panelToggleBtn) {
    panelToggleBtn.addEventListener('click', () => {
        if (sidePanelEl && sidePanelEl.classList.contains('mobile-open')) {
            closeMobilePanel();
        } else {
            openMobilePanel();
        }
    });
}
if (panelCloseBtn) panelCloseBtn.addEventListener('click', closeMobilePanel);
if (panelBackdropEl) panelBackdropEl.addEventListener('click', closeMobilePanel);

(function initKimyOpiaHeaderControls() {
    const THEME_KEY = 'opia-theme';
    const logoEl = document.getElementById('app-logo');
    const themeBtn = document.getElementById('theme-toggle');
    const perfBtn = document.getElementById('perf-toggle');

    function applyTheme(theme) {
        const mode = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = mode;
        try {
            localStorage.setItem(THEME_KEY, mode);
        } catch (e) {
            // ignore
        }
        if (logoEl) {
            logoEl.src = mode === 'dark' ? 'assets/logo-dark.png' : 'assets/logo-light.png';
        }
        if (themeBtn) {
            themeBtn.textContent = mode === 'dark' ? 'Aydınlık Tema' : 'Karanlık Tema';
        }
    }

    let initialTheme = 'light';
    try {
        if (localStorage.getItem(THEME_KEY) === 'dark') initialTheme = 'dark';
    } catch (e) {
        // ignore
    }
    applyTheme(initialTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
            applyTheme(cur === 'dark' ? 'light' : 'dark');
        });
    }

    const PERF_LABELS = { HIGH: 'Yüksek', BALANCED: 'Dengeli', LOW: 'Tasarruf' };
    function updatePerfButton(settings) {
        if (!perfBtn || !settings) return;
        const lbl = PERF_LABELS[settings.tier] || 'Yüksek';
        perfBtn.textContent = settings.mode === 'AUTO' ? `Perf: Oto (${lbl})` : `Perf: ${lbl}`;
    }

    if (window.KimyOpiaPerf) {
        updatePerfButton(window.KimyOpiaPerf.getSettings());
        window.KimyOpiaPerf.onChange(updatePerfButton);
        if (perfBtn) {
            perfBtn.addEventListener('click', () => {
                window.KimyOpiaPerf.cycleMode();
            });
        }
    }
})();

// ==========================================
// İlk Render
// ==========================================
renderToolsList();
renderSubstancesList();
applyTransform();
