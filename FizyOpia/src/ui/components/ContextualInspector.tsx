/**
 * @file ContextualInspector.tsx
 * @description Seçili nesne için tek satırlık sade PhET kontrol balonu.
 * - Tekrarlı kütle/parametre kutuları içermez.
 * - Her sayısal değer kapsülüne dokunulduğunda akıllı tahta numpad'i açılır.
 * - Ham alt çizgi (`_`) yerine `<PhysicsSymbol />` kullanır.
 */

import React, { useEffect, useState } from 'react';
import { IPhysicsAssumptions } from '../../core/PhysicsAssumptions.js';
import { computePulleyStrandCount, WorkbenchItem } from '../workbenchTypes.js';
import { PhysicsSymbol } from './PhysicsSymbol.js';

export interface NumpadTarget {
 readonly itemId: string;
 readonly field: keyof WorkbenchItem;
 readonly label: string;
 readonly unit: string;
 readonly value: number;
 readonly min: number;
 readonly max: number;
}

interface ContextualInspectorProps {
 readonly item: WorkbenchItem;
 readonly assumptions: IPhysicsAssumptions;
 readonly onUpdate: (updated: WorkbenchItem) => void;
 readonly onDelete: (id: string) => void;
 readonly onOpenNumpad: (target: NumpadTarget) => void;
 readonly onClose: () => void;
}

export const ContextualInspector: React.FC<ContextualInspectorProps> = ({
 item,
 assumptions,
 onUpdate,
 onDelete,
 onOpenNumpad,
 onClose,
}) => {
 const [showAdvanced, setShowAdvanced] = useState(false);

 useEffect(() => {
 setShowAdvanced(false);
 }, [item.id]);

 const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

 const patch = (fields: Partial<WorkbenchItem>) => {
 onUpdate({ ...item, ...fields });
 };

 const NumberPill: React.FC<{
 label: React.ReactNode;
 numpadLabel: string;
 field: keyof WorkbenchItem;
 value: number;
 unit: string;
 min: number;
 max: number;
 }> = ({ label, numpadLabel, field, value, unit, min, max }) => (
 <button
 type="button"
 onClick={() =>
 onOpenNumpad({
 itemId: item.id,
 field,
 label: numpadLabel,
 unit,
 value,
 min,
 max,
 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] flex items-center gap-1.5 text-xs font-bold cursor-pointer tabular-nums"
 title="Değeri değiştirmek için dokunun"
 >
 <span className="text-[var(--text-secondary)]">{label}:</span>
 <span className="text-[var(--brand-light)] font-extrabold">
 {value} {unit}
 </span>
 </button>
 );

  return (
    <div
      onPointerDown={stopProp}
      onClick={stopProp}
      className="absolute bottom-[64px] sm:bottom-[74px] left-1/2 -translate-x-1/2 z-30 bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[4px] px-2.5 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2 flex-nowrap sm:flex-wrap overflow-x-auto justify-start sm:justify-center max-w-[calc(100vw-16px)] sm:max-w-[94%]"
    >
 <div className="flex items-center gap-2 pr-2 ">
 <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--brand-light)]" />
 <span className="text-xs font-extrabold text-[var(--text-primary)]">{item.title}</span>
 </div>

 {/* 1. MAKARA / PALANGA */}
 {item.kind === 'PULLEY' && (
 <>
 <NumberPill
 label={<span>Yük (<PhysicsSymbol base="m" />)</span>}
 numpadLabel="Yük Kütlesi (m)"
 field="massKg"
 value={item.massKg ?? 6}
 unit="kg"
 min={0.5}
 max={200}
 />
 <button
 type="button"
 onClick={() =>
 patch({
 autoPullActive: false,
 ropePullDistanceM: Number(
 Math.min(3, (item.ropePullDistanceM ?? 0) + 0.5).toFixed(2)
 ),
 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 İpi Çek (+0.5 m)
 </button>
 <button
 type="button"
 onClick={() =>
 patch({
 autoPullActive: false,
 ropePullDistanceM: Number(
 Math.max(0, (item.ropePullDistanceM ?? 0) - 0.5).toFixed(2)
 ),
 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
 >
 Bırak (−0.5 m)
 </button>
 {item.pulleyType === 'BLOCK_AND_TACKLE' && (
 <button
 type="button"
 onClick={() => {
 const nextStart = item.ropeStartFrom === 'MOVABLE' ? 'FIXED' : 'MOVABLE';
 const strands = computePulleyStrandCount(
 item.fixedPulleyCount ?? 2,
 item.movablePulleyCount ?? 2,
 nextStart
 );
 patch({ ropeStartFrom: nextStart, supportingRopeStrands: strands });
 }}
 className="h-10 px-3 rounded-[4px] bg-[var(--brand-light)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer tabular-nums"
 >
 İp Kolu: {item.supportingRopeStrands ?? 4}
 </button>
 )}
 {!assumptions.ignorePulleyWeight && item.pulleyType !== 'FIXED_PULLEY' && (
 <NumberPill
 label={<PhysicsSymbol base="m" sub="har" />}
 numpadLabel="Hareketli Makara Kütlesi"
 field="movablePulleyMassKg"
 value={item.movablePulleyMassKg ?? 1}
 unit="kg"
 min={0}
 max={10}
 />
 )}
 </>
 )}

 {/* 2. ESNEK YAY (HOOKE) */}
 {item.kind === 'SPRING' && (
 <>
 <NumberPill
 label={<span>Kütle (<PhysicsSymbol base="m" />)</span>}
 numpadLabel="Asılı Kütle (m)"
 field="massKg"
 value={item.massKg ?? 3}
 unit="kg"
 min={0.5}
 max={50}
 />
 <NumberPill
 label={<span>Yay Sabiti (<PhysicsSymbol base="k" />)</span>}
 numpadLabel="Yay Sabiti (k)"
 field="springConstantNPerM"
 value={item.springConstantNPerM ?? 100}
 unit="N/m"
 min={10}
 max={500}
 />
 <button
 type="button"
 onClick={() =>
 patch({
 springOrientation:
 item.springOrientation === 'HORIZONTAL' ? 'VERTICAL' : 'HORIZONTAL',
 displacementM: item.springOrientation === 'HORIZONTAL' ? undefined : 0.35,
 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand-light)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 {item.springOrientation === 'HORIZONTAL' ? 'Mod: Yatay' : 'Mod: Dikey'}
 </button>
 </>
 )}

 {/* 3. EĞİK DÜZLEM */}
 {item.kind === 'INCLINED_PLANE' && (
 <>
 <NumberPill
 label={<span>Açı (θ)</span>}
 numpadLabel="Eğim Açısı (θ)"
 field="angleDeg"
 value={item.angleDeg ?? 30}
 unit="°"
 min={10}
 max={75}
 />
 <NumberPill
 label={<span>Kütle (<PhysicsSymbol base="m" />)</span>}
 numpadLabel="Cisim Kütlesi (m)"
 field="massKg"
 value={item.massKg ?? 4}
 unit="kg"
 min={0.5}
 max={50}
 />
 {!assumptions.ignoreFriction && (
 <NumberPill
 label={<PhysicsSymbol base="μ" sub="k" />}
 numpadLabel="Kinetik Sürtünme Katsayısı"
 field="kineticFrictionCoeff"
 value={item.kineticFrictionCoeff ?? 0.15}
 unit=""
 min={0}
 max={0.8}
 />
 )}
 </>
 )}

 {/* 4. KALDIRAÇ */}
 {item.kind === 'LEVER' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="F" sub="1" />}
 numpadLabel="Sol Kuvvet (F1)"
 field="leftForceN"
 value={item.leftForceN ?? 60}
 unit="N"
 min={5}
 max={300}
 />
 <NumberPill
 label={<PhysicsSymbol base="d" sub="1" />}
 numpadLabel="Sol Kol (d1)"
 field="leftArmLengthM"
 value={item.leftArmLengthM ?? 2}
 unit="m"
 min={0.5}
 max={5}
 />
 <NumberPill
 label={<PhysicsSymbol base="F" sub="2" />}
 numpadLabel="Sağ Kuvvet (F2)"
 field="rightForceN"
 value={item.rightForceN ?? 40}
 unit="N"
 min={5}
 max={300}
 />
 <NumberPill
 label={<PhysicsSymbol base="d" sub="2" />}
 numpadLabel="Sağ Kol (d2)"
 field="rightArmLengthM"
 value={item.rightArmLengthM ?? 3}
 unit="m"
 min={0.5}
 max={5}
 />
 </>
 )}

 {/* 5. DÖNER MAKİNELER */}
 {item.kind === 'ROTARY_MACHINE' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="R" sub="1" />}
 numpadLabel="Birincil Yarıçap / Diş"
 field="primaryRadiusOrTeeth"
 value={item.primaryRadiusOrTeeth ?? 24}
 unit="br"
 min={4}
 max={80}
 />
 <NumberPill
 label={<PhysicsSymbol base="R" sub="2" />}
 numpadLabel="İkincil Yarıçap / Diş"
 field="secondaryRadiusOrTeeth"
 value={item.secondaryRadiusOrTeeth ?? 12}
 unit="br"
 min={2}
 max={60}
 />
 <button
 type="button"
 onClick={() =>
 patch({ rotationAngleDeg: (item.rotationAngleDeg ?? 0) + 90 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 Çevir (+90°)
 </button>
 {item.rotaryKind === 'BELT_PULLEY' && (
 <button
 type="button"
 onClick={() => patch({ beltCrossed: !item.beltCrossed })}
 className="h-10 px-3 rounded-[4px] bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
 >
 {item.beltCrossed ? 'Çapraz Bağlı' : 'Düz Bağlı'}
 </button>
 )}
 </>
 )}

 {/* 6. SARKAÇ / EĞİK ATIŞ / ÇARPIŞMA / SÜRTÜNMELİ YOL / TERAZİ */}
 {item.kind === 'PENDULUM' && (
 <>
 <NumberPill
 label="İp Boyu (L)"
 numpadLabel="Sarkaç İp Uzunluğu (L)"
 field="pendulumLengthM"
 value={item.pendulumLengthM ?? 2.0}
 unit="m"
 min={0.4}
 max={5.0}
 />
 <NumberPill
 label="Açı (θ)"
 numpadLabel="Başlangıç Açısı"
 field="angleDeg"
 value={item.angleDeg ?? 30}
 unit="°"
 min={-70}
 max={70}
 />
 </>
 )}

 {item.kind === 'PROJECTILE_LAUNCHER' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="v" sub="0" />}
 numpadLabel="Fırlatma Hızı (v0)"
 field="launchSpeedMps"
 value={item.launchSpeedMps ?? 14}
 unit="m/s"
 min={2}
 max={35}
 />
 <NumberPill
 label="Açı (θ)"
 numpadLabel="Atış Açısı"
 field="angleDeg"
 value={item.angleDeg ?? 45}
 unit="°"
 min={10}
 max={85}
 />
 </>
 )}

 {item.kind === 'COLLISION_CARTS' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="m" sub="1" />}
 numpadLabel="1. Araba Kütlesi"
 field="cart1MassKg"
 value={item.cart1MassKg ?? 2}
 unit="kg"
 min={0.5}
 max={20}
 />
 <NumberPill
 label={<PhysicsSymbol base="v" sub="1" />}
 numpadLabel="1. Araba Hızı"
 field="cart1VelocityMps"
 value={item.cart1VelocityMps ?? 3}
 unit="m/s"
 min={-10}
 max={10}
 />
 <NumberPill
 label={<PhysicsSymbol base="m" sub="2" />}
 numpadLabel="2. Araba Kütlesi"
 field="cart2MassKg"
 value={item.cart2MassKg ?? 2}
 unit="kg"
 min={0.5}
 max={20}
 />
 <NumberPill
 label={<PhysicsSymbol base="v" sub="2" />}
 numpadLabel="2. Araba Hızı"
 field="cart2VelocityMps"
 value={item.cart2VelocityMps ?? -1}
 unit="m/s"
 min={-10}
 max={10}
 />
 <button
 type="button"
 onClick={() =>
 patch({ restitution: (item.restitution ?? 1) > 0.5 ? 0 : 1 })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand-light)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 {(item.restitution ?? 1) > 0.5 ? 'Esnek (e=1)' : 'Esnek Olmayan (e=0)'}
 </button>
 </>
 )}

 {item.kind === 'FRICTION_TRACK' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="F" sub="uyg" />}
 numpadLabel="Uygulanan Kuvvet"
 field="externalForceParallelN"
 value={item.externalForceParallelN ?? 20}
 unit="N"
 min={0}
 max={120}
 />
 <NumberPill
 label="Kütle (m)"
 numpadLabel="Cisim Kütlesi"
 field="massKg"
 value={item.massKg ?? 4}
 unit="kg"
 min={0.5}
 max={30}
 />
 {!assumptions.ignoreFriction && (
 <NumberPill
 label={<PhysicsSymbol base="μ" sub="k" />}
 numpadLabel="Kinetik Sürtünme Katsayısı"
 field="kineticFrictionCoeff"
 value={item.kineticFrictionCoeff ?? 0.2}
 unit=""
 min={0}
 max={0.9}
 />
 )}
 </>
 )}

 {item.kind === 'DYNAMOMETER' && (
 <NumberPill
 label="Yük (m)"
 numpadLabel="Dinamometre Yükü (kg)"
 field="massKg"
 value={item.massKg ?? 2}
 unit="kg"
 min={0.5}
 max={25}
 />
 )}

 {item.kind === 'CALIBRATED_RULER' && (
 <>
 <NumberPill
 label="Boy"
 numpadLabel="Cetvel Uzunluğu (m)"
 field="lengthM"
 value={item.lengthM ?? 4}
 unit="m"
 min={1}
 max={10}
 />
 <NumberPill
 label="Açı"
 numpadLabel="Cetvel Açısı"
 field="angleDeg"
 value={item.angleDeg ?? 0}
 unit="°"
 min={-180}
 max={180}
 />
 </>
 )}

 {item.kind === 'SCALE_BALANCE' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="m" sub="sol" />}
 numpadLabel="Sol Kefe Kütlesi"
 field="massKg"
 value={item.massKg ?? 3}
 unit="kg"
 min={0.5}
 max={25}
 />
 <NumberPill
 label={<PhysicsSymbol base="m" sub="sağ" />}
 numpadLabel="Sağ Kefe Kütlesi"
 field="rightMassKg"
 value={item.rightMassKg ?? 2}
 unit="kg"
 min={0.5}
 max={25}
 />
 </>
 )}

 {/* 7. KATI CİSİM & ÖZKÜTLE SETİ & BASINÇ SÜNGERİ */}
 {item.kind === 'MASS_OBJECT' && (
 <>
 <NumberPill
 label="Kütle"
 numpadLabel="Cisim Kütlesi"
 field="massKg"
 value={item.massKg ?? 4}
 unit="kg"
 min={0.2}
 max={100}
 />
 <NumberPill
 label="Özkütle (d)"
 numpadLabel="Özkütle (g/cm³)"
 field="densityGPerCm3"
 value={item.densityGPerCm3 ?? 7.8}
 unit="g/cm³"
 min={0.2}
 max={25}
 />
 <button
 type="button"
 onClick={() => {
 const mats = [
 { name: 'Ahşap', d: 0.6 },
 { name: 'Buz', d: 0.9 },
 { name: 'Alüminyum', d: 2.7 },
 { name: 'Demir', d: 7.8 },
 { name: 'Altın', d: 19.3 },
 ];
 const idx =
 (mats.findIndex((m) => m.name === item.materialName) + 1) %
 mats.length;
 const nextMat = mats[idx]!;
 patch({
 materialName: nextMat.name,
 densityGPerCm3: nextMat.d,
 });
 }}
 className="h-10 px-3 rounded-[4px] bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
 >
 Madde: {item.materialName ?? 'Demir'}
 </button>
 <button
 type="button"
 onClick={() =>
 patch({ isVerticalOrientation: !item.isVerticalOrientation })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 Yüzey: {item.isVerticalOrientation ? 'Dar (S₂)' : 'Geniş (S₁)'}
 </button>
 </>
 )}

 {item.kind === 'SPONGE_GROUND' && (
 <>
 <button
 type="button"
 onClick={() =>
 patch({
 spongeHasBlock: !item.spongeHasBlock,
 })
 }
 className="h-10 px-3 rounded-[4px] bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
 >
 {item.spongeHasBlock ? 'Tuğlayı Kaldır' : 'Tuğla Koy'}
 </button>
 {item.spongeHasBlock && (
 <>
 <NumberPill
 label="Tuğla"
 numpadLabel="Tuğla Kütlesi"
 field="spongeBlockMassKg"
 value={item.spongeBlockMassKg ?? 4}
 unit="kg"
 min={0.5}
 max={100}
 />
 <button
 type="button"
 onClick={() =>
 patch({ spongeBlockIsVertical: !item.spongeBlockIsVertical })
 }
 className="h-10 px-3 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 {item.spongeBlockIsVertical ? 'Dikey (S₂)' : 'Yatay (S₁)'}
 </button>
 </>
 )}
 </>
 )}

 {/* 8. SIVI KAPLARI / TORRICELLI / PASCAL / MANOMETRE / VENTURI */}
 {item.kind === 'FLUID_CONTAINER' && (
 <>
 {item.containerKind === 'TORRICELLI_BAROMETER' && (
 <>
 <NumberPill
 label="Eğim"
 numpadLabel="Boru Eğim Açısı"
 field="tubeTiltDeg"
 value={item.tubeTiltDeg ?? 0}
 unit="°"
 min={0}
 max={60}
 />
 <NumberPill
 label="Boru Boyu"
 numpadLabel="Cam Boru Uzunluğu (cm)"
 field="tubeLengthCm"
 value={item.tubeLengthCm ?? 100}
 unit="cm"
 min={40}
 max={140}
 />
 </>
 )}
 {item.containerKind === 'HYDRAULIC_LIFT' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="F" sub="1" />}
 numpadLabel="Giriş Kuvveti (F1)"
 field="hydraulicInputForceN"
 value={item.hydraulicInputForceN ?? 20}
 unit="N"
 min={5}
 max={500}
 />
 <NumberPill
 label={<PhysicsSymbol base="A" sub="1" />}
 numpadLabel="Küçük Piston Alanı"
 field="piston1AreaCm2"
 value={item.piston1AreaCm2 ?? 10}
 unit="cm²"
 min={2}
 max={100}
 />
 <NumberPill
 label={<PhysicsSymbol base="A" sub="2" />}
 numpadLabel="Büyük Piston Alanı"
 field="piston2AreaCm2"
 value={item.piston2AreaCm2 ?? 50}
 unit="cm²"
 min={10}
 max={400}
 />
 </>
 )}
 {(item.containerKind === 'U_TUBE' || item.containerKind === 'U_TUBE_CLOSED') && (
 <NumberPill
 label={<PhysicsSymbol base="P" sub="gaz" />}
 numpadLabel="Gaz Basıncı (kPa)"
 field="gasPressureKPa"
 value={item.gasPressureKPa ?? 120}
 unit="kPa"
 min={20}
 max={200}
 />
 )}
 {item.containerKind === 'U_TUBE_IMMISCIBLE' && (
 <>
 <NumberPill
 label={<PhysicsSymbol base="h" sub="1" />}
 numpadLabel="1. Sıvı Yüksekliği (cm)"
 field="fluidDepthCm"
 value={item.fluidDepthCm ?? 16}
 unit="cm"
 min={5}
 max={30}
 />
 <NumberPill
 label={<PhysicsSymbol base="d" sub="2" />}
 numpadLabel="2. Sıvı Yoğunluğu (g/cm³)"
 field="secondFluidDensityGPerCm3"
 value={item.secondFluidDensityGPerCm3 ?? 0.8}
 unit="g/cm³"
 min={0.4}
 max={2.0}
 />
 </>
 )}
 {item.containerKind === 'VENTURI_TUBE' && (
 <NumberPill
 label={<PhysicsSymbol base="v" sub="1" />}
 numpadLabel="Giriş Akış Hızı (m/s)"
 field="venturiFlowSpeedMps"
 value={item.venturiFlowSpeedMps ?? 2.0}
 unit="m/s"
 min={0.5}
 max={10}
 />
 )}
 {(item.containerKind === 'BEAKER' || item.containerKind === 'OVERFLOW_VESSEL') && (
 <>
 <button
 type="button"
 onClick={() => {
 const bodies = [
 { label: 'Tahta (0.6 g/cm³)', d: 0.6, m: 1.2 },
 { label: 'Askıda (1.0 g/cm³)', d: 1.0, m: 2.0 },
 { label: 'Demir (7.8 g/cm³)', d: 7.8, m: 3.9 },
 ];
 const idx =
 (bodies.findIndex(
 (b) => b.d === (item.immersedBodyDensityGPerCm3 ?? 0)
 ) +
 1) %
 bodies.length;
 const ch = bodies[idx]!;
 patch({
 immersedBodyMassKg: ch.m,
 immersedBodyDensityGPerCm3: ch.d,
 immersedBodyLabel: ch.label,
 });
 }}
 className="h-10 px-3 rounded-[4px] bg-sky-600 hover:bg-sky-500 text-xs font-extrabold cursor-pointer"
 >
 Cisim Değiştir
 </button>
 <button
 type="button"
 onClick={() =>
 patch({ isDynamometerWeighing: !item.isDynamometerWeighing })
 }
 className={`h-10 px-3 rounded-[4px] text-xs font-extrabold cursor-pointer ${
 item.isDynamometerWeighing
 ? 'bg-amber-500 text-slate-950'
 : 'bg-[var(--brand)] text-white'
 }`}
 >
 Dinamometre
 </button>
 </>
 )}
 <button
 type="button"
 onClick={() => {
 const fluids = [
 { name: 'Su', d: 1.0, col: '#38BDF8' },
 { name: 'Tuzlu Su', d: 1.2, col: '#0284C7' },
 { name: 'Zeytinyağı', d: 0.9, col: '#FACC15' },
 { name: 'Cıva (Hg)', d: 13.6, col: '#94A3B8' },
 ];
 const idx =
 (fluids.findIndex((f) => f.name === item.fluidName) + 1) %
 fluids.length;
 const fl = fluids[idx]!;
 patch({
 fluidName: fl.name,
 fluidDensityGPerCm3: fl.d,
 fluidColorHex: fl.col,
 });
 }}
 className="h-10 px-3 rounded-[4px] bg-[var(--brand-light)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 Sıvı: {item.fluidName ?? 'Su'}
 </button>
 </>
 )}

 {/* 9. GAZ & BALON */}
 {item.kind === 'GAS_BALLOON' && (
 <>
 {item.gasKind === 'PISTON_CYLINDER' ? (
 <NumberPill
 label="Hacim Oranı"
 numpadLabel="Piston Hacim Çarpanı"
 field="pistonCompressionRatio"
 value={item.pistonCompressionRatio ?? 1.0}
 unit="×"
 min={0.25}
 max={2.2}
 />
 ) : (
 <NumberPill
 label={<PhysicsSymbol base="P" sub="dış" />}
 numpadLabel="Ortam Basıncı (kPa)"
 field="chamberPressureKPa"
 value={item.chamberPressureKPa ?? 80}
 unit="kPa"
 min={15}
 max={200}
 />
 )}
 </>
 )}

 {/* 10. OPTİK */}
 {(item.kind === 'LIGHT_SOURCE' ||
 item.kind === 'PLANE_MIRROR' ||
 item.kind === 'SPHERICAL_MIRROR' ||
 item.kind === 'LENS' ||
 item.kind === 'REFRACTIVE_BLOCK' ||
 item.kind === 'COLOR_FILTER' ||
 item.kind === 'OPAQUE_SCREEN' ||
 item.kind === 'PROTRACTOR') && (
 <>
 <NumberPill
 label="Açı"
 numpadLabel="Optik Eleman Açısı"
 field="angleDeg"
 value={item.angleDeg ?? 0}
 unit="°"
 min={-180}
 max={180}
 />
 {item.kind === 'LIGHT_SOURCE' && (
 <>
 <button
 type="button"
 onClick={() => patch({ enabled: !(item.enabled ?? true) })}
 className={`h-10 px-3 rounded-[4px] text-xs font-extrabold cursor-pointer ${
 (item.enabled ?? true)
 ? 'bg-emerald-600 text-white'
 : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
 }`}
 >
 {(item.enabled ?? true) ? 'Işık Açık' : 'Işık Kapalı'}
 </button>
 <button
 type="button"
 onClick={() => {
 const cols = ['#EF4444', '#22C55E', '#3B82F6', '#FFFFFF'];
 const nextCol =
 cols[(cols.indexOf(item.colorHex ?? '#EF4444') + 1) % cols.length]!;
 patch({ colorHex: nextCol });
 }}
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
 >
 <span
 className="w-3 h-3 rounded-[2px] "
 style={{ backgroundColor: item.colorHex ?? '#EF4444' }}
 />
 <span>Renk</span>
 </button>
 </>
 )}
 {(item.kind === 'LENS' || item.kind === 'SPHERICAL_MIRROR') && (
 <NumberPill
 label="Odak (f)"
 numpadLabel="Odak Uzaklığı (m)"
 field="focalLengthAbs"
 value={item.focalLengthAbs ?? 2.5}
 unit="m"
 min={0.8}
 max={6.0}
 />
 )}
 {item.kind === 'COLOR_FILTER' && (
 <button
 type="button"
 onClick={() => {
 const cols = ['#EF4444', '#22C55E', '#3B82F6', '#EAB308', '#06B6D4'];
 const nextCol =
 cols[(cols.indexOf(item.colorHex ?? '#EF4444') + 1) % cols.length]!;
 patch({ colorHex: nextCol });
 }}
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
 >
 <span
 className="w-3 h-3 rounded-[2px] "
 style={{ backgroundColor: item.colorHex ?? '#EF4444' }}
 />
 <span>Filtre Rengi</span>
 </button>
 )}
 {item.kind === 'OPAQUE_SCREEN' && (
 <button
 type="button"
 onClick={() => {
 const modes: Array<'SOLID' | 'SINGLE_SLIT' | 'DOUBLE_SLIT'> = [
 'SOLID',
 'SINGLE_SLIT',
 'DOUBLE_SLIT',
 ];
 const nextMode =
 modes[(modes.indexOf(item.slitMode ?? 'SOLID') + 1) % modes.length]!;
 patch({ slitMode: nextMode });
 }}
 className="h-10 px-3 rounded-[4px] bg-[var(--brand-light)] hover:bg-[var(--brand-hover)] text-white text-xs font-extrabold cursor-pointer"
 >
 {item.slitMode === 'SINGLE_SLIT'
 ? 'Tek Yarık'
 : item.slitMode === 'DOUBLE_SLIT'
 ? 'Çift Yarık'
 : 'Tam Perde'}
 </button>
 )}
 </>
 )}

 {/* 11. ELEKTRİK DEVRE ELEMANLARI (İlk Bakışta 1 Temel Parametre + Gelişmiş ▾) */}
 {item.kind === 'CIRCUIT_COMPONENT' && (
 <>
 {/* Temel Parametre (Yalnızca 1 ana kontrol) */}
 {(item.circuitRole === 'BATTERY' || item.circuitRole === 'BATTERY_PACK') && (
 <NumberPill
 label="Voltaj (V)"
 numpadLabel="Pil Voltajı (V)"
 field="voltageV"
 value={item.voltageV ?? 9}
 unit="V"
 min={1.5}
 max={60}
 />
 )}
 {(item.circuitRole === 'RESISTOR' ||
 item.circuitRole === 'BULB' ||
 item.circuitRole === 'LED' ||
 item.circuitRole === 'DC_FAN' ||
 item.circuitRole === 'BUZZER' ||
 item.circuitRole === 'ELECTROMAGNET') && (
 <NumberPill
 label="Direnç (Ω)"
 numpadLabel="Direnç Değeri (Ω)"
 field="resistanceOhm"
 value={item.resistanceOhm ?? (item.circuitRole === 'ELECTROMAGNET' ? 4 : 6)}
 unit="Ω"
 min={1}
 max={200}
 />
 )}
 {item.circuitRole === 'ELECTROMAGNET' && (
 <NumberPill
 label="Sarım (N)"
 numpadLabel="Bobin Sarım Sayısı"
 field="coilTurns"
 value={item.coilTurns ?? 120}
 unit="tur"
 min={20}
 max={500}
 />
 )}
 {item.circuitRole === 'RHEOSTAT' && (
 <div className="flex items-center gap-2 bg-[var(--bg-subtle)] px-3 h-10 rounded-[4px]">
 <span className="text-[11px] font-bold text-[var(--text-secondary)]">Sürgü Konumu</span>
 <input
 type="range"
 min={0.05}
 max={1.0}
 step={0.05}
 value={item.rheostatSliderRatio ?? 0.5}
 onChange={(e) =>
 patch({ rheostatSliderRatio: parseFloat(e.target.value) })
 }
 className="w-24 accent-teal-400 cursor-pointer"
 />
 <span className="text-xs font-extrabold text-[var(--brand-light)] tabular-nums">
 {Math.round((item.rheostatSliderRatio ?? 0.5) * 100)}%
 </span>
 </div>
 )}
 {item.circuitRole === 'SWITCH' && (
 <button
 type="button"
 onClick={() => patch({ isSwitchClosed: !(item.isSwitchClosed ?? true) })}
 className={`h-10 px-3.5 rounded-[4px] text-xs font-extrabold cursor-pointer ${
 item.isSwitchClosed !== false
 ? 'bg-emerald-600 text-white'
 : 'bg-rose-600 text-white'
 }`}
 >
 {item.isSwitchClosed !== false ? 'Anahtar: KAPALI' : 'Anahtar: AÇIK'}
 </button>
 )}

 {/* Gelişmiş Akordeon Butonu */}
 <button
 type="button"
 onClick={() => setShowAdvanced((v) => !v)}
 className={`h-10 px-3 rounded-[4px] text-xs font-extrabold cursor-pointer transition ${
 showAdvanced
 ? 'bg-[var(--brand)] text-white'
 : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)]'
 }`}
 >
 {showAdvanced ? 'Gelişmiş ▴' : 'Gelişmiş ▾'}
 </button>

 {/* Gelişmiş Ayarlar (İç Direnç, Sigorta Akım Sınırı, Seri/Paralel, Döndür) */}
 {showAdvanced && (
 <>
 {(item.circuitRole === 'BATTERY' || item.circuitRole === 'BATTERY_PACK') && (
 <NumberPill
 label={<span>İç Direnç (<PhysicsSymbol base="r" />)</span>}
 numpadLabel="Pil İç Direnci (Ω)"
 field="internalResistanceOhm"
 value={item.internalResistanceOhm ?? 0.5}
 unit="Ω"
 min={0}
 max={10}
 />
 )}
 {item.circuitRole === 'BATTERY_PACK' && (
 <button
 type="button"
 onClick={() =>
 patch({
 connectionMode:
 item.connectionMode === 'PARALLEL' ? 'SERIES' : 'PARALLEL',
 })
 }
 className="h-10 px-3 rounded-[4px] bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
 >
 {item.connectionMode === 'PARALLEL' ? 'Paralel Bağlı' : 'Seri Bağlı'}
 </button>
 )}
 {item.circuitRole === 'RHEOSTAT' && (
 <NumberPill
 label="Maks. Direnç"
 numpadLabel="Reosta Maksimum Direnci (Ω)"
 field="resistanceOhm"
 value={item.resistanceOhm ?? 20}
 unit="Ω"
 min={5}
 max={200}
 />
 )}
 {item.circuitRole === 'FUSE' && (
 <NumberPill
 label={<span>Sigorta Sınırı (<PhysicsSymbol base="I" sub="maks" />)</span>}
 numpadLabel="Sigorta Akım Sınırı (A)"
 field="fuseRatingA"
 value={item.fuseRatingA ?? 5}
 unit="A"
 min={0.5}
 max={30}
 />
 )}
 <button
 type="button"
 onClick={() => patch({ angleDeg: ((item.angleDeg ?? 0) + 90) % 360 })}
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
 >
 Döndür (90°)
 </button>
 </>
 )}
 </>
 )}

 {/* 12. MANYETİZMA & ELEKTROSKOP KONTROLLERİ */}
 {item.kind === 'MAGNET_ITEM' && (
 <>
 {item.magnetKind === 'ELECTROMAGNET' && (
 <NumberPill
 label="Sarım (N)"
 numpadLabel="Bobin Sarım Sayısı"
 field="coilTurns"
 value={item.coilTurns ?? 120}
 unit="tur"
 min={20}
 max={500}
 />
 )}
 <button
 type="button"
 onClick={() => patch({ angleDeg: ((item.angleDeg ?? 0) + 45) % 360 })}
 className="h-10 px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
 >
 Döndür (+45°)
 </button>
 </>
 )}

 {item.kind === 'ELECTROSTATIC_ITEM' && (
 <>
 <NumberPill
 label="Yük (q)"
 numpadLabel="Elektrik Yükü (μC)"
 field="chargeMicroC"
 value={item.chargeMicroC ?? 0}
 unit="μC"
 min={-10}
 max={10}
 />
 <button
 type="button"
 onClick={() => patch({ chargeMicroC: 4 })}
 className="h-10 px-3 rounded-[4px] bg-rose-600 hover:bg-rose-500 text-xs font-extrabold cursor-pointer"
 >
 + Yükle
 </button>
 <button
 type="button"
 onClick={() => patch({ chargeMicroC: -4 })}
 className="h-10 px-3 rounded-[4px] bg-sky-600 hover:bg-sky-500 text-xs font-extrabold cursor-pointer"
 >
 − Yükle
 </button>
 <button
 type="button"
 onClick={() => patch({ chargeMicroC: 0 })}
 className="h-10 px-3 rounded-[4px] bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold cursor-pointer"
 >
 Toprakla (0 μC)
 </button>
 </>
 )}

 {/* Sil ve Kapat */}
 <div className="flex items-center gap-1.5 pl-2 ">
 <button
 type="button"
 onClick={() => onDelete(item.id)}
 aria-label="Seçili nesneyi sil"
 className="h-10 px-3 rounded-[4px] bg-rose-600 hover:bg-rose-500 text-xs font-extrabold cursor-pointer"
 >
 Sil
 </button>
 <button
 type="button"
 onClick={onClose}
 aria-label="Seçimi kapat"
 className="w-10 h-10 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center cursor-pointer"
 >
 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
 <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
 </svg>
 </button>
 </div>
 </div>
 );
};
