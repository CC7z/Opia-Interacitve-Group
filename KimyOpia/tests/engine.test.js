const test = require('node:test');
const assert = require('node:assert/strict');

const {
    MaterialRegistry,
    ContainerIonPool,
    ChemicalEquilibriumSolver,
    ThermodynamicsAndPhaseSolver
} = require('../chemistry-engine.js');

function createTestVessel(id = 'test-beaker', toolId = 'beherglas', capacity = 250) {
    return ContainerIonPool.ensureContainerState({
        id,
        toolId,
        capacity,
        temperature: 25.0,
        temperature_C: 25.0,
        contents: []
    });
}

test('addMaterialToContainer returns addedMass_g cleanly and 0 when blocked', () => {
    const vessel = createTestVessel('b1', 'beherglas', 50);
    const res1 = ContainerIonPool.addMaterialToContainer(vessel, 'pure_water', 50);
    assert.equal(res1.blocked, false);
    assert.equal(typeof res1.addedMass_g, 'number');
    assert.ok(res1.addedMass_g > 45);

    const resBlocked = ContainerIonPool.addMaterialToContainer(vessel, 'pure_water', 10);
    assert.equal(resBlocked.blocked, true);
    assert.equal(resBlocked.addedMass_g, 0);
});

test('stepThermodynamics heats smoothly, plateaus at 100C for water, and cools smoothly', () => {
    const vessel = createTestVessel('heat-test', 'beherglas', 250);
    ContainerIonPool.addMaterialToContainer(vessel, 'pure_water', 100);

    // Heat for 8 steps of 1s at 220W -> smooth rise (approx +6.3C/s -> ~75C)
    for (let i = 0; i < 8; i++) {
        ThermodynamicsAndPhaseSolver.stepThermodynamics(vessel, 1.0, 220);
    }
    assert.ok(vessel.temperature_C > 45 && vessel.temperature_C < 95, `Expected smooth heated temp (45-95C), got ${vessel.temperature_C}`);

    // Heat 10 more steps of 1s at 220W -> reaches and holds 100C boiling plateau while water remains
    for (let i = 0; i < 10; i++) {
        ThermodynamicsAndPhaseSolver.stepThermodynamics(vessel, 1.0, 220);
    }
    assert.ok(vessel.liquid_volume_L > 0.04, `Expected remaining water on plateau, got ${vessel.liquid_volume_L} L`);
    assert.ok(vessel.temperature_C <= 100.1, `Water must plateau near 100C, got ${vessel.temperature_C}`);
    assert.ok(vessel.temperature_C >= 99.5, `Water should reach boiling plateau ~100C, got ${vessel.temperature_C}`);
    assert.ok((vessel.gases_pool.get('water_vapor') || 0) > 0, 'Water vapor should evolve at boiling plateau');

    // Verify syncLegacyContents exposes numeric boiling_point on aqueous solution
    const aq = vessel.contents.find(c => c.id === 'aqueous_solution');
    assert.ok(aq, 'Expected aqueous_solution entry');
    assert.equal(typeof aq.boiling_point, 'number');
    assert.ok(aq.boiling_point >= 99.0);

    // Cool down when burner is off
    const tempBeforeCool = vessel.temperature_C;
    for (let i = 0; i < 30; i++) {
        ThermodynamicsAndPhaseSolver.stepThermodynamics(vessel, 1.0, 0);
    }
    assert.ok(vessel.temperature_C < tempBeforeCool - 10, 'Vessel should cool smoothly toward 25C');
    assert.ok(vessel.temperature_C >= 25.0);
});

test('Cl2 + H2O produces hypochlorous_acid without missing registry typo', () => {
    const vessel = createTestVessel('cl2-test', 'erlenmayer', 250);
    ContainerIonPool.addMaterialToContainer(vessel, 'pure_water', 100);
    ContainerIonPool.addMaterialToContainer(vessel, 'chlorine_gas', 50);

    ChemicalEquilibriumSolver.solveEquilibrium(vessel, 1.0);
    assert.ok(MaterialRegistry.get('hypochlorous_acid'), 'hypochlorous_acid must exist in MaterialRegistry');
    assert.ok((vessel.weak_electrolytes_pool.get('hypochlorous_acid') || 0) > 0, 'HOCl should form in weak_electrolytes_pool');
});

test('all three lise indicators produce distinct colors across acidic, neutral, and basic pH', () => {
    // 1. Phenolphthalein: colorless in acid -> vivid pink in base
    const vPhenAcid = createTestVessel('phen-acid');
    ContainerIonPool.addMaterialToContainer(vPhenAcid, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vPhenAcid, 'hcl_acid', 20);
    ContainerIonPool.addMaterialToContainer(vPhenAcid, 'phenolphthalein', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vPhenAcid, 0.25);
    const aqPhenAcid = vPhenAcid.contents.find(c => c.id === 'aqueous_solution');

    const vPhenBase = createTestVessel('phen-base');
    ContainerIonPool.addMaterialToContainer(vPhenBase, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vPhenBase, 'naoh_base', 20);
    ContainerIonPool.addMaterialToContainer(vPhenBase, 'phenolphthalein', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vPhenBase, 0.25);
    const aqPhenBase = vPhenBase.contents.find(c => c.id === 'aqueous_solution');
    assert.notEqual(aqPhenAcid.color, aqPhenBase.color);
    assert.ok(aqPhenBase.color.includes('236, 72, 153'), `Expected pink phenolphthalein color, got ${aqPhenBase.color}`);

    // 2. Methyl orange: red in acid -> yellow in base
    const vMoAcid = createTestVessel('mo-acid');
    ContainerIonPool.addMaterialToContainer(vMoAcid, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vMoAcid, 'hcl_acid', 20);
    ContainerIonPool.addMaterialToContainer(vMoAcid, 'methyl_orange', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vMoAcid, 0.25);
    const aqMoAcid = vMoAcid.contents.find(c => c.id === 'aqueous_solution');

    const vMoBase = createTestVessel('mo-base');
    ContainerIonPool.addMaterialToContainer(vMoBase, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vMoBase, 'naoh_base', 20);
    ContainerIonPool.addMaterialToContainer(vMoBase, 'methyl_orange', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vMoBase, 0.25);
    const aqMoBase = vMoBase.contents.find(c => c.id === 'aqueous_solution');
    assert.notEqual(aqMoAcid.color, aqMoBase.color);
    assert.ok(aqMoAcid.color.includes('239, 68, 68'), `Expected red methyl orange color, got ${aqMoAcid.color}`);

    // 3. Bromothymol blue: yellow acid / green neutral / blue base
    const vBtbNeutral = createTestVessel('btb-neut');
    ContainerIonPool.addMaterialToContainer(vBtbNeutral, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vBtbNeutral, 'bromothymol_blue', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vBtbNeutral, 0.25);
    const aqBtbNeutral = vBtbNeutral.contents.find(c => c.id === 'aqueous_solution');

    const vBtbBase = createTestVessel('btb-base');
    ContainerIonPool.addMaterialToContainer(vBtbBase, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(vBtbBase, 'naoh_base', 20);
    ContainerIonPool.addMaterialToContainer(vBtbBase, 'bromothymol_blue', 1);
    ChemicalEquilibriumSolver.solveEquilibrium(vBtbBase, 0.25);
    const aqBtbBase = vBtbBase.contents.find(c => c.id === 'aqueous_solution');
    assert.notEqual(aqBtbNeutral.color, aqBtbBase.color);
    assert.ok(aqBtbNeutral.color.includes('34, 197, 94'), `Expected green neutral bromothymol blue, got ${aqBtbNeutral.color}`);
});

test('olive_oil forms upper immiscible phase and transferBottomPhase drains aqueous layer first', () => {
    const funnel = createTestVessel('sep-1', 'ayirma-hunisi', 250);
    const flask = createTestVessel('erl-1', 'erlenmayer', 250);

    ContainerIonPool.addMaterialToContainer(funnel, 'pure_water', 60);
    ContainerIonPool.addMaterialToContainer(funnel, 'olive_oil', 40);
    ChemicalEquilibriumSolver.solveEquilibrium(funnel, 0.25);

    const oilEntry = funnel.contents.find(c => c.id === 'olive_oil');
    assert.ok(oilEntry, 'olive_oil should appear in legacy contents');
    assert.equal(oilEntry.layerPosition, 'UPPER_IMMISCIBLE');

    const sepRes = ContainerIonPool.transferBottomPhase(funnel, flask);
    assert.equal(sepRes.blocked, false);
    assert.equal(sepRes.drainedPhase, 'AQUEOUS');
    assert.ok(sepRes.movedML > 55, 'Bottom aqueous layer (~60 mL) should drain to receiver');

    assert.ok(funnel.oil_volume_L > 0.035, 'Olive oil should remain in separatory funnel');
    assert.ok(funnel.liquid_volume_L < 0.002, 'Aqueous phase in funnel should be depleted');
    assert.ok(flask.liquid_volume_L > 0.055, 'Receiver should collect the aqueous phase');
    assert.equal(flask.oil_volume_L, 0, 'Receiver should not receive olive oil yet');
});

test('filterTransfer retains insoluble solids while passing aqueous solution', () => {
    const src = createTestVessel('mix-beaker', 'beherglas', 250);
    const dst = createTestVessel('filtrate-flask', 'erlenmayer', 250);

    ContainerIonPool.addMaterialToContainer(src, 'pure_water', 80);
    ContainerIonPool.addMaterialToContainer(src, 'copper_metal', 10);
    ContainerIonPool.syncLegacyContents(src);

    const res = ContainerIonPool.filterTransfer(src, dst, 1.0);
    assert.equal(res.blocked, false);
    assert.ok(res.retainedSolids.length >= 1, 'Insoluble Cu metal should be reported as retainedSolids');
    assert.ok(dst.liquid_volume_L > 0.07, 'Water filtrate should transfer into receiving flask');
    assert.equal(dst.solids_pool.get('copper_metal') || 0, 0, 'Receiving flask must not contain filtered Cu solid');
});

test('dispenseVolumeML titrates accurate increments and tracks dispensed_mL', () => {
    const buret = createTestVessel('buret-1', 'buret', 50);
    const flask = createTestVessel('flask-1', 'erlenmayer', 250);

    ContainerIonPool.addMaterialToContainer(buret, 'naoh_base', 50);
    ContainerIonPool.addMaterialToContainer(flask, 'hcl_acid', 5);
    ContainerIonPool.addMaterialToContainer(flask, 'pure_water', 50);
    ContainerIonPool.addMaterialToContainer(flask, 'phenolphthalein', 1);

    const r1 = ContainerIonPool.dispenseVolumeML(buret, flask, 5.0);
    assert.equal(r1.blocked, false);
    assert.ok(Math.abs(r1.movedML - 5.0) < 0.3, `Expected ~5 mL moved, got ${r1.movedML}`);
    assert.ok(Math.abs(buret.dispensed_mL - 5.0) < 0.3);

    const r2 = ContainerIonPool.dispenseVolumeML(buret, flask, 1.0);
    assert.equal(r2.blocked, false);
    assert.ok(buret.dispensed_mL > r1.totalDispensedML);
});

test('alkali metal in limited water consumes water proportionally without negative volume', () => {
    const beaker = createTestVessel('na-water', 'beherglas', 250);
    ContainerIonPool.addMaterialToContainer(beaker, 'pure_water', 5); // ~0.277 mol H2O
    ContainerIonPool.addMaterialToContainer(beaker, 'sodium_metal', 10);  // ~0.435 mol Na

    ChemicalEquilibriumSolver.solveEquilibrium(beaker, 2.0);
    assert.ok(beaker.liquid_volume_L >= 0, 'Water volume must never become negative');
    assert.ok((beaker.ion_pool.get('Na+') || 0) > 0, 'Na+ ions must form');
});
