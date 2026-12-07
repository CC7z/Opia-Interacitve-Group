/**
 * @file OrganExtractionAndDissectionEngine.ts
 * @description Motor 1: Bütün Canlı Diseksiyonu, Kılavuzlu Kesim, Organ Çıkarma,
 * Hacimsel Kan Boşaltma ve Bağımsız Organ Fizyolojisi Motoru.
 * Kural: Yalnızca okul laboratuvarı örnekleri (Koyun, Kurbağa, Balık).
 */

import {
  ActionResult,
  AnatomicalLabel,
  BloodGroupProfile,
  BloodSampleEntity,
  BrainPhysiologyState,
  clamp,
  clampDt,
  DissectionLayer,
  EyePhysiologyState,
  HeartPhysiologyState,
  IncisionLineId,
  IncisionPath,
  KidneyPhysiologyState,
  LiverPhysiologyState,
  LungPhysiologyState,
  OrganEntity,
  OrganPhysiologyState,
  OrganType,
  SampleContainerType,
  SpecimenSpecies,
  StomachPhysiologyState,
  Vec2,
  WholeSpecimenEntity,
} from '../core/BiologicalEntity.js';

export interface SpawnSpecimenOptions {
  id?: string;
  position?: Vec2;
  bloodGroup?: BloodGroupProfile;
}

export interface SpawnOrganOptions {
  id?: string;
  position?: Vec2;
  bloodGroup?: BloodGroupProfile;
  extractedFromSpecimenId?: string;
}

export interface EyeConditionUpdate {
  lightIntensityLux?: number;
  objectDistanceCm?: number;
  refractiveError?: 'EMMETROPIA' | 'MYOPIA' | 'HYPEROPIA';
  correctiveLensDiopter?: number;
}

export interface KidneyParameterUpdate {
  bloodPressureMmHg?: number;
  adhLevel01?: number;
  bloodGlucoseMgDl?: number;
}

const SPECIES_LABELS_TR: Record<SpecimenSpecies, string> = {
  SHEEP: 'Koyun Örneği',
  FROG: 'Kurbağa Örneği',
  FISH: 'Balık Örneği',
};

const ORGAN_LABELS_TR: Record<OrganType, string> = {
  HEART: 'Kalp',
  LUNG: 'Akciğer',
  LIVER: 'Karaciğer',
  STOMACH: 'Mide',
  KIDNEY: 'Böbrek',
  BRAIN: 'Beyin',
  EYE: 'Göz',
};

const REQUIRED_INCISION_BY_ORGAN: Record<OrganType, IncisionLineId> = {
  HEART: 'thoracic',
  LUNG: 'thoracic',
  LIVER: 'abdominal',
  STOMACH: 'abdominal',
  KIDNEY: 'abdominal',
  BRAIN: 'cranial',
  EYE: 'cranial',
};

function defaultBloodGroupForSpecies(species: SpecimenSpecies): BloodGroupProfile {
  switch (species) {
    case 'SHEEP':
      return { abo: 'A', rh: '+' };
    case 'FROG':
      return { abo: 'O', rh: '+' };
    case 'FISH':
      return { abo: 'B', rh: '-' };
  }
}

function defaultOrganBloodVolume(organType: OrganType, species: SpecimenSpecies): number {
  const scale = species === 'SHEEP' ? 1.0 : species === 'FROG' ? 0.15 : 0.2;
  switch (organType) {
    case 'HEART':
      return Math.round(80 * scale * 10) / 10;
    case 'LIVER':
      return Math.round(110 * scale * 10) / 10;
    case 'KIDNEY':
      return Math.round(40 * scale * 10) / 10;
    case 'LUNG':
      return Math.round(50 * scale * 10) / 10;
    case 'BRAIN':
      return Math.round(25 * scale * 10) / 10;
    case 'STOMACH':
      return Math.round(20 * scale * 10) / 10;
    case 'EYE':
      return Math.round(4 * scale * 10) / 10;
  }
}

function createInitialPhysiology(
  organType: OrganType,
  species: SpecimenSpecies
): OrganPhysiologyState {
  switch (organType) {
    case 'HEART': {
      const baselineBpm = species === 'SHEEP' ? 75 : species === 'FROG' ? 54 : 62;
      const strokeVolumeMl = species === 'SHEEP' ? 70 : species === 'FROG' ? 2.5 : 3.2;
      const state: HeartPhysiologyState = {
        kind: 'HEART',
        bpm: baselineBpm,
        baselineBpm,
        strokeVolumeMl,
        cardiacOutputMlPerMin: Math.round(baselineBpm * strokeVolumeMl * 10) / 10,
        leftVentricleWallMm: species === 'SHEEP' ? 14 : 3.5,
        rightVentricleWallMm: species === 'SHEEP' ? 5 : 1.8,
        cyclePhase01: 0,
        isSystole: true,
        avValves: 'CLOSED',
        semilunarValves: 'OPEN',
        oxygenatedLeftPct: 98,
        deoxygenatedRightPct: 72,
        adrenalineDrops: 0,
        acetylcholineDrops: 0,
      };
      return state;
    }
    case 'LUNG': {
      const state: LungPhysiologyState = {
        kind: 'LUNG',
        diaphragmPull01: 0.25,
        intrapleuralPressureMmHg: 758.5,
        alveolarExpansion01: 0.25,
        tidalVolumeMl: species === 'SHEEP' ? 420 : 12,
        o2ExchangeRateMlPerSec: 3.4,
        co2RemovalRateMlPerSec: 2.8,
      };
      return state;
    }
    case 'EYE': {
      const state: EyePhysiologyState = {
        kind: 'EYE',
        lightIntensityLux: 450,
        pupilDiameterMm: 4.5,
        objectDistanceCm: 100,
        lensCurvatureDiopter: 20,
        refractiveError: 'EMMETROPIA',
        correctiveLensDiopter: 0,
        focalOffsetMm: 0,
        isFocusedOnRetina: true,
      };
      return state;
    }
    case 'KIDNEY': {
      const state: KidneyPhysiologyState = {
        kind: 'KIDNEY',
        bloodPressureMmHg: 110,
        gfrMlPerMin: species === 'SHEEP' ? 95 : 12,
        bloodGlucoseMgDl: 95,
        glucoseReabsorptionPct: 100,
        urineGlucoseMgDl: 0,
        adhLevel01: 0.5,
        urineConcentrationOsm: 620,
        urineFlowMlPerMin: 1.2,
      };
      return state;
    }
    case 'BRAIN': {
      const state: BrainPhysiologyState = {
        kind: 'BRAIN',
        cerebralCortexGrayPct: 62,
        cerebellarArborVitaeVisible: true,
        spinalCordIntact: true,
        whiteMatterInnerInSpinalCord: true,
      };
      return state;
    }
    case 'LIVER': {
      const state: LiverPhysiologyState = {
        kind: 'LIVER',
        bloodGlucoseMgDl: 95,
        insulinLevel: 0.45,
        glucagonLevel: 0.4,
        glycogenSynthesisRate: 0.25,
        glycogenBreakdownRate: 0.2,
        bileProductionMlPerHr: species === 'SHEEP' ? 32 : 4,
      };
      return state;
    }
    case 'STOMACH': {
      const state: StomachPhysiologyState = {
        kind: 'STOMACH',
        pH: 2.0,
        pepsinActivity01: 0.92,
        chymeVolumeMl: species === 'SHEEP' ? 180 : 14,
      };
      return state;
    }
  }
}

function createIncisionsForSpecies(
  species: SpecimenSpecies
): Record<IncisionLineId, IncisionPath> {
  if (species === 'FISH') {
    return {
      cervical: {
        id: 'cervical',
        labelTr: 'Solungaç Kapağı Kesisi',
        points: [
          { x: -75, y: -35 },
          { x: -70, y: 20 },
        ],
        progress: 0,
        isOpen: false,
      },
      thoracic: {
        id: 'thoracic',
        labelTr: 'Ön Karın / Kalp Kesisi',
        points: [
          { x: -60, y: 28 },
          { x: -20, y: 34 },
        ],
        progress: 0,
        isOpen: false,
      },
      abdominal: {
        id: 'abdominal',
        labelTr: 'Karın / Yüzme Kesesi Hattı',
        points: [
          { x: -20, y: 34 },
          { x: 65, y: 26 },
        ],
        progress: 0,
        isOpen: false,
      },
      cranial: {
        id: 'cranial',
        labelTr: 'Kafa Kapağı Kesisi',
        points: [
          { x: -105, y: -22 },
          { x: -78, y: -26 },
        ],
        progress: 0,
        isOpen: false,
      },
    };
  }

  return {
    cervical: {
      id: 'cervical',
      labelTr: 'Boyun (Servikal) Kılavuz Hattı',
      points: [
        { x: -34, y: -92 },
        { x: 34, y: -92 },
      ],
      progress: 0,
      isOpen: false,
    },
    thoracic: {
      id: 'thoracic',
      labelTr: 'Göğüs (Torakal) Kılavuz Hattı',
      points: [
        { x: 0, y: -76 },
        { x: 0, y: -12 },
      ],
      progress: 0,
      isOpen: false,
    },
    abdominal: {
      id: 'abdominal',
      labelTr: 'Karın (Abdominal) Kılavuz Hattı',
      points: [
        { x: 0, y: -12 },
        { x: 0, y: 78 },
      ],
      progress: 0,
      isOpen: false,
    },
    cranial: {
      id: 'cranial',
      labelTr: 'Kafa (Kraniyal) Kılavuz Hattı',
      points: [
        { x: -24, y: -135 },
        { x: 24, y: -135 },
      ],
      progress: 0,
      isOpen: false,
    },
  };
}

function getOrgansForSpecies(species: SpecimenSpecies): OrganType[] {
  if (species === 'FISH') {
    return ['HEART', 'LIVER', 'STOMACH', 'KIDNEY', 'BRAIN', 'EYE'];
  }
  return ['HEART', 'LUNG', 'LIVER', 'STOMACH', 'KIDNEY', 'BRAIN', 'EYE'];
}

export class OrganExtractionAndDissectionEngine {
  private specimens = new Map<string, WholeSpecimenEntity>();
  private organs = new Map<string, OrganEntity>();
  private bloodSamples = new Map<string, BloodSampleEntity>();
  private idCounter = 0;

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}_${this.idCounter}`;
  }

  /** Yol 1: Bütün laboratuvar canlısı (Koyun, Kurbağa, Balık) tezgâha getirir. */
  public spawnWholeSpecimen(
    species: SpecimenSpecies,
    opts: SpawnSpecimenOptions = {}
  ): WholeSpecimenEntity {
    const id = opts.id ?? this.nextId(`specimen_${species.toLowerCase()}`);
    const maxBloodVolumeMl =
      species === 'SHEEP' ? 1400 : species === 'FROG' ? 18 : 24;

    const specimen: WholeSpecimenEntity = {
      id,
      kind: 'WHOLE_SPECIMEN',
      species,
      labelTr: SPECIES_LABELS_TR[species],
      position: opts.position ? { ...opts.position } : { x: 0, y: 0 },
      incisions: createIncisionsForSpecies(species),
      containedOrgans: getOrgansForSpecies(species),
      extractedOrgans: [],
      isDecerebrated: false,
      bloodVolumeMl: maxBloodVolumeMl,
      maxBloodVolumeMl,
      bloodGroup: opts.bloodGroup ?? defaultBloodGroupForSpecies(species),
      visibleLayer: 'EXTERIOR',
      ...(species === 'FISH'
        ? {
            depthMeters: 5,
            waterTempC: 16,
            swimBladderGasMl: 18,
            gillO2EfficiencyPct: 82,
          }
        : {}),
    };

    this.specimens.set(id, specimen);
    return specimen;
  }

  /** Yol 2: Doğrudan bağımsız hayvan organı tezgâha getirir. */
  public spawnIndependentOrgan(
    organType: OrganType,
    sourceSpecies: SpecimenSpecies = 'SHEEP',
    opts: SpawnOrganOptions = {}
  ): OrganEntity {
    const id = opts.id ?? this.nextId(`organ_${organType.toLowerCase()}`);
    const maxBlood = defaultOrganBloodVolume(organType, sourceSpecies);

    const organ: OrganEntity = {
      id,
      kind: 'ORGAN',
      organType,
      labelTr: `${sourceSpecies === 'SHEEP' ? 'Koyun' : sourceSpecies === 'FROG' ? 'Kurbağa' : 'Balık'} ${ORGAN_LABELS_TR[organType]}`,
      sourceSpecies,
      extractedFromSpecimenId: opts.extractedFromSpecimenId,
      position: opts.position ? { ...opts.position } : { x: 180, y: 0 },
      tissueState: 'RAW',
      surfaceAreaMultiplier: 1.0,
      enzymeActivityFactor: 1.0,
      crossSectionProgress: 0,
      crossSectionOpen: false,
      bloodVolumeMl: maxBlood,
      maxBloodVolumeMl: maxBlood,
      bloodGroup: opts.bloodGroup ?? defaultBloodGroupForSpecies(sourceSpecies),
      temperatureC: 22,
      physiology: createInitialPhysiology(organType, sourceSpecies),
    };

    this.organs.set(id, organ);
    return organ;
  }

  public getSpecimen(id: string): WholeSpecimenEntity | undefined {
    return this.specimens.get(id);
  }

  public getOrgan(id: string): OrganEntity | undefined {
    return this.organs.get(id);
  }

  public getBloodSample(id: string): BloodSampleEntity | undefined {
    return this.bloodSamples.get(id);
  }

  public getAllSpecimens(): WholeSpecimenEntity[] {
    return Array.from(this.specimens.values());
  }

  public getAllOrgans(): OrganEntity[] {
    return Array.from(this.organs.values());
  }

  public getAllBloodSamples(): BloodSampleEntity[] {
    return Array.from(this.bloodSamples.values());
  }

  /**
   * Kılavuzlu neşter/makas uygulaması.
   * Bütün canlıda `cervical | thoracic | abdominal | cranial` hatlarını,
   * bağımsız organda `CROSS_SECTION` hattını açar.
   */
  public applyScalpel(
    entityId: string,
    lineId: IncisionLineId | 'CROSS_SECTION',
    progressDeltaOrTarget: number = 1.0
  ): ActionResult<{ progress: number; isOpen: boolean }> {
    const specimen = this.specimens.get(entityId);
    if (specimen) {
      if (lineId === 'CROSS_SECTION') {
        return {
          ok: false,
          reason: 'Bütün canlı üzerinde yalnızca kılavuz diseksiyon hatları kesilebilir.',
        };
      }
      const path = specimen.incisions[lineId];
      const nextProgress = clamp(
        Math.max(path.progress, progressDeltaOrTarget),
        0,
        1
      );
      path.progress = nextProgress >= 0.95 ? 1.0 : nextProgress;
      path.isOpen = path.progress >= 1.0;

      if (lineId === 'cervical' && path.isOpen) {
        specimen.isDecerebrated = true;
      }
      if (
        (lineId === 'thoracic' || lineId === 'abdominal') &&
        path.isOpen &&
        specimen.visibleLayer === 'EXTERIOR'
      ) {
        specimen.visibleLayer = 'INTERNAL_ORGANS';
      }

      return { ok: true, data: { progress: path.progress, isOpen: path.isOpen } };
    }

    const organ = this.organs.get(entityId);
    if (organ) {
      const nextProgress = clamp(
        Math.max(organ.crossSectionProgress, progressDeltaOrTarget),
        0,
        1
      );
      organ.crossSectionProgress = nextProgress >= 0.95 ? 1.0 : nextProgress;
      organ.crossSectionOpen = organ.crossSectionProgress >= 1.0;
      return {
        ok: true,
        data: {
          progress: organ.crossSectionProgress,
          isOpen: organ.crossSectionOpen,
        },
      };
    }

    return { ok: false, reason: `Varlık bulunamadı: ${entityId}` };
  }

  /** Katman soyma: Dış -> Kas/Damar -> İç Organlar. */
  public setLayerVisibility(
    specimenId: string,
    layer: DissectionLayer
  ): ActionResult<DissectionLayer> {
    const specimen = this.specimens.get(specimenId);
    if (!specimen) {
      return { ok: false, reason: `Canlı bulunamadı: ${specimenId}` };
    }
    specimen.visibleLayer = layer;
    return { ok: true, data: layer };
  }

  /** Pens (Forseps) ile açık boşluktan organı tutup tezgâha bağımsız varlık olarak çıkarır. */
  public extractOrganWithForceps(
    specimenId: string,
    organType: OrganType,
    targetPosition?: Vec2
  ): ActionResult<OrganEntity> {
    const specimen = this.specimens.get(specimenId);
    if (!specimen) {
      return { ok: false, reason: `Canlı bulunamadı: ${specimenId}` };
    }

    if (!specimen.containedOrgans.includes(organType)) {
      return {
        ok: false,
        reason: `${ORGAN_LABELS_TR[organType]} bu canlı içinde mevcut değil veya zaten çıkarıldı.`,
      };
    }

    const requiredLine = REQUIRED_INCISION_BY_ORGAN[organType];
    const incision = specimen.incisions[requiredLine];
    if (!incision.isOpen) {
      return {
        ok: false,
        reason: `${ORGAN_LABELS_TR[organType]} çıkarılmadan önce "${incision.labelTr}" kesisi açılmalıdır.`,
      };
    }

    specimen.containedOrgans = specimen.containedOrgans.filter(
      (o) => o !== organType
    );
    specimen.extractedOrgans.push(organType);

    const pos = targetPosition
      ? { ...targetPosition }
      : {
          x: specimen.position.x + 220,
          y: specimen.position.y + specimen.extractedOrgans.length * 48 - 90,
        };

    const extracted = this.spawnIndependentOrgan(organType, specimen.species, {
      position: pos,
      bloodGroup: { ...specimen.bloodGroup },
      extractedFromSpecimenId: specimen.id,
    });

    // Canlıdan kan boşaltıldıysa çıkarılan organdaki kan oranı da orantılı azalır
    const bloodRatio =
      specimen.maxBloodVolumeMl > 0
        ? specimen.bloodVolumeMl / specimen.maxBloodVolumeMl
        : 1;
    extracted.bloodVolumeMl =
      Math.round(extracted.maxBloodVolumeMl * bloodRatio * 10) / 10;

    return { ok: true, data: extracted };
  }

  /** Şırınga veya Beher ile açık damar/organdan temiz hacimsel kan sıvısı çeker. */
  public drainBlood(
    sourceEntityId: string,
    container: SampleContainerType,
    requestedMl: number,
    samplePosition?: Vec2
  ): ActionResult<BloodSampleEntity> {
    const safeRequested = Math.max(0, requestedMl);
    if (safeRequested <= 0) {
      return { ok: false, reason: 'Çekilecek kan hacmi sıfırdan büyük olmalıdır.' };
    }

    const specimen = this.specimens.get(sourceEntityId);
    if (specimen) {
      const hasOpenVascularAccess =
        specimen.incisions.thoracic.isOpen ||
        specimen.incisions.abdominal.isOpen ||
        specimen.incisions.cervical.isOpen;
      if (!hasOpenVascularAccess) {
        return {
          ok: false,
          reason: 'Kan çekmek için göğüs, karın veya boyun damar hattı açılmalıdır.',
        };
      }
      if (specimen.bloodVolumeMl <= 0) {
        return { ok: false, reason: 'Canlı damar hacminde çekilecek kan kalmadı.' };
      }

      const actualMl = Math.round(Math.min(safeRequested, specimen.bloodVolumeMl) * 100) / 100;
      specimen.bloodVolumeMl = Math.round((specimen.bloodVolumeMl - actualMl) * 100) / 100;

      const sample: BloodSampleEntity = {
        id: this.nextId('blood'),
        kind: 'BLOOD_SAMPLE',
        labelTr: `Kan Örneği (${actualMl} mL)`,
        volumeMl: actualMl,
        sourceSpecies: specimen.species,
        sourceEntityId: specimen.id,
        bloodGroup: { ...specimen.bloodGroup },
        container,
        oxygenSaturationPct: 95,
        position: samplePosition
          ? { ...samplePosition }
          : { x: specimen.position.x + 150, y: specimen.position.y + 80 },
      };
      this.bloodSamples.set(sample.id, sample);
      return { ok: true, data: sample };
    }

    const organ = this.organs.get(sourceEntityId);
    if (organ) {
      if (organ.bloodVolumeMl <= 0) {
        return { ok: false, reason: 'Organ odacığında çekilecek kan kalmadı.' };
      }
      const actualMl = Math.round(Math.min(safeRequested, organ.bloodVolumeMl) * 100) / 100;
      organ.bloodVolumeMl = Math.round((organ.bloodVolumeMl - actualMl) * 100) / 100;

      const sample: BloodSampleEntity = {
        id: this.nextId('blood'),
        kind: 'BLOOD_SAMPLE',
        labelTr: `Kan Örneği (${actualMl} mL)`,
        volumeMl: actualMl,
        sourceSpecies: organ.sourceSpecies,
        sourceEntityId: organ.id,
        bloodGroup: { ...organ.bloodGroup },
        container,
        oxygenSaturationPct: organ.organType === 'HEART' ? 86 : 92,
        position: samplePosition
          ? { ...samplePosition }
          : { x: organ.position.x + 120, y: organ.position.y + 60 },
      };
      this.bloodSamples.set(sample.id, sample);
      return { ok: true, data: sample };
    }

    return { ok: false, reason: `Kaynak varlık bulunamadı: ${sourceEntityId}` };
  }

  /** Kalp fizyolojisi: Adrenalin / Asetilkolin uygulaması ve kalp debisi hesabı. */
  public applyHeartReagent(
    organId: string,
    reagent: 'ADRENALINE' | 'ACETYLCHOLINE' | 'RESET',
    drops: number = 1
  ): ActionResult<HeartPhysiologyState> {
    const organ = this.organs.get(organId);
    if (!organ || organ.physiology.kind !== 'HEART') {
      return { ok: false, reason: 'Geçerli bir Kalp varlığı bulunamadı.' };
    }

    const p = organ.physiology;
    const count = clamp(drops, 1, 10);
    if (reagent === 'RESET') {
      p.adrenalineDrops = 0;
      p.acetylcholineDrops = 0;
    } else if (reagent === 'ADRENALINE') {
      p.adrenalineDrops = clamp(p.adrenalineDrops + count, 0, 10);
    } else {
      p.acetylcholineDrops = clamp(p.acetylcholineDrops + count, 0, 10);
    }

    const deltaBpm = p.adrenalineDrops * 16 - p.acetylcholineDrops * 11;
    p.bpm = Math.round(clamp(p.baselineBpm + deltaBpm, 24, 195));
    const baseStroke =
      organ.sourceSpecies === 'SHEEP' ? 70 : organ.sourceSpecies === 'FROG' ? 2.5 : 3.2;
    const strokeFactor =
      1 + p.adrenalineDrops * 0.04 - p.acetylcholineDrops * 0.025;
    p.strokeVolumeMl = Math.round(baseStroke * clamp(strokeFactor, 0.65, 1.4) * 100) / 100;
    p.cardiacOutputMlPerMin = Math.round(p.bpm * p.strokeVolumeMl * 10) / 10;

    return { ok: true, data: { ...p } };
  }

  /** Akciğer & Diyafram solunum mekaniği (Boyle yasası + alveol gaz değişimi). */
  public setDiaphragmPull(
    organId: string,
    pullRatio01: number
  ): ActionResult<LungPhysiologyState> {
    const organ = this.organs.get(organId);
    if (!organ || organ.physiology.kind !== 'LUNG') {
      return { ok: false, reason: 'Geçerli bir Akciğer varlığı bulunamadı.' };
    }

    const pull = clamp(pullRatio01, 0, 1);
    const p = organ.physiology;
    p.diaphragmPull01 = pull;
    // Diyafram aşağı çekildikçe göğüs içi basınç 760 mmHg'den 755 mmHg'ye düşer
    p.intrapleuralPressureMmHg = Math.round((760 - pull * 5.0) * 100) / 100;
    p.alveolarExpansion01 = Math.round((0.15 + pull * 0.85) * 1000) / 1000;
    const maxTidal = organ.sourceSpecies === 'SHEEP' ? 680 : 24;
    p.tidalVolumeMl = Math.round(maxTidal * (0.15 + pull * 0.85) * 10) / 10;
    p.o2ExchangeRateMlPerSec = Math.round((1.2 + pull * 7.8) * 100) / 100;
    p.co2RemovalRateMlPerSec = Math.round((1.0 + pull * 6.5) * 100) / 100;

    return { ok: true, data: { ...p } };
  }

  /** Memeli (Koyun) gözü optik refleks ve miyop/hipermetrop mercek düzeltmesi. */
  public setEyeConditions(
    organId: string,
    update: EyeConditionUpdate
  ): ActionResult<EyePhysiologyState> {
    const organ = this.organs.get(organId);
    if (!organ || organ.physiology.kind !== 'EYE') {
      return { ok: false, reason: 'Geçerli bir Göz varlığı bulunamadı.' };
    }

    const p = organ.physiology;
    if (update.lightIntensityLux !== undefined) {
      p.lightIntensityLux = clamp(update.lightIntensityLux, 10, 2000);
    }
    if (update.objectDistanceCm !== undefined) {
      p.objectDistanceCm = clamp(update.objectDistanceCm, 15, 600);
    }
    if (update.refractiveError !== undefined) {
      p.refractiveError = update.refractiveError;
    }
    if (update.correctiveLensDiopter !== undefined) {
      p.correctiveLensDiopter = clamp(update.correctiveLensDiopter, -8, 8);
    }

    // Işık arttıkça göz bebeği küçülür (2.2 mm - 7.5 mm)
    const normalizedLight = Math.log10(p.lightIntensityLux / 10) / Math.log10(200);
    p.pupilDiameterMm =
      Math.round(clamp(7.5 - normalizedLight * 5.3, 2.2, 7.5) * 100) / 100;

    // Yakın cisimde göz merceği şişkinleşerek kırıcılığı artırır (akomodasyon)
    const distanceMeters = p.objectDistanceCm / 100;
    const accommodation = clamp(1 / distanceMeters, 0.16, 4.0);
    p.lensCurvatureDiopter = Math.round((18.5 + accommodation * 1.4) * 100) / 100;

    // Miyopta görüntü retina önünde (-3.0 D hata -> kalın kenarlı -D mercek düzeltir)
    // Hipermetropta görüntü retina arkasında (+2.5 D hata -> ince kenarlı +D mercek düzeltir)
    const intrinsicErrorDiopter =
      p.refractiveError === 'MYOPIA'
        ? 3.0
        : p.refractiveError === 'HYPEROPIA'
          ? -2.5
          : 0;
    const residualErrorDiopter = intrinsicErrorDiopter + p.correctiveLensDiopter;
    // Pozitif residual -> odak retina önünde (negatif mm offset)
    p.focalOffsetMm = Math.round(-residualErrorDiopter * 1.2 * 100) / 100;
    p.isFocusedOnRetina = Math.abs(p.focalOffsetMm) <= 0.35;

    return { ok: true, data: { ...p } };
  }

  /** Memeli böbreği nefron süzülmesi, glikoz eşiği ve ADH idrar derişimi. */
  public setKidneyParameters(
    organId: string,
    update: KidneyParameterUpdate
  ): ActionResult<KidneyPhysiologyState> {
    const organ = this.organs.get(organId);
    if (!organ || organ.physiology.kind !== 'KIDNEY') {
      return { ok: false, reason: 'Geçerli bir Böbrek varlığı bulunamadı.' };
    }

    const p = organ.physiology;
    if (update.bloodPressureMmHg !== undefined) {
      p.bloodPressureMmHg = clamp(update.bloodPressureMmHg, 50, 200);
    }
    if (update.adhLevel01 !== undefined) {
      p.adhLevel01 = clamp(update.adhLevel01, 0, 1);
    }
    if (update.bloodGlucoseMgDl !== undefined) {
      p.bloodGlucoseMgDl = clamp(update.bloodGlucoseMgDl, 40, 420);
    }

    const baseGfr = organ.sourceSpecies === 'SHEEP' ? 95 : 12;
    p.gfrMlPerMin =
      Math.round(baseGfr * clamp((p.bloodPressureMmHg - 45) / 65, 0.1, 1.7) * 10) / 10;

    // Böbrek glikoz eşiği (~180 mg/dL) altında glikozun %100'ü geri emilir
    const renalThreshold = 180;
    if (p.bloodGlucoseMgDl <= renalThreshold) {
      p.glucoseReabsorptionPct = 100;
      p.urineGlucoseMgDl = 0;
    } else {
      const reabsorbedFraction = renalThreshold / p.bloodGlucoseMgDl;
      p.glucoseReabsorptionPct = Math.round(reabsorbedFraction * 1000) / 10;
      p.urineGlucoseMgDl = Math.round((p.bloodGlucoseMgDl - renalThreshold) * 10) / 10;
    }

    // ADH arttıkça toplama kanalından su geri emilimi artar, idrar derişimi yükselir
    p.urineConcentrationOsm = Math.round(180 + p.adhLevel01 * 1020);
    p.urineFlowMlPerMin =
      Math.round(clamp((p.gfrMlPerMin / baseGfr) * (2.6 - p.adhLevel01 * 2.0), 0.2, 4.5) * 100) /
      100;

    return { ok: true, data: { ...p } };
  }

  /** Karaciğer & Pankreas kan glikozu hormonal dengesi (İnsülin / Glukagon). */
  public setLiverGlucoseLevel(
    organId: string,
    bloodGlucoseMgDl: number
  ): ActionResult<LiverPhysiologyState> {
    const organ = this.organs.get(organId);
    if (!organ || organ.physiology.kind !== 'LIVER') {
      return { ok: false, reason: 'Geçerli bir Karaciğer varlığı bulunamadı.' };
    }

    const p = organ.physiology;
    const g = clamp(bloodGlucoseMgDl, 40, 320);
    p.bloodGlucoseMgDl = g;
    if (g > 105) {
      p.insulinLevel = Math.round(clamp((g - 90) / 160, 0.1, 1) * 100) / 100;
      p.glucagonLevel = Math.round(clamp(0.35 - (g - 105) / 400, 0.05, 0.35) * 100) / 100;
      p.glycogenSynthesisRate = p.insulinLevel;
      p.glycogenBreakdownRate = 0.05;
    } else if (g < 80) {
      p.glucagonLevel = Math.round(clamp((95 - g) / 55, 0.2, 1) * 100) / 100;
      p.insulinLevel = Math.round(clamp((g - 35) / 140, 0.05, 0.25) * 100) / 100;
      p.glycogenSynthesisRate = 0.05;
      p.glycogenBreakdownRate = p.glucagonLevel;
    } else {
      p.insulinLevel = 0.4;
      p.glucagonLevel = 0.4;
      p.glycogenSynthesisRate = 0.25;
      p.glycogenBreakdownRate = 0.25;
    }

    return { ok: true, data: { ...p } };
  }

  /** Balık solungaç ters akım gaz değişimi ve derinliğe bağlı yüzme kesesi dengesi. */
  public setFishDepth(
    specimenId: string,
    depthMeters: number,
    waterTempC: number = 16
  ): ActionResult<{ depthMeters: number; swimBladderGasMl: number; gillO2EfficiencyPct: number }> {
    const specimen = this.specimens.get(specimenId);
    if (!specimen || specimen.species !== 'FISH') {
      return { ok: false, reason: 'Geçerli bir Balık örneği bulunamadı.' };
    }

    const depth = clamp(depthMeters, 0.5, 40);
    const temp = clamp(waterTempC, 2, 32);
    // Derinlik arttıkça dış hidrostatik basınç artar; sabit kütleyi korumak için yüzme kesesi gaz hacmi dengelenir
    const swimBladderGasMl = Math.round((22 / (1 + depth * 0.1)) * 100) / 100;
    // Ters akım (counter-current) solungaç değişimi ~%80-86 verimlidir; ılık suda çözünmüş O2 azaldığından hafif düşer
    const gillO2EfficiencyPct = Math.round(clamp(86 - (temp - 10) * 0.35, 68, 88) * 10) / 10;

    specimen.depthMeters = depth;
    specimen.waterTempC = temp;
    specimen.swimBladderGasMl = swimBladderGasMl;
    specimen.gillO2EfficiencyPct = gillO2EfficiencyPct;

    return {
      ok: true,
      data: { depthMeters: depth, swimBladderGasMl, gillO2EfficiencyPct },
    };
  }

  /** Öğretmenin tahtada tek tuşla açıp kapadığı anatomik etiketleri döndürür. */
  public getAnatomicalLabels(
    entityId: string,
    includeAllLayers: boolean = false
  ): AnatomicalLabel[] {
    const specimen = this.specimens.get(entityId);
    if (specimen) {
      const baseLabels: AnatomicalLabel[] =
        specimen.species === 'FISH'
          ? [
              { id: 'operculum', nameTr: 'Solungaç Kapağı', x: -72, y: -6, layer: 'EXTERIOR' },
              { id: 'gills', nameTr: 'Solungaç Filamentleri (Ters Akım)', x: -64, y: 0, layer: 'MUSCLE_VASCULAR' },
              { id: 'swim_bladder', nameTr: 'Yüzme Kesesi', x: 18, y: -8, layer: 'INTERNAL_ORGANS' },
              { id: 'heart', nameTr: 'İki Odacıklı Kalp', x: -45, y: 20, layer: 'INTERNAL_ORGANS' },
              { id: 'liver', nameTr: 'Karaciğer', x: -12, y: 18, layer: 'INTERNAL_ORGANS' },
            ]
          : [
              { id: 'skin', nameTr: specimen.species === 'FROG' ? 'Nemli Deri' : 'Dış Katman', x: -45, y: -40, layer: 'EXTERIOR' },
              { id: 'pectoral_muscle', nameTr: 'Göğüs Kasları ve Damarlar', x: 18, y: -42, layer: 'MUSCLE_VASCULAR' },
              { id: 'heart', nameTr: 'Kalp', x: -6, y: -44, layer: 'INTERNAL_ORGANS' },
              { id: 'lung', nameTr: 'Akciğer', x: 28, y: -46, layer: 'INTERNAL_ORGANS' },
              { id: 'liver', nameTr: 'Karaciğer', x: -18, y: 4, layer: 'INTERNAL_ORGANS' },
              { id: 'stomach', nameTr: 'Mide', x: 20, y: 18, layer: 'INTERNAL_ORGANS' },
              { id: 'kidney', nameTr: 'Böbrek', x: -24, y: 38, layer: 'INTERNAL_ORGANS' },
            ];

      if (includeAllLayers) return baseLabels;
      return baseLabels.filter((l) => l.layer === specimen.visibleLayer);
    }

    const organ = this.organs.get(entityId);
    if (!organ) return [];

    if (!organ.crossSectionOpen && !includeAllLayers) {
      return [
        {
          id: `${organ.organType.toLowerCase()}_outer`,
          nameTr: ORGAN_LABELS_TR[organ.organType],
          x: 0,
          y: 0,
          layer: 'EXTERIOR',
        },
      ];
    }

    switch (organ.organType) {
      case 'HEART':
        return [
          { id: 'right_atrium', nameTr: 'Sağ Kulakçık', x: -35, y: -32, layer: 'CROSS_SECTION' },
          { id: 'left_atrium', nameTr: 'Sol Kulakçık', x: 35, y: -32, layer: 'CROSS_SECTION' },
          { id: 'right_ventricle', nameTr: 'Sağ Karıncık (İnce Duvar)', x: -28, y: 24, layer: 'CROSS_SECTION' },
          { id: 'left_ventricle', nameTr: 'Sol Karıncık (Kalın Duvar)', x: 28, y: 26, layer: 'CROSS_SECTION' },
          { id: 'tricuspid', nameTr: 'Üçlü Kapakçık', x: -24, y: -4, layer: 'CROSS_SECTION' },
          { id: 'bicuspid', nameTr: 'İkili (Mitral) Kapakçık', x: 24, y: -4, layer: 'CROSS_SECTION' },
        ];
      case 'EYE':
        return [
          { id: 'cornea', nameTr: 'Saydam Tabaka (Kornea)', x: -58, y: 0, layer: 'CROSS_SECTION' },
          { id: 'pupil', nameTr: 'Göz Bebeği', x: -42, y: 0, layer: 'CROSS_SECTION' },
          { id: 'lens', nameTr: 'Göz Merceği', x: -24, y: 0, layer: 'CROSS_SECTION' },
          { id: 'retina', nameTr: 'Ağ Tabaka (Retina)', x: 52, y: 0, layer: 'CROSS_SECTION' },
          { id: 'optic_nerve', nameTr: 'Görme Siniri', x: 68, y: 8, layer: 'CROSS_SECTION' },
        ];
      case 'KIDNEY':
        return [
          { id: 'cortex', nameTr: 'Kabuk (Korteks)', x: -26, y: -18, layer: 'CROSS_SECTION' },
          { id: 'medulla', nameTr: 'Öz Bölgesi (Piramitler)', x: 0, y: -6, layer: 'CROSS_SECTION' },
          { id: 'pelvis', nameTr: 'Havuzcuk (Pelvis)', x: 24, y: 8, layer: 'CROSS_SECTION' },
          { id: 'nephron', nameTr: 'Nefron (Malpighi + Henle)', x: -12, y: 22, layer: 'CROSS_SECTION' },
        ];
      case 'BRAIN':
        return [
          { id: 'cortex_gray', nameTr: 'Beyin Kabuğu (Dış Boz Madde)', x: -18, y: -32, layer: 'CROSS_SECTION' },
          { id: 'white_matter', nameTr: 'İç Ak Madde', x: -12, y: -12, layer: 'CROSS_SECTION' },
          { id: 'cerebellum', nameTr: 'Beyincik (Hayat Ağacı)', x: 34, y: 18, layer: 'CROSS_SECTION' },
          { id: 'spinal_cord', nameTr: 'Omurilik (Dış Ak / İç Boz)', x: 46, y: 52, layer: 'CROSS_SECTION' },
        ];
      case 'LUNG':
        return [
          { id: 'bronchus', nameTr: 'Bronş ve Bronşçuklar', x: -10, y: -24, layer: 'CROSS_SECTION' },
          { id: 'alveoli', nameTr: 'Alveol Kesecikleri', x: 24, y: 6, layer: 'CROSS_SECTION' },
          { id: 'diaphragm', nameTr: 'Diyafram Zarı', x: 0, y: 56, layer: 'CROSS_SECTION' },
        ];
      case 'LIVER':
        return [
          { id: 'hepatic_lobes', nameTr: 'Karaciğer Lobları', x: -12, y: -8, layer: 'CROSS_SECTION' },
          { id: 'gallbladder', nameTr: 'Safra Kesesi', x: 22, y: 24, layer: 'CROSS_SECTION' },
          { id: 'pancreas_link', nameTr: 'Pankreas Hormon Bağlantısı', x: 34, y: 42, layer: 'CROSS_SECTION' },
        ];
      case 'STOMACH':
        return [
          { id: 'mucosa', nameTr: 'Mide Mukozası', x: 0, y: -14, layer: 'CROSS_SECTION' },
          { id: 'gastric_juice', nameTr: 'HCl + Pepsinöz Ortam', x: 6, y: 14, layer: 'CROSS_SECTION' },
        ];
    }
  }

  public setEntityPosition(entityId: string, pos: Vec2): boolean {
    const spec = this.specimens.get(entityId);
    if (spec) {
      spec.position = { x: pos.x, y: pos.y };
      return true;
    }
    const organ = this.organs.get(entityId);
    if (organ) {
      organ.position = { x: pos.x, y: pos.y };
      return true;
    }
    const sample = this.bloodSamples.get(entityId);
    if (sample) {
      sample.position = { x: pos.x, y: pos.y };
      return true;
    }
    return false;
  }

  public removeEntity(entityId: string): boolean {
    return (
      this.specimens.delete(entityId) ||
      this.organs.delete(entityId) ||
      this.bloodSamples.delete(entityId)
    );
  }

  /** Sabit zaman adımıyla canlı kalp döngüsü ve organ fizyolojisini günceller. */
  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    for (const organ of this.organs.values()) {
      if (organ.physiology.kind === 'HEART') {
        const p = organ.physiology;
        const beatsPerSec = p.bpm / 60;
        p.cyclePhase01 = (p.cyclePhase01 + safeDt * beatsPerSec) % 1.0;
        p.isSystole = p.cyclePhase01 < 0.35;
        p.avValves = p.isSystole ? 'CLOSED' : 'OPEN';
        p.semilunarValves = p.isSystole ? 'OPEN' : 'CLOSED';
      }
    }
  }

  public reset(): void {
    this.specimens.clear();
    this.organs.clear();
    this.bloodSamples.clear();
    this.idCounter = 0;
  }

  public dispose(): void {
    this.reset();
  }
}
