/**
 * @file PhysiologyAndWetLabEngine.ts
 * @description Motor 2: Omurilik Kurbağası Refleks Düzeneği, Doku İşleme (Ezme/Haşlama) ve
 * Katalaz (H2O2) Enzim Deneyi, Su Üstü Tarçın/Karabiber Yüzey Gerilimi Fiziği ve
 * Besin Ayıraçları / Mide Kimyasal Sindirim Motoru.
 */

import {
  ActionResult,
  clamp,
  clampDt,
  MAX_PARTICLES,
  OrganEntity,
  Vec2,
  WholeSpecimenEntity,
} from '../core/BiologicalEntity.js';

export type ReflexStimulusKind =
  | 'ACID_0_5'
  | 'ACID_1'
  | 'ACID_5'
  | 'PIN_PRICK'
  | 'WARM_WATER';

export interface ReflexStimulusPayload {
  kind: ReflexStimulusKind;
  waterTempC?: number;
}

export interface SpinalFrogRig {
  id: string;
  specimenId: string;
  isDecerebrated: boolean;
  spinalCordIntact: boolean;
  localAnestheticApplied: boolean;
  lastStimulus: ReflexStimulusKind | null;
  reflexTriggered: boolean;
  latencyMs: number | null;
  elapsedMs: number;
  impulseProgress01: number;
  legFlexionAngleDeg: number;
  targetFlexionAngleDeg: number;
}

export interface CatalaseTubeState {
  id: string;
  organId: string;
  tissueState: OrganEntity['tissueState'];
  surfaceAreaMultiplier: number;
  enzymeActivityFactor: number;
  h2o2ConcentrationPct: number;
  tissueMassGrams: number;
  o2RateMlPerSec: number;
  totalO2ProducedMl: number;
  foamHeightMm: number;
}

export interface FlameTestResult {
  reignitesFlame: boolean;
  flameIntensity01: number;
  o2RateMlPerSec: number;
}

export type SurfaceParticleKind = 'CINNAMON' | 'PEPPER';

export interface SurfaceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface SurfaceTensionBeakerState {
  id: string;
  particleKind: SurfaceParticleKind;
  beakerRadiusPx: number;
  surfaceTensionMnPerM: number;
  detergentAddedDrops: number;
  detergentOrigin: Vec2;
  particles: SurfaceParticle[];
}

export type FoodSampleType = 'STARCH' | 'PROTEIN' | 'LIPID' | 'GLUCOSE' | 'WATER';
export type ReagentType = 'LUGOL' | 'BIURET' | 'SUDAN_III' | 'BENEDICT';

export interface FoodIndicatorTestInput {
  foodSample: FoodSampleType;
  reagent: ReagentType;
  isHeated: boolean;
}

export interface FoodIndicatorTestResult {
  positive: boolean;
  resultColorHex: string;
  colorNameTr: string;
  requiresHeat: boolean;
}

export interface ProteinDigestionInput {
  hasPepsin: boolean;
  hasHcl: boolean;
  temperatureC: number;
  elapsedMin: number;
}

export interface ProteinDigestionResult {
  pH: number;
  digestionPct: number;
  polypeptideYieldPct: number;
  enzymeDenatured: boolean;
}

export class PhysiologyAndWetLabEngine {
  private reflexRigs = new Map<string, SpinalFrogRig>();
  private catalaseTubes = new Map<string, CatalaseTubeState>();
  private surfaceBeakers = new Map<string, SurfaceTensionBeakerState>();
  private idCounter = 0;

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}_${this.idCounter}`;
  }

  /** Başı ayrılmış (decerebrated) kurbağayı statif/askıya asar. */
  public mountFrogOnStand(
    frog: WholeSpecimenEntity,
    rigId?: string
  ): ActionResult<SpinalFrogRig> {
    if (frog.species !== 'FROG') {
      return { ok: false, reason: 'Refleks askısı yalnızca Kurbağa örneği için kullanılabilir.' };
    }
    if (!frog.isDecerebrated) {
      return {
        ok: false,
        reason: 'Omurilik refleks düzeneği için önce boyun (cervical) kesisi yapılmalıdır.',
      };
    }

    const id = rigId ?? this.nextId('frog_rig');
    const rig: SpinalFrogRig = {
      id,
      specimenId: frog.id,
      isDecerebrated: true,
      spinalCordIntact: true,
      localAnestheticApplied: false,
      lastStimulus: null,
      reflexTriggered: false,
      latencyMs: null,
      elapsedMs: 0,
      impulseProgress01: 0,
      legFlexionAngleDeg: 0,
      targetFlexionAngleDeg: 0,
    };
    this.reflexRigs.set(id, rig);
    return { ok: true, data: rig };
  }

  public getReflexRig(rigId: string): SpinalFrogRig | undefined {
    return this.reflexRigs.get(rigId);
  }

  public applyLocalAnesthetic(
    rigId: string,
    applied: boolean
  ): ActionResult<SpinalFrogRig> {
    const rig = this.reflexRigs.get(rigId);
    if (!rig) return { ok: false, reason: `Refleks düzeneği bulunamadı: ${rigId}` };
    rig.localAnestheticApplied = applied;
    if (applied) {
      rig.reflexTriggered = false;
      rig.targetFlexionAngleDeg = 0;
      rig.legFlexionAngleDeg = 0;
    }
    return { ok: true, data: { ...rig } };
  }

  public destroySpinalCord(rigId: string): ActionResult<SpinalFrogRig> {
    const rig = this.reflexRigs.get(rigId);
    if (!rig) return { ok: false, reason: `Refleks düzeneği bulunamadı: ${rigId}` };
    rig.spinalCordIntact = false;
    rig.reflexTriggered = false;
    rig.targetFlexionAngleDeg = 0;
    rig.legFlexionAngleDeg = 0;
    return { ok: true, data: { ...rig } };
  }

  /** Askıdaki kurbağanın arka ayağına uyaran uygular ve tepki süresini hesaplar. */
  public stimulateHindLeg(
    rigId: string,
    stimulus: ReflexStimulusPayload
  ): ActionResult<SpinalFrogRig> {
    const rig = this.reflexRigs.get(rigId);
    if (!rig) return { ok: false, reason: `Refleks düzeneği bulunamadı: ${rigId}` };

    rig.lastStimulus = stimulus.kind;
    rig.elapsedMs = 0;
    rig.impulseProgress01 = 0;

    if (!rig.isDecerebrated || !rig.spinalCordIntact || rig.localAnestheticApplied) {
      rig.reflexTriggered = false;
      rig.latencyMs = null;
      rig.targetFlexionAngleDeg = 0;
      rig.legFlexionAngleDeg = 0;
      return { ok: true, data: { ...rig } };
    }

    let latencyMs: number | null = null;
    let targetAngle = 0;

    switch (stimulus.kind) {
      case 'ACID_0_5':
        latencyMs = 1450;
        targetAngle = 28;
        break;
      case 'ACID_1':
        latencyMs = 780;
        targetAngle = 46;
        break;
      case 'ACID_5':
        latencyMs = 320;
        targetAngle = 68;
        break;
      case 'PIN_PRICK':
        latencyMs = 180;
        targetAngle = 62;
        break;
      case 'WARM_WATER': {
        const temp = stimulus.waterTempC ?? 25;
        if (temp >= 45) {
          latencyMs = Math.round(clamp(900 - (temp - 45) * 22, 240, 900));
          targetAngle = Math.round(clamp(35 + (temp - 45) * 1.4, 35, 72));
        } else {
          latencyMs = null;
          targetAngle = 0;
        }
        break;
      }
    }

    if (latencyMs === null) {
      rig.reflexTriggered = false;
      rig.latencyMs = null;
      rig.targetFlexionAngleDeg = 0;
      rig.legFlexionAngleDeg = 0;
    } else {
      rig.reflexTriggered = true;
      rig.latencyMs = latencyMs;
      rig.targetFlexionAngleDeg = targetAngle;
      rig.legFlexionAngleDeg = 0;
    }

    return { ok: true, data: { ...rig } };
  }

  /** Doku işleme 1: Karaciğeri havanda ezer -> substrat yüzeyi artar. */
  public crushLiverInMortar(organ: OrganEntity): ActionResult<OrganEntity> {
    if (organ.organType !== 'LIVER') {
      return { ok: false, reason: 'Havan ezme işlemi yalnızca Karaciğer dokusu için tanımlıdır.' };
    }
    if (organ.tissueState === 'BOILED') {
      organ.surfaceAreaMultiplier = 3.2;
      // Haşlanmış dokuda enzim zaten denatüre olduğu için aktivite 0 kalır
      organ.enzymeActivityFactor = 0;
      return { ok: true, data: organ };
    }
    organ.tissueState = 'CRUSHED';
    organ.surfaceAreaMultiplier = 3.2;
    organ.enzymeActivityFactor = 1.0;
    return { ok: true, data: organ };
  }

  /** Doku işleme 2: Karaciğeri beherde haşlar -> >= 70°C sıcaklıkta katalaz denatüre olur. */
  public boilLiverInBeaker(
    organ: OrganEntity,
    waterTempC: number
  ): ActionResult<OrganEntity> {
    if (organ.organType !== 'LIVER') {
      return { ok: false, reason: 'Haşlama işlemi yalnızca Karaciğer dokusu için tanımlıdır.' };
    }
    const safeTemp = clamp(waterTempC, 0, 120);
    organ.temperatureC = safeTemp;
    if (safeTemp >= 70) {
      organ.tissueState = 'BOILED';
      organ.enzymeActivityFactor = 0.0;
    } else if (safeTemp > 45 && organ.tissueState !== 'BOILED') {
      organ.enzymeActivityFactor = Math.round(clamp(1 - (safeTemp - 45) / 25, 0.05, 1) * 100) / 100;
    }
    return { ok: true, data: organ };
  }

  /** Karaciğer + H2O2 katalaz deney tüpü oluşturur ve O2 gaz çıkış hızını hesaplar. */
  public createCatalaseTube(
    tubeId: string,
    organ: OrganEntity,
    h2o2ConcentrationPct: number = 6,
    tissueMassGrams: number = 5
  ): ActionResult<CatalaseTubeState> {
    if (organ.organType !== 'LIVER') {
      return { ok: false, reason: 'Katalaz deneyi için Karaciğer dokusu gereklidir.' };
    }
    const conc = clamp(h2o2ConcentrationPct, 0, 30);
    const mass = clamp(tissueMassGrams, 0.5, 30);
    const o2Rate =
      Math.round(
        organ.enzymeActivityFactor *
          organ.surfaceAreaMultiplier *
          (conc / 6) *
          (mass / 5) *
          1.45 *
          1000
      ) / 1000;

    const tube: CatalaseTubeState = {
      id: tubeId,
      organId: organ.id,
      tissueState: organ.tissueState,
      surfaceAreaMultiplier: organ.surfaceAreaMultiplier,
      enzymeActivityFactor: organ.enzymeActivityFactor,
      h2o2ConcentrationPct: conc,
      tissueMassGrams: mass,
      o2RateMlPerSec: o2Rate,
      totalO2ProducedMl: 0,
      foamHeightMm: 0,
    };
    this.catalaseTubes.set(tubeId, tube);
    return { ok: true, data: tube };
  }

  public getCatalaseTube(tubeId: string): CatalaseTubeState | undefined {
    return this.catalaseTubes.get(tubeId);
  }

  /** Tüp ağzına yaklaştırılan kor halindeki kıvılcım/alev testi. */
  public performFlameTest(tubeId: string): ActionResult<FlameTestResult> {
    const tube = this.catalaseTubes.get(tubeId);
    if (!tube) return { ok: false, reason: `Katalaz tüpü bulunamadı: ${tubeId}` };
    const intensity = clamp(tube.o2RateMlPerSec / 3.5, 0, 1);
    return {
      ok: true,
      data: {
        reignitesFlame: tube.o2RateMlPerSec >= 0.4,
        flameIntensity01: Math.round(intensity * 100) / 100,
        o2RateMlPerSec: tube.o2RateMlPerSec,
      },
    };
  }

  /** Su üstü tarçın / karabiber yüzey gerilimi beheri (en fazla 120 parçacık). */
  public createSurfaceTensionBeaker(
    id: string,
    particleKind: SurfaceParticleKind = 'CINNAMON',
    requestedCount: number = 80,
    beakerRadiusPx: number = 90
  ): SurfaceTensionBeakerState {
    const count = Math.min(Math.max(10, Math.floor(requestedCount)), MAX_PARTICLES);
    const radius = clamp(beakerRadiusPx, 40, 200);
    const particles: SurfaceParticle[] = [];

    // Deterministik altın açı spiral dağılımı (Math.random dalgalanması yok)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const r = radius * 0.62 * Math.sqrt((i + 0.5) / count);
      const theta = i * goldenAngle;
      particles.push({
        x: Math.round(r * Math.cos(theta) * 100) / 100,
        y: Math.round(r * Math.sin(theta) * 100) / 100,
        vx: 0,
        vy: 0,
        radius: 2 + (i % 3) * 0.6,
      });
    }

    const state: SurfaceTensionBeakerState = {
      id,
      particleKind,
      beakerRadiusPx: radius,
      surfaceTensionMnPerM: 72.8,
      detergentAddedDrops: 0,
      detergentOrigin: { x: 0, y: 0 },
      particles,
    };
    this.surfaceBeakers.set(id, state);
    return state;
  }

  public getSurfaceTensionBeaker(id: string): SurfaceTensionBeakerState | undefined {
    return this.surfaceBeakers.get(id);
  }

  /** Behere deterjan/sabun damlatır; yüzey gerilimi düşer ve parçacıklar kenara itilir. */
  public addDetergentDrop(
    id: string,
    originX: number = 0,
    originY: number = 0,
    drops: number = 1
  ): ActionResult<SurfaceTensionBeakerState> {
    const beaker = this.surfaceBeakers.get(id);
    if (!beaker) return { ok: false, reason: `Beher bulunamadı: ${id}` };

    beaker.detergentAddedDrops = clamp(beaker.detergentAddedDrops + drops, 1, 10);
    beaker.detergentOrigin = { x: originX, y: originY };
    beaker.surfaceTensionMnPerM =
      Math.round(clamp(72.8 - beaker.detergentAddedDrops * 16, 26, 72.8) * 10) / 10;

    // İlk ani Marangoni itme hızı ver (yüzey gerilimi gradyanı tanecikleri kenara taşır)
    for (const p of beaker.particles) {
      const dx = p.x - originX;
      const dy = p.y - originY;
      const dist = Math.hypot(dx, dy) || 0.5;
      const push = clamp(480 / Math.max(dist, 6), 140, 280);
      p.vx += (dx / dist) * push;
      p.vy += (dy / dist) * push;
    }

    return { ok: true, data: beaker };
  }

  /** Besin ayıraçları: Lugol, Biüret, Sudan III, Benedict (+ısıtıcı). */
  public runFoodIndicatorTest(
    input: FoodIndicatorTestInput
  ): FoodIndicatorTestResult {
    const { foodSample, reagent, isHeated } = input;
    switch (reagent) {
      case 'LUGOL':
        return foodSample === 'STARCH'
          ? { positive: true, resultColorHex: '#1E1B4B', colorNameTr: 'Mavi-Mor', requiresHeat: false }
          : { positive: false, resultColorHex: '#B45309', colorNameTr: 'Amber Sarısı', requiresHeat: false };
      case 'BIURET':
        return foodSample === 'PROTEIN'
          ? { positive: true, resultColorHex: '#7E22CE', colorNameTr: 'Menekşe Moru', requiresHeat: false }
          : { positive: false, resultColorHex: '#0284C7', colorNameTr: 'Açık Mavi', requiresHeat: false };
      case 'SUDAN_III':
        return foodSample === 'LIPID'
          ? { positive: true, resultColorHex: '#DC2626', colorNameTr: 'Parlak Kırmızı', requiresHeat: false }
          : { positive: false, resultColorHex: '#FDBA74', colorNameTr: 'Soluk Turuncu', requiresHeat: false };
      case 'BENEDICT':
        if (foodSample === 'GLUCOSE' && isHeated) {
          return { positive: true, resultColorHex: '#C2410C', colorNameTr: 'Kiremit Kırmızısı', requiresHeat: true };
        }
        return { positive: false, resultColorHex: '#0EA5E9', colorNameTr: 'Berrak Mavi', requiresHeat: true };
    }
  }

  /** Mide asidi (HCl) + Pepsin enzimiyle protein sindirimi simülasyonu. */
  public simulateProteinDigestion(
    input: ProteinDigestionInput
  ): ProteinDigestionResult {
    const pH = input.hasHcl ? 2.0 : 6.8;
    const temp = clamp(input.temperatureC, 0, 95);
    const enzymeDenatured = temp >= 65;

    if (!input.hasPepsin || enzymeDenatured) {
      return {
        pH,
        digestionPct: 0,
        polypeptideYieldPct: 0,
        enzymeDenatured,
      };
    }

    // Pepsin pH 2.0 ve 37°C civarında optimum çalışır
    const phFactor = input.hasHcl ? 1.0 : 0.08;
    const tempFactor = clamp(Math.exp(-Math.pow((temp - 37) / 14, 2)), 0.05, 1);
    const timeFactor = clamp(input.elapsedMin / 45, 0, 1);
    const digestionPct = Math.round(phFactor * tempFactor * timeFactor * 1000) / 10;

    return {
      pH,
      digestionPct,
      polypeptideYieldPct: digestionPct,
      enzymeDenatured: false,
    };
  }

  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    // 1. Omurilik kurbağası refleks kronometresi ve impuls ilerlemesi
    for (const rig of this.reflexRigs.values()) {
      if (rig.reflexTriggered && rig.latencyMs !== null) {
        rig.elapsedMs += safeDt * 1000;
        rig.impulseProgress01 = clamp(rig.elapsedMs / rig.latencyMs, 0, 1);
        if (rig.elapsedMs >= rig.latencyMs) {
          rig.legFlexionAngleDeg = rig.targetFlexionAngleDeg;
        }
      }
    }

    // 2. Katalaz O2 gaz çıkışı ve köpük seviyesi
    for (const tube of this.catalaseTubes.values()) {
      if (tube.o2RateMlPerSec > 0) {
        tube.totalO2ProducedMl =
          Math.round((tube.totalO2ProducedMl + tube.o2RateMlPerSec * safeDt) * 1000) / 1000;
        tube.foamHeightMm =
          Math.round(clamp(tube.foamHeightMm + tube.o2RateMlPerSec * 4.2 * safeDt, 0, 85) * 100) /
          100;
      }
    }

    // 3. Tarçın / karabiber yüzey gerilimi parçacık dinamiği (max 120 parçacık)
    for (const beaker of this.surfaceBeakers.values()) {
      if (beaker.detergentAddedDrops <= 0) continue;
      const limitR = beaker.beakerRadiusPx - 4;
      for (const p of beaker.particles) {
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vx *= Math.exp(-2.0 * safeDt);
        p.vy *= Math.exp(-2.0 * safeDt);

        const dist = Math.hypot(p.x, p.y);
        if (dist > limitR) {
          const scale = limitR / dist;
          p.x *= scale;
          p.y *= scale;
          p.vx = 0;
          p.vy = 0;
        }
      }
    }
  }

  public getAllReflexRigs(): SpinalFrogRig[] {
    return Array.from(this.reflexRigs.values());
  }

  public getAllCatalaseTubes(): CatalaseTubeState[] {
    return Array.from(this.catalaseTubes.values());
  }

  public getAllSurfaceTensionBeakers(): SurfaceTensionBeakerState[] {
    return Array.from(this.surfaceBeakers.values());
  }

  public removeItem(id: string): boolean {
    return (
      this.reflexRigs.delete(id) ||
      this.catalaseTubes.delete(id) ||
      this.surfaceBeakers.delete(id)
    );
  }

  public reset(): void {
    this.reflexRigs.clear();
    this.catalaseTubes.clear();
    this.surfaceBeakers.clear();
    this.idCounter = 0;
  }

  public dispose(): void {
    this.reset();
  }
}
