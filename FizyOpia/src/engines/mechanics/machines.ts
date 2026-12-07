/**
 * @file machines.ts
 * @description K-12 Analitik Mekanik ve Basit Makineler Modelleri:
 * - Sabit Makara, Hareketli Makara, 2/3/4/6 İpli Palanga (Elle Çekilebilir İp Halkası + Dinamik Yük Kancası)
 * - Çift ve Tek Taraflı Kaldıraçlar (Tork Dengesi)
 * - Eğik Düzlem (Sürtünmeli / İdeal Sürtünmesiz)
 * - Çıkrık, Dişli Çark / Kasnak, Vida ve U-Ray Enerji Pisti
 * - Sarmal Yaylar (Hooke Yasası) ve Dinamometre / Terazi Ölçüm Araçları
 */

import { IPhysicsAssumptions } from '../../core/PhysicsAssumptions.js';
import { IBoundingBox, IVector2D, Vector2D } from '../../core/Vector2D.js';

export interface IFreeBodyForceVector {
  readonly name:
    | 'G'
    | 'G_x'
    | 'G_y'
    | 'N'
    | 'F_friction'
    | 'F_ext'
    | 'F_spring'
    | 'F_buoyancy'
    | 'T'
    | 'F_net';
  readonly label: string;
  readonly vector: IVector2D;
  readonly magnitudeN: number;
  readonly angleDeg: number;
}

/**
 * 1. EĞİK DÜZLEM SİSTEMİ (Sürtünmeli veya İdeal Sürtünmesiz)
 */
export interface IInclinedPlaneSnapshot {
  readonly id: string;
  readonly bodyId: string;
  readonly angleDeg: number;
  readonly lengthM: number;
  readonly topPoint: IVector2D;
  readonly bottomPoint: IVector2D;
  readonly massKg: number;
  readonly effectiveStaticFriction: number;
  readonly effectiveKineticFriction: number;
  readonly externalForceParallelN: number;
  readonly isMoving: boolean;
  readonly hasReachedBottom: boolean;
  readonly distanceAlongInclineM: number;
  readonly heightFromBaseM: number;
  readonly initialHeightM: number;
  readonly positionWorld: IVector2D;
  readonly boundingBox: IBoundingBox;
  readonly velocityScalarMps: number;
  readonly accelerationScalarMps2: number;
  readonly normalForceN: number;
  readonly activeFrictionForceN: number;
  readonly netForceParallelN: number;
  readonly workDoneByFrictionJ: number;
  readonly elapsedSlidingTimeS: number;
  readonly freeBodyDiagram: readonly IFreeBodyForceVector[];
}

export class InclinedPlaneSystem {
  public readonly id: string;
  public readonly bodyId: string;
  public readonly angleDeg: number;
  public readonly lengthM: number;
  public readonly baseOrigin: Vector2D;
  public readonly topPoint: Vector2D;
  public readonly bottomPoint: Vector2D;
  public readonly unitDownSlope: Vector2D;
  public readonly unitNormalOutward: Vector2D;

  public readonly massKg: number;
  public readonly rawStaticFrictionCoeff: number;
  public readonly rawKineticFrictionCoeff: number;
  public externalForceParallelN: number;

  private _distanceAlongInclineM: number;
  private _velocityScalarMps: number = 0;
  private _accelerationScalarMps2: number = 0;
  private _isMoving: boolean = false;
  private _hasReachedBottom: boolean = false;
  private _workDoneByFrictionJ: number = 0;
  private _elapsedSlidingTimeS: number = 0;

  constructor(config: {
    id: string;
    bodyId?: string;
    baseOrigin?: IVector2D;
    angleDeg: number;
    lengthM: number;
    massKg: number;
    staticFrictionCoeff?: number;
    kineticFrictionCoeff?: number;
    externalForceParallelN?: number;
    initialDistanceAlongInclineM?: number;
  }) {
    this.id = config.id;
    this.bodyId = config.bodyId ?? `${config.id}_box`;
    this.angleDeg = config.angleDeg;
    this.lengthM = config.lengthM;
    this.baseOrigin = config.baseOrigin
      ? Vector2D.fromObject(config.baseOrigin)
      : Vector2D.zero();

    const thetaRad = Vector2D.degToRad(this.angleDeg);
    const heightTop = this.lengthM * Math.sin(thetaRad);
    const horizontalRun = this.lengthM * Math.cos(thetaRad);

    this.topPoint = new Vector2D(this.baseOrigin.x, this.baseOrigin.y + heightTop);
    this.bottomPoint = new Vector2D(
      this.baseOrigin.x + horizontalRun,
      this.baseOrigin.y
    );

    this.unitDownSlope = new Vector2D(Math.cos(thetaRad), -Math.sin(thetaRad)).normalize();
    this.unitNormalOutward = new Vector2D(Math.sin(thetaRad), Math.cos(thetaRad)).normalize();

    this.massKg = config.massKg;
    this.rawStaticFrictionCoeff = config.staticFrictionCoeff ?? 0.25;
    this.rawKineticFrictionCoeff = config.kineticFrictionCoeff ?? 0.15;
    this.externalForceParallelN = config.externalForceParallelN ?? 0;
    this._distanceAlongInclineM = config.initialDistanceAlongInclineM ?? 0;
  }

  public get distanceAlongInclineM(): number {
    return this._distanceAlongInclineM;
  }

  public get velocityScalarMps(): number {
    return this._velocityScalarMps;
  }

  public get hasReachedBottom(): boolean {
    return this._hasReachedBottom;
  }

  public get workDoneByFrictionJ(): number {
    return this._workDoneByFrictionJ;
  }

  public get elapsedSlidingTimeS(): number {
    return this._elapsedSlidingTimeS;
  }

  public get isMoving(): boolean {
    return this._isMoving;
  }

  public getHeightFromBaseM(): number {
    const thetaRad = Vector2D.degToRad(this.angleDeg);
    return Math.max(0, (this.lengthM - this._distanceAlongInclineM) * Math.sin(thetaRad));
  }

  public getInitialHeightM(): number {
    const thetaRad = Vector2D.degToRad(this.angleDeg);
    return this.lengthM * Math.sin(thetaRad);
  }

  public getPositionWorld(): Vector2D {
    return this.topPoint.add(this.unitDownSlope.scale(this._distanceAlongInclineM));
  }

  public getBoundingBox(): IBoundingBox {
    const pos = this.getPositionWorld();
    return {
      min: { x: pos.x - 0.3, y: pos.y - 0.3 },
      max: { x: pos.x + 0.3, y: pos.y + 0.3 },
    };
  }

  public step(dt: number, assumptions: IPhysicsAssumptions): void {
    if (dt <= 0 || this._hasReachedBottom) return;

    const g = assumptions.gravityMps2;
    const ks = assumptions.ignoreFriction ? 0 : this.rawStaticFrictionCoeff;
    const kk = assumptions.ignoreFriction ? 0 : this.rawKineticFrictionCoeff;

    const thetaRad = Vector2D.degToRad(this.angleDeg);
    const weightG = this.massKg * g;
    const gx = weightG * Math.sin(thetaRad);
    const normalN = weightG * Math.cos(thetaRad);

    const fsMax = ks * normalN;
    const fk = kk * normalN;
    const drivingForce = gx + this.externalForceParallelN;

    if (!this._isMoving && Math.abs(this._velocityScalarMps) < 1e-12) {
      if (Math.abs(drivingForce) <= fsMax) {
        this._velocityScalarMps = 0;
        this._accelerationScalarMps2 = 0;
        this._isMoving = false;
        return;
      }
      this._isMoving = true;
    }

    const sign =
      Math.abs(this._velocityScalarMps) > 1e-12
        ? Math.sign(this._velocityScalarMps)
        : Math.sign(drivingForce);

    const netForce = drivingForce - sign * fk;
    const accel = this.massKg > 0 ? netForce / this.massKg : 0;
    this._accelerationScalarMps2 = accel;

    const s0 = this._distanceAlongInclineM;
    const v0 = this._velocityScalarMps;
    let ds = v0 * dt + 0.5 * accel * dt * dt;
    let newS = s0 + ds;

    if (newS >= this.lengthM) {
      ds = this.lengthM - s0;
      newS = this.lengthM;
      const vSq = Math.max(0, v0 * v0 + 2 * accel * ds);
      const vImpact = Math.sqrt(vSq);
      const dtActual =
        Math.abs(accel) > 1e-12
          ? (vImpact - v0) / accel
          : v0 > 1e-12
            ? ds / v0
            : 0;
      this._elapsedSlidingTimeS += Math.max(0, dtActual);
      this._distanceAlongInclineM = newS;
      this._workDoneByFrictionJ += fk * ds;
      this._velocityScalarMps = vImpact;
      this._hasReachedBottom = true;
      this._isMoving = false;
    } else {
      this._distanceAlongInclineM = Math.max(0, newS);
      this._velocityScalarMps = v0 + accel * dt;
      this._workDoneByFrictionJ += fk * Math.abs(ds);
      this._elapsedSlidingTimeS += dt;
    }
  }

  public toSnapshot(assumptions: IPhysicsAssumptions): IInclinedPlaneSnapshot {
    const g = assumptions.gravityMps2;
    const ks = assumptions.ignoreFriction ? 0 : this.rawStaticFrictionCoeff;
    const kk = assumptions.ignoreFriction ? 0 : this.rawKineticFrictionCoeff;

    const thetaRad = Vector2D.degToRad(this.angleDeg);
    const weightG = this.massKg * g;
    const gx = weightG * Math.sin(thetaRad);
    const gy = weightG * Math.cos(thetaRad);
    const normalN = gy;

    const fsMax = ks * normalN;
    const fk = kk * normalN;
    const drivingForce = gx + this.externalForceParallelN;

    const activeFriction =
      Math.abs(drivingForce) <= fsMax && !this._isMoving
        ? drivingForce
        : Math.sign(drivingForce || 1) * fk;
    const netParallel =
      Math.abs(drivingForce) <= fsMax && !this._isMoving
        ? 0
        : drivingForce - activeFriction;

    const fbd: IFreeBodyForceVector[] = [
      {
        name: 'G',
        label: 'Ağırlık (G = m·g)',
        vector: new Vector2D(0, -weightG).toJSON(),
        magnitudeN: Number(weightG.toFixed(2)),
        angleDeg: -90,
      },
      {
        name: 'G_x',
        label: 'Paralel Bileşen (Gx = m·g·sinθ)',
        vector: this.unitDownSlope.scale(gx).toJSON(),
        magnitudeN: Number(gx.toFixed(2)),
        angleDeg: -this.angleDeg,
      },
      {
        name: 'N',
        label: 'Yüzey Tepki Kuvveti (N)',
        vector: this.unitNormalOutward.scale(normalN).toJSON(),
        magnitudeN: Number(normalN.toFixed(2)),
        angleDeg: 90 - this.angleDeg,
      },
    ];

    if (Math.abs(activeFriction) > 1e-4) {
      fbd.push({
        name: 'F_friction',
        label: 'Sürtünme Kuvveti (Fs)',
        vector: this.unitDownSlope.negate().scale(activeFriction).toJSON(),
        magnitudeN: Number(Math.abs(activeFriction).toFixed(2)),
        angleDeg: 180 - this.angleDeg,
      });
    }

    fbd.push({
      name: 'F_net',
      label: 'Net Kuvvet (Fnet)',
      vector: this.unitDownSlope.scale(netParallel).toJSON(),
      magnitudeN: Number(Math.abs(netParallel).toFixed(2)),
      angleDeg: -this.angleDeg,
    });

    return {
      id: this.id,
      bodyId: this.bodyId,
      angleDeg: this.angleDeg,
      lengthM: this.lengthM,
      topPoint: this.topPoint.toJSON(),
      bottomPoint: this.bottomPoint.toJSON(),
      massKg: this.massKg,
      effectiveStaticFriction: ks,
      effectiveKineticFriction: kk,
      externalForceParallelN: this.externalForceParallelN,
      isMoving: this._isMoving,
      hasReachedBottom: this._hasReachedBottom,
      distanceAlongInclineM: Number(this._distanceAlongInclineM.toFixed(4)),
      heightFromBaseM: Number(this.getHeightFromBaseM().toFixed(4)),
      initialHeightM: Number(this.getInitialHeightM().toFixed(4)),
      positionWorld: this.getPositionWorld().toJSON(),
      boundingBox: this.getBoundingBox(),
      velocityScalarMps: Number(this._velocityScalarMps.toFixed(4)),
      accelerationScalarMps2: Number(this._accelerationScalarMps2.toFixed(4)),
      normalForceN: Number(normalN.toFixed(2)),
      activeFrictionForceN: Number(Math.abs(activeFriction).toFixed(2)),
      netForceParallelN: Number(netParallel.toFixed(2)),
      workDoneByFrictionJ: Number(this._workDoneByFrictionJ.toFixed(4)),
      elapsedSlidingTimeS: Number(this._elapsedSlidingTimeS.toFixed(3)),
      freeBodyDiagram: fbd,
    };
  }
}

/**
 * 2. MAKARA VE PALANGA SİSTEMİ (Sabit, Hareketli, 2/3/4/6 İpli Palanga)
 * - Alt kancaya dinamik kütle / balon takılabilir.
 * - İpin ucu öğrenci tarafından çekildikçe (ropePullDistanceM) yük delta_h = pull / n kadar yükselir.
 */
export type PulleySystemType =
  | 'FIXED_PULLEY'
  | 'MOVABLE_PULLEY'
  | 'BLOCK_AND_TACKLE';

export interface IPulleySystemSnapshot {
  readonly id: string;
  readonly pulleyType: PulleySystemType;
  readonly supportingRopeStrands: number;
  readonly mechanicalAdvantageIdeal: number;
  readonly attachedLoadId: string | null;
  readonly attachedLoadTitle: string | null;
  readonly loadMassKg: number;
  readonly effectiveMovablePulleyMassKg: number;
  readonly loadWeightN: number;
  readonly movablePulleyWeightN: number;
  readonly upwardBuoyancyN: number;
  readonly equilibriumEffortForceN: number;
  readonly ropeTensionN: number;
  readonly ropePullDistanceM: number;
  readonly loadElevationDeltaM: number;
  readonly workInputJ: number;
  readonly usefulWorkOutputJ: number;
  readonly mechanicalEfficiencyPercent: number;
  readonly freeBodyDiagram: readonly IFreeBodyForceVector[];
}

export class PulleySystem {
  public readonly id: string;
  public readonly pulleyType: PulleySystemType;
  public readonly supportingRopeStrands: number;
  public readonly loadMassKg: number;
  public readonly rawMovablePulleyMassKg: number;
  public readonly attachedLoadId: string | null;
  public readonly attachedLoadTitle: string | null;
  public readonly upwardBuoyancyN: number;
  public ropePullDistanceM: number;

  constructor(config: {
    id: string;
    pulleyType: PulleySystemType;
    loadMassKg: number;
    movablePulleyMassKg?: number;
    supportingRopeStrands?: number;
    ropePullDistanceM?: number;
    attachedLoadId?: string | null;
    attachedLoadTitle?: string | null;
    upwardBuoyancyN?: number;
  }) {
    this.id = config.id;
    this.pulleyType = config.pulleyType;
    this.loadMassKg = Math.max(0, config.loadMassKg);
    this.rawMovablePulleyMassKg = config.movablePulleyMassKg ?? 1.0;

    if (config.pulleyType === 'FIXED_PULLEY') {
      this.supportingRopeStrands = 1;
    } else if (config.pulleyType === 'MOVABLE_PULLEY') {
      this.supportingRopeStrands = 2;
    } else {
      this.supportingRopeStrands = Math.max(2, config.supportingRopeStrands ?? 4);
    }

    this.ropePullDistanceM = Math.max(0, config.ropePullDistanceM ?? 0);
    this.attachedLoadId = config.attachedLoadId ?? null;
    this.attachedLoadTitle = config.attachedLoadTitle ?? null;
    this.upwardBuoyancyN = config.upwardBuoyancyN ?? 0;
  }

  public toSnapshot(assumptions: IPhysicsAssumptions): IPulleySystemSnapshot {
    const g = assumptions.gravityMps2;
    const effPulleyMass =
      this.pulleyType === 'FIXED_PULLEY' || assumptions.ignorePulleyWeight
        ? 0
        : this.rawMovablePulleyMassKg;

    const loadWeightN = Math.max(0, this.loadMassKg * g - this.upwardBuoyancyN);
    const pulleyWeightN = effPulleyMass * g;
    const totalWeightN = loadWeightN + pulleyWeightN;

    const eqEffortN = totalWeightN / this.supportingRopeStrands;
    const loadElevationDeltaM = this.ropePullDistanceM / this.supportingRopeStrands;

    const workInputJ = eqEffortN * this.ropePullDistanceM;
    const usefulWorkOutputJ = loadWeightN * loadElevationDeltaM;
    const efficiency =
      totalWeightN > 0 ? (loadWeightN / totalWeightN) * 100 : 100;

    const fbd: IFreeBodyForceVector[] = [
      {
        name: 'G',
        label:
          pulleyWeightN > 0
            ? `Toplam Ağırlık (Gyük + Gmakara = ${totalWeightN.toFixed(1)}N)`
            : `Yük Ağırlığı (G = ${loadWeightN.toFixed(1)}N)`,
        vector: { x: 0, y: -totalWeightN },
        magnitudeN: Number(totalWeightN.toFixed(2)),
        angleDeg: -90,
      },
      {
        name: 'T',
        label: `İp Kuvveti (${this.supportingRopeStrands}·F = ${totalWeightN.toFixed(1)}N)`,
        vector: { x: 0, y: totalWeightN },
        magnitudeN: Number(eqEffortN.toFixed(2)),
        angleDeg: 90,
      },
    ];

    return {
      id: this.id,
      pulleyType: this.pulleyType,
      supportingRopeStrands: this.supportingRopeStrands,
      mechanicalAdvantageIdeal: this.supportingRopeStrands,
      attachedLoadId: this.attachedLoadId,
      attachedLoadTitle: this.attachedLoadTitle,
      loadMassKg: Number(this.loadMassKg.toFixed(3)),
      effectiveMovablePulleyMassKg: Number(effPulleyMass.toFixed(3)),
      loadWeightN: Number(loadWeightN.toFixed(2)),
      movablePulleyWeightN: Number(pulleyWeightN.toFixed(2)),
      upwardBuoyancyN: Number(this.upwardBuoyancyN.toFixed(2)),
      equilibriumEffortForceN: Number(eqEffortN.toFixed(2)),
      ropeTensionN: Number(eqEffortN.toFixed(2)),
      ropePullDistanceM: Number(this.ropePullDistanceM.toFixed(2)),
      loadElevationDeltaM: Number(loadElevationDeltaM.toFixed(2)),
      workInputJ: Number(workInputJ.toFixed(2)),
      usefulWorkOutputJ: Number(usefulWorkOutputJ.toFixed(2)),
      mechanicalEfficiencyPercent: Number(efficiency.toFixed(1)),
      freeBodyDiagram: fbd,
    };
  }
}

/**
 * 3. KALDIRAÇ SİSTEMİ (Çift Taraflı, Yük Ortada, Kuvvet Ortada)
 */
export type LeverKind =
  | 'DOUBLE_SIDED'
  | 'SINGLE_LOAD_MIDDLE'
  | 'SINGLE_EFFORT_MIDDLE';

export interface ILeverSnapshot {
  readonly id: string;
  readonly leverKind: LeverKind;
  readonly fulcrumPosition: IVector2D;
  readonly leftForceN: number;
  readonly leftArmLengthM: number;
  readonly rightForceN: number;
  readonly rightArmLengthM: number;
  readonly counterClockwiseTorqueNm: number;
  readonly clockwiseTorqueNm: number;
  readonly netTorqueNm: number;
  readonly mechanicalAdvantage: number;
  readonly fulcrumReactionForceN: number;
  readonly tiltAngleDeg: number;
  readonly isBalanced: boolean;
}

export class LeverSystem {
  public readonly id: string;
  public readonly leverKind: LeverKind;
  public readonly fulcrumPosition: Vector2D;
  public leftForceN: number;
  public leftArmLengthM: number;
  public rightForceN: number;
  public rightArmLengthM: number;

  constructor(config: {
    id: string;
    leverKind?: LeverKind;
    fulcrumPosition?: IVector2D;
    leftForceN: number;
    leftArmLengthM: number;
    rightForceN: number;
    rightArmLengthM: number;
  }) {
    this.id = config.id;
    this.leverKind = config.leverKind ?? 'DOUBLE_SIDED';
    this.fulcrumPosition = config.fulcrumPosition
      ? Vector2D.fromObject(config.fulcrumPosition)
      : Vector2D.zero();
    this.leftForceN = config.leftForceN;
    this.leftArmLengthM = config.leftArmLengthM;
    this.rightForceN = config.rightForceN;
    this.rightArmLengthM = config.rightArmLengthM;
  }

  public toSnapshot(): ILeverSnapshot {
    const ccwTorque = this.leftForceN * this.leftArmLengthM;
    const cwTorque = this.rightForceN * this.rightArmLengthM;
    const netTorque = ccwTorque - cwTorque;
    const isBalanced = Math.abs(netTorque) < 1e-4;
    const ma =
      this.leftArmLengthM > 0 ? this.rightArmLengthM / this.leftArmLengthM : 1;
    const fulcrumReaction =
      this.leverKind === 'DOUBLE_SIDED'
        ? this.leftForceN + this.rightForceN
        : Math.abs(this.leftForceN - this.rightForceN);
    const tiltAngleDeg = isBalanced
      ? 0
      : Math.max(-14, Math.min(14, -netTorque * 0.25));

    return {
      id: this.id,
      leverKind: this.leverKind,
      fulcrumPosition: this.fulcrumPosition.toJSON(),
      leftForceN: Number(this.leftForceN.toFixed(2)),
      leftArmLengthM: Number(this.leftArmLengthM.toFixed(2)),
      rightForceN: Number(this.rightForceN.toFixed(2)),
      rightArmLengthM: Number(this.rightArmLengthM.toFixed(2)),
      counterClockwiseTorqueNm: Number(ccwTorque.toFixed(2)),
      clockwiseTorqueNm: Number(cwTorque.toFixed(2)),
      netTorqueNm: Number(netTorque.toFixed(2)),
      mechanicalAdvantage: Number(ma.toFixed(2)),
      fulcrumReactionForceN: Number(fulcrumReaction.toFixed(2)),
      tiltAngleDeg: Number(tiltAngleDeg.toFixed(2)),
      isBalanced,
    };
  }
}

/**
 * 4. SARMAL YAY SİSTEMİ (HOOKE YASASI: F = -k·x, Δx_denge = m·g/k)
 * - Yerçekimi ivmesi (g) değiştiğinde denge konumu anlık güncellenir.
 * - Oynat modunda sönümlü harmonik salınım (damped harmonic motion) yapar.
 */
export interface ISpringSystemSnapshot {
  readonly id: string;
  readonly orientation: 'VERTICAL' | 'HORIZONTAL';
  readonly springConstantNPerM: number;
  readonly displacementM: number;
  readonly equilibriumDisplacementM: number;
  readonly restoringForceN: number;
  readonly elasticPotentialEnergyJ: number;
  readonly gravitationalPotentialEnergyJ: number;
  readonly kineticEnergyJ: number;
  readonly thermalEnergyJ: number;
  readonly attachedMassKg: number;
  readonly velocityMps: number;
}

export class SpringMassSystem {
  public readonly id: string;
  public readonly orientation: 'VERTICAL' | 'HORIZONTAL';
  public readonly springConstantNPerM: number;
  public displacementM: number;
  public velocityMps: number = 0;
  public readonly attachedMassKg: number;
  public thermalEnergyJ: number = 0;
  private _hasStepped: boolean = false;
  private _initialDisplacementOverride?: number;
  private _verticalDatumM?: number;

  constructor(config: {
    id: string;
    orientation?: 'VERTICAL' | 'HORIZONTAL';
    springConstantNPerM: number;
    displacementM?: number;
    attachedMassKg?: number;
  }) {
    this.id = config.id;
    this.orientation = config.orientation ?? 'VERTICAL';
    this.springConstantNPerM = Math.max(1, config.springConstantNPerM);
    this.attachedMassKg = Math.max(0.1, config.attachedMassKg ?? 2.0);
    this._initialDisplacementOverride = config.displacementM;
    this.displacementM = config.displacementM ?? 0;
  }

  public getEquilibriumDisplacementM(assumptions: IPhysicsAssumptions): number {
    if (this.orientation === 'HORIZONTAL') {
      return 0;
    }
    return (this.attachedMassKg * assumptions.gravityMps2) / this.springConstantNPerM;
  }

  private getVerticalDatumM(eqX: number): number {
    if (this._verticalDatumM === undefined) {
      this._verticalDatumM = Math.max(1.5, eqX * 2.2, Math.abs(this.displacementM) + 0.5);
    }
    return this._verticalDatumM;
  }

  public step(dt: number, assumptions: IPhysicsAssumptions): void {
    if (dt <= 0) return;
    const eqX = this.getEquilibriumDisplacementM(assumptions);
    if (!this._hasStepped && this._initialDisplacementOverride === undefined) {
      this.displacementM = eqX;
    }
    this._hasStepped = true;
    if (this.orientation === 'VERTICAL') {
      this.getVerticalDatumM(eqX);
    }

    const k = this.springConstantNPerM;
    const m = this.attachedMassKg;
    const damping = assumptions.ignoreAirResistance ? 0 : 0.45;

    const substeps = 12;
    const subDt = dt / substeps;
    for (let i = 0; i < substeps; i++) {
      const accel = (-k * (this.displacementM - eqX) - damping * this.velocityMps) / m;
      this.velocityMps += accel * subDt;
      this.displacementM += this.velocityMps * subDt;
      if (damping > 0) {
        this.thermalEnergyJ += damping * this.velocityMps * this.velocityMps * subDt;
      }
    }
  }

  public get restoringForceN(): number {
    return -this.springConstantNPerM * this.displacementM;
  }

  public get elasticPotentialEnergyJ(): number {
    return 0.5 * this.springConstantNPerM * this.displacementM * this.displacementM;
  }

  public toSnapshot(assumptions?: IPhysicsAssumptions): ISpringSystemSnapshot {
    const activeEq = assumptions
      ? this.getEquilibriumDisplacementM(assumptions)
      : this.displacementM;

    const effectiveX =
      !this._hasStepped &&
      this._initialDisplacementOverride === undefined &&
      assumptions &&
      this.orientation === 'VERTICAL'
        ? activeEq
        : this.displacementM;

    const force = -this.springConstantNPerM * effectiveX;
    const elasticE = 0.5 * this.springConstantNPerM * effectiveX * effectiveX;
    const kineticE = 0.5 * this.attachedMassKg * this.velocityMps * this.velocityMps;
    const g = assumptions?.gravityMps2 ?? 10;
    const gravE =
      this.orientation === 'VERTICAL'
        ? this.attachedMassKg * g * Math.max(0, this.getVerticalDatumM(activeEq) - effectiveX)
        : 0;

    return {
      id: this.id,
      orientation: this.orientation,
      springConstantNPerM: this.springConstantNPerM,
      displacementM: Number(effectiveX.toFixed(4)),
      equilibriumDisplacementM: Number(activeEq.toFixed(4)),
      restoringForceN: Number(force.toFixed(2)),
      elasticPotentialEnergyJ: Number(elasticE.toFixed(3)),
      gravitationalPotentialEnergyJ: Number(gravE.toFixed(3)),
      kineticEnergyJ: Number(kineticE.toFixed(3)),
      thermalEnergyJ: Number(this.thermalEnergyJ.toFixed(3)),
      attachedMassKg: this.attachedMassKg,
      velocityMps: Number(this.velocityMps.toFixed(3)),
    };
  }
}

/**
 * 5. ÇIKRIK, DİŞLİ ÇARK / KASNAK VE VİDA SİSTEMLERİ
 */
export interface IRotaryMachineSnapshot {
  readonly id: string;
  readonly machineKind: 'WHEEL_AXLE' | 'GEAR_SET' | 'BELT_PULLEY' | 'SCREW';
  readonly primaryRadiusOrTeeth: number;
  readonly secondaryRadiusOrTeeth: number;
  readonly mechanicalAdvantage: number;
  readonly loadForceN: number;
  readonly equilibriumEffortForceN: number;
  readonly rotationDirectionRatio: number;
  readonly rotationAngleDeg: number;
}

export class RotaryMachineSystem {
  public readonly id: string;
  public readonly machineKind: 'WHEEL_AXLE' | 'GEAR_SET' | 'BELT_PULLEY' | 'SCREW';
  public readonly primaryRadiusOrTeeth: number;
  public readonly secondaryRadiusOrTeeth: number;
  public readonly loadForceN: number;
  public readonly reverseDirection: boolean;
  public rotationAngleDeg: number;
  public readonly angularSpeedDegPerS: number;

  constructor(config: {
    id: string;
    machineKind: 'WHEEL_AXLE' | 'GEAR_SET' | 'BELT_PULLEY' | 'SCREW';
    primaryRadiusOrTeeth: number;
    secondaryRadiusOrTeeth: number;
    loadForceN: number;
    reverseDirection?: boolean;
    rotationAngleDeg?: number;
    angularSpeedDegPerS?: number;
  }) {
    this.id = config.id;
    this.machineKind = config.machineKind;
    this.primaryRadiusOrTeeth = Math.max(0.05, config.primaryRadiusOrTeeth);
    this.secondaryRadiusOrTeeth = Math.max(0.01, config.secondaryRadiusOrTeeth);
    this.loadForceN = config.loadForceN;
    this.reverseDirection = config.reverseDirection ?? config.machineKind === 'GEAR_SET';
    this.rotationAngleDeg = config.rotationAngleDeg ?? 0;
    this.angularSpeedDegPerS = config.angularSpeedDegPerS ?? 90;
  }

  public step(dt: number): void {
    if (dt <= 0) return;
    this.rotationAngleDeg = (this.rotationAngleDeg + this.angularSpeedDegPerS * dt) % 3600;
  }

  public toSnapshot(): IRotaryMachineSnapshot {
    const ma =
      this.machineKind === 'SCREW'
        ? (2 * Math.PI * this.primaryRadiusOrTeeth) / this.secondaryRadiusOrTeeth
        : this.primaryRadiusOrTeeth / this.secondaryRadiusOrTeeth;
    const eqEffort = this.loadForceN / Math.max(0.01, ma);
    const dirSign = this.reverseDirection ? -1 : 1;
    const rotRatio = dirSign * (this.primaryRadiusOrTeeth / this.secondaryRadiusOrTeeth);

    return {
      id: this.id,
      machineKind: this.machineKind,
      primaryRadiusOrTeeth: this.primaryRadiusOrTeeth,
      secondaryRadiusOrTeeth: this.secondaryRadiusOrTeeth,
      mechanicalAdvantage: Number(ma.toFixed(2)),
      loadForceN: Number(this.loadForceN.toFixed(2)),
      equilibriumEffortForceN: Number(eqEffort.toFixed(2)),
      rotationDirectionRatio: Number(rotRatio.toFixed(2)),
      rotationAngleDeg: Number(this.rotationAngleDeg.toFixed(2)),
    };
  }
}

/**
 * 6. DİNAMOMETRE VE KRONOMETRE SENSÖRLERİ
 */
export interface IDynamometerSnapshot {
  readonly id: string;
  readonly measuredForceN: number;
  readonly maxCapacityN: number;
  readonly springConstantNPerM: number;
  readonly elongationCm: number;
}

export class DynamometerSensor {
  public readonly id: string;
  public readonly maxCapacityN: number;
  public readonly springConstantNPerM: number;
  private _measuredForceN: number = 0;

  constructor(config: {
    id: string;
    maxCapacityN?: number;
    springConstantNPerM?: number;
    initialForceN?: number;
  }) {
    this.id = config.id;
    this.maxCapacityN = config.maxCapacityN ?? 100;
    this.springConstantNPerM = config.springConstantNPerM ?? 500;
    this._measuredForceN = config.initialForceN ?? 0;
  }

  public setMeasuredForceN(forceN: number): void {
    this._measuredForceN = Math.max(0, Math.min(this.maxCapacityN, forceN));
  }

  public get measuredForceN(): number {
    return this._measuredForceN;
  }

  public get elongationCm(): number {
    return (this._measuredForceN / this.springConstantNPerM) * 100;
  }

  public toSnapshot(): IDynamometerSnapshot {
    return {
      id: this.id,
      measuredForceN: Number(this._measuredForceN.toFixed(2)),
      maxCapacityN: this.maxCapacityN,
      springConstantNPerM: this.springConstantNPerM,
      elongationCm: Number(this.elongationCm.toFixed(2)),
    };
  }
}

export interface IStopwatchSnapshot {
  readonly id: string;
  readonly isRunning: boolean;
  readonly elapsedTimeS: number;
}

export class StopwatchSensor {
  public readonly id: string;
  private _isRunning: boolean = false;
  private _elapsedTimeS: number = 0;

  constructor(id: string) {
    this.id = id;
  }

  public start(): void {
    this._isRunning = true;
  }

  public stop(): void {
    this._isRunning = false;
  }

  public setElapsedTimeExact(timeS: number): void {
    this._elapsedTimeS = Math.max(0, timeS);
  }

  public tick(dt: number): void {
    if (this._isRunning && dt > 0) {
      this._elapsedTimeS += dt;
    }
  }

  public toSnapshot(): IStopwatchSnapshot {
    return {
      id: this.id,
      isRunning: this._isRunning,
      elapsedTimeS: Number(this._elapsedTimeS.toFixed(3)),
    };
  }
}

/**
 * 7. BASİT SARKAÇ (T = 2π·√(L/g))
 */
export interface ISimplePendulumSnapshot {
  readonly id: string;
  readonly lengthM: number;
  readonly massKg: number;
  readonly angleDeg: number;
  readonly initialAngleDeg: number;
  readonly angularVelocityRadPerS: number;
  readonly periodS: number;
  readonly potentialEnergyJ: number;
  readonly kineticEnergyJ: number;
  readonly thermalEnergyJ: number;
  readonly initialTotalEnergyJ: number;
}

export class SimplePendulumSystem {
  public readonly id: string;
  public readonly lengthM: number;
  public readonly massKg: number;
  public readonly initialAngleDeg: number;
  public angleRad: number;
  public angularVelocityRadPerS: number = 0;
  public thermalEnergyJ: number = 0;

  constructor(config: {
    id: string;
    lengthM?: number;
    massKg?: number;
    initialAngleDeg?: number;
  }) {
    this.id = config.id;
    this.lengthM = Math.max(0.3, config.lengthM ?? 2.0);
    this.massKg = Math.max(0.1, config.massKg ?? 1.0);
    this.initialAngleDeg = Math.max(-75, Math.min(75, config.initialAngleDeg ?? 30));
    this.angleRad = Vector2D.degToRad(this.initialAngleDeg);
  }

  public step(dt: number, assumptions: IPhysicsAssumptions): void {
    if (dt <= 0) return;
    const g = assumptions.gravityMps2;
    const damping = assumptions.ignoreAirResistance ? 0 : 0.08;
    const substeps = 12;
    const subDt = dt / substeps;
    for (let i = 0; i < substeps; i++) {
      const alpha = -(g / this.lengthM) * Math.sin(this.angleRad) - damping * this.angularVelocityRadPerS;
      this.angularVelocityRadPerS += alpha * subDt;
      this.angleRad += this.angularVelocityRadPerS * subDt;
      if (damping > 0) {
        const w = this.angularVelocityRadPerS;
        this.thermalEnergyJ += damping * this.massKg * this.lengthM * this.lengthM * w * w * subDt;
      }
    }
  }

  public toSnapshot(assumptions: IPhysicsAssumptions): ISimplePendulumSnapshot {
    const g = assumptions.gravityMps2;
    const period = g > 0.01 ? 2 * Math.PI * Math.sqrt(this.lengthM / g) : Infinity;
    const h = this.lengthM * (1 - Math.cos(this.angleRad));
    const v = Math.abs(this.angularVelocityRadPerS * this.lengthM);
    const ep = this.massKg * g * h;
    const ek = 0.5 * this.massKg * v * v;
    const initH = this.lengthM * (1 - Math.cos(Vector2D.degToRad(this.initialAngleDeg)));
    const initE = this.massKg * g * initH;

    return {
      id: this.id,
      lengthM: this.lengthM,
      massKg: this.massKg,
      angleDeg: Number(Vector2D.radToDeg(this.angleRad).toFixed(2)),
      initialAngleDeg: this.initialAngleDeg,
      angularVelocityRadPerS: Number(this.angularVelocityRadPerS.toFixed(3)),
      periodS: Number.isFinite(period) ? Number(period.toFixed(2)) : 0,
      potentialEnergyJ: Number(ep.toFixed(3)),
      kineticEnergyJ: Number(ek.toFixed(3)),
      thermalEnergyJ: Number(this.thermalEnergyJ.toFixed(3)),
      initialTotalEnergyJ: Number(initE.toFixed(3)),
    };
  }
}

/**
 * 8. EĞİK ATIŞ FIRLATICISI (Menzil R, H_max, Uçuş Süresi, Yörünge İzleri ve Enerji)
 */
export interface IProjectileLauncherSnapshot {
  readonly id: string;
  readonly massKg: number;
  readonly initialSpeedMps: number;
  readonly launchAngleDeg: number;
  readonly posX: number;
  readonly posY: number;
  readonly velX: number;
  readonly velY: number;
  readonly elapsedTimeS: number;
  readonly maxHeightM: number;
  readonly predictedRangeM: number;
  readonly predictedFlightTimeS: number;
  readonly hasLanded: boolean;
  readonly kineticEnergyJ: number;
  readonly potentialEnergyJ: number;
  readonly thermalEnergyJ: number;
  readonly trajectoryPoints: readonly IVector2D[];
}

export class ProjectileLauncherSystem {
  public readonly id: string;
  public readonly massKg: number;
  public readonly initialSpeedMps: number;
  public readonly launchAngleDeg: number;
  public posX: number = 0;
  public posY: number = 0;
  public velX: number;
  public velY: number;
  public elapsedTimeS: number = 0;
  public hasLanded: boolean = false;
  public workDoneByDragJ: number = 0;
  private _trajectoryPoints: IVector2D[] = [{ x: 0, y: 0 }];
  private _lastPointTimeS: number = 0;

  constructor(config: {
    id: string;
    massKg?: number;
    initialSpeedMps?: number;
    launchAngleDeg?: number;
  }) {
    this.id = config.id;
    this.massKg = Math.max(0.1, config.massKg ?? 1.0);
    this.initialSpeedMps = Math.max(1, config.initialSpeedMps ?? 15);
    this.launchAngleDeg = Math.max(5, Math.min(85, config.launchAngleDeg ?? 45));
    const rad = Vector2D.degToRad(this.launchAngleDeg);
    this.velX = this.initialSpeedMps * Math.cos(rad);
    this.velY = this.initialSpeedMps * Math.sin(rad);
  }

  public step(dt: number, assumptions: IPhysicsAssumptions): void {
    if (dt <= 0 || this.hasLanded) return;
    const g = assumptions.gravityMps2;
    const drag = assumptions.ignoreAirResistance ? 0 : 0.04;
    const substeps = 4;
    const subDt = dt / substeps;

    for (let i = 0; i < substeps; i++) {
      if (this.hasLanded) break;
      const nextT = this.elapsedTimeS + subDt;
      const ax = -drag * this.velX;
      const ay = -g - drag * this.velY;

      const prevVx = this.velX;
      const prevVy = this.velY;
      const nextVx = prevVx + ax * subDt;
      const nextVy = prevVy + ay * subDt;
      const avgVx = 0.5 * (prevVx + nextVx);
      const avgVy = 0.5 * (prevVy + nextVy);
      const nextX = this.posX + avgVx * subDt;
      const nextY = this.posY + avgVy * subDt;

      if (nextY <= 0 && nextT > 0.05) {
        const frac = this.posY > 0 ? Math.max(0, Math.min(1, this.posY / Math.max(1e-6, this.posY - nextY))) : 1;
        this.posX = this.posX + (nextX - this.posX) * frac;
        this.posY = 0;
        this.velX = prevVx + ax * subDt * frac;
        this.velY = prevVy + ay * subDt * frac;
        if (drag > 0) {
          const hitAvgVx = 0.5 * (prevVx + this.velX);
          const hitAvgVy = 0.5 * (prevVy + this.velY);
          this.workDoneByDragJ += drag * this.massKg * (hitAvgVx * hitAvgVx + hitAvgVy * hitAvgVy) * (subDt * frac);
        }
        this.hasLanded = true;
        this._trajectoryPoints.push({ x: Number(this.posX.toFixed(2)), y: 0 });
        this.elapsedTimeS += subDt * frac;
      } else {
        if (drag > 0) {
          this.workDoneByDragJ += drag * this.massKg * (avgVx * avgVx + avgVy * avgVy) * subDt;
        }
        this.velX = nextVx;
        this.velY = nextVy;
        this.posX = nextX;
        this.posY = Math.max(0, nextY);
        this.elapsedTimeS = nextT;
      }
    }

    if (
      !this.hasLanded &&
      this._trajectoryPoints.length < 120 &&
      this.elapsedTimeS - this._lastPointTimeS >= 0.04
    ) {
      this._trajectoryPoints.push({
        x: Number(this.posX.toFixed(2)),
        y: Number(this.posY.toFixed(2)),
      });
      this._lastPointTimeS = this.elapsedTimeS;
    }
  }

  public toSnapshot(assumptions: IPhysicsAssumptions): IProjectileLauncherSnapshot {
    const g = assumptions.gravityMps2;
    const rad = Vector2D.degToRad(this.launchAngleDeg);
    const vy0 = this.initialSpeedMps * Math.sin(rad);
    const vx0 = this.initialSpeedMps * Math.cos(rad);
    const tFlight = g > 0.01 ? (2 * vy0) / g : 0;
    const hMax = g > 0.01 ? (vy0 * vy0) / (2 * g) : 0;
    const range = vx0 * tFlight;

    const ep = this.massKg * g * Math.max(0, this.posY);
    const speedSq = this.velX * this.velX + this.velY * this.velY;
    const ek = this.hasLanded ? 0 : 0.5 * this.massKg * speedSq;
    const landingHeat = this.hasLanded ? 0.5 * this.massKg * speedSq : 0;

    return {
      id: this.id,
      massKg: this.massKg,
      initialSpeedMps: this.initialSpeedMps,
      launchAngleDeg: this.launchAngleDeg,
      posX: Number(this.posX.toFixed(2)),
      posY: Number(this.posY.toFixed(2)),
      velX: Number(this.velX.toFixed(2)),
      velY: Number(this.velY.toFixed(2)),
      elapsedTimeS: Number(this.elapsedTimeS.toFixed(2)),
      maxHeightM: Number(hMax.toFixed(2)),
      predictedRangeM: Number(range.toFixed(2)),
      predictedFlightTimeS: Number(tFlight.toFixed(2)),
      hasLanded: this.hasLanded,
      kineticEnergyJ: Number(ek.toFixed(3)),
      potentialEnergyJ: Number(ep.toFixed(3)),
      thermalEnergyJ: Number((this.workDoneByDragJ + landingHeat).toFixed(3)),
      trajectoryPoints: this._trajectoryPoints,
    };
  }
}

/**
 * 9. ÇARPIŞMA ARABALARI (Esnek / Esnek Olmayan Çarpışma ve Momentum Korunumu)
 */
export interface ICollisionCartsSnapshot {
  readonly id: string;
  readonly cart1MassKg: number;
  readonly cart2MassKg: number;
  readonly cart1VelocityMps: number;
  readonly cart2VelocityMps: number;
  readonly cart1PosM: number;
  readonly cart2PosM: number;
  readonly restitution: number;
  readonly hasCollided: boolean;
  readonly totalMomentumKgMps: number;
  readonly totalKineticEnergyJ: number;
  readonly initialKineticEnergyJ: number;
  readonly thermalLossJ: number;
}

export class CollisionCartsSystem {
  public readonly id: string;
  public readonly cart1MassKg: number;
  public readonly cart2MassKg: number;
  public cart1VelocityMps: number;
  public cart2VelocityMps: number;
  public cart1PosM: number = -1.6;
  public cart2PosM: number = 1.6;
  public readonly restitution: number;
  public hasCollided: boolean = false;
  public readonly initialKineticEnergyJ: number;
  public thermalLossJ: number = 0;

  constructor(config: {
    id: string;
    cart1MassKg?: number;
    cart2MassKg?: number;
    cart1VelocityMps?: number;
    cart2VelocityMps?: number;
    restitution?: number;
  }) {
    this.id = config.id;
    this.cart1MassKg = Math.max(0.5, config.cart1MassKg ?? 2.0);
    this.cart2MassKg = Math.max(0.5, config.cart2MassKg ?? 2.0);
    this.cart1VelocityMps = config.cart1VelocityMps ?? 3.0;
    this.cart2VelocityMps = config.cart2VelocityMps ?? -1.0;
    this.restitution = Math.max(0, Math.min(1, config.restitution ?? 1.0));
    this.initialKineticEnergyJ =
      0.5 * this.cart1MassKg * this.cart1VelocityMps * this.cart1VelocityMps +
      0.5 * this.cart2MassKg * this.cart2VelocityMps * this.cart2VelocityMps;
  }

  public step(dt: number): void {
    if (dt <= 0) return;
    this.cart1PosM += this.cart1VelocityMps * dt;
    this.cart2PosM += this.cart2VelocityMps * dt;

    if (!this.hasCollided && this.cart1PosM + 0.45 >= this.cart2PosM - 0.45) {
      const m1 = this.cart1MassKg;
      const m2 = this.cart2MassKg;
      const u1 = this.cart1VelocityMps;
      const u2 = this.cart2VelocityMps;
      const e = this.restitution;

      if (u1 > u2) {
        const keBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
        const v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / (m1 + m2);
        const v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2);
        const keAfter = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
        this.thermalLossJ += Math.max(0, keBefore - keAfter);
        this.cart1VelocityMps = v1;
        this.cart2VelocityMps = v2;
        this.hasCollided = true;
        // Çarpışma anında arabaların iç içe geçmesini engelle
        const mid = 0.5 * (this.cart1PosM + this.cart2PosM);
        this.cart1PosM = mid - 0.45;
        this.cart2PosM = mid + 0.45;
      }
    }

    // Pist sınırları içinde tut (test uyumluluğu için genişletilmiş menzil)
    this.cart1PosM = Math.max(-5.5, Math.min(5.5, this.cart1PosM));
    this.cart2PosM = Math.max(-5.5, Math.min(5.5, this.cart2PosM));
  }

  public toSnapshot(): ICollisionCartsSnapshot {
    const pTotal =
      this.cart1MassKg * this.cart1VelocityMps +
      this.cart2MassKg * this.cart2VelocityMps;
    const ekTotal =
      0.5 * this.cart1MassKg * this.cart1VelocityMps * this.cart1VelocityMps +
      0.5 * this.cart2MassKg * this.cart2VelocityMps * this.cart2VelocityMps;

    return {
      id: this.id,
      cart1MassKg: this.cart1MassKg,
      cart2MassKg: this.cart2MassKg,
      cart1VelocityMps: Number(this.cart1VelocityMps.toFixed(2)),
      cart2VelocityMps: Number(this.cart2VelocityMps.toFixed(2)),
      cart1PosM: Number(this.cart1PosM.toFixed(3)),
      cart2PosM: Number(this.cart2PosM.toFixed(3)),
      restitution: this.restitution,
      hasCollided: this.hasCollided,
      totalMomentumKgMps: Number(pTotal.toFixed(2)),
      totalKineticEnergyJ: Number(ekTotal.toFixed(2)),
      initialKineticEnergyJ: Number(this.initialKineticEnergyJ.toFixed(2)),
      thermalLossJ: Number(this.thermalLossJ.toFixed(3)),
    };
  }
}

/**
 * 10. SÜRTÜNMELİ YATAY ZEMİN
 */
export interface IHorizontalFrictionSnapshot {
  readonly id: string;
  readonly massKg: number;
  readonly appliedForceN: number;
  readonly frictionForceN: number;
  readonly netForceN: number;
  readonly accelerationMps2: number;
  readonly velocityMps: number;
  readonly positionM: number;
  readonly isMoving: boolean;
  readonly kineticEnergyJ: number;
  readonly workDoneByFrictionJ: number;
  readonly externalWorkJ: number;
}

export class HorizontalFrictionTrackSystem {
  public readonly id: string;
  public readonly massKg: number;
  public readonly appliedForceN: number;
  public readonly staticFrictionCoeff: number;
  public readonly kineticFrictionCoeff: number;
  public positionM: number = 0;
  public velocityMps: number = 0;
  public accelerationMps2: number = 0;
  public workDoneByFrictionJ: number = 0;
  public externalWorkJ: number = 0;

  constructor(config: {
    id: string;
    massKg?: number;
    appliedForceN?: number;
    staticFrictionCoeff?: number;
    kineticFrictionCoeff?: number;
  }) {
    this.id = config.id;
    this.massKg = Math.max(0.5, config.massKg ?? 4.0);
    this.appliedForceN = config.appliedForceN ?? 20;
    this.staticFrictionCoeff = config.staticFrictionCoeff ?? 0.3;
    this.kineticFrictionCoeff = config.kineticFrictionCoeff ?? 0.2;
  }

  public step(dt: number, assumptions: IPhysicsAssumptions): void {
    if (dt <= 0) return;
    const snap = this.toSnapshot(assumptions);
    this.accelerationMps2 = snap.accelerationMps2;

    if (!snap.isMoving) {
      this.velocityMps = 0;
      this.accelerationMps2 = 0;
      return;
    }

    const prevV = this.velocityMps;
    let nextV = prevV + this.accelerationMps2 * dt;

    // Sıfır geçişinde sürtünme titremesini (chattering) engelle
    const g = assumptions.gravityMps2;
    const ks = assumptions.ignoreFriction ? 0 : this.staticFrictionCoeff;
    const fsMax = ks * this.massKg * g;
    if (prevV !== 0 && Math.sign(nextV) !== Math.sign(prevV) && Math.abs(this.appliedForceN) <= fsMax) {
      nextV = 0;
    }

    const avgV = 0.5 * (prevV + nextV);
    const rawNextPos = this.positionM + avgV * dt;
    let clampedPos = rawNextPos;
    let wallHit = false;
    if (rawNextPos >= 2.5) {
      clampedPos = 2.5;
      wallHit = true;
    } else if (rawNextPos <= -2.5) {
      clampedPos = -2.5;
      wallHit = true;
    }

    const dx = clampedPos - this.positionM;
    this.workDoneByFrictionJ += snap.frictionForceN * Math.abs(dx);
    this.externalWorkJ += this.appliedForceN * dx;
    if (wallHit) {
      const vHitSq = Math.max(0, prevV * prevV + 2 * this.accelerationMps2 * dx);
      this.workDoneByFrictionJ += 0.5 * this.massKg * vHitSq;
      nextV = 0;
    }
    this.velocityMps = nextV;
    this.positionM = clampedPos;
  }

  public toSnapshot(assumptions: IPhysicsAssumptions): IHorizontalFrictionSnapshot {
    const g = assumptions.gravityMps2;
    const normalN = this.massKg * g;
    const ks = assumptions.ignoreFriction ? 0 : this.staticFrictionCoeff;
    const kk = assumptions.ignoreFriction ? 0 : this.kineticFrictionCoeff;
    const fsMax = ks * normalN;
    const fk = kk * normalN;

    const moving = Math.abs(this.velocityMps) > 1e-3 || Math.abs(this.appliedForceN) > fsMax;
    const friction = moving
      ? Math.sign(this.velocityMps !== 0 ? this.velocityMps : this.appliedForceN || 1) * fk
      : this.appliedForceN;
    const netF = moving ? this.appliedForceN - friction : 0;
    const accel = netF / this.massKg;
    const ek = 0.5 * this.massKg * this.velocityMps * this.velocityMps;

    return {
      id: this.id,
      massKg: this.massKg,
      appliedForceN: this.appliedForceN,
      frictionForceN: Number(Math.abs(friction).toFixed(2)),
      netForceN: Number(netF.toFixed(2)),
      accelerationMps2: Number(accel.toFixed(2)),
      velocityMps: Number(this.velocityMps.toFixed(2)),
      positionM: Number(this.positionM.toFixed(3)),
      isMoving: moving,
      kineticEnergyJ: Number(ek.toFixed(3)),
      workDoneByFrictionJ: Number(this.workDoneByFrictionJ.toFixed(3)),
      externalWorkJ: Number(this.externalWorkJ.toFixed(3)),
    };
  }
}

/**
 * 11. EŞİT KOLLU TERAZİ (Kütle Karşılaştırma ve Denge)
 */
export interface IEqualArmBalanceSnapshot {
  readonly id: string;
  readonly leftMassKg: number;
  readonly rightMassKg: number;
  readonly tiltAngleDeg: number;
  readonly isBalanced: boolean;
}

export class EqualArmBalanceSystem {
  public readonly id: string;
  public readonly leftMassKg: number;
  public readonly rightMassKg: number;

  constructor(config: {
    id: string;
    leftMassKg?: number;
    rightMassKg?: number;
  }) {
    this.id = config.id;
    this.leftMassKg = Math.max(0, config.leftMassKg ?? 2.0);
    this.rightMassKg = Math.max(0, config.rightMassKg ?? 2.0);
  }

  public toSnapshot(): IEqualArmBalanceSnapshot {
    const diff = this.rightMassKg - this.leftMassKg;
    const isBalanced = Math.abs(diff) < 0.01;
    const tilt = isBalanced ? 0 : Math.max(-16, Math.min(16, diff * 4.5));
    return {
      id: this.id,
      leftMassKg: Number(this.leftMassKg.toFixed(2)),
      rightMassKg: Number(this.rightMassKg.toFixed(2)),
      tiltAngleDeg: Number(tilt.toFixed(1)),
      isBalanced,
    };
  }
}
