/**
 * @file workbenchTypes.ts
 * @description BiyOpia tam ekran çalışma tezgâhı modları, 5 temel kimyasal damlalık,
 * 3 sekmeli katalog ve bağlamsal durum rozeti tipleri.
 */

import { Vec2 } from '../core/BiologicalEntity.js';
import { LightSpectrumColor } from '../engines/BioenergeticsEngine.js';
import { FoodSampleType, ReagentType } from '../engines/PhysiologyAndWetLabEngine.js';

export type WorkbenchMode = 'DISSECTION' | 'WET_LAB' | 'MICROSCOPE';

export type ToolId =
  | 'SELECT'
  | 'SCALPEL'
  | 'FORCEPS'
  | 'SYRINGE'
  | 'MORTAR'
  | 'HEATER'
  | 'DROPPER';

/** Ana araç kemerindeki 5 temel pH kimyasalı */
export type DropperReagentId =
  | 'STRONG_ACID'
  | 'WEAK_ACID'
  | 'NEUTRAL'
  | 'WEAK_BASE'
  | 'STRONG_BASE';

export interface DropperReagentMeta {
  readonly id: DropperReagentId;
  readonly labelTr: string;
  readonly phLabel: string;
  readonly phValue: number;
  readonly colorHex: string;
}

export const DROPPER_REAGENTS: readonly DropperReagentMeta[] = [
  { id: 'STRONG_ACID', labelTr: 'Güçlü Asit', phLabel: 'pH 1.0', phValue: 1.0, colorHex: '#DC2626' },
  { id: 'WEAK_ACID', labelTr: 'Zayıf Asit', phLabel: 'pH 4.5', phValue: 4.5, colorHex: '#F59E0B' },
  { id: 'NEUTRAL', labelTr: 'Nötr', phLabel: 'pH 7.0', phValue: 7.0, colorHex: '#0EA5E9' },
  { id: 'WEAK_BASE', labelTr: 'Zayıf Baz', phLabel: 'pH 9.5', phValue: 9.5, colorHex: '#0D9488' },
  { id: 'STRONG_BASE', labelTr: 'Güçlü Baz', phLabel: 'pH 13.0', phValue: 13.0, colorHex: '#7C3AED' },
];

export type CatalogCategory = 'ORGANISMS' | 'ORGANS' | 'GLASSWARE';

export type StationKind =
  | 'BEAKER_SURFACE'
  | 'CATALASE_TUBE'
  | 'FOOD_TEST_TUBE'
  | 'PROTEIN_DIGESTION_TUBE'
  | 'MORTAR'
  | 'HEATER'
  | 'REFLEX_STAND'
  | 'MICROSCOPE_STATION'
  | 'BLOOD_TYPING_CARD'
  | 'ELODEA_SETUP'
  | 'FERMENTATION_SETUP'
  | 'ENZYME_GRAPH'
  | 'MENDEL_STATION'
  | 'DNA_STATION'
  | 'ECOSYSTEM_STATION'
  | 'PLANT_SPECIMEN'
  | 'SLIDE_BLANK'
  | 'LIGHT_SOURCE';

export interface WorkbenchStation {
  id: string;
  kind: StationKind;
  titleTr: string;
  position: Vec2;
  linkedId?: string;
  foodSample?: FoodSampleType;
  lastReagent?: ReagentType;
  isHeated?: boolean;
  hasPepsin?: boolean;
  hasHcl?: boolean;
  tempC?: number;
  elapsedMin?: number;
  plantKind?: 'ELODEA' | 'ONION' | 'PEA';
  lightColor?: LightSpectrumColor;
  dnaTemplate?: string;
  mendelP1?: string;
  mendelP2?: string;
  surfaceParticleKind?: 'CINNAMON' | 'PEPPER';
}

export interface SelectedTarget {
  kind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE' | 'STATION';
  id: string;
}

export interface NumpadTarget {
  readonly label: string;
  readonly unitFormula?: string;
  readonly unitText?: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly onApply: (val: number) => void;
}
