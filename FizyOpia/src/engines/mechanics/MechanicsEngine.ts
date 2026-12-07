/**
 * @file MechanicsEngine.ts
 * @description K-12 Analitik Mekanik ve Basit Makineler Çözücü Motoru.
 * İdeal Fizik İhmalleri (ignoreFriction, ignorePulleyWeight, gravityMps2) ile tam uyumlu.
 */

import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from '../../core/PhysicsAssumptions.js';
import {
  CollisionCartsSystem,
  DynamometerSensor,
  EqualArmBalanceSystem,
  HorizontalFrictionTrackSystem,
  ICollisionCartsSnapshot,
  IDynamometerSnapshot,
  IEqualArmBalanceSnapshot,
  IHorizontalFrictionSnapshot,
  IInclinedPlaneSnapshot,
  ILeverSnapshot,
  InclinedPlaneSystem,
  IProjectileLauncherSnapshot,
  IPulleySystemSnapshot,
  IRotaryMachineSnapshot,
  ISimplePendulumSnapshot,
  ISpringSystemSnapshot,
  IStopwatchSnapshot,
  LeverSystem,
  ProjectileLauncherSystem,
  PulleySystem,
  RotaryMachineSystem,
  SimplePendulumSystem,
  SpringMassSystem,
  StopwatchSensor,
} from './machines.js';

export interface IMechanicsEngineSnapshot {
  readonly gravityMps2: number;
  readonly ignoreFriction: boolean;
  readonly ignorePulleyWeight: boolean;
  readonly inclinedPlanes: readonly IInclinedPlaneSnapshot[];
  readonly pulleys: readonly IPulleySystemSnapshot[];
  readonly levers: readonly ILeverSnapshot[];
  readonly springs: readonly ISpringSystemSnapshot[];
  readonly rotaryMachines: readonly IRotaryMachineSnapshot[];
  readonly dynamometers: readonly IDynamometerSnapshot[];
  readonly stopwatches: readonly IStopwatchSnapshot[];
  readonly pendulums: readonly ISimplePendulumSnapshot[];
  readonly projectiles: readonly IProjectileLauncherSnapshot[];
  readonly collisionCarts: readonly ICollisionCartsSnapshot[];
  readonly frictionTracks: readonly IHorizontalFrictionSnapshot[];
  readonly balances: readonly IEqualArmBalanceSnapshot[];
}

export class MechanicsEngine {
  private assumptions: IPhysicsAssumptions;

  private readonly inclinedPlanes: Map<string, InclinedPlaneSystem> = new Map();
  private readonly pulleys: Map<string, PulleySystem> = new Map();
  private readonly levers: Map<string, LeverSystem> = new Map();
  private readonly springs: Map<string, SpringMassSystem> = new Map();
  private readonly rotaryMachines: Map<string, RotaryMachineSystem> = new Map();
  private readonly pendulums: Map<string, SimplePendulumSystem> = new Map();
  private readonly projectiles: Map<string, ProjectileLauncherSystem> = new Map();
  private readonly collisionCarts: Map<string, CollisionCartsSystem> = new Map();
  private readonly frictionTracks: Map<string, HorizontalFrictionTrackSystem> = new Map();
  private readonly balances: Map<string, EqualArmBalanceSystem> = new Map();
  private readonly dynamometers: Map<
    string,
    { sensor: DynamometerSensor; linkedPulleyId?: string }
  > = new Map();
  private readonly stopwatches: Map<
    string,
    { sensor: StopwatchSensor; linkedInclineId?: string }
  > = new Map();

  constructor(assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS) {
    this.assumptions = assumptions;
  }

  public setAssumptions(assumptions: IPhysicsAssumptions): void {
    this.assumptions = assumptions;
  }

  public getAssumptions(): IPhysicsAssumptions {
    return this.assumptions;
  }

  public get gravityMps2(): number {
    return this.assumptions.gravityMps2;
  }

  public addInclinedPlane(system: InclinedPlaneSystem): void {
    this.inclinedPlanes.set(system.id, system);
  }

  public getInclinedPlanes(): readonly InclinedPlaneSystem[] {
    return Array.from(this.inclinedPlanes.values());
  }

  public addPulleySystem(system: PulleySystem): void {
    this.pulleys.set(system.id, system);
  }

  public getPulleySystems(): readonly PulleySystem[] {
    return Array.from(this.pulleys.values());
  }

  public addLeverSystem(system: LeverSystem): void {
    this.levers.set(system.id, system);
  }

  public getLeverSystems(): readonly LeverSystem[] {
    return Array.from(this.levers.values());
  }

  public addSpringSystem(system: SpringMassSystem): void {
    this.springs.set(system.id, system);
  }

  public getSpringSystems(): readonly SpringMassSystem[] {
    return Array.from(this.springs.values());
  }

  public addRotaryMachine(system: RotaryMachineSystem): void {
    this.rotaryMachines.set(system.id, system);
  }

  public getRotaryMachines(): readonly RotaryMachineSystem[] {
    return Array.from(this.rotaryMachines.values());
  }

  public addPendulum(system: SimplePendulumSystem): void {
    this.pendulums.set(system.id, system);
  }

  public getPendulums(): readonly SimplePendulumSystem[] {
    return Array.from(this.pendulums.values());
  }

  public addProjectileLauncher(system: ProjectileLauncherSystem): void {
    this.projectiles.set(system.id, system);
  }

  public getProjectiles(): readonly ProjectileLauncherSystem[] {
    return Array.from(this.projectiles.values());
  }

  public addCollisionCarts(system: CollisionCartsSystem): void {
    this.collisionCarts.set(system.id, system);
  }

  public getCollisionCarts(): readonly CollisionCartsSystem[] {
    return Array.from(this.collisionCarts.values());
  }

  public addFrictionTrack(system: HorizontalFrictionTrackSystem): void {
    this.frictionTracks.set(system.id, system);
  }

  public getFrictionTracks(): readonly HorizontalFrictionTrackSystem[] {
    return Array.from(this.frictionTracks.values());
  }

  public addBalance(system: EqualArmBalanceSystem): void {
    this.balances.set(system.id, system);
  }

  public getBalances(): readonly EqualArmBalanceSystem[] {
    return Array.from(this.balances.values());
  }

  public getStopwatches(): readonly { sensor: StopwatchSensor; linkedInclineId?: string }[] {
    return Array.from(this.stopwatches.values());
  }

  public addDynamometer(
    sensor: DynamometerSensor,
    linkedPulleyId?: string
  ): void {
    this.dynamometers.set(sensor.id, { sensor, linkedPulleyId });
  }

  public addStopwatch(sensor: StopwatchSensor, linkedInclineId?: string): void {
    this.stopwatches.set(sensor.id, { sensor, linkedInclineId });
  }

  public step(dt: number): void {
    for (const incline of this.inclinedPlanes.values()) {
      incline.step(dt, this.assumptions);
    }

    for (const spring of this.springs.values()) {
      spring.step(dt, this.assumptions);
    }

    for (const pendulum of this.pendulums.values()) {
      pendulum.step(dt, this.assumptions);
    }

    for (const proj of this.projectiles.values()) {
      proj.step(dt, this.assumptions);
    }

    for (const carts of this.collisionCarts.values()) {
      carts.step(dt);
    }

    for (const track of this.frictionTracks.values()) {
      track.step(dt, this.assumptions);
    }

    for (const rotary of this.rotaryMachines.values()) {
      rotary.step(dt);
    }

    for (const { sensor, linkedPulleyId } of this.dynamometers.values()) {
      if (linkedPulleyId) {
        const pulley = this.pulleys.get(linkedPulleyId);
        if (pulley) {
          const snap = pulley.toSnapshot(this.assumptions);
          sensor.setMeasuredForceN(snap.ropeTensionN);
        }
      }
    }

    for (const { sensor, linkedInclineId } of this.stopwatches.values()) {
      if (linkedInclineId) {
        const incline = this.inclinedPlanes.get(linkedInclineId);
        if (incline) {
          sensor.setElapsedTimeExact(incline.elapsedSlidingTimeS);
          if (incline.isMoving) {
            sensor.start();
          } else {
            sensor.stop();
          }
        }
      } else {
        sensor.tick(dt);
      }
    }
  }

  public getSnapshot(): IMechanicsEngineSnapshot {
    return {
      gravityMps2: this.assumptions.gravityMps2,
      ignoreFriction: this.assumptions.ignoreFriction,
      ignorePulleyWeight: this.assumptions.ignorePulleyWeight,
      inclinedPlanes: Array.from(this.inclinedPlanes.values()).map((ip) =>
        ip.toSnapshot(this.assumptions)
      ),
      pulleys: Array.from(this.pulleys.values()).map((p) =>
        p.toSnapshot(this.assumptions)
      ),
      levers: Array.from(this.levers.values()).map((l) => l.toSnapshot()),
      springs: Array.from(this.springs.values()).map((s) =>
        s.toSnapshot(this.assumptions)
      ),
      rotaryMachines: Array.from(this.rotaryMachines.values()).map((r) =>
        r.toSnapshot()
      ),
      dynamometers: Array.from(this.dynamometers.values()).map((d) =>
        d.sensor.toSnapshot()
      ),
      stopwatches: Array.from(this.stopwatches.values()).map((sw) =>
        sw.sensor.toSnapshot()
      ),
      pendulums: Array.from(this.pendulums.values()).map((p) =>
        p.toSnapshot(this.assumptions)
      ),
      projectiles: Array.from(this.projectiles.values()).map((pr) =>
        pr.toSnapshot(this.assumptions)
      ),
      collisionCarts: Array.from(this.collisionCarts.values()).map((cc) =>
        cc.toSnapshot()
      ),
      frictionTracks: Array.from(this.frictionTracks.values()).map((ft) =>
        ft.toSnapshot(this.assumptions)
      ),
      balances: Array.from(this.balances.values()).map((b) => b.toSnapshot()),
    };
  }
}
