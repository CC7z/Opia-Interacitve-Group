/**
 * @file BiologyWorld.ts
 * @description 5 saf TypeScript biyoloji motorunu tek bir birleştirilebilir (compositional)
 * tezgâh ortamında birleştiren ve çapraz-motor varlık akışlarını yöneten çekirdek sınıf.
 */

import {
  ActionResult,
  BiologicalEntity,
  BloodSampleEntity,
  clampDt,
  OrganEntity,
  OrganType,
  SampleContainerType,
  Vec2,
} from './BiologicalEntity.js';
import { OrganExtractionAndDissectionEngine } from '../engines/OrganExtractionAndDissectionEngine.js';
import {
  PhysiologyAndWetLabEngine,
  SpinalFrogRig,
} from '../engines/PhysiologyAndWetLabEngine.js';
import {
  MicroscopeAndCellEngine,
  MicroscopeSlideState,
} from '../engines/MicroscopeAndCellEngine.js';
import { BioenergeticsEngine } from '../engines/BioenergeticsEngine.js';
import {
  BloodTypingAssay,
  GeneticsAndEcologyEngine,
} from '../engines/GeneticsAndEcologyEngine.js';

export interface BiologyWorldSummary {
  specimenCount: number;
  organCount: number;
  bloodSampleCount: number;
  elapsedTimeSec: number;
}

export class BiologyWorld {
  public readonly dissection = new OrganExtractionAndDissectionEngine();
  public readonly wetLab = new PhysiologyAndWetLabEngine();
  public readonly microscope = new MicroscopeAndCellEngine();
  public readonly bioenergetics = new BioenergeticsEngine();
  public readonly genetics = new GeneticsAndEcologyEngine();

  private elapsedTimeSec = 0;

  /**
   * Çapraz-Motor Köprüsü 1: Bütün canlıdan pens ile organ çıkarıp
   * tezgâha bağımsız varlık olarak bırakır.
   */
  public extractOrganToWorkbench(
    specimenId: string,
    organType: OrganType,
    pos?: Vec2
  ): ActionResult<OrganEntity> {
    return this.dissection.extractOrganWithForceps(specimenId, organType, pos);
  }

  /**
   * Çapraz-Motor Köprüsü 2: Açık damar veya organdan şırınga/beher içine
   * temiz hacimsel kan sıvısı çeker.
   */
  public drainBloodToContainer(
    sourceEntityId: string,
    containerType: SampleContainerType,
    ml: number,
    pos?: Vec2
  ): ActionResult<BloodSampleEntity> {
    return this.dissection.drainBlood(sourceEntityId, containerType, ml, pos);
  }

  /**
   * Çapraz-Motor Köprüsü 3: Engine 1'de başı ayrılmış (cervical kesisi açık)
   * kurbağayı Engine 2'deki Omurilik Kurbağası refleks askısına bağlar.
   */
  public mountSpecimenForReflex(
    specimenId: string,
    rigId?: string
  ): ActionResult<SpinalFrogRig> {
    const frog = this.dissection.getSpecimen(specimenId);
    if (!frog) {
      return { ok: false, reason: `Canlı bulunamadı: ${specimenId}` };
    }
    return this.wetLab.mountFrogOnStand(frog, rigId);
  }

  /**
   * Çapraz-Motor Köprüsü 4: Engine 1'den çıkarılan veya bağımsız karaciğer
   * organını Engine 2'de havanda ezer veya ısıtıcı üzerinde haşlar.
   */
  public processOrganTissue(
    organId: string,
    action: 'CRUSH' | 'BOIL',
    waterTempC: number = 95
  ): ActionResult<OrganEntity> {
    const organ = this.dissection.getOrgan(organId);
    if (!organ) {
      return { ok: false, reason: `Organ bulunamadı: ${organId}` };
    }
    if (action === 'CRUSH') {
      return this.wetLab.crushLiverInMortar(organ);
    }
    return this.wetLab.boilLiverInBeaker(organ, waterTempC);
  }

  /**
   * Çapraz-Motor Köprüsü 5: Engine 1'den çekilen kan örneğini Engine 3'te
   * mikroskop lamına aktarır ve mikroskop tablasına yerleştirir.
   */
  public placeBloodOnMicroscopeSlide(
    bloodSampleId: string,
    slideId: string
  ): ActionResult<MicroscopeSlideState> {
    const sample = this.dissection.getBloodSample(bloodSampleId);
    if (!sample) {
      return { ok: false, reason: `Kan örneği bulunamadı: ${bloodSampleId}` };
    }
    const slide = this.microscope.prepareSlide(slideId, 'BLOOD', sample);
    this.microscope.mountSlide(slideId);
    return { ok: true, data: slide };
  }

  /**
   * Çapraz-Motor Köprüsü 6: Engine 1'den çekilen kan örneğini Engine 5'te
   * 3 damlalık Anti-A / Anti-B / Anti-D kan grubu tayin lamına aktarır.
   */
  public createBloodTypingFromSample(
    bloodSampleId: string,
    assayId: string
  ): ActionResult<BloodTypingAssay> {
    const sample = this.dissection.getBloodSample(bloodSampleId);
    if (!sample) {
      return { ok: false, reason: `Kan örneği bulunamadı: ${bloodSampleId}` };
    }
    const assay = this.genetics.createBloodTypingAssay(assayId, sample);
    return { ok: true, data: assay };
  }

  /** Tezgâhtaki tüm temel biyolojik varlıkları listeler. */
  public listEntities(): BiologicalEntity[] {
    return [
      ...this.dissection.getAllSpecimens(),
      ...this.dissection.getAllOrgans(),
      ...this.dissection.getAllBloodSamples(),
    ];
  }

  public getSummary(): BiologyWorldSummary {
    return {
      specimenCount: this.dissection.getAllSpecimens().length,
      organCount: this.dissection.getAllOrgans().length,
      bloodSampleCount: this.dissection.getAllBloodSamples().length,
      elapsedTimeSec: Math.round(this.elapsedTimeSec * 100) / 100,
    };
  }

  /** Tüm 5 motoru i3-3400 güvenli dt <= 0.05s sınırı ile ilerletir. */
  public step(dt: number): void {
    const safeDt = clampDt(dt);
    if (safeDt <= 0) return;

    this.elapsedTimeSec += safeDt;
    this.dissection.step(safeDt);
    this.wetLab.step(safeDt);
    this.microscope.step(safeDt);
    this.bioenergetics.step(safeDt);
    this.genetics.step(safeDt);
  }

  public reset(): void {
    this.elapsedTimeSec = 0;
    this.dissection.reset();
    this.wetLab.reset();
    this.microscope.reset();
    this.bioenergetics.reset();
    this.genetics.reset();
  }

  public dispose(): void {
    this.elapsedTimeSec = 0;
    this.dissection.dispose();
    this.wetLab.dispose();
    this.microscope.dispose();
    this.bioenergetics.dispose();
    this.genetics.dispose();
  }
}
