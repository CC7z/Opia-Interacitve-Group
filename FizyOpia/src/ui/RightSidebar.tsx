/**
 * @file RightSidebar.tsx
 * @description 4 Ana Sekmeli (Mekanik, Basınç, Optik, Elektrik) Dinamik Katalog Paneli.
 * - Masaüstünde sağ sabit panel; tablette yan çekmece; telefonda alt çekmece (bottom sheet).
 */

import React, { useState } from 'react';
import {
  CATALOG_ITEMS,
  CatalogEntry,
  CatalogSvgIcon,
  DOMAIN_META,
} from './catalogData.js';
import { MainDomainTab } from './workbenchTypes.js';

export type CircuitPresetKind = 'SIMPLE' | 'SERIES' | 'PARALLEL';

interface RightSidebarProps {
  readonly isOpen: boolean;
  readonly isWireModeActive: boolean;
  readonly onToggleOpen: () => void;
  readonly onAddItemFromCatalog: (entry: CatalogEntry) => void;
  readonly onToggleWireMode: () => void;
  readonly onLoadCircuitPreset: (preset: CircuitPresetKind) => void;
}

const DOMAIN_ORDER: readonly MainDomainTab[] = [
  'MECHANICS',
  'PRESSURE',
  'OPTICS',
  'ELECTRICITY',
];

export const RightSidebar: React.FC<RightSidebarProps> = React.memo(({
  isOpen,
  isWireModeActive,
  onToggleOpen,
  onAddItemFromCatalog,
  onToggleWireMode,
  onLoadCircuitPreset,
}) => {
  const [activeDomain, setActiveDomain] = useState<MainDomainTab>('MECHANICS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const domainItems = CATALOG_ITEMS.filter((it) => it.domain === activeDomain);
  const q = searchQuery.trim().toLowerCase();
  const filteredItems = q
    ? CATALOG_ITEMS.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.badgeText.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
    : domainItems;

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Mobil ve tablet için arka plan kapatma katmanı */}
      <div
        onClick={onToggleOpen}
        className="lg:hidden fixed inset-0 z-30 bg-slate-950/45"
        aria-hidden="true"
      />

      <aside
        className="fixed inset-x-0 bottom-0 h-[62dvh] md:inset-x-auto md:top-12 lg:top-auto md:right-0 md:bottom-0 md:h-auto md:w-[340px] lg:static lg:w-[356px] lg:h-full z-40 lg:z-30 bg-[var(--bg-surface)] flex flex-col shrink-0 select-none"
        style={{ contain: 'layout style' }}
      >
        {/* Üst Başlık ve Kapatma Butonu */}
        <div className="px-3.5 py-2.5 flex items-center justify-between bg-[var(--bg-subtle)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold tracking-tight text-[var(--text-primary)]">
              Laboratuvar Araçları
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-[2px] bg-[var(--brand-soft)] text-[var(--brand-soft-text)] tabular-nums">
              {CATALOG_ITEMS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            title="Kataloğu Gizle"
            aria-label="Kataloğu Gizle"
            className="h-8 sm:h-9 px-2.5 rounded-[4px] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer flex items-center gap-1"
          >
            <span>Gizle</span>
          </button>
        </div>

        {/* 4 Ana Sekme: Mekanik | Basınç | Optik | Elektrik */}
        <div className="grid grid-cols-4 bg-[var(--bg-subtle)] text-[11px] shrink-0 p-1 gap-1">
          {DOMAIN_ORDER.map((tab) => {
            const isActive = activeDomain === tab;
            const count = CATALOG_ITEMS.filter((i) => i.domain === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveDomain(tab);
                  setSearchQuery('');
                }}
                className={`py-1.5 sm:py-2 px-1 rounded-[4px] text-center cursor-pointer flex flex-col items-center justify-center gap-0.5 transition ${
                  isActive
                    ? 'font-extrabold bg-[var(--brand)] text-white'
                    : 'font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span>{DOMAIN_META[tab].shortLabel}</span>
                <span className={`text-[10px] font-bold tabular-nums ${isActive ? 'text-sky-200' : 'text-[var(--text-muted)]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Arama Kutusu */}
        <div className="p-2 sm:p-2.5 shrink-0">
          <div className="w-full bg-[var(--bg-subtle)] rounded-[4px] px-3 py-1.5 flex items-center gap-2">
            <svg className="w-4 h-4 text-[var(--text-muted)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Araç veya kavram ara..."
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="w-6 h-6 rounded-[2px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Hazır Devre Şablonları + Kablo Çizme Kısayolu */}
        {activeDomain === 'ELECTRICITY' && (
          <div className="px-2.5 pb-2 space-y-1.5 shrink-0">
            <div className="bg-[var(--bg-subtle)] rounded-[4px] p-2">
              <div className="text-[10.5px] font-extrabold text-[var(--text-secondary)] mb-1.5">
                Hazır Devre Kur (Tek Tıkla)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onLoadCircuitPreset('SIMPLE')}
                  className="h-8 sm:h-9 px-1.5 rounded-[4px] bg-[var(--bg-surface)] hover:bg-[var(--brand-soft)] text-[11px] font-extrabold text-[var(--text-primary)] hover:text-[var(--brand-soft-text)] transition cursor-pointer"
                >
                  Basit Devre
                </button>
                <button
                  type="button"
                  onClick={() => onLoadCircuitPreset('SERIES')}
                  className="h-8 sm:h-9 px-1.5 rounded-[4px] bg-[var(--bg-surface)] hover:bg-[var(--brand-soft)] text-[11px] font-extrabold text-[var(--text-primary)] hover:text-[var(--brand-soft-text)] transition cursor-pointer"
                >
                  Seri Devre
                </button>
                <button
                  type="button"
                  onClick={() => onLoadCircuitPreset('PARALLEL')}
                  className="h-8 sm:h-9 px-1.5 rounded-[4px] bg-[var(--bg-surface)] hover:bg-[var(--brand-soft)] text-[11px] font-extrabold text-[var(--text-primary)] hover:text-[var(--brand-soft-text)] transition cursor-pointer"
                >
                  Paralel Devre
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleWireMode}
              className={`w-full min-h-[38px] px-3 py-1.5 rounded-[4px] text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                isWireModeActive
                  ? 'bg-[var(--brand)] text-white'
                  : 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 17c4-8 12 2 16-10" />
              </svg>
              <span>{isWireModeActive ? 'Kablo Bağlama Modu: AÇIK' : 'Kablo Bağla (Uçtan Uca)'}</span>
            </button>
          </div>
        )}

        {/* 2 Sütunlu Kart Izgarası */}
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 p-2.5 overflow-y-auto flex-1 content-start items-stretch">
          {filteredItems.map((entry) => (
            <div
              key={entry.id}
              draggable={!entry.isWireTool}
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-fizyopia-catalog', entry.id);
                e.dataTransfer.setData('text/plain', entry.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => {
                if (entry.isWireTool) {
                  onToggleWireMode();
                } else {
                  onAddItemFromCatalog(entry);
                }
              }}
              className="catalog-card bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] rounded-[4px] flex flex-col items-center justify-between transition cursor-grab active:cursor-grabbing group"
            >
              <div className="bg-[var(--bg-surface)] rounded-[4px] w-full h-12 sm:h-14 shrink-0 flex items-center justify-center p-1">
                <CatalogSvgIcon entry={entry} />
              </div>

              <div className="w-full text-[11px] sm:text-[11.5px] font-bold text-[var(--text-primary)] text-center leading-snug break-words px-0.5">
                {entry.name}
              </div>

              <span className="inline-flex items-center justify-center flex-wrap text-[9.5px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-[2px] bg-[var(--bg-surface)] text-[var(--text-secondary)] group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand-soft-text)] text-center leading-tight max-w-full">
                {entry.badgeNode ?? entry.badgeText}
              </span>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
});
