/**
 * @file RightSidebar.tsx
 * @description 3 Sekmeli Sadeleştirilmiş Katlanabilir Biyoloji Kataloğu:
 * - Masaüstünde sağ sabit panel; tablette yan çekmece; telefonda alt çekmece (bottom sheet).
 */

import React, { useState } from 'react';
import {
  CATALOG_ITEMS,
  CatalogBadge,
  CatalogEntry,
  CatalogSvgIcon,
  CATEGORY_META,
} from './catalogData.js';
import { CatalogCategory } from './workbenchTypes.js';

interface RightSidebarProps {
  readonly isOpen: boolean;
  readonly onToggleOpen: () => void;
  readonly onAddEntry: (entry: CatalogEntry) => void;
}

const CATEGORY_ORDER: readonly CatalogCategory[] = [
  'ORGANISMS',
  'ORGANS',
  'GLASSWARE',
];

export const RightSidebar: React.FC<RightSidebarProps> = React.memo(({
  isOpen,
  onToggleOpen,
  onAddEntry,
}) => {
  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('ORGANISMS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const q = searchQuery.trim().toLowerCase();
  const visibleItems = q
    ? CATALOG_ITEMS.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          (item.badgeText?.toLowerCase().includes(q) ?? false) ||
          item.keywords.toLowerCase().includes(q)
      )
    : CATALOG_ITEMS.filter((item) => item.category === activeCategory);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        onClick={onToggleOpen}
        className="lg:hidden fixed inset-0 z-30 bg-slate-950/45"
        aria-hidden="true"
      />

      <aside
        className="fixed inset-x-0 bottom-0 h-[62dvh] md:inset-x-auto md:top-12 lg:top-auto md:right-0 md:bottom-0 md:h-auto md:w-[340px] lg:static lg:w-[360px] lg:h-full z-40 lg:z-30 bg-[var(--bg-surface)] flex flex-col shrink-0 select-none"
        style={{ contain: 'layout style' }}
      >
        {/* Üst Başlık */}
        <div className="px-4 py-2.5 flex items-center justify-between bg-[var(--bg-subtle)] shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[14px] sm:text-[15px] font-extrabold tracking-tight text-[var(--text-primary)]">
              Materyaller
            </span>
            <span className="text-[12px] sm:text-[13px] font-bold px-2 py-0.5 rounded-[2px] bg-[var(--brand-soft)] text-[var(--brand-soft-text)] tabular-nums">
              {CATALOG_ITEMS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Kataloğu Gizle"
            className="min-h-[36px] sm:min-h-[40px] px-3 rounded-[4px] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[13px] sm:text-[14px] font-bold text-[var(--text-secondary)] cursor-pointer"
          >
            Gizle
          </button>
        </div>

        {/* 3 Sekme */}
        <div className="grid grid-cols-3 bg-[var(--bg-subtle)] p-1 gap-1 shrink-0">
          {CATEGORY_ORDER.map((cat) => {
            const isActive = activeCategory === cat && !q;
            const count = CATALOG_ITEMS.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setSearchQuery('');
                }}
                className={`min-h-[42px] sm:min-h-[48px] px-2 rounded-[4px] text-center cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive
                    ? 'font-extrabold bg-[var(--brand)] text-white'
                    : 'font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span className="text-[13px] sm:text-[14px] leading-tight">{CATEGORY_META[cat].shortLabel}</span>
                <span className={`text-[11px] font-bold tabular-nums ${isActive ? 'text-emerald-200' : 'text-[var(--text-muted)]'}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Arama Kutusu */}
        <div className="p-2 sm:p-2.5 shrink-0">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Örnek, organ veya cihaz ara..."
            aria-label="Katalogda ara"
            className="w-full min-h-[40px] sm:min-h-[44px] rounded-[4px] bg-[var(--bg-subtle)] px-3 text-[13.5px] sm:text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>

        {/* Kart Izgarası */}
        <div className="flex-1 overflow-y-auto pt-1 pb-6 px-2.5 sm:px-3">
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {visibleItems.map((entry) => (
              <button
                key={entry.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/x-biyopia-catalog', entry.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => onAddEntry(entry)}
                className="catalog-card flex flex-col items-center justify-between rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-center cursor-pointer transition-colors"
              >
                <div className="w-full py-1 rounded-[4px] bg-[var(--bg-surface)] flex items-center justify-center">
                  <CatalogSvgIcon id={entry.id} />
                </div>
                <span className="text-[13px] sm:text-[14px] font-extrabold text-[var(--text-primary)] leading-snug break-words">
                  {entry.name}
                </span>
                <CatalogBadge entry={entry} />
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
});
