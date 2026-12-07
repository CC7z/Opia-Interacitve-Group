/**
 * @file PhysicsWorld.ts
 * @description 5 Alt Fizik Motorunu (Mekanik, Basınç & Akışkanlar, Optik,
 * Elektrik & Manyetizma, Enerji & Telemetri) birleştiren Ana Çekirdek Simülasyon Dünyası.
 */

import {
  ElectricityEngine,
  IElectricityEngineSnapshot,
} from '../engines/electricity/ElectricityEngine.js';
import {
  EnergyAndTelemetryEngine,
  IEnergyAndTelemetrySnapshot,
} from '../engines/energy/EnergyAndTelemetryEngine.js';
import {
  IMechanicsEngineSnapshot,
  MechanicsEngine,
} from '../engines/mechanics/MechanicsEngine.js';
import {
  IOpticsEngineSnapshot,
  OpticsEngine,
} from '../engines/optics/OpticsEngine.js';
import {
  IPressureAndFluidEngineSnapshot,
  PressureAndFluidEngine,
} from '../engines/pressure/PressureAndFluidEngine.js';
import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from './PhysicsAssumptions.js';

export interface WorldStateSnapshot {
  readonly stepCount: number;
  readonly simulationTimeS: number;
  readonly lastTimeStepDt: number;
  readonly assumptions: IPhysicsAssumptions;
  readonly mechanics: IMechanicsEngineSnapshot;
  readonly pressure: IPressureAndFluidEngineSnapshot;
  readonly optics: IOpticsEngineSnapshot;
  readonly electricity: IElectricityEngineSnapshot;
  readonly energy: IEnergyAndTelemetrySnapshot;
}

export class PhysicsWorld {
  public readonly mechanics: MechanicsEngine;
  public readonly pressure: PressureAndFluidEngine;
  public readonly optics: OpticsEngine;
  public readonly electricity: ElectricityEngine;
  public readonly energy: EnergyAndTelemetryEngine;

  private _assumptions: IPhysicsAssumptions;
  private _stepCount: number = 0;
  private _simulationTimeS: number = 0;
  private _lastDt: number = 0;

  constructor(assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS) {
    this._assumptions = assumptions;
    this.mechanics = new MechanicsEngine(assumptions);
    this.pressure = new PressureAndFluidEngine(assumptions);
    this.optics = new OpticsEngine();
    this.electricity = new ElectricityEngine(assumptions);
    this.energy = new EnergyAndTelemetryEngine();
  }

  public setAssumptions(assumptions: IPhysicsAssumptions): void {
    this._assumptions = assumptions;
    this.mechanics.setAssumptions(assumptions);
    this.pressure.setAssumptions(assumptions);
    this.electricity.setAssumptions(assumptions);
  }

  public getAssumptions(): IPhysicsAssumptions {
    return this._assumptions;
  }

  public step(dt: number): WorldStateSnapshot {
    const safeDt = Math.max(0, dt);
    this._lastDt = safeDt;

    // 1. Mekanik ve Basit Makineler
    this.mechanics.step(safeDt);

    // 2. Geometrik Optik ve Renk Filtreleri
    this.optics.solve();

    // 3. Basınç, Akışkanlar, Kaldırma Kuvveti ve Gazlar
    const pressureSnap = this.pressure.getSnapshot();

    // 4. Elektrik Devreleri, Manyetizma ve Elektrostatik
    const electricitySnap = this.electricity.getSnapshot();

    // 5. Enerji Dönüşümü ve Telemetri
    this.energy.compute(this.mechanics, pressureSnap, electricitySnap, safeDt);

    if (safeDt > 0) {
      this._stepCount += 1;
      this._simulationTimeS = Number((this._simulationTimeS + safeDt).toFixed(4));
    }

    return this.getSnapshot();
  }

  public getSnapshot(): WorldStateSnapshot {
    const pressureSnap = this.pressure.getSnapshot();
    const electricitySnap = this.electricity.getSnapshot();
    const energySnap = this.energy.compute(
      this.mechanics,
      pressureSnap,
      electricitySnap
    );

    return {
      stepCount: this._stepCount,
      simulationTimeS: this._simulationTimeS,
      lastTimeStepDt: this._lastDt,
      assumptions: this._assumptions,
      mechanics: this.mechanics.getSnapshot(),
      pressure: pressureSnap,
      optics: this.optics.getSnapshot(),
      electricity: electricitySnap,
      energy: energySnap,
    };
  }
}
