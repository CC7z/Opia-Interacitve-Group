/* ============================================================================
   KimyOpia — İyon Havuzu ve Stokiyometri Tabanlı Sistemik Kimya Motoru
   (MEB Müfredatı 125 Temel Madde & Gelişmiş Evrensel Tepkime Kuralları)
   ============================================================================ */

const MaterialState = Object.freeze({
    SOLID: 'SOLID',
    LIQUID: 'LIQUID',
    GAS: 'GAS',
    AQUEOUS: 'AQUEOUS',
    PLASMA: 'PLASMA'
});

const ENGINE_CONSTANTS = Object.freeze({
    AMBIENT_TEMP: 25.0,
    WATER_KW: 1.0e-14,
    KW_WATER: 1.0e-14,
    WATER_MOLAR_MASS: 18.015,
    WATER_SPECIFIC_HEAT: 4.184,
    NEUTRALIZATION_ENTHALPY_J: 57300,
    NEUTRALIZATION_ENTHALPY_KJ: 57.3,
    AIR_DENSITY: 0.001225,
    H2_OXIDATION_REF_V: 0.00
});

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
function toSubscript(num) {
    if (!num || num <= 1) return '';
    return String(num)
        .split('')
        .map(ch => SUBSCRIPT_DIGITS[parseInt(ch, 10)] ?? ch)
        .join('');
}

function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b > 0) {
        const t = b;
        b = a % b;
        a = t;
    }
    return a || 1;
}

// ============================================================================
// MODÜL 1: MATERIAL REGISTRY (125 MEB Maddesi, İyon Sözlüğü ve Ksp Matrisi)
// ============================================================================
const MaterialRegistry = (() => {
    const _definitions = new Map();
    const _aliases = new Map();

    // ------------------------------------------------------------------------
    // 1.A. GENİŞLETİLMİŞ İYON SÖZLÜĞÜ (Yük, Mol Kütlesi, Kök, Çözelti Rengi)
    // ------------------------------------------------------------------------
    const ION_DEFINITIONS = Object.freeze({
        // +1 Yüklü Katyonlar
        'H+':       { id: 'H+',       symbol: 'H⁺',       formulaPart: 'H',       charge: +1, isPolyatomic: false, molar_mass: 1.008 },
        'Li+':      { id: 'Li+',      symbol: 'Li⁺',      formulaPart: 'Li',      charge: +1, isPolyatomic: false, molar_mass: 6.94 },
        'Na+':      { id: 'Na+',      symbol: 'Na⁺',      formulaPart: 'Na',      charge: +1, isPolyatomic: false, molar_mass: 22.99 },
        'K+':       { id: 'K+',       symbol: 'K⁺',       formulaPart: 'K',       charge: +1, isPolyatomic: false, molar_mass: 39.10 },
        'Rb+':      { id: 'Rb+',      symbol: 'Rb⁺',      formulaPart: 'Rb',      charge: +1, isPolyatomic: false, molar_mass: 85.47 },
        'Ag+':      { id: 'Ag+',      symbol: 'Ag⁺',      formulaPart: 'Ag',      charge: +1, isPolyatomic: false, molar_mass: 107.87 },
        'NH4+':     { id: 'NH4+',     symbol: 'NH₄⁺',     formulaPart: 'NH₄',     charge: +1, isPolyatomic: true,  molar_mass: 18.04 },
        'CH3NH3+':  { id: 'CH3NH3+',  symbol: 'CH₃NH₃⁺',  formulaPart: 'CH₃NH₃',  charge: +1, isPolyatomic: true,  molar_mass: 32.07 },
        'C6H5NH3+': { id: 'C6H5NH3+', symbol: 'C₆H₅NH₃⁺', formulaPart: 'C₆H₅NH₃', charge: +1, isPolyatomic: true,  molar_mass: 94.14 },

        // +2 Yüklü Katyonlar
        'Ca^2+':    { id: 'Ca^2+',    symbol: 'Ca²⁺',     formulaPart: 'Ca',      charge: +2, isPolyatomic: false, molar_mass: 40.08 },
        'Mg^2+':    { id: 'Mg^2+',    symbol: 'Mg²⁺',     formulaPart: 'Mg',      charge: +2, isPolyatomic: false, molar_mass: 24.31 },
        'Ba^2+':    { id: 'Ba^2+',    symbol: 'Ba²⁺',     formulaPart: 'Ba',      charge: +2, isPolyatomic: false, molar_mass: 137.33 },
        'Sr^2+':    { id: 'Sr^2+',    symbol: 'Sr²⁺',     formulaPart: 'Sr',      charge: +2, isPolyatomic: false, molar_mass: 87.62 },
        'Zn^2+':    { id: 'Zn^2+',    symbol: 'Zn²⁺',     formulaPart: 'Zn',      charge: +2, isPolyatomic: false, molar_mass: 65.38 },
        'Fe^2+':    { id: 'Fe^2+',    symbol: 'Fe²⁺',     formulaPart: 'Fe',      charge: +2, isPolyatomic: false, molar_mass: 55.85, color: { r: 134, g: 239, b: 172, a: 0.56 } }, // Açık yeşil
        'Cu^2+':    { id: 'Cu^2+',    symbol: 'Cu²⁺',     formulaPart: 'Cu',      charge: +2, isPolyatomic: false, molar_mass: 63.55, color: { r: 38,  g: 168, b: 242, a: 0.68 } }, // Parlak mavi
        'Cd^2+':    { id: 'Cd^2+',    symbol: 'Cd²⁺',     formulaPart: 'Cd',      charge: +2, isPolyatomic: false, molar_mass: 112.41 },
        'Co^2+':    { id: 'Co^2+',    symbol: 'Co²⁺',     formulaPart: 'Co',      charge: +2, isPolyatomic: false, molar_mass: 58.93, color: { r: 244, g: 114, b: 182, a: 0.52 } },
        'Ni^2+':    { id: 'Ni^2+',    symbol: 'Ni²⁺',     formulaPart: 'Ni',      charge: +2, isPolyatomic: false, molar_mass: 58.69, color: { r: 74,  g: 222, b: 128, a: 0.55 } },
        'Sn^2+':    { id: 'Sn^2+',    symbol: 'Sn²⁺',     formulaPart: 'Sn',      charge: +2, isPolyatomic: false, molar_mass: 118.71 },
        'Pb^2+':    { id: 'Pb^2+',    symbol: 'Pb²⁺',     formulaPart: 'Pb',      charge: +2, isPolyatomic: false, molar_mass: 207.20 },
        'Hg^2+':    { id: 'Hg^2+',    symbol: 'Hg²⁺',     formulaPart: 'Hg',      charge: +2, isPolyatomic: false, molar_mass: 200.59 },
        'Ti^2+':    { id: 'Ti^2+',    symbol: 'Ti²⁺',     formulaPart: 'Ti',      charge: +2, isPolyatomic: false, molar_mass: 47.87 },
        'Mn^2+':    { id: 'Mn^2+',    symbol: 'Mn²⁺',     formulaPart: 'Mn',      charge: +2, isPolyatomic: false, molar_mass: 54.94, color: { r: 251, g: 207, b: 232, a: 0.42 } },
        'Pt^2+':    { id: 'Pt^2+',    symbol: 'Pt²⁺',     formulaPart: 'Pt',      charge: +2, isPolyatomic: false, molar_mass: 195.08, color: { r: 253, g: 224, b: 71,  a: 0.58 } },

        // +3 Yüklü Katyonlar
        'Al^3+':    { id: 'Al^3+',    symbol: 'Al³⁺',     formulaPart: 'Al',      charge: +3, isPolyatomic: false, molar_mass: 26.98 },
        'Fe^3+':    { id: 'Fe^3+',    symbol: 'Fe³⁺',     formulaPart: 'Fe',      charge: +3, isPolyatomic: false, molar_mass: 55.85, color: { r: 217, g: 119, b: 6,   a: 0.65 } }, // Sarı/Kahve
        'Cr^3+':    { id: 'Cr^3+',    symbol: 'Cr³⁺',     formulaPart: 'Cr',      charge: +3, isPolyatomic: false, molar_mass: 52.00, color: { r: 52,  g: 211, b: 153, a: 0.58 } },
        'Sb^3+':    { id: 'Sb^3+',    symbol: 'Sb³⁺',     formulaPart: 'Sb',      charge: +3, isPolyatomic: false, molar_mass: 121.76 },
        'Bi^3+':    { id: 'Bi^3+',    symbol: 'Bi³⁺',     formulaPart: 'Bi',      charge: +3, isPolyatomic: false, molar_mass: 208.98 },
        'Au^3+':    { id: 'Au^3+',    symbol: 'Au³⁺',     formulaPart: 'Au',      charge: +3, isPolyatomic: false, molar_mass: 196.97, color: { r: 250, g: 204, b: 21,  a: 0.68 } },

        // -1 Yüklü Anyonlar
        'OH-':      { id: 'OH-',      symbol: 'OH⁻',      formulaPart: 'OH',      charge: -1, isPolyatomic: true,  molar_mass: 17.007 },
        'F-':       { id: 'F-',       symbol: 'F⁻',       formulaPart: 'F',       charge: -1, isPolyatomic: false, molar_mass: 19.00, isFluorideSource: true },
        'Cl-':      { id: 'Cl-',      symbol: 'Cl⁻',      formulaPart: 'Cl',      charge: -1, isPolyatomic: false, molar_mass: 35.45, isChlorideSource: true },
        'Br-':      { id: 'Br-',      symbol: 'Br⁻',      formulaPart: 'Br',      charge: -1, isPolyatomic: false, molar_mass: 79.90 },
        'I-':       { id: 'I-',       symbol: 'I⁻',       formulaPart: 'I',       charge: -1, isPolyatomic: false, molar_mass: 126.90 },
        'CN-':      { id: 'CN-',      symbol: 'CN⁻',      formulaPart: 'CN',      charge: -1, isPolyatomic: true,  molar_mass: 26.02 },
        'NO3-':     { id: 'NO3-',     symbol: 'NO₃⁻',     formulaPart: 'NO₃',     charge: -1, isPolyatomic: true,  molar_mass: 62.005, oxidizer_strength: 0.9, reduction_gas: 'no2_gas' },
        'NO2-':     { id: 'NO2-',     symbol: 'NO₂⁻',     formulaPart: 'NO₂',     charge: -1, isPolyatomic: true,  molar_mass: 46.005 },
        'ClO4-':    { id: 'ClO4-',    symbol: 'ClO₄⁻',    formulaPart: 'ClO₄',    charge: -1, isPolyatomic: true,  molar_mass: 99.45,  oxidizer_strength: 0.8 },
        'ClO3-':    { id: 'ClO3-',    symbol: 'ClO₃⁻',    formulaPart: 'ClO₃',    charge: -1, isPolyatomic: true,  molar_mass: 83.45,  oxidizer_strength: 0.7 },
        'ClO-':     { id: 'ClO-',     symbol: 'ClO⁻',     formulaPart: 'ClO',     charge: -1, isPolyatomic: true,  molar_mass: 51.45,  oxidizer_strength: 0.6 },
        'H2BO3-':   { id: 'H2BO3-',   symbol: 'H₂BO₃⁻',   formulaPart: 'H₂BO₃',   charge: -1, isPolyatomic: true,  molar_mass: 60.82 },
        'HCOO-':    { id: 'HCOO-',    symbol: 'HCOO⁻',    formulaPart: 'HCOO',    charge: -1, isPolyatomic: true,  molar_mass: 45.02 },
        'CH3COO-':  { id: 'CH3COO-',  symbol: 'CH₃COO⁻',  formulaPart: 'CH₃COO',  charge: -1, isPolyatomic: true,  molar_mass: 59.04 },
        'C6H5COO-': { id: 'C6H5COO-', symbol: 'C₆H₅COO⁻', formulaPart: 'C₆H₅COO', charge: -1, isPolyatomic: true,  molar_mass: 121.11 },
        'C6H5O-':   { id: 'C6H5O-',   symbol: 'C₆H₅O⁻',   formulaPart: 'C₆H₅O',   charge: -1, isPolyatomic: true,  molar_mass: 93.10 },
        'CH3O-':    { id: 'CH3O-',    symbol: 'CH₃O⁻',    formulaPart: 'CH₃O',    charge: -1, isPolyatomic: true,  molar_mass: 31.03 },
        'C2H5O-':   { id: 'C2H5O-',   symbol: 'C₂H₅O⁻',   formulaPart: 'C₂H₅O',   charge: -1, isPolyatomic: true,  molar_mass: 45.06 },
        'RO-':      { id: 'RO-',      symbol: 'RO⁻',      formulaPart: 'RO',      charge: -1, isPolyatomic: true,  molar_mass: 45.06 },
        'HCO3-':    { id: 'HCO3-',    symbol: 'HCO₃⁻',    formulaPart: 'HCO₃',    charge: -1, isPolyatomic: true,  molar_mass: 61.017 },
        'AlO2-':    { id: 'AlO2-',    symbol: 'AlO₂⁻',    formulaPart: 'AlO₂',    charge: -1, isPolyatomic: true,  molar_mass: 58.98 },
        'CrO2-':    { id: 'CrO2-',    symbol: 'CrO₂⁻',    formulaPart: 'CrO₂',    charge: -1, isPolyatomic: true,  molar_mass: 84.00, color: { r: 74, g: 222, b: 128, a: 0.55 } },
        'AuCl4-':   { id: 'AuCl4-',   symbol: 'AuCl₄⁻',   formulaPart: 'AuCl₄',   charge: -1, isPolyatomic: true,  molar_mass: 338.77, color: { r: 250, g: 204, b: 21,  a: 0.70 } },
        'PtCl6^2-': { id: 'PtCl6^2-', symbol: 'PtCl₆²⁻',  formulaPart: 'PtCl₆',   charge: -2, isPolyatomic: true,  molar_mass: 407.78, color: { r: 253, g: 224, b: 71,  a: 0.62 } },
        'MnO4-':    { id: 'MnO4-',    symbol: 'MnO₄⁻',    formulaPart: 'MnO₄',    charge: -1, isPolyatomic: true,  molar_mass: 118.94, oxidizer_strength: 0.95, color: { r: 147, g: 51,  b: 234, a: 0.78 } }, // Koyu Mor

        // -2 ve -3 Yüklü Anyonlar
        'SO4^2-':   { id: 'SO4^2-',   symbol: 'SO₄²⁻',    formulaPart: 'SO₄',     charge: -2, isPolyatomic: true,  molar_mass: 96.06,  oxidizer_strength: 0.7, reduction_gas: 'so2_gas' },
        'SO3^2-':   { id: 'SO3^2-',   symbol: 'SO₃²⁻',    formulaPart: 'SO₃',     charge: -2, isPolyatomic: true,  molar_mass: 80.06 },
        'CO3^2-':   { id: 'CO3^2-',   symbol: 'CO₃²⁻',    formulaPart: 'CO₃',     charge: -2, isPolyatomic: true,  molar_mass: 60.01 },
        'C2O4^2-':  { id: 'C2O4^2-',  symbol: 'C₂O₄²⁻',   formulaPart: 'C₂O₄',    charge: -2, isPolyatomic: true,  molar_mass: 88.02 },
        'ZnO2^2-':  { id: 'ZnO2^2-',  symbol: 'ZnO₂²⁻',   formulaPart: 'ZnO₂',    charge: -2, isPolyatomic: true,  molar_mass: 97.38 },
        'SnO2^2-':  { id: 'SnO2^2-',  symbol: 'SnO₂²⁻',   formulaPart: 'SnO₂',    charge: -2, isPolyatomic: true,  molar_mass: 150.71 },
        'PbO2^2-':  { id: 'PbO2^2-',  symbol: 'PbO₂²⁻',   formulaPart: 'PbO₂',    charge: -2, isPolyatomic: true,  molar_mass: 239.20 },
        'SiF6^2-':  { id: 'SiF6^2-',  symbol: 'SiF₆²⁻',   formulaPart: 'SiF₆',    charge: -2, isPolyatomic: true,  molar_mass: 142.08 },
        'Cr2O7^2-': { id: 'Cr2O7^2-', symbol: 'Cr₂O₇²⁻',  formulaPart: 'Cr₂O₇',   charge: -2, isPolyatomic: true,  molar_mass: 215.99, oxidizer_strength: 0.90, color: { r: 249, g: 115, b: 22,  a: 0.74 } }, // Parlak Turuncu
        'PO4^3-':   { id: 'PO4^3-',   symbol: 'PO₄³⁻',    formulaPart: 'PO₄',     charge: -3, isPolyatomic: true,  molar_mass: 94.97 },
        'C6H5O7^3-':{ id: 'C6H5O7^3-',symbol: 'C₆H₅O₇³⁻', formulaPart: 'C₆H₅O₇',  charge: -3, isPolyatomic: true,  molar_mass: 189.10 }
    });

    // ------------------------------------------------------------------------
    // 1.B. GENİŞLETİLMİŞ Ksp ÇÖKELME MATRİSİ (9 Temel Renkli Çökelti + Yardımcılar)
    // ------------------------------------------------------------------------
    const KSP_PRECIPITATES = Object.freeze([
        {
            cation: 'Pb^2+', cationStoich: 1,
            anion: 'I-',     anionStoich: 2,
            solidId: 'lead_ii_iodide',
            formula: 'PbI₂(k)',
            color: '#facc15',
            ksp: 9.8e-9,
            desc: 'Altın Yağmuru — Parlak Sarı Kurşun(II) İyodür (PbI₂) Kristal Çökeltisi'
        },
        {
            cation: 'Ag+',   cationStoich: 1,
            anion: 'Cl-',    anionStoich: 1,
            solidId: 'silver_chloride',
            formula: 'AgCl(k)',
            color: '#f8fafc',
            ksp: 1.8e-10,
            desc: 'Gümüş Klorür (AgCl) Beyaz Çökeltisi'
        },
        {
            cation: 'Ag+',   cationStoich: 1,
            anion: 'Br-',    anionStoich: 1,
            solidId: 'silver_bromide',
            formula: 'AgBr(k)',
            color: '#fef3c7',
            ksp: 5.4e-13,
            desc: 'Gümüş Bromür (AgBr) Sarımtırak/Krem Çökeltisi'
        },
        {
            cation: 'Ag+',   cationStoich: 1,
            anion: 'I-',     anionStoich: 1,
            solidId: 'silver_iodide',
            formula: 'AgI(k)',
            color: '#fde047',
            ksp: 8.5e-17,
            desc: 'Gümüş İyodür (AgI) Sarı Çökeltisi'
        },
        {
            cation: 'Ba^2+', cationStoich: 1,
            anion: 'SO4^2-', anionStoich: 1,
            solidId: 'barium_sulfate',
            formula: 'BaSO₄(k)',
            color: '#f8fafc',
            ksp: 1.1e-10,
            desc: 'Baryum Sülfat (BaSO₄) Beyaz Ağır Çökeltisi'
        },
        {
            cation: 'Ca^2+', cationStoich: 1,
            anion: 'CO3^2-', anionStoich: 1,
            solidId: 'calcium_carbonate',
            formula: 'CaCO₃(k)',
            color: '#f8fafc',
            ksp: 3.3e-9,
            desc: 'Kalsiyum Karbonat (CaCO₃) Beyaz Çökeltisi'
        },
        {
            cation: 'Cu^2+', cationStoich: 1,
            anion: 'OH-',    anionStoich: 2,
            solidId: 'copper_ii_hydroxide',
            formula: 'Cu(OH)₂(k)',
            color: '#0ea5e9',
            ksp: 2.2e-20,
            desc: 'Bakır(II) Hidroksit (Cu(OH)₂) Parlak Mavi Jelatinimsi Çökeltisi'
        },
        {
            cation: 'Fe^3+', cationStoich: 1,
            anion: 'OH-',    anionStoich: 3,
            solidId: 'iron_iii_hydroxide',
            formula: 'Fe(OH)₃(k)',
            color: '#b45309',
            ksp: 2.8e-39,
            desc: 'Demir(III) Hidroksit (Fe(OH)₃) Kızıl-Kahve Pas Çökeltisi'
        },
        {
            cation: 'Fe^2+', cationStoich: 1,
            anion: 'OH-',    anionStoich: 2,
            solidId: 'iron_ii_hydroxide',
            formula: 'Fe(OH)₂(k)',
            color: '#4d7c0f',
            ksp: 4.9e-17,
            desc: 'Demir(II) Hidroksit (Fe(OH)₂) Kirli Yeşil Çökeltisi'
        },
        {
            cation: 'Ag+',   cationStoich: 2,
            anion: 'CO3^2-', anionStoich: 1,
            solidId: 'silver_carbonate',
            formula: 'Ag₂CO₃(k)',
            color: '#fef08a',
            ksp: 8.5e-12,
            desc: 'Gümüş Karbonat (Ag₂CO₃) Sarı Çökeltisi'
        },
        {
            cation: 'Mg^2+', cationStoich: 1,
            anion: 'CO3^2-', anionStoich: 1,
            solidId: 'magnesium_carbonate',
            formula: 'MgCO₃(k)',
            color: '#f8fafc',
            ksp: 6.8e-6,
            desc: 'Magnezyum Karbonat (MgCO₃) Beyaz Çökeltisi'
        }
    ]);

    function _register(def, aliasList = []) {
        // İlk etiket ana kategoriyi belirler (Asit, Baz, Metal, Su, Tuz ve Oksitler, Alkoller, Gazlar)
        const tagsArr = Array.isArray(def.tags) ? [...def.tags] : [];
        const primaryCategory = def.category || tagsArr[0] || 'Genel';

        const schema = {
            id: def.id,
            name: def.name,
            commonName: def.commonName || def.name,
            systematicName: def.systematicName || def.formula || def.name,
            acidBaseType: def.acidBaseType || 'Nötr',
            searchAliases: Object.freeze([...(def.searchAliases || [])]),
            formula: def.formula || '',
            asciiFormula: def.asciiFormula || def.formula || '',
            category: primaryCategory,
            desc: def.desc || '',
            state: def.state || MaterialState.LIQUID,
            molar_mass: def.molar_mass ?? 18.015,
            density: def.density ?? 1.0,
            tags: Object.freeze(tagsArr),

            dissociation: def.dissociation ? Object.freeze({
                cations: Object.freeze((def.dissociation.cations || []).map(c => Object.freeze({ ...c }))),
                anions: Object.freeze((def.dissociation.anions || []).map(a => Object.freeze({ ...a }))),
                degree: def.dissociation.degree ?? 1.0,
                pKa: def.dissociation.pKa ?? null,
                pKb: def.dissociation.pKb ?? null
            }) : null,
            hydration_product: def.hydration_product ? Object.freeze(def.hydration_product) : null,
            hydration_reaction: def.hydration_reaction ? Object.freeze({ ...def.hydration_reaction }) : null,
            acid_reaction: def.acid_reaction ? Object.freeze({ ...def.acid_reaction }) : null,
            acidic_gas_reaction: def.acidic_gas_reaction ? Object.freeze({ ...def.acidic_gas_reaction }) : null,
            alkoxide_ion: def.alkoxide_ion || null,
            oxidation_potential: def.oxidation_potential ?? null,
            target_ion: def.target_ion ? Object.freeze({ ...def.target_ion }) : null,
            oxidizer_strength: def.oxidizer_strength ?? 0.0,
            reduction_gas: def.reduction_gas || null,
            solubility_in_water: def.solubility_in_water ?? 1.0,

            temperature: def.temperature ?? ENGINE_CONSTANTS.AMBIENT_TEMP,
            specific_heat: def.specific_heat ?? ENGINE_CONSTANTS.WATER_SPECIFIC_HEAT,
            thermal_conductivity: def.thermal_conductivity ?? 0.6,
            melting_point: def.melting_point ?? 0.0,
            boiling_point: def.boiling_point ?? 100.0,
            flammability: def.flammability ?? 0.0,
            ignition_temp: def.ignition_temp ?? 9999.0,
            enthalpy_factor: def.enthalpy_factor ?? 0.0,
            state_transitions: Object.freeze({
                solid_id: def.state_transitions?.solid_id || null,
                liquid_id: def.state_transitions?.liquid_id || null,
                gas_id: def.state_transitions?.gas_id || null
            }),

            pH: (def.state === MaterialState.LIQUID || def.state === MaterialState.AQUEOUS)
                ? (def.pH ?? 7.0)
                : null,
            reactivity: def.reactivity ?? 0.0,
            defaultAmount: def.defaultAmount ?? (def.state === MaterialState.SOLID ? 5 : (def.state === MaterialState.GAS ? 30 : 40)),
            unit: def.unit || (def.state === MaterialState.SOLID ? 'g' : 'mL'),
            isCurriculum: def.isCurriculum !== false && def.isCurriculumBase !== false,
            isCurriculumBase: def.isCurriculum !== false && def.isCurriculumBase !== false,
            textureType: def.textureType || null,
            color: def.color || 'rgba(210, 235, 245, 0.45)'
        };

        const frozen = Object.freeze(schema);
        _definitions.set(schema.id, frozen);
        for (const alias of aliasList) {
            _aliases.set(alias, frozen.id);
        }
        if (schema.asciiFormula && !_aliases.has(schema.asciiFormula.toLowerCase())) {
            _aliases.set(schema.asciiFormula.toLowerCase(), frozen.id);
        }
    }

    // ========================================================================
    // KATEGORİ 1: ASİT (20 Madde, #1 - #20)
    // ========================================================================
    const ACID_DEFS = [
        // 1. HCl
        {
            id: 'hcl_acid', name: 'Hidroklorik Asit (HCl)', commonName: 'Tuz Ruhu', systematicName: 'Hidroklorik Asit',
            acidBaseType: 'Kuvvetli Asit', formula: 'HCl', asciiFormula: 'HCl', state: MaterialState.AQUEOUS,
            molar_mass: 36.46, density: 1.18, pH: 1.0, oxidizer_strength: 0.0, boiling_point: 108.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'Cl-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'chloride_source'],
            searchAliases: ['HCl', 'tuz ruhu', 'hidroklorik asit'],
            desc: 'Kuvvetli oksijensiz asittir (H⁺ + Cl⁻). Aktif metallerle H₂ gazı çıkarır; HNO₃ ile Kral Suyu oluşturur.',
            color: 'rgba(224, 242, 254, 0.48)', aliases: ['hcl_aq']
        },
        // 2. H2SO4
        {
            id: 'h2so4_acid', name: 'Sülfürik Asit (H₂SO₄)', commonName: 'Zaç Yağı', systematicName: 'Sülfürik Asit',
            acidBaseType: 'Kuvvetli Asit', formula: 'H₂SO₄', asciiFormula: 'H2SO4', state: MaterialState.AQUEOUS,
            molar_mass: 98.08, density: 1.84, pH: 0.8, oxidizer_strength: 0.7, reduction_gas: 'so2_gas', enthalpy_factor: 88.0, boiling_point: 337.0,
            dissociation: { cations: [{ ion: 'H+', count: 2 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'dehydrator'],
            searchAliases: ['H2SO4', 'zaç yağı', 'zac yagi', 'sülfürik asit', 'akü asidi'],
            desc: 'Kuvvetli, nem çekici ve yükseltgen asittir (2H⁺ + SO₄²⁻). Suyla yüksek ısı verir; yarı-soy metallerle SO₂ gazı çıkarır.',
            color: 'rgba(254, 249, 195, 0.52)', aliases: ['h2so4_aq']
        },
        // 3. HNO3
        {
            id: 'hno3_acid', name: 'Nitrik Asit (HNO₃)', commonName: 'Kezzap', systematicName: 'Nitrik Asit',
            acidBaseType: 'Kuvvetli Asit', formula: 'HNO₃', asciiFormula: 'HNO3', state: MaterialState.AQUEOUS,
            molar_mass: 63.01, density: 1.51, pH: 1.0, oxidizer_strength: 0.9, reduction_gas: 'no2_gas', boiling_point: 83.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'NO3-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'strong_oxidizer'],
            searchAliases: ['HNO3', 'kezzap', 'nitrik asit'],
            desc: 'Kuvvetli yükseltgen asittir (H⁺ + NO₃⁻). Yarı-soy metalleri (Cu, Ag, Hg) çözerek kızıl-kahve NO₂ gazı çıkarır.',
            color: 'rgba(254, 240, 138, 0.48)', aliases: ['hno3_aq']
        },
        // 4. CH3COOH
        {
            id: 'acetic_acid', name: 'Asetik Asit (CH₃COOH)', commonName: 'Sirke Asidi', systematicName: 'Asetik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'CH₃COOH', asciiFormula: 'CH3COOH', state: MaterialState.AQUEOUS,
            molar_mass: 60.05, density: 1.05, pH: 2.88, boiling_point: 118.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'CH3COO-', count: 1 }], degree: 0.013, pKa: 4.76 },
            tags: ['Asit', 'acid', 'weak_acid', 'organic'],
            searchAliases: ['CH3COOH', 'sirke asidi', 'sirke ruhu', 'asetik asit', 'etanoik asit'],
            desc: 'Zayıf organik asittir (pKa: 4.76). Suda kısmen iyonlaşır; karbonatlarla CO₂ gazı çıkarır.',
            color: 'rgba(254, 243, 199, 0.44)', aliases: ['ch3cooh_aq']
        },
        // 5. H3PO4
        {
            id: 'phosphoric_acid', name: 'Fosforik Asit (H₃PO₄)', commonName: 'Fosforik Asit', systematicName: 'Ortofosforik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'H₃PO₄', asciiFormula: 'H3PO4', state: MaterialState.AQUEOUS,
            molar_mass: 98.00, density: 1.68, pH: 1.5, boiling_point: 158.0,
            dissociation: { cations: [{ ion: 'H+', count: 3 }], anions: [{ ion: 'PO4^3-', count: 1 }], degree: 0.08, pKa: 2.15 },
            tags: ['Asit', 'acid', 'weak_acid'],
            searchAliases: ['H3PO4', 'fosforik asit', 'kola asidi'],
            desc: 'Üç değerlikli orta/zayıf asittir (pKa₁: 2.15). Gübre ve gıda endüstrisinde yaygın kullanılır.',
            color: 'rgba(224, 242, 254, 0.50)'
        },
        // 6. HF
        {
            id: 'hf_acid', name: 'Hidroflorik Asit (HF)', commonName: 'Cam Asidi', systematicName: 'Hidroflorik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'HF', asciiFormula: 'HF', state: MaterialState.AQUEOUS,
            molar_mass: 20.01, density: 1.15, pH: 2.1, boiling_point: 19.5,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'F-', count: 1 }], degree: 0.03, pKa: 3.17 },
            tags: ['Asit', 'acid', 'weak_acid', 'fluoride_source'],
            searchAliases: ['HF', 'cam asidi', 'hidroflorik asit', 'hidrojen florür'],
            desc: 'Zayıf asit olmasına rağmen cam ve silisyum dioksit (SiO₂) ile tepkimeye girerek aşındıran tek asittir.',
            color: 'rgba(224, 242, 254, 0.45)'
        },
        // 7. HBr
        {
            id: 'hbr_acid', name: 'Hidrobromik Asit (HBr)', commonName: 'Hidrobromik Asit', systematicName: 'Hidrojen Bromür Çözeltisi',
            acidBaseType: 'Kuvvetli Asit', formula: 'HBr', asciiFormula: 'HBr', state: MaterialState.AQUEOUS,
            molar_mass: 80.91, density: 1.49, pH: 0.9, boiling_point: 122.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'Br-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'bromide_source'],
            searchAliases: ['HBr', 'hidrobromik asit', 'hidrojen bromür'],
            desc: 'Suda tam iyonlaşan kuvvetli halojen asididir (H⁺ + Br⁻). Gümüş iyonlarıyla sarımtırak AgBr çökeltisi verir.',
            color: 'rgba(254, 249, 195, 0.45)'
        },
        // 8. HI
        {
            id: 'hi_acid', name: 'Hidroyodik Asit (HI)', commonName: 'Hidroyodik Asit', systematicName: 'Hidrojen İyodür Çözeltisi',
            acidBaseType: 'Kuvvetli Asit', formula: 'HI', asciiFormula: 'HI', state: MaterialState.AQUEOUS,
            molar_mass: 127.91, density: 1.70, pH: 0.8, boiling_point: 127.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'I-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'iodide_source'],
            searchAliases: ['HI', 'hidroyodik asit', 'hidrojen iyodür'],
            desc: 'Halojen asitlerinin en kuvvetlisidir (H⁺ + I⁻). Pb²⁺ ile parlak sarı PbI₂ (Altın Yağmuru) çökeltisi oluşturur.',
            color: 'rgba(254, 240, 138, 0.46)'
        },
        // 9. H2CO3
        {
            id: 'carbonic_acid', name: 'Karbonik Asit (H₂CO₃)', commonName: 'Karbonik Asit', systematicName: 'Karbonik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'H₂CO₃', asciiFormula: 'H2CO3', state: MaterialState.AQUEOUS,
            molar_mass: 62.03, density: 1.00, pH: 3.8, boiling_point: 100.0,
            dissociation: { cations: [{ ion: 'H+', count: 2 }], anions: [{ ion: 'CO3^2-', count: 1 }], degree: 0.002, pKa: 6.35 },
            tags: ['Asit', 'acid', 'weak_acid'],
            searchAliases: ['H2CO3', 'karbonik asit', 'gazoz asidi'],
            desc: 'CO₂ gazının suda çözünmesiyle oluşan kararsız zayıf asittir (pKa₁: 6.35).',
            color: 'rgba(224, 242, 254, 0.42)'
        },
        // 10. HCOOH
        {
            id: 'formic_acid', name: 'Formik Asit (HCOOH)', commonName: 'Karınca Asidi', systematicName: 'Metanoik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'HCOOH', asciiFormula: 'HCOOH', state: MaterialState.AQUEOUS,
            molar_mass: 46.03, density: 1.22, pH: 2.38, boiling_point: 100.8,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'HCOO-', count: 1 }], degree: 0.04, pKa: 3.75 },
            tags: ['Asit', 'acid', 'weak_acid', 'organic'],
            searchAliases: ['HCOOH', 'formik asit', 'karınca asidi', 'metanoik asit'],
            desc: 'En basit karboksilik asittir (pKa: 3.75). Karınca salgısında ve ısırgan otunda bulunur.',
            color: 'rgba(224, 242, 254, 0.45)'
        },
        // 11. C6H8O7 (SOLID)
        {
            id: 'citric_acid', name: 'Sitrik Asit (C₆H₈O₇)', commonName: 'Limon Tuzu', systematicName: 'Sitrik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'C₆H₈O₇', asciiFormula: 'C6H8O7', state: MaterialState.SOLID,
            molar_mass: 192.12, density: 1.66, solubility_in_water: 1.0, melting_point: 153.0,
            dissociation: { cations: [{ ion: 'H+', count: 3 }], anions: [{ ion: 'C6H5O7^3-', count: 1 }], degree: 0.05, pKa: 3.13 },
            tags: ['Asit', 'acid', 'weak_acid', 'organic'],
            searchAliases: ['C6H8O7', 'sitrik asit', 'limon tuzu'],
            desc: 'Kristal katı halde bulunan üç değerlikli zayıf organik asittir (pKa₁: 3.13). Suda hızla çözünerek pH düşürür.',
            textureType: 'crystal', color: '#f8fafc'
        },
        // 12. H2SO3
        {
            id: 'sulfurous_acid', name: 'Sülfüröz Asit (H₂SO₃)', commonName: 'Sülfüröz Asit', systematicName: 'Sülfüröz Asit',
            acidBaseType: 'Zayıf Asit', formula: 'H₂SO₃', asciiFormula: 'H2SO3', state: MaterialState.AQUEOUS,
            molar_mass: 82.07, density: 1.03, pH: 1.5, boiling_point: 100.0,
            dissociation: { cations: [{ ion: 'H+', count: 2 }], anions: [{ ion: 'SO3^2-', count: 1 }], degree: 0.12, pKa: 1.85 },
            tags: ['Asit', 'acid', 'weak_acid'],
            searchAliases: ['H2SO3', 'sülfüröz asit', 'kükürtlü asit'],
            desc: 'SO₂ gazının suda çözünmesiyle oluşan iki değerlikli zayıf asittir (pKa₁: 1.85).',
            color: 'rgba(224, 242, 254, 0.45)'
        },
        // 13. HNO2
        {
            id: 'nitrous_acid', name: 'Nitröz Asit (HNO₂)', commonName: 'Nitröz Asit', systematicName: 'Nitröz Asit',
            acidBaseType: 'Zayıf Asit', formula: 'HNO₂', asciiFormula: 'HNO2', state: MaterialState.AQUEOUS,
            molar_mass: 47.01, density: 1.00, pH: 2.2, boiling_point: 100.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'NO2-', count: 1 }], degree: 0.02, pKa: 3.39 },
            tags: ['Asit', 'acid', 'weak_acid'],
            searchAliases: ['HNO2', 'nitröz asit'],
            desc: 'Sulu çözeltide açık mavi tonlu, kararsız zayıf asittir (pKa: 3.39).',
            color: 'rgba(186, 230, 253, 0.52)'
        },
        // 14. HClO4
        {
            id: 'perchloric_acid', name: 'Perklorik Asit (HClO₄)', commonName: 'Perklorik Asit', systematicName: 'Perklorik Asit',
            acidBaseType: 'Kuvvetli Asit', formula: 'HClO₄', asciiFormula: 'HClO4', state: MaterialState.AQUEOUS,
            molar_mass: 100.46, density: 1.67, pH: 0.7, oxidizer_strength: 0.8, boiling_point: 203.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'ClO4-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'strong_oxidizer'],
            searchAliases: ['HClO4', 'perklorik asit'],
            desc: 'Bilinen en kuvvetli mineral asitlerden biridir (H⁺ + ClO₄⁻) ve güçlü yükseltgendir.',
            color: 'rgba(224, 242, 254, 0.48)'
        },
        // 15. HClO3
        {
            id: 'chloric_acid', name: 'Klorik Asit (HClO₃)', commonName: 'Klorik Asit', systematicName: 'Klorik Asit',
            acidBaseType: 'Kuvvetli Asit', formula: 'HClO₃', asciiFormula: 'HClO3', state: MaterialState.AQUEOUS,
            molar_mass: 84.46, density: 1.28, pH: 1.0, oxidizer_strength: 0.7, boiling_point: 104.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'ClO3-', count: 1 }], degree: 1.0 },
            tags: ['Asit', 'acid', 'strong_acid', 'oxidizer'],
            searchAliases: ['HClO3', 'klorik asit'],
            desc: 'Kuvvetli ve yükseltgen karakterli oksijenli klor asididir (H⁺ + ClO₃⁻).',
            color: 'rgba(224, 242, 254, 0.46)'
        },
        // 16. HClO
        {
            id: 'hypochlorous_acid', name: 'Hipokloröz Asit (HClO)', commonName: 'Hipokloröz Asit', systematicName: 'Hipokloröz Asit',
            acidBaseType: 'Zayıf Asit', formula: 'HClO', asciiFormula: 'HClO', state: MaterialState.AQUEOUS,
            molar_mass: 52.46, density: 1.00, pH: 4.3, oxidizer_strength: 0.6, boiling_point: 100.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'ClO-', count: 1 }], degree: 0.001, pKa: 7.53 },
            tags: ['Asit', 'acid', 'weak_acid', 'oxidizer'],
            searchAliases: ['HClO', 'hipokloröz asit'],
            desc: 'Klor gazının suda çözünmesiyle oluşan zayıf asit (pKa: 7.53) ve güçlü dezenfektan/yükseltgendir.',
            color: 'rgba(254, 249, 195, 0.44)'
        },
        // 17. H3BO3 (SOLID)
        {
            id: 'boric_acid', name: 'Borik Asit (H₃BO₃)', commonName: 'Borik Asit', systematicName: 'Ortoborik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'H₃BO₃', asciiFormula: 'H3BO3', state: MaterialState.SOLID,
            molar_mass: 61.83, density: 1.44, solubility_in_water: 0.8, melting_point: 170.9,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'H2BO3-', count: 1 }], degree: 0.0005, pKa: 9.24 },
            tags: ['Asit', 'acid', 'weak_acid'],
            searchAliases: ['H3BO3', 'borik asit', 'bor asidi'],
            desc: 'Beyaz kristal toz halinde çok zayıf bir Lewis asididir (pKa: 9.24). Antiseptik ve cam üretiminde kullanılır.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 18. H2C2O4 (SOLID)
        {
            id: 'oxalic_acid', name: 'Okzalik Asit (H₂C₂O₄)', commonName: 'Okzalik Asit', systematicName: 'Etandioik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'H₂C₂O₄', asciiFormula: 'H2C2O4', state: MaterialState.SOLID,
            molar_mass: 90.03, density: 1.90, solubility_in_water: 1.0, melting_point: 189.5,
            dissociation: { cations: [{ ion: 'H+', count: 2 }], anions: [{ ion: 'C2O4^2-', count: 1 }], degree: 0.18, pKa: 1.25 },
            tags: ['Asit', 'acid', 'weak_acid', 'organic'],
            searchAliases: ['H2C2O4', 'okzalik asit', 'kuzukulağı asidi'],
            desc: 'İki karboksil gruplu organik kristal asittir (pKa₁: 1.25). Pas çözücü ve indirgen olarak kullanılır.',
            textureType: 'crystal', color: '#f8fafc'
        },
        // 19. C6H5COOH (SOLID)
        {
            id: 'benzoic_acid', name: 'Benzoik Asit (C₆H₅COOH)', commonName: 'Benzoik Asit', systematicName: 'Benzenkarboksilik Asit',
            acidBaseType: 'Zayıf Asit', formula: 'C₆H₅COOH', asciiFormula: 'C6H5COOH', state: MaterialState.SOLID,
            molar_mass: 122.12, density: 1.27, solubility_in_water: 0.2, melting_point: 122.4,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'C6H5COO-', count: 1 }], degree: 0.015, pKa: 4.20 },
            tags: ['Asit', 'acid', 'weak_acid', 'organic'],
            searchAliases: ['C6H5COOH', 'benzoik asit'],
            desc: 'Beyaz iğne kristaller halinde aromatik karboksilik asittir (pKa: 4.20). Gıda koruyucusu olarak bilinir.',
            textureType: 'needle', color: '#f8fafc'
        },
        // 20. HCN
        {
            id: 'hcn_acid', name: 'Hidrojen Siyanür (HCN)', commonName: 'Prusik Asit', systematicName: 'Hidrojen Siyanür',
            acidBaseType: 'Zayıf Asit', formula: 'HCN', asciiFormula: 'HCN', state: MaterialState.AQUEOUS,
            molar_mass: 27.03, density: 0.69, pH: 5.1, boiling_point: 26.0,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'CN-', count: 1 }], degree: 0.0005, pKa: 9.21 },
            tags: ['Asit', 'acid', 'weak_acid', 'toxic'],
            searchAliases: ['HCN', 'hidrojen siyanür', 'siyanür asidi', 'prusik asit'],
            desc: 'Çok zayıf (pKa: 9.21) ve son derece zehirli bir asittir; bazlarla siyanür tuzlarını oluşturur.',
            color: 'rgba(224, 242, 254, 0.42)'
        }
    ];

    // ========================================================================
    // KATEGORİ 2: BAZ (15 Madde, #21 - #35)
    // ========================================================================
    const BASE_DEFS = [
        // 21. NaOH
        {
            id: 'naoh_base', name: 'Sodyum Hidroksit (NaOH)', commonName: 'Sud Kostik', systematicName: 'Sodyum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'NaOH', asciiFormula: 'NaOH', state: MaterialState.AQUEOUS,
            molar_mass: 40.00, density: 1.10, pH: 13.5, boiling_point: 115.0,
            dissociation: { cations: [{ ion: 'Na+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base'],
            searchAliases: ['NaOH', 'sud kostik', 'sodyum hidroksit'],
            desc: 'Kuvvetli bazdır (Na⁺ + OH⁻). Asitleri nötrleştirir, amfoter metallerle (Al, Zn, Cr, Sn, Pb) H₂ gazı çıkarır.',
            color: 'rgba(219, 234, 254, 0.48)', aliases: ['naoh_aq']
        },
        // 22. KOH
        {
            id: 'koh_base', name: 'Potasyum Hidroksit (KOH)', commonName: 'Potas Kostik', systematicName: 'Potasyum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'KOH', asciiFormula: 'KOH', state: MaterialState.AQUEOUS,
            molar_mass: 56.11, density: 1.12, pH: 13.8, boiling_point: 118.0,
            dissociation: { cations: [{ ion: 'K+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base'],
            searchAliases: ['KOH', 'potas kostik', 'potasyum hidroksit'],
            desc: 'Kuvvetli bazik çözeltidir (K⁺ + OH⁻). Amfoter metalleri ve amfoter oksitleri çözer.',
            color: 'rgba(224, 231, 255, 0.48)', aliases: ['koh_aq']
        },
        // 23. Ca(OH)2
        {
            id: 'calcium_hydroxide', name: 'Kalsiyum Hidroksit (Ca(OH)₂)', commonName: 'Sönmüş Kireç', systematicName: 'Kalsiyum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'Ca(OH)₂', asciiFormula: 'Ca(OH)2', state: MaterialState.AQUEOUS,
            molar_mass: 74.09, density: 1.02, pH: 12.4, boiling_point: 102.0,
            dissociation: { cations: [{ ion: 'Ca^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base', 'limewater'],
            searchAliases: ['Ca(OH)2', 'sönmüş kireç', 'kireç suyu', 'kalsiyum hidroksit'],
            desc: 'Sönmüş kireç / Kireç suyudur (Ca²⁺ + 2OH⁻). CO₂ gazı ile temas ettiğinde beyaz CaCO₃ çökeltisi oluşturarak bulanır.',
            color: 'rgba(241, 245, 249, 0.56)', aliases: ['caoh2_aq']
        },
        // 24. NH3
        {
            id: 'ammonia_base', name: 'Amonyak (NH₃)', commonName: 'Amonyak', systematicName: 'Azot Trihidrür',
            acidBaseType: 'Zayıf Baz', formula: 'NH₃', asciiFormula: 'NH3', state: MaterialState.AQUEOUS,
            molar_mass: 17.03, density: 0.90, pH: 11.0, boiling_point: 65.0,
            dissociation: { cations: [{ ion: 'NH4+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 0.013, pKb: 4.75 },
            tags: ['Baz', 'base', 'weak_base'],
            searchAliases: ['NH3', 'amonyak', 'azot trihidrür'],
            desc: 'Zayıf bazdır (pKb: 4.75, NH₄⁺ + OH⁻). Asitlerle amonyum tuzları oluşturur; amfoter metallerle tepkime vermez.',
            color: 'rgba(209, 250, 229, 0.45)', aliases: ['nh3_aq']
        },
        // 25. Mg(OH)2 (SOLID)
        {
            id: 'magnesium_hydroxide', name: 'Magnezyum Hidroksit (Mg(OH)₂)', commonName: 'Magnezya Sütü', systematicName: 'Magnezyum Hidroksit',
            acidBaseType: 'Zayıf Baz', formula: 'Mg(OH)₂', asciiFormula: 'Mg(OH)2', state: MaterialState.SOLID,
            molar_mass: 58.32, density: 2.34, solubility_in_water: 0.05, melting_point: 350.0,
            dissociation: { cations: [{ ion: 'Mg^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 0.05 },
            tags: ['Baz', 'base', 'weak_base'],
            searchAliases: ['Mg(OH)2', 'magnezya sütü', 'magnezyum hidroksit', 'antasit'],
            desc: 'Suda çok az çözünen beyaz süspansiyon bazdır. Mide asidini (HCl) nötrleştirmede antasit olarak kullanılır.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 26. Ba(OH)2
        {
            id: 'barium_hydroxide', name: 'Baryum Hidroksit (Ba(OH)₂)', commonName: 'Baryum Hidroksit', systematicName: 'Baryum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'Ba(OH)₂', asciiFormula: 'Ba(OH)2', state: MaterialState.AQUEOUS,
            molar_mass: 171.34, density: 1.08, pH: 13.2, boiling_point: 103.0,
            dissociation: { cations: [{ ion: 'Ba^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base'],
            searchAliases: ['Ba(OH)2', 'baryum hidroksit', 'barit suyu'],
            desc: 'İki değerlikli kuvvetli bazdır (Ba²⁺ + 2OH⁻). Sülfat iyonlarıyla (SO₄²⁻) anında beyaz BaSO₄ çökeltisi verir.',
            color: 'rgba(219, 234, 254, 0.48)'
        },
        // 27. LiOH
        {
            id: 'lithium_hydroxide', name: 'Lityum Hidroksit (LiOH)', commonName: 'Lityum Hidroksit', systematicName: 'Lityum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'LiOH', asciiFormula: 'LiOH', state: MaterialState.AQUEOUS,
            molar_mass: 23.95, density: 1.05, pH: 13.3, boiling_point: 105.0,
            dissociation: { cations: [{ ion: 'Li+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base'],
            searchAliases: ['LiOH', 'lityum hidroksit'],
            desc: 'Alkali metal hidroksitlerinden kuvvetli bir bazdır (Li⁺ + OH⁻). CO₂ tutucu olarak uzay araçlarında kullanılır.',
            color: 'rgba(219, 234, 254, 0.46)'
        },
        // 28. Sr(OH)2
        {
            id: 'strontium_hydroxide', name: 'Stronsiyum Hidroksit (Sr(OH)₂)', commonName: 'Stronsiyum Hidroksit', systematicName: 'Stronsiyum Hidroksit',
            acidBaseType: 'Kuvvetli Baz', formula: 'Sr(OH)₂', asciiFormula: 'Sr(OH)2', state: MaterialState.AQUEOUS,
            molar_mass: 121.63, density: 1.06, pH: 13.0, boiling_point: 102.0,
            dissociation: { cations: [{ ion: 'Sr^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 1.0 },
            tags: ['Baz', 'base', 'strong_base'],
            searchAliases: ['Sr(OH)2', 'stronsiyum hidroksit'],
            desc: 'Toprak alkali kuvvetli baz çözeltisidir (Sr²⁺ + 2OH⁻).',
            color: 'rgba(219, 234, 254, 0.46)'
        },
        // 29. Al(OH)3 (SOLID)
        {
            id: 'aluminum_hydroxide', name: 'Alüminyum Hidroksit (Al(OH)₃)', commonName: 'Alüminyum Hidroksit', systematicName: 'Alüminyum Hidroksit',
            acidBaseType: 'Amfoter Baz', formula: 'Al(OH)₃', asciiFormula: 'Al(OH)3', state: MaterialState.SOLID,
            molar_mass: 78.00, density: 2.42, solubility_in_water: 0.0, melting_point: 300.0,
            dissociation: { cations: [{ ion: 'Al^3+', count: 1 }], anions: [{ ion: 'OH-', count: 3 }], degree: 0.0 },
            tags: ['Baz', 'base', 'amphoteric', 'amphoteric_oxide', 'insoluble'],
            searchAliases: ['Al(OH)3', 'alüminyum hidroksit', 'amfoter hidroksit'],
            desc: 'Suda çözünmeyen amfoter hidroksittir. Hem asitlerle (Al³⁺) hem de kuvvetli bazlarla (AlO₂⁻) tepkimeye girerek çözünür.',
            textureType: 'gel_white', color: '#f1f5f9'
        },
        // 30. Zn(OH)2 (SOLID)
        {
            id: 'zinc_hydroxide', name: 'Çinko Hidroksit (Zn(OH)₂)', commonName: 'Çinko Hidroksit', systematicName: 'Çinko Hidroksit',
            acidBaseType: 'Amfoter Baz', formula: 'Zn(OH)₂', asciiFormula: 'Zn(OH)2', state: MaterialState.SOLID,
            molar_mass: 99.42, density: 3.05, solubility_in_water: 0.0, melting_point: 125.0,
            dissociation: { cations: [{ ion: 'Zn^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 0.0 },
            tags: ['Baz', 'base', 'amphoteric', 'amphoteric_oxide', 'insoluble'],
            searchAliases: ['Zn(OH)2', 'çinko hidroksit'],
            desc: 'Suda çözünmeyen beyaz amfoter katıdır. Asitlerde Zn²⁺, kuvvetli bazlarda ZnO₂²⁻ kompleksi oluşturarak çözünür.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 31. Fe(OH)2 (SOLID)
        {
            id: 'iron_ii_hydroxide', name: 'Demir(II) Hidroksit (Fe(OH)₂)', commonName: 'Demir(II) Hidroksit', systematicName: 'Demir(II) Hidroksit',
            acidBaseType: 'Bazik Katı', formula: 'Fe(OH)₂', asciiFormula: 'Fe(OH)2', state: MaterialState.SOLID,
            molar_mass: 89.86, density: 3.40, solubility_in_water: 0.0, melting_point: 200.0,
            dissociation: { cations: [{ ion: 'Fe^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 0.0 },
            tags: ['Baz', 'base', 'insoluble'],
            searchAliases: ['Fe(OH)2', 'demir 2 hidroksit', 'yeşil çökelti'],
            desc: 'Fe²⁺ iyonlarının bazik ortamda oluşturduğu kirli yeşil renkli çökeltidir; asitlerle çözünür.',
            textureType: 'precipitate_green', color: '#4d7c0f'
        },
        // 32. Fe(OH)3 (SOLID)
        {
            id: 'iron_iii_hydroxide', name: 'Demir(III) Hidroksit (Fe(OH)₃)', commonName: 'Demir(III) Hidroksit', systematicName: 'Demir(III) Hidroksit',
            acidBaseType: 'Bazik Katı', formula: 'Fe(OH)₃', asciiFormula: 'Fe(OH)3', state: MaterialState.SOLID,
            molar_mass: 106.87, density: 3.80, solubility_in_water: 0.0, melting_point: 500.0,
            dissociation: { cations: [{ ion: 'Fe^3+', count: 1 }], anions: [{ ion: 'OH-', count: 3 }], degree: 0.0 },
            tags: ['Baz', 'base', 'insoluble'],
            searchAliases: ['Fe(OH)3', 'demir 3 hidroksit', 'pas çökeltisi'],
            desc: 'Fe³⁺ iyonlarının OH⁻ ile oluşturduğu kızıl-kahverengi pas çökeltisidir; asitlerle Fe³⁺ vererek çözünür.',
            textureType: 'precipitate_rust', color: '#b45309'
        },
        // 33. Cu(OH)2 (SOLID)
        {
            id: 'copper_ii_hydroxide', name: 'Bakır(II) Hidroksit (Cu(OH)₂)', commonName: 'Bakır(II) Hidroksit', systematicName: 'Bakır(II) Hidroksit',
            acidBaseType: 'Bazik Katı', formula: 'Cu(OH)₂', asciiFormula: 'Cu(OH)2', state: MaterialState.SOLID,
            molar_mass: 97.56, density: 3.37, solubility_in_water: 0.0, melting_point: 80.0,
            dissociation: { cations: [{ ion: 'Cu^2+', count: 1 }], anions: [{ ion: 'OH-', count: 2 }], degree: 0.0 },
            tags: ['Baz', 'base', 'insoluble'],
            searchAliases: ['Cu(OH)2', 'bakır 2 hidroksit', 'mavi çökelti'],
            desc: 'Cu²⁺ ve OH⁻ iyonlarının karşılaşmasıyla çöken parlak mavi jelatinimsi katıdır; asitlerde çözünür.',
            textureType: 'precipitate_blue', color: '#0ea5e9'
        },
        // 34. CH3NH2
        {
            id: 'methylamine_base', name: 'Metilamin (CH₃NH₂)', commonName: 'Metilamin', systematicName: 'Metanamin',
            acidBaseType: 'Zayıf Baz', formula: 'CH₃NH₂', asciiFormula: 'CH3NH2', state: MaterialState.AQUEOUS,
            molar_mass: 31.06, density: 0.89, pH: 11.8, boiling_point: 48.0,
            dissociation: { cations: [{ ion: 'CH3NH3+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 0.04, pKb: 3.36 },
            tags: ['Baz', 'base', 'weak_base', 'organic'],
            searchAliases: ['CH3NH2', 'metilamin', 'metanamin'],
            desc: 'Amonyaktan biraz daha kuvvetli olan zayıf organik bazdır (pKb: 3.36).',
            color: 'rgba(209, 250, 229, 0.45)'
        },
        // 35. C6H5NH2
        {
            id: 'aniline_base', name: 'Anilin (C₆H₅NH₂)', commonName: 'Anilin', systematicName: 'Fenilamin',
            acidBaseType: 'Zayıf Baz', formula: 'C₆H₅NH₂', asciiFormula: 'C6H5NH2', state: MaterialState.LIQUID,
            molar_mass: 93.13, density: 1.02, pH: 8.8, boiling_point: 184.1,
            dissociation: { cations: [{ ion: 'C6H5NH3+', count: 1 }], anions: [{ ion: 'OH-', count: 1 }], degree: 0.0001, pKb: 9.40 },
            tags: ['Baz', 'base', 'weak_base', 'organic'],
            searchAliases: ['C6H5NH2', 'anilin', 'fenilamin', 'aminobenzen'],
            desc: 'Hafif sarı yağsı aromatik amin sıvısıdır; çok zayıf baz özelliği gösterir (pKb: 9.40).',
            color: 'rgba(254, 240, 138, 0.45)'
        }
    ];

    // ========================================================================
    // KATEGORİ 3: METAL (25 Madde, #36 - #60, Aktiflik Sırası E°)
    // ========================================================================
    const METAL_DEFS = [
        // 36. Li
        {
            id: 'lithium_metal', name: 'Lityum (Li)', commonName: 'Lityum Metali', systematicName: 'Lityum',
            acidBaseType: 'Alkali Metal', formula: 'Li', asciiFormula: 'Li', state: MaterialState.SOLID,
            molar_mass: 6.94, density: 0.53, oxidation_potential: 3.04, target_ion: { ion: 'Li+', charge: +1 },
            reactivity: 9.8, melting_point: 180.0, boiling_point: 1342.0, enthalpy_factor: 222.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['Li', 'lityum', 'alkali metal'],
            desc: 'En yüksek yükseltgenme potansiyeline sahip alkali metaldir (E° = +3.04 V). Suda yüzer, su ve alkollerle H₂ gazı çıkarır.',
            textureType: 'alkali_chunk', color: '#cbd5e1'
        },
        // 37. K
        {
            id: 'potassium_metal', name: 'Potasyum (K)', commonName: 'Potasyum Metali', systematicName: 'Potasyum',
            acidBaseType: 'Alkali Metal', formula: 'K', asciiFormula: 'K', state: MaterialState.SOLID,
            molar_mass: 39.10, density: 0.89, oxidation_potential: 2.93, target_ion: { ion: 'K+', charge: +1 },
            reactivity: 9.9, melting_point: 63.0, boiling_point: 759.0, enthalpy_factor: 196.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['K', 'potasyum', 'alkali metal'],
            desc: 'Çok aktif alkali metaldir (E° = +2.93 V). Suda yüzer ve suyla temas ettiğinde anında alev alarak patlamalı H₂ çıkarır.',
            textureType: 'alkali_chunk', color: '#d8b4fe'
        },
        // 38. Rb
        {
            id: 'rubidium_metal', name: 'Rubidyum (Rb)', commonName: 'Rubidyum Metali', systematicName: 'Rubidyum',
            acidBaseType: 'Alkali Metal', formula: 'Rb', asciiFormula: 'Rb', state: MaterialState.SOLID,
            molar_mass: 85.47, density: 1.53, oxidation_potential: 2.98, target_ion: { ion: 'Rb+', charge: +1 },
            reactivity: 10.0, melting_point: 39.0, boiling_point: 688.0, enthalpy_factor: 210.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['Rb', 'rubidyum', 'alkali metal'],
            desc: 'Sudan ağır alkali metaldir (E° = +2.98 V). Suyla temas ettiğinde çok şiddetli patlayarak Rb⁺ + OH⁻ + H₂ oluşturur.',
            textureType: 'alkali_chunk', color: '#cbd5e1'
        },
        // 39. Ba
        {
            id: 'barium_metal', name: 'Baryum (Ba)', commonName: 'Baryum Metali', systematicName: 'Baryum',
            acidBaseType: 'Toprak Alkali', formula: 'Ba', asciiFormula: 'Ba', state: MaterialState.SOLID,
            molar_mass: 137.33, density: 3.51, oxidation_potential: 2.91, target_ion: { ion: 'Ba^2+', charge: +2 },
            reactivity: 9.2, melting_point: 727.0, boiling_point: 1897.0, enthalpy_factor: 310.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['Ba', 'baryum', 'toprak alkali'],
            desc: 'Çok aktif toprak alkali metaldir (E° = +2.91 V). Su ve asitlerle hızla Ba²⁺ ve H₂ gazı üretir.',
            textureType: 'granule_dark', color: '#64748b'
        },
        // 40. Ca
        {
            id: 'calcium_metal', name: 'Kalsiyum (Ca)', commonName: 'Kalsiyum Granül', systematicName: 'Kalsiyum',
            acidBaseType: 'Toprak Alkali', formula: 'Ca', asciiFormula: 'Ca', state: MaterialState.SOLID,
            molar_mass: 40.08, density: 1.55, oxidation_potential: 2.87, target_ion: { ion: 'Ca^2+', charge: +2 },
            reactivity: 8.8, melting_point: 842.0, boiling_point: 1484.0, enthalpy_factor: 245.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['Ca', 'kalsiyum', 'toprak alkali'],
            desc: 'Toprak alkali metaldir (E° = +2.87 V). Dibe çöker ve soğuk suyla bile Ca²⁺ + 2OH⁻ + H₂(g) tepkimesi verir.',
            textureType: 'granule_matte', color: '#94a3b8'
        },
        // 41. Na
        {
            id: 'sodium_metal', name: 'Sodyum (Na)', commonName: 'Sodyum Metali', systematicName: 'Sodyum',
            acidBaseType: 'Alkali Metal', formula: 'Na', asciiFormula: 'Na', state: MaterialState.SOLID,
            molar_mass: 22.99, density: 0.97, oxidation_potential: 2.71, target_ion: { ion: 'Na+', charge: +1 },
            reactivity: 9.5, melting_point: 98.0, boiling_point: 883.0, flammability: 0.9, ignition_temp: 115.0, enthalpy_factor: 184.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'alkali_metal'],
            searchAliases: ['Na', 'sodyum', 'alkali metal'],
            desc: 'Alkali metaldir (E° = +2.71 V). Sudan hafif olduğu için yüzeyde yüzer; suyla patlayarak, alkollerle yavaşça H₂ çıkarır.',
            textureType: 'alkali_chunk', color: '#e2e8f0', aliases: ['sodium_solid', 'na_solid']
        },
        // 42. Mg
        {
            id: 'magnesium_metal', name: 'Magnezyum (Mg)', commonName: 'Magnezyum Şerit', systematicName: 'Magnezyum',
            acidBaseType: 'Aktif Metal', formula: 'Mg', asciiFormula: 'Mg', state: MaterialState.SOLID,
            molar_mass: 24.31, density: 1.74, oxidation_potential: 2.37, target_ion: { ion: 'Mg^2+', charge: +2 },
            reactivity: 7.5, melting_point: 650.0, boiling_point: 1090.0, flammability: 0.85, ignition_temp: 473.0, enthalpy_factor: 462.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Mg', 'magnezyum', 'magnezyum şerit'],
            desc: 'Aktif metaldir (E° = +2.37 V). Asitlerle hızla Mg²⁺ ve H₂ gazı çıkarır, 473°C üzerinde parlak beyaz alevle yanar.',
            textureType: 'ribbon', color: '#cbd5e1', aliases: ['magnesium_solid', 'mg_solid']
        },
        // 43. Al
        {
            id: 'aluminum_metal', name: 'Alüminyum (Al)', commonName: 'Alüminyum Folyo', systematicName: 'Alüminyum',
            acidBaseType: 'Amfoter Metal', formula: 'Al', asciiFormula: 'Al', state: MaterialState.SOLID,
            molar_mass: 26.98, density: 2.70, oxidation_potential: 1.66, target_ion: { ion: 'Al^3+', charge: +3 },
            reactivity: 6.5, melting_point: 660.0, boiling_point: 2470.0, enthalpy_factor: 531.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal', 'amphoteric'],
            searchAliases: ['Al', 'alüminyum', 'alüminyum folyo', 'amfoter'],
            desc: 'Amfoter aktif metaldir (E° = +1.66 V). Hem asitlerle (Al³⁺) hem de kuvvetli bazlarla (AlO₂⁻) H₂ gazı çıkarır.',
            textureType: 'foil', color: '#cbd5e1', aliases: ['aluminum_solid', 'al_solid']
        },
        // 44. Ti
        {
            id: 'titanium_metal', name: 'Titanyum (Ti)', commonName: 'Titanyum Parçası', systematicName: 'Titanyum',
            acidBaseType: 'Aktif Metal', formula: 'Ti', asciiFormula: 'Ti', state: MaterialState.SOLID,
            molar_mass: 47.87, density: 4.51, oxidation_potential: 1.63, target_ion: { ion: 'Ti^2+', charge: +2 },
            reactivity: 6.0, melting_point: 1668.0, boiling_point: 3287.0, enthalpy_factor: 310.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Ti', 'titanyum'],
            desc: 'Yüksek erime noktalı aktif geçiş metalidir (E° = +1.63 V). Asitlerle Ti²⁺ ve H₂ gazı oluşturur.',
            textureType: 'cylinder_metal', color: '#64748b'
        },
        // 45. Mn
        {
            id: 'manganese_metal', name: 'Mangan (Mn)', commonName: 'Mangan Taşı', systematicName: 'Manganez',
            acidBaseType: 'Aktif Metal', formula: 'Mn', asciiFormula: 'Mn', state: MaterialState.SOLID,
            molar_mass: 54.94, density: 7.21, oxidation_potential: 1.18, target_ion: { ion: 'Mn^2+', charge: +2 },
            reactivity: 5.8, melting_point: 1246.0, boiling_point: 2061.0, enthalpy_factor: 220.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Mn', 'mangan', 'manganez'],
            desc: 'Aktif geçiş metalidir (E° = +1.18 V). Asitlerde çözünerek Mn²⁺ iyonu ve H₂ gazı verir.',
            textureType: 'granule_dark', color: '#475569'
        },
        // 46. Zn
        {
            id: 'zinc_metal', name: 'Çinko (Zn)', commonName: 'Çinko Granül', systematicName: 'Çinko',
            acidBaseType: 'Amfoter Metal', formula: 'Zn', asciiFormula: 'Zn', state: MaterialState.SOLID,
            molar_mass: 65.38, density: 7.14, oxidation_potential: 0.76, target_ion: { ion: 'Zn^2+', charge: +2 },
            reactivity: 5.5, melting_point: 420.0, boiling_point: 907.0, enthalpy_factor: 153.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal', 'amphoteric'],
            searchAliases: ['Zn', 'çinko', 'amfoter'],
            desc: 'Amfoter aktif metaldir (E° = +0.76 V). Asitlerle Zn²⁺ ve H₂ gazı, kuvvetli bazlarla ZnO₂²⁻ ve H₂ gazı üretir.',
            textureType: 'granule_zinc', color: '#64748b', aliases: ['zinc_solid', 'zn_solid']
        },
        // 47. Cr
        {
            id: 'chromium_metal', name: 'Krom (Cr)', commonName: 'Krom Kristali', systematicName: 'Krom',
            acidBaseType: 'Amfoter Metal', formula: 'Cr', asciiFormula: 'Cr', state: MaterialState.SOLID,
            molar_mass: 52.00, density: 7.19, oxidation_potential: 0.74, target_ion: { ion: 'Cr^3+', charge: +3 },
            reactivity: 5.2, melting_point: 1907.0, boiling_point: 2671.0, enthalpy_factor: 190.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal', 'amphoteric'],
            searchAliases: ['Cr', 'krom', 'amfoter'],
            desc: 'Ayna parlaklığında amfoter geçiş metalidir (E° = +0.74 V). Asitlerle yeşilimsi Cr³⁺ ve H₂ gazı oluşturur.',
            textureType: 'mirror_shard', color: '#e2e8f0'
        },
        // 48. Fe
        {
            id: 'iron_metal', name: 'Demir (Fe)', commonName: 'Demir Çivi', systematicName: 'Demir',
            acidBaseType: 'Aktif Metal', formula: 'Fe', asciiFormula: 'Fe', state: MaterialState.SOLID,
            molar_mass: 55.85, density: 7.87, oxidation_potential: 0.44, target_ion: { ion: 'Fe^2+', charge: +2 },
            reactivity: 4.5, melting_point: 1538.0, boiling_point: 2862.0, enthalpy_factor: 89.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Fe', 'demir', 'demir çivi'],
            desc: 'Standart aktif metaldir (E° = +0.44 V). Asitlerle açık yeşil Fe²⁺ çözeltisi ve H₂ gazı çıkarır.',
            textureType: 'nail', color: '#475569', aliases: ['iron_solid', 'fe_solid']
        },
        // 49. Cd
        {
            id: 'cadmium_metal', name: 'Kadmiyum (Cd)', commonName: 'Kadmiyum Boncuk', systematicName: 'Kadmiyum',
            acidBaseType: 'Aktif Metal', formula: 'Cd', asciiFormula: 'Cd', state: MaterialState.SOLID,
            molar_mass: 112.41, density: 8.65, oxidation_potential: 0.40, target_ion: { ion: 'Cd^2+', charge: +2 },
            reactivity: 4.2, melting_point: 321.0, boiling_point: 767.0, enthalpy_factor: 75.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Cd', 'kadmiyum'],
            desc: 'Gümüş-beyaz aktif metaldir (E° = +0.40 V). Asitlerle Cd²⁺ ve H₂ gazı verir.',
            textureType: 'bead_silver', color: '#cbd5e1'
        },
        // 50. Co
        {
            id: 'cobalt_metal', name: 'Kobalt (Co)', commonName: 'Kobalt Disk', systematicName: 'Kobalt',
            acidBaseType: 'Aktif Metal', formula: 'Co', asciiFormula: 'Co', state: MaterialState.SOLID,
            molar_mass: 58.93, density: 8.90, oxidation_potential: 0.28, target_ion: { ion: 'Co^2+', charge: +2 },
            reactivity: 3.8, melting_point: 1495.0, boiling_point: 2927.0, enthalpy_factor: 58.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Co', 'kobalt'],
            desc: 'Mavimsi-gümüş ferromanyetik aktif metaldir (E° = +0.28 V). Asitlerde pembe Co²⁺ iyonu vererek çözünür.',
            textureType: 'disc_cobalt', color: '#94a3b8'
        },
        // 51. Ni
        {
            id: 'nickel_metal', name: 'Nikel (Ni)', commonName: 'Nikel Plaka', systematicName: 'Nikel',
            acidBaseType: 'Aktif Metal', formula: 'Ni', asciiFormula: 'Ni', state: MaterialState.SOLID,
            molar_mass: 58.69, density: 8.91, oxidation_potential: 0.25, target_ion: { ion: 'Ni^2+', charge: +2 },
            reactivity: 3.6, melting_point: 1455.0, boiling_point: 2913.0, enthalpy_factor: 54.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal'],
            searchAliases: ['Ni', 'nikel'],
            desc: 'Korozyona dayanıklı aktif metaldir (E° = +0.25 V). Asitlerle yeşil Ni²⁺ çözeltisi ve H₂ gazı oluşturur.',
            textureType: 'plate_silver', color: '#cbd5e1'
        },
        // 52. Sn
        {
            id: 'tin_metal', name: 'Kalay (Sn)', commonName: 'Kalay Granül', systematicName: 'Kalay',
            acidBaseType: 'Amfoter Metal', formula: 'Sn', asciiFormula: 'Sn', state: MaterialState.SOLID,
            molar_mass: 118.71, density: 7.31, oxidation_potential: 0.14, target_ion: { ion: 'Sn^2+', charge: +2 },
            reactivity: 3.3, melting_point: 232.0, boiling_point: 2602.0, enthalpy_factor: 45.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal', 'amphoteric'],
            searchAliases: ['Sn', 'kalay', 'lehim', 'amfoter'],
            desc: 'Düşük erime noktalı (232°C) amfoter metaldir (E° = +0.14 V). Asitlerle Sn²⁺, kuvvetli bazlarla SnO₂²⁻ ve H₂ üretir.',
            textureType: 'bead_silver', color: '#e2e8f0'
        },
        // 53. Pb
        {
            id: 'lead_metal', name: 'Kurşun (Pb)', commonName: 'Kurşun Bilye', systematicName: 'Kurşun',
            acidBaseType: 'Amfoter Metal', formula: 'Pb', asciiFormula: 'Pb', state: MaterialState.SOLID,
            molar_mass: 207.20, density: 11.34, oxidation_potential: 0.13, target_ion: { ion: 'Pb^2+', charge: +2 },
            reactivity: 3.2, melting_point: 327.0, boiling_point: 1749.0, enthalpy_factor: 40.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'active_metal', 'amphoteric'],
            searchAliases: ['Pb', 'kurşun', 'amfoter'],
            desc: 'Ağır amfoter metaldir (E° = +0.13 V). Asitlerle Pb²⁺, kuvvetli bazlarla PbO₂²⁻ oluşturarak H₂ çıkarır.',
            textureType: 'lead_shot', color: '#475569'
        },
        // 54. Sb
        {
            id: 'antimony_metal', name: 'Antimon (Sb)', commonName: 'Antimon Kristali', systematicName: 'Antimon',
            acidBaseType: 'Yarı-Soy', formula: 'Sb', asciiFormula: 'Sb', state: MaterialState.SOLID,
            molar_mass: 121.76, density: 6.69, oxidation_potential: -0.20, target_ion: { ion: 'Sb^3+', charge: +3 },
            reactivity: 2.2, melting_point: 631.0, boiling_point: 1587.0, enthalpy_factor: 38.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'semi_noble_metal'],
            searchAliases: ['Sb', 'antimon'],
            desc: 'Yarı-soy özellik gösteren kırılgan metal/yarı-metaldir (E° = -0.20 V). Oksitleyici asitlerle tepkime verir.',
            textureType: 'mirror_shard', color: '#94a3b8'
        },
        // 55. Bi
        {
            id: 'bismuth_metal', name: 'Bizmut (Bi)', commonName: 'Bizmut Kristali', systematicName: 'Bizmut',
            acidBaseType: 'Yarı-Soy', formula: 'Bi', asciiFormula: 'Bi', state: MaterialState.SOLID,
            molar_mass: 208.98, density: 9.78, oxidation_potential: -0.31, target_ion: { ion: 'Bi^3+', charge: +3 },
            reactivity: 2.1, melting_point: 271.0, boiling_point: 1564.0, enthalpy_factor: 36.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'semi_noble_metal'],
            searchAliases: ['Bi', 'bizmut'],
            desc: 'İridize basamaklı kristal yapılı yarı-soy ağır metaldir (E° = -0.31 V). Sadece yükseltgen asitlerle çözünür.',
            textureType: 'bismuth_crystal', color: '#c084fc'
        },
        // 56. Cu
        {
            id: 'copper_metal', name: 'Bakır (Cu)', commonName: 'Bakır Tel / Talaş', systematicName: 'Bakır',
            acidBaseType: 'Yarı-Soy', formula: 'Cu', asciiFormula: 'Cu', state: MaterialState.SOLID,
            molar_mass: 63.55, density: 8.96, oxidation_potential: -0.34, target_ion: { ion: 'Cu^2+', charge: +2 },
            reactivity: 2.0, melting_point: 1085.0, boiling_point: 2562.0, enthalpy_factor: 64.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'semi_noble_metal'],
            searchAliases: ['Cu', 'bakır', 'yarı soy metal'],
            desc: 'Yarı-soy metaldir (E° = -0.34 V). HCl ile tepkime vermez; HNO₃ (→NO₂) ve H₂SO₄ (→SO₂) ile mavi Cu²⁺ çözeltisi verir.',
            textureType: 'copper_turnings', color: '#d97706', aliases: ['copper_solid', 'cu_solid']
        },
        // 57. Ag
        {
            id: 'silver_metal', name: 'Gümüş (Ag)', commonName: 'Gümüş Külçe', systematicName: 'Gümüş',
            acidBaseType: 'Yarı-Soy', formula: 'Ag', asciiFormula: 'Ag', state: MaterialState.SOLID,
            molar_mass: 107.87, density: 10.49, oxidation_potential: -0.80, target_ion: { ion: 'Ag+', charge: +1 },
            reactivity: 1.5, melting_point: 961.0, boiling_point: 2162.0, enthalpy_factor: 35.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'semi_noble_metal'],
            searchAliases: ['Ag', 'gümüş', 'yarı soy metal'],
            desc: 'Yarı-soy metaldir (E° = -0.80 V). Oksijensiz asitlerle tepkimeye girmez; HNO₃ ve H₂SO₄ ile Ag⁺ oluşturarak çözünür.',
            textureType: 'bead_silver', color: '#e2e8f0', aliases: ['silver_solid', 'ag_solid']
        },
        // 58. Hg (LIQUID)
        {
            id: 'mercury_metal', name: 'Cıva (Hg)', commonName: 'Cıva', systematicName: 'Cıva',
            acidBaseType: 'Yarı-Soy', formula: 'Hg', asciiFormula: 'Hg', state: MaterialState.LIQUID,
            molar_mass: 200.59, density: 13.53, oxidation_potential: -0.85, target_ion: { ion: 'Hg^2+', charge: +2 },
            reactivity: 1.2, melting_point: -38.8, boiling_point: 356.7, enthalpy_factor: 30.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'semi_noble_metal', 'immiscible_metal'],
            searchAliases: ['Hg', 'cıva', 'civa', 'sıvı metal', 'yarı soy'],
            desc: 'Oda sıcaklığında sıvı olan tek metaldir (d = 13.53 g/cm³, E° = -0.85 V). Yarı-soydur; yükseltgen asitlerle çözünür.',
            textureType: 'mercury_globule', color: 'rgba(148, 163, 184, 0.92)'
        },
        // 59. Pt
        {
            id: 'platinum_metal', name: 'Platin (Pt)', commonName: 'Platin Tel / Plaka', systematicName: 'Platin',
            acidBaseType: 'Tam-Soy', formula: 'Pt', asciiFormula: 'Pt', state: MaterialState.SOLID,
            molar_mass: 195.08, density: 21.45, oxidation_potential: -1.18, target_ion: { ion: 'Pt^2+', charge: +2 },
            reactivity: 0.3, melting_point: 1768.0, boiling_point: 3825.0, enthalpy_factor: 38.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'noble_metal'],
            searchAliases: ['Pt', 'platin', 'tam soy metal'],
            desc: 'Tam-soy metaldir (E° = -1.18 V). Tekil hiçbir asitle tepkime vermez; yalnızca Kral Suyu (3HCl + HNO₃) ile çözünür.',
            textureType: 'plate_silver', color: '#f1f5f9'
        },
        // 60. Au
        {
            id: 'gold_metal', name: 'Altın (Au)', commonName: 'Altın Külçe', systematicName: 'Altın',
            acidBaseType: 'Tam-Soy', formula: 'Au', asciiFormula: 'Au', state: MaterialState.SOLID,
            molar_mass: 196.97, density: 19.30, oxidation_potential: -1.50, target_ion: { ion: 'Au^3+', charge: +3 },
            reactivity: 0.1, melting_point: 1064.0, boiling_point: 2700.0, enthalpy_factor: 42.0, solubility_in_water: 0.0,
            tags: ['Metal', 'metal', 'noble_metal'],
            searchAliases: ['Au', 'altın', 'tam soy metal'],
            desc: 'Tam-soy metaldir (E° = -1.50 V). Tekil asitlerle tepkime vermez; yalnızca Kral Suyu sinerjisinde [AuCl₄]⁻ olarak çözünür.',
            textureType: 'gold_nugget', color: '#eab308', aliases: ['gold_solid', 'au_solid']
        }
    ];


    // ========================================================================
    // KATEGORİ 4: SU, TUZ VE OKSİTLER (40 Madde, #61 - #100)
    // ========================================================================
    const WATER_SALT_OXIDE_DEFS = [
        // 61. H2O
        {
            id: 'pure_water', name: 'Saf Su (H₂O)', commonName: 'Saf Su', systematicName: 'Dihidrojen Monoksit',
            acidBaseType: 'Nötr', formula: 'H₂O', asciiFormula: 'H2O', state: MaterialState.LIQUID,
            molar_mass: 18.015, density: 1.00, pH: 7.0, melting_point: 0.0, boiling_point: 100.0, solubility_in_water: 1.0,
            state_transitions: { solid_id: 'ice_solid', gas_id: 'water_vapor' },
            tags: ['Su, Tuz ve Oksitler', 'water', 'solvent'],
            searchAliases: ['H2O', 'su', 'saf su', 'dihidrojen monoksit'],
            desc: 'Standart polar çözücüdür (Kw = 10⁻¹⁴, pH = 7.00, c = 4.184 J/g·°C).',
            color: 'rgba(186, 230, 253, 0.45)', aliases: ['water', 'h2o', 'su']
        },
        // 62. D2O
        {
            id: 'heavy_water', name: 'Ağır Su (D₂O)', commonName: 'Ağır Su', systematicName: 'Döteryum Oksit',
            acidBaseType: 'Nötr', formula: 'D₂O', asciiFormula: 'D2O', state: MaterialState.LIQUID,
            molar_mass: 20.03, density: 1.11, pH: 7.4, melting_point: 3.8, boiling_point: 101.4, solubility_in_water: 1.0,
            tags: ['Su, Tuz ve Oksitler', 'water', 'solvent'],
            searchAliases: ['D2O', 'ağır su', 'döteryum oksit'],
            desc: 'Hidrojen yerine döteryum izotopu içeren sudur (d = 1.11 g/cm³, T_kaynama = 101.4°C, pH = 7.4).',
            color: 'rgba(186, 230, 253, 0.50)'
        },
        // 63. H2O2
        {
            id: 'hydrogen_peroxide', name: 'Hidrojen Peroksit / Oksijenli Su (H₂O₂)', commonName: 'Oksijenli Su', systematicName: 'Hidrojen Peroksit',
            acidBaseType: 'Yükseltgen', formula: 'H₂O₂', asciiFormula: 'H2O2', state: MaterialState.AQUEOUS,
            molar_mass: 34.01, density: 1.45, pH: 6.2, boiling_point: 150.2, oxidizer_strength: 0.85, solubility_in_water: 1.0,
            tags: ['Su, Tuz ve Oksitler', 'oxidizer'],
            searchAliases: ['H2O2', 'oksijenli su', 'hidrojen peroksit'],
            desc: 'Kuvvetli yükseltgen sıvıdır (E_oks = 0.85). Isındığında veya katalizör varlığında H₂O + ½O₂(g) olarak ayrışır.',
            color: 'rgba(224, 242, 254, 0.48)'
        },
        // 64. NaCl
        {
            id: 'sodium_chloride', name: 'Sodyum Klorür / Yemek Tuzu (NaCl)', commonName: 'Sofra Tuzu', systematicName: 'Sodyum Klorür',
            acidBaseType: 'Nötr Tuz', formula: 'NaCl', asciiFormula: 'NaCl', state: MaterialState.SOLID,
            molar_mass: 58.44, density: 2.16, solubility_in_water: 1.0, melting_point: 801.0, boiling_point: 1465.0,
            dissociation: { cations: [{ ion: 'Na+', count: 1 }], anions: [{ ion: 'Cl-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'chloride_source'],
            searchAliases: ['NaCl', 'sofra tuzu', 'yemek tuzu', 'sodyum klorür', 'tuz'],
            desc: 'Suda tam çözünen nötr iyonik tuzdur (Na⁺ + Cl⁻). Ag⁺ içeren çözeltilerle beyaz AgCl çökeltisi verir.',
            textureType: 'crystal_cube', color: '#f8fafc', aliases: ['nacl_solid']
        },
        // 65. KCl
        {
            id: 'potassium_chloride', name: 'Potasyum Klorür (KCl)', commonName: 'Potasyum Klorür', systematicName: 'Potasyum Klorür',
            acidBaseType: 'Nötr Tuz', formula: 'KCl', asciiFormula: 'KCl', state: MaterialState.SOLID,
            molar_mass: 74.55, density: 1.98, solubility_in_water: 1.0, melting_point: 770.0,
            dissociation: { cations: [{ ion: 'K+', count: 1 }], anions: [{ ion: 'Cl-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'chloride_source'],
            searchAliases: ['KCl', 'potasyum klorür'],
            desc: 'Suda tam çözünen nötr tuzdur (K⁺ + Cl⁻). Gümüş iyonlarıyla beyaz AgCl çökeltisi oluşturur.',
            textureType: 'crystal_cube', color: '#f8fafc'
        },
        // 66. CaCl2
        {
            id: 'calcium_chloride', name: 'Kalsiyum Klorür (CaCl₂)', commonName: 'Kalsiyum Klorür', systematicName: 'Kalsiyum Klorür',
            acidBaseType: 'Nötr Tuz', formula: 'CaCl₂', asciiFormula: 'CaCl2', state: MaterialState.SOLID,
            molar_mass: 110.98, density: 2.15, solubility_in_water: 1.0, melting_point: 772.0, enthalpy_factor: 81.3,
            dissociation: { cations: [{ ion: 'Ca^2+', count: 1 }], anions: [{ ion: 'Cl-', count: 2 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'chloride_source'],
            searchAliases: ['CaCl2', 'kalsiyum klorür', 'nem çekici tuz'],
            desc: 'Suda ekzotermik olarak (ısı vererek) çözünen higroskopik tuzdur (Ca²⁺ + 2Cl⁻).',
            textureType: 'granule_white', color: '#f8fafc'
        },
        // 67. MgCl2
        {
            id: 'magnesium_chloride', name: 'Magnezyum Klorür (MgCl₂)', commonName: 'Magnezyum Klorür', systematicName: 'Magnezyum Klorür',
            acidBaseType: 'Nötr Tuz', formula: 'MgCl₂', asciiFormula: 'MgCl2', state: MaterialState.SOLID,
            molar_mass: 95.21, density: 2.32, solubility_in_water: 1.0, melting_point: 714.0,
            dissociation: { cations: [{ ion: 'Mg^2+', count: 1 }], anions: [{ ion: 'Cl-', count: 2 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'chloride_source'],
            searchAliases: ['MgCl2', 'magnezyum klorür', 'nigari'],
            desc: 'Suda tam çözünen beyaz kristal pul yapılı tuzdur (Mg²⁺ + 2Cl⁻).',
            textureType: 'crystal_white', color: '#f8fafc'
        },
        // 68. FeCl3
        {
            id: 'iron_iii_chloride', name: 'Demir(III) Klorür (FeCl₃)', commonName: 'Demir(III) Klorür', systematicName: 'Demir(III) Klorür',
            acidBaseType: 'Asidik Tuz', formula: 'FeCl₃', asciiFormula: 'FeCl3', state: MaterialState.SOLID,
            molar_mass: 162.20, density: 2.90, solubility_in_water: 1.0, melting_point: 306.0,
            dissociation: { cations: [{ ion: 'Fe^3+', count: 1 }], anions: [{ ion: 'Cl-', count: 3 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt', 'chloride_source'],
            searchAliases: ['FeCl3', 'demir 3 klorür', 'ferrik klorür'],
            desc: 'Suda çözündüğünde sarı-kahverengi Fe³⁺ çözeltisi veren asidik karakterli tuzdur. Bazlarla kızıl-kahve Fe(OH)₃ çöktürür.',
            textureType: 'crystal_amber', color: '#d97706'
        },
        // 69. AlCl3
        {
            id: 'aluminum_chloride', name: 'Alüminyum Klorür (AlCl₃)', commonName: 'Alüminyum Klorür', systematicName: 'Alüminyum Triklorür',
            acidBaseType: 'Asidik Tuz', formula: 'AlCl₃', asciiFormula: 'AlCl3', state: MaterialState.SOLID,
            molar_mass: 133.34, density: 2.48, solubility_in_water: 1.0, melting_point: 192.4, enthalpy_factor: 45.0,
            dissociation: { cations: [{ ion: 'Al^3+', count: 1 }], anions: [{ ion: 'Cl-', count: 3 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt', 'chloride_source'],
            searchAliases: ['AlCl3', 'alüminyum klorür'],
            desc: 'Suda çözünerek Al³⁺ ve 3Cl⁻ iyonları veren asidik karakterli tuzdur.',
            textureType: 'powder', color: '#fef9c3'
        },
        // 70. AgCl
        {
            id: 'silver_chloride', name: 'Gümüş Klorür (AgCl)', commonName: 'Gümüş Klorür Çökeltisi', systematicName: 'Gümüş(I) Klorür',
            acidBaseType: 'Çökelti Tuz', formula: 'AgCl', asciiFormula: 'AgCl', state: MaterialState.SOLID,
            molar_mass: 143.32, density: 5.56, solubility_in_water: 0.0, melting_point: 455.0,
            dissociation: { cations: [{ ion: 'Ag+', count: 1 }], anions: [{ ion: 'Cl-', count: 1 }], degree: 0.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'insoluble'],
            searchAliases: ['AgCl', 'gümüş klorür', 'beyaz çökelti'],
            desc: 'Ag⁺ ve Cl⁻ iyonlarının karşılaşmasıyla oluşan suda çözünmeyen (Ksp = 1.8×10⁻¹⁰) beyaz çökeltidir.',
            textureType: 'precipitate_white', color: '#f8fafc', aliases: ['agcl_solid']
        },
        // 71. NH4Cl
        {
            id: 'ammonium_chloride', name: 'Amonyum Klorür / Nişadır (NH₄Cl)', commonName: 'Nişadır', systematicName: 'Amonyum Klorür',
            acidBaseType: 'Asidik Tuz', formula: 'NH₄Cl', asciiFormula: 'NH4Cl', state: MaterialState.SOLID,
            molar_mass: 53.49, density: 1.53, solubility_in_water: 1.0, melting_point: 338.0, enthalpy_factor: -14.8,
            dissociation: { cations: [{ ion: 'NH4+', count: 1 }], anions: [{ ion: 'Cl-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt', 'chloride_source'],
            searchAliases: ['NH4Cl', 'nişadır', 'amonyum klorür'],
            desc: 'Kuvvetli asit (HCl) ve zayıf bazın (NH₃) oluşturduğu endotermik çözünen asidik tuzdur (Nişadır).',
            textureType: 'powder', color: '#f8fafc'
        },
        // 72. Na2CO3
        {
            id: 'sodium_carbonate', name: 'Sodyum Karbonat / Çamaşır Sodası (Na₂CO₃)', commonName: 'Çamaşır Sodası', systematicName: 'Sodyum Karbonat',
            acidBaseType: 'Bazik Tuz', formula: 'Na₂CO₃', asciiFormula: 'Na2CO3', state: MaterialState.SOLID,
            molar_mass: 105.99, density: 2.54, solubility_in_water: 1.0, melting_point: 851.0,
            dissociation: { cations: [{ ion: 'Na+', count: 2 }], anions: [{ ion: 'CO3^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'carbonate', 'basic_salt'],
            searchAliases: ['Na2CO3', 'çamaşır sodası', 'sodyum karbonat', 'soda külü'],
            desc: 'Suda tam çözünen bazik tuzdur (2Na⁺ + CO₃²⁻). Asitlerle CO₂ gazı, Ca²⁺ ile CaCO₃ çökeltisi verir.',
            textureType: 'powder', color: '#f8fafc', aliases: ['na2co3_solid']
        },
        // 73. NaHCO3
        {
            id: 'sodium_bicarbonate', name: 'Sodyum Bikarbonat / Yemek Sodası (NaHCO₃)', commonName: 'Yemek Sodası', systematicName: 'Sodyum Hidrojen Karbonat',
            acidBaseType: 'Bazik Tuz', formula: 'NaHCO₃', asciiFormula: 'NaHCO3', state: MaterialState.SOLID,
            molar_mass: 84.01, density: 2.20, solubility_in_water: 0.8, melting_point: 270.0,
            dissociation: { cations: [{ ion: 'Na+', count: 1 }], anions: [{ ion: 'HCO3-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'carbonate', 'weak_base_salt'],
            searchAliases: ['NaHCO3', 'yemek sodası', 'kabartma tozu', 'sodyum bikarbonat'],
            desc: 'Suda çözünen hafif bazik tuzdur (Na⁺ + HCO₃⁻). Asitlerle hızla CO₂ gazı ve H₂O oluşturur.',
            textureType: 'powder', color: '#f8fafc', aliases: ['nahco3_solid']
        },
        // 74. CaCO3
        {
            id: 'calcium_carbonate', name: 'Kalsiyum Karbonat / Kireç Taşı (CaCO₃)', commonName: 'Kireç Taşı', systematicName: 'Kalsiyum Karbonat',
            acidBaseType: 'Bazik Tuz', formula: 'CaCO₃', asciiFormula: 'CaCO3', state: MaterialState.SOLID,
            molar_mass: 100.09, density: 2.71, solubility_in_water: 0.0, melting_point: 825.0,
            dissociation: { cations: [{ ion: 'Ca^2+', count: 1 }], anions: [{ ion: 'CO3^2-', count: 1 }], degree: 0.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'carbonate', 'insoluble'],
            searchAliases: ['CaCO3', 'kireç taşı', 'mermer', 'tebeşir', 'kalsiyum karbonat'],
            desc: 'Suda çözünmeyen beyaz mermer/kireç taşı katısıdır. Asitlerle (H⁺) tepkimeye girerek Ca²⁺, H₂O ve CO₂(g) üretir.',
            textureType: 'marble_chunk', color: '#f1f5f9', aliases: ['caco3_solid']
        },
        // 75. MgCO3
        {
            id: 'magnesium_carbonate', name: 'Magnezyum Karbonat (MgCO₃)', commonName: 'Magnezyum Karbonat', systematicName: 'Magnezyum Karbonat',
            acidBaseType: 'Bazik Tuz', formula: 'MgCO₃', asciiFormula: 'MgCO3', state: MaterialState.SOLID,
            molar_mass: 84.31, density: 2.96, solubility_in_water: 0.0, melting_point: 350.0,
            dissociation: { cations: [{ ion: 'Mg^2+', count: 1 }], anions: [{ ion: 'CO3^2-', count: 1 }], degree: 0.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'carbonate', 'insoluble'],
            searchAliases: ['MgCO3', 'magnezyum karbonat', 'manyezit'],
            desc: 'Suda çözünmeyen tebeşirimsi beyaz karbonat katısıdır; asitlerle CO₂ gazı çıkararak çözünür.',
            textureType: 'marble_chunk', color: '#f8fafc'
        },
        // 76. KNO3
        {
            id: 'potassium_nitrate', name: 'Potasyum Nitrat / Güherçile (KNO₃)', commonName: 'Güherçile', systematicName: 'Potasyum Nitrat',
            acidBaseType: 'Nötr Tuz', formula: 'KNO₃', asciiFormula: 'KNO3', state: MaterialState.SOLID,
            molar_mass: 101.10, density: 2.11, solubility_in_water: 1.0, melting_point: 334.0, oxidizer_strength: 0.50, enthalpy_factor: -34.9,
            dissociation: { cations: [{ ion: 'K+', count: 1 }], anions: [{ ion: 'NO3-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'oxidizer'],
            searchAliases: ['KNO3', 'güherçile', 'potasyum nitrat', 'hint güherçilesi'],
            desc: 'Suda endotermik olarak çözünen nötr nitrat tuzudur (K⁺ + NO₃⁻). Yükseltgen özelliğe sahiptir.',
            textureType: 'needle_crystal', color: '#f8fafc'
        },
        // 77. NaNO3
        {
            id: 'sodium_nitrate', name: 'Sodyum Nitrat / Şili Güherçilesi (NaNO₃)', commonName: 'Şili Güherçilesi', systematicName: 'Sodyum Nitrat',
            acidBaseType: 'Nötr Tuz', formula: 'NaNO₃', asciiFormula: 'NaNO3', state: MaterialState.SOLID,
            molar_mass: 84.99, density: 2.26, solubility_in_water: 1.0, melting_point: 308.0, oxidizer_strength: 0.45,
            dissociation: { cations: [{ ion: 'Na+', count: 1 }], anions: [{ ion: 'NO3-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'oxidizer'],
            searchAliases: ['NaNO3', 'şili güherçilesi', 'sodyum nitrat'],
            desc: 'Suda tam çözünen nötr nitrat tuzudur (Na⁺ + NO₃⁻).',
            textureType: 'crystal_white', color: '#f8fafc'
        },
        // 78. AgNO3
        {
            id: 'silver_nitrate', name: 'Gümüş Nitrat / Cehennem Taşı (AgNO₃)', commonName: 'Cehennem Taşı', systematicName: 'Gümüş(I) Nitrat',
            acidBaseType: 'Asidik Tuz', formula: 'AgNO₃', asciiFormula: 'AgNO3', state: MaterialState.SOLID,
            molar_mass: 169.87, density: 4.35, solubility_in_water: 1.0, melting_point: 212.0,
            dissociation: { cations: [{ ion: 'Ag+', count: 1 }], anions: [{ ion: 'NO3-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt'],
            searchAliases: ['AgNO3', 'gümüş nitrat', 'cehennem taşı'],
            desc: 'Suda tam çözünen gümüş tuzudur (Ag⁺ + NO₃⁻). Cl⁻ ile beyaz AgCl, Br⁻ ile krem AgBr, I⁻ ile sarı AgI çöktürür.',
            textureType: 'crystal_white', color: '#f8fafc', aliases: ['agno3_solid', 'silver_nitrate_aq']
        },
        // 79. Pb(NO3)2
        {
            id: 'lead_ii_nitrate', name: 'Kurşun(II) Nitrat (Pb(NO₃)₂)', commonName: 'Kurşun(II) Nitrat', systematicName: 'Kurşun(II) Nitrat',
            acidBaseType: 'Asidik Tuz', formula: 'Pb(NO₃)₂', asciiFormula: 'Pb(NO3)2', state: MaterialState.SOLID,
            molar_mass: 331.20, density: 4.53, solubility_in_water: 1.0, melting_point: 470.0,
            dissociation: { cations: [{ ion: 'Pb^2+', count: 1 }], anions: [{ ion: 'NO3-', count: 2 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt'],
            searchAliases: ['Pb(NO3)2', 'kurşun nitrat', 'kurşun 2 nitrat'],
            desc: 'Suda tam çözünen kurşun tuzudur (Pb²⁺ + 2NO₃⁻). I⁻ iyonlarıyla birleştiğinde parlak sarı PbI₂ (Altın Yağmuru) çöktürür.',
            textureType: 'crystal_white', color: '#f8fafc'
        },
        // 80. NH4NO3
        {
            id: 'ammonium_nitrate', name: 'Amonyum Nitrat (NH₄NO₃)', commonName: 'Amonyum Nitrat', systematicName: 'Amonyum Nitrat',
            acidBaseType: 'Asidik Tuz', formula: 'NH₄NO₃', asciiFormula: 'NH4NO3', state: MaterialState.SOLID,
            molar_mass: 80.04, density: 1.72, solubility_in_water: 1.0, melting_point: 169.6, enthalpy_factor: -25.7,
            dissociation: { cations: [{ ion: 'NH4+', count: 1 }], anions: [{ ion: 'NO3-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt', 'oxidizer'],
            searchAliases: ['NH4NO3', 'amonyum nitrat', 'gübre tuzu'],
            desc: 'Suda endotermik (çözeltiyi soğutarak) çözünen asidik karakterli nitrat tuzudur (NH₄⁺ + NO₃⁻).',
            textureType: 'granule_white', color: '#f8fafc'
        },
        // 81. CuSO4
        {
            id: 'copper_ii_sulfate', name: 'Bakır(II) Sülfat / Göztaşı (CuSO₄)', commonName: 'Göztaşı', systematicName: 'Bakır(II) Sülfat',
            acidBaseType: 'Asidik Tuz', formula: 'CuSO₄', asciiFormula: 'CuSO4', state: MaterialState.SOLID,
            molar_mass: 159.61, density: 3.60, solubility_in_water: 1.0, melting_point: 560.0,
            dissociation: { cations: [{ ion: 'Cu^2+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt'],
            searchAliases: ['CuSO4', 'göztaşı', 'göz taşı', 'bakır sülfat', 'bakır 2 sülfat', 'mavi vitriyol'],
            desc: 'Suda çözündüğünde parlak mavi Cu²⁺ çözeltisi oluşturan kristal tuzdur. Bazlarla (OH⁻) mavi Cu(OH)₂ çöktürür.',
            textureType: 'crystal_blue', color: '#0284c7'
        },
        // 82. FeSO4
        {
            id: 'iron_ii_sulfate', name: 'Demir(II) Sülfat / Kıbrıs Taşı (FeSO₄)', commonName: 'Kıbrıs Taşı', systematicName: 'Demir(II) Sülfat',
            acidBaseType: 'Asidik Tuz', formula: 'FeSO₄', asciiFormula: 'FeSO4', state: MaterialState.SOLID,
            molar_mass: 151.91, density: 2.84, solubility_in_water: 1.0, melting_point: 670.0,
            dissociation: { cations: [{ ion: 'Fe^2+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt'],
            searchAliases: ['FeSO4', 'kıbrıs taşı', 'demir sülfat', 'demir 2 sülfat', 'yeşil vitriyol'],
            desc: 'Suda açık yeşil Fe²⁺ çözeltisi veren kristal tuzdur (Kıbrıs Taşı). Bazlarla kirli yeşil Fe(OH)₂ çöktürür.',
            textureType: 'crystal_green', color: '#10b981'
        },
        // 83. ZnSO4
        {
            id: 'zinc_sulfate', name: 'Çinko Sülfat / Ak Vitriyol (ZnSO₄)', commonName: 'Ak Vitriyol', systematicName: 'Çinko Sülfat',
            acidBaseType: 'Asidik Tuz', formula: 'ZnSO₄', asciiFormula: 'ZnSO4', state: MaterialState.SOLID,
            molar_mass: 161.47, density: 3.54, solubility_in_water: 1.0, melting_point: 680.0,
            dissociation: { cations: [{ ion: 'Zn^2+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'acidic_salt'],
            searchAliases: ['ZnSO4', 'ak vitriyol', 'çinko sülfat'],
            desc: 'Suda tam çözünen beyaz kristal tuzdur (Zn²⁺ + SO₄²⁻).',
            textureType: 'crystal_white', color: '#f8fafc'
        },
        // 84. KAl(SO4)2
        {
            id: 'potassium_alum', name: 'Potasyum Alüminyum Sülfat / Şap (KAl(SO₄)₂)', commonName: 'Şap', systematicName: 'Potasyum Alüminyum Sülfat',
            acidBaseType: 'Çift Tuz', formula: 'KAl(SO₄)₂', asciiFormula: 'KAl(SO4)2', state: MaterialState.SOLID,
            molar_mass: 258.21, density: 1.75, solubility_in_water: 1.0, melting_point: 92.5,
            dissociation: { cations: [{ ion: 'K+', count: 1 }, { ion: 'Al^3+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 2 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'double_salt'],
            searchAliases: ['KAl(SO4)2', 'şap', 'potasyum alüminyum sülfat', 'çift tuz'],
            desc: 'Suda çözündüğünde K⁺, Al³⁺ ve 2SO₄²⁻ iyonlarına ayrışan geleneksel çift tuzdur (Şap).',
            textureType: 'crystal_cube', color: '#f1f5f9'
        },
        // 85. CaSO4
        {
            id: 'calcium_sulfate', name: 'Kalsiyum Sülfat / Alçı Taşı (CaSO₄)', commonName: 'Alçı Taşı', systematicName: 'Kalsiyum Sülfat',
            acidBaseType: 'Nötr Tuz', formula: 'CaSO₄', asciiFormula: 'CaSO4', state: MaterialState.SOLID,
            molar_mass: 136.14, density: 2.32, solubility_in_water: 0.1, melting_point: 1460.0,
            dissociation: { cations: [{ ion: 'Ca^2+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 0.1 },
            tags: ['Su, Tuz ve Oksitler', 'salt'],
            searchAliases: ['CaSO4', 'alçı taşı', 'alçı', 'kalsiyum sülfat'],
            desc: 'Suda çok az çözünen beyaz alçı taşı tozudur (Ca²⁺ + SO₄²⁻).',
            textureType: 'powder', color: '#f8fafc'
        },
        // 86. BaSO4
        {
            id: 'barium_sulfate', name: 'Baryum Sülfat (BaSO₄)', commonName: 'Baryum Sülfat Çökeltisi', systematicName: 'Baryum Sülfat',
            acidBaseType: 'Çökelti Tuz', formula: 'BaSO₄', asciiFormula: 'BaSO4', state: MaterialState.SOLID,
            molar_mass: 233.38, density: 4.50, solubility_in_water: 0.0, melting_point: 1580.0,
            dissociation: { cations: [{ ion: 'Ba^2+', count: 1 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 0.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'insoluble'],
            searchAliases: ['BaSO4', 'baryum sülfat', 'beyaz çökelti'],
            desc: 'Ba²⁺ ve SO₄²⁻ iyonlarının karşılaşmasıyla oluşan suda ve asitlerde çözünmeyen ağır beyaz çökeltidir.',
            textureType: 'precipitate_white', color: '#f8fafc'
        },
        // 87. Na2SO4
        {
            id: 'sodium_sulfate', name: 'Sodyum Sülfat (Na₂SO₄)', commonName: 'Glauber Tuzu', systematicName: 'Sodyum Sülfat',
            acidBaseType: 'Nötr Tuz', formula: 'Na₂SO₄', asciiFormula: 'Na2SO4', state: MaterialState.SOLID,
            molar_mass: 142.04, density: 2.66, solubility_in_water: 1.0, melting_point: 884.0,
            dissociation: { cations: [{ ion: 'Na+', count: 2 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt'],
            searchAliases: ['Na2SO4', 'sodyum sülfat', 'glauber tuzu'],
            desc: 'Suda tam çözünen nötr sülfat tuzudur (2Na⁺ + SO₄²⁻). Ba²⁺ içeren çözeltilerle BaSO₄ çöktürür.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 88. K2SO4
        {
            id: 'potassium_sulfate', name: 'Potasyum Sülfat (K₂SO₄)', commonName: 'Potasyum Sülfat', systematicName: 'Potasyum Sülfat',
            acidBaseType: 'Nötr Tuz', formula: 'K₂SO₄', asciiFormula: 'K2SO4', state: MaterialState.SOLID,
            molar_mass: 174.26, density: 2.66, solubility_in_water: 1.0, melting_point: 1069.0,
            dissociation: { cations: [{ ion: 'K+', count: 2 }], anions: [{ ion: 'SO4^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt'],
            searchAliases: ['K2SO4', 'potasyum sülfat'],
            desc: 'Suda tam çözünen nötr kristal tuzdur (2K⁺ + SO₄²⁻).',
            textureType: 'crystal_white', color: '#f8fafc'
        },
        // 89. KMnO4
        {
            id: 'potassium_permanganate', name: 'Potasyum Permanganat (KMnO₄)', commonName: 'Permanganat', systematicName: 'Potasyum Permanganat',
            acidBaseType: 'Yükseltgen Tuz', formula: 'KMnO₄', asciiFormula: 'KMnO4', state: MaterialState.SOLID,
            molar_mass: 158.03, density: 2.70, solubility_in_water: 1.0, melting_point: 240.0, oxidizer_strength: 0.95,
            dissociation: { cations: [{ ion: 'K+', count: 1 }], anions: [{ ion: 'MnO4-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'strong_oxidizer'],
            searchAliases: ['KMnO4', 'potasyum permanganat', 'permanganat', 'mor kristal'],
            desc: 'Koyu mor kristal yapılı çok güçlü yükseltgen tuzdur (E_oks = 0.95). Suda çözündüğünde çözeltiyi karakteristik menekşe-mor renge boyar.',
            textureType: 'crystal_purple', color: '#7e22ce'
        },
        // 90. K2Cr2O7
        {
            id: 'potassium_dichromate', name: 'Potasyum Dikromat (K₂Cr₂O₇)', commonName: 'Potasyum Dikromat', systematicName: 'Potasyum Dikromat',
            acidBaseType: 'Yükseltgen Tuz', formula: 'K₂Cr₂O₇', asciiFormula: 'K2Cr2O7', state: MaterialState.SOLID,
            molar_mass: 294.18, density: 2.68, solubility_in_water: 1.0, melting_point: 398.0, oxidizer_strength: 0.90,
            dissociation: { cations: [{ ion: 'K+', count: 2 }], anions: [{ ion: 'Cr2O7^2-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'strong_oxidizer'],
            searchAliases: ['K2Cr2O7', 'potasyum dikromat', 'dikromat', 'turuncu kristal'],
            desc: 'Parlak turuncu kristal yapılı kuvvetli yükseltgen tuzdur (E_oks = 0.90). Suda çözündüğünde çözeltiyi turuncuya boyar.',
            textureType: 'crystal_orange', color: '#ea580c'
        },
        // 91. KI
        {
            id: 'potassium_iodide', name: 'Potasyum İyodür (KI)', commonName: 'Potasyum İyodür', systematicName: 'Potasyum İyodür',
            acidBaseType: 'Nötr Tuz', formula: 'KI', asciiFormula: 'KI', state: MaterialState.SOLID,
            molar_mass: 166.00, density: 3.12, solubility_in_water: 1.0, melting_point: 681.0,
            dissociation: { cations: [{ ion: 'K+', count: 1 }], anions: [{ ion: 'I-', count: 1 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'neutral_salt', 'iodide_source'],
            searchAliases: ['KI', 'potasyum iyodür', 'iyot tuzu'],
            desc: 'Suda tam çözünen nötr iyodür tuzudur (K⁺ + I⁻). Pb²⁺ ile altın sarısı PbI₂, Ag⁺ ile sarı AgI çöktürür.',
            textureType: 'crystal_cube', color: '#f8fafc'
        },
        // 92. PbI2
        {
            id: 'lead_ii_iodide', name: 'Kurşun(II) İyodür (PbI₂)', commonName: 'Altın Yağmuru Çökeltisi', systematicName: 'Kurşun(II) İyodür',
            acidBaseType: 'Çökelti Tuz', formula: 'PbI₂', asciiFormula: 'PbI2', state: MaterialState.SOLID,
            molar_mass: 461.01, density: 6.16, solubility_in_water: 0.0, melting_point: 402.0,
            dissociation: { cations: [{ ion: 'Pb^2+', count: 1 }], anions: [{ ion: 'I-', count: 2 }], degree: 0.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'insoluble'],
            searchAliases: ['PbI2', 'kurşun 2 iyodür', 'altın yağmuru', 'sarı çökelti'],
            desc: 'Pb²⁺ ve 2I⁻ iyonlarının karşılaşmasıyla oluşan parlak altın sarısı kristal çökeltidir (Altın Yağmuru).',
            textureType: 'precipitate_gold_rain', color: '#facc15'
        },
        // 93. NaClO
        {
            id: 'sodium_hypochlorite', name: 'Sodyum Hipoklorit / Çamaşır Suyu (NaClO)', commonName: 'Çamaşır Suyu', systematicName: 'Sodyum Hipoklorit',
            acidBaseType: 'Bazik Tuz', formula: 'NaClO', asciiFormula: 'NaClO', state: MaterialState.AQUEOUS,
            molar_mass: 74.44, density: 1.11, pH: 12.0, boiling_point: 101.0, oxidizer_strength: 0.65,
            dissociation: { cations: [{ ion: 'Na+', count: 1 }], anions: [{ ion: 'ClO-', count: 1 }, { ion: 'OH-', count: 0.02 }], degree: 1.0 },
            tags: ['Su, Tuz ve Oksitler', 'salt', 'basic_salt', 'oxidizer'],
            searchAliases: ['NaClO', 'çamaşır suyu', 'sodyum hipoklorit'],
            desc: 'Bazik (pH ≈ 12.0) ve ağartıcı özellik gösteren yükseltgen sulu çözeltidir.',
            color: 'rgba(254, 249, 195, 0.50)'
        },
        // 94. CaO
        {
            id: 'calcium_oxide', name: 'Kalsiyum Oksit / Sönmemiş Kireç (CaO)', commonName: 'Sönmemiş Kireç', systematicName: 'Kalsiyum Oksit',
            acidBaseType: 'Bazik Oksit', formula: 'CaO', asciiFormula: 'CaO', state: MaterialState.SOLID,
            molar_mass: 56.08, density: 3.34, solubility_in_water: 0.0, melting_point: 2572.0, enthalpy_factor: 63.7,
            hydration_reaction: { target_cation: 'Ca^2+', oh_count: 2 },
            tags: ['Su, Tuz ve Oksitler', 'basic_oxide'],
            searchAliases: ['CaO', 'sönmemiş kireç', 'kalsiyum oksit', 'bazik oksit'],
            desc: 'Bazik oksittir. Suyla ekzotermik tepkimeye girerek Ca²⁺ ve 2OH⁻ (Sönmüş Kireç, ΔH = -63.7 kJ/mol) oluşturur.',
            textureType: 'oxide_lump', color: '#f8fafc', aliases: ['cao_solid']
        },
        // 95. MgO
        {
            id: 'magnesium_oxide', name: 'Magnezyum Oksit (MgO)', commonName: 'Magnezya', systematicName: 'Magnezyum Oksit',
            acidBaseType: 'Bazik Oksit', formula: 'MgO', asciiFormula: 'MgO', state: MaterialState.SOLID,
            molar_mass: 40.30, density: 3.58, solubility_in_water: 0.0, melting_point: 2852.0, enthalpy_factor: 37.0,
            hydration_reaction: { target_cation: 'Mg^2+', oh_count: 2 },
            tags: ['Su, Tuz ve Oksitler', 'basic_oxide'],
            searchAliases: ['MgO', 'magnezyum oksit', 'magnezya'],
            desc: 'Beyaz toz yapılı bazik oksittir. Asitlerle hızla Mg²⁺ tuzu ve su oluşturur; suyla kısmen hidratlaşır.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 96. Na2O
        {
            id: 'sodium_oxide', name: 'Sodyum Oksit (Na₂O)', commonName: 'Sodyum Oksit', systematicName: 'Disodyum Monoksit',
            acidBaseType: 'Bazik Oksit', formula: 'Na₂O', asciiFormula: 'Na2O', state: MaterialState.SOLID,
            molar_mass: 61.98, density: 2.27, solubility_in_water: 0.0, melting_point: 1132.0, enthalpy_factor: 238.0,
            hydration_reaction: { target_cation: 'Na+', cation_count: 2, oh_count: 2 },
            tags: ['Su, Tuz ve Oksitler', 'basic_oxide'],
            searchAliases: ['Na2O', 'sodyum oksit', 'kuvvetli bazik oksit'],
            desc: 'Çok kuvvetli bazik oksittir. Suyla şiddetli ekzotermik tepkimeye girerek 2Na⁺ + 2OH⁻ (Sud Kostik) üretir.',
            textureType: 'granule_white', color: '#f8fafc'
        },
        // 97. Fe2O3
        {
            id: 'iron_iii_oxide', name: 'Demir(III) Oksit / Pas (Fe₂O₃)', commonName: 'Demir Pası', systematicName: 'Demir(III) Oksit',
            acidBaseType: 'Bazik Oksit', formula: 'Fe₂O₃', asciiFormula: 'Fe2O3', state: MaterialState.SOLID,
            molar_mass: 159.69, density: 5.24, solubility_in_water: 0.0, melting_point: 1565.0,
            acid_reaction: { target_cation: 'Fe^3+', cation_count: 2, h_needed: 6, h2o_produced: 3 },
            tags: ['Su, Tuz ve Oksitler', 'basic_oxide', 'insoluble'],
            searchAliases: ['Fe2O3', 'demir 3 oksit', 'pas', 'hematit'],
            desc: 'Suda çözünmeyen kızıl-kahverengi bazik oksittir (Pas). Asitlerle tepkimeye girerek sarı-kahve Fe³⁺ iyonu ve su oluşturur.',
            textureType: 'precipitate_rust', color: '#9a3412'
        },
        // 98. Al2O3
        {
            id: 'aluminum_oxide', name: 'Alüminyum Oksit (Al₂O₃)', commonName: 'Alümina / Korindon', systematicName: 'Alüminyum Oksit',
            acidBaseType: 'Amfoter Oksit', formula: 'Al₂O₃', asciiFormula: 'Al2O3', state: MaterialState.SOLID,
            molar_mass: 101.96, density: 3.95, solubility_in_water: 0.0, melting_point: 2072.0,
            tags: ['Su, Tuz ve Oksitler', 'amphoteric_oxide', 'insoluble'],
            searchAliases: ['Al2O3', 'alüminyum oksit', 'alümina', 'amfoter oksit'],
            desc: 'Suda çözünmeyen amfoter oksittir. Hem asitlerle (pH < 5.0 → Al³⁺ + H₂O) hem de kuvvetli bazlarla (pH ≥ 12.5 → AlO₂⁻ + H₂O) çözünür.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 99. ZnO
        {
            id: 'zinc_oxide', name: 'Çinko Oksit (ZnO)', commonName: 'Çinko Çiçeği', systematicName: 'Çinko Oksit',
            acidBaseType: 'Amfoter Oksit', formula: 'ZnO', asciiFormula: 'ZnO', state: MaterialState.SOLID,
            molar_mass: 81.38, density: 5.61, solubility_in_water: 0.0, melting_point: 1975.0,
            tags: ['Su, Tuz ve Oksitler', 'amphoteric_oxide', 'insoluble'],
            searchAliases: ['ZnO', 'çinko oksit', 'amfoter oksit'],
            desc: 'Suda çözünmeyen amfoter oksittir. Asitlerle Zn²⁺ + H₂O, kuvvetli bazlarla ZnO₂²⁻ + H₂O oluşturarak çözünür.',
            textureType: 'powder', color: '#f8fafc'
        },
        // 100. SiO2
        {
            id: 'silicon_dioxide', name: 'Silisyum Dioksit / Kum - Kuvars (SiO₂)', commonName: 'Kuvars Kumu', systematicName: 'Silisyum Dioksit',
            acidBaseType: 'Asidik Oksit', formula: 'SiO₂', asciiFormula: 'SiO2', state: MaterialState.SOLID,
            molar_mass: 60.08, density: 2.65, solubility_in_water: 0.0, melting_point: 1713.0,
            tags: ['Su, Tuz ve Oksitler', 'acidic_oxide', 'silicate', 'insoluble'],
            searchAliases: ['SiO2', 'silisyum dioksit', 'kum', 'kuvars', 'cam'],
            desc: 'Kral suyu dahil hiçbir asit veya bazla tepkime vermez; yalnızca Cam Asidi (HF / F⁻) varlığında SiF₆²⁻ oluşturarak çözünür.',
            textureType: 'sand_grains', color: '#fde68a'
        }
    ];

    // ========================================================================
    // KATEGORİ 5: ALKOLLER (10 Madde, #101 - #110)
    // ========================================================================
    const ALCOHOL_DEFS = [
        // 101. CH3OH
        {
            id: 'methanol_liquid', name: 'Metil Alkol / Metanol (CH₃OH)', commonName: 'Odun İspirtosu', systematicName: 'Metanol',
            acidBaseType: 'Nötr Alkol', formula: 'CH₃OH', asciiFormula: 'CH3OH', state: MaterialState.LIQUID,
            molar_mass: 32.04, density: 0.79, pH: 7.0, melting_point: -97.6, boiling_point: 64.7,
            flammability: 0.95, ignition_temp: 464.0, enthalpy_factor: 726.0, solubility_in_water: 1.0, alkoxide_ion: 'CH3O-',
            tags: ['Alkoller', 'organic', 'alcohol', 'volatile', 'toxic'],
            searchAliases: ['CH3OH', 'metil alkol', 'metanol', 'odun ispirtosu'],
            desc: 'Çok uçucu ve zehirli en basit alkoldür (T_kaynama = 64.7°C). Suda nötrdür; alkali metallerle (Na, K, Li) CH₃O⁻ ve H₂ gazı çıkarır.',
            color: 'rgba(224, 231, 255, 0.42)'
        },
        // 102. C2H5OH
        {
            id: 'ethanol_liquid', name: 'Etil Alkol / Etanol (C₂H₅OH)', commonName: 'Etil Alkol', systematicName: 'Etanol',
            acidBaseType: 'Nötr Alkol', formula: 'C₂H₅OH', asciiFormula: 'C2H5OH', state: MaterialState.LIQUID,
            molar_mass: 46.07, density: 0.78, pH: 7.0, melting_point: -114.0, boiling_point: 78.4,
            flammability: 0.90, ignition_temp: 365.0, enthalpy_factor: 1367.0, solubility_in_water: 1.0, alkoxide_ion: 'C2H5O-',
            state_transitions: { gas_id: 'ethanol_vapor' },
            tags: ['Alkoller', 'organic', 'alcohol', 'volatile'],
            searchAliases: ['C2H5OH', 'etil alkol', 'etanol', 'alkol', 'ispirto'],
            desc: 'Uçucu ve yanıcı organik sıvıdır (T_kaynama = 78.4°C). Alkali metallerle etoksit (C₂H₅O⁻) ve ½H₂(g) oluşturur.',
            color: 'rgba(224, 231, 255, 0.42)', aliases: ['ethanol']
        },
        // 103. C3H7OH
        {
            id: 'propanol_liquid', name: 'Propil Alkol / 1-Propanol (C₃H₇OH)', commonName: 'Propil Alkol', systematicName: '1-Propanol',
            acidBaseType: 'Nötr Alkol', formula: 'C₃H₇OH', asciiFormula: 'C3H7OH', state: MaterialState.LIQUID,
            molar_mass: 60.10, density: 0.80, pH: 7.0, melting_point: -126.0, boiling_point: 97.0,
            flammability: 0.85, ignition_temp: 371.0, enthalpy_factor: 2021.0, solubility_in_water: 1.0, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol'],
            searchAliases: ['C3H7OH', 'propil alkol', '1-propanol', 'propanol'],
            desc: 'Primer alkoldür (T_kaynama = 97.0°C). Suda nötrdür, alkali metallerle H₂ gazı çıkarır ve yanıcıdır.',
            color: 'rgba(224, 231, 255, 0.43)'
        },
        // 104. C3H8O (Isopropanol)
        {
            id: 'isopropanol_liquid', name: 'İzopropil Alkol / 2-Propanol (C₃H₈O)', commonName: 'İzopropil Alkol', systematicName: '2-Propanol',
            acidBaseType: 'Nötr Alkol', formula: 'C₃H₈O', asciiFormula: 'C3H8O', state: MaterialState.LIQUID,
            molar_mass: 60.10, density: 0.78, pH: 7.0, melting_point: -89.0, boiling_point: 82.6,
            flammability: 0.88, ignition_temp: 399.0, enthalpy_factor: 2006.0, solubility_in_water: 1.0, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol', 'volatile'],
            searchAliases: ['C3H8O', 'izopropil alkol', '2-propanol', 'ipa', 'dezenfektan alkol'],
            desc: 'Sekonder alkoldür (T_kaynama = 82.6°C). Hızla buharlaşır, alkali metallerle H₂ gazı verir.',
            color: 'rgba(224, 231, 255, 0.42)'
        },
        // 105. C4H9OH
        {
            id: 'butanol_liquid', name: 'Bütil Alkol / 1-Bütanol (C₄H₉OH)', commonName: 'Bütil Alkol', systematicName: '1-Bütanol',
            acidBaseType: 'Nötr Alkol', formula: 'C₄H₉OH', asciiFormula: 'C4H9OH', state: MaterialState.LIQUID,
            molar_mass: 74.12, density: 0.81, pH: 7.0, melting_point: -89.8, boiling_point: 117.7,
            flammability: 0.80, ignition_temp: 343.0, enthalpy_factor: 2676.0, solubility_in_water: 0.8, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol'],
            searchAliases: ['C4H9OH', 'bütil alkol', '1-bütanol', 'bütanol'],
            desc: 'Dört karbonlu primer alkoldür (T_kaynama = 117.7°C). Alkali metallerle yavaşça H₂ gazı çıkarır.',
            color: 'rgba(224, 231, 255, 0.44)'
        },
        // 106. (CH3)3COH
        {
            id: 'tert_butanol_liquid', name: 'Tersiyer Bütil Alkol ((CH₃)₃COH)', commonName: 't-Bütil Alkol', systematicName: '2-Metil-2-propanol',
            acidBaseType: 'Nötr Alkol', formula: '(CH₃)₃COH', asciiFormula: '(CH3)3COH', state: MaterialState.LIQUID,
            molar_mass: 74.12, density: 0.78, pH: 7.0, melting_point: 25.0, boiling_point: 82.0,
            flammability: 0.80, ignition_temp: 470.0, enthalpy_factor: 2644.0, solubility_in_water: 1.0, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol'],
            searchAliases: ['(CH3)3COH', 'tersiyer bütil alkol', 't-bütanol', '2-metil-2-propanol'],
            desc: 'Tersiyer alkoldür (T_erime = 25°C, T_kaynama = 82°C). Alkali metallerle H₂ gazı çıkarır.',
            color: 'rgba(224, 231, 255, 0.45)'
        },
        // 107. C2H4(OH)2
        {
            id: 'ethylene_glycol', name: 'Etilen Glikol / Antifriz (C₂H₄(OH)₂)', commonName: 'Antifriz', systematicName: '1,2-Etandiol',
            acidBaseType: 'Polialkol (Diol)', formula: 'C₂H₄(OH)₂', asciiFormula: 'C2H4(OH)2', state: MaterialState.LIQUID,
            molar_mass: 62.07, density: 1.11, pH: 7.0, melting_point: -13.0, boiling_point: 197.0,
            flammability: 0.50, ignition_temp: 398.0, enthalpy_factor: 1189.0, solubility_in_water: 1.0, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol', 'diol'],
            searchAliases: ['C2H4(OH)2', 'etilen glikol', 'antifriz', '1,2-etandiol', 'glikol'],
            desc: 'İki hidroksil (-OH) grubu içeren viskoz dioldür (Antifriz, T_kaynama = 197°C). Alkali metallerle H₂ gazı verir.',
            color: 'rgba(219, 234, 254, 0.48)'
        },
        // 108. C3H5(OH)3
        {
            id: 'glycerol_liquid', name: 'Gliserin / Gliserol (C₃H₅(OH)₃)', commonName: 'Gliserin', systematicName: '1,2,3-Propantriol',
            acidBaseType: 'Polialkol (Triol)', formula: 'C₃H₅(OH)₃', asciiFormula: 'C3H5(OH)3', state: MaterialState.LIQUID,
            molar_mass: 92.09, density: 1.26, pH: 7.0, melting_point: 18.0, boiling_point: 290.0,
            flammability: 0.40, ignition_temp: 370.0, enthalpy_factor: 1655.0, solubility_in_water: 1.0, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol', 'triol'],
            searchAliases: ['C3H5(OH)3', 'gliserin', 'gliserol', '1,2,3-propantriol'],
            desc: 'Üç hidroksil (-OH) grubu içeren yoğun ve çok viskoz trioldür (d = 1.26 g/cm³, T_kaynama = 290°C).',
            color: 'rgba(224, 242, 254, 0.52)'
        },
        // 109. C6H11OH
        {
            id: 'cyclohexanol_liquid', name: 'Siklohekzanol (C₆H₁₁OH)', commonName: 'Siklohekzanol', systematicName: 'Siklohekzanol',
            acidBaseType: 'Halkalı Alkol', formula: 'C₆H₁₁OH', asciiFormula: 'C6H11OH', state: MaterialState.LIQUID,
            molar_mass: 100.16, density: 0.96, pH: 7.0, melting_point: 25.9, boiling_point: 161.0,
            flammability: 0.70, ignition_temp: 300.0, enthalpy_factor: 3727.0, solubility_in_water: 0.3, alkoxide_ion: 'RO-',
            tags: ['Alkoller', 'organic', 'alcohol'],
            searchAliases: ['C6H11OH', 'siklohekzanol'],
            desc: 'Siklohalkan halkasına bağlı -OH grubu içeren yağsı sıvı alkoldür (T_kaynama = 161°C).',
            color: 'rgba(241, 245, 249, 0.48)'
        },
        // 110. C6H5OH (SOLID)
        {
            id: 'phenol_solid', name: 'Fenol (C₆H₅OH)', commonName: 'Karbolik Asit', systematicName: 'Fenol / Hidroksibenzen',
            acidBaseType: 'Zayıf Asidik', formula: 'C₆H₅OH', asciiFormula: 'C6H5OH', state: MaterialState.SOLID,
            molar_mass: 94.11, density: 1.07, pH: 5.4, melting_point: 40.5, boiling_point: 181.7,
            flammability: 0.75, ignition_temp: 715.0, enthalpy_factor: 3053.0, solubility_in_water: 0.8,
            dissociation: { cations: [{ ion: 'H+', count: 1 }], anions: [{ ion: 'C6H5O-', count: 1 }], degree: 0.0001, pKa: 9.95 },
            tags: ['Alkoller', 'organic', 'weak_acid', 'phenol'],
            searchAliases: ['C6H5OH', 'fenol', 'karbolik asit', 'hidroksibenzen'],
            desc: 'Aromatik halkaya doğrudan bağlı -OH grubu nedeniyle zayıf asidik özellik (pKa = 9.95) gösteren beyaz/pembemsi kristal katıdır.',
            textureType: 'crystal_pink', color: '#fbcfe8'
        }
    ];

    // ========================================================================
    // KATEGORİ 6: GAZLAR (15 Madde, #111 - #125)
    // ========================================================================
    const GAS_DEFS = [
        // 111. H2
        {
            id: 'hydrogen_gas', name: 'Hidrojen Gazı (H₂)', commonName: 'Hidrojen Gazı', systematicName: 'Dihidrojen',
            acidBaseType: 'Nötr Gaz', formula: 'H₂', asciiFormula: 'H2', state: MaterialState.GAS,
            molar_mass: 2.016, density: 0.00009, oxidation_potential: 0.00,
            flammability: 1.0, ignition_temp: 500.0, enthalpy_factor: 286.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'explosive_gas'],
            searchAliases: ['H2', 'hidrojen', 'hidrojen gazı'],
            desc: 'Standart elektrot referans gazıdır (E° = 0.00 V). Havadan çok hafiftir; 500°C üzerinde O₂ ile patlayarak H₂O oluşturur.',
            color: 'rgba(226, 232, 240, 0.35)', aliases: ['h2_gas']
        },
        // 112. O2
        {
            id: 'oxygen_gas', name: 'Oksijen Gazı (O₂)', commonName: 'Oksijen Gazı', systematicName: 'Dioksijen',
            acidBaseType: 'Yakıcı Gaz', formula: 'O₂', asciiFormula: 'O2', state: MaterialState.GAS,
            molar_mass: 32.00, density: 0.00143, oxidizer_strength: 0.80, flammability: 0.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'oxidizer'],
            searchAliases: ['O2', 'oksijen', 'oksijen gazı'],
            desc: 'Yanma tepkimelerinin temel yükseltgenidir (E_oks = 0.80). Kendisi yanmaz, yanıcı maddeleri yakar.',
            color: 'rgba(186, 230, 253, 0.35)', aliases: ['o2_gas']
        },
        // 113. O3
        {
            id: 'ozone_gas', name: 'Ozon Gazı (O₃)', commonName: 'Ozon Gazı', systematicName: 'Trioksijen',
            acidBaseType: 'Güçlü Yükseltgen', formula: 'O₃', asciiFormula: 'O3', state: MaterialState.GAS,
            molar_mass: 48.00, density: 0.00214, oxidizer_strength: 0.98, flammability: 0.0, solubility_in_water: 0.05,
            tags: ['Gazlar', 'gas', 'strong_oxidizer'],
            searchAliases: ['O3', 'ozon', 'ozon gazı', 'trioksijen'],
            desc: 'Açık mavi renkli, çok güçlü yükseltgen allotrop gazdır (E_oks = 0.98).',
            color: 'rgba(125, 211, 252, 0.45)'
        },
        // 114. N2
        {
            id: 'nitrogen_gas', name: 'Azot Gazı (N₂)', commonName: 'Azot Gazı', systematicName: 'Diazot',
            acidBaseType: 'İnert Gaz', formula: 'N₂', asciiFormula: 'N2', state: MaterialState.GAS,
            molar_mass: 28.01, density: 0.00125, flammability: 0.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'inert_gas'],
            searchAliases: ['N2', 'azot', 'azot gazı', 'nitrojen'],
            desc: 'Üçlü kovalent bağı nedeniyle oda koşullarında tamamen inert olan renksiz ve yanmaz gazdır.',
            color: 'rgba(226, 232, 240, 0.30)'
        },
        // 115. CO2
        {
            id: 'carbon_dioxide_gas', name: 'Karbondioksit Gazı (CO₂)', commonName: 'Karbondioksit', systematicName: 'Karbon Dioksit',
            acidBaseType: 'Asidik Oksit', formula: 'CO₂', asciiFormula: 'CO2', state: MaterialState.GAS,
            molar_mass: 44.01, density: 0.00198, flammability: 0.0, solubility_in_water: 0.15,
            acidic_gas_reaction: { anion: 'CO3^2-', h_count: 2, weak_acid_id: 'carbonic_acid' },
            tags: ['Gazlar', 'gas', 'acidic_oxide', 'fire_suppressant'],
            searchAliases: ['CO2', 'karbondioksit', 'karbon dioksit'],
            desc: 'Havadan ağır, yanmaz asidik oksit gazıdır. Suyla H₂CO₃, bazlarla CO₃²⁻ oluşturarak kireç suyunu bulandırır; alevi boğar.',
            color: 'rgba(203, 213, 225, 0.42)', aliases: ['co2_gas']
        },
        // 116. CO
        {
            id: 'carbon_monoxide_gas', name: 'Karbonmonoksit Gazı (CO)', commonName: 'Karbonmonoksit', systematicName: 'Karbon Monoksit',
            acidBaseType: 'Nötr Oksit', formula: 'CO', asciiFormula: 'CO', state: MaterialState.GAS,
            molar_mass: 28.01, density: 0.00125, flammability: 0.85, ignition_temp: 609.0, enthalpy_factor: 283.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'neutral_oxide', 'flammable_gas', 'toxic'],
            searchAliases: ['CO', 'karbonmonoksit', 'karbon monoksit', 'nötr oksit', 'soba gazı'],
            desc: 'Nötr oksit gazıdır; su, asit veya bazlarla kesinlikle tepkimeye girmez ve pH\'ı değiştirmez. 609°C üzerinde O₂ ile yanarak CO₂\'ye dönüşür.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        // 117. SO2
        {
            id: 'sulfur_dioxide_gas', name: 'Kükürt Dioksit Gazı (SO₂)', commonName: 'Kükürt Dioksit', systematicName: 'Kükürt Dioksit',
            acidBaseType: 'Asidik Oksit', formula: 'SO₂', asciiFormula: 'SO2', state: MaterialState.GAS,
            molar_mass: 64.07, density: 0.00263, flammability: 0.0, solubility_in_water: 0.85,
            acidic_gas_reaction: { anion: 'SO3^2-', h_count: 2, weak_acid_id: 'sulfurous_acid' },
            tags: ['Gazlar', 'gas', 'acidic_oxide', 'toxic'],
            searchAliases: ['SO2', 'kükürt dioksit', 'asidik oksit'],
            desc: 'Keskin kokulu asidik oksit gazıdır. Suyla sülfüröz asit (H⁺ + SO₃²⁻), bazlarla sülfit tuzu oluşturur.',
            color: 'rgba(226, 232, 240, 0.45)', aliases: ['so2_gas']
        },
        // 118. SO3
        {
            id: 'sulfur_trioxide_gas', name: 'Kükürt Trioksit Gazı (SO₃)', commonName: 'Kükürt Trioksit', systematicName: 'Kükürt Trioksit',
            acidBaseType: 'Asidik Oksit', formula: 'SO₃', asciiFormula: 'SO3', state: MaterialState.GAS,
            molar_mass: 80.06, density: 0.00350, flammability: 0.0, solubility_in_water: 1.0, enthalpy_factor: 130.0,
            acidic_gas_reaction: { anion: 'SO4^2-', h_count: 2, strong: true },
            tags: ['Gazlar', 'gas', 'acidic_oxide'],
            searchAliases: ['SO3', 'kükürt trioksit', 'asidik oksit'],
            desc: 'Güçlü asidik oksit gazıdır. Suyla temas ettiğinde yüksek ısı çıkararak doğrudan sülfürik asit iyonlarına (2H⁺ + SO₄²⁻) dönüşür.',
            color: 'rgba(241, 245, 249, 0.55)'
        },
        // 119. NO2
        {
            id: 'nitrogen_dioxide_gas', name: 'Azot Dioksit Gazı (NO₂)', commonName: 'Azot Dioksit', systematicName: 'Azot Dioksit',
            acidBaseType: 'Asidik Oksit', formula: 'NO₂', asciiFormula: 'NO2', state: MaterialState.GAS,
            molar_mass: 46.01, density: 0.00188, oxidizer_strength: 0.60, flammability: 0.0, solubility_in_water: 0.80,
            acidic_gas_reaction: { anion: 'NO3-', secondary_anion: 'NO2-', h_count: 1, strong: true },
            tags: ['Gazlar', 'gas', 'acidic_oxide', 'oxidizer', 'toxic'],
            searchAliases: ['NO2', 'azot dioksit', 'kahverengi gaz', 'asidik oksit'],
            desc: 'Kızıl-kahverengi yoğun ve zehirli asidik oksit gazıdır. Suyla HNO₃ + HNO₂ (H⁺, NO₃⁻, NO₂⁻) oluşturur.',
            color: 'rgba(180, 83, 9, 0.58)', aliases: ['no2_gas']
        },
        // 120. NO
        {
            id: 'nitric_oxide_gas', name: 'Azot Monoksit Gazı (NO)', commonName: 'Azot Monoksit', systematicName: 'Azot Monoksit',
            acidBaseType: 'Nötr Oksit', formula: 'NO', asciiFormula: 'NO', state: MaterialState.GAS,
            molar_mass: 30.01, density: 0.00134, flammability: 0.20, ignition_temp: 20.0, enthalpy_factor: 57.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'neutral_oxide'],
            searchAliases: ['NO', 'azot monoksit', 'nötr oksit'],
            desc: 'Nötr oksittir; su, asit ve bazlarla tepkime vermez. O₂ bulunan ortamda kendiliğinden kızıl-kahve NO₂ gazına yükseltgenir.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        // 121. N2O
        {
            id: 'nitrous_oxide_gas', name: 'Diazot Monoksit / Güldürücü Gaz (N₂O)', commonName: 'Güldürücü Gaz', systematicName: 'Diazot Monoksit',
            acidBaseType: 'Nötr Oksit', formula: 'N₂O', asciiFormula: 'N2O', state: MaterialState.GAS,
            molar_mass: 44.01, density: 0.00198, oxidizer_strength: 0.50, flammability: 0.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'neutral_oxide', 'oxidizer'],
            searchAliases: ['N2O', 'diazot monoksit', 'güldürücü gaz', 'nötr oksit'],
            desc: 'Nötr oksit gazıdır (Güldürücü Gaz). Su, asit ve bazlarla kesinlikle tepkimeye girmez ve pH\'ı değiştirmez.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        // 122. Cl2
        {
            id: 'chlorine_gas', name: 'Klor Gazı (Cl₂)', commonName: 'Klor Gazı', systematicName: 'Diklor',
            acidBaseType: 'Yükseltgen Gaz', formula: 'Cl₂', asciiFormula: 'Cl2', state: MaterialState.GAS,
            molar_mass: 70.90, density: 0.00321, oxidizer_strength: 0.85, flammability: 0.0, solubility_in_water: 0.65,
            tags: ['Gazlar', 'gas', 'strong_oxidizer', 'chloride_source', 'toxic'],
            searchAliases: ['Cl2', 'klor', 'klor gazı'],
            desc: 'Sarı-yeşil renkli, yoğun ve zehirli yükseltgen gazdır (E_oks = 0.85). Suyla HCl + HClO (H⁺, Cl⁻, ClO⁻) oluşturur.',
            color: 'rgba(163, 230, 53, 0.50)'
        },
        // 123. CH4
        {
            id: 'methane_gas', name: 'Metan Gazı / Doğalgaz (CH₄)', commonName: 'Doğalgaz / Metan', systematicName: 'Metan',
            acidBaseType: 'Nötr Gaz', formula: 'CH₄', asciiFormula: 'CH4', state: MaterialState.GAS,
            molar_mass: 16.04, density: 0.00066, flammability: 0.95, ignition_temp: 537.0, enthalpy_factor: 890.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'organic', 'explosive_gas'],
            searchAliases: ['CH4', 'metan', 'doğalgaz', 'bataklık gazı', 'grizu'],
            desc: 'Havadan hafif organik hidrokarbon gazıdır. 537°C üzerinde O₂ ile yanarak CO₂ ve 2H₂O üretir.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        // 124. C2H2
        {
            id: 'acetylene_gas', name: 'Asetilen Gazı (C₂H₂)', commonName: 'Asetilen / Karpit Gazı', systematicName: 'Etin',
            acidBaseType: 'Nötr Gaz', formula: 'C₂H₂', asciiFormula: 'C2H2', state: MaterialState.GAS,
            molar_mass: 26.04, density: 0.00110, flammability: 1.0, ignition_temp: 305.0, enthalpy_factor: 1300.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'organic', 'explosive_gas'],
            searchAliases: ['C2H2', 'asetilen', 'etin', 'kaynak gazı'],
            desc: 'Üçlü bağ içeren çok patlayıcı alkin gazıdır (T_tutuşma = 305°C). Yanmasıyla çok yüksek ısı (1300 kJ/mol), 2CO₂ ve H₂O açığa çıkar.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        // 125. He
        {
            id: 'helium_gas', name: 'Helyum Gazı (He)', commonName: 'Helyum Gazı', systematicName: 'Helyum',
            acidBaseType: 'Soygaz', formula: 'He', asciiFormula: 'He', state: MaterialState.GAS,
            molar_mass: 4.00, density: 0.00018, flammability: 0.0, solubility_in_water: 0.0,
            tags: ['Gazlar', 'gas', 'noble_gas', 'inert_gas'],
            searchAliases: ['He', 'helyum', 'soygaz'],
            desc: 'Tamamen inert soygazdır (d = 0.00018 g/cm³). Hiçbir kimyasal tepkimeye girmez ve havadan çok hafiftir.',
            color: 'rgba(226, 232, 240, 0.25)'
        }
    ];

    // İndikatörler (Asit-Baz Titrasyonları) ve Karışmayan Sıvı Fazlar
    const INDICATOR_AND_OIL_DEFS = [
        {
            id: 'phenolphthalein',
            name: 'Fenolftalein İndikatörü',
            commonName: 'Fenolftalein',
            systematicName: 'Fenolftalein',
            acidBaseType: 'Asit-Baz İndikatörü',
            formula: 'C₂₀H₁₄O₄',
            asciiFormula: 'C20H14O4',
            state: MaterialState.LIQUID,
            molar_mass: 318.32,
            density: 1.0,
            defaultAmount: 2,
            boiling_point: 100.0,
            solubility_in_water: 1.0,
            tags: ['İndikatörler', 'indicator'],
            searchAliases: ['fenolftalein', 'indikator', 'titrasyon', 'pembe', 'belirtec'],
            desc: 'Asidik ve nötr ortamda renksiz kalır; bazik ortamda (pH ≥ 8.2) çözeltiyi canlı pembe-fuşya renge dönüştürür.',
            color: 'rgba(226, 232, 240, 0.35)'
        },
        {
            id: 'methyl_orange',
            name: 'Metil Oranj İndikatörü',
            commonName: 'Metil Oranj',
            systematicName: 'Metil Oranj',
            acidBaseType: 'Asit-Baz İndikatörü',
            formula: 'C₁₄H₁₄N₃NaO₃S',
            asciiFormula: 'C14H14N3NaO3S',
            state: MaterialState.LIQUID,
            molar_mass: 327.33,
            density: 1.0,
            defaultAmount: 2,
            boiling_point: 100.0,
            solubility_in_water: 1.0,
            tags: ['İndikatörler', 'indicator'],
            searchAliases: ['metil oranj', 'indikator', 'titrasyon', 'turuncu', 'kirmizi'],
            desc: 'Kuvvetli asit ortamında kırmızı (pH < 3.1), geçiş aralığında turuncu, bazik ortamda sarı renk verir.',
            color: 'rgba(249, 115, 22, 0.72)'
        },
        {
            id: 'bromothymol_blue',
            name: 'Bromtimol Mavisi İndikatörü',
            commonName: 'Bromtimol Mavisi',
            systematicName: 'Bromtimol Mavisi',
            acidBaseType: 'Asit-Baz İndikatörü',
            formula: 'C₂₇H₂₈Br₂O₅S',
            asciiFormula: 'C27H28Br2O5S',
            state: MaterialState.LIQUID,
            molar_mass: 624.38,
            density: 1.0,
            defaultAmount: 2,
            boiling_point: 100.0,
            solubility_in_water: 1.0,
            tags: ['İndikatörler', 'indicator'],
            searchAliases: ['bromtimol', 'bromtimol mavisi', 'indikator', 'mavi', 'sari'],
            desc: 'Asidik ortamda sarı, nötr ortamda (pH ~7) yeşil, bazik ortamda mavi renk veren pH indikatörüdür.',
            color: 'rgba(34, 197, 94, 0.65)'
        },
        {
            id: 'olive_oil',
            name: 'Zeytinyağı (Apolar Sıvı Faz)',
            commonName: 'Zeytinyağı',
            systematicName: 'Triolein / Bitkisel Yağ',
            acidBaseType: 'Karışmayan Sıvı',
            formula: 'Yağ',
            asciiFormula: 'Yag',
            state: MaterialState.LIQUID,
            molar_mass: 885.4,
            density: 0.91,
            defaultAmount: 50,
            boiling_point: 300.0,
            solubility_in_water: 0.0,
            tags: ['Su, Tuz ve Oksitler', 'immiscible_oil', 'organic'],
            searchAliases: ['zeytinyagi', 'yag', 'sivi yag', 'ayirma hunisi', 'heterojen'],
            desc: 'Su ile karışmayan apolar sıvıdır; özkütlesi (0.91 g/cm³) sudan küçük olduğu için ayırma hunisinde üst fazı oluşturur.',
            color: 'rgba(234, 179, 8, 0.80)'
        }
    ];

    // Tüm Müfredat Maddelerini sırasıyla kaydet
    const ALL_CURRICULUM_GROUPS = [
        ACID_DEFS,
        BASE_DEFS,
        METAL_DEFS,
        WATER_SALT_OXIDE_DEFS,
        ALCOHOL_DEFS,
        GAS_DEFS,
        INDICATOR_AND_OIL_DEFS
    ];
    for (const group of ALL_CURRICULUM_GROUPS) {
        for (const item of group) {
            _register(item, item.aliases || []);
        }
    }

    // ========================================================================
    // YARDIMCI TEPKİME VE FAZ ÜRÜNLERİ (isCurriculum: false)
    // ========================================================================
    _register({
        id: 'silver_bromide', name: 'Gümüş Bromür Çökeltisi (AgBr)', commonName: 'Gümüş Bromür', systematicName: 'Gümüş(I) Bromür',
        formula: 'AgBr(k)', asciiFormula: 'AgBr(s)', state: MaterialState.SOLID,
        molar_mass: 187.77, density: 6.47, solubility_in_water: 0.0, melting_point: 432.0,
        tags: ['salt', 'precipitate', 'insoluble'], textureType: 'precipitate_cream', color: '#fef3c7', isCurriculum: false
    }, ['agbr_solid']);

    _register({
        id: 'silver_iodide', name: 'Gümüş İyodür Çökeltisi (AgI)', commonName: 'Gümüş İyodür', systematicName: 'Gümüş(I) İyodür',
        formula: 'AgI(k)', asciiFormula: 'AgI(s)', state: MaterialState.SOLID,
        molar_mass: 234.77, density: 5.68, solubility_in_water: 0.0, melting_point: 558.0,
        tags: ['salt', 'precipitate', 'insoluble'], textureType: 'precipitate_yellow', color: '#fde047', isCurriculum: false
    }, ['agi_solid']);

    _register({
        id: 'silver_carbonate', name: 'Gümüş Karbonat Çökeltisi (Ag₂CO₃)', commonName: 'Gümüş Karbonat', systematicName: 'Gümüş(I) Karbonat',
        formula: 'Ag₂CO₃(k)', asciiFormula: 'Ag2CO3(s)', state: MaterialState.SOLID,
        molar_mass: 275.75, density: 6.08, solubility_in_water: 0.0, melting_point: 218.0,
        dissociation: { cations: [{ ion: 'Ag+', count: 2 }], anions: [{ ion: 'CO3^2-', count: 1 }], degree: 0.0 },
        tags: ['salt', 'carbonate', 'precipitate', 'insoluble'], textureType: 'precipitate_cream', color: '#fef08a', isCurriculum: false
    }, ['ag2co3_solid']);

    _register({
        id: 'water_vapor', name: 'Su Buharı (H₂O)', formula: 'H₂O(g)', asciiFormula: 'H2O(g)',
        state: MaterialState.GAS, molar_mass: 18.015, density: 0.0008, boiling_point: 100.0,
        state_transitions: { liquid_id: 'pure_water' }, tags: ['gas', 'vapor'],
        color: 'rgba(226, 232, 240, 0.35)', isCurriculum: false
    });

    _register({
        id: 'ice_solid', name: 'Buz (H₂O)', formula: 'H₂O(k)', asciiFormula: 'H2O(s)',
        state: MaterialState.SOLID, molar_mass: 18.015, density: 0.92, melting_point: 0.0, boiling_point: 100.0,
        state_transitions: { liquid_id: 'pure_water' }, tags: ['solid', 'water'],
        textureType: 'ice_cube', color: '#bae6fd', isCurriculum: false
    });

    _register({
        id: 'ethanol_vapor', name: 'Etil Alkol Buharı (C₂H₅OH)', formula: 'C₂H₅OH(g)', asciiFormula: 'C2H5OH(g)',
        state: MaterialState.GAS, molar_mass: 46.07, density: 0.0016, flammability: 0.95, ignition_temp: 365.0,
        enthalpy_factor: 1367.0, state_transitions: { liquid_id: 'ethanol_liquid' },
        tags: ['gas', 'organic', 'flammable_gas'], color: 'rgba(224, 231, 255, 0.30)', isCurriculum: false
    });

    _register({
        id: 'fire_plasma', name: 'Alev / Plazma', formula: 'Alev', asciiFormula: 'Plasma',
        state: MaterialState.PLASMA, molar_mass: 1.0, density: 0.0002,
        tags: ['plasma', 'heat_source', 'ignition_source'], color: 'rgba(249, 115, 22, 0.85)', isCurriculum: false
    });

    return Object.freeze({
        get: (id) => {
            if (!id) return null;
            if (_definitions.has(id)) return _definitions.get(id);
            const resolved = _aliases.get(id) || _aliases.get(String(id).toLowerCase()) || id;
            if (typeof resolved === 'object' && resolved !== null) return resolved;
            return _definitions.get(resolved) || null;
        },
        getAll: () => Array.from(_definitions.values()),
        getCurriculumMaterials: () => Array.from(_definitions.values()).filter(m => m.isCurriculum),
        getIon: (ionId) => ION_DEFINITIONS[ionId] || null,
        getAllIons: () => ION_DEFINITIONS,
        getPrecipitateRules: () => KSP_PRECIPITATES,
        createInstance: (id, overrides = {}) => {
            const resolved = _aliases.get(id) || _aliases.get(String(id).toLowerCase()) || id;
            const base = (typeof resolved === 'object' && resolved !== null) ? resolved : _definitions.get(resolved);
            if (!base) return null;
            const amount = overrides.amount ?? base.defaultAmount;
            const isSolid = base.state === MaterialState.SOLID;
            const mass = overrides.mass ?? (isSolid ? amount : amount * base.density);
            const volume = overrides.volume ?? (isSolid ? amount / Math.max(0.1, base.density) : amount);
            return {
                ...base,
                tags: [...base.tags],
                state_transitions: { ...base.state_transitions },
                mass,
                volume,
                moles: mass / base.molar_mass,
                temperature: overrides.temperature ?? ENGINE_CONSTANTS.AMBIENT_TEMP
            };
        }
    });
})();


// ============================================================================
// 2. KATMAN: ContainerIonPool (İyon Havuzu, Stokiyometri ve Dinamik Tuz Motoru)
// ============================================================================
const ContainerIonPool = (() => {

    function ensureContainerState(vessel) {
        if (!vessel) return null;
        if (!(vessel.ion_pool instanceof Map)) vessel.ion_pool = new Map();
        if (!(vessel.solids_pool instanceof Map)) vessel.solids_pool = new Map();
        if (!(vessel.liquids_pool instanceof Map)) vessel.liquids_pool = new Map();
        if (!(vessel.gases_pool instanceof Map)) vessel.gases_pool = new Map();
        if (!(vessel.weak_electrolytes_pool instanceof Map)) vessel.weak_electrolytes_pool = new Map();

        if (typeof vessel.solution_mass_g !== 'number' || Number.isNaN(vessel.solution_mass_g)) vessel.solution_mass_g = 0.0;
        if (typeof vessel.liquid_volume_L !== 'number' || Number.isNaN(vessel.liquid_volume_L)) vessel.liquid_volume_L = 0.0;
        if (typeof vessel.oil_mass_g !== 'number' || Number.isNaN(vessel.oil_mass_g)) vessel.oil_mass_g = 0.0;
        if (typeof vessel.oil_volume_L !== 'number' || Number.isNaN(vessel.oil_volume_L)) vessel.oil_volume_L = 0.0;
        if (typeof vessel.total_mass_g !== 'number' || Number.isNaN(vessel.total_mass_g)) vessel.total_mass_g = 0.0;
        if (typeof vessel.dispensed_mL !== 'number' || Number.isNaN(vessel.dispensed_mL)) vessel.dispensed_mL = 0.0;
        if (!(vessel.indicators instanceof Set)) vessel.indicators = new Set();
        if (typeof vessel.temperature_C !== 'number' || Number.isNaN(vessel.temperature_C)) {
            vessel.temperature_C = typeof vessel.temperature === 'number' ? vessel.temperature : ENGINE_CONSTANTS.AMBIENT_TEMP;
        }
        vessel.temperature = vessel.temperature_C;
        if (typeof vessel.turbidity !== 'number') vessel.turbidity = 0.0;
        if (typeof vessel.flameTimer !== 'number') vessel.flameTimer = 0.0;
        if (!Array.isArray(vessel.contents)) vessel.contents = [];
        return vessel;
    }

    function addIonMoles(vessel, ionId, deltaMoles) {
        if (!ionId || !Number.isFinite(deltaMoles)) return;
        const cur = vessel.ion_pool.get(ionId) || 0.0;
        const next = cur + deltaMoles;
        if (next <= 1e-9) {
            vessel.ion_pool.delete(ionId);
        } else {
            vessel.ion_pool.set(ionId, next);
        }
    }

    function addPoolMoles(poolMap, keyId, deltaMoles) {
        if (!keyId || !Number.isFinite(deltaMoles)) return;
        const cur = poolMap.get(keyId) || 0.0;
        const next = cur + deltaMoles;
        if (next <= 1e-9) {
            poolMap.delete(keyId);
        } else {
            poolMap.set(keyId, next);
        }
    }

    function buildIonicFormula(cationId, anionId) {
        const cat = MaterialRegistry.getIon(cationId);
        const an = MaterialRegistry.getIon(anionId);
        if (!cat || !an) return `${cationId}${anionId}`;

        const cCharge = Math.abs(cat.charge);
        const aCharge = Math.abs(an.charge);
        const divisor = gcd(cCharge, aCharge);
        const cCount = aCharge / divisor;
        const aCount = cCharge / divisor;

        const cRoot = cat.formulaPart || cat.root || cationId;
        const aRoot = an.formulaPart || an.root || anionId;
        const cPoly = Boolean(cat.isPolyatomic ?? cat.polyatomic);
        const aPoly = Boolean(an.isPolyatomic ?? an.polyatomic);

        const cStr = cCount > 1
            ? (cPoly ? `(${cRoot})${toSubscript(cCount)}` : `${cRoot}${toSubscript(cCount)}`)
            : cRoot;
        const aStr = aCount > 1
            ? (aPoly ? `(${aRoot})${toSubscript(aCount)}` : `${aRoot}${toSubscript(aCount)}`)
            : aRoot;

        return `${cStr}${aStr}`;
    }

    function deriveDissolvedSpecies(vessel) {
        ensureContainerState(vessel);
        const species = [];

        const catEquiv = new Map();
        const anEquiv = new Map();

        for (const [ionId, moles] of vessel.ion_pool.entries()) {
            if (moles <= 1e-6 || ionId === 'H+' || ionId === 'OH-') continue;
            const def = MaterialRegistry.getIon(ionId);
            if (!def) continue;
            if (def.charge > 0) {
                catEquiv.set(ionId, moles * Math.abs(def.charge));
            } else if (def.charge < 0) {
                anEquiv.set(ionId, moles * Math.abs(def.charge));
            }
        }

        // 1. Seyirci Katyon + Seyirci Anyon -> Dinamik Tuz Formülü (M_bX_a(suda))
        for (const [catId, cEq] of catEquiv.entries()) {
            let remC = cEq;
            if (remC <= 1e-6) continue;
            for (const [anId, aEq] of anEquiv.entries()) {
                if (aEq <= 1e-6 || remC <= 1e-6) continue;
                const matched = Math.min(remC, aEq);
                if (matched > 1e-6) {
                    species.push({
                        formula: buildIonicFormula(catId, anId),
                        equivalents: matched,
                        type: 'SALT'
                    });
                    remC -= matched;
                    anEquiv.set(anId, aEq - matched);
                }
            }
            catEquiv.set(catId, remC);
        }

        // 2. Artan Katyon + OH- -> Baz
        let remOH = vessel.ion_pool.get('OH-') || 0;
        if (remOH > 1e-6) {
            for (const [catId, remC] of catEquiv.entries()) {
                if (remC <= 1e-6 || remOH <= 1e-6) continue;
                const matched = Math.min(remC, remOH);
                if (matched > 1e-6) {
                    species.push({
                        formula: buildIonicFormula(catId, 'OH-'),
                        equivalents: matched,
                        type: 'EXCESS_BASE'
                    });
                    catEquiv.set(catId, remC - matched);
                    remOH -= matched;
                }
            }
        }

        // 3. Artan H+ + Anyon -> Asit
        let remH = vessel.ion_pool.get('H+') || 0;
        if (remH > 1e-6) {
            for (const [anId, remA] of anEquiv.entries()) {
                if (remA <= 1e-6 || remH <= 1e-6) continue;
                const matched = Math.min(remA, remH);
                if (matched > 1e-6) {
                    species.push({
                        formula: buildIonicFormula('H+', anId),
                        equivalents: matched,
                        type: 'EXCESS_ACID'
                    });
                    anEquiv.set(anId, remA - matched);
                    remH -= matched;
                }
            }
        }

        // 4. Zayıf elektrolit rezervleri
        for (const [matId, moles] of vessel.weak_electrolytes_pool.entries()) {
            if (moles > 1e-5) {
                const def = MaterialRegistry.get(matId);
                if (def && !species.some(s => s.formula === def.formula)) {
                    species.push({
                        formula: def.formula,
                        equivalents: moles,
                        type: 'WEAK_ELECTROLYTE'
                    });
                }
            }
        }

        // 5. Moleküler sıvılar (Su, Ağır Su, H2O2, Alkoller, Anilin; yağ ve indikatörler hariç)
        for (const [liqId, moles] of vessel.liquids_pool.entries()) {
            if (moles <= 1e-5) continue;
            const def = MaterialRegistry.get(liqId);
            if (!def) continue;
            if (def.tags.includes('immiscible_oil') || def.tags.includes('indicator')) continue;
            if (liqId === 'pure_water') {
                if (species.length === 0 || species.some(s => s.type === 'SALT')) {
                    species.push({
                        formula: 'H₂O',
                        equivalents: moles,
                        type: 'SOLVENT'
                    });
                }
            } else {
                species.push({
                    formula: def.formula,
                    equivalents: moles,
                    type: 'LIQUID'
                });
            }
        }

        return species;
    }

    function getSolidsVolumeML(vessel) {
        ensureContainerState(vessel);
        let vol_mL = 0.0;
        for (const [solidId, moles] of vessel.solids_pool.entries()) {
            if (moles <= 1e-7) continue;
            const def = MaterialRegistry.get(solidId);
            if (!def) continue;
            const mass_g = moles * def.molar_mass;
            vol_mL += mass_g / Math.max(0.2, def.density || 2.0);
        }
        return vol_mL;
    }

    function getOccupiedVolumeML(vessel) {
        ensureContainerState(vessel);
        const liq_mL = (vessel.liquid_volume_L || 0) * 1000.0;
        const oil_mL = (vessel.oil_volume_L || 0) * 1000.0;
        const sol_mL = getSolidsVolumeML(vessel);
        return liq_mL + oil_mL + sol_mL;
    }

    /**
     * Suda çözünebilen katıların (NaCl, Sitrik Asit, CuSO4, KMnO4, K2Cr2O7 vb.)
     * kapta su/çözelti bulunduğunda iyon havuzuna geçmesini sağlar.
     */
    function dissolveSolubleSolidsIfWaterPresent(vessel) {
        if (vessel.liquid_volume_L <= 0.0005) return;
        for (const [solidId, moles] of [...vessel.solids_pool.entries()]) {
            if (moles <= 1e-7) continue;
            const def = MaterialRegistry.get(solidId);
            if (!def || def.solubility_in_water <= 0) continue;
            if (def.tags.includes('immiscible_metal')) continue;

            const dissolveFrac = Math.min(1.0, def.solubility_in_water >= 0.8 ? 1.0 : def.solubility_in_water);
            const dissolvedMoles = moles * dissolveFrac;
            if (dissolvedMoles <= 1e-7) continue;

            addPoolMoles(vessel.solids_pool, solidId, -dissolvedMoles);
            const dissolvedMass_g = dissolvedMoles * def.molar_mass;
            vessel.solution_mass_g += dissolvedMass_g;
            vessel.liquid_volume_L += (dissolvedMass_g / Math.max(0.8, def.density || 2.0)) / 1000.0;

            if (def.dissociation) {
                const deg = def.dissociation.degree ?? 1.0;
                const ionMoles = dissolvedMoles * deg;
                for (const c of (def.dissociation.cations || [])) {
                    addIonMoles(vessel, c.ion, ionMoles * c.count);
                }
                for (const a of (def.dissociation.anions || [])) {
                    addIonMoles(vessel, a.ion, ionMoles * a.count);
                }
                if (deg < 0.999) {
                    addPoolMoles(vessel.weak_electrolytes_pool, def.id, dissolvedMoles * (1.0 - deg));
                }
            }
        }
    }

    /**
     * Kaba yeni bir madde eklendiğinde kapasite sınırını (clamp) uygular,
     * mol sayısını hesaplar ve ilgili havuza aktarır.
     */
    function addMaterialToContainer(vessel, materialId, amountInput, inputTemp = ENGINE_CONSTANTS.AMBIENT_TEMP) {
        ensureContainerState(vessel);
        const def = MaterialRegistry.get(materialId);
        if (!def) return null;

        const rawAmount = Math.max(0.01, Number(amountInput) || def.defaultAmount || 10);
        const isSolid = def.state === MaterialState.SOLID;
        const isGas = def.state === MaterialState.GAS;
        const isImmiscibleMetal = def.tags.includes('immiscible_metal');

        const maxCap_mL = (typeof vessel.capacity === 'number' && vessel.capacity > 0) ? vessel.capacity : 250;
        const occupiedVol_mL = getOccupiedVolumeML(vessel);
        const remainingCap_mL = Math.max(0, maxCap_mL - occupiedVol_mL);

        let requestedVol_mL = 0;
        if (!isGas && def.state !== MaterialState.PLASMA) {
            requestedVol_mL = isSolid ? (rawAmount / Math.max(0.2, def.density || 2.0)) : rawAmount;
        }

        let addedAmount = rawAmount;
        let capped = false;
        if (!isGas && def.state !== MaterialState.PLASMA) {
            if (remainingCap_mL <= 0.05) {
                return {
                    blocked: true,
                    capped: true,
                    addedAmount: 0,
                    addedMass_g: 0,
                    requestedAmount: rawAmount,
                    maxCapacity_mL: maxCap_mL,
                    def
                };
            }
            if (requestedVol_mL > remainingCap_mL) {
                const scale = remainingCap_mL / requestedVol_mL;
                addedAmount = rawAmount * scale;
                capped = true;
            }
        }

        const addedMass_g = isSolid ? addedAmount : (addedAmount * def.density);
        const addedMoles = addedMass_g / def.molar_mass;

        // Termal denge (c_1*m_1*T_1 + c_2*m_2*T_2) / (c_1*m_1 + c_2*m_2)
        const prevMass = Math.max(0, vessel.total_mass_g);
        const prevHeatCap = prevMass * ENGINE_CONSTANTS.WATER_SPECIFIC_HEAT;
        const newHeatCap = addedMass_g * (def.specific_heat || 1.0);
        if (prevHeatCap + newHeatCap > 1e-5) {
            vessel.temperature_C = (prevHeatCap * vessel.temperature_C + newHeatCap * inputTemp) / (prevHeatCap + newHeatCap);
            vessel.temperature = vessel.temperature_C;
        }

        if (isImmiscibleMetal) {
            // Cıva (Hg): Sıvı yarı-soy metaldir (d=13.53 g/cm³), suyla karışmaz ve dibe çöker
            addPoolMoles(vessel.solids_pool, def.id, addedMoles);
        } else if (def.state === MaterialState.AQUEOUS) {
            const addedVol_L = addedAmount / 1000.0;
            const hadWaterBefore = vessel.liquid_volume_L > 0.0005;
            vessel.liquid_volume_L += addedVol_L;
            vessel.solution_mass_g += addedMass_g;

            // Sülfürik asit gibi nem çekici/ekzotermik seyreltme ısısı olan asitler suyla karıştığında ısı verir
            if (hadWaterBefore && def.tags.includes('dehydrator') && def.enthalpy_factor > 0) {
                ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, addedMoles * def.enthalpy_factor * 0.25);
            }

            if (def.dissociation) {
                const deg = def.dissociation.degree ?? 1.0;
                const dissociatedMoles = addedMoles * deg;
                for (const c of (def.dissociation.cations || [])) {
                    addIonMoles(vessel, c.ion, dissociatedMoles * c.count);
                }
                for (const a of (def.dissociation.anions || [])) {
                    addIonMoles(vessel, a.ion, dissociatedMoles * a.count);
                }
                if (deg < 0.999) {
                    const undissociated = addedMoles * (1.0 - deg);
                    addPoolMoles(vessel.weak_electrolytes_pool, def.id, undissociated);
                }
            } else {
                // H2O2 gibi iyonlaşmayan sulu çözeltiler
                addPoolMoles(vessel.liquids_pool, def.id, addedMoles);
            }
            dissolveSolubleSolidsIfWaterPresent(vessel);
        } else if (def.state === MaterialState.LIQUID) {
            const addedVol_L = addedAmount / 1000.0;
            if (def.tags.includes('immiscible_oil')) {
                vessel.oil_volume_L += addedVol_L;
                vessel.oil_mass_g += addedMass_g;
                addPoolMoles(vessel.liquids_pool, def.id, addedMoles);
            } else {
                vessel.liquid_volume_L += addedVol_L;
                vessel.solution_mass_g += addedMass_g;
                if (def.tags.includes('indicator')) {
                    vessel.indicators.add(def.id);
                } else {
                    addPoolMoles(vessel.liquids_pool, def.id, addedMoles);
                }
            }

            if (def.dissociation) {
                const deg = def.dissociation.degree ?? 0.0;
                if (deg > 0) {
                    const dissMoles = addedMoles * deg;
                    for (const c of (def.dissociation.cations || [])) {
                        addIonMoles(vessel, c.ion, dissMoles * c.count);
                    }
                    for (const a of (def.dissociation.anions || [])) {
                        addIonMoles(vessel, a.ion, dissMoles * a.count);
                    }
                }
                if (deg < 0.999) {
                    addPoolMoles(vessel.weak_electrolytes_pool, def.id, addedMoles * (1.0 - deg));
                }
            }
            dissolveSolubleSolidsIfWaterPresent(vessel);
        } else if (def.state === MaterialState.SOLID) {
            if (def.solubility_in_water > 0 && vessel.liquid_volume_L > 0.0005) {
                const dissolveFrac = Math.min(1.0, def.solubility_in_water >= 0.8 ? 1.0 : def.solubility_in_water);
                const dissolvedMoles = addedMoles * dissolveFrac;
                const remainSolidMoles = addedMoles - dissolvedMoles;

                if (dissolvedMoles > 0) {
                    const dissolvedMass_g = dissolvedMoles * def.molar_mass;
                    vessel.solution_mass_g += dissolvedMass_g;
                    vessel.liquid_volume_L += (dissolvedMass_g / Math.max(0.8, def.density || 2.0)) / 1000.0;

                    if (def.dissociation) {
                        const deg = def.dissociation.degree ?? 1.0;
                        const ionMoles = dissolvedMoles * deg;
                        for (const c of (def.dissociation.cations || [])) {
                            addIonMoles(vessel, c.ion, ionMoles * c.count);
                        }
                        for (const a of (def.dissociation.anions || [])) {
                            addIonMoles(vessel, a.ion, ionMoles * a.count);
                        }
                        if (deg < 0.999) {
                            addPoolMoles(vessel.weak_electrolytes_pool, def.id, dissolvedMoles * (1.0 - deg));
                        }
                    }
                    // Çözünme entalpisi (CaCl2 ekzotermik > 0, NH4NO3/KNO3 endotermik < 0)
                    if (def.enthalpy_factor && !def.tags.includes('metal') && !def.tags.includes('basic_oxide') && !def.tags.includes('organic')) {
                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, dissolvedMoles * def.enthalpy_factor);
                    }
                }
                if (remainSolidMoles > 1e-6) {
                    addPoolMoles(vessel.solids_pool, def.id, remainSolidMoles);
                }
            } else {
                addPoolMoles(vessel.solids_pool, def.id, addedMoles);
            }
        } else if (def.state === MaterialState.GAS) {
            addPoolMoles(vessel.gases_pool, def.id, addedMoles);
        }

        ThermodynamicsAndPhaseSolver.recalculateTotalMass(vessel);
        const events = ChemicalEquilibriumSolver.solveEquilibrium(vessel, 0.15);
        return {
            blocked: false,
            capped,
            addedAmount,
            addedMass_g: Number(addedMass_g.toFixed(3)),
            requestedAmount: rawAmount,
            maxCapacity_mL: maxCap_mL,
            def,
            events
        };
    }

    /**
     * Renkli iyonların (Cu2+: Mavi, Fe3+: Sarı/Kahve, Fe2+: Açık Yeşil, MnO4-: Mor,
     * Cr2O7^2-: Turuncu, Co2+: Pembe, Ni2+: Yeşil, AuCl4-: Altın Sarısı) derişimlerine göre
     * çözeltinin dinamik rengini hesaplar.
     */
    function computeDynamicSolutionColor(vessel, ph) {
        const vol_L = Math.max(0.005, vessel.liquid_volume_L || 0.05);
        let weightedR = 0;
        let weightedG = 0;
        let weightedB = 0;
        let totalWeight = 0;
        let maxBaseAlpha = 0.45;

        for (const [ionId, moles] of vessel.ion_pool.entries()) {
            if (moles <= 1e-6) continue;
            const ionDef = MaterialRegistry.getIon(ionId);
            const col = ionDef ? (ionDef.color || ionDef.solutionColor) : null;
            if (!col) continue;
            const molarity = moles / vol_L;
            // Derişimle orantılı doygunluk (0.02 M - 1.0 M arası)
            const intensity = Math.min(2.2, Math.max(0.12, Math.sqrt(molarity) * 1.45));
            const r = Array.isArray(col) ? col[0] : col.r;
            const g = Array.isArray(col) ? col[1] : col.g;
            const b = Array.isArray(col) ? col[2] : col.b;
            const a = Array.isArray(col) ? col[3] : col.a;
            weightedR += r * intensity;
            weightedG += g * intensity;
            weightedB += b * intensity;
            totalWeight += intensity;
            if (a > maxBaseAlpha) maxBaseAlpha = a;
        }

        if (totalWeight > 0.02) {
            const r = Math.round(weightedR / totalWeight);
            const g = Math.round(weightedG / totalWeight);
            const b = Math.round(weightedB / totalWeight);
            const alpha = Math.min(0.84, Math.max(0.42, maxBaseAlpha * Math.min(1.25, 0.55 + totalWeight * 0.45)));
            return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
        }

        // İndikatör renk dönüşümü (pH bazlı — lise titrasyon deneyleri)
        if (vessel.indicators && vessel.indicators.size > 0 && ph !== null && ph !== undefined) {
            if (vessel.indicators.has('phenolphthalein')) {
                if (ph >= 8.2) return 'rgba(236, 72, 153, 0.72)';
                if (ph >= 7.8) return 'rgba(244, 114, 182, 0.42)';
            }
            if (vessel.indicators.has('methyl_orange')) {
                if (ph < 3.1) return 'rgba(239, 68, 68, 0.74)';
                if (ph <= 4.4) return 'rgba(249, 115, 22, 0.72)';
                return 'rgba(250, 204, 21, 0.72)';
            }
            if (vessel.indicators.has('bromothymol_blue')) {
                if (ph < 6.0) return 'rgba(250, 204, 21, 0.74)';
                if (ph <= 7.6) return 'rgba(34, 197, 94, 0.70)';
                return 'rgba(59, 130, 246, 0.74)';
            }
        }

        // Renkli iyon yoksa: pH veya organik sıvı rengi
        if (ph !== null && ph !== undefined) {
            if (ph < 3.0) return 'rgba(254, 226, 226, 0.46)';
            if (ph > 11.5) return 'rgba(219, 234, 254, 0.48)';
        }
        return 'rgba(186, 230, 253, 0.46)';
    }

    /**
     * İyon havuzu, katı havuzu ve gaz havuzundan UI/telemetri için `vessel.contents` dizisini senkronize eder.
     */
    function syncLegacyContents(vessel) {
        ensureContainerState(vessel);
        const synced = [];

        // 1. Çözelti fazı
        if (vessel.liquid_volume_L > 0.0002 || vessel.solution_mass_g > 0.02) {
            const species = deriveDissolvedSpecies(vessel);
            const topFormulas = species.slice(0, 3).map(s => s.formula);
            const formulaDisplay = topFormulas.length > 0 ? topFormulas.join(' + ') : 'H₂O';

            const ph = ChemicalEquilibriumSolver.computeInstantPH(vessel);
            vessel.currentPH = ph;
            const liqColor = computeDynamicSolutionColor(vessel, ph);

            // Aktif kaynama noktası (uçucu alkol varsa onun kaynama noktası, yoksa 100°C)
            let effBoilPt = 100.0;
            for (const [liqId, moles] of vessel.liquids_pool.entries()) {
                if (liqId === 'pure_water' || liqId === 'olive_oil' || moles <= 1e-5) continue;
                const def = MaterialRegistry.get(liqId);
                if (def && def.boiling_point && def.boiling_point < effBoilPt) {
                    effBoilPt = def.boiling_point;
                }
            }

            synced.push({
                id: 'aqueous_solution',
                name: formulaDisplay,
                formula: formulaDisplay,
                state: MaterialState.AQUEOUS,
                mass: Math.max(0.01, vessel.solution_mass_g),
                volume: Math.max(0.1, vessel.liquid_volume_L * 1000.0),
                density: vessel.liquid_volume_L > 1e-5 ? (vessel.solution_mass_g / (vessel.liquid_volume_L * 1000.0)) : 1.0,
                pH: ph,
                temperature: vessel.temperature_C,
                boiling_point: effBoilPt,
                color: liqColor,
                tags: ['solution']
            });
        } else {
            vessel.currentPH = null;
        }

        // 1.B. Karışmayan üst organik yağ fazı (Zeytinyağı — Ayırma Hunisi desteği)
        if (vessel.oil_volume_L > 0.0002 || vessel.oil_mass_g > 0.02) {
            synced.push({
                id: 'olive_oil',
                name: 'Zeytinyağı',
                formula: 'Yağ Fazı',
                state: MaterialState.LIQUID,
                mass: Math.max(0.01, vessel.oil_mass_g),
                volume: Math.max(0.1, vessel.oil_volume_L * 1000.0),
                density: 0.91,
                temperature: vessel.temperature_C,
                boiling_point: 300.0,
                color: 'rgba(234, 179, 8, 0.80)',
                layerPosition: 'UPPER_IMMISCIBLE',
                tags: ['immiscible_oil']
            });
        }

        // 2. Dipteki Katılar ve Çökeltiler (solids_pool)
        const hasLiquid = vessel.liquid_volume_L > 0.0005;
        for (const [solidId, moles] of vessel.solids_pool.entries()) {
            if (moles <= 1e-6) continue;
            const def = MaterialRegistry.get(solidId);
            if (!def) continue;
            const mass_g = moles * def.molar_mass;
            const vol_mL = mass_g / Math.max(0.2, def.density || 2.0);
            const floatsOnWater = hasLiquid && (def.density < 1.0);
            synced.push({
                ...def,
                state: MaterialState.SOLID,
                mass: mass_g,
                volume: vol_mL,
                moles,
                temperature: vessel.temperature_C,
                layerPosition: floatsOnWater ? 'SURFACE_FLOAT' : 'BOTTOM_SINK'
            });
        }

        // 3. Gazlar (gases_pool)
        for (const [gasId, moles] of vessel.gases_pool.entries()) {
            if (moles <= 1e-6) continue;
            const def = MaterialRegistry.get(gasId);
            if (!def) continue;
            const mass_g = moles * def.molar_mass;
            const vol_mL = mass_g / Math.max(0.00005, def.density || 0.001);
            const isHeavyBlanket = def.tags.includes('fire_suppressant');
            synced.push({
                ...def,
                mass: mass_g,
                volume: Math.min(250, vol_mL),
                moles,
                temperature: vessel.temperature_C,
                layerPosition: isHeavyBlanket ? 'BOTTOM_BLANKET' : 'TOP_ESCAPE'
            });
        }

        // 4. Alev / Plazma
        if (vessel.flameTimer > 0) {
            const fireDef = MaterialRegistry.get('fire_plasma');
            synced.push({
                ...fireDef,
                mass: 0.0,
                volume: 35,
                temperature: Math.max(vessel.temperature_C, 650)
            });
        }

        vessel.contents = synced;
        return synced;
    }

    function transferFraction(srcVessel, dstVessel, fraction = 0.25) {
        ensureContainerState(srcVessel);
        ensureContainerState(dstVessel);
        let f = Math.max(0.05, Math.min(1.0, fraction));

        const srcOccupied_mL = getOccupiedVolumeML(srcVessel);
        const dstMaxCap_mL = (typeof dstVessel.capacity === 'number' && dstVessel.capacity > 0) ? dstVessel.capacity : 250;
        const dstOccupied_mL = getOccupiedVolumeML(dstVessel);
        const dstRemaining_mL = Math.max(0, dstMaxCap_mL - dstOccupied_mL);

        let capped = false;
        if (srcOccupied_mL > 1e-4) {
            if (dstRemaining_mL <= 0.05) {
                return { blocked: true, capped: true, movedFraction: 0, maxCapacity_mL: dstMaxCap_mL };
            }
            const plannedMove_mL = srcOccupied_mL * f;
            if (plannedMove_mL > dstRemaining_mL) {
                f = dstRemaining_mL / srcOccupied_mL;
                capped = true;
            }
        }

        const dstPrevMass = dstVessel.total_mass_g;
        const movedMass = srcVessel.total_mass_g * f;
        if (dstPrevMass + movedMass > 1e-5) {
            dstVessel.temperature_C = (dstPrevMass * dstVessel.temperature_C + movedMass * srcVessel.temperature_C) / (dstPrevMass + movedMass);
            dstVessel.temperature = dstVessel.temperature_C;
        }

        const movedSolMass = srcVessel.solution_mass_g * f;
        const movedVolL = srcVessel.liquid_volume_L * f;
        const movedOilMass = (srcVessel.oil_mass_g || 0) * f;
        const movedOilVolL = (srcVessel.oil_volume_L || 0) * f;
        srcVessel.solution_mass_g = Math.max(0, srcVessel.solution_mass_g - movedSolMass);
        srcVessel.liquid_volume_L = Math.max(0, srcVessel.liquid_volume_L - movedVolL);
        srcVessel.oil_mass_g = Math.max(0, (srcVessel.oil_mass_g || 0) - movedOilMass);
        srcVessel.oil_volume_L = Math.max(0, (srcVessel.oil_volume_L || 0) - movedOilVolL);
        dstVessel.solution_mass_g += movedSolMass;
        dstVessel.liquid_volume_L += movedVolL;
        dstVessel.oil_mass_g = (dstVessel.oil_mass_g || 0) + movedOilMass;
        dstVessel.oil_volume_L = (dstVessel.oil_volume_L || 0) + movedOilVolL;

        if (srcVessel.indicators && srcVessel.indicators.size > 0) {
            for (const ind of srcVessel.indicators) dstVessel.indicators.add(ind);
        }

        for (const poolName of ['ion_pool', 'solids_pool', 'liquids_pool', 'gases_pool', 'weak_electrolytes_pool']) {
            for (const [k, moles] of [...srcVessel[poolName].entries()]) {
                const movedMoles = moles * f;
                addPoolMoles(srcVessel[poolName], k, -movedMoles);
                addPoolMoles(dstVessel[poolName], k, movedMoles);
            }
        }

        ThermodynamicsAndPhaseSolver.recalculateTotalMass(srcVessel);
        ThermodynamicsAndPhaseSolver.recalculateTotalMass(dstVessel);
        ChemicalEquilibriumSolver.solveEquilibrium(srcVessel, 0.05);
        ChemicalEquilibriumSolver.solveEquilibrium(dstVessel, 0.15);
        return { blocked: false, capped, movedFraction: f, maxCapacity_mL: dstMaxCap_mL };
    }

    /**
     * Büret musluğu için hassas hacim (1 mL / 5 mL) aktarımı ve harcanan hacim sayacı.
     */
    function dispenseVolumeML(srcVessel, dstVessel, targetML = 1.0) {
        ensureContainerState(srcVessel);
        ensureContainerState(dstVessel);
        const occupied_mL = getOccupiedVolumeML(srcVessel);
        if (occupied_mL <= 1e-4) {
            return { blocked: false, capped: false, movedFraction: 0, movedML: 0 };
        }
        const safeTarget = Math.max(0.1, Number(targetML) || 1.0);
        const fraction = Math.min(1.0, safeTarget / occupied_mL);
        const res = transferFraction(srcVessel, dstVessel, fraction);
        const movedML = occupied_mL * (res.movedFraction || 0);
        srcVessel.dispensed_mL = (srcVessel.dispensed_mL || 0) + movedML;
        return { ...res, movedML: Number(movedML.toFixed(2)), totalDispensedML: Number(srcVessel.dispensed_mL.toFixed(2)) };
    }

    /**
     * Ayırma Hunisi: Sadece alttaki sulu fazı akıtır; üstteki yağ fazını (Zeytinyağı) hunide bırakır.
     */
    function transferBottomPhase(srcVessel, dstVessel) {
        ensureContainerState(srcVessel);
        ensureContainerState(dstVessel);
        const aqVol_mL = (srcVessel.liquid_volume_L || 0) * 1000.0;
        const oilVol_mL = (srcVessel.oil_volume_L || 0) * 1000.0;

        if (aqVol_mL <= 0.05 || oilVol_mL <= 0.05) {
            const res = transferFraction(srcVessel, dstVessel, 1.0);
            return {
                ...res,
                phaseSeparated: false,
                drainedPhase: oilVol_mL > 0.05 && aqVol_mL <= 0.05 ? 'OIL' : 'SINGLE',
                movedML: Number((aqVol_mL + oilVol_mL) * (res.movedFraction || 0))
            };
        }

        const dstMaxCap_mL = (typeof dstVessel.capacity === 'number' && dstVessel.capacity > 0) ? dstVessel.capacity : 250;
        const dstRemaining_mL = Math.max(0, dstMaxCap_mL - getOccupiedVolumeML(dstVessel));
        if (dstRemaining_mL <= 0.05) {
            return { blocked: true, capped: true, phaseSeparated: true, drainedPhase: 'AQUEOUS', movedML: 0, maxCapacity_mL: dstMaxCap_mL };
        }

        let f = 1.0;
        let capped = false;
        if (aqVol_mL > dstRemaining_mL) {
            f = dstRemaining_mL / aqVol_mL;
            capped = true;
        }

        const movedAqMass = srcVessel.solution_mass_g * f;
        const movedAqVolL = srcVessel.liquid_volume_L * f;
        srcVessel.solution_mass_g = Math.max(0, srcVessel.solution_mass_g - movedAqMass);
        srcVessel.liquid_volume_L = Math.max(0, srcVessel.liquid_volume_L - movedAqVolL);
        dstVessel.solution_mass_g += movedAqMass;
        dstVessel.liquid_volume_L += movedAqVolL;

        if (srcVessel.indicators && srcVessel.indicators.size > 0) {
            for (const ind of srcVessel.indicators) dstVessel.indicators.add(ind);
            if (f >= 0.999) srcVessel.indicators.clear();
        }

        for (const poolName of ['ion_pool', 'weak_electrolytes_pool']) {
            for (const [k, moles] of [...srcVessel[poolName].entries()]) {
                const movedMoles = moles * f;
                addPoolMoles(srcVessel[poolName], k, -movedMoles);
                addPoolMoles(dstVessel[poolName], k, movedMoles);
            }
        }
        for (const [liqId, moles] of [...srcVessel.liquids_pool.entries()]) {
            const def = MaterialRegistry.get(liqId);
            if (def && def.tags.includes('immiscible_oil')) continue;
            const movedMoles = moles * f;
            addPoolMoles(srcVessel.liquids_pool, liqId, -movedMoles);
            addPoolMoles(dstVessel.liquids_pool, liqId, movedMoles);
        }

        ThermodynamicsAndPhaseSolver.recalculateTotalMass(srcVessel);
        ThermodynamicsAndPhaseSolver.recalculateTotalMass(dstVessel);
        ChemicalEquilibriumSolver.solveEquilibrium(srcVessel, 0.05);
        ChemicalEquilibriumSolver.solveEquilibrium(dstVessel, 0.15);
        return {
            blocked: false,
            capped,
            phaseSeparated: true,
            drainedPhase: 'AQUEOUS',
            movedML: Number((movedAqVolL * 1000.0).toFixed(1)),
            maxCapacity_mL: dstMaxCap_mL
        };
    }

    /**
     * Cam Huni ile Süzme: Sıvı ve çözünmüş iyonları hedef kaba geçirir,
     * çözünmeyen katıları (`solids_pool`) süzgeç kağıdında tutar.
     */
    function filterTransfer(srcVessel, dstVessel, fraction = 1.0) {
        ensureContainerState(srcVessel);
        ensureContainerState(dstVessel);
        let f = Math.max(0.05, Math.min(1.0, fraction));

        const srcLiq_mL = (srcVessel.liquid_volume_L || 0) * 1000.0 + (srcVessel.oil_volume_L || 0) * 1000.0;
        const dstMaxCap_mL = (typeof dstVessel.capacity === 'number' && dstVessel.capacity > 0) ? dstVessel.capacity : 250;
        const dstRemaining_mL = Math.max(0, dstMaxCap_mL - getOccupiedVolumeML(dstVessel));

        let capped = false;
        if (srcLiq_mL > 1e-4) {
            if (dstRemaining_mL <= 0.05) {
                return { blocked: true, capped: true, movedFraction: 0, retainedSolids: [], maxCapacity_mL: dstMaxCap_mL };
            }
            if (srcLiq_mL * f > dstRemaining_mL) {
                f = dstRemaining_mL / srcLiq_mL;
                capped = true;
            }
        }

        const retainedSolids = [];
        for (const [solidId, moles] of srcVessel.solids_pool.entries()) {
            if (moles <= 1e-6) continue;
            const def = MaterialRegistry.get(solidId);
            if (def) {
                retainedSolids.push({
                    id: def.id,
                    name: def.name,
                    formula: def.formula,
                    mass_g: Number((moles * def.molar_mass).toFixed(2))
                });
            }
        }

        const movedSolMass = srcVessel.solution_mass_g * f;
        const movedVolL = srcVessel.liquid_volume_L * f;
        const movedOilMass = (srcVessel.oil_mass_g || 0) * f;
        const movedOilVolL = (srcVessel.oil_volume_L || 0) * f;
        srcVessel.solution_mass_g = Math.max(0, srcVessel.solution_mass_g - movedSolMass);
        srcVessel.liquid_volume_L = Math.max(0, srcVessel.liquid_volume_L - movedVolL);
        srcVessel.oil_mass_g = Math.max(0, (srcVessel.oil_mass_g || 0) - movedOilMass);
        srcVessel.oil_volume_L = Math.max(0, (srcVessel.oil_volume_L || 0) - movedOilVolL);
        dstVessel.solution_mass_g += movedSolMass;
        dstVessel.liquid_volume_L += movedVolL;
        dstVessel.oil_mass_g = (dstVessel.oil_mass_g || 0) + movedOilMass;
        dstVessel.oil_volume_L = (dstVessel.oil_volume_L || 0) + movedOilVolL;

        if (srcVessel.indicators && srcVessel.indicators.size > 0) {
            for (const ind of srcVessel.indicators) dstVessel.indicators.add(ind);
        }

        // Yalnızca sıvı, çözünmüş iyon ve zayıf elektrolitleri aktar; katılar süzgeçte kalır
        for (const poolName of ['ion_pool', 'liquids_pool', 'weak_electrolytes_pool']) {
            for (const [k, moles] of [...srcVessel[poolName].entries()]) {
                const movedMoles = moles * f;
                addPoolMoles(srcVessel[poolName], k, -movedMoles);
                addPoolMoles(dstVessel[poolName], k, movedMoles);
            }
        }

        ThermodynamicsAndPhaseSolver.recalculateTotalMass(srcVessel);
        ThermodynamicsAndPhaseSolver.recalculateTotalMass(dstVessel);
        ChemicalEquilibriumSolver.solveEquilibrium(srcVessel, 0.05);
        ChemicalEquilibriumSolver.solveEquilibrium(dstVessel, 0.15);
        return { blocked: false, capped, movedFraction: f, retainedSolids, maxCapacity_mL: dstMaxCap_mL };
    }

    function clearContainer(vessel) {
        ensureContainerState(vessel);
        vessel.ion_pool.clear();
        vessel.solids_pool.clear();
        vessel.liquids_pool.clear();
        vessel.gases_pool.clear();
        vessel.weak_electrolytes_pool.clear();
        vessel.indicators.clear();
        vessel.solution_mass_g = 0.0;
        vessel.liquid_volume_L = 0.0;
        vessel.oil_mass_g = 0.0;
        vessel.oil_volume_L = 0.0;
        vessel.total_mass_g = 0.0;
        vessel.dispensed_mL = 0.0;
        vessel.temperature_C = ENGINE_CONSTANTS.AMBIENT_TEMP;
        vessel.temperature = ENGINE_CONSTANTS.AMBIENT_TEMP;
        vessel.currentPH = null;
        vessel.turbidity = 0.0;
        vessel.flameTimer = 0.0;
        vessel.contents = [];
    }

    return Object.freeze({
        ensureContainerState,
        getSolidsVolumeML,
        getOccupiedVolumeML,
        addIonMoles,
        addPoolMoles,
        buildIonicFormula,
        deriveDissolvedSpecies,
        addMaterialToContainer,
        syncLegacyContents,
        transferFraction,
        dispenseVolumeML,
        transferBottomPhase,
        filterTransfer,
        clearContainer
    });
})();


// ============================================================================
// 3. KATMAN: ChemicalEquilibriumSolver (Evrensel Kimya Yasaları ve pH Çözücü)
// ============================================================================
const ChemicalEquilibriumSolver = (() => {

    /**
     * Kural 1.2: Gerçek Stokiyometrik pH ve Suyun Oto-İyonizasyonu (Kw = 10^-14)
     */
    function computeInstantPH(vessel) {
        ContainerIonPool.ensureContainerState(vessel);
        const V_L = vessel.liquid_volume_L;
        if (V_L <= 0.0002) return null;

        const nH = vessel.ion_pool.get('H+') || 0.0;
        const nOH = vessel.ion_pool.get('OH-') || 0.0;
        const netAcidMoles = nH - nOH;
        const C_net = netAcidMoles / V_L;

        if (Math.abs(C_net) > 1e-6) {
            const disc = Math.sqrt(C_net * C_net + 4.0 * ENGINE_CONSTANTS.KW_WATER);
            if (C_net > 0) {
                const H_conc = (C_net + disc) / 2.0;
                return Math.max(0.0, Math.min(14.0, -Math.log10(H_conc)));
            } else {
                const OH_conc = (-C_net + disc) / 2.0;
                const pOH = -Math.log10(OH_conc);
                return Math.max(0.0, Math.min(14.0, 14.0 - pOH));
            }
        }

        // Eğer güçlü H+ / OH- fazlası yoksa: Tuz hidrolizi (Asidik/Bazik tuzlar) veya Ağır Su kontrolü
        const hasAcidicCation = ['Fe^3+', 'Al^3+', 'Cu^2+', 'Zn^2+', 'NH4+', 'Ag+', 'Pb^2+', 'Cr^3+'].some(
            ion => (vessel.ion_pool.get(ion) || 0) > 1e-4
        );
        const hasStrongBasicAnion = ['CO3^2-', 'ClO-', 'PO4^3-', 'CN-', 'CH3O-', 'C2H5O-', 'RO-'].some(
            ion => (vessel.ion_pool.get(ion) || 0) > 1e-4
        );
        const hasWeakBasicAnion = ['HCO3-', 'CH3COO-', 'F-', 'SO3^2-', 'NO2-', 'HCOO-', 'C6H5COO-'].some(
            ion => (vessel.ion_pool.get(ion) || 0) > 1e-4
        );

        if (hasStrongBasicAnion && !hasAcidicCation) return 11.2;
        if (hasWeakBasicAnion && !hasAcidicCation) return 8.4;
        if (hasAcidicCation && !hasStrongBasicAnion && !hasWeakBasicAnion) return 5.2;

        if ((vessel.liquids_pool.get('heavy_water') || 0) > (vessel.liquids_pool.get('pure_water') || 0)) {
            return 7.40;
        }
        return 7.00;
    }

    /**
     * Kural 1.1: Stokiyometrik Asit-Baz Nötrleşmesi (H+ + OH- -> H2O) ve Zayıf Elektrolit Dengesi
     */
    function solveAcidBaseNeutralization(vessel, events) {
        for (const [weakId, weakMoles] of [...vessel.weak_electrolytes_pool.entries()]) {
            if (weakMoles <= 1e-7) continue;
            const def = MaterialRegistry.get(weakId);
            if (!def || !def.dissociation) continue;

            const isWeakAcid = def.tags.includes('weak_acid');
            const isWeakBase = def.tags.includes('weak_base');
            const availOH = vessel.ion_pool.get('OH-') || 0;
            const availH = vessel.ion_pool.get('H+') || 0;

            if (isWeakAcid && availOH > 1e-6) {
                const hCount = (def.dissociation.cations.find(c => c.ion === 'H+') || { count: 1 }).count;
                const shiftMoles = Math.min(weakMoles, availOH / hCount);
                if (shiftMoles > 1e-6) {
                    ContainerIonPool.addPoolMoles(vessel.weak_electrolytes_pool, weakId, -shiftMoles);
                    for (const c of def.dissociation.cations) {
                        ContainerIonPool.addIonMoles(vessel, c.ion, shiftMoles * c.count);
                    }
                    for (const a of def.dissociation.anions) {
                        ContainerIonPool.addIonMoles(vessel, a.ion, shiftMoles * a.count);
                    }
                }
            } else if (isWeakBase && availH > 1e-6) {
                const ohCount = (def.dissociation.anions.find(a => a.ion === 'OH-') || { count: 1 }).count;
                const shiftMoles = Math.min(weakMoles, availH / ohCount);
                if (shiftMoles > 1e-6) {
                    ContainerIonPool.addPoolMoles(vessel.weak_electrolytes_pool, weakId, -shiftMoles);
                    for (const c of def.dissociation.cations) {
                        ContainerIonPool.addIonMoles(vessel, c.ion, shiftMoles * c.count);
                    }
                    for (const a of def.dissociation.anions) {
                        ContainerIonPool.addIonMoles(vessel, a.ion, shiftMoles * a.count);
                    }
                }
            }
        }

        const nH = vessel.ion_pool.get('H+') || 0.0;
        const nOH = vessel.ion_pool.get('OH-') || 0.0;
        const nReact = Math.min(nH, nOH);

        if (nReact > 1e-5) {
            ContainerIonPool.addIonMoles(vessel, 'H+', -nReact);
            ContainerIonPool.addIonMoles(vessel, 'OH-', -nReact);
            ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', nReact);

            const heat_kJ = nReact * ENGINE_CONSTANTS.NEUTRALIZATION_ENTHALPY_KJ;
            ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, heat_kJ);

            const newPH = computeInstantPH(vessel);
            const species = ContainerIonPool.deriveDissolvedSpecies(vessel);
            const saltSpecies = species.find(s => s.type === 'SALT');
            const saltFormula = saltSpecies ? saltSpecies.formula : 'Tuz';

            events.push({
                rule: 'Kural 1 (Asit-Baz Nötrleşmesi)',
                type: 'NEUTRALIZATION',
                text: `H⁺ + OH⁻ → H₂O (${nReact.toFixed(3)} mol nötrleşti, çözeltide ${saltFormula}(suda) oluştu, yeni pH: ${newPH !== null ? newPH.toFixed(2) : '7.00'}).`
            });
        }
    }

    /**
     * Kural 2, Kural 3 & Yeni Kural 4:
     * - Elektrokimyasal Redoks (E°_yüks: Alkali, Aktif, Yarı-Soy, Tam-Soy / Kral Suyu)
     * - Amfoter Metal + Kuvvetli Baz Kompleksleşmesi
     * - Alkol + Alkali Metal (ROH + Na/K/Li -> RO- + M+ + 1/2 H2)
     */
    function solveElectrochemicalRedox(vessel, dt, events) {
        const currentPH = computeInstantPH(vessel);

        for (const [solidId, metalMoles] of [...vessel.solids_pool.entries()]) {
            if (metalMoles <= 1e-6) continue;
            const metalDef = MaterialRegistry.get(solidId);
            if (!metalDef || !metalDef.tags.includes('metal') || typeof metalDef.oxidation_potential !== 'number') continue;

            const E_ox = metalDef.oxidation_potential;
            const targetIon = metalDef.target_ion ? metalDef.target_ion.ion : 'Na+';
            const valence = metalDef.target_ion ? Math.abs(metalDef.target_ion.charge) : 1;

            // --- 2.A: Çok Aktif Alkali ve Toprak Alkali Metaller (E° >= +2.50 V: Li, K, Rb, Ba, Ca, Na) ---
            if (E_ox >= 2.50) {
                const waterMoles = vessel.liquids_pool.get('pure_water') || vessel.liquids_pool.get('heavy_water') || 0;
                const hasWater = waterMoles > 1e-5 || (vessel.liquid_volume_L > 0.001 && vessel.liquids_pool.size === 0);

                // YENİ KURAL 4: Alkol + Alkali Metal Tepkimesi (ROH + M -> RO- + M+ + 1/2 H2(g))
                let reactedWithAlcohol = false;
                for (const [liqId, alcMoles] of [...vessel.liquids_pool.entries()]) {
                    if (alcMoles <= 1e-5) continue;
                    const alcDef = MaterialRegistry.get(liqId);
                    if (!alcDef || !alcDef.tags.includes('alcohol')) continue;

                    // Eğer ortamda su yoksa veya alkol molü sudan fazlaysa doğrudan alkoksit tepkimesi yürür
                    if (!hasWater || alcMoles >= waterMoles) {
                        const reactMoles = Math.min(metalMoles, alcMoles / valence, Math.max(0.015, 0.28 * dt));
                        if (reactMoles > 1e-5) {
                            const consumedMass_g = reactMoles * metalDef.molar_mass;
                            ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                            ContainerIonPool.addPoolMoles(vessel.liquids_pool, liqId, -reactMoles * valence);
                            vessel.solution_mass_g += consumedMass_g;

                            const alkoxideIon = alcDef.alkoxide_ion || 'RO-';
                            ContainerIonPool.addIonMoles(vessel, targetIon, reactMoles);
                            ContainerIonPool.addIonMoles(vessel, alkoxideIon, reactMoles * valence);

                            const h2Moles = reactMoles * (0.5 * valence);
                            const h2Def = MaterialRegistry.get('hydrogen_gas');
                            const h2Mass_g = h2Moles * h2Def.molar_mass;
                            vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - h2Mass_g);
                            ContainerIonPool.addPoolMoles(vessel.gases_pool, 'hydrogen_gas', h2Moles);

                            ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 95.0);
                            events.push({
                                rule: 'Kural 4 (Alkol + Alkali Metal)',
                                type: 'ALCOHOL_ALKALI',
                                text: `${metalDef.formula} + ${alcDef.formula} → ${targetIon} + ${alkoxideIon} + ½H₂(g) (Alkali metal alkolle yavaşça hidrojen gazı çıkarıyor).`
                            });
                            reactedWithAlcohol = true;
                            break;
                        }
                    }
                }
                if (reactedWithAlcohol) continue;

                // Su ile şiddetli tepkime: M(k) + n H2O -> M^n+ + n OH- + (n/2) H2(g)
                if (hasWater) {
                    const availWaterMoles = Math.max(waterMoles, vessel.liquid_volume_L * 55.5);
                    const reactMoles = Math.min(metalMoles, availWaterMoles / valence, Math.max(0.03, 0.85 * dt));
                    if (reactMoles <= 1e-6) continue;
                    const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                    const consumedWaterMoles = reactMoles * valence;
                    const consumedWaterMass_g = consumedWaterMoles * ENGINE_CONSTANTS.WATER_MOLAR_MASS;

                    ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                    if (waterMoles > 0) {
                        ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', -consumedWaterMoles);
                    }
                    vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g + consumedMetalMass_g - consumedWaterMass_g);
                    vessel.liquid_volume_L = Math.max(0, vessel.liquid_volume_L - consumedWaterMass_g / 1000.0);

                    ContainerIonPool.addIonMoles(vessel, targetIon, reactMoles);
                    ContainerIonPool.addIonMoles(vessel, 'OH-', reactMoles * valence);

                    const h2Moles = reactMoles * (0.5 * valence);
                    const h2Def = MaterialRegistry.get('hydrogen_gas');
                    const h2Mass_g = h2Moles * h2Def.molar_mass;
                    vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - h2Mass_g);
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'hydrogen_gas', h2Moles);

                    const heat_kJ = reactMoles * (metalDef.enthalpy_factor || 184.0);
                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, heat_kJ);

                    if (metalDef.reactivity >= 9.5) {
                        vessel.flameTimer = Math.max(vessel.flameTimer || 0, 3.0);
                    }

                    events.push({
                        rule: 'Kural 2.1 (Alkali/Toprak Alkali + Su Redoksu)',
                        type: 'ALKALI_WATER_EXPLOSION',
                        text: `${metalDef.formula}(k) + H₂O → ${targetIon} + OH⁻ + ½H₂(g) + Isı (E° = +${E_ox.toFixed(2)} V).`
                    });
                    continue;
                }
            }

            // --- 2.B: Standart Aktif Metaller (0.00 V < E° < +2.50 V: Mg, Al, Ti, Mn, Zn, Cr, Fe, Cd, Co, Ni, Sn, Pb) ---
            if (E_ox > 0.00 && E_ox < 2.50) {
                const availH = vessel.ion_pool.get('H+') || 0.0;
                if (availH > 1e-5) {
                    const maxByAcid = availH / valence;
                    const rateFactor = Math.max(0.015, (0.20 + E_ox * 0.22) * dt);
                    const reactMoles = Math.min(metalMoles, maxByAcid, rateFactor);

                    if (reactMoles > 1e-6) {
                        const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * valence);
                        ContainerIonPool.addIonMoles(vessel, targetIon, reactMoles);
                        vessel.solution_mass_g += consumedMetalMass_g;

                        const h2Moles = reactMoles * (0.5 * valence);
                        const h2Def = MaterialRegistry.get('hydrogen_gas');
                        const h2Mass_g = h2Moles * h2Def.molar_mass;
                        vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - h2Mass_g);
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'hydrogen_gas', h2Moles);

                        const heat_kJ = reactMoles * (metalDef.enthalpy_factor || 150.0);
                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, heat_kJ);

                        events.push({
                            rule: 'Kural 2.2 (Aktif Metal + Asit Redoksu)',
                            type: 'ACTIVE_METAL_ACID',
                            text: `${metalDef.formula}(k) + ${valence}H⁺ → ${targetIon}(suda) + ${valence === 2 ? '' : (valence / 2) + ''}H₂(g) (E° = +${E_ox.toFixed(2)} V > 0).`
                        });
                        continue;
                    }
                }

                // --- Kural 3: Amfoter Metallerin (Al, Zn, Cr, Sn, Pb) Kuvvetli Bazlarla (pH >= 12.5) Tepkimesi ---
                const availOH = vessel.ion_pool.get('OH-') || 0.0;
                if (metalDef.tags.includes('amphoteric') && availOH > 1e-5 && (currentPH !== null && currentPH >= 12.5)) {
                    const ohNeededPerMol = valence === 3 ? 1.0 : 2.0;
                    const maxByBase = availOH / ohNeededPerMol;
                    const reactMoles = Math.min(metalMoles, maxByBase, Math.max(0.015, 0.25 * dt));

                    if (reactMoles > 1e-6) {
                        const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        ContainerIonPool.addIonMoles(vessel, 'OH-', -reactMoles * ohNeededPerMol);
                        vessel.solution_mass_g += consumedMetalMass_g;

                        const complexIonMap = {
                            'aluminum_metal': 'AlO2-',
                            'zinc_metal': 'ZnO2^2-',
                            'chromium_metal': 'CrO2-',
                            'tin_metal': 'SnO2^2-',
                            'lead_metal': 'PbO2^2-'
                        };
                        const complexIon = complexIonMap[solidId] || (valence === 3 ? 'AlO2-' : 'ZnO2^2-');
                        ContainerIonPool.addIonMoles(vessel, complexIon, reactMoles);

                        const h2Moles = reactMoles * (0.5 * valence);
                        const h2Def = MaterialRegistry.get('hydrogen_gas');
                        const h2Mass_g = h2Moles * h2Def.molar_mass;
                        vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - h2Mass_g);
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'hydrogen_gas', h2Moles);

                        const heat_kJ = reactMoles * (metalDef.enthalpy_factor || 140.0) * 0.65;
                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, heat_kJ);

                        events.push({
                            rule: 'Kural 3 (Amfoter Metal + Kuvvetli Baz)',
                            type: 'AMPHOTERIC_BASE',
                            text: `${metalDef.formula}(k) + OH⁻ → ${complexIon}(suda) + H₂(g) (Amfoter kompleksleşme).`
                        });
                        continue;
                    }
                }
            }

            // --- 2.C: Yarı-Soy Metaller (-0.85 V <= E° <= 0.00 V: Sb, Bi, Cu, Ag, Hg) ---
            if (E_ox <= 0.00 && E_ox >= -0.85) {
                const availH = vessel.ion_pool.get('H+') || 0.0;
                const availNO3 = (vessel.ion_pool.get('NO3-') || 0.0) + (vessel.ion_pool.get('ClO4-') || 0.0) + (vessel.ion_pool.get('ClO3-') || 0.0);
                const availSO4 = vessel.ion_pool.get('SO4^2-') || 0.0;

                if (availH > 1e-5 && availNO3 > 1e-5) {
                    const maxByH = availH / (2.0 * valence);
                    const maxByNO3 = availNO3 / valence;
                    const reactMoles = Math.min(metalMoles, maxByH, maxByNO3, Math.max(0.015, 0.25 * dt));

                    if (reactMoles > 1e-6) {
                        const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * 2.0 * valence);
                        if ((vessel.ion_pool.get('NO3-') || 0) >= reactMoles * valence) {
                            ContainerIonPool.addIonMoles(vessel, 'NO3-', -reactMoles * valence);
                        }
                        ContainerIonPool.addIonMoles(vessel, targetIon, reactMoles);
                        ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles * valence);
                        vessel.solution_mass_g += consumedMetalMass_g;

                        const no2Moles = reactMoles * valence;
                        const no2Def = MaterialRegistry.get('nitrogen_dioxide_gas');
                        const no2Mass_g = no2Moles * no2Def.molar_mass;
                        vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - no2Mass_g);
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'nitrogen_dioxide_gas', no2Moles);

                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 85.0);

                        events.push({
                            rule: 'Kural 2.3 (Yarı-Soy Metal + HNO₃ Redoksu)',
                            type: 'SEMI_NOBLE_HNO3',
                            text: `${metalDef.formula} + H⁺ + NO₃⁻ → ${targetIon}(suda) + NO₂(g) + H₂O (H₂ çıkmaz, kahverengi NO₂ gazı çıkar).`
                        });
                        continue;
                    }
                } else if (availH > 1e-5 && availSO4 > 1e-5) {
                    const maxByH = availH / (2.0 * valence);
                    const maxBySO4 = availSO4 / (0.5 * valence);
                    const reactMoles = Math.min(metalMoles, maxByH, maxBySO4, Math.max(0.012, 0.20 * dt));

                    if (reactMoles > 1e-6) {
                        const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * 2.0 * valence);
                        ContainerIonPool.addIonMoles(vessel, 'SO4^2-', -reactMoles * 0.5 * valence);
                        ContainerIonPool.addIonMoles(vessel, targetIon, reactMoles);
                        ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles * valence);
                        vessel.solution_mass_g += consumedMetalMass_g;

                        const so2Moles = reactMoles * 0.5 * valence;
                        const so2Def = MaterialRegistry.get('sulfur_dioxide_gas');
                        const so2Mass_g = so2Moles * so2Def.molar_mass;
                        vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - so2Mass_g);
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'sulfur_dioxide_gas', so2Moles);

                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 55.0);

                        events.push({
                            rule: 'Kural 2.3 (Yarı-Soy Metal + H₂SO₄ Redoksu)',
                            type: 'SEMI_NOBLE_H2SO4',
                            text: `${metalDef.formula} + H₂SO₄ → ${targetIon}(suda) + SO₂(g) + H₂O (H₂ çıkmaz, SO₂ gazı açığa çıkar).`
                        });
                        continue;
                    }
                } else if (availH > 1e-4) {
                    const warnKey = `_warned_seminoble_${solidId}`;
                    if (!vessel[warnKey]) {
                        vessel[warnKey] = true;
                        events.push({
                            rule: 'Kural 2.3 (Yarı-Soy Metal Kısıtı)',
                            type: 'NO_REACTION_SEMI_NOBLE',
                            text: `${metalDef.formula} yarı-soy metaldir (E° = ${E_ox.toFixed(2)} V < 0). Oksijensiz asitlerle (HCl, HBr, HF vb.) tepkime vermez.`
                        });
                    }
                }
            }

            // --- 2.D: Tam-Soy Metaller (E° < -1.00 V: Pt, Au) & Kral Suyu Sinerjisi ---
            if (E_ox < -1.00) {
                const availH = vessel.ion_pool.get('H+') || 0.0;
                const availNO3 = vessel.ion_pool.get('NO3-') || 0.0;
                const availCl = vessel.ion_pool.get('Cl-') || 0.0;

                if (availH > 1e-5 && availNO3 > 1e-5 && availCl > 1e-5) {
                    const maxByH = availH / 4.0;
                    const maxByNO3 = availNO3 / 1.0;
                    const maxByCl = availCl / 4.0;
                    const reactMoles = Math.min(metalMoles, maxByH, maxByNO3, maxByCl, Math.max(0.01, 0.18 * dt));

                    if (reactMoles > 1e-6) {
                        const consumedMetalMass_g = reactMoles * metalDef.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * 4.0);
                        ContainerIonPool.addIonMoles(vessel, 'NO3-', -reactMoles * 1.0);
                        ContainerIonPool.addIonMoles(vessel, 'Cl-', -reactMoles * 4.0);
                        const complexAnion = solidId === 'platinum_metal' ? 'PtCl6^2-' : 'AuCl4-';
                        ContainerIonPool.addIonMoles(vessel, complexAnion, reactMoles);
                        ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles * 2.0);
                        vessel.solution_mass_g += consumedMetalMass_g;

                        const no2Moles = reactMoles;
                        const no2Def = MaterialRegistry.get('nitrogen_dioxide_gas');
                        const no2Mass_g = no2Moles * no2Def.molar_mass;
                        vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - no2Mass_g);
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'nitrogen_dioxide_gas', no2Moles);

                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 75.0);

                        events.push({
                            rule: 'Kural 2.4 (Kral Suyu Sinerjisi — 3HCl + HNO₃)',
                            type: 'AQUA_REGIA',
                            text: `${metalDef.formula}(k) + 4H⁺ + NO₃⁻ + 4Cl⁻ → [${complexAnion}](suda) + NO₂(g) + 2H₂O (Tam-soy metal Kral Suyu ile çözündü!).`
                        });
                        continue;
                    }
                } else if (availH > 1e-4) {
                    const warnKey = `_warned_noble_${solidId}`;
                    if (!vessel[warnKey]) {
                        vessel[warnKey] = true;
                        events.push({
                            rule: 'Kural 2.4 (Tam-Soy Metal Kısıtı)',
                            type: 'NO_REACTION_NOBLE',
                            text: `${metalDef.formula} tam-soy metaldir (E° = ${E_ox.toFixed(2)} V). Tek başına HCl, HNO₃ veya H₂SO₄ ile çözünmez; Kral Suyu (H⁺ + NO₃⁻ + Cl⁻) gerekir.`
                        });
                    }
                }
            }
        }
    }

    /**
     * Kural 4: Karbonat / Bikarbonat / Sülfit + Asit Dengesi (CO3^2- / HCO3- / SO3^2- + H+ -> CO2 / SO2 + H2O)
     */
    function solveCarbonateAcidEquilibrium(vessel, dt, events) {
        let availH = vessel.ion_pool.get('H+') || 0.0;
        if (availH <= 1e-6) return;

        // 4.A: Çözeltideki CO3^2- + 2H+ -> H2O + CO2(g)
        const availCO3 = vessel.ion_pool.get('CO3^2-') || 0.0;
        if (availCO3 > 1e-6 && availH > 1e-6) {
            const reactCO3 = Math.min(availCO3, availH / 2.0);
            if (reactCO3 > 1e-6) {
                ContainerIonPool.addIonMoles(vessel, 'CO3^2-', -reactCO3);
                ContainerIonPool.addIonMoles(vessel, 'H+', -reactCO3 * 2.0);
                availH -= reactCO3 * 2.0;
                ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactCO3);

                const co2Def = MaterialRegistry.get('carbon_dioxide_gas');
                const co2Mass_g = reactCO3 * co2Def.molar_mass;
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - co2Mass_g);
                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', reactCO3);

                events.push({
                    rule: 'Kural 4 (Karbonat + Asit)',
                    type: 'CARBONATE_GAS',
                    text: `CO₃²⁻ + 2H⁺ → H₂O(s) + CO₂(g) (Köpürerek karbondioksit gazı çıkışı).`
                });
            }
        }

        // 4.B: Çözeltideki HCO3- + H+ -> H2O + CO2(g)
        const availHCO3 = vessel.ion_pool.get('HCO3-') || 0.0;
        if (availHCO3 > 1e-6 && availH > 1e-6) {
            const reactHCO3 = Math.min(availHCO3, availH);
            if (reactHCO3 > 1e-6) {
                ContainerIonPool.addIonMoles(vessel, 'HCO3-', -reactHCO3);
                ContainerIonPool.addIonMoles(vessel, 'H+', -reactHCO3);
                availH -= reactHCO3;
                ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactHCO3);

                const co2Def = MaterialRegistry.get('carbon_dioxide_gas');
                const co2Mass_g = reactHCO3 * co2Def.molar_mass;
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - co2Mass_g);
                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', reactHCO3);

                events.push({
                    rule: 'Kural 4 (Bikarbonat + Asit)',
                    type: 'BICARBONATE_GAS',
                    text: `HCO₃⁻ + H⁺ → H₂O(s) + CO₂(g) (Bikarbonat asitle CO₂ gazı çıkardı).`
                });
            }
        }

        // 4.C: Çözeltideki SO3^2- + 2H+ -> H2O + SO2(g)
        const availSO3 = vessel.ion_pool.get('SO3^2-') || 0.0;
        if (availSO3 > 1e-6 && availH > 1e-6) {
            const reactSO3 = Math.min(availSO3, availH / 2.0);
            if (reactSO3 > 1e-6) {
                ContainerIonPool.addIonMoles(vessel, 'SO3^2-', -reactSO3);
                ContainerIonPool.addIonMoles(vessel, 'H+', -reactSO3 * 2.0);
                availH -= reactSO3 * 2.0;
                ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactSO3);

                const so2Def = MaterialRegistry.get('sulfur_dioxide_gas');
                const so2Mass_g = reactSO3 * so2Def.molar_mass;
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - so2Mass_g);
                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'sulfur_dioxide_gas', reactSO3);

                events.push({
                    rule: 'Kural 4 (Sülfit + Asit)',
                    type: 'SULFITE_GAS',
                    text: `SO₃²⁻ + 2H⁺ → H₂O(s) + SO₂(g) (Kükürt dioksit gazı çıkışı).`
                });
            }
        }

        // 4.D: Dipteki Çözünmeyen Katı Karbonatlar (CaCO3, MgCO3, Ag2CO3) + 2H+ -> M^n+ + H2O + CO2(g)
        if (availH > 1e-5) {
            for (const [solidId, solidMoles] of [...vessel.solids_pool.entries()]) {
                if (solidMoles <= 1e-6 || availH <= 1e-6) continue;
                const def = MaterialRegistry.get(solidId);
                if (!def || !def.tags.includes('carbonate')) continue;

                const reactSolid = Math.min(solidMoles, availH / 2.0, Math.max(0.02, 0.35 * dt));
                if (reactSolid > 1e-6) {
                    const consumedMass_g = reactSolid * def.molar_mass;
                    ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactSolid);
                    ContainerIonPool.addIonMoles(vessel, 'H+', -reactSolid * 2.0);
                    availH -= reactSolid * 2.0;

                    if (def.dissociation && def.dissociation.cations) {
                        for (const c of def.dissociation.cations) {
                            ContainerIonPool.addIonMoles(vessel, c.ion, reactSolid * c.count);
                        }
                    }
                    ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactSolid);
                    vessel.solution_mass_g += consumedMass_g;

                    const co2Def = MaterialRegistry.get('carbon_dioxide_gas');
                    const co2Mass_g = reactSolid * co2Def.molar_mass;
                    vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - co2Mass_g);
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', reactSolid);

                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactSolid * 18.0);

                    events.push({
                        rule: 'Kural 4 (Katı Karbonat + Asit)',
                        type: 'SOLID_CARBONATE_ACID',
                        text: `${def.formula}(k) + 2H⁺ → Çözünmüş Tuz + H₂O(s) + CO₂(g) (Katı karbonat asitte köpürerek çözündü).`
                    });
                }
            }
        }
    }

    /**
     * Kural 5 (Genişletilmiş):
     * - Oksit Sınıflandırma Matematiği (`neutral_oxide`, `amphoteric_oxide`, `acidic_oxide`, `basic_oxide`)
     * - Cam Asidi Kuralı (`silicate` SiO2 + `fluoride_source` HF/F-)
     * - Genişletilmiş 9+ Çiftlik Ksp Çökelme Matrisi (`PbI2`, `AgCl`, `AgBr`, `AgI`, `BaSO4`, `CaCO3`, `Cu(OH)2`, `Fe(OH)3`, `Fe(OH)2`)
     */
    function solveOxideAndPrecipitationRules(vessel, dt, events) {
        const currentPH = computeInstantPH(vessel);

        // --- 5.A: Cam Asidi Kuralı (SiO2 + 6HF / 6F- + 4H+ -> SiF6^2- + 2H2O) ---
        const sio2Moles = vessel.solids_pool.get('silicon_dioxide') || 0.0;
        if (sio2Moles > 1e-6) {
            const availF = vessel.ion_pool.get('F-') || 0.0;
            const availHF = (vessel.weak_electrolytes_pool.get('hf_acid') || 0.0) + (vessel.weak_electrolytes_pool.get('hydrofluoric_acid') || 0.0);
            const totalFluoride = availF + availHF;

            if (totalFluoride > 1e-5) {
                const reactSiO2 = Math.min(sio2Moles, totalFluoride / 6.0, Math.max(0.015, 0.25 * dt));
                if (reactSiO2 > 1e-6) {
                    const consumedMass_g = reactSiO2 * 60.08;
                    ContainerIonPool.addPoolMoles(vessel.solids_pool, 'silicon_dioxide', -reactSiO2);
                    let fNeeded = reactSiO2 * 6.0;
                    const fromHF = Math.min(availHF, fNeeded);
                    if (fromHF > 0) {
                        ContainerIonPool.addPoolMoles(vessel.weak_electrolytes_pool, 'hf_acid', -fromHF);
                        ContainerIonPool.addPoolMoles(vessel.weak_electrolytes_pool, 'hydrofluoric_acid', -fromHF);
                        fNeeded -= fromHF;
                    }
                    if (fNeeded > 0) {
                        ContainerIonPool.addIonMoles(vessel, 'F-', -fNeeded);
                        ContainerIonPool.addIonMoles(vessel, 'H+', -Math.min(vessel.ion_pool.get('H+') || 0, fNeeded));
                    }
                    ContainerIonPool.addIonMoles(vessel, 'SiF6^2-', reactSiO2);
                    ContainerIonPool.addIonMoles(vessel, 'H+', reactSiO2 * 2.0);
                    ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactSiO2 * 2.0);
                    vessel.solution_mass_g += consumedMass_g;

                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactSiO2 * 95.0);
                    events.push({
                        rule: 'Cam Asidi Kuralı (SiO₂ + HF)',
                        type: 'SILICATE_HF_DISSOLUTION',
                        text: `SiO₂(k) + 6HF(suda) → SiF₆²⁻(suda) + 2H⁺ + 2H₂O (Kuvars/Cam yalnızca Hidroflorik Asit ile çözündü!).`
                    });
                }
            } else if ((vessel.ion_pool.get('H+') || 0) > 1e-4 || (vessel.ion_pool.get('OH-') || 0) > 1e-4) {
                if (!vessel._warned_sio2) {
                    vessel._warned_sio2 = true;
                    events.push({
                        rule: 'Cam Asidi Kuralı (SiO₂ Kısıtı)',
                        type: 'NO_REACTION_SILICATE',
                        text: `SiO₂ (Kum/Kuvars) kral suyu dahil hiçbir asit veya bazla tepkime vermez; yalnızca Cam Asidi (HF) ile çözünür.`
                    });
                }
            }
        }

        // --- 5.B: Amfoter Oksit ve Amfoter Hidroksitler (Al2O3, ZnO, Al(OH)3, Zn(OH)2) ---
        for (const [solidId, solidMoles] of [...vessel.solids_pool.entries()]) {
            if (solidMoles <= 1e-6) continue;
            const def = MaterialRegistry.get(solidId);
            if (!def || !def.tags.includes('amphoteric_oxide')) continue;

            const availH = vessel.ion_pool.get('H+') || 0.0;
            const availOH = vessel.ion_pool.get('OH-') || 0.0;
            const isAluminum = solidId.includes('aluminum');

            // Asitle tepkime (pH < 5.0): Al2O3 + 6H+ -> 2Al^3+ + 3H2O | ZnO + 2H+ -> Zn^2+ + H2O
            if (availH > 1e-5 && (currentPH === null || currentPH < 5.0)) {
                const hPerMol = solidId === 'aluminum_oxide' ? 6.0 : (solidId === 'aluminum_hydroxide' ? 3.0 : 2.0);
                const catCount = solidId === 'aluminum_oxide' ? 2.0 : 1.0;
                const h2oCount = solidId === 'aluminum_oxide' || solidId === 'aluminum_hydroxide' ? 3.0 : (solidId === 'zinc_hydroxide' ? 2.0 : 1.0);
                const targetCat = isAluminum ? 'Al^3+' : 'Zn^2+';

                const reactMoles = Math.min(solidMoles, availH / hPerMol, Math.max(0.015, 0.30 * dt));
                if (reactMoles > 1e-6) {
                    const consumedMass_g = reactMoles * def.molar_mass;
                    ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                    ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * hPerMol);
                    ContainerIonPool.addIonMoles(vessel, targetCat, reactMoles * catCount);
                    ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles * h2oCount);
                    vessel.solution_mass_g += consumedMass_g;

                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 45.0);
                    events.push({
                        rule: 'Oksit Matematiği (Amfoter + Asit)',
                        type: 'AMPHOTERIC_OXIDE_ACID',
                        text: `${def.formula}(k) + ${hPerMol}H⁺ → ${catCount > 1 ? catCount : ''}${targetCat}(suda) + ${h2oCount}H₂O (Amfoter katı asitte çözündü).`
                    });
                    continue;
                }
            }

            // Kuvvetli bazla tepkime (pH >= 12.5): Al2O3 + 2OH- -> 2AlO2- + H2O | ZnO + 2OH- -> ZnO2^2- + H2O
            if (availOH > 1e-5 && (currentPH !== null && currentPH >= 12.5)) {
                const ohPerMol = solidId === 'aluminum_hydroxide' ? 1.0 : 2.0;
                const complexCount = solidId === 'aluminum_oxide' ? 2.0 : 1.0;
                const targetComplex = isAluminum ? 'AlO2-' : 'ZnO2^2-';

                const reactMoles = Math.min(solidMoles, availOH / ohPerMol, Math.max(0.015, 0.28 * dt));
                if (reactMoles > 1e-6) {
                    const consumedMass_g = reactMoles * def.molar_mass;
                    ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                    ContainerIonPool.addIonMoles(vessel, 'OH-', -reactMoles * ohPerMol);
                    ContainerIonPool.addIonMoles(vessel, targetComplex, reactMoles * complexCount);
                    ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles);
                    vessel.solution_mass_g += consumedMass_g;

                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 38.0);
                    events.push({
                        rule: 'Oksit Matematiği (Amfoter + Kuvvetli Baz)',
                        type: 'AMPHOTERIC_OXIDE_BASE',
                        text: `${def.formula}(k) + ${ohPerMol}OH⁻ → ${complexCount > 1 ? complexCount : ''}${targetComplex}(suda) + H₂O (Amfoter katı kuvvetli bazda çözündü).`
                    });
                    continue;
                }
            }
        }

        // --- 5.C: Bazik Oksitler (CaO, Na2O, MgO, Fe2O3) ve Çözünmeyen Bazik Hidroksitlerin (Cu(OH)2, Fe(OH)3, Fe(OH)2) Tepkimeleri ---
        for (const [solidId, solidMoles] of [...vessel.solids_pool.entries()]) {
            if (solidMoles <= 1e-6) continue;
            const def = MaterialRegistry.get(solidId);
            if (!def) continue;

            // 1) Suyla hidratlaşabilen bazik oksitler (CaO, Na2O, MgO)
            if (def.tags.includes('basic_oxide') && def.hydration_reaction) {
                const waterMoles = vessel.liquids_pool.get('pure_water') || 0.0;
                if (waterMoles > 1e-5 || vessel.liquid_volume_L > 0.001) {
                    const rate = solidId === 'magnesium_oxide' ? 0.12 : 0.45;
                    const reactMoles = Math.min(solidMoles, Math.max(0.02, rate * dt));
                    if (reactMoles > 1e-6) {
                        const consumedMass_g = reactMoles * def.molar_mass;
                        ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                        if (waterMoles > 0) {
                            ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', -reactMoles);
                        }
                        vessel.solution_mass_g += consumedMass_g;

                        const catCount = def.hydration_reaction.cation_count || 1;
                        const ohCount = def.hydration_reaction.oh_count || 2;
                        ContainerIonPool.addIonMoles(vessel, def.hydration_reaction.target_cation, reactMoles * catCount);
                        ContainerIonPool.addIonMoles(vessel, 'OH-', reactMoles * ohCount);

                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * (def.enthalpy_factor || 63.7));
                        events.push({
                            rule: 'Oksit Matematiği (Bazik Oksit + Su)',
                            type: 'BASIC_OXIDE_HYDRATION',
                            text: `${def.formula}(k) + H₂O(s) → ${catCount > 1 ? catCount : ''}${def.hydration_reaction.target_cation} + ${ohCount}OH⁻ + Isı.`
                        });
                        continue;
                    }
                }
            }

            // 2) Suda çözünmeyen bazik oksit (Fe2O3) veya bazik hidroksitlerin (Fe(OH)3, Fe(OH)2, Cu(OH)2, Mg(OH)2) asitle (H+) çözünmesi
            const availH = vessel.ion_pool.get('H+') || 0.0;
            if (availH > 1e-5 && (def.tags.includes('basic_oxide') || (def.tags.includes('base') && def.tags.includes('insoluble')))) {
                let targetCat = 'Fe^3+';
                let catCount = 1;
                let hNeeded = 2;
                let h2oCount = 2;

                if (def.acid_reaction) {
                    targetCat = def.acid_reaction.target_cation;
                    catCount = def.acid_reaction.cation_count;
                    hNeeded = def.acid_reaction.h_needed;
                    h2oCount = def.acid_reaction.h2o_produced;
                } else if (def.dissociation && def.dissociation.cations && def.dissociation.cations.length > 0) {
                    targetCat = def.dissociation.cations[0].ion;
                    catCount = def.dissociation.cations[0].count;
                    hNeeded = (def.dissociation.anions[0] || { count: 2 }).count;
                    h2oCount = hNeeded;
                }

                const reactMoles = Math.min(solidMoles, availH / hNeeded, Math.max(0.015, 0.35 * dt));
                if (reactMoles > 1e-6) {
                    const consumedMass_g = reactMoles * def.molar_mass;
                    ContainerIonPool.addPoolMoles(vessel.solids_pool, solidId, -reactMoles);
                    ContainerIonPool.addIonMoles(vessel, 'H+', -reactMoles * hNeeded);
                    ContainerIonPool.addIonMoles(vessel, targetCat, reactMoles * catCount);
                    ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactMoles * h2oCount);
                    vessel.solution_mass_g += consumedMass_g;

                    ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactMoles * 42.0);
                    events.push({
                        rule: 'Oksit/Bazik Katı + Asit Nötrleşmesi',
                        type: 'BASIC_SOLID_ACID',
                        text: `${def.formula}(k) + ${hNeeded}H⁺ → ${catCount > 1 ? catCount : ''}${targetCat}(suda) + ${h2oCount}H₂O.`
                    });
                }
            }
        }

        // --- 5.D: Gaz Fazı Oksit Matematiği (`neutral_oxide` vs `acidic_oxide` vs `Cl2`) ---
        for (const [gasId, gasMoles] of [...vessel.gases_pool.entries()]) {
            if (gasMoles <= 1e-6) continue;
            const gasDef = MaterialRegistry.get(gasId);
            if (!gasDef) continue;

            // 1) Nötr Oksitler (CO, NO, N2O): Su, asit ve bazlarla KESİNLİKLE tepkimeye girmez.
            // Ancak NO (Azot monoksit) havada/O2 varlığında anında NO2'ye dönüşür: NO + 1/2 O2 -> NO2
            if (gasDef.tags.includes('neutral_oxide')) {
                if (gasId === 'nitric_oxide_gas') {
                    const reactNO = Math.min(gasMoles, Math.max(0.02, 0.50 * dt));
                    if (reactNO > 1e-6) {
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'nitric_oxide_gas', -reactNO);
                        const availO2 = vessel.gases_pool.get('oxygen_gas') || 0.0;
                        if (availO2 > 0) {
                            ContainerIonPool.addPoolMoles(vessel.gases_pool, 'oxygen_gas', -Math.min(availO2, reactNO * 0.5));
                        }
                        ContainerIonPool.addPoolMoles(vessel.gases_pool, 'nitrogen_dioxide_gas', reactNO);
                        events.push({
                            rule: 'Oksit Matematiği (Nötr Oksit Yükseltgenmesi)',
                            type: 'NO_TO_NO2',
                            text: `2NO(g) + O₂(g) → 2NO₂(g) (Renksiz nötr NO gazı havadaki oksijenle kızıl-kahve NO₂ gazına dönüştü).`
                        });
                    }
                }
                continue;
            }

            // 2) Asidik Oksit Gazları (SO2, SO3, CO2, NO2) + Su veya Baz (OH-)
            if (gasDef.tags.includes('acidic_oxide') && gasDef.acidic_gas_reaction && vessel.liquid_volume_L > 0.0005) {
                const rxn = gasDef.acidic_gas_reaction;
                const availOH = vessel.ion_pool.get('OH-') || 0.0;
                const absorbRate = rxn.strong ? 0.55 : (availOH > 1e-5 ? 0.45 : 0.25);
                const reactGas = Math.min(gasMoles, Math.max(0.015, absorbRate * dt));

                if (reactGas > 1e-5) {
                    const gasMass_g = reactGas * gasDef.molar_mass;
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, gasId, -reactGas);
                    vessel.solution_mass_g += gasMass_g;

                    if (availOH >= reactGas * rxn.h_count) {
                        // Doğrudan bazla tuz + su oluşumu
                        ContainerIonPool.addIonMoles(vessel, 'OH-', -reactGas * rxn.h_count);
                        ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', reactGas);
                        if (rxn.secondary_anion) {
                            ContainerIonPool.addIonMoles(vessel, rxn.anion, reactGas * 0.5);
                            ContainerIonPool.addIonMoles(vessel, rxn.secondary_anion, reactGas * 0.5);
                        } else {
                            ContainerIonPool.addIonMoles(vessel, rxn.anion, reactGas);
                        }
                    } else {
                        // Suyla asit iyonları salınımı
                        ContainerIonPool.addIonMoles(vessel, 'H+', reactGas * rxn.h_count);
                        if (rxn.secondary_anion) {
                            ContainerIonPool.addIonMoles(vessel, rxn.anion, reactGas * 0.5);
                            ContainerIonPool.addIonMoles(vessel, rxn.secondary_anion, reactGas * 0.5);
                        } else {
                            ContainerIonPool.addIonMoles(vessel, rxn.anion, reactGas);
                        }
                    }

                    if (gasDef.enthalpy_factor) {
                        ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, reactGas * gasDef.enthalpy_factor);
                    }

                    events.push({
                        rule: 'Oksit Matematiği (Asidik Oksit + Su/Baz)',
                        type: 'ACIDIC_OXIDE_HYDRATION',
                        text: `${gasDef.formula}(g) + H₂O → ${rxn.h_count}H⁺ + ${rxn.anion}(suda) (Asidik oksit çözeltiye asit iyonlarını saldı).`
                    });
                }
            }

            // 3) Klor Gazı (Cl2) + Su -> H+ + Cl- + HClO
            if (gasId === 'chlorine_gas' && vessel.liquid_volume_L > 0.0005) {
                const reactCl2 = Math.min(gasMoles, Math.max(0.015, 0.30 * dt));
                if (reactCl2 > 1e-5) {
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'chlorine_gas', -reactCl2);
                    vessel.solution_mass_g += reactCl2 * gasDef.molar_mass;
                    ContainerIonPool.addIonMoles(vessel, 'H+', reactCl2);
                    ContainerIonPool.addIonMoles(vessel, 'Cl-', reactCl2);
                    ContainerIonPool.addIonMoles(vessel, 'ClO-', reactCl2 * 0.1);
                    ContainerIonPool.addPoolMoles(vessel.weak_electrolytes_pool, 'hypochlorous_acid', reactCl2 * 0.9);
                    events.push({
                        rule: 'Halojen Disproporsiyonlaşması (Cl₂ + H₂O)',
                        type: 'CHLORINE_WATER',
                        text: `Cl₂(g) + H₂O ⇌ H⁺ + Cl⁻ + HClO(suda).`
                    });
                }
            }
        }

        // Tekrar H+ + OH- nötrleşmesini çalıştır (oksitlerden gelen H+ veya OH- varsa önce nötrleşsin)
        solveAcidBaseNeutralization(vessel, events);

        // --- 5.E: Genişletilmiş Ksp Çökelme Matrisi (9+ Çökelti Çifti) ---
        for (const rule of MaterialRegistry.getPrecipitateRules()) {
            const availCat = vessel.ion_pool.get(rule.cation) || 0.0;
            const availAn = vessel.ion_pool.get(rule.anion) || 0.0;
            if (availCat <= 1e-5 || availAn <= 1e-5) continue;

            // Hidroksit çökeltileri (Cu(OH)2, Fe(OH)3, Fe(OH)2) için ortamda asit (H+) kalmamış olması gerekir
            if (rule.anion === 'OH-' && (vessel.ion_pool.get('H+') || 0) > 1e-4) continue;

            const cCount = rule.cationStoich || rule.c_count || 1;
            const aCount = rule.anionStoich || rule.a_count || 1;
            const precipId = rule.solidId || rule.precipitate_id;

            const maxPrecip = Math.min(availCat / cCount, availAn / aCount);
            if (maxPrecip > 1e-5) {
                ContainerIonPool.addIonMoles(vessel, rule.cation, -maxPrecip * cCount);
                ContainerIonPool.addIonMoles(vessel, rule.anion, -maxPrecip * aCount);
                ContainerIonPool.addPoolMoles(vessel.solids_pool, precipId, maxPrecip);

                const precipDef = MaterialRegistry.get(precipId);
                const precipMass_g = maxPrecip * (precipDef ? precipDef.molar_mass : 100.0);
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - precipMass_g);
                vessel.turbidity = Math.min(1.0, (vessel.turbidity || 0) + 0.65);

                events.push({
                    rule: 'Kural 5.1 (Ksp Çökelme Matrisi)',
                    type: 'PRECIPITATION',
                    text: `${cCount > 1 ? cCount : ''}${rule.cation} + ${aCount > 1 ? aCount : ''}${rule.anion} → ${rule.formula}↓ (${rule.desc}).`
                });
            }
        }
    }

    /**
     * Kural 6: Stokiyometrik Yanma (H2, Alkoller, CH4, C2H2, CO, Mg) ve CO2 Boğma Etkisi
     */
    function solveCombustion(vessel, dt, events) {
        const co2Moles = vessel.gases_pool.get('carbon_dioxide_gas') || 0.0;
        const o2Moles = vessel.gases_pool.get('oxygen_gas') || 0.0;

        if (co2Moles > 0.008 && co2Moles > o2Moles * 1.5 && vessel.flameTimer > 0) {
            vessel.flameTimer = 0;
            events.push({
                rule: 'Kural 6.2 (CO₂ Boğma Etkisi)',
                type: 'FIRE_SUPPRESSED',
                text: `Ağır CO₂(g) tabakası oksijen temasını kesti ve alevi söndürdü.`
            });
            return;
        }

        const temp = vessel.temperature_C;

        // 1) Gaz yakıtlar (H2, CH4, C2H2, CO, C2H5OH(g))
        for (const [gasId, moles] of [...vessel.gases_pool.entries()]) {
            if (moles <= 1e-5) continue;
            const def = MaterialRegistry.get(gasId);
            if (!def || !def.flammability || def.flammability <= 0) continue;

            const ignTemp = def.ignition_temp || 400.0;
            if (temp >= ignTemp || vessel.flameTimer > 0) {
                const burnMoles = Math.min(moles, Math.max(0.015, 0.45 * dt));
                ContainerIonPool.addPoolMoles(vessel.gases_pool, gasId, -burnMoles);
                if (o2Moles > 0) {
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'oxygen_gas', -Math.min(o2Moles, burnMoles));
                }

                if (gasId === 'hydrogen_gas') {
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'water_vapor', burnMoles);
                } else if (gasId === 'carbon_monoxide_gas') {
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', burnMoles);
                } else {
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', burnMoles);
                    ContainerIonPool.addPoolMoles(vessel.gases_pool, 'water_vapor', burnMoles);
                }

                vessel.flameTimer = Math.max(vessel.flameTimer || 0, 2.5);
                ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, burnMoles * (def.enthalpy_factor || 286.0) * 0.25);

                events.push({
                    rule: 'Kural 6.1 (Gaz Fazı Yanma)',
                    type: 'GAS_COMBUSTION',
                    text: `${def.formula}(g) + O₂(g) → ${gasId === 'hydrogen_gas' ? 'H₂O(g)' : (gasId === 'carbon_monoxide_gas' ? 'CO₂(g)' : 'CO₂(g) + H₂O(g)')} + Alev/Isı.`
                });
            }
        }

        // 2) Sıvı organik yakıtlar (Metanol, Etanol, Propanol, İzopropanol, Bütanol vb.)
        for (const [liqId, liqMoles] of [...vessel.liquids_pool.entries()]) {
            if (liqMoles <= 1e-5) continue;
            const def = MaterialRegistry.get(liqId);
            if (!def || !def.flammability || def.flammability <= 0) continue;

            const ignTemp = def.ignition_temp || 365.0;
            if (temp >= ignTemp || vessel.flameTimer > 0) {
                const burnMoles = Math.min(liqMoles, Math.max(0.01, 0.20 * dt));
                const burnedMass_g = burnMoles * def.molar_mass;
                const burnedVol_L = (burnedMass_g / Math.max(0.5, def.density)) / 1000.0;

                ContainerIonPool.addPoolMoles(vessel.liquids_pool, liqId, -burnMoles);
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - burnedMass_g);
                vessel.liquid_volume_L = Math.max(0, vessel.liquid_volume_L - burnedVol_L);

                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'carbon_dioxide_gas', burnMoles * 2.0);
                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'water_vapor', burnMoles * 2.0);

                vessel.flameTimer = Math.max(vessel.flameTimer || 0, 3.0);
                ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, burnMoles * (def.enthalpy_factor || 1000.0) * 0.12);

                events.push({
                    rule: 'Kural 6.1 (Organik Alkol Yanması)',
                    type: 'ALCOHOL_COMBUSTION',
                    text: `${def.formula}(s) + O₂(g) → CO₂(g) + H₂O(g) + Isı.`
                });
            }
        }

        // 3) Magnezyum Şerit Yanması (Mg + 1/2 O2 -> MgO)
        const mgMoles = vessel.solids_pool.get('magnesium_metal') || 0.0;
        if (mgMoles > 1e-5) {
            const mgDef = MaterialRegistry.get('magnesium_metal');
            if (temp >= mgDef.ignition_temp || vessel.flameTimer > 0) {
                const burnMg = Math.min(mgMoles, Math.max(0.01, 0.22 * dt));
                ContainerIonPool.addPoolMoles(vessel.solids_pool, 'magnesium_metal', -burnMg);
                ContainerIonPool.addPoolMoles(vessel.solids_pool, 'magnesium_oxide', burnMg);
                vessel.flameTimer = Math.max(vessel.flameTimer || 0, 2.5);
                ThermodynamicsAndPhaseSolver.addReactionHeat(vessel, burnMg * 120.0);

                events.push({
                    rule: 'Kural 6.1 (Metal Yanması)',
                    type: 'MG_COMBUSTION',
                    text: `2Mg(k) + O₂(g) → 2MgO(k) + Parlak Beyaz Alev.`
                });
            }
        }
    }

    function solveEquilibrium(vessel, dt = 0.15) {
        ContainerIonPool.ensureContainerState(vessel);
        const events = [];

        solveAcidBaseNeutralization(vessel, events);
        solveElectrochemicalRedox(vessel, dt, events);
        solveCarbonateAcidEquilibrium(vessel, dt, events);
        solveOxideAndPrecipitationRules(vessel, dt, events);
        solveCombustion(vessel, dt, events);

        ThermodynamicsAndPhaseSolver.recalculateTotalMass(vessel);
        ContainerIonPool.syncLegacyContents(vessel);
        return events;
    }

    return Object.freeze({
        computeInstantPH,
        solveEquilibrium,
        stepReactions: solveEquilibrium
    });
})();


// ============================================================================
// 4. KATMAN: ThermodynamicsAndPhaseSolver (Kalorimetri, Hal Değişimi ve Kütle Korunumu)
// ============================================================================
const ThermodynamicsAndPhaseSolver = (() => {

    function recalculateTotalMass(vessel) {
        ContainerIonPool.ensureContainerState(vessel);
        let solidsMass_g = 0.0;
        for (const [solidId, moles] of vessel.solids_pool.entries()) {
            if (moles <= 1e-7) continue;
            const def = MaterialRegistry.get(solidId);
            if (def) solidsMass_g += moles * def.molar_mass;
        }
        vessel.solution_mass_g = Math.max(0.0, vessel.solution_mass_g);
        vessel.oil_mass_g = Math.max(0.0, vessel.oil_mass_g || 0.0);
        vessel.total_mass_g = vessel.solution_mass_g + vessel.oil_mass_g + solidsMass_g;
        return vessel.total_mass_g;
    }

    function addReactionHeat(vessel, heat_kJ) {
        if (!Number.isFinite(heat_kJ) || Math.abs(heat_kJ) <= 1e-6) return;
        recalculateTotalMass(vessel);
        const effMass_g = Math.max(15.0, vessel.total_mass_g);
        const heat_J = heat_kJ * 1000.0;
        const deltaT = heat_J / (effMass_g * ENGINE_CONSTANTS.WATER_SPECIFIC_HEAT);
        vessel.temperature_C = Math.max(-20.0, Math.min(1200.0, vessel.temperature_C + deltaT));
        vessel.temperature = vessel.temperature_C;
    }

    function stepThermodynamics(vessel, dt = 0.15, externalHeatPower = 0) {
        ContainerIonPool.ensureContainerState(vessel);
        const events = [];

        if (externalHeatPower > 0) {
            const effMass = Math.max(25.0, vessel.total_mass_g);
            const dT_heat = (externalHeatPower * 12.0 * dt) / (effMass * ENGINE_CONSTANTS.WATER_SPECIFIC_HEAT);
            vessel.temperature_C = Math.min(950.0, vessel.temperature_C + dT_heat);
        } else {
            const diff = ENGINE_CONSTANTS.AMBIENT_TEMP - vessel.temperature_C;
            vessel.temperature_C += diff * 0.14 * dt;
        }
        vessel.temperature = vessel.temperature_C;

        if (vessel.flameTimer > 0) {
            vessel.flameTimer = Math.max(0, vessel.flameTimer - dt);
        }
        if (vessel.turbidity > 0) {
            vessel.turbidity = Math.max(0, vessel.turbidity - 0.03 * dt);
        }

        // Hidrojen Peroksit (H2O2) ısıl ayrışması (T >= 60°C -> H2O + 1/2 O2(g))
        const h2o2Moles = vessel.liquids_pool.get('hydrogen_peroxide') || 0.0;
        if (h2o2Moles > 1e-5 && vessel.temperature_C >= 60.0) {
            const decompMoles = Math.min(h2o2Moles, Math.max(0.01, 0.18 * dt));
            ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'hydrogen_peroxide', -decompMoles);
            ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', decompMoles);
            const o2Moles = decompMoles * 0.5;
            const o2Mass = o2Moles * 32.00;
            vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - o2Mass);
            ContainerIonPool.addPoolMoles(vessel.gases_pool, 'oxygen_gas', o2Moles);
            events.push({
                rule: 'Kural 7 (Termal Ayrışma)',
                type: 'H2O2_DECOMP',
                text: `2H₂O₂(suda) → 2H₂O(s) + O₂(g) (Oksijenli su ısıyla oksijen gazı çıkararak ayrışıyor).`
            });
        }

        // Uçucu Alkollerin Kaynaması (T >= boiling_point)
        for (const [liqId, liqMoles] of [...vessel.liquids_pool.entries()]) {
            if (liqId === 'pure_water' || liqId === 'heavy_water' || liqId === 'olive_oil' || liqMoles <= 1e-5) continue;
            const def = MaterialRegistry.get(liqId);
            if (!def || !def.boiling_point) continue;
            if (vessel.temperature_C >= def.boiling_point) {
                vessel.temperature_C = Math.min(vessel.temperature_C, def.boiling_point);
                vessel.temperature = vessel.temperature_C;
                const boilMoles = Math.min(liqMoles, Math.max(0.008, 0.12 * dt));
                const boilMass_g = boilMoles * def.molar_mass;
                const boilVol_L = (boilMass_g / Math.max(0.6, def.density)) / 1000.0;
                ContainerIonPool.addPoolMoles(vessel.liquids_pool, liqId, -boilMoles);
                vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - boilMass_g);
                vessel.liquid_volume_L = Math.max(0, vessel.liquid_volume_L - boilVol_L);
                ContainerIonPool.addPoolMoles(vessel.gases_pool, 'ethanol_vapor', boilMoles);
                events.push({
                    rule: 'Kural 7 (Hal Değişimi)',
                    type: 'ALCOHOL_BOIL',
                    text: `${def.name} (${def.formula}) kaynama noktasına (${def.boiling_point}°C) ulaştı ve buharlaşıyor.`
                });
            }
        }

        // Suyun / Çözeltinin Kaynaması (T >= 100.0°C — faz değişimi süresince sıcaklık 100°C'de sabitlenir)
        if (vessel.liquid_volume_L > 0.001 && vessel.temperature_C >= 100.0) {
            vessel.temperature_C = 100.0;
            vessel.temperature = 100.0;
            const boilMoles = Math.min(vessel.liquid_volume_L * 55.5, 0.14 * dt);
            const boilMass_g = boilMoles * 18.015;
            const boilVol_L = boilMass_g / 1000.0;

            vessel.solution_mass_g = Math.max(0, vessel.solution_mass_g - boilMass_g);
            vessel.liquid_volume_L = Math.max(0, vessel.liquid_volume_L - boilVol_L);
            if ((vessel.liquids_pool.get('pure_water') || 0) > 0) {
                ContainerIonPool.addPoolMoles(vessel.liquids_pool, 'pure_water', -boilMoles);
            }
            ContainerIonPool.addPoolMoles(vessel.gases_pool, 'water_vapor', boilMoles);
            events.push({
                rule: 'Kural 7 (Hal Değişimi)',
                type: 'WATER_BOIL',
                text: `Çözelti kaynama noktasına (100°C) ulaştı; su buharı (H₂O(g)) ayrılıyor.`
            });
        }

        // Açık kaptaki gazların özkütleye göre uçması
        for (const [gasId, moles] of [...vessel.gases_pool.entries()]) {
            const def = MaterialRegistry.get(gasId);
            if (!def) continue;
            // Nötr oksitlerden NO havada hemen NO2'ye dönüşeceği için solveEquilibrium'da işlenir
            const isLight = def.density < ENGINE_CONSTANTS.AIR_DENSITY;
            const escapeRate = isLight ? (0.45 * dt) : (0.18 * dt);
            const escaped = Math.max(0.0003 * dt, moles * escapeRate);
            ContainerIonPool.addPoolMoles(vessel.gases_pool, gasId, -escaped);
        }

        recalculateTotalMass(vessel);
        ContainerIonPool.syncLegacyContents(vessel);
        return events;
    }

    return Object.freeze({
        recalculateTotalMass,
        addReactionHeat,
        stepThermodynamics,
        stepHeatTransfer: stepThermodynamics,
        addOrMergeMaterial: (vessel, instance) => {
            if (!vessel || !instance) return;
            const def = MaterialRegistry.get(instance.id);
            const amt = def && def.state === MaterialState.SOLID ? instance.mass : instance.volume;
            ContainerIonPool.addMaterialToContainer(vessel, instance.id, amt, instance.temperature);
        }
    });
})();

// Global Dışa Aktarım (4 Ana Modül + Geriye Dönük Uyumluluk)
if (typeof window !== 'undefined') {
    window.MaterialState = MaterialState;
    window.MaterialRegistry = MaterialRegistry;
    window.ContainerIonPool = ContainerIonPool;
    window.ChemicalEquilibriumSolver = ChemicalEquilibriumSolver;
    window.ThermodynamicsAndPhaseSolver = ThermodynamicsAndPhaseSolver;
    window.ReactionEngine = ChemicalEquilibriumSolver;
    window.PhysicsEngine = ThermodynamicsAndPhaseSolver;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MaterialState,
        MaterialRegistry,
        ContainerIonPool,
        ChemicalEquilibriumSolver,
        ThermodynamicsAndPhaseSolver
    };
}
