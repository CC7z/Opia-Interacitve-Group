import React, { useState } from 'react';
import logoDark from '../assets/logo-dark.png';
import logoLight from '../assets/logo-light.png';
import { usePerformanceGovernor } from '../engines/performanceGovernor';
import { useTheme } from './useTheme';
import { WorkbenchCanvas, type WorkbenchMode } from './WorkbenchCanvas';

const MODE_TABS: Array<{ id: WorkbenchMode; label: string; shortLabel: string }> = [
  { id: '2d', label: '2B İnşa ve Öklid', shortLabel: '2B Öklid' },
  { id: '3d', label: '3B Cisimler ve Açınım', shortLabel: '3B Açınım' },
  { id: 'desmos', label: 'Fonksiyon ve Grafik', shortLabel: 'Grafik' },
];

const PERF_LABEL: Record<'HIGH' | 'BALANCED' | 'LOW', string> = {
  HIGH: 'Yüksek',
  BALANCED: 'Dengeli',
  LOW: 'Tasarruf',
};

export function App(): React.ReactElement {
  const [mode, setMode] = useState<WorkbenchMode>('3d');
  const [showMeasurements, setShowMeasurements] = useState<boolean>(true);
  const [clearSignal, setClearSignal] = useState<number>(0);

  const { theme, toggleTheme } = useTheme();
  const perf = usePerformanceGovernor(1);
  const activeIndex = MODE_TABS.findIndex((t) => t.id === mode);

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Üst Başlık ve Segmented Slider */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 bg-[var(--bg-surface)] px-2.5 py-2 lg:h-[64px] lg:flex-nowrap lg:px-5 lg:py-0">
        {/* Sol: GeOpia Logosu */}
        <div className="flex items-center gap-2 order-1">
          <img
            src={theme === 'dark' ? logoDark : logoLight}
            alt="GeOpia"
            className="h-7 sm:h-8 lg:h-9 w-auto object-contain select-none"
            draggable={false}
          />
        </div>

        {/* Orta: Kaydırmalı Segmented Slider (Sıfır Çerçeve, Kırmızı Vurgu) */}
        <nav
          aria-label="Çalışma Modu Seçici"
          className="relative order-3 lg:order-2 grid grid-cols-3 rounded-[4px] bg-[var(--bg-subtle)] p-1 w-full lg:w-[540px] xl:w-[590px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(33.3333%-2.66px)] rounded-[4px] bg-[var(--brand)] transition-transform duration-200 ease-out"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {MODE_TABS.map((tab) => {
            const isActive = tab.id === mode;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`relative z-10 flex h-8 sm:h-9 lg:h-10 cursor-pointer items-center justify-center rounded-[4px] px-1.5 sm:px-3 text-[12px] sm:text-[13px] lg:text-[14px] font-bold transition-colors truncate ${
                  isActive
                    ? 'text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sağ: Performans, Tema, Ölçüler, Temizle */}
        <div className="flex items-center gap-1.5 sm:gap-2 order-2 lg:order-3">
          <button
            type="button"
            onClick={perf.cycleMode}
            title="Performans modunu değiştir"
            className="flex h-8 sm:h-9 lg:h-10 cursor-pointer items-center rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-[13px] font-bold text-[var(--text-secondary)] tabular-nums"
          >
            <span className="sm:hidden">{PERF_LABEL[perf.tier]}</span>
            <span className="hidden sm:inline">
              Perf: {perf.mode === 'AUTO' ? `Oto (${PERF_LABEL[perf.tier]})` : PERF_LABEL[perf.tier]}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 sm:h-9 lg:h-10 cursor-pointer items-center rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-[13px] font-bold text-[var(--text-primary)]"
          >
            {theme === 'dark' ? 'Aydınlık' : 'Karanlık'}
          </button>

          <button
            type="button"
            onClick={() => setShowMeasurements((prev) => !prev)}
            className={`flex h-8 sm:h-9 lg:h-10 cursor-pointer items-center gap-1.5 rounded-[4px] px-2 sm:px-3.5 text-[11px] sm:text-[13px] lg:text-[14px] font-bold transition-colors ${
              showMeasurements
                ? 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <span
              className={`inline-block h-2 w-2 rounded-[2px] ${
                showMeasurements ? 'bg-[var(--brand)]' : 'bg-[var(--text-muted)]'
              }`}
            />
            <span className="sm:hidden">Ölçü</span>
            <span className="hidden sm:inline">{showMeasurements ? 'Ölçüleri Gizle' : 'Ölçüleri Göster'}</span>
          </button>

          <button
            type="button"
            onClick={() => setClearSignal((c) => c + 1)}
            className="flex h-8 sm:h-9 lg:h-10 cursor-pointer items-center rounded-[4px] bg-[var(--brand-soft)] hover:bg-[var(--bg-hover)] px-2 sm:px-3.5 text-[11px] sm:text-[13px] lg:text-[14px] font-bold text-[var(--brand-soft-text)] transition-colors"
          >
            Temizle
          </button>
        </div>
      </header>

      {/* Tek Geniş Çalışma Alanı */}
      <WorkbenchCanvas
        mode={mode}
        showMeasurements={showMeasurements}
        clearSignal={clearSignal}
        theme={theme}
        perf={perf}
      />
    </div>
  );
}

export default App;
