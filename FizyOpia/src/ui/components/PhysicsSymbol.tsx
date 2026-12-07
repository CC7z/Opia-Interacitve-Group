/**
 * @file PhysicsSymbol.tsx
 * @description Ham alt çizgi (`_`) yasağına uygun gerçek matematiksel tipografi bileşenleri.
 * - HTML tarafında `<sub>` ve `<sup>` etiketleri ile render eder.
 * - SVG tuval tarafında `<tspan dy="3.5" fontSize="0.72em">` alt simge ve dinamik genişlikli
 *   taşmasız `<SvgTelemetryPill />` bileşenini sağlar.
 */

import React from 'react';

export interface PhysicsSymbolProps {
  readonly base: string;
  readonly sub?: string;
  readonly sup?: string;
  readonly className?: string;
}

export const PhysicsSymbol: React.FC<PhysicsSymbolProps> = ({
  base,
  sub,
  sup,
  className = '',
}) => (
  <span className={`inline-flex items-baseline font-semibold ${className}`}>
    <span>{base}</span>
    {sub && (
      <sub className="text-[0.72em] leading-none ml-[0.5px] font-bold">
        {sub}
      </sub>
    )}
    {sup && (
      <sup className="text-[0.72em] leading-none ml-[0.5px] font-bold">
        {sup}
      </sup>
    )}
  </span>
);

export type SvgTextSegment =
  | { readonly text: string }
  | { readonly base: string; readonly sub?: string; readonly sup?: string };

/**
 * Alt/üst simge segmentlerini tek satır SVG `<text>` içinde hizalı biçimde çizer.
 */
export function estimateSegmentCharLength(
  segments: readonly SvgTextSegment[]
): number {
  let len = 0;
  for (const seg of segments) {
    if ('text' in seg) {
      len += seg.text.length;
    } else {
      len += seg.base.length + (seg.sub ? seg.sub.length * 0.72 : 0) + (seg.sup ? seg.sup.length * 0.72 : 0);
    }
  }
  return len;
}

export const SvgMathText: React.FC<{
  readonly segments: readonly SvgTextSegment[];
  readonly x?: number;
  readonly y?: number;
  readonly fontSize?: number;
  readonly fontWeight?: number | string;
  readonly fill?: string;
  readonly textAnchor?: 'start' | 'middle' | 'end';
}> = ({
  segments,
  x = 0,
  y = 0,
  fontSize = 14,
  fontWeight = 700,
  fill = '#0F172A',
  textAnchor = 'middle',
}) => {
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fontSize={fontSize}
      fontWeight={fontWeight}
      fill={fill}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {segments.map((seg, idx) => {
        if ('text' in seg) {
          return <tspan key={idx}>{seg.text}</tspan>;
        }
        return (
          <React.Fragment key={idx}>
            <tspan>{seg.base}</tspan>
            {seg.sub && (
              <tspan dy="3.8" fontSize="0.72em" fontWeight="700">
                {seg.sub}
              </tspan>
            )}
            {seg.sub && (
              <tspan dy="-3.8" fontSize="1em">
                {'\u200B'}
              </tspan>
            )}
            {seg.sup && (
              <tspan dy="-4.5" fontSize="0.72em" fontWeight="700">
                {seg.sup}
              </tspan>
            )}
            {seg.sup && (
              <tspan dy="4.5" fontSize="1em">
                {'\u200B'}
              </tspan>
            )}
          </React.Fragment>
        );
      })}
    </text>
  );
};

/**
 * Metin kesilmesini (`E_esneklik = 4.`) tamamen önleyen, genişliği otomatik
 * hesaplanan ve matematiksel alt simge destekli SVG bilgi etiketi.
 */
export const SvgTelemetryPill: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly segments: readonly SvgTextSegment[];
  readonly bg?: string;
  readonly border?: string;
  readonly color?: string;
}> = ({
  x,
  y,
  segments,
  bg = '#E5EEF7',
  color = '#0F172A',
}) => {
  const charUnits = estimateSegmentCharLength(segments);
  const pillWidth = Math.max(150, Math.ceil(charUnits * 8.9 + 36));
  const pillHeight = 34;

  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <rect
        x={-pillWidth / 2}
        y={-pillHeight / 2}
        width={pillWidth}
        height={pillHeight}
        rx="3"
        fill={bg}
        fillOpacity="0.95"
      />
      <SvgMathText
        segments={segments}
        x={0}
        y={4.5}
        fontSize={13.5}
        fontWeight={800}
        fill={color}
        textAnchor="middle"
      />
    </g>
  );
};
