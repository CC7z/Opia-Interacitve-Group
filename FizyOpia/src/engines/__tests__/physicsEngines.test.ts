import { describe, expect, it } from 'vitest';
import { DEFAULT_PHYSICS_ASSUMPTIONS } from '../../core/PhysicsAssumptions.js';
import { PhysicsWorld } from '../../core/PhysicsWorld.js';
import { ElectricityEngine } from '../electricity/ElectricityEngine.js';
import {
  CollisionCartsSystem,
  HorizontalFrictionTrackSystem,
  ProjectileLauncherSystem,
  RotaryMachineSystem,
  SimplePendulumSystem,
  SpringMassSystem,
} from '../mechanics/machines.js';
import { MechanicsEngine } from '../mechanics/MechanicsEngine.js';
import { OpticsEngine } from '../optics/OpticsEngine.js';
import { ColorFilterElement, RefractivePolygon } from '../optics/opticalElements.js';
import { PressureAndFluidEngine } from '../pressure/PressureAndFluidEngine.js';

describe('ElectricityEngine (Modified Nodal Analysis)', () => {
  it('solves a series circuit with exact Ohm law values', () => {
    const engine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 12,
      nodeA: 'n_pos',
      nodeB: 'n_neg',
    });
    engine.addCircuitComponent({
      id: 'r1',
      title: 'Direnç 1',
      role: 'RESISTOR',
      resistanceOhm: 4,
      nodeA: 'n_pos',
      nodeB: 'n_mid',
    });
    engine.addCircuitComponent({
      id: 'r2',
      title: 'Direnç 2',
      role: 'BULB',
      resistanceOhm: 2,
      nodeA: 'n_mid',
      nodeB: 'n_neg',
    });

    const snap = engine.getSnapshot();
    expect(snap.circuitSummary.mainCurrentA).toBeCloseTo(2.0, 2);
    expect(snap.circuitSummary.equivalentResistanceOhm).toBeCloseTo(6.0, 2);
    const bulb = snap.components.find((c) => c.id === 'r2')!;
    expect(bulb.voltageDropV).toBeCloseTo(4.0, 2);
    expect(bulb.powerW).toBeCloseTo(8.0, 2);
  });

  it('solves parallel branches and two-probe voltmeter accurately', () => {
    const engine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 12,
      nodeA: 'n_pos',
      nodeB: 'n_gnd',
    });
    engine.addCircuitComponent({
      id: 'r1',
      title: 'R1',
      role: 'RESISTOR',
      resistanceOhm: 6,
      nodeA: 'n_pos',
      nodeB: 'n_gnd',
    });
    engine.addCircuitComponent({
      id: 'r2',
      title: 'R2',
      role: 'RESISTOR',
      resistanceOhm: 12,
      nodeA: 'n_pos',
      nodeB: 'n_gnd',
    });
    engine.addCircuitComponent({
      id: 'vm',
      title: 'Voltmetre',
      role: 'VOLTMETER',
      nodeA: 'n_pos',
      nodeB: 'n_gnd',
    });

    const snap = engine.getSnapshot();
    expect(snap.circuitSummary.mainCurrentA).toBeCloseTo(3.0, 2);
    expect(snap.circuitSummary.equivalentResistanceOhm).toBeCloseTo(4.0, 2);
    const vm = snap.components.find((c) => c.id === 'vm')!;
    expect(vm.voltageDropV).toBeCloseTo(12.0, 2);
  });

  it('solves an unbalanced Wheatstone bridge circuit via MNA', () => {
    const engine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 10,
      nodeA: 'top',
      nodeB: 'bot',
    });
    engine.addCircuitComponent({ id: 'ra', title: 'RA', role: 'RESISTOR', resistanceOhm: 10, nodeA: 'top', nodeB: 'left' });
    engine.addCircuitComponent({ id: 'rb', title: 'RB', role: 'RESISTOR', resistanceOhm: 10, nodeA: 'left', nodeB: 'bot' });
    engine.addCircuitComponent({ id: 'rc', title: 'RC', role: 'RESISTOR', resistanceOhm: 10, nodeA: 'top', nodeB: 'right' });
    engine.addCircuitComponent({ id: 'rd', title: 'RD', role: 'RESISTOR', resistanceOhm: 30, nodeA: 'right', nodeB: 'bot' });
    engine.addCircuitComponent({ id: 'rg', title: 'RG', role: 'RESISTOR', resistanceOhm: 10, nodeA: 'left', nodeB: 'right' });

    const snap = engine.getSnapshot();
    const rg = snap.components.find((c) => c.id === 'rg')!;
    // Unbalanced bridge has non-zero current through bridge resistor
    expect(rg.currentA).toBeGreaterThan(0.1);
  });

  it('blocks reverse-biased LED and trips fuse on overcurrent', () => {
    const ledEngine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    ledEngine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 9,
      nodeA: 'p',
      nodeB: 'n',
    });
    // Reverse biased: anode at 'n', cathode at 'p'
    ledEngine.addCircuitComponent({
      id: 'led',
      title: 'LED',
      role: 'LED',
      resistanceOhm: 4,
      nodeA: 'n',
      nodeB: 'p',
    });
    const ledSnap = ledEngine.getSnapshot();
    const led = ledSnap.components.find((c) => c.id === 'led')!;
    expect(led.isReverseBiased).toBe(true);
    expect(led.currentA).toBe(0);

    const fuseEngine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    fuseEngine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 24,
      nodeA: 'a',
      nodeB: 'c',
    });
    fuseEngine.addCircuitComponent({
      id: 'fuse',
      title: 'Sigorta',
      role: 'FUSE',
      fuseRatingA: 3,
      nodeA: 'a',
      nodeB: 'b',
    });
    fuseEngine.addCircuitComponent({
      id: 'r',
      title: 'R',
      role: 'RESISTOR',
      resistanceOhm: 2,
      nodeA: 'b',
      nodeB: 'c',
    });
    const fuseSnap = fuseEngine.getSnapshot();
    expect(fuseSnap.circuitSummary.isFuseTripped).toBe(true);
    expect(fuseSnap.circuitSummary.mainCurrentA).toBe(0);
  });

  it('detects direct wire short-circuit and computes electromagnet field', () => {
    const engine = new ElectricityEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 9,
      terminalAPos: { x: 0, y: 0 },
      terminalBPos: { x: 3, y: 0 },
    });
    engine.addWire({
      id: 'w1',
      startPos: { x: 0, y: 0 },
      endPos: { x: 3, y: 0 },
    });
    engine.addMagnetNode({
      id: 'em',
      title: 'Elektromıknatıs',
      magnetKind: 'ELECTROMAGNET',
      position: { x: 0, y: 2 },
      coilTurns: 200,
    });
    const snap = engine.getSnapshot();
    expect(snap.circuitSummary.isShortCircuited).toBe(true);
    expect(snap.magnetism[0]!.magneticFieldMT).toBeGreaterThan(0);
  });
});

describe('PressureAndFluidEngine', () => {
  it('computes dynamic Torricelli height, tilt invariance, and short-tube cap', () => {
    const engine = new PressureAndFluidEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addFluidContainer({
      id: 'tor_earth',
      title: 'Torricelli',
      containerKind: 'TORRICELLI_BAROMETER',
      fluidName: 'Cıva',
      fluidDensityGPerCm3: 13.6,
      fluidDepthCm: 76,
      tubeTiltDeg: 30,
      tubeLengthCm: 100,
    });

    const earthSnap = engine.getSnapshot().fluidContainers[0]!;
    // P0=100kPa, d=13600 kg/m3, g=10 => h = 100000 / 136000 * 100 = 73.5 cm
    expect(earthSnap.torricelliHeightCm).toBeCloseTo(73.5, 1);
    expect(earthSnap.torricelliFilledToTop).toBe(false);
    // Column length along tilted tube = 73.5 / cos(30°) ≈ 84.9 cm
    expect(earthSnap.torricelliColumnLengthCm).toBeCloseTo(84.9, 0);

    // Short tube (< 73.5 cm) hits top with zero vacuum
    engine.clearAll();
    engine.addFluidContainer({
      id: 'tor_short',
      title: 'Kısa Tüp',
      containerKind: 'TORRICELLI_BAROMETER',
      fluidName: 'Cıva',
      fluidDensityGPerCm3: 13.6,
      fluidDepthCm: 76,
      tubeTiltDeg: 0,
      tubeLengthCm: 60,
    });
    const shortSnap = engine.getSnapshot().fluidContainers[0]!;
    expect(shortSnap.torricelliFilledToTop).toBe(true);
    expect(shortSnap.torricelliVacuumLengthCm).toBe(0);
    expect(shortSnap.torricelliHeightCm).toBeCloseTo(60, 1);
  });

  it('computes Pascal hydraulic lift, Archimedes buoyancy, Boyle gas law, and Venturi', () => {
    const engine = new PressureAndFluidEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    engine.addFluidContainer({
      id: 'pascal',
      title: 'Su Cenderesi',
      containerKind: 'HYDRAULIC_LIFT',
      fluidName: 'Yağ',
      fluidDensityGPerCm3: 0.9,
      fluidDepthCm: 20,
      inputForceN: 25,
      piston1AreaCm2: 10,
      piston2AreaCm2: 50,
      piston1PushCm: 10,
    });
    engine.addFluidContainer({
      id: 'arch',
      title: 'Tank',
      containerKind: 'BEAKER',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 30,
      submergedBodies: [
        { bodyId: 'wood', title: 'Tahta', massKg: 1.2, densityGPerCm3: 0.6 },
        { bodyId: 'iron', title: 'Demir', massKg: 7.8, densityGPerCm3: 7.8 },
      ],
    });
    engine.addFluidContainer({
      id: 'venturi',
      title: 'Venturi',
      containerKind: 'VENTURI_TUBE',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 30,
      venturiFlowSpeedMps: 2.0,
      venturiAreaRatio: 3.0,
    });
    engine.addGasOrBalloon({
      id: 'piston',
      title: 'Piston',
      gasKind: 'PISTON_CYLINDER',
      initialVolumeL: 4.0,
      pistonCompressionRatio: 0.5,
    });

    const snap = engine.getSnapshot();
    const pascal = snap.fluidContainers[0]!;
    expect(pascal.hydraulicOutputForceN).toBeCloseTo(125, 1);
    expect(pascal.piston2DisplacementCm).toBeCloseTo(2, 1);

    const arch = snap.fluidContainers[1]!;
    expect(arch.submergedBodies[0]!.buoyancyState).toBe('FLOATING');
    expect(arch.submergedBodies[0]!.submergedRatio).toBeCloseTo(0.6, 2);
    expect(arch.submergedBodies[1]!.buoyancyState).toBe('SINKING');
    expect(arch.submergedBodies[1]!.buoyancyForceN).toBeCloseTo(10, 1);
    expect(arch.submergedBodies[1]!.apparentWeightN).toBeCloseTo(68, 1);

    const venturi = snap.fluidContainers[2]!;
    expect(venturi.venturiThroatSpeedMps).toBeCloseTo(6.0, 2);
    expect(venturi.venturiPressureDropPa).toBeCloseTo(16000, 0);

    const gas = snap.balloonsAndGases[0]!;
    expect(gas.currentVolumeL).toBeCloseTo(2.0, 2);
    expect(gas.internalPressureKPa).toBeCloseTo(200.0, 1);
  });
});

describe('MechanicsEngine (Hooke Spring, Pendulum, Projectile, Collisions) & Optics', () => {
  it('updates Hooke spring equilibrium dynamically with active planet gravity', () => {
    const earth = { ...DEFAULT_PHYSICS_ASSUMPTIONS, gravityMps2: 10.0 };
    const moon = { ...DEFAULT_PHYSICS_ASSUMPTIONS, gravityMps2: 1.6 };

    const mech = new MechanicsEngine(earth);
    mech.addSpringSystem(
      new SpringMassSystem({
        id: 'sp1',
        springConstantNPerM: 100,
        attachedMassKg: 5,
      })
    );

    expect(mech.getSnapshot().springs[0]!.displacementM).toBeCloseTo(0.5, 3);

    mech.setAssumptions(moon);
    expect(mech.getSnapshot().springs[0]!.displacementM).toBeCloseTo(0.08, 3);

    // Stepping in Play mode integrates damped harmonic oscillation
    for (let i = 0; i < 60; i++) mech.step(0.05);
    expect(mech.getSnapshot().springs[0]!.displacementM).toBeCloseTo(0.08, 2);
  });

  it('computes pendulum period, projectile range, and collision momentum conservation', () => {
    const mech = new MechanicsEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    mech.addPendulum(new SimplePendulumSystem({ id: 'p1', lengthM: 2.5, initialAngleDeg: 20 }));
    mech.addProjectileLauncher(new ProjectileLauncherSystem({ id: 'pr1', initialSpeedMps: 20, launchAngleDeg: 45 }));
    const carts = new CollisionCartsSystem({
      id: 'cc1',
      cart1MassKg: 3,
      cart2MassKg: 1,
      cart1VelocityMps: 4,
      cart2VelocityMps: 0,
      restitution: 0,
    });
    mech.addCollisionCarts(carts);

    const initialP = mech.getSnapshot().collisionCarts[0]!.totalMomentumKgMps;
    expect(initialP).toBeCloseTo(12, 2);
    for (let i = 0; i < 40; i++) mech.step(0.05);
    const snap = mech.getSnapshot();
    expect(snap.collisionCarts[0]!.hasCollided).toBe(true);
    expect(snap.collisionCarts[0]!.totalMomentumKgMps).toBeCloseTo(12, 2);
    expect(snap.pendulums[0]!.periodS).toBeCloseTo(2 * Math.PI * Math.sqrt(2.5 / 10), 1);
    expect(snap.projectiles[0]!.predictedRangeM).toBeCloseTo(40, 0);
  });

  it('disperses white light into spectrum bands in a triangular prism', () => {
    const optics = new OpticsEngine();
    optics.addLightSource({
      id: 'src',
      position: { x: -4, y: 0 },
      direction: { x: 1, y: 0 },
      colorHex: '#FFFFFF',
    });
    optics.addElement(
      RefractivePolygon.createPrism({
        id: 'prism',
        center: { x: 0, y: 0 },
        baseWidth: 3.2,
        height: 2.8,
        refractiveIndex: 1.52,
      })
    );
    const segs = optics.solve();
    const colors = new Set(segs.map((s) => s.colorHex));
    expect(colors.size).toBeGreaterThanOrEqual(6);
  });

  it('passes yellow/white light through red color filter and keeps Venturi manometer visible', () => {
    const optics = new OpticsEngine();
    optics.addLightSource({
      id: 'src',
      position: { x: -3, y: 0 },
      direction: { x: 1, y: 0 },
      colorHex: '#F59E0B',
    });
    optics.addElement(
      new ColorFilterElement({
        id: 'flt',
        center: { x: 0, y: 0 },
        filterColorHex: '#EF4444',
        angleDeg: 90,
      })
    );
    const segs = optics.solve();
    expect(segs.some((s) => s.interactionKind === 'COLOR_FILTER_PASS')).toBe(true);

    const pressure = new PressureAndFluidEngine(DEFAULT_PHYSICS_ASSUMPTIONS);
    pressure.addFluidContainer({
      id: 'ven',
      title: 'Venturi',
      containerKind: 'VENTURI_TUBE',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 28,
      venturiFlowSpeedMps: 2.0,
      venturiAreaRatio: 3.0,
    });
    const ven = pressure.getSnapshot().fluidContainers[0]!;
    expect(ven.venturiThroatColumnCm).toBeGreaterThan(4);
    expect(ven.venturiThroatColumnCm).toBeLessThan(ven.venturiWideColumnCm);
  });
});

describe('EnergyAndTelemetryEngine & Overhauled Physics Fixes', () => {
  it('conserves total energy across vertical spring, projectile, inelastic carts, friction track, and electricity', () => {
    const world = new PhysicsWorld({
      ...DEFAULT_PHYSICS_ASSUMPTIONS,
      ignoreAirResistance: true,
      ignoreFriction: false,
    });
    world.mechanics.addSpringSystem(
      new SpringMassSystem({
        id: 'sp',
        orientation: 'VERTICAL',
        springConstantNPerM: 80,
        attachedMassKg: 2,
        displacementM: 0,
      })
    );
    world.mechanics.addProjectileLauncher(
      new ProjectileLauncherSystem({ id: 'pr', massKg: 2, initialSpeedMps: 10, launchAngleDeg: 45 })
    );
    world.mechanics.addCollisionCarts(
      new CollisionCartsSystem({
        id: 'cc',
        cart1MassKg: 2,
        cart2MassKg: 2,
        cart1VelocityMps: 4,
        cart2VelocityMps: 0,
        restitution: 0,
      })
    );
    world.mechanics.addFrictionTrack(
      new HorizontalFrictionTrackSystem({ id: 'ft', massKg: 2, appliedForceN: 10, staticFrictionCoeff: 0.2, kineticFrictionCoeff: 0.2 })
    );
    world.electricity.addCircuitComponent({
      id: 'bat',
      title: 'Pil',
      role: 'BATTERY',
      voltageV: 12,
      internalResistanceOhm: 0,
      nodeA: 'p',
      nodeB: 'n',
    });
    world.electricity.addCircuitComponent({
      id: 'r',
      title: 'R',
      role: 'RESISTOR',
      resistanceOhm: 6,
      nodeA: 'p',
      nodeB: 'n',
    });

    const initialTotal = world.getSnapshot().energy.systemTotals.totalEnergyJ;
    expect(initialTotal).toBeGreaterThan(100);

    for (let i = 0; i < 40; i++) {
      world.step(0.05);
    }

    const snap = world.getSnapshot();
    const spSnap = snap.mechanics.springs[0]!;
    expect(spSnap.thermalEnergyJ).toBe(0); // Hava direnci = 0 iken sönümsüz
    expect(snap.energy.systemTotals.electricalEnergyJ).toBeCloseTo(48, 0); // 24W * 2s = 48 J
    expect(snap.energy.systemTotals.thermalEnergyJ).toBeGreaterThan(0); // Çarpışma + sürtünme ısısı
    expect(snap.energy.systemTotals.maxConservationDriftJ).toBeLessThan(0.5);
  });

  it('prevents floating voltmeter probe false readings, fixes parallel battery Req, and drives electromagnet + dipole compass', () => {
    const elec = new ElectricityEngine({ ...DEFAULT_PHYSICS_ASSUMPTIONS, ignoreInternalResistance: true });
    elec.addCircuitComponent({ id: 'b1', title: 'P1', role: 'BATTERY', voltageV: 9, nodeA: 'pos', nodeB: 'neg' });
    elec.addCircuitComponent({ id: 'b2', title: 'P2', role: 'BATTERY', voltageV: 9, nodeA: 'pos', nodeB: 'neg' });
    elec.addCircuitComponent({
      id: 'em',
      title: 'Bobin',
      role: 'ELECTROMAGNET',
      resistanceOhm: 9,
      coilTurns: 200,
      position: { x: 0, y: 0 },
      angleDeg: 0,
      nodeA: 'pos',
      nodeB: 'neg',
    });
    elec.addCircuitComponent({
      id: 'vm_float',
      title: 'Voltmetre',
      role: 'VOLTMETER',
      probeRedPos: { x: 0, y: 0 }, // devreye bağlı değil
      probeBlackPos: { x: 10, y: 10 },
    });
    elec.addMagnetNode({
      id: 'cmp',
      title: 'Pusula',
      magnetKind: 'COMPASS',
      position: { x: 2, y: 0 },
    });

    const snap = elec.getSnapshot();
    expect(snap.circuitSummary.equivalentResistanceOhm).toBeCloseTo(9.0, 1);
    const vm = snap.components.find((c) => c.id === 'vm_float')!;
    expect(vm.voltageDropV).toBe(0);
    const emMag = snap.magnetism.find((m) => m.id === 'em')!;
    expect(emMag.currentA).toBeCloseTo(1.0, 2);
    expect(emMag.magneticFieldMT).toBeGreaterThan(0);
    const cmp = snap.magnetism.find((m) => m.id === 'cmp')!;
    // Eksen üzeri dipol alanı doğu (0°) yönüne çeker
    expect(Math.abs(cmp.compassNeedleAngleDeg)).toBeLessThan(15);
  });

  it('steps rotary machines and stops horizontal friction track cleanly without zero-crossing chatter', () => {
    const rot = new RotaryMachineSystem({
      id: 'g1',
      machineKind: 'GEAR_SET',
      primaryRadiusOrTeeth: 30,
      secondaryRadiusOrTeeth: 15,
      loadForceN: 60,
    });
    rot.step(1.0);
    expect(rot.toSnapshot().rotationAngleDeg).toBeCloseTo(90, 1);

    const ft = new HorizontalFrictionTrackSystem({
      id: 'ft1',
      massKg: 2,
      appliedForceN: 0,
      staticFrictionCoeff: 0.3,
      kineticFrictionCoeff: 0.2,
    });
    ft.velocityMps = 0.2;
    const frictionOn = { ...DEFAULT_PHYSICS_ASSUMPTIONS, ignoreFriction: false };
    for (let i = 0; i < 20; i++) ft.step(0.05, frictionOn);
    expect(ft.velocityMps).toBe(0);
  });
});
