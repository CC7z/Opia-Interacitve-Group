/**
 * @file SmartboardNumpad.tsx
 * @description Yalnızca sayısal değer kapsülüne dokunulduğunda açılan,
 * sistem klavyesi tetiklemeyen >=48x48px tuşlu kompakt akıllı tahta numpad'i.
 */

import React, { useState } from 'react';

interface SmartboardNumpadProps {
  readonly label: string;
  readonly unit: string;
  readonly initialValue: number;
  readonly min: number;
  readonly max: number;
  readonly onApply: (val: number) => void;
  readonly onClose: () => void;
}

export const SmartboardNumpad: React.FC<SmartboardNumpadProps> = ({
  label,
  unit,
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
      onApply(Number(clamped.toFixed(3)));
    }
    onClose();
  };

  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0'];

  return (
    <div
      onPointerDown={stopProp}
      onClick={stopProp}
      className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4"
    >
      <div className="w-[min(300px,calc(100vw-24px))] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[4px] p-4 select-none">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[11px] font-bold text-[var(--brand-light)]">Değer Girişi</div>
            <div className="text-sm font-extrabold text-[var(--text-primary)]">{label}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-10 h-10 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Ekran */}
        <div className="bg-[var(--bg-subtle)] rounded-[4px] px-3.5 py-2.5 mb-3 flex items-baseline justify-between">
          <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
            [{min} / {max}]
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {buffer}
            </span>
            {unit && <span className="text-xs font-bold text-[var(--brand-light)]">{unit}</span>}
          </div>
        </div>

        {/* 48x48+ Tuş Takımı */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleDigit(k)}
              className="h-12 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-lg font-extrabold text-[var(--text-primary)] tabular-nums cursor-pointer transition"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Geri sil"
            className="h-12 rounded-[4px] bg-[var(--warn-bg)] text-[var(--warn-text)] font-extrabold text-sm cursor-pointer flex items-center justify-center"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414-6.414a2 2 0 011.414-.586H19a2 2 0 012 2v10a2 2 0 01-2 2h-8.172a2 2 0 01-1.414-.586L3 12z" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setBuffer('0');
              setIsFresh(true);
            }}
            className="h-12 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] text-xs font-extrabold text-[var(--text-secondary)] cursor-pointer"
          >
            Temizle (C)
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="h-12 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-xs font-extrabold text-white cursor-pointer"
          >
            Uygula
          </button>
        </div>
      </div>
    </div>
  );
};
