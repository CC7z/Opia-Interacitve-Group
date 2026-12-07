/**
 * @file BioToolBelt.tsx
 * @description Akıllı tahta ve mobil uyumlu Alt El Aleti Kemeri:
 * - Dar ekranlarda yatay kaydırılabilir, kimyasal seçici sarmalanabilir yapı.
 */

import React, { useState } from 'react';
import {
  DROPPER_REAGENTS,
  DropperReagentId,
  ToolId,
} from '../workbenchTypes.js';

interface BioToolBeltProps {
  readonly activeTool: ToolId;
  readonly activeReagent: DropperReagentId;
  readonly showLabels: boolean;
  readonly stopwatchMs: number;
  readonly stopwatchRunning: boolean;
  readonly onSelectTool: (tool: ToolId) => void;
  readonly onSelectReagent: (reagent: DropperReagentId) => void;
  readonly onToggleLabels: () => void;
  readonly onToggleStopwatch: () => void;
  readonly onResetStopwatch: () => void;
}

const TOOL_SPECS: ReadonlyArray<{ id: ToolId; label: string }> = [
  { id: 'SELECT', label: 'Seç' },
  { id: 'SCALPEL', label: 'Neşter' },
  { id: 'FORCEPS', label: 'Pens' },
  { id: 'SYRINGE', label: 'Şırınga' },
  { id: 'MORTAR', label: 'Havan' },
  { id: 'HEATER', label: 'Isıtıcı' },
  { id: 'DROPPER', label: 'Damlalık' },
];

const ToolIcon: React.FC<{ id: ToolId; reagentColor?: string }> = ({
  id,
  reagentColor = '#15803D',
}) => {
  switch (id) {
    case 'SELECT':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M5 3l14 9-6 1.5L10 20 5 3z" strokeLinejoin="round" />
        </svg>
      );
    case 'SCALPEL':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M19 4L9 14l-4 5 5-4L20 5z" strokeLinejoin="round" />
        </svg>
      );
    case 'FORCEPS':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M18 4L8 16M20 6L10 18M8 16l-3 4 5-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'SYRINGE':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M18 3l3 3M19.5 4.5L16 8M14 6l4 4-8 8-4-4 8-8zM6 18l-3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'MORTAR':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M5 11c0 5 3 8 7 8s7-3 7-8H5zM13 11l5-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'HEATER':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M12 3c2 3 4 5 4 8a4 4 0 11-8 0c0-2 1-4 4-8z" strokeLinejoin="round" />
          <path d="M5 19h14" strokeLinecap="round" />
        </svg>
      );
    case 'DROPPER':
      return (
        <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
          <path d="M16 3l5 5-2 2-5-5 2-2z" strokeLinejoin="round" />
          <path d="M14 5L6 13v4h4l8-8" strokeLinejoin="round" />
          <circle cx="5" cy="20" r="2.2" fill={reagentColor} stroke="none" />
        </svg>
      );
  }
};

export const BioToolBelt: React.FC<BioToolBeltProps> = React.memo(({
  activeTool,
  activeReagent,
  showLabels,
  stopwatchMs,
  stopwatchRunning,
  onSelectTool,
  onSelectReagent,
  onToggleLabels,
  onToggleStopwatch,
  onResetStopwatch,
}) => {
  const [reagentMenuOpen, setReagentMenuOpen] = useState(false);

  const selectedReagentMeta =
    DROPPER_REAGENTS.find((r) => r.id === activeReagent) ?? DROPPER_REAGENTS[2];

  const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div
      onPointerDown={stopProp}
      className="pointer-events-auto relative z-30 flex flex-col items-center select-none max-w-[calc(100vw-12px)]"
    >
      {/* 5 Temel Kimyasal Seçici */}
      {reagentMenuOpen && (
        <div
          data-chemical-picker="true"
          className="mb-2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-[4px] bg-[var(--bg-surface)] px-2 py-2 max-w-[calc(100vw-16px)]"
        >
          {DROPPER_REAGENTS.map((r) => {
            const isSelected = r.id === activeReagent;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onSelectReagent(r.id);
                  onSelectTool('DROPPER');
                  setReagentMenuOpen(false);
                }}
                className={`min-h-[42px] sm:min-h-[48px] min-w-[104px] sm:min-w-[118px] rounded-[4px] px-2.5 sm:px-3 py-1 flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
                  isSelected
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: r.colorHex }}
                />
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-[12.5px] sm:text-[14px] font-extrabold">{r.labelTr}</span>
                  <span className={`text-[11px] font-bold tabular-nums ${isSelected ? 'text-emerald-200' : 'text-[var(--text-muted)]'}`}>
                    {r.phLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Alet Kemeri (Mobilde yatay kaydırmalı, taşmaz) */}
      <div className="flex flex-nowrap items-center justify-start sm:justify-center gap-1 sm:gap-1.5 rounded-[4px] bg-[var(--bg-surface)] px-2 py-1.5 sm:px-2.5 sm:py-2 overflow-x-auto max-w-full">
        <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5 shrink-0" role="toolbar" aria-label="El Aleti Kemeri">
          {TOOL_SPECS.map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  if (tool.id === 'DROPPER') {
                    if (activeTool === 'DROPPER') {
                      setReagentMenuOpen((prev) => !prev);
                    } else {
                      onSelectTool('DROPPER');
                      setReagentMenuOpen(true);
                    }
                  } else {
                    setReagentMenuOpen(false);
                    onSelectTool(tool.id);
                  }
                }}
                className={`min-h-[42px] sm:min-h-[48px] min-w-[54px] sm:min-w-[66px] rounded-[4px] px-2 sm:px-2.5 py-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors shrink-0 ${
                  isActive
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <ToolIcon id={tool.id} reagentColor={selectedReagentMeta.colorHex} />
                <span className="text-[11.5px] sm:text-[14px] font-bold leading-none whitespace-nowrap">
                  {tool.id === 'DROPPER' ? selectedReagentMeta.labelTr : tool.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Kronometre (ms) */}
        <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5 rounded-[4px] bg-[var(--bg-subtle)] px-1.5 sm:px-2 py-1 shrink-0 ml-0.5 sm:ml-1">
          <span className="px-1 sm:px-1.5 font-mono text-[12px] sm:text-[14px] font-extrabold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
            {Math.round(stopwatchMs)} ms
          </span>
          <button
            type="button"
            onClick={onToggleStopwatch}
            className={`min-h-[36px] sm:min-h-[40px] min-w-[50px] sm:min-w-[58px] rounded-[4px] px-2 sm:px-2.5 text-[12px] sm:text-[14px] font-bold cursor-pointer shrink-0 ${
              stopwatchRunning
                ? 'bg-amber-600 text-white'
                : 'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]'
            }`}
          >
            {stopwatchRunning ? 'Dur' : 'Başlat'}
          </button>
          <button
            type="button"
            onClick={onResetStopwatch}
            className="min-h-[36px] sm:min-h-[40px] min-w-[34px] sm:min-w-[40px] rounded-[4px] bg-[var(--bg-surface)] px-2 text-[12px] sm:text-[14px] font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer shrink-0"
          >
            0
          </button>
        </div>

        {/* Anatomik Etiketler Anahtarı */}
        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          className={`min-h-[42px] sm:min-h-[48px] rounded-[4px] px-2.5 sm:px-3 text-[12px] sm:text-[14px] font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            showLabels
              ? 'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          {showLabels ? 'Etiket Gizle' : 'Etiket Göster'}
        </button>
      </div>
    </div>
  );
});
