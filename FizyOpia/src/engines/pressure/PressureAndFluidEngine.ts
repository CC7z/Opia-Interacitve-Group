/**
 * @file PressureAndFluidEngine.ts
 * @description K-12 Katı Basıncı (P = G/S), Sıvı Basıncı (P = h·d·g),
 * Pascal Prensibi (Su Cenderesi: F1/A1 = F2/A2 ve Δy1·A1 = Δy2·A2),
 * Arşimet Kaldırma Kuvveti (Fk = Vbatan·dsıvı·g),
 * Torricelli Açık Hava Basıncı (h = P0/(ρ·g), eğimli/kısa boru),
 * Açık/Kapalı U-Borusu Manometreler, Çift Sıvılı U-Borusu, Bileşik Kaplar,
 * Venturi/Bernoulli Akış Borusu ve Boyle Gaz Yasası (P1·V1 = P2·V2) Motoru.
 */

import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from '../../core/PhysicsAssumptions.js';

export interface ISolidPressureRecord {
  readonly id: string;
  readonly title: string;
  readonly massKg: number;
  readonly weightN: number;
  readonly contactAreaM2: number;
  readonly isVerticalOrientation: boolean;
  /** Katı Basıncı P = G / S (Pascal = N/m²) */
  readonly pressurePa: number;
  /** Basınç süngeri üzerindeki çökme derinliği (cm) */
  readonly spongeDepressionCm: number;
}

export type BuoyancyState = 'FLOATING' | 'SUSPENDED' | 'SINKING';

export interface ISubmergedBodyRecord {
  readonly bodyId: string;
  readonly title: string;
  readonly massKg: number;
  readonly densityGPerCm3: number;
  readonly totalVolumeCm3: number;
  readonly submergedVolumeCm3: number;
  readonly submergedRatio: number;
  readonly buoyancyState: BuoyancyState;
  readonly weightInAirN: number;
  /** Arşimet Kaldırma Kuvveti: Fk = Vbatan * dsıvı * g (Newton) */
  readonly buoyancyForceN: number;
  /** Dinamometrede okunan görünür ağırlık: T = G - Fk (Newton) */
  readonly apparentWeightN: number;
  /** Kap tabanının tepki kuvveti: N = G - Fk (Batan cisimler için) */
  readonly bottomNormalForceN: number;
}

export type FluidContainerKind =
  | 'BEAKER'
  | 'OVERFLOW_VESSEL'
  | 'U_TUBE'
  | 'U_TUBE_CLOSED'
  | 'U_TUBE_IMMISCIBLE'
  | 'COMMUNICATING_VESSELS'
  | 'HYDRAULIC_LIFT'
  | 'TORRICELLI_BAROMETER'
  | 'VENTURI_TUBE';

export interface IFluidContainerSnapshot {
  readonly id: string;
  readonly title: string;
  readonly containerKind: FluidContainerKind;
  readonly fluidName: string;
  /** Sıvı özkütlesi d (g/cm³ -> 1 g/cm³ = 1000 kg/m³) */
  readonly fluidDensityGPerCm3: number;
  readonly fluidDepthCm: number;
  /** Kap tabanındaki sıvı basıncı: P = h(m) * d(kg/m³) * g (Pascal) */
  readonly bottomFluidPressurePa: number;
  /** Taşırma kabından taşan toplam sıvı hacmi (cm³) */
  readonly overflowVolumeCm3: number;
  /** Su cenderesi kuvvet kazancı (A2 / A1), çıkış kuvveti ve piston yer değiştirmeleri */
  readonly hydraulicMechanicalAdvantage: number;
  readonly hydraulicOutputForceN: number;
  readonly hydraulicPressurePa: number;
  readonly piston1DisplacementCm: number;
  readonly piston2DisplacementCm: number;
  /** Torricelli dinamik cıva/sıvı dikey sütun yüksekliği (cm) */
  readonly torricelliHeightCm: number;
  readonly torricelliColumnLengthCm: number;
  readonly torricelliVacuumLengthCm: number;
  readonly torricelliFilledToTop: boolean;
  readonly torricelliTubeTiltDeg: number;
  readonly torricelliTubeLengthCm: number;
  /** Manometre ve çift sıvılı U-borusu çıktıları */
  readonly manometerGasPressureKPa: number;
  readonly manometerLevelDiffCm: number;
  readonly secondFluidDensityGPerCm3: number;
  readonly secondFluidHeightCm: number;
  /** Venturi / Bernoulli çıktıları */
  readonly venturiWideSpeedMps: number;
  readonly venturiThroatSpeedMps: number;
  readonly venturiPressureDropPa: number;
  readonly venturiWideColumnCm: number;
  readonly venturiThroatColumnCm: number;
  readonly submergedBodies: readonly ISubmergedBodyRecord[];
}

export interface IBalloonAndGasSnapshot {
  readonly id: string;
  readonly title: string;
  readonly gasKind:
    | 'HELIUM_BALLOON'
    | 'ELASTIC_BALLOON'
    | 'HOT_AIR_BALLOON'
    | 'VACUUM_BELL_JAR'
    | 'PISTON_CYLINDER'
    | 'MAGDEBURG_HEMISPHERES';
  /** Dış ortam basıncı P_dış (kPa) */
  readonly externalPressureKPa: number;
  /** İç gaz basıncı P_iç (kPa) */
  readonly internalPressureKPa: number;
  /** Başlangıç hacmi V0 (Litre / dm³) */
  readonly initialVolumeL: number;
  /** Anlık hacim V = V0 * (P0 / P_dış) (Litre / dm³) */
  readonly currentVolumeL: number;
  /** Görsel yarıçap ölçek çarpanı (V / V0)^(1/3) */
  readonly radiusScaleFactor: number;
  /** Net yukarı kaldırma kuvveti (Helyum / Sıcak hava balonu için Newton) */
  readonly netUpwardLiftForceN: number;
  /** Sıvı içindeki derinlik (cm, sıvıya batırılmışsa) */
  readonly submergedDepthCm: number;
}

export interface IPressureAndFluidEngineSnapshot {
  readonly solidPressures: readonly ISolidPressureRecord[];
  readonly fluidContainers: readonly IFluidContainerSnapshot[];
  readonly balloonsAndGases: readonly IBalloonAndGasSnapshot[];
}

export interface ISolidPressureInput {
  id: string;
  title: string;
  massKg: number;
  baseAreaHorizontalM2: number;
  baseAreaVerticalM2?: number;
  isVerticalOrientation?: boolean;
}

export interface IFluidContainerInput {
  id: string;
  title: string;
  containerKind: FluidContainerKind;
  fluidName: string;
  fluidDensityGPerCm3: number;
  fluidDepthCm: number;
  inputForceN?: number;
  areaRatioS2OverS1?: number;
  piston1AreaCm2?: number;
  piston2AreaCm2?: number;
  piston1PushCm?: number;
  tubeTiltDeg?: number;
  tubeLengthCm?: number;
  gasPressureKPa?: number;
  secondFluidDensityGPerCm3?: number;
  venturiFlowSpeedMps?: number;
  venturiAreaRatio?: number;
  submergedBodies?: Array<{
    bodyId: string;
    title: string;
    massKg: number;
    densityGPerCm3: number;
  }>;
}

export interface IGasInput {
  id: string;
  title: string;
  gasKind: IBalloonAndGasSnapshot['gasKind'];
  initialVolumeL: number;
  chamberPressureKPa?: number;
  pistonCompressionRatio?: number;
  submergedDepthCm?: number;
  surroundingFluidDensityGPerCm3?: number;
  payloadMassKg?: number;
}

export class PressureAndFluidEngine {
  private assumptions: IPhysicsAssumptions;
  private solidInputs: Array<
    Required<
      Pick<
        ISolidPressureInput,
        | 'id'
        | 'title'
        | 'massKg'
        | 'baseAreaHorizontalM2'
        | 'baseAreaVerticalM2'
        | 'isVerticalOrientation'
      >
    >
  > = [];
  private containerInputs: IFluidContainerInput[] = [];
  private gasInputs: IGasInput[] = [];

  constructor(assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS) {
    this.assumptions = assumptions;
  }

  public setAssumptions(assumptions: IPhysicsAssumptions): void {
    this.assumptions = assumptions;
  }

  public clearAll(): void {
    this.solidInputs = [];
    this.containerInputs = [];
    this.gasInputs = [];
  }

  public addSolidPressureBody(input: ISolidPressureInput): void {
    this.solidInputs.push({
      id: input.id,
      title: input.title,
      massKg: Math.max(0, input.massKg),
      baseAreaHorizontalM2: Math.max(0.001, input.baseAreaHorizontalM2),
      baseAreaVerticalM2: Math.max(
        0.001,
        input.baseAreaVerticalM2 ?? input.baseAreaHorizontalM2 * 0.4
      ),
      isVerticalOrientation: input.isVerticalOrientation ?? false,
    });
  }

  public addFluidContainer(input: IFluidContainerInput): void {
    this.containerInputs.push({
      ...input,
      submergedBodies: input.submergedBodies ?? [],
    });
  }

  public addGasOrBalloon(input: IGasInput): void {
    this.gasInputs.push(input);
  }

  public getSnapshot(): IPressureAndFluidEngineSnapshot {
    const g = Math.max(0, this.assumptions.gravityMps2);
    const p0KPa = Math.max(0, this.assumptions.atmosphericPressureKPa);

    // 1. Katı Basıncı (P = G / S)
    const solidPressures: ISolidPressureRecord[] = this.solidInputs.map((s) => {
      const weightN = s.massKg * g;
      const areaM2 = s.isVerticalOrientation
        ? s.baseAreaVerticalM2
        : s.baseAreaHorizontalM2;
      const pressurePa = weightN / areaM2;
      const spongeDepressionCm = Math.min(6.5, (pressurePa / 1000) * 1.5);

      return {
        id: s.id,
        title: s.title,
        massKg: Number(s.massKg.toFixed(3)),
        weightN: Number(weightN.toFixed(2)),
        contactAreaM2: Number(areaM2.toFixed(4)),
        isVerticalOrientation: s.isVerticalOrientation,
        pressurePa: Number(pressurePa.toFixed(1)),
        spongeDepressionCm: Number(spongeDepressionCm.toFixed(2)),
      };
    });

    // 2. Sıvı Basıncı, Arşimet, Torricelli, Pascal, Manometre, Bileşik Kap, Venturi
    const fluidContainers: IFluidContainerSnapshot[] = this.containerInputs.map(
      (c) => {
        const dKgPerM3 = Math.max(100, c.fluidDensityGPerCm3 * 1000);
        const hMeters = Math.max(0, c.fluidDepthCm) / 100;
        const bottomPressurePa = hMeters * dKgPerM3 * g;

        let totalOverflowCm3 = 0;
        const submergedRecords: ISubmergedBodyRecord[] = (
          c.submergedBodies ?? []
        ).map((b) => {
          const massGrams = Math.max(0, b.massKg) * 1000;
          const density = Math.max(0.05, b.densityGPerCm3);
          const totalVolCm3 = massGrams / density;
          const weightInAirN = Math.max(0, b.massKg) * g;

          let state: BuoyancyState;
          let submergedRatio: number;

          if (Math.abs(density - c.fluidDensityGPerCm3) < 0.01) {
            state = 'SUSPENDED';
            submergedRatio = 1.0;
          } else if (density < c.fluidDensityGPerCm3) {
            state = 'FLOATING';
            submergedRatio = density / c.fluidDensityGPerCm3;
          } else {
            state = 'SINKING';
            submergedRatio = 1.0;
          }

          const submergedVolCm3 = totalVolCm3 * submergedRatio;
          totalOverflowCm3 += submergedVolCm3;

          const buoyancyForceN =
            state === 'FLOATING' || state === 'SUSPENDED'
              ? weightInAirN
              : submergedVolCm3 * 1e-6 * dKgPerM3 * g;

          const apparentWeightN = Math.max(0, weightInAirN - buoyancyForceN);
          const bottomNormalForceN =
            state === 'SINKING' ? apparentWeightN : 0;

          return {
            bodyId: b.bodyId,
            title: b.title,
            massKg: Number(b.massKg.toFixed(3)),
            densityGPerCm3: Number(density.toFixed(2)),
            totalVolumeCm3: Number(totalVolCm3.toFixed(1)),
            submergedVolumeCm3: Number(submergedVolCm3.toFixed(1)),
            submergedRatio: Number(submergedRatio.toFixed(3)),
            buoyancyState: state,
            weightInAirN: Number(weightInAirN.toFixed(2)),
            buoyancyForceN: Number(buoyancyForceN.toFixed(2)),
            apparentWeightN: Number(apparentWeightN.toFixed(2)),
            bottomNormalForceN: Number(bottomNormalForceN.toFixed(2)),
          };
        });

        // Pascal Su Cenderesi: F1 / A1 = F2 / A2 ve Δy1 * A1 = Δy2 * A2
        const a1Cm2 = Math.max(1, c.piston1AreaCm2 ?? 10);
        const a2Cm2 = Math.max(1, c.piston2AreaCm2 ?? a1Cm2 * (c.areaRatioS2OverS1 ?? 4));
        const ma = c.areaRatioS2OverS1 ?? a2Cm2 / a1Cm2;
        const fIn = Math.max(0, c.inputForceN ?? 20);
        const fOut = fIn * ma;
        const hydraulicPressurePa = fIn / (a1Cm2 * 1e-4);
        const dy1Cm = c.piston1PushCm ?? Math.min(12, fIn * 0.15);
        const dy2Cm = dy1Cm / Math.max(0.05, ma);

        // Torricelli Barometresi: h = P0 / (ρ * g), eğim ve kısa boru kontrolü
        const tiltDeg = Math.max(0, Math.min(65, c.tubeTiltDeg ?? 0));
        const cosTilt = Math.max(0.2, Math.cos((tiltDeg * Math.PI) / 180));
        const tubeLengthCm = Math.max(20, Math.min(200, c.tubeLengthCm ?? 100));

        let torricelliHeightCm: number;
        let torricelliColumnLengthCm: number;
        let torricelliVacuumLengthCm: number;
        let torricelliFilledToTop = false;

        if (g <= 0.01) {
          // Sıfır yerçekiminde sıvı ağırlığı yoktur; tüp tamamen dolar
          torricelliFilledToTop = true;
          torricelliColumnLengthCm = tubeLengthCm;
          torricelliHeightCm = tubeLengthCm * cosTilt;
          torricelliVacuumLengthCm = 0;
        } else {
          const idealVerticalCm = ((p0KPa * 1000) / (dKgPerM3 * g)) * 100;
          const requiredAlongTubeCm = idealVerticalCm / cosTilt;
          if (requiredAlongTubeCm >= tubeLengthCm) {
            torricelliFilledToTop = true;
            torricelliColumnLengthCm = tubeLengthCm;
            torricelliHeightCm = tubeLengthCm * cosTilt;
            torricelliVacuumLengthCm = 0;
          } else {
            torricelliFilledToTop = false;
            torricelliHeightCm = idealVerticalCm;
            torricelliColumnLengthCm = requiredAlongTubeCm;
            torricelliVacuumLengthCm = tubeLengthCm - requiredAlongTubeCm;
          }
        }

        // U-Borusu Manometre & Çift Sıvılı U-Borusu
        const gasPressureKPa = Math.max(10, c.gasPressureKPa ?? p0KPa + 15);
        const manometerDiffCm =
          g > 0.01
            ? c.containerKind === 'U_TUBE_CLOSED'
              ? ((gasPressureKPa * 1000) / (dKgPerM3 * g)) * 100
              : (((gasPressureKPa - p0KPa) * 1000) / (dKgPerM3 * g)) * 100
            : 0;

        const secondDensity = Math.max(0.2, c.secondFluidDensityGPerCm3 ?? 0.8);
        // h1 * d1 = h2 * d2 -> h2 = h1 * (d1 / d2)
        const secondFluidHeightCm =
          c.fluidDepthCm * (c.fluidDensityGPerCm3 / secondDensity);

        // Venturi / Bernoulli Akış Borusu: A1·v1 = A2·v2, ΔP = 0.5·ρ·(v2² - v1²)
        const v1 = Math.max(0.2, c.venturiFlowSpeedMps ?? 2.0);
        const venturiRatio = Math.max(1.2, c.venturiAreaRatio ?? 3.0);
        const v2 = v1 * venturiRatio;
        const venturiDeltaP = 0.5 * dKgPerM3 * (v2 * v2 - v1 * v1);
        const wideColCm = Math.max(24, c.fluidDepthCm);
        const dropCm =
          g > 0.01 ? (venturiDeltaP / (dKgPerM3 * g)) * 100 : 0;
        const visualDropCm = Math.min(wideColCm - 4, dropCm * 0.12);
        const throatColCm = Math.max(4, wideColCm - visualDropCm);

        return {
          id: c.id,
          title: c.title,
          containerKind: c.containerKind,
          fluidName: c.fluidName,
          fluidDensityGPerCm3: c.fluidDensityGPerCm3,
          fluidDepthCm: c.fluidDepthCm,
          bottomFluidPressurePa: Number(bottomPressurePa.toFixed(1)),
          overflowVolumeCm3: Number(totalOverflowCm3.toFixed(1)),
          hydraulicMechanicalAdvantage: Number(ma.toFixed(2)),
          hydraulicOutputForceN: Number(fOut.toFixed(1)),
          hydraulicPressurePa: Number(hydraulicPressurePa.toFixed(1)),
          piston1DisplacementCm: Number(dy1Cm.toFixed(2)),
          piston2DisplacementCm: Number(dy2Cm.toFixed(2)),
          torricelliHeightCm: Number(torricelliHeightCm.toFixed(1)),
          torricelliColumnLengthCm: Number(torricelliColumnLengthCm.toFixed(1)),
          torricelliVacuumLengthCm: Number(torricelliVacuumLengthCm.toFixed(1)),
          torricelliFilledToTop,
          torricelliTubeTiltDeg: Number(tiltDeg.toFixed(1)),
          torricelliTubeLengthCm: Number(tubeLengthCm.toFixed(1)),
          manometerGasPressureKPa: Number(gasPressureKPa.toFixed(1)),
          manometerLevelDiffCm: Number(manometerDiffCm.toFixed(1)),
          secondFluidDensityGPerCm3: Number(secondDensity.toFixed(2)),
          secondFluidHeightCm: Number(secondFluidHeightCm.toFixed(1)),
          venturiWideSpeedMps: Number(v1.toFixed(2)),
          venturiThroatSpeedMps: Number(v2.toFixed(2)),
          venturiPressureDropPa: Number(venturiDeltaP.toFixed(1)),
          venturiWideColumnCm: Number(wideColCm.toFixed(1)),
          venturiThroatColumnCm: Number(throatColCm.toFixed(1)),
          submergedBodies: submergedRecords,
        };
      }
    );

    // 3. Gaz Basıncı ve Esnek Balonlar (Boyle Yasası: P1 * V1 = P2 * V2)
    const balloonsAndGases: IBalloonAndGasSnapshot[] = this.gasInputs.map(
      (item) => {
        const depthCm = item.submergedDepthCm ?? 0;
        const fluidD = item.surroundingFluidDensityGPerCm3 ?? 1.0;
        const hydrostaticKPa = ((depthCm / 100) * (fluidD * 1000) * g) / 1000;

        let extP = p0KPa + hydrostaticKPa;
        if (item.gasKind === 'VACUUM_BELL_JAR') {
          extP = Math.max(10, item.chamberPressureKPa ?? p0KPa);
        }

        let currentVol = item.initialVolumeL * (p0KPa / Math.max(10, extP));
        let intP = extP;

        if (item.gasKind === 'PISTON_CYLINDER') {
          const compRatio = Math.max(
            0.2,
            Math.min(2.5, item.pistonCompressionRatio ?? 1.0)
          );
          currentVol = item.initialVolumeL * compRatio;
          intP = p0KPa / compRatio;
          extP = p0KPa;
        }

        const radiusScale = Math.pow(
          currentVol / Math.max(0.1, item.initialVolumeL),
          1 / 3
        );

        const liftPerLiterN =
          item.gasKind === 'HELIUM_BALLOON'
            ? 0.011 * g * 25
            : item.gasKind === 'HOT_AIR_BALLOON'
              ? 0.025 * g * 40
              : 0;
        const payloadWeightN = (item.payloadMassKg ?? 0.2) * g;
        const netLiftN = Math.max(
          0,
          liftPerLiterN * (currentVol / 10) - payloadWeightN
        );

        return {
          id: item.id,
          title: item.title,
          gasKind: item.gasKind,
          externalPressureKPa: Number(extP.toFixed(1)),
          internalPressureKPa: Number(intP.toFixed(1)),
          initialVolumeL: Number(item.initialVolumeL.toFixed(2)),
          currentVolumeL: Number(currentVol.toFixed(2)),
          radiusScaleFactor: Number(radiusScale.toFixed(3)),
          netUpwardLiftForceN: Number(netLiftN.toFixed(2)),
          submergedDepthCm: depthCm,
        };
      }
    );

    return {
      solidPressures,
      fluidContainers,
      balloonsAndGases,
    };
  }
}
