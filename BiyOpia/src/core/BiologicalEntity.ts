/**
 * @file BiologicalEntity.ts
 * @description BiyOpia birleştirilebilir (compositional) varlık veri modeli,
 * donanım koruma sabitleri (i3-3400 + 4 GB RAM) ve okul laboratuvarı anatomi tipleri.
 */

/** Akıllı tahta donanımı için tek kare maksimum zaman adımı (saniye). */
export const MAX_DT_SECONDS = 0.05;

/** Tek Canvas üzerinde izin verilen maksimum eşzamanlı parçacık sayısı. */
export const MAX_PARTICLES = 120;

/** Zaman adımını [0, MAX_DT_SECONDS] aralığına sıkıştırır. */
export function clampDt(dt: number): number {
  if (!Number.isFinite(dt) || dt <= 0) return 0;
  return dt > MAX_DT_SECONDS ? MAX_DT_SECONDS : dt;
}

/** Sayısal değeri [min, max] aralığında sınırlar. */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export interface Vec2 {
  x: number;
  y: number;
}

/** Yalnızca okul laboratuvarı örnekleri (Koyun, Kurbağa, Balık). */
export type SpecimenSpecies = 'SHEEP' | 'FROG' | 'FISH';

export type OrganType =
  | 'HEART'
  | 'LUNG'
  | 'LIVER'
  | 'STOMACH'
  | 'KIDNEY'
  | 'BRAIN'
  | 'EYE';

export type IncisionLineId = 'cervical' | 'thoracic' | 'abdominal' | 'cranial';

export type TissueState = 'RAW' | 'CRUSHED' | 'BOILED' | 'ANESTHETIZED';

export type DissectionLayer = 'EXTERIOR' | 'MUSCLE_VASCULAR' | 'INTERNAL_ORGANS';

export type AboType = 'A' | 'B' | 'AB' | 'O';
export type RhFactor = '+' | '-';

export interface BloodGroupProfile {
  abo: AboType;
  rh: RhFactor;
}

export interface AnatomicalLabel {
  id: string;
  nameTr: string;
  x: number;
  y: number;
  layer: DissectionLayer | 'CROSS_SECTION';
}

export interface IncisionPath {
  id: IncisionLineId;
  labelTr: string;
  points: ReadonlyArray<Vec2>;
  progress: number;
  isOpen: boolean;
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; reason: string };

export type HeartValveState = 'OPEN' | 'CLOSED';

export interface HeartPhysiologyState {
  kind: 'HEART';
  bpm: number;
  baselineBpm: number;
  strokeVolumeMl: number;
  cardiacOutputMlPerMin: number;
  leftVentricleWallMm: number;
  rightVentricleWallMm: number;
  cyclePhase01: number;
  isSystole: boolean;
  avValves: HeartValveState;
  semilunarValves: HeartValveState;
  oxygenatedLeftPct: number;
  deoxygenatedRightPct: number;
  adrenalineDrops: number;
  acetylcholineDrops: number;
}

export interface LungPhysiologyState {
  kind: 'LUNG';
  diaphragmPull01: number;
  intrapleuralPressureMmHg: number;
  alveolarExpansion01: number;
  tidalVolumeMl: number;
  o2ExchangeRateMlPerSec: number;
  co2RemovalRateMlPerSec: number;
}

export interface EyePhysiologyState {
  kind: 'EYE';
  lightIntensityLux: number;
  pupilDiameterMm: number;
  objectDistanceCm: number;
  lensCurvatureDiopter: number;
  refractiveError: 'EMMETROPIA' | 'MYOPIA' | 'HYPEROPIA';
  correctiveLensDiopter: number;
  focalOffsetMm: number;
  isFocusedOnRetina: boolean;
}

export interface KidneyPhysiologyState {
  kind: 'KIDNEY';
  bloodPressureMmHg: number;
  gfrMlPerMin: number;
  bloodGlucoseMgDl: number;
  glucoseReabsorptionPct: number;
  urineGlucoseMgDl: number;
  adhLevel01: number;
  urineConcentrationOsm: number;
  urineFlowMlPerMin: number;
}

export interface BrainPhysiologyState {
  kind: 'BRAIN';
  cerebralCortexGrayPct: number;
  cerebellarArborVitaeVisible: boolean;
  spinalCordIntact: boolean;
  whiteMatterInnerInSpinalCord: boolean;
}

export interface LiverPhysiologyState {
  kind: 'LIVER';
  bloodGlucoseMgDl: number;
  insulinLevel: number;
  glucagonLevel: number;
  glycogenSynthesisRate: number;
  glycogenBreakdownRate: number;
  bileProductionMlPerHr: number;
}

export interface StomachPhysiologyState {
  kind: 'STOMACH';
  pH: number;
  pepsinActivity01: number;
  chymeVolumeMl: number;
}

export type OrganPhysiologyState =
  | HeartPhysiologyState
  | LungPhysiologyState
  | EyePhysiologyState
  | KidneyPhysiologyState
  | BrainPhysiologyState
  | LiverPhysiologyState
  | StomachPhysiologyState;

export interface WholeSpecimenEntity {
  id: string;
  kind: 'WHOLE_SPECIMEN';
  species: SpecimenSpecies;
  labelTr: string;
  position: Vec2;
  incisions: Record<IncisionLineId, IncisionPath>;
  containedOrgans: OrganType[];
  extractedOrgans: OrganType[];
  isDecerebrated: boolean;
  bloodVolumeMl: number;
  maxBloodVolumeMl: number;
  bloodGroup: BloodGroupProfile;
  visibleLayer: DissectionLayer;
  /** Balık örnekleri için derinlik, solungaç verimi ve yüzme kesesi verisi */
  depthMeters?: number;
  waterTempC?: number;
  swimBladderGasMl?: number;
  gillO2EfficiencyPct?: number;
}

export interface OrganEntity {
  id: string;
  kind: 'ORGAN';
  organType: OrganType;
  labelTr: string;
  sourceSpecies: SpecimenSpecies;
  extractedFromSpecimenId?: string;
  position: Vec2;
  tissueState: TissueState;
  surfaceAreaMultiplier: number;
  enzymeActivityFactor: number;
  crossSectionProgress: number;
  crossSectionOpen: boolean;
  bloodVolumeMl: number;
  maxBloodVolumeMl: number;
  bloodGroup: BloodGroupProfile;
  temperatureC: number;
  physiology: OrganPhysiologyState;
}

export type SampleContainerType = 'SYRINGE' | 'BEAKER' | 'SLIDE' | 'TUBE';

export interface BloodSampleEntity {
  id: string;
  kind: 'BLOOD_SAMPLE';
  labelTr: string;
  volumeMl: number;
  sourceSpecies: SpecimenSpecies;
  sourceEntityId: string;
  bloodGroup: BloodGroupProfile;
  container: SampleContainerType;
  oxygenSaturationPct: number;
  position: Vec2;
}

export type LabContainerKind =
  | 'BEAKER'
  | 'TEST_TUBE'
  | 'SLIDE'
  | 'MORTAR'
  | 'SYRINGE'
  | 'STAND';

export interface LabContainerEntity {
  id: string;
  kind: 'CONTAINER';
  containerType: LabContainerKind;
  labelTr: string;
  position: Vec2;
  temperatureC: number;
  contents: string[];
}

export type PlantMicrobeSpecimenType =
  | 'ELODEA'
  | 'ONION_SKIN'
  | 'LEAF_STOMA'
  | 'ONION_ROOT_MITOSIS'
  | 'POND_WATER'
  | 'POTATO_CUBE'
  | 'PEA_PLANT'
  | 'YEAST';

export interface PlantMicrobeEntity {
  id: string;
  kind: 'PLANT_MICROBE';
  specimenType: PlantMicrobeSpecimenType;
  labelTr: string;
  position: Vec2;
  temperatureC: number;
}

export type BiologicalEntity =
  | WholeSpecimenEntity
  | OrganEntity
  | BloodSampleEntity
  | LabContainerEntity
  | PlantMicrobeEntity;
