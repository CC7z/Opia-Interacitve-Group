/**
 * @file workbenchTypes.ts
 * @description FizyOpia 5 Motorlu Sahne Veri Modeli, 4 Ana Kategori,
 * Elektrik Terminal/Kablo Topolojisi ve PhysicsWorld Senkronizasyon Katmanı.
 */

import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from '../core/PhysicsAssumptions.js';
import { PhysicsWorld, WorldStateSnapshot } from '../core/PhysicsWorld.js';
import { IVector2D } from '../core/Vector2D.js';
import { CircuitComponentRole } from '../engines/electricity/ElectricityEngine.js';
import {
  CollisionCartsSystem,
  DynamometerSensor,
  EqualArmBalanceSystem,
  HorizontalFrictionTrackSystem,
  InclinedPlaneSystem,
  LeverKind,
  LeverSystem,
  ProjectileLauncherSystem,
  PulleySystem,
  PulleySystemType,
  RotaryMachineSystem,
  SimplePendulumSystem,
  SpringMassSystem,
  StopwatchSensor,
} from '../engines/mechanics/machines.js';
import { OpticalBeamMode } from '../engines/optics/OpticsEngine.js';
import {
  ColorFilterElement,
  IdealLens,
  OpaqueScreenElement,
  PlaneMirror,
  RefractivePolygon,
  SphericalMirror,
} from '../engines/optics/opticalElements.js';
import { FluidContainerKind } from '../engines/pressure/PressureAndFluidEngine.js';

export type MainDomainTab = 'MECHANICS' | 'PRESSURE' | 'OPTICS' | 'ELECTRICITY';

export type WorkbenchItemKind =
  // 1. Mekanik & Enerji
  | 'INCLINED_PLANE'
  | 'MASS_OBJECT'
  | 'PULLEY'
  | 'LEVER'
  | 'ROTARY_MACHINE'
  | 'SPRING'
  | 'PENDULUM'
  | 'PROJECTILE_LAUNCHER'
  | 'COLLISION_CARTS'
  | 'FRICTION_TRACK'
  | 'DYNAMOMETER'
  | 'SCALE_BALANCE'
  | 'STOPWATCH'
  | 'CALIBRATED_RULER'
  | 'PROTRACTOR'
  // 2. Basınç & Akışkanlar
  | 'FLUID_CONTAINER'
  | 'SPONGE_GROUND'
  | 'GAS_BALLOON'
  // 3. Optik
  | 'LIGHT_SOURCE'
  | 'PLANE_MIRROR'
  | 'SPHERICAL_MIRROR'
  | 'LENS'
  | 'REFRACTIVE_BLOCK'
  | 'COLOR_FILTER'
  | 'OPAQUE_SCREEN'
  // 4. Elektrik & Manyetizma
  | 'CIRCUIT_COMPONENT'
  | 'MAGNET_ITEM'
  | 'ELECTROSTATIC_ITEM';

export interface WireEndpoint {
  readonly itemId?: string;
  readonly terminal?: 'A' | 'B' | 'JUNCTION';
  readonly pos: IVector2D;
}

export interface WorkbenchWire {
  readonly id: string;
  readonly start: WireEndpoint;
  readonly end: WireEndpoint;
  readonly color?: string;
}

export function resolveWireEndpointPos(
  ep: WireEndpoint,
  items: readonly WorkbenchItem[]
): IVector2D {
  if (ep.itemId) {
    const comp = items.find((i) => i.id === ep.itemId);
    if (comp && comp.kind === 'CIRCUIT_COMPONENT') {
      const terms = getCircuitTerminalsWorld(comp);
      if (ep.terminal === 'B') return terms.b;
      return terms.a;
    }
  }
  return ep.pos;
}

export interface WorkbenchItem {
  id: string;
  catalogId: string;
  kind: WorkbenchItemKind;
  domain: MainDomainTab;
  title: string;
  subtitle: string;
  accentColor: string;
  /** Dünya koordinatı X (metre, merkez 0) */
  x: number;
  /** Dünya koordinatı Y (metre, merkez 0, +Y yukarı) */
  y: number;
  /** Açı (derece) */
  angleDeg: number;

  // Mekanik & Katı Cisim
  solidShape?: 'CUBE' | 'BRICK' | 'CYLINDER' | 'SPHERE' | 'TRUNCATED_CONE';
  materialName?: string;
  massKg?: number;
  rightMassKg?: number;
  densityGPerCm3?: number;
  baseAreaHorizontalM2?: number;
  baseAreaVerticalM2?: number;
  isVerticalOrientation?: boolean;
  lengthM?: number;
  staticFrictionCoeff?: number;
  kineticFrictionCoeff?: number;
  externalForceParallelN?: number;
  hasBoxOnPlane?: boolean;

  // Makara & Palanga
  pulleyType?: PulleySystemType;
  fixedPulleyCount?: number;
  movablePulleyCount?: number;
  ropeStartFrom?: 'FIXED' | 'MOVABLE';
  supportingRopeStrands?: number;
  movablePulleyMassKg?: number;
  ropePullDistanceM?: number;
  attachedToPulleyId?: string | null;
  autoPullActive?: boolean;

  // Basınç Süngeri
  spongeHasBlock?: boolean;
  spongeBlockMassKg?: number;
  spongeBlockAreaS1M2?: number;
  spongeBlockAreaS2M2?: number;
  spongeBlockIsVertical?: boolean;
  spongeBlockLabel?: string;

  // Kaldıraç & Döner Makineler
  leverKind?: LeverKind;
  leftForceN?: number;
  leftArmLengthM?: number;
  rightForceN?: number;
  rightArmLengthM?: number;
  rotaryKind?: 'WHEEL_AXLE' | 'GEAR_SET' | 'BELT_PULLEY' | 'SCREW';
  primaryRadiusOrTeeth?: number;
  secondaryRadiusOrTeeth?: number;
  beltCrossed?: boolean;
  rotationAngleDeg?: number;

  // Yay, Sarkaç, Atış, Çarpışma
  springConstantNPerM?: number;
  springOrientation?: 'VERTICAL' | 'HORIZONTAL';
  displacementM?: number;
  pendulumLengthM?: number;
  launchSpeedMps?: number;
  cart1MassKg?: number;
  cart2MassKg?: number;
  cart1VelocityMps?: number;
  cart2VelocityMps?: number;
  restitution?: number;

  // Akışkan, Kap, Torricelli, Venturi & Gaz
  containerKind?: FluidContainerKind;
  fluidName?: string;
  fluidDensityGPerCm3?: number;
  fluidDepthCm?: number;
  fluidColorHex?: string;
  immersedBodyMassKg?: number | null;
  immersedBodyDensityGPerCm3?: number;
  immersedBodyLabel?: string;
  isDynamometerWeighing?: boolean;
  hydraulicInputForceN?: number;
  piston1AreaCm2?: number;
  piston2AreaCm2?: number;
  tubeTiltDeg?: number;
  tubeLengthCm?: number;
  gasPressureKPa?: number;
  secondFluidDensityGPerCm3?: number;
  venturiFlowSpeedMps?: number;
  venturiAreaRatio?: number;

  gasKind?:
    | 'HELIUM_BALLOON'
    | 'ELASTIC_BALLOON'
    | 'HOT_AIR_BALLOON'
    | 'VACUUM_BELL_JAR'
    | 'PISTON_CYLINDER'
    | 'MAGDEBURG_HEMISPHERES';
  initialVolumeL?: number;
  chamberPressureKPa?: number;
  pistonCompressionRatio?: number;
  submergedDepthCm?: number;

  // Optik
  beamMode?: OpticalBeamMode;
  wavelengthNm?: number;
  colorHex?: string;
  enabled?: boolean;
  mirrorKind?: 'CONCAVE' | 'CONVEX';
  lensKind?: 'CONVERGING' | 'DIVERGING';
  focalLengthAbs?: number;
  apertureHeight?: number;
  refractiveIndex?: number;
  shapeKind?: 'RECTANGULAR_BLOCK' | 'TRIANGULAR_PRISM' | 'SEMI_CYLINDER';
  prismBaseWidthM?: number;
  prismHeightM?: number;
  slitMode?: 'SOLID' | 'SINGLE_SLIT' | 'DOUBLE_SLIT';

  // Elektrik, Kablo & Çoklu Araç
  circuitRole?: CircuitComponentRole;
  connectionMode?: 'SERIES' | 'PARALLEL';
  voltageV?: number;
  batteryCellCount?: number;
  internalResistanceOhm?: number;
  resistanceOhm?: number;
  rheostatSliderRatio?: number;
  isSwitchClosed?: boolean;
  fuseRatingA?: number;
  probeRedPos?: IVector2D;
  probeBlackPos?: IVector2D;
  emKitMode?: 'ELECTROMAGNET' | 'DC_FAN' | 'BUZZER' | 'COMPASS' | 'ELECTROSCOPE';
  magnetKind?:
    | 'BAR_MAGNET'
    | 'U_MAGNET'
    | 'RING_MAGNET'
    | 'COMPASS'
    | 'ELECTROMAGNET'
    | 'IRON_FILINGS';
  coilTurns?: number;
  electroKind?:
    | 'ELECTROSCOPE'
    | 'EBONITE_ROD'
    | 'GLASS_ROD'
    | 'WOOL_CLOTH'
    | 'SILK_CLOTH'
    | 'CONDUCTIVE_SPHERE'
    | 'GROUND_LINE';
  chargeMicroC?: number;
  sphereRadiusCm?: number;
  approachedRodChargeQ?: number | null;
  rodInteractionMode?: 'NONE' | 'APPROACH' | 'TOUCHED' | 'GROUNDED';
}

/**
 * Elektrik devre elemanlarının dünya koordinatlarındaki A (+) ve B (-) uç noktalarını döndürür.
 */
export function getCircuitTerminalsWorld(item: WorkbenchItem): {
  a: IVector2D;
  b: IVector2D;
} {
  const halfSpan = item.circuitRole === 'JUNCTION' ? 0 : 1.35;
  const rad = ((item.angleDeg ?? 0) * Math.PI) / 180;
  const dx = Math.cos(rad) * halfSpan;
  const dy = Math.sin(rad) * halfSpan;
  return {
    a: { x: Number((item.x - dx).toFixed(3)), y: Number((item.y - dy).toFixed(3)) },
    b: { x: Number((item.x + dx).toFixed(3)), y: Number((item.y + dy).toFixed(3)) },
  };
}

/**
 * Sabit ve hareketli makara sayısı + ip başlangıç noktasından
 * yükü taşıyan kol sayısını (n) hesaplar.
 */
export function computePulleyStrandCount(
  fixedCount: number,
  movableCount: number,
  ropeStartFrom: 'FIXED' | 'MOVABLE'
): number {
  const safeMovable = Math.max(0, Math.round(movableCount));
  const safeFixed = Math.max(0, Math.round(fixedCount));
  if (safeMovable === 0) return 1;
  if (safeFixed === 0) return 2 * safeMovable;
  return ropeStartFrom === 'MOVABLE' ? 2 * safeMovable + 1 : 2 * safeMovable;
}

/**
 * Sahnedeki tüm nesneleri ve serbest kabloları 5 Motorlu PhysicsWorld çekirdeğine yükler.
 */
export function buildPhysicsWorldFromScene(
  items: readonly WorkbenchItem[],
  wires: readonly WorkbenchWire[] = [],
  assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS
): { world: PhysicsWorld; snapshot: WorldStateSnapshot } {
  const world = new PhysicsWorld(assumptions);

  const pulleys = items.filter((i) => i.kind === 'PULLEY');
  const fluidContainers = items.filter((i) => i.kind === 'FLUID_CONTAINER');
  const inclines = items.filter((i) => i.kind === 'INCLINED_PLANE');

  // 1. Makara yük eşleştirme
  const attachedLoadByPulleyId = new Map<
    string,
    { id: string; title: string; massKg: number; upwardBuoyancyN: number }
  >();

  for (const obj of items) {
    if (obj.kind !== 'MASS_OBJECT' && obj.kind !== 'GAS_BALLOON') continue;

    let matchedPulley = obj.attachedToPulleyId
      ? pulleys.find((p) => p.id === obj.attachedToPulleyId)
      : undefined;

    if (!matchedPulley) {
      matchedPulley = pulleys.find(
        (p) => Math.hypot(p.x - obj.x, p.y - 0.8 - obj.y) < 1.5
      );
    }

    if (matchedPulley && !attachedLoadByPulleyId.has(matchedPulley.id)) {
      const isHelium =
        obj.kind === 'GAS_BALLOON' &&
        (obj.gasKind === 'HELIUM_BALLOON' || obj.gasKind === 'HOT_AIR_BALLOON');
      const liftN = isHelium ? (obj.initialVolumeL ?? 5) * 1.5 : 0;

      attachedLoadByPulleyId.set(matchedPulley.id, {
        id: obj.id,
        title: obj.title,
        massKg: obj.massKg ?? (isHelium ? 0.2 : 2.0),
        upwardBuoyancyN: liftN,
      });
    }
  }

  // 2. Sıvı kapları ve batırılan cisimler
  const submergedByContainerId = new Map<
    string,
    Array<{
      bodyId: string;
      title: string;
      massKg: number;
      densityGPerCm3: number;
    }>
  >();

  for (const cont of fluidContainers) {
    const initialList: Array<{
      bodyId: string;
      title: string;
      massKg: number;
      densityGPerCm3: number;
    }> = [];

    if (cont.immersedBodyMassKg && cont.immersedBodyMassKg > 0) {
      initialList.push({
        bodyId: `${cont.id}_immersed`,
        title: cont.immersedBodyLabel ?? 'Cisim',
        massKg: cont.immersedBodyMassKg,
        densityGPerCm3: cont.immersedBodyDensityGPerCm3 ?? 2.5,
      });
    }
    submergedByContainerId.set(cont.id, initialList);
  }

  for (const obj of items) {
    if (obj.kind !== 'MASS_OBJECT') continue;
    const nearContainer = fluidContainers.find(
      (c) => Math.abs(c.x - obj.x) < 1.8 && Math.abs(c.y - obj.y) < 1.8
    );
    if (nearContainer) {
      submergedByContainerId.get(nearContainer.id)?.push({
        bodyId: obj.id,
        title: obj.title,
        massKg: obj.massKg ?? 1.0,
        densityGPerCm3: obj.densityGPerCm3 ?? 2.5,
      });
    } else {
      world.pressure.addSolidPressureBody({
        id: obj.id,
        title: obj.title,
        massKg: obj.massKg ?? 2.0,
        baseAreaHorizontalM2: obj.baseAreaHorizontalM2 ?? 0.04,
        baseAreaVerticalM2: obj.baseAreaVerticalM2 ?? 0.01,
        isVerticalOrientation: obj.isVerticalOrientation ?? false,
      });
    }
  }

  // Sünger üzerindeki blok
  for (const item of items) {
    if (
      item.kind === 'SPONGE_GROUND' &&
      item.spongeHasBlock &&
      (item.spongeBlockMassKg ?? 0) > 0
    ) {
      world.pressure.addSolidPressureBody({
        id: `${item.id}_sponge_block`,
        title: item.spongeBlockLabel ?? 'Tuğla Blok',
        massKg: item.spongeBlockMassKg ?? 4.0,
        baseAreaHorizontalM2: item.spongeBlockAreaS1M2 ?? 0.04,
        baseAreaVerticalM2: item.spongeBlockAreaS2M2 ?? 0.01,
        isVerticalOrientation: item.spongeBlockIsVertical ?? false,
      });
    }
  }

  // 3. Serbest kabloları ElectricityEngine'e ekle (bileşen uçlarına dinamik bağlı)
  for (const w of wires) {
    world.electricity.addWire({
      id: w.id,
      startPos: resolveWireEndpointPos(w.start, items),
      endPos: resolveWireEndpointPos(w.end, items),
    });
  }

  // 4. Tüm sahne nesnelerini motorlara aktar
  for (const item of items) {
    switch (item.kind) {
      case 'INCLINED_PLANE': {
        world.mechanics.addInclinedPlane(
          new InclinedPlaneSystem({
            id: item.id,
            bodyId: `${item.id}_box`,
            baseOrigin: { x: item.x, y: item.y },
            angleDeg: item.angleDeg ?? 30,
            lengthM: item.lengthM ?? 5.0,
            massKg:
              item.hasBoxOnPlane === false ? 0.001 : (item.massKg ?? 4.0),
            staticFrictionCoeff: item.staticFrictionCoeff ?? 0.25,
            kineticFrictionCoeff: item.kineticFrictionCoeff ?? 0.15,
            externalForceParallelN: item.externalForceParallelN ?? 0,
          })
        );
        break;
      }

      case 'PULLEY': {
        const attached = attachedLoadByPulleyId.get(item.id);
        const fixedCnt = item.fixedPulleyCount ?? 1;
        const movableCnt = item.movablePulleyCount ?? 1;
        const ropeStart = item.ropeStartFrom ?? 'FIXED';
        const strandCount =
          item.supportingRopeStrands ??
          computePulleyStrandCount(fixedCnt, movableCnt, ropeStart);
        const pType: PulleySystemType =
          movableCnt === 0
            ? 'FIXED_PULLEY'
            : fixedCnt === 0 && movableCnt === 1
              ? 'MOVABLE_PULLEY'
              : 'BLOCK_AND_TACKLE';

        world.mechanics.addPulleySystem(
          new PulleySystem({
            id: item.id,
            pulleyType: pType,
            loadMassKg: attached ? attached.massKg : (item.massKg ?? 5.0),
            movablePulleyMassKg:
              (item.movablePulleyMassKg ?? 1.0) * Math.max(1, movableCnt),
            supportingRopeStrands: strandCount,
            ropePullDistanceM: item.ropePullDistanceM ?? 0,
            attachedLoadId: attached?.id ?? null,
            attachedLoadTitle: attached?.title ?? null,
            upwardBuoyancyN: attached?.upwardBuoyancyN ?? 0,
          })
        );
        break;
      }

      case 'LEVER': {
        world.mechanics.addLeverSystem(
          new LeverSystem({
            id: item.id,
            leverKind: item.leverKind ?? 'DOUBLE_SIDED',
            fulcrumPosition: { x: item.x, y: item.y },
            leftForceN: item.leftForceN ?? 40,
            leftArmLengthM: item.leftArmLengthM ?? 2.0,
            rightForceN: item.rightForceN ?? 40,
            rightArmLengthM: item.rightArmLengthM ?? 2.0,
          })
        );
        break;
      }

      case 'ROTARY_MACHINE': {
        world.mechanics.addRotaryMachine(
          new RotaryMachineSystem({
            id: item.id,
            machineKind: item.rotaryKind ?? 'WHEEL_AXLE',
            primaryRadiusOrTeeth: item.primaryRadiusOrTeeth ?? 30,
            secondaryRadiusOrTeeth: item.secondaryRadiusOrTeeth ?? 10,
            loadForceN: (item.massKg ?? 6.0) * assumptions.gravityMps2,
            reverseDirection:
              item.rotaryKind === 'BELT_PULLEY'
                ? Boolean(item.beltCrossed)
                : item.rotaryKind === 'GEAR_SET',
            rotationAngleDeg: item.rotationAngleDeg ?? 0,
          })
        );
        break;
      }

      case 'SPRING': {
        // displacementM verilmezse SpringMassSystem aktif g ile m·g/k denge konumunu alır
        world.mechanics.addSpringSystem(
          new SpringMassSystem({
            id: item.id,
            orientation: item.springOrientation ?? 'VERTICAL',
            springConstantNPerM: item.springConstantNPerM ?? 100,
            displacementM: item.displacementM,
            attachedMassKg: item.massKg ?? 3.0,
          })
        );
        break;
      }

      case 'PENDULUM': {
        world.mechanics.addPendulum(
          new SimplePendulumSystem({
            id: item.id,
            lengthM: item.pendulumLengthM ?? 2.0,
            massKg: item.massKg ?? 1.5,
            initialAngleDeg: item.angleDeg ?? 30,
          })
        );
        break;
      }

      case 'PROJECTILE_LAUNCHER': {
        world.mechanics.addProjectileLauncher(
          new ProjectileLauncherSystem({
            id: item.id,
            initialSpeedMps: item.launchSpeedMps ?? 15,
            launchAngleDeg: item.angleDeg ?? 45,
          })
        );
        break;
      }

      case 'COLLISION_CARTS': {
        world.mechanics.addCollisionCarts(
          new CollisionCartsSystem({
            id: item.id,
            cart1MassKg: item.cart1MassKg ?? 2.0,
            cart2MassKg: item.cart2MassKg ?? 2.0,
            cart1VelocityMps: item.cart1VelocityMps ?? 3.0,
            cart2VelocityMps: item.cart2VelocityMps ?? -1.0,
            restitution: item.restitution ?? 1.0,
          })
        );
        break;
      }

      case 'FRICTION_TRACK': {
        world.mechanics.addFrictionTrack(
          new HorizontalFrictionTrackSystem({
            id: item.id,
            massKg: item.massKg ?? 4.0,
            appliedForceN: item.externalForceParallelN ?? 20,
            staticFrictionCoeff: item.staticFrictionCoeff ?? 0.3,
            kineticFrictionCoeff: item.kineticFrictionCoeff ?? 0.2,
          })
        );
        break;
      }

      case 'SCALE_BALANCE': {
        world.mechanics.addBalance(
          new EqualArmBalanceSystem({
            id: item.id,
            leftMassKg: item.massKg ?? 2.0,
            rightMassKg: item.rightMassKg ?? 2.0,
          })
        );
        break;
      }

      case 'DYNAMOMETER': {
        const nearPulley = pulleys[0];
        const dyn = new DynamometerSensor({
          id: item.id,
          maxCapacityN: item.leftForceN ?? 100,
          initialForceN: (item.massKg ?? 2.0) * assumptions.gravityMps2,
        });
        world.mechanics.addDynamometer(dyn, nearPulley?.id);
        break;
      }

      case 'STOPWATCH': {
        world.mechanics.addStopwatch(
          new StopwatchSensor(item.id),
          inclines[0]?.id
        );
        break;
      }

      case 'FLUID_CONTAINER': {
        world.pressure.addFluidContainer({
          id: item.id,
          title: item.title,
          containerKind: item.containerKind ?? 'BEAKER',
          fluidName: item.fluidName ?? 'Su',
          fluidDensityGPerCm3: item.fluidDensityGPerCm3 ?? 1.0,
          fluidDepthCm: item.fluidDepthCm ?? 20,
          inputForceN: item.hydraulicInputForceN ?? 20,
          piston1AreaCm2: item.piston1AreaCm2 ?? item.primaryRadiusOrTeeth ?? 10,
          piston2AreaCm2: item.piston2AreaCm2 ?? item.secondaryRadiusOrTeeth ?? 50,
          tubeTiltDeg: item.tubeTiltDeg ?? 0,
          tubeLengthCm: item.tubeLengthCm ?? 100,
          gasPressureKPa: item.gasPressureKPa ?? 115,
          secondFluidDensityGPerCm3: item.secondFluidDensityGPerCm3 ?? 0.8,
          venturiFlowSpeedMps: item.venturiFlowSpeedMps ?? 2.0,
          venturiAreaRatio: item.venturiAreaRatio ?? 3.0,
          submergedBodies: submergedByContainerId.get(item.id) ?? [],
        });
        break;
      }

      case 'GAS_BALLOON': {
        const nearBeaker = fluidContainers.find(
          (c) => Math.abs(c.x - item.x) < 1.8 && Math.abs(c.y - item.y) < 1.8
        );
        world.pressure.addGasOrBalloon({
          id: item.id,
          title: item.title,
          gasKind: item.gasKind ?? 'ELASTIC_BALLOON',
          initialVolumeL: item.initialVolumeL ?? 4.0,
          chamberPressureKPa: item.chamberPressureKPa ?? 100.0,
          pistonCompressionRatio: item.pistonCompressionRatio ?? 1.0,
          submergedDepthCm: nearBeaker
            ? (item.submergedDepthCm ?? 15)
            : (item.submergedDepthCm ?? 0),
          surroundingFluidDensityGPerCm3:
            nearBeaker?.fluidDensityGPerCm3 ?? 1.0,
          payloadMassKg: item.massKg ?? 0.1,
        });
        break;
      }

      case 'LIGHT_SOURCE': {
        const rad = (item.angleDeg * Math.PI) / 180;
        world.optics.addLightSource({
          id: item.id,
          position: { x: item.x, y: item.y },
          direction: { x: Math.cos(rad), y: Math.sin(rad) },
          wavelengthNm: item.wavelengthNm ?? 650,
          colorHex: item.colorHex ?? '#EF4444',
          enabled: item.enabled ?? true,
          beamMode: item.beamMode ?? 'SINGLE_LASER',
        });
        break;
      }

      case 'PLANE_MIRROR': {
        world.optics.addElement(
          new PlaneMirror({
            id: item.id,
            center: { x: item.x, y: item.y },
            length: item.lengthM ?? 2.6,
            angleDeg: item.angleDeg ?? 45,
          })
        );
        break;
      }

      case 'SPHERICAL_MIRROR': {
        world.optics.addElement(
          new SphericalMirror({
            id: item.id,
            vertex: { x: item.x, y: item.y },
            mirrorKind: item.mirrorKind ?? 'CONCAVE',
            focalLengthAbs: item.focalLengthAbs ?? 2.0,
            apertureHeight: item.apertureHeight ?? 3.6,
            principalAxisAngleDeg: item.angleDeg ?? 180,
          })
        );
        break;
      }

      case 'LENS': {
        world.optics.addElement(
          new IdealLens({
            id: item.id,
            opticalCenter: { x: item.x, y: item.y },
            lensKind: item.lensKind ?? 'CONVERGING',
            focalLengthAbs: item.focalLengthAbs ?? 2.5,
            apertureHeight: item.apertureHeight ?? 3.8,
            principalAxisAngleDeg: item.angleDeg ?? 0,
          })
        );
        break;
      }

      case 'REFRACTIVE_BLOCK': {
        if (item.shapeKind === 'SEMI_CYLINDER') {
          world.optics.addElement(
            RefractivePolygon.createSemiCylinder({
              id: item.id,
              center: { x: item.x, y: item.y },
              radius: (item.prismBaseWidthM ?? 3.0) / 2,
              refractiveIndex: item.refractiveIndex ?? 1.52,
              angleDeg: item.angleDeg ?? 0,
            })
          );
        } else if (item.shapeKind === 'RECTANGULAR_BLOCK') {
          world.optics.addElement(
            RefractivePolygon.createRectangularBlock({
              id: item.id,
              center: { x: item.x, y: item.y },
              width: item.prismBaseWidthM ?? 3.0,
              height: item.prismHeightM ?? 2.2,
              refractiveIndex: item.refractiveIndex ?? 1.52,
              angleDeg: item.angleDeg ?? 0,
            })
          );
        } else {
          world.optics.addElement(
            RefractivePolygon.createPrism({
              id: item.id,
              center: { x: item.x, y: item.y },
              baseWidth: item.prismBaseWidthM ?? 3.2,
              height: item.prismHeightM ?? 2.8,
              refractiveIndex: item.refractiveIndex ?? 1.52,
              angleDeg: item.angleDeg ?? 0,
            })
          );
        }
        break;
      }

      case 'COLOR_FILTER': {
        world.optics.addElement(
          new ColorFilterElement({
            id: item.id,
            center: { x: item.x, y: item.y },
            filterColorHex: item.colorHex ?? '#EF4444',
            height: item.apertureHeight ?? 3.2,
            angleDeg: item.angleDeg ?? 90,
          })
        );
        break;
      }

      case 'OPAQUE_SCREEN': {
        world.optics.addElement(
          new OpaqueScreenElement({
            id: item.id,
            center: { x: item.x, y: item.y },
            height: item.apertureHeight ?? 3.4,
            angleDeg: item.angleDeg ?? 90,
            slitMode: item.slitMode ?? 'SOLID',
          })
        );
        break;
      }

      case 'CIRCUIT_COMPONENT': {
        const terms = getCircuitTerminalsWorld(item);
        world.electricity.addCircuitComponent({
          id: item.id,
          title: item.title,
          role: item.circuitRole ?? 'BULB',
          connectionMode: item.connectionMode ?? 'SERIES',
          terminalAPos: terms.a,
          terminalBPos: terms.b,
          position: { x: item.x, y: item.y },
          angleDeg: item.angleDeg ?? 0,
          coilTurns: item.coilTurns ?? 120,
          probeRedPos: item.probeRedPos,
          probeBlackPos: item.probeBlackPos,
          voltageV: item.voltageV ?? 9.0,
          batteryCellCount: item.batteryCellCount ?? 2,
          internalResistanceOhm: item.internalResistanceOhm ?? 0.5,
          resistanceOhm:
            item.circuitRole === 'ELECTROMAGNET'
              ? (item.resistanceOhm ?? 4.0)
              : (item.resistanceOhm ?? 6.0),
          rheostatSliderRatio: item.rheostatSliderRatio ?? 0.5,
          isSwitchClosed: item.isSwitchClosed ?? true,
          fuseRatingA: item.fuseRatingA ?? 5.0,
        });
        break;
      }

      case 'MAGNET_ITEM': {
        world.electricity.addMagnetNode({
          id: item.id,
          title: item.title,
          magnetKind: item.magnetKind ?? 'BAR_MAGNET',
          position: { x: item.x, y: item.y },
          angleDeg: item.angleDeg ?? 0,
          coilTurns: item.coilTurns ?? 100,
        });
        break;
      }

      case 'ELECTROSTATIC_ITEM': {
        world.electricity.addElectrostaticNode({
          id: item.id,
          title: item.title,
          electroKind: item.electroKind ?? 'ELECTROSCOPE',
          position: { x: item.x, y: item.y },
          chargeMicroC: item.chargeMicroC ?? 0,
          sphereRadiusCm: item.sphereRadiusCm ?? 4.0,
        });
        break;
      }

      default:
        break;
    }
  }

  const snapshot = world.step(0);
  return { world, snapshot };
}

/**
 * Sahne düzenlenirken (nesne sürükleme, kablo ekleme, anahtar aç/kapa vb.)
 * değişmeyen mekanik sistemlerin anlık hareket durumunu ve elektrik enerji toplamını korur.
 */
export function syncPhysicsWorldFromScene(
  prevWorld: PhysicsWorld | null,
  items: readonly WorkbenchItem[],
  wires: readonly WorkbenchWire[] = [],
  assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS
): { world: PhysicsWorld; snapshot: WorldStateSnapshot } {
  const { world } = buildPhysicsWorldFromScene(items, wires, assumptions);
  if (!prevWorld) {
    return { world, snapshot: world.step(0) };
  }

  world.energy.setElectricalEnergyJ(prevWorld.energy.getElectricalEnergyJ());

  // Değişmemiş zaman-adımlı mekanik sistemlerin canlı durumunu koru
  for (const prevInc of prevWorld.mechanics.getInclinedPlanes()) {
    const nextInc = world.mechanics.getInclinedPlanes().find((i) => i.id === prevInc.id);
    if (
      nextInc &&
      Math.abs(nextInc.baseOrigin.x - prevInc.baseOrigin.x) < 1e-4 &&
      Math.abs(nextInc.baseOrigin.y - prevInc.baseOrigin.y) < 1e-4 &&
      nextInc.angleDeg === prevInc.angleDeg &&
      nextInc.massKg === prevInc.massKg &&
      nextInc.rawKineticFrictionCoeff === prevInc.rawKineticFrictionCoeff &&
      nextInc.externalForceParallelN === prevInc.externalForceParallelN
    ) {
      world.mechanics.addInclinedPlane(prevInc);
    }
  }

  for (const prevSp of prevWorld.mechanics.getSpringSystems()) {
    const nextSp = world.mechanics.getSpringSystems().find((s) => s.id === prevSp.id);
    if (
      nextSp &&
      nextSp.orientation === prevSp.orientation &&
      nextSp.springConstantNPerM === prevSp.springConstantNPerM &&
      nextSp.attachedMassKg === prevSp.attachedMassKg
    ) {
      world.mechanics.addSpringSystem(prevSp);
    }
  }

  for (const prevPend of prevWorld.mechanics.getPendulums()) {
    const nextPend = world.mechanics.getPendulums().find((p) => p.id === prevPend.id);
    if (
      nextPend &&
      nextPend.lengthM === prevPend.lengthM &&
      nextPend.massKg === prevPend.massKg &&
      nextPend.initialAngleDeg === prevPend.initialAngleDeg
    ) {
      world.mechanics.addPendulum(prevPend);
    }
  }

  for (const prevProj of prevWorld.mechanics.getProjectiles()) {
    const nextProj = world.mechanics.getProjectiles().find((p) => p.id === prevProj.id);
    if (
      nextProj &&
      nextProj.initialSpeedMps === prevProj.initialSpeedMps &&
      nextProj.launchAngleDeg === prevProj.launchAngleDeg &&
      nextProj.massKg === prevProj.massKg
    ) {
      world.mechanics.addProjectileLauncher(prevProj);
    }
  }

  for (const prevCc of prevWorld.mechanics.getCollisionCarts()) {
    const nextCc = world.mechanics.getCollisionCarts().find((c) => c.id === prevCc.id);
    if (
      nextCc &&
      nextCc.cart1MassKg === prevCc.cart1MassKg &&
      nextCc.cart2MassKg === prevCc.cart2MassKg &&
      nextCc.restitution === prevCc.restitution
    ) {
      world.mechanics.addCollisionCarts(prevCc);
    }
  }

  for (const prevFt of prevWorld.mechanics.getFrictionTracks()) {
    const nextFt = world.mechanics.getFrictionTracks().find((f) => f.id === prevFt.id);
    if (
      nextFt &&
      nextFt.massKg === prevFt.massKg &&
      nextFt.appliedForceN === prevFt.appliedForceN &&
      nextFt.kineticFrictionCoeff === prevFt.kineticFrictionCoeff
    ) {
      world.mechanics.addFrictionTrack(prevFt);
    }
  }

  for (const prevRot of prevWorld.mechanics.getRotaryMachines()) {
    const nextRot = world.mechanics.getRotaryMachines().find((r) => r.id === prevRot.id);
    if (
      nextRot &&
      nextRot.machineKind === prevRot.machineKind &&
      nextRot.primaryRadiusOrTeeth === prevRot.primaryRadiusOrTeeth &&
      nextRot.secondaryRadiusOrTeeth === prevRot.secondaryRadiusOrTeeth
    ) {
      world.mechanics.addRotaryMachine(prevRot);
    }
  }

  const snapshot = world.step(0);
  return { world, snapshot };
}
