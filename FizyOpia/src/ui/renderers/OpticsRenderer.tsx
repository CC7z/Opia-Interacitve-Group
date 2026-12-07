/**
 * @file OpticsRenderer.tsx
 * @description 13 Optik aracının tamamı (odak noktası F işaretleri, ayna taramaları ve cam yansımaları ile).
 */

import React from 'react';
import { SvgTelemetryPill } from '../components/PhysicsSymbol.js';
import { PIXELS_PER_METER, RendererProps } from './MechanicsRenderer.js';

export const OpticsRenderer: React.FC<RendererProps> = React.memo(({
  item,
  isSelected,
  showValues,
  onPointerDownItem,
}) => {
  const pt = { x: item.x * PIXELS_PER_METER, y: -item.y * PIXELS_PER_METER };
  const strokeSel = isSelected ? '#0284C7' : '#1E293B';

  if (item.kind === 'LIGHT_SOURCE') {
    const col = item.colorHex ?? '#EF4444';
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x="-36" y="-18" width="56" height="36" rx="7" fill="#1E293B" stroke={isSelected ? '#38BDF8' : '#0F172A'} strokeWidth="2.8" />
        <rect x="-28" y="-12" width="32" height="6" rx="2" fill="#475569" />
        <circle cx="18" cy="0" r="8.5" fill={item.enabled !== false ? (col === '#FFFFFF' ? '#FEF08A' : col) : '#475569'} stroke="#FFFFFF" strokeWidth="1.5" />
        {showValues && (
          <g transform={`rotate(${item.angleDeg})`}>
            <SvgTelemetryPill x={0} y={44} segments={[{ text: `Açı: ${item.angleDeg}°` }]} />
          </g>
        )}
      </g>
    );
  }

  if (item.kind === 'PLANE_MIRROR') {
    const lenPx = (item.lengthM ?? 3) * PIXELS_PER_METER;
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x={-lenPx / 2} y="-6" width={lenPx} height="12" rx="3" fill="#E0F2FE" stroke={strokeSel} strokeWidth="2.5" />
        <line x1={-lenPx / 2} y1="-5" x2={lenPx / 2} y2="-5" stroke="#0284C7" strokeWidth="3.5" />
        {Array.from({ length: 8 }).map((_, i) => {
          const hx = -lenPx / 2 + 12 + i * ((lenPx - 24) / 7);
          return <line key={i} x1={hx} y1="6" x2={hx - 6} y2="13" stroke="#64748B" strokeWidth="1.6" />;
        })}
      </g>
    );
  }

  if (item.kind === 'SPHERICAL_MIRROR') {
    const hPx = (item.apertureHeight ?? 3.8) * PIXELS_PER_METER;
    const fPx = (item.focalLengthAbs ?? 2.5) * PIXELS_PER_METER;
    const isConcave = item.mirrorKind === 'CONCAVE';
    const curve = isConcave ? 24 : -24;

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {/* Asal eksen ve Odak (F) noktası */}
        <line x1={-fPx * 1.4} y1="0" x2={fPx * 1.4} y2="0" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
        <circle cx={isConcave ? fPx : -fPx} cy="0" r="4" fill="#DC2626" />
        <text x={isConcave ? fPx : -fPx} y="-8" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DC2626">F</text>

        <path
          d={`M 0 ${-hPx / 2} Q ${curve} 0 0 ${hPx / 2}`}
          fill="none"
          stroke={isSelected ? '#0284C7' : '#0284C7'}
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Ayna arka sırlama çizgileri */}
        {Array.from({ length: 7 }).map((_, i) => {
          const t = (i + 1) / 8;
          const mt = 1 - t;
          const bx = 2 * mt * t * curve;
          const by = mt * mt * (-hPx / 2) + 2 * mt * t * 0 + t * t * (hPx / 2);
          const dir = isConcave ? -1 : 1;
          return (
            <line
              key={i}
              x1={bx + dir * 3}
              y1={by}
              x2={bx + dir * 10}
              y2={by + 5}
              stroke="#64748B"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          );
        })}
        {showValues && (
          <g transform={`rotate(${item.angleDeg})`}>
            <SvgTelemetryPill
              x={0}
              y={hPx / 2 + 28}
              segments={[{ text: `f = ${isConcave ? '+' : '−'}${item.focalLengthAbs ?? 2.5} m` }]}
            />
          </g>
        )}
      </g>
    );
  }

  if (item.kind === 'LENS') {
    const hPx = (item.apertureHeight ?? 3.8) * PIXELS_PER_METER;
    const fPx = (item.focalLengthAbs ?? 2.5) * PIXELS_PER_METER;
    const isConv = item.lensKind !== 'DIVERGING';
    const dPath = isConv
      ? `M 0 ${-hPx / 2} Q 26 0 0 ${hPx / 2} Q -26 0 0 ${-hPx / 2} Z`
      : `M -15 ${-hPx / 2} L 15 ${-hPx / 2} Q 2 0 15 ${hPx / 2} L -15 ${hPx / 2} Q -2 0 -15 ${-hPx / 2} Z`;

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <line x1={-fPx * 1.3} y1="0" x2={fPx * 1.3} y2="0" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
        <circle cx={-fPx} cy="0" r="3.8" fill="#0284C7" />
        <circle cx={fPx} cy="0" r="3.8" fill="#0284C7" />
        <text x={-fPx} y="-8" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0284C7">F</text>
        <text x={fPx} y="-8" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0284C7">F</text>

        <path d={dPath} fill="#CCFBF1" fillOpacity="0.72" stroke={isSelected ? '#0284C7' : '#0D9488'} strokeWidth="2.8" />
        <line x1="-4" y1={-hPx * 0.32} x2="-4" y2={hPx * 0.32} stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
        {showValues && (
          <g transform={`rotate(${item.angleDeg})`}>
            <SvgTelemetryPill
              x={0}
              y={hPx / 2 + 28}
              segments={[{ text: `f = ${isConv ? '+' : '−'}${item.focalLengthAbs ?? 2.5} m` }]}
            />
          </g>
        )}
      </g>
    );
  }

  if (item.kind === 'REFRACTIVE_BLOCK') {
    const wPx = (item.prismBaseWidthM ?? 3.2) * PIXELS_PER_METER;
    const hPx = (item.prismHeightM ?? 2.8) * PIXELS_PER_METER;

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {item.shapeKind === 'SEMI_CYLINDER' ? (
          <path
            d={`M 0 ${-wPx / 2} A ${wPx / 2} ${wPx / 2} 0 0 1 0 ${wPx / 2} Z`}
            fill="#BAE6FD"
            fillOpacity="0.58"
            stroke={strokeSel}
            strokeWidth="2.8"
          />
        ) : item.shapeKind === 'RECTANGULAR_BLOCK' ? (
          <rect
            x={-wPx / 2}
            y={-hPx / 2}
            width={wPx}
            height={hPx}
            rx="4"
            fill="#BAE6FD"
            fillOpacity="0.58"
            stroke={strokeSel}
            strokeWidth="2.8"
          />
        ) : (
          <polygon
            points={`${-wPx / 2},${hPx / 2} ${wPx / 2},${hPx / 2} 0,${-hPx / 2}`}
            fill="#DBEAFE"
            fillOpacity="0.62"
            stroke={strokeSel}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        )}
        {showValues && (
          <g transform={`rotate(${item.angleDeg})`}>
            <SvgTelemetryPill x={0} y={hPx / 2 + 30} segments={[{ text: `n = ${item.refractiveIndex ?? 1.52}` }]} />
          </g>
        )}
      </g>
    );
  }

  if (item.kind === 'COLOR_FILTER' || item.kind === 'OPAQUE_SCREEN') {
    const hPx = (item.apertureHeight ?? 3.4) * PIXELS_PER_METER;
    const isFilter = item.kind === 'COLOR_FILTER';
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {isFilter ? (
          <rect
            x={-hPx / 2}
            y="-7"
            width={hPx}
            height="14"
            rx="4"
            fill={item.colorHex ?? '#EF4444'}
            fillOpacity="0.72"
            stroke={strokeSel}
            strokeWidth="2.2"
          />
        ) : item.slitMode === 'SINGLE_SLIT' ? (
          <g>
            <rect x={-hPx / 2} y="-5" width={hPx / 2 - 14} height="10" rx="2" fill="#334155" />
            <rect x="14" y="-5" width={hPx / 2 - 14} height="10" rx="2" fill="#334155" />
          </g>
        ) : item.slitMode === 'DOUBLE_SLIT' ? (
          <g>
            <rect x={-hPx / 2} y="-5" width={hPx / 2 - 36} height="10" rx="2" fill="#334155" />
            <rect x="-15" y="-5" width="30" height="10" rx="2" fill="#334155" />
            <rect x="36" y="-5" width={hPx / 2 - 36} height="10" rx="2" fill="#334155" />
          </g>
        ) : (
          <rect x={-hPx / 2} y="-6" width={hPx} height="12" rx="3" fill="#334155" stroke={strokeSel} strokeWidth="2" />
        )}
      </g>
    );
  }

  return null;
});
