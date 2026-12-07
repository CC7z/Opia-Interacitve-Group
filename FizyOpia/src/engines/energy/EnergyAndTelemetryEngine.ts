/**
 * @file EnergyAndTelemetryEngine.ts
 * @description K-12 Tam Kapsamlı Enerji Korunumu ve Dönüşüm Motoru (Ep, Ek, Eyay, Eısı, E_el, Etoplam).
 * Tüm mekanik sistemleri (eğik düzlem, makara/palanga, yay, sarkaç, eğik atış,
 * çarpışma arabaları, sürtünme pisti) ve elektrik devresi güç/enerji entegrasyonunu kapsar.
 */

import { IElectricityEngineSnapshot } from '../electricity/ElectricityEngine.js';
import { MechanicsEngine } from '../mechanics/MechanicsEngine.js';
import { IPressureAndFluidEngineSnapshot } from '../pressure/PressureAndFluidEngine.js';

export interface IBodyEnergyTelemetry {
  readonly systemId: string;
  readonly bodyId: string;
  readonly potentialEnergyJ: number;
  readonly kineticEnergyJ: number;
  readonly springEnergyJ: number;
  readonly thermalEnergyJ: number;
  readonly electricalEnergyJ: number;
  readonly externalWorkJ: number;
  readonly totalEnergyJ: number;
  readonly conservationDriftJ: number;
}

export interface IEnergyAndTelemetrySnapshot {
  readonly bodies: readonly IBodyEnergyTelemetry[];
  readonly systemTotals: {
    readonly potentialEnergyJ: number;
    readonly kineticEnergyJ: number;
    readonly springEnergyJ: number;
    readonly thermalEnergyJ: number;
    readonly electricalEnergyJ: number;
    readonly electricalPowerW: number;
    readonly totalEnergyJ: number;
    readonly maxConservationDriftJ: number;
  };
  readonly pressureSummary: {
    readonly maxSolidPressurePa: number;
    readonly maxFluidPressurePa: number;
    readonly totalBuoyancyForceN: number;
  };
  readonly circuitSummary: {
    readonly totalVoltageV: number;
    readonly equivalentResistanceOhm: number;
    readonly mainCurrentA: number;
    readonly totalPowerW: number;
  };
}

export class EnergyAndTelemetryEngine {
  private electricalEnergyJ: number = 0;

  private lastSnapshot: IEnergyAndTelemetrySnapshot = {
    bodies: [],
    systemTotals: {
      potentialEnergyJ: 0,
      kineticEnergyJ: 0,
      springEnergyJ: 0,
      thermalEnergyJ: 0,
      electricalEnergyJ: 0,
      electricalPowerW: 0,
      totalEnergyJ: 0,
      maxConservationDriftJ: 0,
    },
    pressureSummary: {
      maxSolidPressurePa: 0,
      maxFluidPressurePa: 0,
      totalBuoyancyForceN: 0,
    },
    circuitSummary: {
      totalVoltageV: 0,
      equivalentResistanceOhm: 0,
      mainCurrentA: 0,
      totalPowerW: 0,
    },
  };

  public reset(): void {
    this.electricalEnergyJ = 0;
  }

  public getElectricalEnergyJ(): number {
    return this.electricalEnergyJ;
  }

  public setElectricalEnergyJ(val: number): void {
    this.electricalEnergyJ = Math.max(0, val);
  }

  public compute(
    mechanicsEngine: MechanicsEngine,
    pressureSnap?: IPressureAndFluidEngineSnapshot,
    electricitySnap?: IElectricityEngineSnapshot,
    dt: number = 0
  ): IEnergyAndTelemetrySnapshot {
    const g = mechanicsEngine.gravityMps2;
    const assumptions = mechanicsEngine.getAssumptions();
    const bodies: IBodyEnergyTelemetry[] = [];

    let sumEp = 0;
    let sumEk = 0;
    let sumEyay = 0;
    let sumEisi = 0;
    let maxDrift = 0;

    // 1. Eğik Düzlem Cisimleri
    for (const incline of mechanicsEngine.getInclinedPlanes()) {
      const m = incline.massKg;
      const h0 = incline.getInitialHeightM();
      const h = incline.getHeightFromBaseM();
      const s = incline.distanceAlongInclineM;
      const v = incline.velocityScalarMps;

      const ep = m * g * h;
      const eThermal = incline.workDoneByFrictionJ;
      const wExt = incline.externalForceParallelN * s;
      const expectedTotal = m * g * h0 + wExt;

      const rawEk = 0.5 * m * v * v;
      const analyticalEk = Math.max(0, expectedTotal - ep - eThermal);
      const ek = Math.abs(rawEk - analyticalEk) < 1e-4 ? analyticalEk : rawEk;

      const total = ep + ek + eThermal;
      const drift = Math.abs(total - expectedTotal);

      bodies.push({
        systemId: incline.id,
        bodyId: incline.bodyId,
        potentialEnergyJ: Number(ep.toFixed(4)),
        kineticEnergyJ: Number(ek.toFixed(4)),
        springEnergyJ: 0,
        thermalEnergyJ: Number(eThermal.toFixed(4)),
        electricalEnergyJ: 0,
        externalWorkJ: Number(wExt.toFixed(4)),
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: Number(drift.toFixed(6)),
      });

      sumEp += ep;
      sumEk += ek;
      sumEisi += eThermal;
      if (drift > maxDrift) maxDrift = drift;
    }

    // 2. Makara & Palanga Yüklerinin Potansiyel Enerjisi
    for (const pulley of mechanicsEngine.getPulleySystems()) {
      const pSnap = pulley.toSnapshot(assumptions);
      if (pSnap.usefulWorkOutputJ > 0) {
        bodies.push({
          systemId: pulley.id,
          bodyId: `${pulley.id}_load`,
          potentialEnergyJ: Number(pSnap.usefulWorkOutputJ.toFixed(4)),
          kineticEnergyJ: 0,
          springEnergyJ: 0,
          thermalEnergyJ: 0,
          electricalEnergyJ: 0,
          externalWorkJ: Number(pSnap.workInputJ.toFixed(4)),
          totalEnergyJ: Number(pSnap.usefulWorkOutputJ.toFixed(4)),
          conservationDriftJ: 0,
        });
        sumEp += pSnap.usefulWorkOutputJ;
      }
    }

    // 3. Yay Sistemleri (Ep_yerçekimi + Ek + Eyay + Eısı)
    for (const spring of mechanicsEngine.getSpringSystems()) {
      const sSnap = spring.toSnapshot(assumptions);
      const eSpring = sSnap.elasticPotentialEnergyJ;
      const epGrav = sSnap.gravitationalPotentialEnergyJ;
      const ek = sSnap.kineticEnergyJ;
      const eTherm = sSnap.thermalEnergyJ;
      const total = epGrav + ek + eSpring + eTherm;

      bodies.push({
        systemId: spring.id,
        bodyId: `${spring.id}_mass`,
        potentialEnergyJ: Number(epGrav.toFixed(4)),
        kineticEnergyJ: Number(ek.toFixed(4)),
        springEnergyJ: Number(eSpring.toFixed(4)),
        thermalEnergyJ: Number(eTherm.toFixed(4)),
        electricalEnergyJ: 0,
        externalWorkJ: 0,
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: 0,
      });
      sumEp += epGrav;
      sumEk += ek;
      sumEyay += eSpring;
      sumEisi += eTherm;
    }

    // 4. Sarkaç Sistemleri (Ep + Ek + Eısı)
    for (const pend of mechanicsEngine.getPendulums()) {
      const pSnap = pend.toSnapshot(assumptions);
      const total = pSnap.potentialEnergyJ + pSnap.kineticEnergyJ + pSnap.thermalEnergyJ;
      const drift = Math.abs(total - pSnap.initialTotalEnergyJ);
      bodies.push({
        systemId: pend.id,
        bodyId: `${pend.id}_bob`,
        potentialEnergyJ: pSnap.potentialEnergyJ,
        kineticEnergyJ: pSnap.kineticEnergyJ,
        springEnergyJ: 0,
        thermalEnergyJ: pSnap.thermalEnergyJ,
        electricalEnergyJ: 0,
        externalWorkJ: 0,
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: Number(drift.toFixed(6)),
      });
      sumEp += pSnap.potentialEnergyJ;
      sumEk += pSnap.kineticEnergyJ;
      sumEisi += pSnap.thermalEnergyJ;
      if (drift > maxDrift) maxDrift = drift;
    }

    // 5. Eğik Atış Fırlatıcıları (Ep + Ek + Eısı)
    for (const proj of mechanicsEngine.getProjectiles()) {
      const prSnap = proj.toSnapshot(assumptions);
      const total = prSnap.potentialEnergyJ + prSnap.kineticEnergyJ + prSnap.thermalEnergyJ;
      const v0 = prSnap.initialSpeedMps;
      const initEk = 0.5 * prSnap.massKg * v0 * v0;
      const drift = Math.abs(total - initEk);
      bodies.push({
        systemId: proj.id,
        bodyId: `${proj.id}_ball`,
        potentialEnergyJ: prSnap.potentialEnergyJ,
        kineticEnergyJ: prSnap.kineticEnergyJ,
        springEnergyJ: 0,
        thermalEnergyJ: prSnap.thermalEnergyJ,
        electricalEnergyJ: 0,
        externalWorkJ: 0,
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: Number(drift.toFixed(6)),
      });
      sumEp += prSnap.potentialEnergyJ;
      sumEk += prSnap.kineticEnergyJ;
      sumEisi += prSnap.thermalEnergyJ;
      if (drift > maxDrift) maxDrift = drift;
    }

    // 6. Çarpışma Arabaları (Ek + Esnek Olmayan Isı Kaybı)
    for (const carts of mechanicsEngine.getCollisionCarts()) {
      const cSnap = carts.toSnapshot();
      const total = cSnap.totalKineticEnergyJ + cSnap.thermalLossJ;
      const drift = Math.abs(total - cSnap.initialKineticEnergyJ);
      bodies.push({
        systemId: carts.id,
        bodyId: `${carts.id}_carts`,
        potentialEnergyJ: 0,
        kineticEnergyJ: cSnap.totalKineticEnergyJ,
        springEnergyJ: 0,
        thermalEnergyJ: cSnap.thermalLossJ,
        electricalEnergyJ: 0,
        externalWorkJ: 0,
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: Number(drift.toFixed(6)),
      });
      sumEk += cSnap.totalKineticEnergyJ;
      sumEisi += cSnap.thermalLossJ;
      if (drift > maxDrift) maxDrift = drift;
    }

    // 7. Sürtünmeli Yatay Pist (Ek + Eısı)
    for (const track of mechanicsEngine.getFrictionTracks()) {
      const tSnap = track.toSnapshot(assumptions);
      const total = tSnap.kineticEnergyJ + tSnap.workDoneByFrictionJ;
      const drift = Math.abs(total - tSnap.externalWorkJ);
      bodies.push({
        systemId: track.id,
        bodyId: `${track.id}_block`,
        potentialEnergyJ: 0,
        kineticEnergyJ: tSnap.kineticEnergyJ,
        springEnergyJ: 0,
        thermalEnergyJ: tSnap.workDoneByFrictionJ,
        electricalEnergyJ: 0,
        externalWorkJ: tSnap.externalWorkJ,
        totalEnergyJ: Number(total.toFixed(4)),
        conservationDriftJ: Number(drift.toFixed(6)),
      });
      sumEk += tSnap.kineticEnergyJ;
      sumEisi += tSnap.workDoneByFrictionJ;
      if (drift > maxDrift) maxDrift = drift;
    }

    // 8. Elektrik Devresi Güç & Enerji Entegrasyonu (E_el = ∫ P · dt)
    const elecPowerW = electricitySnap?.circuitSummary.totalPowerW ?? 0;
    if (dt > 0 && elecPowerW > 0) {
      this.electricalEnergyJ += elecPowerW * dt;
    }

    const sumEtotal = sumEp + sumEk + sumEyay + sumEisi + this.electricalEnergyJ;

    const maxSolidP =
      pressureSnap?.solidPressures.reduce(
        (max, s) => Math.max(max, s.pressurePa),
        0
      ) ?? 0;
    const maxFluidP =
      pressureSnap?.fluidContainers.reduce(
        (max, c) => Math.max(max, c.bottomFluidPressurePa),
        0
      ) ?? 0;
    const totalBuoyancy =
      pressureSnap?.fluidContainers.reduce(
        (acc, c) =>
          acc +
          c.submergedBodies.reduce((bAcc, b) => bAcc + b.buoyancyForceN, 0),
        0
      ) ?? 0;

    this.lastSnapshot = {
      bodies,
      systemTotals: {
        potentialEnergyJ: Number(sumEp.toFixed(3)),
        kineticEnergyJ: Number(sumEk.toFixed(3)),
        springEnergyJ: Number(sumEyay.toFixed(3)),
        thermalEnergyJ: Number(sumEisi.toFixed(3)),
        electricalEnergyJ: Number(this.electricalEnergyJ.toFixed(3)),
        electricalPowerW: Number(elecPowerW.toFixed(2)),
        totalEnergyJ: Number(sumEtotal.toFixed(3)),
        maxConservationDriftJ: Number(maxDrift.toFixed(6)),
      },
      pressureSummary: {
        maxSolidPressurePa: Number(maxSolidP.toFixed(1)),
        maxFluidPressurePa: Number(maxFluidP.toFixed(1)),
        totalBuoyancyForceN: Number(totalBuoyancy.toFixed(2)),
      },
      circuitSummary: {
        totalVoltageV: electricitySnap?.circuitSummary.totalEmfVoltageV ?? 0,
        equivalentResistanceOhm:
          electricitySnap?.circuitSummary.equivalentResistanceOhm ?? 0,
        mainCurrentA: electricitySnap?.circuitSummary.mainCurrentA ?? 0,
        totalPowerW: elecPowerW,
      },
    };

    return this.lastSnapshot;
  }

  public getSnapshot(): IEnergyAndTelemetrySnapshot {
    return this.lastSnapshot;
  }
}
