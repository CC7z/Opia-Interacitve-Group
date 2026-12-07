/**
 * @file catalogData.tsx
 * @description 3 Sekmeli (Canlılar 6, Organlar 7, Cihaz/Cam 12) Özgün 2.5D Gradyanlı İkon Kataloğu.
 * - Düzenekler sekmesi ve kopya ikonlar tamamen kaldırıldı.
 * - Canlı ve bitki önizleme ikonları yeni gerçekçi silüetlerle birebir eşleştirildi.
 */

import React from 'react';
import { OrganType, SpecimenSpecies } from '../core/BiologicalEntity.js';
import { BioFormula } from './components/BioFormula.js';
import { CatalogCategory, StationKind, WorkbenchMode } from './workbenchTypes.js';

export type CatalogSpawnAction =
  | { kind: 'SPECIMEN'; species: SpecimenSpecies }
  | { kind: 'ORGAN'; organType: OrganType }
  | { kind: 'STATION'; stationKind: StationKind; plantKind?: 'ELODEA' | 'ONION' | 'PEA' };

export interface CatalogEntry {
  readonly id: string;
  readonly category: CatalogCategory;
  readonly targetMode: WorkbenchMode;
  readonly name: string;
  readonly badgeFormula?: string;
  readonly badgeText?: string;
  readonly keywords: string;
  readonly action: CatalogSpawnAction;
}

export const CATEGORY_META: Record<
  CatalogCategory,
  { shortLabel: string; accentColor: string }
> = {
  ORGANISMS: { shortLabel: 'Canlılar', accentColor: '#15803D' },
  ORGANS: { shortLabel: 'Organlar', accentColor: '#B91C1C' },
  GLASSWARE: { shortLabel: 'Cihaz / Cam', accentColor: '#14532D' },
};

export const CATALOG_ITEMS: readonly CatalogEntry[] = [
  // CANLILAR (6)
  {
    id: 'org_sheep',
    category: 'ORGANISMS',
    targetMode: 'DISSECTION',
    name: 'Koyun',
    badgeText: 'Memeli, 4 Odacık',
    keywords: 'koyun memeli diseksiyon tam canli',
    action: { kind: 'SPECIMEN', species: 'SHEEP' },
  },
  {
    id: 'org_frog',
    category: 'ORGANISMS',
    targetMode: 'DISSECTION',
    name: 'Kurbağa',
    badgeText: 'Amfibi, Refleks',
    keywords: 'kurbaga omurilik refleks diseksiyon',
    action: { kind: 'SPECIMEN', species: 'FROG' },
  },
  {
    id: 'org_fish',
    category: 'ORGANISMS',
    targetMode: 'DISSECTION',
    name: 'Balık',
    badgeText: 'Solungaç, Yüzme',
    keywords: 'balik solungac ters akim yuzme kesesi',
    action: { kind: 'SPECIMEN', species: 'FISH' },
  },
  {
    id: 'org_elodea',
    category: 'ORGANISMS',
    targetMode: 'WET_LAB',
    name: 'Elodea Su Bitkisi',
    badgeFormula: 'O2',
    keywords: 'elodea su bitkisi fotosentez engelmann',
    action: { kind: 'STATION', stationKind: 'PLANT_SPECIMEN', plantKind: 'ELODEA' },
  },
  {
    id: 'org_onion',
    category: 'ORGANISMS',
    targetMode: 'WET_LAB',
    name: 'Soğan',
    badgeText: 'Zar ve Kök Mitoz',
    keywords: 'sogan zari kok ucu mitoz osmoz plazmoliz',
    action: { kind: 'STATION', stationKind: 'PLANT_SPECIMEN', plantKind: 'ONION' },
  },
  {
    id: 'org_pea',
    category: 'ORGANISMS',
    targetMode: 'WET_LAB',
    name: 'Bezelye',
    badgeText: 'Mendel Bakla',
    keywords: 'bezelye mendel genetik bakla tohum',
    action: { kind: 'STATION', stationKind: 'PLANT_SPECIMEN', plantKind: 'PEA' },
  },

  // ORGANLAR (7)
  {
    id: 'organ_heart',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Kalp',
    badgeText: '4 Odacık, BPM',
    keywords: 'kalp adrenalin asetilkolin kapakcik nabiz',
    action: { kind: 'ORGAN', organType: 'HEART' },
  },
  {
    id: 'organ_lung',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Akciğer',
    badgeFormula: 'O2 / CO2',
    keywords: 'akciger diyafram alveol solunum basinc',
    action: { kind: 'ORGAN', organType: 'LUNG' },
  },
  {
    id: 'organ_liver',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Karaciğer',
    badgeFormula: 'H2O2 Katalaz',
    keywords: 'karaciger katalaz safra glikojen hormon',
    action: { kind: 'ORGAN', organType: 'LIVER' },
  },
  {
    id: 'organ_stomach',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Mide',
    badgeFormula: 'HCl + Pepsin',
    keywords: 'mide sindirim protein pepsin asit',
    action: { kind: 'ORGAN', organType: 'STOMACH' },
  },
  {
    id: 'organ_kidney',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Böbrek',
    badgeText: 'Nefron, ADH',
    keywords: 'bobrek nefron suzulme glikoz idrar',
    action: { kind: 'ORGAN', organType: 'KIDNEY' },
  },
  {
    id: 'organ_brain',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Beyin ve Omurilik',
    badgeText: 'Ak / Boz Madde',
    keywords: 'beyin beyincik hayat agaci omurilik kesit',
    action: { kind: 'ORGAN', organType: 'BRAIN' },
  },
  {
    id: 'organ_eye',
    category: 'ORGANS',
    targetMode: 'DISSECTION',
    name: 'Göz',
    badgeText: 'Mercek, Retina',
    keywords: 'goz kornea miyop hipermetrop refleks',
    action: { kind: 'ORGAN', organType: 'EYE' },
  },

  // CİHAZ / CAM (12)
  {
    id: 'glass_beaker',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Beher',
    badgeFormula: 'H2O',
    keywords: 'beher su yuzey gerilimi tarcin deterjan',
    action: { kind: 'STATION', stationKind: 'BEAKER_SURFACE' },
  },
  {
    id: 'glass_tube',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Deney Tüpü',
    badgeText: 'Ayıraç ve Sindirim',
    keywords: 'deney tupu lugol biuret sudan benedict',
    action: { kind: 'STATION', stationKind: 'FOOD_TEST_TUBE' },
  },
  {
    id: 'glass_slide',
    category: 'GLASSWARE',
    targetMode: 'MICROSCOPE',
    name: 'Lam ve Lamel',
    badgeText: 'Preparat',
    keywords: 'lam lamel kan stoma sogan preparat',
    action: { kind: 'STATION', stationKind: 'SLIDE_BLANK' },
  },
  {
    id: 'dev_microscope',
    category: 'GLASSWARE',
    targetMode: 'MICROSCOPE',
    name: 'Optik Mikroskop',
    badgeText: '40x – 1000x',
    keywords: 'mikroskop objektif odak stoma mitoz mayoz',
    action: { kind: 'STATION', stationKind: 'MICROSCOPE_STATION' },
  },
  {
    id: 'dev_stand',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Statif Askı',
    badgeText: 'Refleks Düzeneği',
    keywords: 'statif aski omurilik kurbagasi refleks',
    action: { kind: 'STATION', stationKind: 'REFLEX_STAND' },
  },
  {
    id: 'dev_mortar',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Havan',
    badgeText: 'Doku Ezme',
    keywords: 'havan tokmak karaciger ezme yuzey alani',
    action: { kind: 'STATION', stationKind: 'MORTAR' },
  },
  {
    id: 'dev_heater',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Isıtıcı',
    badgeText: '0 – 100 °C',
    keywords: 'isitici haslama denaturasyon benedict',
    action: { kind: 'STATION', stationKind: 'HEATER' },
  },
  {
    id: 'dev_light',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Renkli Işık Kaynağı',
    badgeText: '410 – 665 nm',
    keywords: 'isik kaynagi mor mavi yesil kirmizi engelmann',
    action: { kind: 'STATION', stationKind: 'LIGHT_SOURCE' },
  },
  {
    id: 'dev_blood_card',
    category: 'GLASSWARE',
    targetMode: 'MICROSCOPE',
    name: 'Kan Grubu Kartı',
    badgeText: 'Anti-A / B / D',
    keywords: 'kan grubu test karti aglutinasyon',
    action: { kind: 'STATION', stationKind: 'BLOOD_TYPING_CARD' },
  },
  {
    id: 'dev_fermentation',
    category: 'GLASSWARE',
    targetMode: 'WET_LAB',
    name: 'Maya Fermantasyonu',
    badgeFormula: 'CO2',
    keywords: 'maya fermantasyon balon solunum seker',
    action: { kind: 'STATION', stationKind: 'FERMENTATION_SETUP' },
  },
  {
    id: 'dev_enzyme_graph',
    category: 'GLASSWARE',
    targetMode: 'MICROSCOPE',
    name: 'Enzim Kinetiği',
    badgeText: 'pH, °C, İnhibitör',
    keywords: 'enzim kinetik sicaklik ph inhibitor grafik',
    action: { kind: 'STATION', stationKind: 'ENZYME_GRAPH' },
  },
  {
    id: 'dev_dna_eco',
    category: 'GLASSWARE',
    targetMode: 'MICROSCOPE',
    name: 'DNA ve Ekosistem',
    badgeText: 'mRNA, Mutasyon',
    keywords: 'dna rna protein mutasyon kodon',
    action: { kind: 'STATION', stationKind: 'DNA_STATION' },
  },
];

export const CatalogSvgIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'org_sheep':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M24,33 L23,44 M29,34 L29,44 M44,34 L45,44 M49,33 L50,44" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20,24 C19,14 28,10 38,11 C49,10 56,16 55,25 C56,33 49,36 38,35 C27,36 19,33 20,24 Z" fill="#EFECE4" stroke="#64748B" strokeWidth="1.4" />
          <path d="M20,20 C16,13 9,12 6,18 C5,23 11,26 17,25 Z" fill="#475569" stroke="#1E293B" strokeWidth="1.2" />
          <ellipse cx="17" cy="14" rx="4.5" ry="2.2" fill="#FFFDF7" />
          <circle cx="11" cy="18" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case 'org_frog':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M22,31 Q10,33 13,42 L20,40 M42,31 Q54,33 51,42 L44,40" fill="none" stroke="#3F6212" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23,20 Q13,18 13,25 M41,20 Q51,18 51,25" fill="none" stroke="#4D7C0F" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="27" rx="11" ry="12" fill="#65A30D" stroke="#365314" strokeWidth="1.3" />
          <path d="M23,18 C22,10 27,7 32,7 C37,7 42,10 41,18 Z" fill="#65A30D" stroke="#365314" strokeWidth="1.2" />
          <circle cx="26" cy="11" r="3" fill="#FACC15" stroke="#365314" strokeWidth="1" />
          <circle cx="38" cy="11" r="3" fill="#FACC15" stroke="#365314" strokeWidth="1" />
          <circle cx="26" cy="11" r="1.4" fill="#0F172A" />
          <circle cx="38" cy="11" r="1.4" fill="#0F172A" />
        </svg>
      );

    case 'org_fish':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M24,15 Q34,6 44,16 Z" fill="#38BDF8" stroke="#075985" strokeWidth="1" />
          <polygon points="48,24 60,12 56,24 60,36" fill="#0284C7" stroke="#075985" strokeWidth="1.1" />
          <path d="M6,24 C12,13 30,11 49,24 C30,37 12,35 6,24 Z" fill="#38BDF8" stroke="#075985" strokeWidth="1.4" />
          <path d="M20,16 Q23,24 20,32" fill="none" stroke="#075985" strokeWidth="1.6" />
          <circle cx="13" cy="22" r="2.2" fill="#0F172A" />
        </svg>
      );

    case 'org_elodea':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="17" y="6" width="30" height="36" rx="5" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.4" />
          <path d="M32,40 L32,12" stroke="#15803D" strokeWidth="2.2" />
          {[16, 24, 32].map((y) => (
            <g key={y}>
              <ellipse cx="25" cy={y} rx="6.5" ry="2.4" fill="#22C55E" transform={`rotate(-18 25 ${y})`} />
              <ellipse cx="39" cy={y} rx="6.5" ry="2.4" fill="#22C55E" transform={`rotate(18 39 ${y})`} />
            </g>
          ))}
          <circle cx="37" cy="10" r="2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" />
        </svg>
      );

    case 'org_onion':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M30,12 Q27,5 29,2 L32,12 L35,3 Q37,6 34,12 Z" fill="#22C55E" />
          <path d="M32,10 C42,18 46,28 44,35 C42,40 37,42 32,42 C27,42 22,40 20,35 C18,28 22,18 32,10 Z" fill="#C084FC" stroke="#581C87" strokeWidth="1.3" />
          <path d="M28,42 L25,47 M32,42 L32,47 M36,42 L39,47" stroke="#B45309" strokeWidth="1.4" />
        </svg>
      );

    case 'org_pea':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M10,24 Q32,42 54,18 Q36,24 10,24 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <circle cx="21" cy="25" r="4.2" fill="#4ADE80" stroke="#14532D" strokeWidth="1" />
          <circle cx="32" cy="27" r="4.2" fill="#4ADE80" stroke="#14532D" strokeWidth="1" />
          <circle cx="43" cy="24" r="4.2" fill="#4ADE80" stroke="#14532D" strokeWidth="1" />
        </svg>
      );

    case 'organ_heart':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="19" y="5" width="6" height="12" rx="2" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1" />
          <path d="M28,15 C28,4 42,3 43,15 L37,15 C36,9 33,9 33,15 Z" fill="#DC2626" stroke="#881337" strokeWidth="1" />
          <path d="M31,5 L31,2 M35,4 L35,1 M39,5 L39,2" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
          <path d="M33,44 C17,34 15,17 26,13 C31,11 33,16 33,16 C33,16 38,12 45,16 C52,21 47,35 33,44 Z" fill="#DC2626" stroke="#881337" strokeWidth="1.3" />
          <ellipse cx="26" cy="22" rx="4" ry="8" fill="#FFFDF9" opacity="0.36" transform="rotate(-18 26 22)" />
        </svg>
      );

    case 'organ_lung':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="29.5" y="4" width="5" height="14" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          <path d="M27,16 C15,16 12,33 17,39 C22,42 29,38 29,31 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="1.2" />
          <path d="M37,16 C49,16 52,33 47,39 C42,42 35,38 35,31 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="1.2" />
          <path d="M32,16 L23,25 M32,16 L41,25" stroke="#9F1239" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d="M16,43 Q32,38 48,43" fill="none" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'organ_liver':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M12,31 C11,15 29,10 51,16 C54,22 44,30 31,33 C22,35 13,36 12,31 Z" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1.3" />
          <ellipse cx="25" cy="21" rx="7" ry="3" fill="#FFFDF9" opacity="0.28" transform="rotate(-14 25 21)" />
          <ellipse cx="37" cy="34" rx="5.5" ry="3.6" fill="#16A34A" stroke="#14532D" strokeWidth="1" />
        </svg>
      );

    case 'organ_stomach':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M26,6 L26,15 C16,19 16,37 31,40 C44,42 50,30 44,21 C39,16 34,21 32,15 L32,6 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
          <ellipse cx="25" cy="24" rx="3.5" ry="7" fill="#FFFDF9" opacity="0.38" transform="rotate(-15 25 24)" />
        </svg>
      );

    case 'organ_kidney':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M31,21 L49,19" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M31,25 L49,25" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M31,29 Q42,35 45,44" fill="none" stroke="#EAB308" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M27,9 C14,9 12,39 27,39 C35,39 36,30 31,27 C28,24 34,19 33,14 C32,10 30,9 27,9 Z" fill="#B91C1C" stroke="#5C1414" strokeWidth="1.3" />
          <ellipse cx="22" cy="19" rx="3.2" ry="8" fill="#FFFDF9" opacity="0.34" transform="rotate(14 22 19)" />
        </svg>
      );

    case 'organ_brain':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M35,33 L35,45" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="42" cy="31" r="6.5" fill="#EC4899" stroke="#831843" strokeWidth="1.2" />
          <path d="M17,26 C14,15 24,8 37,9 C48,10 51,21 44,28 C37,31 22,30 17,26 Z" fill="#F472B6" stroke="#831843" strokeWidth="1.2" />
          <path d="M23,18 Q31,13 38,18 M25,24 Q34,20 42,24" fill="none" stroke="#9D174D" strokeWidth="1.3" opacity="0.55" />
        </svg>
      );

    case 'organ_eye':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M43,21 L57,23 L57,26 L43,27 Z" fill="#FDE047" stroke="#B45309" strokeWidth="1" />
          <circle cx="30" cy="24" r="14.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.3" />
          <circle cx="24" cy="24" r="6.5" fill="#0284C7" stroke="#075985" strokeWidth="1" />
          <circle cx="24" cy="24" r="2.8" fill="#0F172A" />
          <circle cx="22" cy="22" r="1.5" fill="#FFFFFF" />
        </svg>
      );

    case 'glass_beaker':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M19,9 L17,12 L19,40 C19,42 21,43 24,43 L40,43 C43,43 45,42 45,40 L45,12 L47,9 Z" fill="#F0F9FF" stroke="#0369A1" strokeWidth="1.6" />
          <rect x="20" y="24" width="24" height="17" rx="2" fill="#38BDF8" opacity="0.72" />
        </svg>
      );

    case 'glass_tube':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M26,7 L38,7 L38,35 C38,39 35,42 32,42 C29,42 26,39 26,35 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <path d="M27,25 L37,25 L37,35 C37,38 35,40 32,40 C29,40 27,38 27,35 Z" fill="#A855F7" opacity="0.72" />
        </svg>
      );

    case 'glass_slide':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <polygon points="10,27 42,14 54,22 22,36" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.4" />
          <polygon points="24,23 36,18 42,22 30,27" fill="#FFFFFF" opacity="0.8" stroke="#0369A1" strokeWidth="1" />
          <circle cx="33" cy="22.5" r="2.4" fill="#EF4444" />
        </svg>
      );

    case 'dev_microscope':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="18" y="40" width="28" height="4" rx="2" fill="#1E293B" />
          <path d="M40,40 C46,31 46,18 37,13" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <rect x="27" y="6" width="6" height="17" rx="1.5" fill="#475569" transform="rotate(-14 30 14)" />
          <rect x="20" y="29" width="18" height="3" rx="1" fill="#14532D" />
          <circle cx="43" cy="26" r="3" fill="#14532D" />
        </svg>
      );

    case 'dev_stand':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="14" y="40" width="24" height="4" rx="1.5" fill="#475569" />
          <line x1="22" y1="40" x2="22" y2="8" stroke="#64748B" strokeWidth="3" />
          <line x1="22" y1="12" x2="43" y2="12" stroke="#14532D" strokeWidth="2.5" />
          <ellipse cx="41" cy="28" rx="6" ry="7" fill="#65A30D" />
        </svg>
      );

    case 'dev_mortar':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M18,22 C18,36 24,41 32,41 C40,41 46,36 46,22 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.5" />
          <line x1="34" y1="24" x2="47" y2="8" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'dev_heater':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="14" y="34" width="36" height="9" rx="2.5" fill="#334155" />
          <rect x="19" y="31" width="26" height="3" fill="#EF4444" />
          <path d="M27,29 Q32,16 37,29 Z" fill="#F97316" />
          <path d="M29.5,29 Q32,21 34.5,29 Z" fill="#FDE047" />
        </svg>
      );

    case 'dev_light':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="10" y="18" width="12" height="12" rx="2" fill="#334155" />
          <polygon points="22,20 55,10 55,38 22,28" fill="#38BDF8" opacity="0.85" />
        </svg>
      );

    case 'dev_blood_card':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <rect x="8" y="12" width="48" height="24" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="20" cy="24" r="5" fill="#991B1B" />
          <circle cx="32" cy="24" r="5" fill="#EF4444" opacity="0.65" />
          <circle cx="44" cy="24" r="5" fill="#991B1B" />
        </svg>
      );

    case 'dev_fermentation':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <ellipse cx="32" cy="14" rx="10" ry="9" fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" />
          <path d="M28,24 L20,42 L44,42 L36,24 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.4" />
        </svg>
      );

    case 'dev_enzyme_graph':
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <polyline points="12,10 12,38 52,38" fill="none" stroke="#475569" strokeWidth="2" />
          <path d="M14,36 Q32,10 50,36" fill="none" stroke="#14532D" strokeWidth="2.8" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 48" className="h-12 w-16">
          <path d="M14,14 Q24,34 34,14 T54,14" fill="none" stroke="#2563EB" strokeWidth="2.6" />
          <path d="M14,34 Q24,14 34,34 T54,34" fill="none" stroke="#E11D48" strokeWidth="2.6" />
        </svg>
      );
  }
};

export const CatalogBadge: React.FC<{ entry: CatalogEntry }> = ({ entry }) => {
  if (entry.badgeFormula) {
    return (
      <span className="inline-flex items-center rounded-[2px] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
        <BioFormula formula={entry.badgeFormula} />
      </span>
    );
  }
  if (entry.badgeText) {
    return (
      <span className="inline-flex items-center rounded-[2px] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-slate-600">
        {entry.badgeText}
      </span>
    );
  }
  return null;
};
