/**
 * @file BioenergeticsEngine.ts
 * @description Motor 4: Elodea Fotosentez (Engelmann Dalga Boyu Spektrumu),
 * Maya Oksijenli/Oksijensiz Solunum (Fermantasyon Balon Düzeneği) ve
 * Enzim Kinetiği (Sıcaklık, pH, Substrat, Yarışmalı/Yarışmasız İnhibitör) Motoru.
 */

import { clamp, clampDt, MAX_PARTICLES } from '../core/BiologicalEntity.js';

export type LightSpectrumColor =
  | 'DARK'
  | 'VIOLET'
  | 'BLUE'
  | 'GREEN'
  | 'YELLOW'
  | 'RED';

export interface PhotosynthesisParams {
  lightColor: LightSpectrumColor;
  lightIntensityPct: number;
  co2SodaDrops: number;
  temperatureC: number;
}

export interface GasBubbleParticle {
  x: number;
  y: number;
  vy: number;
  radius: number;
}

export interface PhotosynthesisSnapshot extends PhotosynthesisParams {
  wavelengthNm: number;
  absorptionEfficiency01: number;
  bubblesPerMinute: number;
  o2RateMlPerMin: number;
  bubbles: GasBubbleParticle[];
}

export interface FermentationParams {
  sugarGrams: number;
  yeastGrams: number;
  temperatureC: number;
  oxygenAvailable: boolean;
}

export interface FermentationSnapshot extends FermentationParams {
  co2RateMlPerMin: number;
  totalCo2Ml: number;
  ethanolFraction01: number;
  balloonRadiusCm: number;
  enzymeDenatured: boolean;
}

export type InhibitorKind = 'NONE' | 'COMPETITIVE' | 'NON_COMPETITIVE';

export interface EnzymeKineticsInput {
  temperatureC: number;
  pH: number;
  optimalTempC?: number;
  optimalPh?: number;
  substrateConcMm: number;
  inhibitorKind: InhibitorKind;
  inhibitorConcMm: number;
}

export interface EnzymeKineticsResult {
  reactionRate: number;
  vMaxEffective: number;
  kmApparent: number;
  tempFactor01: number;
  phFactor01: number;
  denatured: boolean;
}

const SPECTRUM_INFO: Record<
  LightSpectrumColor,
  { wavelengthNm: number; efficiency01: number }
> = {
  DARK: { wavelengthNm: 0, efficiency01: 0 },
  VIOLET: { wavelengthNm: 410, efficiency01: 0.92 },
  BLUE: { wavelengthNm: 450, efficiency01: 0.96 },
  GREEN: { wavelengthNm: 535, efficiency01: 0.16 },
  YELLOW: { wavelengthNm: 580, efficiency01: 0.34 },
  RED: { wavelengthNm: 665, efficiency01: 0.88 },
};

export class BioenergeticsEngine {
  private photoState: PhotosynthesisSnapshot = {
    lightColor: 'BLUE',
    lightIntensityPct: 80,
    co2SodaDrops: 4,
    temperatureC: 25,
    wavelengthNm: 450,
    absorptionEfficiency01: 0.96,
    bubblesPerMinute: 0,
    o2RateMlPerMin: 0,
    bubbles: [],
  };

  private fermState: FermentationSnapshot = {
    sugarGrams: 10,
    yeastGrams: 4,
    temperatureC: 35,
    oxygenAvailable: false,
    co2RateMlPerMin: 0,
    totalCo2Ml: 0,
    ethanolFraction01: 1,
    balloonRadiusCm: 1.5,
    enzymeDenatured: false,
  };

  private bubbleAccumulator = 0;

  constructor() {
    this.recomputePhotosynthesis();
    this.recomputeFermentation();
  }

  private recomputePhotosynthesis(): void {
    const spec = SPECTRUM_INFO[this.photoState.lightColor];
    this.photoState.wavelengthNm = spec.wavelengthNm;
    this.photoState.absorptionEfficiency01 = spec.efficiency01;

    if (this.photoState.lightColor === 'DARK' || this.photoState.temperatureC >= 50) {
      this.photoState.bubblesPerMinute = 0;
      this.photoState.o2RateMlPerMin = 0;
      return;
    }

    const intensityFactor = clamp(this.photoState.lightIntensityPct / 100, 0, 1);
    // Michaelis-Menten benzeri CO2 (soda) doygunluğu
    const co2Factor = clamp(
      (0.25 + this.photoState.co2SodaDrops) / (2.5 + this.photoState.co2SodaDrops),
      0.08,
      1
    );
    // Enzim sıcaklığı: ~28°C optimum, 48°C üzeri hızla düşer
    const t = this.photoState.temperatureC;
    const tempFactor =
      t <= 48 ? clamp(Math.exp(-Math.pow((t - 28) / 14, 2)), 0.05, 1) : 0;

    const rate = 64 * spec.efficiency01 * intensityFactor * co2Factor * tempFactor;
    this.photoState.bubblesPerMinute = Math.round(rate * 10) / 10;
    this.photoState.o2RateMlPerMin = Math.round(rate * 0.045 * 1000) / 1000;
  }

  private recomputeFermentation(): void {
    const t = this.fermState.temperatureC;
    if (t >= 60 || this.fermState.sugarGrams <= 0 || this.fermState.yeastGrams <= 0) {
      this.fermState.co2RateMlPerMin = 0;
      this.fermState.enzymeDenatured = t >= 60;
      return;
    }

    this.fermState.enzymeDenatured = false;
    const tempFactor = clamp(Math.exp(-Math.pow((t - 36) / 13, 2)), 0.05, 1);
    const substrateFactor =
      this.fermState.sugarGrams / (4 + this.fermState.sugarGrams);
    const yeastFactor = clamp(this.fermState.yeastGrams / 5, 0.1, 2.0);
    // Oksijenli solunumda birim glikoz başına CO2 verimi aynı olsa da maya fermantasyonda glikozu daha hızlı tüketir
    const modeFactor = this.fermState.oxygenAvailable ? 0.72 : 1.0;

    this.fermState.ethanolFraction01 = this.fermState.oxygenAvailable ? 0 : 1;
    this.fermState.co2RateMlPerMin =
      Math.round(18 * tempFactor * substrateFactor * yeastFactor * modeFactor * 100) /
      100;
  }

  public setPhotosynthesisParams(
    params: Partial<PhotosynthesisParams>
  ): PhotosynthesisSnapshot {
    if (params.lightColor !== undefined) this.photoState.lightColor = params.lightColor;
    if (params.lightIntensityPct !== undefined) {
      this.photoState.lightIntensityPct = clamp(params.lightIntensityPct, 0, 100);
    }
    if (params.co2SodaDrops !== undefined) {
      this.photoState.co2SodaDrops = clamp(params.co2SodaDrops, 0, 15);
    }
    if (params.temperatureC !== undefined) {
      this.photoState.temperatureC = clamp(params.temperatureC, 0, 65);
    }
    this.recomputePhotosynthesis();
    return this.getPhotosynthesisSnapshot();
  }

  public getPhotosynthesisSnapshot(): PhotosynthesisSnapshot {
    return {
      ...this.photoState,
      bubbles: this.photoState.bubbles.map((b) => ({ ...b })),
    };
  }

  public setFermentationParams(
    params: Partial<FermentationParams>
  ): FermentationSnapshot {
    if (params.sugarGrams !== undefined) {
      this.fermState.sugarGrams = clamp(params.sugarGrams, 0, 50);
    }
    if (params.yeastGrams !== undefined) {
      this.fermState.yeastGrams = clamp(params.yeastGrams, 0, 20);
    }
    if (params.temperatureC !== undefined) {
      this.fermState.temperatureC = clamp(params.temperatureC, 0, 85);
    }
    if (params.oxygenAvailable !== undefined) {
      this.fermState.oxygenAvailable = params.oxygenAvailable;
    }
    this.recomputeFermentation();
    return this.getFermentationSnapshot();
  }

  public getFermentationSnapshot(): FermentationSnapshot {
    return { ...this.fermState };
  }

  /** Enzim kinetiği (Sıcaklık, pH, Substrat ve İnhibitör ile Michaelis-Menten). */
  public evaluateEnzymeKinetics(
    input: EnzymeKineticsInput
  ): EnzymeKineticsResult {
    const optTemp = input.optimalTempC ?? 37;
    const optPh = input.optimalPh ?? 7.0;
    const temp = clamp(input.temperatureC, 0, 90);
    const pH = clamp(input.pH, 1, 14);
    const substrate = Math.max(0, input.substrateConcMm);
    const inh = Math.max(0, input.inhibitorConcMm);

    const denatured = temp >= optTemp + 23 || Math.abs(pH - optPh) >= 5.2;
    if (denatured) {
      return {
        reactionRate: 0,
        vMaxEffective: 0,
        kmApparent: 10,
        tempFactor01: 0,
        phFactor01: 0,
        denatured: true,
      };
    }

    const tempFactor01 =
      temp <= optTemp
        ? clamp(Math.exp(-Math.pow((temp - optTemp) / 16, 2)), 0.04, 1)
        : clamp(1 - Math.pow((temp - optTemp) / 23, 1.8), 0, 1);
    const phFactor01 = clamp(Math.exp(-Math.pow((pH - optPh) / 2.2, 2)), 0.02, 1);

    const baseVmax = 100 * tempFactor01 * phFactor01;
    const baseKm = 10;
    const ki = 5;

    let vMaxEffective = baseVmax;
    let kmApparent = baseKm;

    if (input.inhibitorKind === 'COMPETITIVE' && inh > 0) {
      kmApparent = baseKm * (1 + inh / ki);
    } else if (input.inhibitorKind === 'NON_COMPETITIVE' && inh > 0) {
      vMaxEffective = baseVmax / (1 + inh / ki);
    }

    const reactionRate =
      substrate <= 0
        ? 0
        : (vMaxEffective * substrate) / (kmApparent + substrate);

    return {
      reactionRate: Math.round(reactionRate * 100) / 100,
      vMaxEffective: Math.round(vMaxEffective * 100) / 100,
      kmApparent: Math.round(kmApparent * 100) / 100,
      tempFactor01: Math.round(tempFactor01 * 1000) / 1000,
      phFactor01: Math.round(phFactor01 * 1000) / 1000,
      denatured: false,
    };
  }

  /** Grafik çizimi için sıcaklık, pH veya substrat ekseninde enzim eğrisi örnekler. */
  public sampleEnzymeCurve(
    axis: 'TEMPERATURE' | 'PH' | 'SUBSTRATE',
    baseParams: EnzymeKineticsInput,
    points: number = 17
  ): Array<{ x: number; y: number }> {
    const count = clamp(Math.floor(points), 5, 60);
    const result: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      if (axis === 'TEMPERATURE') {
        const x = Math.round(t * 80 * 10) / 10;
        result.push({
          x,
          y: this.evaluateEnzymeKinetics({ ...baseParams, temperatureC: x }).reactionRate,
        });
      } else if (axis === 'PH') {
        const x = Math.round((1 + t * 13) * 10) / 10;
        result.push({
          x,
          y: this.evaluateEnzymeKinetics({ ...baseParams, pH: x }).reactionRate,
        });
      } else {
        const x = Math.round(t * 80 * 10) / 10;
        result.push({
          x,
          y: this.evaluateEnzymeKinetics({ ...baseParams, substrateConcMm: x }).reactionRate,
        });
      }
    }
    return result;
  }

  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    // 1. Elodea O2 kabarcıkları (MAX_PARTICLES = 120 sınırı)
    const bubblesPerSec = this.photoState.bubblesPerMinute / 60;
    this.bubbleAccumulator += bubblesPerSec * safeDt;
    while (this.bubbleAccumulator >= 1) {
      this.bubbleAccumulator -= 1;
      if (this.photoState.bubbles.length < MAX_PARTICLES) {
        const spread = ((this.photoState.bubbles.length % 7) - 3) * 3;
        this.photoState.bubbles.push({
          x: spread,
          y: 45,
          vy: -36,
          radius: 2.8,
        });
      }
    }

    const activeBubbles: GasBubbleParticle[] = [];
    for (const b of this.photoState.bubbles) {
      b.y += b.vy * safeDt;
      if (b.y > -65) {
        activeBubbles.push(b);
      }
    }
    this.photoState.bubbles = activeBubbles;

    // 2. Maya fermantasyonu CO2 birikimi ve balon şişmesi
    if (this.fermState.co2RateMlPerMin > 0) {
      const addedMl = (this.fermState.co2RateMlPerMin / 60) * safeDt;
      this.fermState.totalCo2Ml =
        Math.round((this.fermState.totalCo2Ml + addedMl) * 1000) / 1000;
      // Küre hacmi V = 4/3 * pi * r^3 ilişkisiyle balon yarıçapı (cm)
      const volumeCm3 = 14 + this.fermState.totalCo2Ml;
      this.fermState.balloonRadiusCm =
        Math.round(Math.cbrt((3 * volumeCm3) / (4 * Math.PI)) * 100) / 100;
    }
  }

  public reset(): void {
    this.photoState = {
      lightColor: 'BLUE',
      lightIntensityPct: 80,
      co2SodaDrops: 4,
      temperatureC: 25,
      wavelengthNm: 450,
      absorptionEfficiency01: 0.96,
      bubblesPerMinute: 0,
      o2RateMlPerMin: 0,
      bubbles: [],
    };
    this.fermState = {
      sugarGrams: 10,
      yeastGrams: 4,
      temperatureC: 35,
      oxygenAvailable: false,
      co2RateMlPerMin: 0,
      totalCo2Ml: 0,
      ethanolFraction01: 1,
      balloonRadiusCm: 1.5,
      enzymeDenatured: false,
    };
    this.bubbleAccumulator = 0;
    this.recomputePhotosynthesis();
    this.recomputeFermentation();
  }

  public dispose(): void {
    this.reset();
  }
}
