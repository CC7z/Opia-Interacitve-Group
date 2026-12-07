/**
 * @file GeneticsAndEcologyEngine.ts
 * @description Motor 5: Kan Grubu Tayin Testi (Anti-A / Anti-B / Anti-D Aglütinasyon),
 * Mendel Bezelye Çaprazlama Laboratuvarı, DNA Eşlenmesi / mRNA-tRNA Protein Sentezi /
 * Nokta Mutasyonu ve Ekosistem Besin Ağı / Göl Ötrofikasyon Simülasyonu.
 */

import {
  AboType,
  ActionResult,
  BloodGroupProfile,
  BloodSampleEntity,
  clamp,
  clampDt,
  RhFactor,
} from '../core/BiologicalEntity.js';

export type AntiserumType = 'ANTI_A' | 'ANTI_B' | 'ANTI_D';
export type BloodDropSlotId = 'slotA' | 'slotB' | 'slotD';

export interface BloodDropSlotState {
  appliedSerum: AntiserumType | null;
  agglutinated: boolean;
  clumpScore01: number;
}

export interface BloodTypingAssay {
  id: string;
  trueBloodGroup: BloodGroupProfile;
  sourceSampleId?: string;
  slots: Record<BloodDropSlotId, BloodDropSlotState>;
  detectedBloodGroup: BloodGroupProfile | null;
}

export interface MendelCrossResult {
  parent1: string;
  parent2: string;
  genotypeCounts: Record<string, number>;
  genotypeRatios: Record<string, number>;
  phenotypeCounts: Record<string, number>;
  phenotypeRatios: Record<string, number>;
  totalCombinations: number;
}

export interface DnaReplicationResult {
  template3to5: string;
  complementary5to3: string;
  unzipProgress01: number;
  replicatedBaseCount: number;
}

export interface TranslationResult {
  templateDna: string;
  mRna: string;
  codons: string[];
  tRnaAnticodons: string[];
  aminoAcids: string[];
  stoppedEarly: boolean;
}

export type PointMutationKind = 'SILENT' | 'MISSENSE' | 'NONSENSE';

export interface PointMutationResult {
  original: TranslationResult;
  mutated: TranslationResult;
  mutatedTemplateDna: string;
  mutationKind: PointMutationKind;
  changedIndex: number;
}

export interface FoodWebState {
  id: string;
  grass: number;
  deer: number;
  wolves: number;
  elapsedDays: number;
}

export interface LakeEcosystemState {
  id: string;
  nutrientLoad: number;
  algaeBiomass: number;
  turbidity01: number;
  dissolvedOxygenMgL: number;
  fishPopulation: number;
  eutrophicationActive: boolean;
}

const CODON_TABLE: Record<string, string> = {
  AUG: 'Met',
  UUU: 'Phe', UUC: 'Phe',
  UUA: 'Leu', UUG: 'Leu', CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
  AUU: 'Ile', AUC: 'Ile', AUA: 'Ile',
  GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
  UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser', AGU: 'Ser', AGC: 'Ser',
  CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  UAU: 'Tyr', UAC: 'Tyr',
  CAU: 'His', CAC: 'His',
  CAA: 'Gln', CAG: 'Gln',
  AAU: 'Asn', AAC: 'Asn',
  AAA: 'Lys', AAG: 'Lys',
  GAU: 'Asp', GAC: 'Asp',
  GAA: 'Glu', GAG: 'Glu',
  UGU: 'Cys', UGC: 'Cys',
  UGG: 'Trp',
  CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg', AGA: 'Arg', AGG: 'Arg',
  GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
  UAA: 'STOP', UAG: 'STOP', UGA: 'STOP',
};

function hasAntigen(group: BloodGroupProfile, serum: AntiserumType): boolean {
  switch (serum) {
    case 'ANTI_A':
      return group.abo === 'A' || group.abo === 'AB';
    case 'ANTI_B':
      return group.abo === 'B' || group.abo === 'AB';
    case 'ANTI_D':
      return group.rh === '+';
  }
}

function normalizeGenotypePair(a: string, b: string): string {
  // Büyük harf her zaman önce (örn. yY -> Yy)
  if (a.toUpperCase() === a && b.toLowerCase() === b) return a + b;
  if (b.toUpperCase() === b && a.toLowerCase() === a) return b + a;
  return a + b;
}

function splitGametes(genotype: string): string[] {
  if (genotype.length === 2) {
    return [genotype[0], genotype[1]];
  }
  if (genotype.length === 4) {
    const g1 = [genotype[0], genotype[1]];
    const g2 = [genotype[2], genotype[3]];
    const gametes: string[] = [];
    for (const a of g1) {
      for (const b of g2) {
        gametes.push(a + b);
      }
    }
    return gametes;
  }
  return [genotype];
}

function classifyPeaPhenotype(genotype: string): string {
  if (genotype.length === 2) {
    const hasYellow = genotype.includes('Y');
    return hasYellow ? 'Sarı Tohum' : 'Yeşil Tohum';
  }
  if (genotype.length === 4) {
    const seedColor = genotype.slice(0, 2).includes('Y') ? 'Sarı' : 'Yeşil';
    const seedShape = genotype.slice(2, 4).includes('R') ? 'Düzgün' : 'Buruşuk';
    return `${seedColor}-${seedShape}`;
  }
  return genotype;
}

function complementDnaBase(base: string): string {
  switch (base.toUpperCase()) {
    case 'A':
      return 'T';
    case 'T':
      return 'A';
    case 'C':
      return 'G';
    case 'G':
      return 'C';
    default:
      return 'N';
  }
}

function transcribeDnaBaseToRna(base: string): string {
  switch (base.toUpperCase()) {
    case 'A':
      return 'U';
    case 'T':
      return 'A';
    case 'C':
      return 'G';
    case 'G':
      return 'C';
    default:
      return 'N';
  }
}

function anticodonForRnaCodon(codon: string): string {
  return codon
    .split('')
    .map((b) => {
      switch (b) {
        case 'A':
          return 'U';
        case 'U':
          return 'A';
        case 'C':
          return 'G';
        case 'G':
          return 'C';
        default:
          return 'N';
      }
    })
    .join('');
}

export class GeneticsAndEcologyEngine {
  private assays = new Map<string, BloodTypingAssay>();
  private foodWebs = new Map<string, FoodWebState>();
  private lakes = new Map<string, LakeEcosystemState>();

  /** 3 kan damlalı kan grubu tayin lamı oluşturur. */
  public createBloodTypingAssay(
    id: string,
    source: BloodGroupProfile | BloodSampleEntity
  ): BloodTypingAssay {
    const isSample = 'kind' in source;
    const bloodGroup = isSample ? source.bloodGroup : source;

    const assay: BloodTypingAssay = {
      id,
      trueBloodGroup: { ...bloodGroup },
      sourceSampleId: isSample ? source.id : undefined,
      slots: {
        slotA: { appliedSerum: null, agglutinated: false, clumpScore01: 0 },
        slotB: { appliedSerum: null, agglutinated: false, clumpScore01: 0 },
        slotD: { appliedSerum: null, agglutinated: false, clumpScore01: 0 },
      },
      detectedBloodGroup: null,
    };
    this.assays.set(id, assay);
    return assay;
  }

  public getBloodTypingAssay(id: string): BloodTypingAssay | undefined {
    return this.assays.get(id);
  }

  /** Lama Anti-A, Anti-B veya Anti-D serumu damlatır; gerçek antijen-antikor çökelmesi üretir. */
  public applyAntiserum(
    assayId: string,
    slot: BloodDropSlotId,
    serum: AntiserumType
  ): ActionResult<BloodTypingAssay> {
    const assay = this.assays.get(assayId);
    if (!assay) return { ok: false, reason: `Kan tayin lamı bulunamadı: ${assayId}` };

    const agglutinated = hasAntigen(assay.trueBloodGroup, serum);
    assay.slots[slot] = {
      appliedSerum: serum,
      agglutinated,
      clumpScore01: agglutinated ? 0.92 : 0.04,
    };

    // Üç serum da lamda mevcutsa kan grubunu belirle
    const allSlots = Object.values(assay.slots);
    const serumMap = new Map<AntiserumType, boolean>();
    for (const s of allSlots) {
      if (s.appliedSerum) {
        serumMap.set(s.appliedSerum, s.agglutinated);
      }
    }

    if (
      serumMap.has('ANTI_A') &&
      serumMap.has('ANTI_B') &&
      serumMap.has('ANTI_D')
    ) {
      const hasA = serumMap.get('ANTI_A') === true;
      const hasB = serumMap.get('ANTI_B') === true;
      const hasD = serumMap.get('ANTI_D') === true;
      const abo: AboType =
        hasA && hasB ? 'AB' : hasA ? 'A' : hasB ? 'B' : 'O';
      const rh: RhFactor = hasD ? '+' : '-';
      assay.detectedBloodGroup = { abo, rh };
    }

    return { ok: true, data: assay };
  }

  /** Bezelye tohumu monohibrit (Yy x Yy) veya dihibrit (YyRr x YyRr) Mendel çaprazlaması. */
  public crossPeas(parent1: string, parent2: string): MendelCrossResult {
    const g1 = splitGametes(parent1);
    const g2 = splitGametes(parent2);
    const genotypeCounts: Record<string, number> = {};
    const phenotypeCounts: Record<string, number> = {};
    const total = g1.length * g2.length;

    for (const a of g1) {
      for (const b of g2) {
        let childGenotype = '';
        if (a.length === 1 && b.length === 1) {
          childGenotype = normalizeGenotypePair(a, b);
        } else if (a.length === 2 && b.length === 2) {
          childGenotype =
            normalizeGenotypePair(a[0], b[0]) +
            normalizeGenotypePair(a[1], b[1]);
        } else {
          childGenotype = a + b;
        }
        genotypeCounts[childGenotype] = (genotypeCounts[childGenotype] ?? 0) + 1;
        const pheno = classifyPeaPhenotype(childGenotype);
        phenotypeCounts[pheno] = (phenotypeCounts[pheno] ?? 0) + 1;
      }
    }

    const genotypeRatios: Record<string, number> = {};
    for (const [k, v] of Object.entries(genotypeCounts)) {
      genotypeRatios[k] = Math.round((v / total) * 10000) / 10000;
    }

    const phenotypeRatios: Record<string, number> = {};
    for (const [k, v] of Object.entries(phenotypeCounts)) {
      phenotypeRatios[k] = Math.round((v / total) * 10000) / 10000;
    }

    return {
      parent1,
      parent2,
      genotypeCounts,
      genotypeRatios,
      phenotypeCounts,
      phenotypeRatios,
      totalCombinations: total,
    };
  }

  /** DNA fermuarı açılımına göre tamamlayıcı zincir eşlenmesi. */
  public replicateDna(
    template3to5: string,
    unzipProgress01: number = 1
  ): DnaReplicationResult {
    const clean = template3to5.toUpperCase().replace(/[^ATCG]/g, '');
    const progress = clamp(unzipProgress01, 0, 1);
    const replicatedCount = Math.round(clean.length * progress);
    const activePart = clean.slice(0, replicatedCount);
    const complementary5to3 = activePart
      .split('')
      .map(complementDnaBase)
      .join('');

    return {
      template3to5: clean,
      complementary5to3,
      unzipProgress01: progress,
      replicatedBaseCount: replicatedCount,
    };
  }

  /** DNA kalıp zincirinden mRNA sentezi ve ribozomda tRNA/aminoasit çevirisi. */
  public transcribeAndTranslate(template3to5: string): TranslationResult {
    const clean = template3to5.toUpperCase().replace(/[^ATCG]/g, '');
    const mRna = clean.split('').map(transcribeDnaBaseToRna).join('');
    const codons: string[] = [];
    const tRnaAnticodons: string[] = [];
    const aminoAcids: string[] = [];
    let stoppedEarly = false;

    for (let i = 0; i + 2 < mRna.length; i += 3) {
      const codon = mRna.slice(i, i + 3);
      codons.push(codon);
      const aa = CODON_TABLE[codon] ?? 'Xaa';
      if (aa === 'STOP') {
        stoppedEarly = true;
        break;
      }
      tRnaAnticodons.push(anticodonForRnaCodon(codon));
      aminoAcids.push(aa);
    }

    return {
      templateDna: clean,
      mRna,
      codons,
      tRnaAnticodons,
      aminoAcids,
      stoppedEarly,
    };
  }

  /** Nokta mutasyonu uygular ve sessiz / yanlış anlamlı / anlamsız sınıflandırmasını yapar. */
  public applyPointMutation(
    template3to5: string,
    index: number,
    newBase: 'A' | 'T' | 'C' | 'G'
  ): ActionResult<PointMutationResult> {
    const clean = template3to5.toUpperCase().replace(/[^ATCG]/g, '');
    if (index < 0 || index >= clean.length) {
      return { ok: false, reason: `Mutasyon indeksi geçersiz: ${index}` };
    }

    const original = this.transcribeAndTranslate(clean);
    const mutatedTemplateDna =
      clean.slice(0, index) + newBase + clean.slice(index + 1);
    const mutated = this.transcribeAndTranslate(mutatedTemplateDna);

    let mutationKind: PointMutationKind = 'SILENT';
    if (mutated.stoppedEarly && (!original.stoppedEarly || mutated.aminoAcids.length < original.aminoAcids.length)) {
      mutationKind = 'NONSENSE';
    } else if (
      mutated.aminoAcids.join('-') !== original.aminoAcids.join('-')
    ) {
      mutationKind = 'MISSENSE';
    }

    return {
      ok: true,
      data: {
        original,
        mutated,
        mutatedTemplateDna,
        mutationKind,
        changedIndex: index,
      },
    };
  }

  /** Ot - Geyik - Kurt ekosistem besin ağı simülasyonu. */
  public createFoodWeb(
    id: string,
    initial: { grass?: number; deer?: number; wolves?: number } = {}
  ): FoodWebState {
    const state: FoodWebState = {
      id,
      grass: clamp(initial.grass ?? 500, 10, 2000),
      deer: clamp(initial.deer ?? 60, 0, 500),
      wolves: clamp(initial.wolves ?? 12, 0, 200),
      elapsedDays: 0,
    };
    this.foodWebs.set(id, state);
    return state;
  }

  public getFoodWeb(id: string): FoodWebState | undefined {
    return this.foodWebs.get(id);
  }

  /** Göl ekosistemi oluşturur (ötrofikasyon deneyi için). */
  public createLakeEcosystem(id: string): LakeEcosystemState {
    const lake: LakeEcosystemState = {
      id,
      nutrientLoad: 0.1,
      algaeBiomass: 12,
      turbidity01: 0.12,
      dissolvedOxygenMgL: 9.4,
      fishPopulation: 40,
      eutrophicationActive: false,
    };
    this.lakes.set(id, lake);
    return lake;
  }

  public getLakeEcosystem(id: string): LakeEcosystemState | undefined {
    return this.lakes.get(id);
  }

  /** Göle tarımsal gübre (azot/fosfor) atığı ekler -> ötrofikasyon tetikler. */
  public addFertilizerRunoff(
    lakeId: string,
    nutrientAmount: number
  ): ActionResult<LakeEcosystemState> {
    const lake = this.lakes.get(lakeId);
    if (!lake) return { ok: false, reason: `Göl ekosistemi bulunamadı: ${lakeId}` };

    lake.nutrientLoad = clamp(lake.nutrientLoad + Math.max(0, nutrientAmount), 0, 10);
    lake.eutrophicationActive = lake.nutrientLoad >= 1.0;
    return { ok: true, data: { ...lake } };
  }

  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    // 1. Besin ağı Lotka-Volterra popülasyon dinamiği
    for (const fw of this.foodWebs.values()) {
      const grassGrowth = 0.35 * fw.grass * (1 - fw.grass / 1200);
      const grassGrazed = 0.012 * fw.grass * fw.deer;
      const deerBirth = 0.008 * fw.grass * fw.deer * 0.15;
      const deerPredation = 0.025 * fw.deer * fw.wolves;
      const wolfBirth = 0.014 * fw.deer * fw.wolves * 0.25;
      const wolfDeath = 0.18 * fw.wolves;

      fw.grass = clamp(fw.grass + (grassGrowth - grassGrazed) * safeDt, 5, 1500);
      fw.deer = clamp(fw.deer + (deerBirth - deerPredation) * safeDt, 0, 400);
      fw.wolves = clamp(fw.wolves + (wolfBirth - wolfDeath) * safeDt, 0, 150);
      fw.elapsedDays += safeDt;
    }

    // 2. Göl ötrofikasyon: Gübre -> Alg Patlaması -> Bulanıklık -> Çürütücüler O2 tüketir
    for (const lake of this.lakes.values()) {
      const targetAlgae = clamp(12 + lake.nutrientLoad * 42, 10, 260);
      lake.algaeBiomass += (targetAlgae - lake.algaeBiomass) * 1.4 * safeDt;
      lake.turbidity01 = clamp(lake.algaeBiomass / 220, 0.08, 0.98);

      // Aşırı alg ölümü + bakteriyel ayrışma çözünmüş O2'yi düşürür
      const targetO2 = clamp(9.6 - Math.max(0, lake.algaeBiomass - 35) * 0.045, 1.2, 10);
      lake.dissolvedOxygenMgL += (targetO2 - lake.dissolvedOxygenMgL) * 1.2 * safeDt;
      lake.dissolvedOxygenMgL = Math.round(lake.dissolvedOxygenMgL * 100) / 100;

      if (lake.dissolvedOxygenMgL < 4.5) {
        lake.fishPopulation = Math.max(
          0,
          lake.fishPopulation - (4.5 - lake.dissolvedOxygenMgL) * 2.5 * safeDt
        );
      }
    }
  }

  public getAllBloodTypingAssays(): BloodTypingAssay[] {
    return Array.from(this.assays.values());
  }

  public getAllFoodWebs(): FoodWebState[] {
    return Array.from(this.foodWebs.values());
  }

  public getAllLakeEcosystems(): LakeEcosystemState[] {
    return Array.from(this.lakes.values());
  }

  public reset(): void {
    this.assays.clear();
    this.foodWebs.clear();
    this.lakes.clear();
  }

  public dispose(): void {
    this.reset();
  }
}
