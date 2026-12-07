/**
 * @file SmartboardNumpad.tsx
 * @description Sayısal değer kapsüllerine dokunulduğunda açılan akıllı tahta numpad'i.
 */

import React, { useState } from 'react';
import { BioFormula } from './BioFormula.js';

interface SmartboardNumpadProps {
  readonly label: string;
  readonly unitFormula?: string;
  readonly unitText?: string;
  readonly initialValue: number;
  readonly min: number;
  readonly max: number;
  readonly onApply: (val: number) => void;
  readonly onClose: () => void;
}

export const SmartboardNumpad: React.FC<SmartboardNumpadProps> = ({
  label,
  unitFormula,
  unitText,
  initialValue,
  min,
  max,
  onApply,
  onClose,
}) => {
  const [buffer, setBuffer] = useState<string>(String(initialValue));
  const [isFresh, setIsFresh] = useState<boolean>(true);

  const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

  const handleDigit = (ch: string) => {
    setBuffer((prev) => {
      const base = isFresh ? '' : prev;
      if (ch === '.' && base.includes('.')) return prev;
      if (ch === '-' && base.length === 0) return '-';
      if (ch === '-') return prev;
      return base === '0' && ch !== '.' ? ch : base + ch;
    });
    setIsFresh(false);
  };

  const handleBackspace = () => {
    setBuffer((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    setIsFresh(false);
  };

  const handleConfirm = () => {
    const parsed = parseFloat(buffer);
    if (Number.isFinite(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onApply(Number(clamped.toFixed(2)));
    }
    onClose();
  };

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.'];

  return (
    <div
      onPointerDown={stopProp}
      className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
    >
      <div className="w-[min(312px,calc(100vw-24px))] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[4px] p-4 select-none">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[11px] font-bold text-[var(--brand-accent)]">Değer Girişi</div>
            <div className="text-sm font-extrabold text-[var(--text-primary)]">{label}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-w-[44px] min-h-[44px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="bg-[var(--bg-subtle)] rounded-[4px] px-3.5 py-2.5 mb-3 flex items-baseline justify-between">
          <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
            [{min} / {max}]
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {buffer}
            </span>
            {unitFormula ? (
              <span className="text-xs font-bold text-[var(--brand-accent)]">
                <BioFormula formula={unitFormula} />
              </span>
            ) : unitText ? (
              <span className="text-xs font-bold text-[var(--brand-accent)]">{unitText}</span>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleDigit(k)}
              className="min-h-[48px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-lg font-extrabold text-[var(--text-primary)] tabular-nums cursor-pointer"
            >
              {k}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleBackspace}
            className="min-h-[48px] rounded-[4px] bg-[var(--warn-bg)] text-[var(--warn-text)] font-extrabold text-sm cursor-pointer"
          >
            Geri Sil
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[48px] rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-extrabold text-sm cursor-pointer"
          >
            Uygula
          </button>
        </div>
      </div>
    </div>
  );
};
