import { describe, expect, it } from 'vitest';
import { clampDt, MAX_DT_SECONDS, MAX_PARTICLES } from '../../core/BiologicalEntity.js';
import { BiologyWorld } from '../../core/BiologyWorld.js';
import { BioenergeticsEngine } from '../BioenergeticsEngine.js';
import { GeneticsAndEcologyEngine } from '../GeneticsAndEcologyEngine.js';
import { MicroscopeAndCellEngine } from '../MicroscopeAndCellEngine.js';
import { OrganExtractionAndDissectionEngine } from '../OrganExtractionAndDissectionEngine.js';
import { PhysiologyAndWetLabEngine } from '../PhysiologyAndWetLabEngine.js';

describe('1. OrganExtractionAndDissectionEngine (Bütün Canlı & Bağımsız Organ)', () => {
  it('opens thoracic cavity via guided incision and extracts independent Heart with forceps', () => {
    const engine = new OrganExtractionAndDissectionEngine();
    const sheep = engine.spawnWholeSpecimen('SHEEP', {
      bloodGroup: { abo: 'A', rh: '+' },
    });

    // Kesi açılmadan pens ile kalp çıkarılamaz
    const blocked = engine.extractOrganWithForceps(sheep.id, 'HEART');
    expect(blocked.ok).toBe(false);

    // Kılavuzlu göğüs (thoracic) kesisi %96 ilerleyince otomatik 1.0 açılır
    const cut = engine.applyScalpel(sheep.id, 'thoracic', 0.96);
    expect(cut.ok).toBe(true);
    if (cut.ok) {
      expect(cut.data.progress).toBe(1.0);
      expect(cut.data.isOpen).toBe(true);
    }

    const extracted = engine.extractOrganWithForceps(sheep.id, 'HEART');
    expect(extracted.ok).toBe(true);
    if (extracted.ok) {
      expect(extracted.data.organType).toBe('HEART');
      expect(extracted.data.sourceSpecies).toBe('SHEEP');
      expect(extracted.data.extractedFromSpecimenId).toBe(sheep.id);
      expect(extracted.data.bloodGroup).toEqual({ abo: 'A', rh: '+' });
    }

    expect(sheep.containedOrgans).not.toContain('HEART');
    expect(sheep.extractedOrgans).toContain('HEART');
  });

  it('drains volumetric blood cleanly into a syringe and updates remaining volume', () => {
    const engine = new OrganExtractionAndDissectionEngine();
    const sheep = engine.spawnWholeSpecimen('SHEEP');

    const beforeOpen = engine.drainBlood(sheep.id, 'SYRINGE', 20);
    expect(beforeOpen.ok).toBe(false);

    engine.applyScalpel(sheep.id, 'abdominal', 1.0);
    const initialBlood = sheep.bloodVolumeMl;
    const sampleRes = engine.drainBlood(sheep.id, 'SYRINGE', 25);
    expect(sampleRes.ok).toBe(true);
    if (sampleRes.ok) {
      expect(sampleRes.data.volumeMl).toBe(25);
      expect(sampleRes.data.container).toBe('SYRINGE');
      expect(sheep.bloodVolumeMl).toBeCloseTo(initialBlood - 25, 2);
    }
  });

  it('simulates independent Heart cross-section, Adrenaline/Acetylcholine BPM, and valves', () => {
    const engine = new OrganExtractionAndDissectionEngine();
    const heart = engine.spawnIndependentOrgan('HEART', 'SHEEP');

    // Bağımsız kalp kesiti açılınca iç odacık etiketleri görünür
    expect(engine.getAnatomicalLabels(heart.id).length).toBe(1);
    engine.applyScalpel(heart.id, 'CROSS_SECTION', 1.0);
    expect(heart.crossSectionOpen).toBe(true);
    expect(engine.getAnatomicalLabels(heart.id).length).toBeGreaterThanOrEqual(6);

    if (heart.physiology.kind !== 'HEART') throw new Error('Expected HEART physiology');
    const baseBpm = heart.physiology.bpm;
    expect(heart.physiology.leftVentricleWallMm).toBeGreaterThan(
      heart.physiology.rightVentricleWallMm
    );

    const adr = engine.applyHeartReagent(heart.id, 'ADRENALINE', 2);
    expect(adr.ok).toBe(true);
    if (adr.ok) {
      expect(adr.data.bpm).toBeGreaterThan(baseBpm);
      expect(adr.data.cardiacOutputMlPerMin).toBeGreaterThan(baseBpm * 70);
    }

    const ach = engine.applyHeartReagent(heart.id, 'ACETYLCHOLINE', 4);
    expect(ach.ok).toBe(true);
    if (ach.ok) {
      expect(ach.data.bpm).toBeLessThan(baseBpm);
    }

    engine.step(0.03);
    expect(heart.physiology.cyclePhase01).toBeGreaterThan(0);
  });

  it('simulates Lung diaphragm mechanics, Eye refractive correction, Kidney threshold, Liver hormones, and Fish swim bladder', () => {
    const engine = new OrganExtractionAndDissectionEngine();

    // Akciğer & Diyafram
    const lung = engine.spawnIndependentOrgan('LUNG', 'SHEEP');
    const restLung = engine.setDiaphragmPull(lung.id, 0.1);
    const pullLung = engine.setDiaphragmPull(lung.id, 0.95);
    expect(restLung.ok && pullLung.ok).toBe(true);
    if (restLung.ok && pullLung.ok) {
      expect(pullLung.data.intrapleuralPressureMmHg).toBeLessThan(
        restLung.data.intrapleuralPressureMmHg
      );
      expect(pullLung.data.alveolarExpansion01).toBeGreaterThan(
        restLung.data.alveolarExpansion01
      );
      expect(pullLung.data.o2ExchangeRateMlPerSec).toBeGreaterThan(
        restLung.data.o2ExchangeRateMlPerSec
      );
    }

    // Göz ışık refleksi ve miyop / hipermetrop düzeltmesi
    const eye = engine.spawnIndependentOrgan('EYE', 'SHEEP');
    const dim = engine.setEyeConditions(eye.id, { lightIntensityLux: 25 });
    const bright = engine.setEyeConditions(eye.id, { lightIntensityLux: 1600 });
    expect(dim.ok && bright.ok).toBe(true);
    if (dim.ok && bright.ok) {
      expect(bright.data.pupilDiameterMm).toBeLessThan(dim.data.pupilDiameterMm);
    }
    const myopiaUncorrected = engine.setEyeConditions(eye.id, {
      refractiveError: 'MYOPIA',
      correctiveLensDiopter: 0,
    });
    const myopiaFixed = engine.setEyeConditions(eye.id, {
      refractiveError: 'MYOPIA',
      correctiveLensDiopter: -3.0,
    });
    if (myopiaUncorrected.ok && myopiaFixed.ok) {
      expect(myopiaUncorrected.data.isFocusedOnRetina).toBe(false);
      expect(myopiaFixed.data.isFocusedOnRetina).toBe(true);
    }
    const hyperopiaFixed = engine.setEyeConditions(eye.id, {
      refractiveError: 'HYPEROPIA',
      correctiveLensDiopter: 2.5,
    });
    if (hyperopiaFixed.ok) {
      expect(hyperopiaFixed.data.isFocusedOnRetina).toBe(true);
    }

    // Böbrek süzülmesi ve glikoz eşiği
    const kidney = engine.spawnIndependentOrgan('KIDNEY', 'SHEEP');
    const normGly = engine.setKidneyParameters(kidney.id, {
      bloodGlucoseMgDl: 100,
      adhLevel01: 0.9,
    });
    const highGly = engine.setKidneyParameters(kidney.id, {
      bloodGlucoseMgDl: 280,
      adhLevel01: 0.1,
    });
    if (normGly.ok && highGly.ok) {
      expect(normGly.data.glucoseReabsorptionPct).toBe(100);
      expect(normGly.data.urineGlucoseMgDl).toBe(0);
      expect(highGly.data.urineGlucoseMgDl).toBeGreaterThan(0);
      expect(normGly.data.urineConcentrationOsm).toBeGreaterThan(
        highGly.data.urineConcentrationOsm
      );
    }

    // Karaciğer insülin/glukagon dengesi
    const liver = engine.spawnIndependentOrgan('LIVER', 'SHEEP');
    const highSugar = engine.setLiverGlucoseLevel(liver.id, 210);
    const lowSugar = engine.setLiverGlucoseLevel(liver.id, 60);
    if (highSugar.ok && lowSugar.ok) {
      expect(highSugar.data.insulinLevel).toBeGreaterThan(highSugar.data.glucagonLevel);
      expect(lowSugar.data.glucagonLevel).toBeGreaterThan(lowSugar.data.insulinLevel);
    }

    // Balık solungaç & yüzme kesesi
    const fish = engine.spawnWholeSpecimen('FISH');
    const shallow = engine.setFishDepth(fish.id, 2, 14);
    const deep = engine.setFishDepth(fish.id, 25, 14);
    if (shallow.ok && deep.ok) {
      expect(shallow.data.gillO2EfficiencyPct).toBeGreaterThan(75);
      expect(deep.data.swimBladderGasMl).toBeLessThan(shallow.data.swimBladderGasMl);
    }
  });
});

describe('2. PhysiologyAndWetLabEngine & Compositional Cross-Engine Workflows', () => {
  it('runs decerebrated Spinal Frog reflex with acid dilutions, anesthetic, and spinal destruction', () => {
    const world = new BiologyWorld();
    const frog = world.dissection.spawnWholeSpecimen('FROG');

    // Boyun kesisi olmadan refleks askısına takılamaz
    const notReady = world.mountSpecimenForReflex(frog.id, 'rig_1');
    expect(notReady.ok).toBe(false);

    world.dissection.applyScalpel(frog.id, 'cervical', 1.0);
    expect(frog.isDecerebrated).toBe(true);

    const mounted = world.mountSpecimenForReflex(frog.id, 'rig_1');
    expect(mounted.ok).toBe(true);

    const acid05 = world.wetLab.stimulateHindLeg('rig_1', { kind: 'ACID_0_5' });
    const acid5 = world.wetLab.stimulateHindLeg('rig_1', { kind: 'ACID_5' });
    expect(acid05.ok && acid5.ok).toBe(true);
    if (acid05.ok && acid5.ok) {
      expect(acid05.data.latencyMs!).toBeGreaterThan(acid5.data.latencyMs!);
      expect(acid5.data.targetFlexionAngleDeg).toBeGreaterThan(
        acid05.data.targetFlexionAngleDeg
      );
    }

    // Zaman ilerletildiğinde sinir impulsu ulaşıp bacağı çeker
    for (let i = 0; i < 10; i++) {
      world.step(0.05);
    }
    const rig = world.wetLab.getReflexRig('rig_1')!;
    expect(rig.impulseProgress01).toBe(1);
    expect(rig.legFlexionAngleDeg).toBeGreaterThan(50);

    // Lokal anestezik refleksi durdurur
    world.wetLab.applyLocalAnesthetic('rig_1', true);
    const blockedByAnesthetic = world.wetLab.stimulateHindLeg('rig_1', {
      kind: 'PIN_PRICK',
    });
    if (blockedByAnesthetic.ok) {
      expect(blockedByAnesthetic.data.reflexTriggered).toBe(false);
      expect(blockedByAnesthetic.data.legFlexionAngleDeg).toBe(0);
    }

    // Anestezik temizlense bile omurilik tahrip edilirse refleks tamamen durur
    world.wetLab.applyLocalAnesthetic('rig_1', false);
    world.wetLab.destroySpinalCord('rig_1');
    const afterDestroy = world.wetLab.stimulateHindLeg('rig_1', { kind: 'ACID_5' });
    if (afterDestroy.ok) {
      expect(afterDestroy.data.reflexTriggered).toBe(false);
      expect(afterDestroy.data.latencyMs).toBeNull();
    }
  });

  it('extracts Liver from Sheep, crushes vs boils it, and verifies Catalase H2O2 O2 rate & flame test', () => {
    const world = new BiologyWorld();
    const sheep = world.dissection.spawnWholeSpecimen('SHEEP');
    world.dissection.applyScalpel(sheep.id, 'abdominal', 1.0);
    const extracted = world.extractOrganToWorkbench(sheep.id, 'LIVER');
    expect(extracted.ok).toBe(true);
    if (!extracted.ok) return;

    const rawLiver = extracted.data;
    const crushedLiver = world.dissection.spawnIndependentOrgan('LIVER', 'SHEEP');
    const boiledLiver = world.dissection.spawnIndependentOrgan('LIVER', 'SHEEP');

    world.processOrganTissue(crushedLiver.id, 'CRUSH');
    world.processOrganTissue(boiledLiver.id, 'BOIL', 95);

    const rawTube = world.wetLab.createCatalaseTube('t_raw', rawLiver, 6);
    const crushedTube = world.wetLab.createCatalaseTube('t_crushed', crushedLiver, 6);
    const boiledTube = world.wetLab.createCatalaseTube('t_boiled', boiledLiver, 6);

    expect(rawTube.ok && crushedTube.ok && boiledTube.ok).toBe(true);
    if (rawTube.ok && crushedTube.ok && boiledTube.ok) {
      expect(crushedTube.data.o2RateMlPerSec).toBeGreaterThan(
        rawTube.data.o2RateMlPerSec * 2
      );
      expect(boiledTube.data.o2RateMlPerSec).toBe(0);
    }

    const flameCrushed = world.wetLab.performFlameTest('t_crushed');
    const flameBoiled = world.wetLab.performFlameTest('t_boiled');
    if (flameCrushed.ok && flameBoiled.ok) {
      expect(flameCrushed.data.reignitesFlame).toBe(true);
      expect(flameBoiled.data.reignitesFlame).toBe(false);
    }
  });

  it('caps surface tension particles at MAX_PARTICLES and disperses cinnamon radially on detergent drop', () => {
    const wetLab = new PhysiologyAndWetLabEngine();
    const beaker = wetLab.createSurfaceTensionBeaker('b1', 'CINNAMON', 500, 90);
    expect(beaker.particles.length).toBe(MAX_PARTICLES);
    expect(beaker.surfaceTensionMnPerM).toBeCloseTo(72.8, 1);

    const avgRadiusBefore =
      beaker.particles.reduce((sum, p) => sum + Math.hypot(p.x, p.y), 0) /
      beaker.particles.length;

    wetLab.addDetergentDrop('b1', 0, 0, 2);
    expect(beaker.surfaceTensionMnPerM).toBeLessThan(45);

    for (let i = 0; i < 15; i++) {
      wetLab.step(0.05);
    }
    const avgRadiusAfter =
      beaker.particles.reduce((sum, p) => sum + Math.hypot(p.x, p.y), 0) /
      beaker.particles.length;
    expect(avgRadiusAfter).toBeGreaterThan(avgRadiusBefore + 12);
  });

  it('evaluates Lugol, Biuret, Sudan III, heated Benedict, and Pepsin+HCl protein digestion', () => {
    const wetLab = new PhysiologyAndWetLabEngine();

    expect(
      wetLab.runFoodIndicatorTest({ foodSample: 'STARCH', reagent: 'LUGOL', isHeated: false })
        .positive
    ).toBe(true);
    expect(
      wetLab.runFoodIndicatorTest({ foodSample: 'PROTEIN', reagent: 'BIURET', isHeated: false })
        .positive
    ).toBe(true);
    expect(
      wetLab.runFoodIndicatorTest({ foodSample: 'LIPID', reagent: 'SUDAN_III', isHeated: false })
        .positive
    ).toBe(true);
    expect(
      wetLab.runFoodIndicatorTest({ foodSample: 'GLUCOSE', reagent: 'BENEDICT', isHeated: false })
        .positive
    ).toBe(false);
    expect(
      wetLab.runFoodIndicatorTest({ foodSample: 'GLUCOSE', reagent: 'BENEDICT', isHeated: true })
        .positive
    ).toBe(true);

    const noHcl = wetLab.simulateProteinDigestion({
      hasPepsin: true,
      hasHcl: false,
      temperatureC: 37,
      elapsedMin: 45,
    });
    const optimal = wetLab.simulateProteinDigestion({
      hasPepsin: true,
      hasHcl: true,
      temperatureC: 37,
      elapsedMin: 45,
    });
    const boiled = wetLab.simulateProteinDigestion({
      hasPepsin: true,
      hasHcl: true,
      temperatureC: 80,
      elapsedMin: 45,
    });
    expect(optimal.digestionPct).toBeGreaterThan(90);
    expect(noHcl.digestionPct).toBeLessThan(15);
    expect(boiled.enzymeDenatured).toBe(true);
    expect(boiled.digestionPct).toBe(0);
  });
});

describe('3. MicroscopeAndCellEngine (Mikroskop, Stoma, Osmoz, Mitoz/Mayoz)', () => {
  it('computes optical blur when out of focus and clears blur on autoFocus', () => {
    const micro = new MicroscopeAndCellEngine();
    micro.setObjective(40);
    expect(micro.getOpticalState().totalMagnification).toBe(400);

    micro.setCoarseFocus(10);
    expect(micro.getOpticalState().isInFocus).toBe(false);
    expect(micro.getOpticalState().blurRadiusPx).toBeGreaterThan(3);

    micro.autoFocus();
    expect(micro.getOpticalState().isInFocus).toBe(true);
    expect(micro.getOpticalState().blurRadiusPx).toBe(0);
  });

  it('opens stomata in hypotonic distilled water, closes in hypertonic salt water, and hemolyzes drained blood in hypotonic water', () => {
    const world = new BiologyWorld();
    const stomaSlide = world.microscope.prepareSlide('s_stoma', 'LEAF_STOMA');
    const initialAperture = stomaSlide.stomaAperturePct;

    world.microscope.applyDropToSlide('s_stoma', 'DISTILLED_WATER_HYPOTONIC');
    expect(stomaSlide.cellState).toBe('TURGID');
    expect(stomaSlide.stomaAperturePct).toBeGreaterThan(initialAperture);

    world.microscope.applyDropToSlide('s_stoma', 'SALT_WATER_HYPERTONIC');
    expect(stomaSlide.cellState).toBe('PLASMOLYZED');
    expect(stomaSlide.stomaAperturePct).toBeLessThan(15);

    // Koyundan çekilen kan lamda hipotonik suyla hemoliz olur
    const sheep = world.dissection.spawnWholeSpecimen('SHEEP');
    world.dissection.applyScalpel(sheep.id, 'thoracic', 1.0);
    const bloodRes = world.drainBloodToContainer(sheep.id, 'SLIDE', 2);
    expect(bloodRes.ok).toBe(true);
    if (!bloodRes.ok) return;

    const bloodSlideRes = world.placeBloodOnMicroscopeSlide(
      bloodRes.data.id,
      's_blood'
    );
    expect(bloodSlideRes.ok).toBe(true);
    world.microscope.applyDropToSlide('s_blood', 'DISTILLED_WATER_HYPOTONIC');
    expect(world.microscope.getSlide('s_blood')?.cellState).toBe('HEMOLYZED');
  });

  it('tracks mitosis anaphase chromatid doubling and meiosis crossing-over stages', () => {
    const micro = new MicroscopeAndCellEngine();
    micro.prepareSlide('mit', 'ONION_ROOT_MITOSIS');
    const ana = micro.setDivisionProgress('mit', 0.7);
    if (ana.ok) {
      expect(ana.data.chromosomeCount).toBe(32);
    }

    micro.prepareSlide('mei', 'MEIOSIS_SLIDE');
    const prof1 = micro.setDivisionProgress('mei', 0.25);
    const tel2 = micro.setDivisionProgress('mei', 0.95);
    if (prof1.ok && tel2.ok) {
      expect(prof1.data.crossingOverOccurred).toBe(true);
      expect(tel2.data.chromosomeCount).toBe(8);
    }
  });
});

describe('4. BioenergeticsEngine (Fotosentez, Fermantasyon & Enzim Kinetiği)', () => {
  it('reproduces Engelmann spectrum (Blue/Red >> Green) and produces O2 bubbles', () => {
    const bio = new BioenergeticsEngine();
    bio.setPhotosynthesisParams({
      lightColor: 'BLUE',
      lightIntensityPct: 90,
      co2SodaDrops: 5,
      temperatureC: 27,
    });
    const blue = bio.getPhotosynthesisSnapshot().bubblesPerMinute;

    bio.setPhotosynthesisParams({ lightColor: 'GREEN' });
    const green = bio.getPhotosynthesisSnapshot().bubblesPerMinute;

    bio.setPhotosynthesisParams({ lightColor: 'RED' });
    const red = bio.getPhotosynthesisSnapshot().bubblesPerMinute;

    expect(blue).toBeGreaterThan(green * 4);
    expect(red).toBeGreaterThan(green * 4);

    bio.step(0.05);
    bio.step(0.05);
    expect(bio.getPhotosynthesisSnapshot().bubbles.length).toBeLessThanOrEqual(
      MAX_PARTICLES
    );
  });

  it('inflates yeast fermentation balloon with CO2 and halts at denaturing temperature', () => {
    const bio = new BioenergeticsEngine();
    bio.setFermentationParams({
      sugarGrams: 15,
      yeastGrams: 8,
      temperatureC: 36,
      oxygenAvailable: false,
    });
    const r0 = bio.getFermentationSnapshot().balloonRadiusCm;
    for (let i = 0; i < 40; i++) {
      bio.step(0.05);
    }
    const snap = bio.getFermentationSnapshot();
    expect(snap.totalCo2Ml).toBeGreaterThan(0.5);
    expect(snap.balloonRadiusCm).toBeGreaterThan(r0);

    bio.setFermentationParams({ temperatureC: 72 });
    expect(bio.getFermentationSnapshot().enzymeDenatured).toBe(true);
    expect(bio.getFermentationSnapshot().co2RateMlPerMin).toBe(0);
  });

  it('models competitive vs non-competitive enzyme inhibition accurately', () => {
    const bio = new BioenergeticsEngine();
    const base = bio.evaluateEnzymeKinetics({
      temperatureC: 37,
      pH: 7,
      substrateConcMm: 20,
      inhibitorKind: 'NONE',
      inhibitorConcMm: 0,
    });
    const comp = bio.evaluateEnzymeKinetics({
      temperatureC: 37,
      pH: 7,
      substrateConcMm: 20,
      inhibitorKind: 'COMPETITIVE',
      inhibitorConcMm: 10,
    });
    const nonComp = bio.evaluateEnzymeKinetics({
      temperatureC: 37,
      pH: 7,
      substrateConcMm: 20,
      inhibitorKind: 'NON_COMPETITIVE',
      inhibitorConcMm: 10,
    });

    expect(comp.vMaxEffective).toBeCloseTo(base.vMaxEffective, 2);
    expect(comp.kmApparent).toBeGreaterThan(base.kmApparent);
    expect(nonComp.vMaxEffective).toBeLessThan(base.vMaxEffective);
    expect(bio.sampleEnzymeCurve('TEMPERATURE', {
      temperatureC: 37,
      pH: 7,
      substrateConcMm: 20,
      inhibitorKind: 'NONE',
      inhibitorConcMm: 0,
    }).length).toBe(17);
  });
});

describe('5. GeneticsAndEcologyEngine (Kan Grubu, Mendel, DNA/Mutasyon, Ötrofikasyon)', () => {
  it('determines blood group from drained specimen blood via Anti-A, Anti-B, Anti-D agglutination', () => {
    const world = new BiologyWorld();
    const sheep = world.dissection.spawnWholeSpecimen('SHEEP', {
      bloodGroup: { abo: 'AB', rh: '+' },
    });
    world.dissection.applyScalpel(sheep.id, 'thoracic', 1.0);
    const blood = world.drainBloodToContainer(sheep.id, 'TUBE', 5);
    expect(blood.ok).toBe(true);
    if (!blood.ok) return;

    const assayRes = world.createBloodTypingFromSample(blood.data.id, 'assay_ab_pos');
    expect(assayRes.ok).toBe(true);

    world.genetics.applyAntiserum('assay_ab_pos', 'slotA', 'ANTI_A');
    world.genetics.applyAntiserum('assay_ab_pos', 'slotB', 'ANTI_B');
    world.genetics.applyAntiserum('assay_ab_pos', 'slotD', 'ANTI_D');

    const assay = world.genetics.getBloodTypingAssay('assay_ab_pos')!;
    expect(assay.slots.slotA.agglutinated).toBe(true);
    expect(assay.slots.slotB.agglutinated).toBe(true);
    expect(assay.slots.slotD.agglutinated).toBe(true);
    expect(assay.detectedBloodGroup).toEqual({ abo: 'AB', rh: '+' });

    // O- kontrol testi
    world.genetics.createBloodTypingAssay('assay_o_neg', { abo: 'O', rh: '-' });
    world.genetics.applyAntiserum('assay_o_neg', 'slotA', 'ANTI_A');
    world.genetics.applyAntiserum('assay_o_neg', 'slotB', 'ANTI_B');
    world.genetics.applyAntiserum('assay_o_neg', 'slotD', 'ANTI_D');
    const oNeg = world.genetics.getBloodTypingAssay('assay_o_neg')!;
    expect(oNeg.slots.slotA.agglutinated).toBe(false);
    expect(oNeg.slots.slotB.agglutinated).toBe(false);
    expect(oNeg.slots.slotD.agglutinated).toBe(false);
    expect(oNeg.detectedBloodGroup).toEqual({ abo: 'O', rh: '-' });
  });

  it('computes Mendelian monohybrid 3:1 and dihybrid 9:3:3:1 pea cross ratios', () => {
    const gen = new GeneticsAndEcologyEngine();
    const mono = gen.crossPeas('Yy', 'Yy');
    expect(mono.phenotypeRatios['Sarı Tohum']).toBeCloseTo(0.75, 4);
    expect(mono.phenotypeRatios['Yeşil Tohum']).toBeCloseTo(0.25, 4);

    const di = gen.crossPeas('YyRr', 'YyRr');
    expect(di.totalCombinations).toBe(16);
    expect(di.phenotypeCounts['Sarı-Düzgün']).toBe(9);
    expect(di.phenotypeCounts['Sarı-Buruşuk']).toBe(3);
    expect(di.phenotypeCounts['Yeşil-Düzgün']).toBe(3);
    expect(di.phenotypeCounts['Yeşil-Buruşuk']).toBe(1);
  });

  it('replicates DNA, translates mRNA/tRNA, and classifies Silent/Missense/Nonsense point mutations', () => {
    const gen = new GeneticsAndEcologyEngine();
    // 3'-TAC AAA TTC-5' -> mRNA: AUG UUU AAG -> Met - Phe - Lys
    const template = 'TACAAATTC';
    const rep = gen.replicateDna(template, 1);
    expect(rep.complementary5to3).toBe('ATGTTTAAG');

    const tr = gen.transcribeAndTranslate(template);
    expect(tr.mRna).toBe('AUGUUUAAG');
    expect(tr.aminoAcids).toEqual(['Met', 'Phe', 'Lys']);
    expect(tr.tRnaAnticodons).toEqual(['UAC', 'AAA', 'UUC']);

    // Index 5: 'A' -> 'G' => AAA -> AAG => mRNA UUU -> UUC (ikisi de Phe => SILENT)
    const silent = gen.applyPointMutation(template, 5, 'G');
    expect(silent.ok).toBe(true);
    if (silent.ok) expect(silent.data.mutationKind).toBe('SILENT');

    // Index 6: 'T' -> 'A' => TTC -> ATC => mRNA AAG -> UAG (STOP => NONSENSE)
    const nonsense = gen.applyPointMutation(template, 6, 'A');
    expect(nonsense.ok).toBe(true);
    if (nonsense.ok) {
      expect(nonsense.data.mutationKind).toBe('NONSENSE');
      expect(nonsense.data.mutated.aminoAcids).toEqual(['Met', 'Phe']);
    }
  });

  it('simulates lake eutrophication (algae bloom & dissolved O2 drop) and hardware dt clamping', () => {
    expect(clampDt(0.5)).toBe(MAX_DT_SECONDS);
    expect(clampDt(-1)).toBe(0);

    const world = new BiologyWorld();
    const lake = world.genetics.createLakeEcosystem('lake_1');
    const o2Before = lake.dissolvedOxygenMgL;

    world.genetics.addFertilizerRunoff('lake_1', 4.0);
    for (let i = 0; i < 60; i++) {
      world.step(0.05);
    }

    const after = world.genetics.getLakeEcosystem('lake_1')!;
    expect(after.eutrophicationActive).toBe(true);
    expect(after.algaeBiomass).toBeGreaterThan(100);
    expect(after.dissolvedOxygenMgL).toBeLessThan(o2Before - 2);

    world.dispose();
    expect(world.listEntities().length).toBe(0);
  });

  it('supports UI workbench position updates, listing getters, and entity removal helpers', () => {
    const world = new BiologyWorld();
    const sheep = world.dissection.spawnWholeSpecimen('SHEEP', { position: { x: 100, y: 120 } });
    expect(world.dissection.setEntityPosition(sheep.id, { x: 250, y: 310 })).toBe(true);
    expect(world.dissection.getSpecimen(sheep.id)?.position).toEqual({ x: 250, y: 310 });

    const liver = world.dissection.spawnIndependentOrgan('LIVER', 'SHEEP');
    world.wetLab.createCatalaseTube('cat_u1', liver, 6);
    world.wetLab.createSurfaceTensionBeaker('surf_u1', 'CINNAMON', 60);
    world.microscope.prepareSlide('slide_u1', 'LEAF_STOMA');
    world.genetics.createBloodTypingAssay('assay_u1', { abo: 'A', rh: '+' });
    world.genetics.createFoodWeb('fw_u1');
    world.genetics.createLakeEcosystem('lake_u1');

    expect(world.wetLab.getAllCatalaseTubes().length).toBe(1);
    expect(world.wetLab.getAllSurfaceTensionBeakers().length).toBe(1);
    expect(world.microscope.getAllSlides().length).toBe(1);
    expect(world.genetics.getAllBloodTypingAssays().length).toBe(1);
    expect(world.genetics.getAllFoodWebs().length).toBe(1);
    expect(world.genetics.getAllLakeEcosystems().length).toBe(1);

    expect(world.wetLab.removeItem('cat_u1')).toBe(true);
    expect(world.wetLab.getAllCatalaseTubes().length).toBe(0);
    expect(world.dissection.removeEntity(sheep.id)).toBe(true);
    expect(world.dissection.getSpecimen(sheep.id)).toBeUndefined();
  });
});
