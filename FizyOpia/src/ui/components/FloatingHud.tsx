/**
 * @file FloatingHud.tsx
 * @description PhET Sadeliğinde Yüzen Kontrol Kutusu, Enerji Dönüşüm Grafiği ve Oynatma Çubuğu.
 * - Masaüstü ve mobil ekranlar için çarpışmasız kompakt yerleşim.
 */

import React, { useState } from 'react';
import {
  GRAVITY_PRESET_OPTIONS,
  IPhysicsAssumptions,
} from '../../core/PhysicsAssumptions.js';
import { WorldStateSnapshot } from '../../core/PhysicsWorld.js';
import { PhysicsSymbol } from './PhysicsSymbol.js';

interface FloatingHudProps {
  readonly itemCount: number;
  readonly snapshot: WorldStateSnapshot;
  readonly assumptions: IPhysicsAssumptions;
  readonly isRunning: boolean;
  readonly speedMultiplier: 0.2 | 0.5 | 1.0;
  readonly showVectors: boolean;
  readonly showValues: boolean;
  readonly showGrid: boolean;
  readonly electronFlowMode: boolean;
  readonly zoom: number;
  readonly onToggleRun: () => void;
  readonly onStepForward: () => void;
  readonly onReset: () => void;
  readonly onClearWorkbench: () => void;
  readonly onChangeSpeed: (spd: 0.2 | 0.5 | 1.0) => void;
  readonly onChangeAssumptions: (next: IPhysicsAssumptions) => void;
  readonly onToggleVectors: () => void;
  readonly onToggleValues: () => void;
  readonly onToggleGrid: () => void;
  readonly onToggleElectronFlow: () => void;
  readonly onZoomChange: (nextZoom: number) => void;
  readonly onCenterCamera: () => void;
}

export const FloatingHud: React.FC<FloatingHudProps> = React.memo(({
  itemCount,
  snapshot,
  assumptions,
  isRunning,
  speedMultiplier,
  showVectors,
  showValues,
  showGrid,
  electronFlowMode,
  zoom,
  onToggleRun,
  onStepForward,
  onReset,
  onClearWorkbench,
  onChangeSpeed,
  onChangeAssumptions,
  onToggleVectors,
  onToggleValues,
  onToggleGrid,
  onToggleElectronFlow,
  onZoomChange,
  onCenterCamera,
}) => {
  const [showAssumptionsDrawer, setShowAssumptionsDrawer] = useState(false);
  const [showEnergyChart, setShowEnergyChart] = useState(false);

  const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

  const totals = snapshot.energy.systemTotals;
  const barRefMax = Math.max(10, totals.totalEnergyJ);

  return (
    <>
      {/* 1. ÜST KONTROL VE TELEMETRİ KUTUSU (Tuval içinde sağ üst) */}
      <div
        onPointerDown={stopProp}
        onClick={stopProp}
        className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 max-w-[calc(100vw-16px)] sm:max-w-[440px]"
      >
        <div className="bg-[var(--bg-surface)] rounded-[4px] p-1.5 sm:p-2 space-y-1.5 sm:space-y-2">
          {/* Satır 1: Gezegen/Yerçekimi + Görünüm Anahtarları */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            <label className="sr-only" htmlFor="planet-gravity-select">
              Yerçekimi Seçimi
            </label>
            <select
              id="planet-gravity-select"
              value={String(assumptions.gravityMps2)}
              onChange={(e) =>
                onChangeAssumptions({
                  ...assumptions,
                  gravityMps2: parseFloat(e.target.value),
                })
              }
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-[4px] bg-[var(--bg-subtle)] text-[11px] sm:text-xs font-bold text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              {GRAVITY_PRESET_OPTIONS.map((opt) => (
                <option key={opt.id} value={String(opt.gravityMps2)}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleVectors}
              className={`hidden sm:flex h-9 px-2.5 rounded-[4px] text-xs font-bold items-center gap-1.5 cursor-pointer transition ${
                showVectors
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
              title="Kuvvet Vektörlerini Göster/Gizle"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 19L19 5m0 0h-8m8 0v8" />
              </svg>
              <span>Vektör</span>
            </button>

            <button
              type="button"
              onClick={onToggleValues}
              className={`hidden sm:flex h-9 px-2.5 rounded-[4px] text-xs font-bold items-center gap-1.5 cursor-pointer transition ${
                showValues
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <span>Değerler</span>
            </button>

            <button
              type="button"
              onClick={onToggleGrid}
              className={`hidden sm:block h-9 px-2.5 rounded-[4px] text-xs font-bold cursor-pointer transition ${
                showGrid
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Izgara
            </button>

            <button
              type="button"
              onClick={() => setShowAssumptionsDrawer((v) => !v)}
              aria-label="İhmaller ve Ortam Ayarları"
              className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-[4px] text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer transition ${
                showAssumptionsDrawer
                  ? 'bg-[var(--brand)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              <span className="sm:hidden">Ayarlar</span>
              <span className="hidden sm:inline">İhmaller</span>
            </button>
          </div>

          {/* Satır 2: Canlı Enerji ve Elektrik Telemetrisi */}
          {itemCount > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-[11.5px] font-bold text-[var(--text-secondary)] tabular-nums">
              <button
                type="button"
                onClick={() => setShowEnergyChart((v) => !v)}
                className={`px-2 py-0.5 rounded-[4px] inline-flex items-center gap-1 cursor-pointer transition ${
                  showEnergyChart
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
                title="Canlı Enerji Dönüşüm Grafiğini Aç/Kapat"
              >
                <PhysicsSymbol base="E" sub="toplam" />
                <span>= {totals.totalEnergyJ.toFixed(1)} J</span>
                <span className="text-[10px] opacity-75">{showEnergyChart ? '▴' : '▾'}</span>
              </button>

              {snapshot.electricity.components.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <span>I = {snapshot.electricity.circuitSummary.mainCurrentA.toFixed(2)} A</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--brand-light)]">
                    <PhysicsSymbol base="R" sub="eş" />
                    <span>= {snapshot.electricity.circuitSummary.equivalentResistanceOhm.toFixed(1)} Ω</span>
                  </span>
                  <button
                    type="button"
                    onClick={onToggleElectronFlow}
                    className="px-2 py-0.5 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[10.5px] font-extrabold text-[var(--text-primary)] cursor-pointer"
                  >
                    {electronFlowMode ? 'Akış: e⁻' : 'Akış: +I'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Canlı Enerji Dönüşümü Çubuk Grafiği */}
          {itemCount > 0 && showEnergyChart && (
            <div className="pt-2 bg-[var(--bg-subtle)] rounded-[4px] p-2 space-y-1 text-[10.5px] tabular-nums">
              <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[var(--text-muted)]">
                <span>Enerji Dönüşüm Dağılımı</span>
                <span>Sapma: {totals.maxConservationDriftJ.toFixed(3)} J</span>
              </div>
              <EnergyBarRow label={<PhysicsSymbol base="E" sub="p" />} value={totals.potentialEnergyJ} max={barRefMax} barColor="bg-sky-500" />
              <EnergyBarRow label={<PhysicsSymbol base="E" sub="k" />} value={totals.kineticEnergyJ} max={barRefMax} barColor="bg-blue-600" />
              <EnergyBarRow label={<PhysicsSymbol base="E" sub="yay" />} value={totals.springEnergyJ} max={barRefMax} barColor="bg-indigo-500" />
              <EnergyBarRow label={<PhysicsSymbol base="E" sub="ısı" />} value={totals.thermalEnergyJ} max={barRefMax} barColor="bg-orange-500" />
              {totals.electricalEnergyJ > 0 || totals.electricalPowerW > 0 ? (
                <EnergyBarRow label={<PhysicsSymbol base="E" sub="el" />} value={totals.electricalEnergyJ} max={barRefMax} barColor="bg-amber-400" />
              ) : null}
            </div>
          )}

          {/* İhmaller ve Mobil Görünüm Çekmecesi */}
          {showAssumptionsDrawer && (
            <div className="pt-1 space-y-2 text-xs">
              <div className="sm:hidden grid grid-cols-3 gap-1.5">
                <ToggleChip label="Vektör" checked={showVectors} onChange={onToggleVectors} />
                <ToggleChip label="Değer" checked={showValues} onChange={onToggleValues} />
                <ToggleChip label="Izgara" checked={showGrid} onChange={onToggleGrid} />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <ToggleChip
                  label="Sürtünmeyi İhmal Et"
                  checked={assumptions.ignoreFriction}
                  onChange={(v) => onChangeAssumptions({ ...assumptions, ignoreFriction: v })}
                />
                <ToggleChip
                  label="Makara Ağırlığı = 0"
                  checked={assumptions.ignorePulleyWeight}
                  onChange={(v) => onChangeAssumptions({ ...assumptions, ignorePulleyWeight: v })}
                />
                <ToggleChip
                  label="Hava Direnci = 0"
                  checked={assumptions.ignoreAirResistance}
                  onChange={(v) => onChangeAssumptions({ ...assumptions, ignoreAirResistance: v })}
                />
                <ToggleChip
                  label="Pil İç Direnci = 0"
                  checked={assumptions.ignoreInternalResistance}
                  onChange={(v) => onChangeAssumptions({ ...assumptions, ignoreInternalResistance: v })}
                />
              </div>

              <div className="flex items-center justify-between gap-2 bg-[var(--bg-subtle)] px-2.5 py-1.5 rounded-[4px]">
                <span className="font-bold text-[var(--text-secondary)] inline-flex items-center gap-1">
                  <span>Açık Hava</span>
                  <PhysicsSymbol base="P" sub="0" />
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min={40}
                    max={150}
                    step={2}
                    value={assumptions.atmosphericPressureKPa}
                    onChange={(e) =>
                      onChangeAssumptions({
                        ...assumptions,
                        atmosphericPressureKPa: parseFloat(e.target.value),
                      })
                    }
                    className="w-20 sm:w-24 accent-[#0284C7] cursor-pointer"
                  />
                  <span className="font-extrabold text-[var(--brand-light)] tabular-nums w-14 sm:w-16 text-right">
                    {assumptions.atmosphericPressureKPa} kPa
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. SOL ALT KAMERA BAR */}
      <div
        onPointerDown={stopProp}
        onClick={stopProp}
        className="absolute bottom-[60px] left-2 sm:bottom-4 sm:left-4 z-20 bg-[var(--bg-surface)] rounded-[4px] px-1.5 py-1 sm:px-2 sm:py-1.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[var(--text-secondary)]"
      >
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.5, Number((zoom - 0.1).toFixed(2))))}
          aria-label="Uzaklaştır"
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
        </button>
        <span className="min-w-[38px] sm:min-w-[44px] text-center font-extrabold tabular-nums text-[var(--text-primary)]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(2.0, Number((zoom + 0.1).toFixed(2))))}
          aria-label="Yakınlaştır"
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onCenterCamera}
          className="h-7 sm:h-9 px-2 sm:px-2.5 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[11px] sm:text-xs font-extrabold text-[var(--text-primary)] cursor-pointer ml-0.5 sm:ml-1"
        >
          Merkezle
        </button>
      </div>

      {/* 3. ALT ORTA OYNAT / DURAKLAT / ADIM / SIFIRLA ÇUBUĞU */}
      <div
        onPointerDown={stopProp}
        onClick={stopProp}
        className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 bg-[var(--bg-surface)] rounded-[4px] px-2 py-1 sm:px-2.5 sm:py-1.5 flex items-center gap-1 sm:gap-1.5 flex-nowrap overflow-x-auto max-w-[calc(100vw-16px)]"
      >
        <button
          type="button"
          onClick={onToggleRun}
          className={`h-9 sm:h-10 px-3 sm:px-4 rounded-[4px] text-[11px] sm:text-xs font-extrabold text-white flex items-center gap-1.5 sm:gap-2 cursor-pointer transition shrink-0 ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-700'
              : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)]'
          }`}
        >
          {isRunning ? (
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
          <span>{isRunning ? 'Duraklat' : 'Oynat'}</span>
        </button>

        <button
          type="button"
          onClick={onStepForward}
          className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[11px] sm:text-xs font-extrabold text-[var(--text-primary)] cursor-pointer tabular-nums shrink-0"
        >
          +0.1s
        </button>

        <button
          type="button"
          onClick={onReset}
          className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-[11px] sm:text-xs font-extrabold text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          Sıfırla
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1 bg-[var(--bg-subtle)] p-0.5 sm:p-1 rounded-[4px] shrink-0">
          {([0.2, 0.5, 1.0] as const).map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => onChangeSpeed(spd)}
              className={`h-7 sm:h-8 px-1.5 sm:px-2 rounded-[2px] text-[10.5px] sm:text-[11px] font-extrabold tabular-nums cursor-pointer ${
                speedMultiplier === spd
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {spd}×
            </button>
          ))}
        </div>

        {itemCount > 0 && (
          <button
            type="button"
            onClick={onClearWorkbench}
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-[4px] bg-[var(--danger-bg)] hover:bg-[var(--danger-hover)] text-[11px] sm:text-xs font-extrabold text-[var(--danger-text)] cursor-pointer shrink-0"
          >
            Temizle
          </button>
        )}
      </div>
    </>
  );
});

const EnergyBarRow: React.FC<{
  readonly label: React.ReactNode;
  readonly value: number;
  readonly max: number;
  readonly barColor: string;
}> = ({ label, value, max, barColor }) => {
  const pct = Math.min(100, Math.max(0, (value / Math.max(0.1, max)) * 100));
  return (
    <div className="flex items-center gap-2">
      <span className="w-8 font-bold text-[var(--text-secondary)]">{label}</span>
      <div className="flex-1 h-2.5 bg-[var(--bg-surface)] rounded-[2px] overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-[2px] transition-all duration-150`}
          style={{ width: `${pct.toFixed(1)}%` }}
        />
      </div>
      <span className="w-16 text-right font-bold text-[var(--text-primary)]">{value.toFixed(1)} J</span>
    </div>
  );
};

const ToggleChip: React.FC<{
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (v: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-[4px] text-[10.5px] sm:text-[11px] font-bold text-left flex items-center justify-between cursor-pointer ${
      checked
        ? 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)]'
        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
    }`}
  >
    <span className="truncate">{label}</span>
    <span className="ml-1 font-extrabold">{checked ? 'Açık' : 'Kapalı'}</span>
  </button>
);
