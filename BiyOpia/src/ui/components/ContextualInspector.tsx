/**
 * @file ContextualInspector.tsx
 * @description Seçili canlı, organ, kan örneği veya istasyon için sade, açık renkli,
 * yarı saydam tek satırlık durum ve hızlı eylem rozeti.
 * - Eski siyah alt kutu tamamen kaldırıldı; yalnızca örnek adı, kalan kan hacmi,
 * bağlamsal (Kan Kartı: Anti-A/B/D, Tüp: Lugol/Biüret/Sudan III/Benedict/H2O2)
 * rozetler ve hızlı sıfırlama/silme ikonu yer alır.
 */

import React from 'react';
import {
 BloodSampleEntity,
 OrganEntity,
 WholeSpecimenEntity,
} from '../../core/BiologicalEntity.js';
import { BiologyWorld } from '../../core/BiologyWorld.js';
import { LightSpectrumColor } from '../../engines/BioenergeticsEngine.js';
import { ObjectivePower, SlideDropKind, SlideSampleKind } from '../../engines/MicroscopeAndCellEngine.js';
import { FoodSampleType, ReagentType } from '../../engines/PhysiologyAndWetLabEngine.js';
import { NumpadTarget, SelectedTarget, WorkbenchStation } from '../workbenchTypes.js';
import { BioFormula } from './BioFormula.js';

interface ContextualInspectorProps {
 readonly target: SelectedTarget;
 readonly world: BiologyWorld;
 readonly stations: readonly WorkbenchStation[];
 readonly onSync: () => void;
 readonly onNotify: (msg: string) => void;
 readonly onOpenNumpad: (np: NumpadTarget) => void;
 readonly onMountFrogToStand: (frogId: string) => void;
 readonly onTransferBloodToSlide: (sampleId: string) => void;
 readonly onTransferBloodToTypingCard: (sampleId: string) => void;
 readonly onAddLiverToCatalase: (liverId: string) => void;
 readonly onUpdateStation: (stationId: string, patch: Partial<WorkbenchStation>) => void;
 readonly onResetEntity: (target: SelectedTarget) => void;
 readonly onDeleteTarget: (target: SelectedTarget) => void;
 readonly onClose: () => void;
}

const LightNumberPill: React.FC<{
 label: React.ReactNode;
 value: number;
 unitText?: string;
 onClick: () => void;
}> = ({ label, value, unitText, onClick }) => (
 <button
 type="button"
 onClick={onClick}
  className="min-h-[44px] rounded-[4px] bg-[var(--bg-subtle)] px-3 text-[15px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-1.5 cursor-pointer tabular-nums shrink-0"
 >
 <span className="text-[var(--text-muted)]">{label}:</span>
 <span className="text-[var(--brand-soft-text)] font-extrabold">{value}</span>
 {unitText && <span className="text-[var(--brand-accent)]">{unitText}</span>}
 </button>
);

export const ContextualInspector: React.FC<ContextualInspectorProps> = ({
 target,
 world,
 stations,
 onSync,
 onNotify,
 onOpenNumpad,
 onMountFrogToStand,
 onTransferBloodToSlide,
 onTransferBloodToTypingCard,
 onAddLiverToCatalase,
 onUpdateStation,
 onResetEntity,
 onDeleteTarget,
 onClose,
}) => {
 const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

 const specimen: WholeSpecimenEntity | undefined =
 target.kind === 'SPECIMEN' ? world.dissection.getSpecimen(target.id) : undefined;
 const organ: OrganEntity | undefined =
 target.kind === 'ORGAN' ? world.dissection.getOrgan(target.id) : undefined;
 const blood: BloodSampleEntity | undefined =
 target.kind === 'BLOOD_SAMPLE' ? world.dissection.getBloodSample(target.id) : undefined;
 const station: WorkbenchStation | undefined =
 target.kind === 'STATION' ? stations.find((s) => s.id === target.id) : undefined;

 if (!specimen && !organ && !blood && !station) return null;

 const title =
 specimen?.labelTr ??
 organ?.labelTr ??
 blood?.labelTr ??
 station?.titleTr ??
 'Seçim';

  return (
    <div
      data-status-pill="true"
      onPointerDown={stopProp}
      className="pointer-events-auto z-30 flex flex-nowrap sm:flex-wrap overflow-x-auto items-center gap-1.5 sm:gap-2 w-fit max-w-[calc(100vw-16px)] rounded-[4px] bg-[var(--bg-surface)] pl-3 pr-2.5 py-2 text-[var(--text-primary)]"
    >
 <div className="flex items-center gap-2 pr-2.5 shrink-0">
 <span className="h-3 w-3 rounded-[2px] bg-[var(--brand-accent)]" />
 <span className="text-[16px] font-extrabold text-[var(--text-primary)]">{title}</span>
 </div>

 {/* BÜTÜN CANLI: Sade durum rozeti (örnek adı + kalan kan hacmi + hızlı aksiyon) */}
 {specimen && (
 <>
 <span className="rounded-[4px] bg-[var(--danger-bg)] px-3 py-1.5 text-[15px] font-extrabold text-[var(--danger-text)] tabular-nums shrink-0">
 Kan: {specimen.bloodVolumeMl} mL
 </span>
 {specimen.species === 'FROG' && specimen.isDecerebrated && (
 <button
 type="button"
 onClick={() => onMountFrogToStand(specimen.id)}
 className="min-h-[44px] rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-3.5 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Askıya As
 </button>
 )}
 {specimen.species === 'FISH' && (
 <>
 <LightNumberPill
 label="Derinlik"
 value={specimen.depthMeters ?? 5}
 unitText="m"
 onClick={() =>
 onOpenNumpad({
 label: 'Balık Derinliği',
 unitText: 'm',
 value: specimen.depthMeters ?? 5,
 min: 0.5,
 max: 40,
 onApply: (v) => {
 world.dissection.setFishDepth(specimen.id, v, specimen.waterTempC ?? 16);
 onSync();
 },
 })
 }
 />
 <LightNumberPill
 label="Su"
 value={specimen.waterTempC ?? 16}
 unitText="°C"
 onClick={() =>
 onOpenNumpad({
 label: 'Su Sıcaklığı',
 unitText: '°C',
 value: specimen.waterTempC ?? 16,
 min: 2,
 max: 32,
 onApply: (v) => {
 world.dissection.setFishDepth(specimen.id, specimen.depthMeters ?? 5, v);
 onSync();
 },
 })
 }
 />
 </>
 )}
 </>
 )}

 {/* BAĞIMSIZ ORGANLAR */}
 {organ && (
 <>
 <span className="rounded-[4px] bg-[var(--danger-bg)] px-2.5 py-1.5 text-[15px] font-bold text-[var(--danger-text)] tabular-nums shrink-0">
 {organ.bloodVolumeMl} mL
 </span>

 {organ.physiology.kind === 'HEART' && (
 <>
 <span className="font-mono text-[15px] font-extrabold text-[var(--text-primary)] tabular-nums shrink-0">
 {organ.physiology.bpm} BPM, {organ.physiology.cardiacOutputMlPerMin} mL/dk
 </span>
 <button
 type="button"
 onClick={() => {
 world.dissection.applyHeartReagent(organ.id, 'ADRENALINE', 1);
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-rose-600 hover:bg-rose-700 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 +Adrenalin
 </button>
 <button
 type="button"
 onClick={() => {
 world.dissection.applyHeartReagent(organ.id, 'ACETYLCHOLINE', 1);
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-sky-700 hover:bg-sky-800 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 +Asetilkolin
 </button>
 </>
 )}

 {organ.physiology.kind === 'LUNG' && (() => {
 const pullPct = Math.round(organ.physiology.diaphragmPull01 * 100);
 return (
 <>
 <LightNumberPill
 label="Diyafram"
 value={pullPct}
 unitText="%"
 onClick={() =>
 onOpenNumpad({
 label: 'Diyafram Çekimi (%)',
 unitText: '%',
 value: pullPct,
 min: 0,
 max: 100,
 onApply: (v) => {
 world.dissection.setDiaphragmPull(organ.id, v / 100);
 onSync();
 },
 })
 }
 />
 <span className="text-[15px] font-bold text-sky-800 tabular-nums shrink-0">
 {organ.physiology.intrapleuralPressureMmHg} mmHg, <BioFormula formula="O2" /> {organ.physiology.o2ExchangeRateMlPerSec} mL/s
 </span>
 </>
 );
 })()}

 {organ.physiology.kind === 'EYE' && (() => {
 const lux = organ.physiology.lightIntensityLux;
 const diopter = organ.physiology.correctiveLensDiopter;
 return (
 <>
 <LightNumberPill
 label="Işık"
 value={lux}
 unitText="lux"
 onClick={() =>
 onOpenNumpad({
 label: 'Işık Şiddeti',
 unitText: 'lux',
 value: lux,
 min: 10,
 max: 2000,
 onApply: (v) => {
 world.dissection.setEyeConditions(organ.id, { lightIntensityLux: v });
 onSync();
 },
 })
 }
 />
 {(['EMMETROPIA', 'MYOPIA', 'HYPEROPIA'] as const).map((err) => (
 <button
 key={err}
 type="button"
 onClick={() => {
 world.dissection.setEyeConditions(organ.id, { refractiveError: err });
 onSync();
 }}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 organ.physiology.kind === 'EYE' && organ.physiology.refractiveError === err
 ? 'bg-[var(--brand)] text-white'
 : '-300 bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
 }`}
 >
 {err === 'EMMETROPIA' ? 'Normal' : err === 'MYOPIA' ? 'Miyop' : 'Hipermetrop'}
 </button>
 ))}
 <LightNumberPill
 label="Mercek"
 value={diopter}
 unitText="D"
 onClick={() =>
 onOpenNumpad({
 label: 'Düzeltme Merceği (D)',
 unitText: 'D',
 value: diopter,
 min: -8,
 max: 8,
 onApply: (v) => {
 world.dissection.setEyeConditions(organ.id, { correctiveLensDiopter: v });
 onSync();
 },
 })
 }
 />
 </>
 );
 })()}

 {organ.physiology.kind === 'KIDNEY' && (() => {
 const bp = organ.physiology.bloodPressureMmHg;
 const adh = Math.round(organ.physiology.adhLevel01 * 100);
 return (
 <>
 <LightNumberPill
 label="Basınç"
 value={bp}
 unitText="mmHg"
 onClick={() =>
 onOpenNumpad({
 label: 'Kan Basıncı',
 unitText: 'mmHg',
 value: bp,
 min: 50,
 max: 200,
 onApply: (v) => {
 world.dissection.setKidneyParameters(organ.id, { bloodPressureMmHg: v });
 onSync();
 },
 })
 }
 />
 <LightNumberPill
 label="ADH"
 value={adh}
 unitText="%"
 onClick={() =>
 onOpenNumpad({
 label: 'ADH (%)',
 unitText: '%',
 value: adh,
 min: 0,
 max: 100,
 onApply: (v) => {
 world.dissection.setKidneyParameters(organ.id, { adhLevel01: v / 100 });
 onSync();
 },
 })
 }
 />
 </>
 );
 })()}

 {organ.physiology.kind === 'LIVER' && (
 <>
 <button
 type="button"
 onClick={() => {
 world.processOrganTissue(organ.id, 'CRUSH');
 onNotify('Karaciğer havanda ezildi');
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-amber-600 hover:bg-amber-700 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Ez
 </button>
 <button
 type="button"
 onClick={() => {
 world.processOrganTissue(organ.id, 'BOIL', 95);
 onNotify('Karaciğer 95°C haşlandı');
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-orange-600 hover:bg-orange-700 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Haşla
 </button>
 <button
 type="button"
 onClick={() => onAddLiverToCatalase(organ.id)}
 className="min-h-[44px] rounded-[4px] bg-cyan-700 hover:bg-cyan-800 px-3 text-[15px] font-bold text-white cursor-pointer flex items-center gap-1 shrink-0"
 >
 <BioFormula formula="H2O2" /> <span>Tüpü</span>
 </button>
 </>
 )}
 </>
 )}

 {/* KAN ÖRNEĞİ */}
 {blood && (
 <>
 <span className="rounded-[4px] bg-[var(--danger-bg)] px-3 py-1.5 text-[15px] font-extrabold text-[var(--danger-text)] tabular-nums shrink-0">
 {blood.volumeMl} mL, {blood.bloodGroup.abo}{blood.bloodGroup.rh}
 </span>
 <button
 type="button"
 onClick={() => onTransferBloodToSlide(blood.id)}
 className="min-h-[44px] rounded-[4px] bg-sky-700 hover:bg-sky-800 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Mikroskop Lamına Aktar
 </button>
 <button
 type="button"
 onClick={() => onTransferBloodToTypingCard(blood.id)}
 className="min-h-[44px] rounded-[4px] bg-rose-700 hover:bg-rose-800 px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Kan Grubu Kartına Aktar
 </button>
 </>
 )}

 {/* BAĞLAMSAL KAN GRUBU KARTI: Anti-A / Anti-B / Anti-D */}
 {station && station.kind === 'BLOOD_TYPING_CARD' && station.linkedId && (
 <>
 <button
 type="button"
 onClick={() => {
 world.genetics.applyAntiserum(station.linkedId!, 'slotA', 'ANTI_A');
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-blue-700 hover:bg-blue-800 px-3.5 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Anti-A
 </button>
 <button
 type="button"
 onClick={() => {
 world.genetics.applyAntiserum(station.linkedId!, 'slotB', 'ANTI_B');
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-amber-600 hover:bg-amber-700 px-3.5 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Anti-B
 </button>
 <button
 type="button"
 onClick={() => {
 world.genetics.applyAntiserum(station.linkedId!, 'slotD', 'ANTI_D');
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-slate-700 hover:bg-slate-800 px-3.5 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Anti-D
 </button>
 </>
 )}

 {/* BAĞLAMSAL BESİN AYIRAÇ TÜPÜ: Lugol / Biüret / Sudan III / Benedict */}
 {station && station.kind === 'FOOD_TEST_TUBE' && (
 <>
 {(['STARCH', 'PROTEIN', 'LIPID', 'GLUCOSE'] as const).map((fs: FoodSampleType) => (
 <button
 key={fs}
 type="button"
 onClick={() => onUpdateStation(station.id, { foodSample: fs })}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 station.foodSample === fs
  ? 'bg-[var(--brand)] text-white'
  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
 }`}
 >
 {fs === 'STARCH' ? 'Nişasta' : fs === 'PROTEIN' ? 'Protein' : fs === 'LIPID' ? 'Yağ' : 'Glikoz'}
 </button>
 ))}
 {(['LUGOL', 'BIURET', 'SUDAN_III', 'BENEDICT'] as const).map((rg: ReagentType) => (
 <button
 key={rg}
 type="button"
 onClick={() => onUpdateStation(station.id, { lastReagent: rg })}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 station.lastReagent === rg
 ? 'bg-indigo-700 text-white'
 : '-200 bg-indigo-50 text-indigo-900'
 }`}
 >
 {rg === 'LUGOL' ? 'Lugol' : rg === 'BIURET' ? 'Biüret' : rg === 'SUDAN_III' ? 'Sudan III' : 'Benedict'}
 </button>
 ))}
 <button
 type="button"
 onClick={() => onUpdateStation(station.id, { isHeated: !station.isHeated })}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 station.isHeated ? 'bg-orange-600 text-white' : '-300 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
 }`}
 >
 {station.isHeated ? 'Isıtılıyor' : 'Isıt'}
 </button>
 </>
 )}

 {/* OPTİK MİKROSKOP HIZLI AYARLAR */}
 {station && station.kind === 'MICROSCOPE_STATION' && (() => {
 const optics = world.microscope.getOpticalState();
 const slide = optics.mountedSlideId
 ? world.microscope.getSlide(optics.mountedSlideId)
 : undefined;
 return (
 <>
 {([4, 10, 40, 100] as const).map((obj: ObjectivePower) => (
 <button
 key={obj}
 type="button"
 onClick={() => {
 world.microscope.setObjective(obj);
 onSync();
 }}
 className={`min-h-[44px] min-w-[48px] rounded-[4px] px-2.5 text-[15px] font-extrabold cursor-pointer shrink-0 ${
 optics.objective === obj
  ? 'bg-[var(--brand)] text-white'
  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
 }`}
 >
 {obj}x
 </button>
 ))}
 <button
 type="button"
 onClick={() => {
 world.microscope.autoFocus();
 onSync();
 }}
 className="min-h-[44px] rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-3 text-[15px] font-bold text-white cursor-pointer shrink-0"
 >
 Net Odak
 </button>
 {(['LEAF_STOMA', 'ONION_SKIN', 'POND_WATER', 'ONION_ROOT_MITOSIS', 'MEIOSIS_SLIDE'] as const).map(
 (sample: SlideSampleKind) => (
 <button
 key={sample}
 type="button"
 onClick={() => {
 const sid = `slide_${sample}`;
 world.microscope.prepareSlide(sid, sample);
 world.microscope.mountSlide(sid);
 onSync();
 }}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 slide?.sampleKind === sample
 ? 'bg-sky-700 text-white'
 : '-300 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
 }`}
 >
 {sample === 'LEAF_STOMA'
 ? 'Stoma'
 : sample === 'ONION_SKIN'
 ? 'Soğan'
 : sample === 'POND_WATER'
 ? 'Tatlı Su'
 : sample === 'ONION_ROOT_MITOSIS'
 ? 'Mitoz'
 : 'Mayoz'}
 </button>
 )
 )}
 {slide && (
 <>
 {(['DISTILLED_WATER_HYPOTONIC', 'SALT_WATER_HYPERTONIC'] as const).map(
 (drop: SlideDropKind) => (
 <button
 key={drop}
 type="button"
 onClick={() => {
 world.microscope.applyDropToSlide(slide.id, drop);
 onSync();
 }}
  className="min-h-[44px] rounded-[4px] bg-sky-50 px-3 text-[15px] font-bold text-sky-900 cursor-pointer shrink-0"
 >
 {drop === 'DISTILLED_WATER_HYPOTONIC' ? 'Saf Su' : 'Tuzlu Su'}
 </button>
 )
 )}
 </>
 )}
 </>
 );
 })()}

 {/* ELODEA FOTOSENTEZ */}
 {station && station.kind === 'ELODEA_SETUP' && (() => {
 const photo = world.bioenergetics.getPhotosynthesisSnapshot();
 return (
 <>
 {(['VIOLET', 'BLUE', 'GREEN', 'RED'] as const).map((clr: LightSpectrumColor) => (
 <button
 key={clr}
 type="button"
 onClick={() => {
 world.bioenergetics.setPhotosynthesisParams({ lightColor: clr });
 onSync();
 }}
 className={`min-h-[44px] rounded-[4px] px-3 text-[15px] font-bold cursor-pointer shrink-0 ${
 photo.lightColor === clr
  ? 'bg-[var(--brand)] text-white'
  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
 }`}
 >
 {clr === 'VIOLET' ? 'Mor' : clr === 'BLUE' ? 'Mavi' : clr === 'GREEN' ? 'Yeşil' : 'Kırmızı'}
 </button>
 ))}
 </>
 );
 })()}

 {/* HIZLI SIFIRLA / SİL / KAPAT */}
 <div className="flex items-center gap-1.5 pl-2 shrink-0">
 <button
 type="button"
 onClick={() => onResetEntity(target)}
 aria-label="Sıfırla"
  className="min-h-[44px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-3 text-[15px] font-bold text-[var(--text-secondary)] cursor-pointer"
 >
 Sıfırla
 </button>
 <button
 type="button"
 onClick={() => onDeleteTarget(target)}
 aria-label="Sil"
 className="min-h-[44px] rounded-[4px] bg-[var(--danger-bg)] hover:bg-[var(--danger-hover)] px-3 text-[15px] font-bold text-[var(--danger-text)] cursor-pointer"
 >
 Sil
 </button>
 <button
 type="button"
 onClick={onClose}
 aria-label="Kapat"
 className="min-h-[44px] min-w-[44px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[16px] font-extrabold text-[var(--text-muted)] cursor-pointer"
 >
 ×
 </button>
 </div>
 </div>
 );
};
