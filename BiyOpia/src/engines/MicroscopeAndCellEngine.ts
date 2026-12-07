/**
 * @file MicroscopeAndCellEngine.ts
 * @description Motor 3: Sanal Optik Işık Mikroskobu (4x/10x/40x/100x, diyafram, kaba/ince odak),
 * Evrensel Lam Hazırlama (Kan/Soğan/Stoma/Tatlı Su), Osmoz-Turgor-Plazmoliz-Hemoliz
 * ve Mitoz / Mayoz Evre Kontrol Motoru.
 */

import {
  ActionResult,
  BloodSampleEntity,
  clamp,
  clampDt,
} from '../core/BiologicalEntity.js';

export type ObjectivePower = 4 | 10 | 40 | 100;

export type SlideSampleKind =
  | 'BLOOD'
  | 'ONION_SKIN'
  | 'LEAF_STOMA'
  | 'POND_WATER'
  | 'ONION_ROOT_MITOSIS'
  | 'MEIOSIS_SLIDE'
  | 'POTATO_TISSUE';

export type SlideDropKind =
  | 'DISTILLED_WATER_HYPOTONIC'
  | 'ISOTONIC_SALINE'
  | 'SALT_WATER_HYPERTONIC'
  | 'METHYLENE_BLUE';

export type CellOsmoticState =
  | 'TURGID'
  | 'NORMAL'
  | 'PLASMOLYZED'
  | 'HEMOLYZED'
  | 'CRENATED';

export type MicrobeSpecies = 'AMOEBA' | 'EUGLENA' | 'PARAMECIUM';

export interface PondMicrobe {
  id: string;
  species: MicrobeSpecies;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phototaxisTarget01: number;
  contractileVacuoleRatePerMin: number;
}

export interface MicroscopeSlideState {
  id: string;
  sampleKind: SlideSampleKind;
  stained: boolean;
  solutionTonicity: 'HYPOTONIC' | 'ISOTONIC' | 'HYPERTONIC';
  cellVolumeRatio: number;
  osmoticPressureAtm: number;
  turgorPressureAtm: number;
  cellState: CellOsmoticState;
  stomaAperturePct: number;
  bloodSampleId?: string;
  microbes: PondMicrobe[];
  divisionProgress01: number;
  divisionStageNameTr: string;
  chromosomeCount: number;
  crossingOverOccurred: boolean;
}

export interface MicroscopeOpticalState {
  objective: ObjectivePower;
  ocular: number;
  totalMagnification: number;
  diaphragmLight01: number;
  coarseFocus0100: number;
  fineFocus0100: number;
  optimalCoarse: number;
  optimalFine: number;
  focusError: number;
  blurRadiusPx: number;
  isInFocus: boolean;
  fieldOfViewMm: number;
  mountedSlideId: string | null;
}

const OPTIMAL_FOCUS_BY_OBJECTIVE: Record<
  ObjectivePower,
  { coarse: number; fine: number; fovMm: number; fineWeight: number }
> = {
  4: { coarse: 30, fine: 50, fovMm: 4.5, fineWeight: 0.12 },
  10: { coarse: 52, fine: 50, fovMm: 1.8, fineWeight: 0.25 },
  40: { coarse: 74, fine: 62, fovMm: 0.45, fineWeight: 0.55 },
  100: { coarse: 88, fine: 70, fovMm: 0.18, fineWeight: 0.85 },
};

function evaluateDivisionStage(
  kind: SlideSampleKind,
  progress01: number
): { stageNameTr: string; chromosomeCount: number; crossingOverOccurred: boolean } {
  const p = clamp(progress01, 0, 1);
  if (kind === 'MEIOSIS_SLIDE') {
    if (p < 0.15) return { stageNameTr: 'İnterfaz (DNA Eşlenmesi)', chromosomeCount: 16, crossingOverOccurred: false };
    if (p < 0.32) return { stageNameTr: 'Profaz I (Tetrat ve Krossing-Over)', chromosomeCount: 16, crossingOverOccurred: true };
    if (p < 0.45) return { stageNameTr: 'Metafaz I', chromosomeCount: 16, crossingOverOccurred: true };
    if (p < 0.58) return { stageNameTr: 'Anafaz I (Homolog Ayrılması)', chromosomeCount: 16, crossingOverOccurred: true };
    if (p < 0.7) return { stageNameTr: 'Telofaz I & Sitokinez (n = 8)', chromosomeCount: 8, crossingOverOccurred: true };
    if (p < 0.85) return { stageNameTr: 'Profaz II / Metafaz II', chromosomeCount: 8, crossingOverOccurred: true };
    return { stageNameTr: 'Telofaz II (4 Haploit Hücre, n = 8)', chromosomeCount: 8, crossingOverOccurred: true };
  }

  // Soğan kökü ucu mitozu (2n = 16)
  if (p < 0.2) return { stageNameTr: 'İnterfaz', chromosomeCount: 16, crossingOverOccurred: false };
  if (p < 0.4) return { stageNameTr: 'Profaz', chromosomeCount: 16, crossingOverOccurred: false };
  if (p < 0.6) return { stageNameTr: 'Metafaz (Ekvatoral Düzlem)', chromosomeCount: 16, crossingOverOccurred: false };
  if (p < 0.8) return { stageNameTr: 'Anafaz (Kardeş Kromatit Ayrılması)', chromosomeCount: 32, crossingOverOccurred: false };
  return { stageNameTr: 'Telofaz & Ara Lamel (2n = 16)', chromosomeCount: 16, crossingOverOccurred: false };
}

export class MicroscopeAndCellEngine {
  private slides = new Map<string, MicroscopeSlideState>();
  private optics: MicroscopeOpticalState = {
    objective: 10,
    ocular: 10,
    totalMagnification: 100,
    diaphragmLight01: 0.75,
    coarseFocus0100: 52,
    fineFocus0100: 50,
    optimalCoarse: 52,
    optimalFine: 50,
    focusError: 0,
    blurRadiusPx: 0,
    isInFocus: true,
    fieldOfViewMm: 1.8,
    mountedSlideId: null,
  };

  private recomputeFocus(): void {
    const spec = OPTIMAL_FOCUS_BY_OBJECTIVE[this.optics.objective];
    this.optics.optimalCoarse = spec.coarse;
    this.optics.optimalFine = spec.fine;
    this.optics.fieldOfViewMm = spec.fovMm;
    this.optics.totalMagnification = this.optics.objective * this.optics.ocular;

    const coarseDiff = Math.abs(this.optics.coarseFocus0100 - spec.coarse);
    const fineDiff = Math.abs(this.optics.fineFocus0100 - spec.fine);
    const error = coarseDiff * 0.85 + fineDiff * spec.fineWeight;

    this.optics.focusError = Math.round(error * 100) / 100;
    this.optics.blurRadiusPx = Math.round(clamp(error * 0.24, 0, 14) * 100) / 100;
    this.optics.isInFocus = error <= 2.5;
  }

  public getOpticalState(): MicroscopeOpticalState {
    return { ...this.optics };
  }

  public setObjective(objective: ObjectivePower): MicroscopeOpticalState {
    this.optics.objective = objective;
    this.recomputeFocus();
    return this.getOpticalState();
  }

  public setDiaphragmLight(light01: number): MicroscopeOpticalState {
    this.optics.diaphragmLight01 = clamp(light01, 0.05, 1);
    return this.getOpticalState();
  }

  public setCoarseFocus(value0100: number): MicroscopeOpticalState {
    this.optics.coarseFocus0100 = clamp(value0100, 0, 100);
    this.recomputeFocus();
    return this.getOpticalState();
  }

  public setFineFocus(value0100: number): MicroscopeOpticalState {
    this.optics.fineFocus0100 = clamp(value0100, 0, 100);
    this.recomputeFocus();
    return this.getOpticalState();
  }

  /** Kaba ve ince ayarı seçili objektifin net odak noktasına hizalar. */
  public autoFocus(): MicroscopeOpticalState {
    const spec = OPTIMAL_FOCUS_BY_OBJECTIVE[this.optics.objective];
    this.optics.coarseFocus0100 = spec.coarse;
    this.optics.fineFocus0100 = spec.fine;
    this.recomputeFocus();
    return this.getOpticalState();
  }

  /** Boş lama kan, soğan zarı, yaprak stoması veya tatlı su örneği hazırlar. */
  public prepareSlide(
    id: string,
    sampleKind: SlideSampleKind,
    bloodSample?: BloodSampleEntity
  ): MicroscopeSlideState {
    const microbes: PondMicrobe[] =
      sampleKind === 'POND_WATER'
        ? [
            { id: 'm_amoeba', species: 'AMOEBA', x: -30, y: 15, vx: 4, vy: -3, phototaxisTarget01: 0, contractileVacuoleRatePerMin: 6 },
            { id: 'm_euglena', species: 'EUGLENA', x: 10, y: -20, vx: 14, vy: 8, phototaxisTarget01: 0.75, contractileVacuoleRatePerMin: 5 },
            { id: 'm_paramecium', species: 'PARAMECIUM', x: 35, y: 25, vx: -18, vy: 11, phototaxisTarget01: 0, contractileVacuoleRatePerMin: 10 },
          ]
        : [];

    const div = evaluateDivisionStage(sampleKind, 0);
    const slide: MicroscopeSlideState = {
      id,
      sampleKind,
      stained: false,
      solutionTonicity: 'ISOTONIC',
      cellVolumeRatio: 1.0,
      osmoticPressureAtm: 7.2,
      turgorPressureAtm: sampleKind === 'BLOOD' ? 0 : 2.5,
      cellState: 'NORMAL',
      stomaAperturePct: sampleKind === 'LEAF_STOMA' ? 48 : 0,
      bloodSampleId: bloodSample?.id,
      microbes,
      divisionProgress01: 0,
      divisionStageNameTr: div.stageNameTr,
      chromosomeCount: div.chromosomeCount,
      crossingOverOccurred: div.crossingOverOccurred,
    };

    this.slides.set(id, slide);
    return slide;
  }

  public getSlide(id: string): MicroscopeSlideState | undefined {
    return this.slides.get(id);
  }

  public mountSlide(slideId: string): ActionResult<MicroscopeOpticalState> {
    if (!this.slides.has(slideId)) {
      return { ok: false, reason: `Lam bulunamadı: ${slideId}` };
    }
    this.optics.mountedSlideId = slideId;
    return { ok: true, data: this.getOpticalState() };
  }

  /** Lama damlalıkla çözelti (saf su / izotonik / tuzlu su / metilen mavisi) uygular. */
  public applyDropToSlide(
    slideId: string,
    drop: SlideDropKind
  ): ActionResult<MicroscopeSlideState> {
    const slide = this.slides.get(slideId);
    if (!slide) return { ok: false, reason: `Lam bulunamadı: ${slideId}` };

    if (drop === 'METHYLENE_BLUE') {
      slide.stained = true;
      return { ok: true, data: { ...slide } };
    }

    const isAnimalCell = slide.sampleKind === 'BLOOD';

    if (drop === 'DISTILLED_WATER_HYPOTONIC') {
      slide.solutionTonicity = 'HYPOTONIC';
      if (isAnimalCell) {
        // Hücre çeperi olmadığı için hipotonik ortamda alyuvar şişer ve hemoliz olur
        slide.cellVolumeRatio = 1.48;
        slide.osmoticPressureAtm = 4.1;
        slide.turgorPressureAtm = 0;
        slide.cellState = 'HEMOLYZED';
      } else {
        // Bitki hücresi çeper sayesinde hemoliz olmaz; turgor durumuna geçer, stoma açılır
        slide.cellVolumeRatio = 1.18;
        slide.osmoticPressureAtm = 4.6;
        slide.turgorPressureAtm = 7.4;
        slide.cellState = 'TURGID';
        if (slide.sampleKind === 'LEAF_STOMA') {
          slide.stomaAperturePct = 94;
        }
      }
    } else if (drop === 'SALT_WATER_HYPERTONIC') {
      slide.solutionTonicity = 'HYPERTONIC';
      if (isAnimalCell) {
        slide.cellVolumeRatio = 0.68;
        slide.osmoticPressureAtm = 11.4;
        slide.turgorPressureAtm = 0;
        slide.cellState = 'CRENATED';
      } else {
        slide.cellVolumeRatio = 0.74;
        slide.osmoticPressureAtm = 11.8;
        slide.turgorPressureAtm = 0;
        slide.cellState = 'PLASMOLYZED';
        if (slide.sampleKind === 'LEAF_STOMA') {
          slide.stomaAperturePct = 8;
        }
      }
    } else {
      slide.solutionTonicity = 'ISOTONIC';
      slide.cellVolumeRatio = 1.0;
      slide.osmoticPressureAtm = 7.2;
      slide.turgorPressureAtm = isAnimalCell ? 0 : 2.5;
      slide.cellState = 'NORMAL';
      if (slide.sampleKind === 'LEAF_STOMA') {
        slide.stomaAperturePct = 48;
      }
    }

    return { ok: true, data: { ...slide } };
  }

  /** Soğan kökü mitozu veya mayoz krossing-over evre sürgüsünü günceller. */
  public setDivisionProgress(
    slideId: string,
    progress01: number
  ): ActionResult<MicroscopeSlideState> {
    const slide = this.slides.get(slideId);
    if (!slide) return { ok: false, reason: `Lam bulunamadı: ${slideId}` };
    const p = clamp(progress01, 0, 1);
    const info = evaluateDivisionStage(slide.sampleKind, p);
    slide.divisionProgress01 = p;
    slide.divisionStageNameTr = info.stageNameTr;
    slide.chromosomeCount = info.chromosomeCount;
    slide.crossingOverOccurred = info.crossingOverOccurred;
    return { ok: true, data: { ...slide } };
  }

  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    const bound = 70;
    const light = this.optics.diaphragmLight01;

    for (const slide of this.slides.values()) {
      if (slide.sampleKind !== 'POND_WATER') continue;
      for (const m of slide.microbes) {
        if (m.species === 'EUGLENA') {
          // Işık şiddeti yüksekse fototaksi ile merkeze (ışık odağına) yönelir
          m.phototaxisTarget01 = light;
          m.vx += (-m.x * 0.4 * light) * safeDt;
          m.vy += (-m.y * 0.4 * light) * safeDt;
        }
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;

        if (m.x > bound || m.x < -bound) {
          m.x = clamp(m.x, -bound, bound);
          m.vx = -m.vx;
        }
        if (m.y > bound || m.y < -bound) {
          m.y = clamp(m.y, -bound, bound);
          m.vy = -m.vy;
        }

        // Tatlı su (hipotonik) ortamda kontraktil koful atım hızı artar
        m.contractileVacuoleRatePerMin =
          slide.solutionTonicity === 'HYPOTONIC' ? 14 : slide.solutionTonicity === 'HYPERTONIC' ? 2 : 8;
      }
    }
  }

  public getAllSlides(): MicroscopeSlideState[] {
    return Array.from(this.slides.values());
  }

  public reset(): void {
    this.slides.clear();
    this.optics = {
      objective: 10,
      ocular: 10,
      totalMagnification: 100,
      diaphragmLight01: 0.75,
      coarseFocus0100: 52,
      fineFocus0100: 50,
      optimalCoarse: 52,
      optimalFine: 50,
      focusError: 0,
      blurRadiusPx: 0,
      isInFocus: true,
      fieldOfViewMm: 1.8,
      mountedSlideId: null,
    };
  }

  public dispose(): void {
    this.reset();
  }
}
