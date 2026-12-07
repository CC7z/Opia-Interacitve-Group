/**
 * @file MechanicsRenderer.tsx
 * @description 20 Mekanik & Enerji aracının tamamı için PhET kalitesinde animasyonlu SVG çizici.
 * - Vektör etiketleri beyaz hale (halo) ve ok ucu ötesi konumlandırma ile çakışmasız çizilir.
 * - Döner makineler gerçek dişli/kasnak/çıkrık/vida geometrileriyle orantılı döner.
 */

import React from 'react';
import { WorldStateSnapshot } from '../../core/PhysicsWorld.js';
import { IFreeBodyForceVector } from '../../engines/mechanics/machines.js';
import { SvgTelemetryPill, SvgTextSegment } from '../components/PhysicsSymbol.js';
import { WorkbenchItem } from '../workbenchTypes.js';

export const PIXELS_PER_METER = 48;

const VECTOR_COLORS: Record<string, string> = {
  G: '#2563EB',
  G_x: '#3B82F6',
  G_y: '#60A5FA',
  N: '#7C3AED',
  F_friction: '#EA580C',
  F_ext: '#0D9488',
  F_spring: '#9333EA',
  F_buoyancy: '#0284C7',
  T: '#16A34A',
  F_net: '#DC2626',
};

export interface RendererProps {
  readonly item: WorkbenchItem;
  readonly items: readonly WorkbenchItem[];
  readonly snapshot: WorldStateSnapshot;
  readonly isSelected: boolean;
  readonly showVectors: boolean;
  readonly showValues: boolean;
  readonly visualTimeS?: number;
  readonly onPointerDownItem: (e: React.PointerEvent<SVGGElement>, item: WorkbenchItem) => void;
}

export const ForceVectorArrow: React.FC<{
  readonly originX: number;
  readonly originY: number;
  readonly vector: IFreeBodyForceVector;
}> = ({ originX, originY, vector }) => {
  const mag = Math.hypot(vector.vector.x, vector.vector.y);
  if (mag < 0.05) return null;
  const maxPx = 104;
  const lenPx = Math.min(maxPx, Math.max(28, mag * 2.0));
  const ux = vector.vector.x / mag;
  const uy = -vector.vector.y / mag;
  const endX = originX + ux * lenPx;
  const endY = originY + uy * lenPx;
  const color = VECTOR_COLORS[vector.name] ?? '#0F172A';

  return (
    <g className="pointer-events-none">
      <line
        x1={originX}
        y1={originY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth="3"
        markerEnd={`url(#arrow_${vector.name})`}
      />
      <text
        x={endX + ux * 20}
        y={endY + uy * 20 + 4}
        fontSize="11.5"
        fontWeight="800"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="4"
        paintOrder="stroke"
        textAnchor="middle"
      >
        {vector.magnitudeN} N
      </text>
    </g>
  );
};

function buildGearPath(outerR: number, teeth: number): string {
  const innerR = outerR * 0.82;
  const n = Math.max(8, Math.min(28, Math.round(teeth)));
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 0.22) / n) * Math.PI * 2;
    const a2 = ((i + 0.48) / n) * Math.PI * 2;
    const a3 = ((i + 0.72) / n) * Math.PI * 2;
    const p0 = `${(Math.cos(a0) * innerR).toFixed(1)},${(Math.sin(a0) * innerR).toFixed(1)}`;
    const p1 = `${(Math.cos(a1) * outerR).toFixed(1)},${(Math.sin(a1) * outerR).toFixed(1)}`;
    const p2 = `${(Math.cos(a2) * outerR).toFixed(1)},${(Math.sin(a2) * outerR).toFixed(1)}`;
    const p3 = `${(Math.cos(a3) * innerR).toFixed(1)},${(Math.sin(a3) * innerR).toFixed(1)}`;
    pts.push(i === 0 ? `M ${p0}` : `L ${p0}`, `L ${p1}`, `L ${p2}`, `L ${p3}`);
  }
  return `${pts.join(' ')} Z`;
}

function buildSpringCoilPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  coils: number,
  amplitude: number
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = 12;
  const bodyLen = Math.max(10, len - lead * 2);
  const pts: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];
  const startX = x1 + ux * lead;
  const startY = y1 + uy * lead;
  pts.push(`L ${startX.toFixed(1)} ${startY.toFixed(1)}`);

  const steps = coils * 2;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const side = i % 2 === 1 ? amplitude : -amplitude;
    const px = startX + ux * (t * bodyLen) + nx * side;
    const py = startY + uy * (t * bodyLen) + ny * side;
    pts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  const endBodyX = startX + ux * bodyLen;
  const endBodyY = startY + uy * bodyLen;
  pts.push(`L ${endBodyX.toFixed(1)} ${endBodyY.toFixed(1)}`);
  pts.push(`L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  return pts.join(' ');
}

export const MechanicsRenderer: React.FC<RendererProps> = React.memo(({
  item,
  snapshot,
  isSelected,
  showVectors,
  showValues,
  onPointerDownItem,
}) => {
  const pt = { x: item.x * PIXELS_PER_METER, y: -item.y * PIXELS_PER_METER };

  // 1. MAKARA & PALANGA
  if (item.kind === 'PULLEY') {
    const pSnap = snapshot.mechanics.pulleys.find((p) => p.id === item.id);
    if (!pSnap) return null;

    const fixedCnt = item.fixedPulleyCount ?? (item.pulleyType === 'FIXED_PULLEY' ? 1 : 0);
    const movableCnt = item.movablePulleyCount ?? (item.pulleyType === 'FIXED_PULLEY' ? 0 : 1);
    const liftPx = Math.min(54, pSnap.loadElevationDeltaM * 42);
    const pullPx = Math.min(68, pSnap.ropePullDistanceM * 30);
    const movY = 26 - liftPx;
    const strokeSel = isSelected ? '#0284C7' : '#334155';
    const pulleySpinDeg = pSnap.ropePullDistanceM * 160;

    const segments: SvgTextSegment[] = [
      { base: 'F', sub: 'kuvvet' },
      { text: ` = ${pSnap.equilibriumEffortForceN} N  |  n = ${pSnap.supportingRopeStrands}` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x="-70" y="-105" width="140" height="10" rx="4" fill="#334155" />
        {/* Taşıyıcı ipler */}
        <line x1="-22" y1="-95" x2="-22" y2={movY} stroke="#475569" strokeWidth="2.5" />
        <line x1="22" y1="-95" x2="22" y2={movY} stroke="#475569" strokeWidth="2.5" />
        {/* Çekilen ip ucu */}
        <line x1="26" y1="-64" x2="54" y2={20 + pullPx} stroke="#EA580C" strokeWidth="3" />
        <circle cx="54" cy={20 + pullPx} r="7" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />

        {/* Sabit makaralar */}
        {Array.from({ length: Math.max(1, fixedCnt) }).map((_, idx) => (
          <g key={`f_${idx}`} transform={`translate(0, ${-68 + idx * 18})`}>
            <line x1="0" y1="-27" x2="0" y2="0" stroke="#475569" strokeWidth="3" />
            <g transform={`rotate(${pulleySpinDeg})`}>
              <circle cx="0" cy="0" r="22" fill="#E2E8F0" stroke={strokeSel} strokeWidth="3" />
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#94A3B8" strokeWidth="1.6" />
              <line x1="0" y1="-18" x2="0" y2="18" stroke="#94A3B8" strokeWidth="1.6" />
            </g>
            <circle cx="0" cy="0" r="5" fill="#1E293B" />
          </g>
        ))}

        {/* Hareketli makaralar */}
        {Array.from({ length: movableCnt }).map((_, idx) => (
          <g key={`m_${idx}`} transform={`translate(0, ${movY + idx * 18})`}>
            <g transform={`rotate(${-pulleySpinDeg * 0.7})`}>
              <circle cx="0" cy="0" r="20" fill="#CCFBF1" stroke="#0D9488" strokeWidth="3" />
              <line x1="-16" y1="0" x2="16" y2="0" stroke="#0284C7" strokeOpacity="0.4" strokeWidth="1.6" />
            </g>
            <circle cx="0" cy="0" r="4.5" fill="#1E293B" />
          </g>
        ))}

        {/* Asılı yük */}
        <g transform={`translate(0, ${movY + movableCnt * 18 + 24})`}>
          <line x1="0" y1="-24" x2="0" y2="0" stroke="#334155" strokeWidth="2.5" />
          <rect x="-28" y="0" width="56" height="36" rx="6" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
          <text x="0" y="23" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#FFFFFF">
            {pSnap.loadMassKg} kg
          </text>
        </g>

        {showVectors &&
          pSnap.freeBodyDiagram.map((vec, i) => (
            <ForceVectorArrow key={i} originX={0} originY={movY + movableCnt * 18 + 42} vector={vec} />
          ))}

        {showValues && (
          <SvgTelemetryPill
            x={0}
            y={movY + movableCnt * 18 + (showVectors ? 168 : 96)}
            segments={segments}
            border={isSelected ? '#0284C7' : '#CBD5E1'}
          />
        )}
      </g>
    );
  }

  // 2. EĞİK DÜZLEM
  if (item.kind === 'INCLINED_PLANE') {
    const inc = snapshot.mechanics.inclinedPlanes.find((ip) => ip.id === item.id);
    if (!inc) return null;

    const topSvg = {
      x: inc.topPoint.x * PIXELS_PER_METER,
      y: -inc.topPoint.y * PIXELS_PER_METER,
    };
    const botSvg = {
      x: inc.bottomPoint.x * PIXELS_PER_METER,
      y: -inc.bottomPoint.y * PIXELS_PER_METER,
    };
    const boxSvg = {
      x: inc.positionWorld.x * PIXELS_PER_METER,
      y: -inc.positionWorld.y * PIXELS_PER_METER,
    };
    const rad = (inc.angleDeg * Math.PI) / 180;
    const vecOriginX = boxSvg.x + Math.sin(rad) * 16;
    const vecOriginY = boxSvg.y - Math.cos(rad) * 16;

    const segments: SvgTextSegment[] = [
      { text: `θ = ${inc.angleDeg}°  |  ` },
      { base: 'v' },
      { text: ` = ${inc.velocityScalarMps.toFixed(1)} m/s  |  ` },
      { base: 'a' },
      { text: ` = ${inc.accelerationScalarMps2.toFixed(2)} m/s²` },
    ];

    return (
      <g onPointerDown={(e) => onPointerDownItem(e, item)} className="cursor-grab active:cursor-grabbing">
        <polygon
          points={`${topSvg.x},${botSvg.y} ${botSvg.x},${botSvg.y} ${topSvg.x},${topSvg.y}`}
          fill="#CCFBF1"
          fillOpacity="0.55"
          stroke={isSelected ? '#0284C7' : '#0D9488'}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Açı yayı */}
        <path
          d={`M ${botSvg.x - 36} ${botSvg.y} A 36 36 0 0 1 ${botSvg.x - 36 * Math.cos(rad)} ${botSvg.y - 36 * Math.sin(rad)}`}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2"
        />
        <g transform={`translate(${boxSvg.x}, ${boxSvg.y}) rotate(${inc.angleDeg})`}>
          <rect x="-22" y="-32" width="44" height="32" rx="5" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <text x="0" y="-11" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
            {inc.massKg} kg
          </text>
        </g>

        {showVectors &&
          inc.freeBodyDiagram.map((vec, i) => (
            <ForceVectorArrow key={i} originX={vecOriginX} originY={vecOriginY} vector={vec} />
          ))}

        {showValues && (
          <SvgTelemetryPill
            x={(topSvg.x + botSvg.x) / 2}
            y={botSvg.y + 42}
            segments={segments}
            border={isSelected ? '#0284C7' : '#CBD5E1'}
          />
        )}
      </g>
    );
  }

  // 3. ESNEK YAY (HOOKE YASASI)
  if (item.kind === 'SPRING') {
    const sSnap = snapshot.mechanics.springs.find((sp) => sp.id === item.id);
    if (!sSnap) return null;

    const stretchPx = Math.max(-35, Math.min(95, sSnap.displacementM * 68));
    const eqPx = Math.max(-35, Math.min(95, sSnap.equilibriumDisplacementM * 68));
    const segments: SvgTextSegment[] = [
      { base: 'F', sub: 'yay' },
      { text: ` = ${sSnap.restoringForceN.toFixed(1)} N  |  ` },
      { base: 'E', sub: 'yay' },
      { text: ` = ${sSnap.elasticPotentialEnergyJ.toFixed(2)} J  |  Δx = ${sSnap.displacementM.toFixed(2)} m` },
    ];

    if (sSnap.orientation === 'HORIZONTAL') {
      const massLeft = 26 + stretchPx;
      const springD = buildSpringCoilPath(-98, 10, massLeft, 10, 9, 13);
      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <rect x="-110" y="-42" width="12" height="84" rx="3" fill="#334155" />
          <line x1="-110" y1="42" x2="145" y2="42" stroke="#94A3B8" strokeWidth="3" />
          <line x1="26" y1="-22" x2="26" y2="42" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d={springD} fill="none" stroke="#9333EA" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
          <rect x={massLeft} y="-14" width="60" height="54" rx="7" fill="#0284C7" stroke={isSelected ? '#38BDF8' : '#0F172A'} strokeWidth="2.5" />
          <text x={massLeft + 30} y="18" textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
            {sSnap.attachedMassKg} kg
          </text>
          {showVectors && Math.abs(sSnap.restoringForceN) > 0.5 && (
            <ForceVectorArrow
              originX={massLeft + 30}
              originY={12}
              vector={{
                name: 'F_spring',
                label: 'Fyay',
                vector: { x: sSnap.restoringForceN, y: 0 },
                magnitudeN: Number(Math.abs(sSnap.restoringForceN).toFixed(1)),
                angleDeg: sSnap.restoringForceN >= 0 ? 0 : 180,
              }}
            />
          )}
          {showValues && <SvgTelemetryPill x={10} y={78} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    const massTop = 24 + stretchPx;
    const springD = buildSpringCoilPath(0, -82, 0, massTop, 9, 14);
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x="-50" y="-92" width="100" height="10" rx="4" fill="#334155" />
        {/* Denge referans çizgisi */}
        <line x1="-58" y1={24 + eqPx} x2="58" y2={24 + eqPx} stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d={springD} fill="none" stroke="#9333EA" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
        <rect
          x="-36"
          y={massTop}
          width="72"
          height="40"
          rx="7"
          fill="#0284C7"
          stroke={isSelected ? '#38BDF8' : '#0F172A'}
          strokeWidth="2.5"
        />
        <text x="0" y={massTop + 25} textAnchor="middle" fontSize="14" fontWeight="800" fill="#FFFFFF">
          {sSnap.attachedMassKg} kg
        </text>
        {showVectors && Math.abs(sSnap.restoringForceN) > 0.5 && (
          <ForceVectorArrow
            originX={0}
            originY={massTop + 20}
            vector={{
              name: 'F_spring',
              label: 'Fyay',
              vector: { x: 0, y: -sSnap.restoringForceN },
              magnitudeN: Number(Math.abs(sSnap.restoringForceN).toFixed(1)),
              angleDeg: sSnap.restoringForceN < 0 ? 90 : 270,
            }}
          />
        )}
        {showValues && (
          <SvgTelemetryPill
            x={0}
            y={massTop + 76}
            segments={segments}
            border={isSelected ? '#0284C7' : '#CBD5E1'}
          />
        )}
      </g>
    );
  }

  // 4. KALDIRAÇ
  if (item.kind === 'LEVER') {
    const lSnap = snapshot.mechanics.levers.find((l) => l.id === item.id);
    if (!lSnap) return null;

    const leftX = -Math.min(130, lSnap.leftArmLengthM * 36);
    const rightX = Math.min(130, lSnap.rightArmLengthM * 36);

    const segments: SvgTextSegment[] = [
      { base: 'τ', sub: 'sol' },
      { text: ` = ${lSnap.counterClockwiseTorqueNm} N·m  |  ` },
      { base: 'τ', sub: 'sağ' },
      { text: ` = ${lSnap.clockwiseTorqueNm} N·m` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <polygon points="0,0 -24,42 24,42" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
        <g transform={`rotate(${lSnap.tiltAngleDeg})`} style={{ transition: 'transform 200ms ease-out' }}>
          <line x1={leftX - 18} y1="0" x2={rightX + 18} y2="0" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
          <rect x={leftX - 22} y="-36" width="44" height="34" rx="5" fill="#2563EB" />
          <text x={leftX} y="-14" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#FFFFFF">
            {lSnap.leftForceN} N
          </text>
          <rect x={rightX - 22} y="-36" width="44" height="34" rx="5" fill="#0284C7" />
          <text x={rightX} y="-14" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#FFFFFF">
            {lSnap.rightForceN} N
          </text>
        </g>
        {showValues && <SvgTelemetryPill x={0} y={76} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 5. DÖNER MAKİNELER (Dişli Çark, Kayış-Kasnak, Çıkrık, Vida — 4 Özgün Mekanizma)
  if (item.kind === 'ROTARY_MACHINE') {
    const rSnap = snapshot.mechanics.rotaryMachines.find((r) => r.id === item.id);
    if (!rSnap) return null;
    const deg1 = rSnap.rotationAngleDeg;
    const deg2 = deg1 * rSnap.rotationDirectionRatio;
    const ratio = rSnap.secondaryRadiusOrTeeth / Math.max(1, rSnap.primaryRadiusOrTeeth);
    const r1 = Math.max(22, Math.min(50, 18 + rSnap.primaryRadiusOrTeeth * 0.8));
    const r2 = Math.max(15, Math.min(44, r1 * ratio));

    const segments: SvgTextSegment[] = [
      { text: `Kazanç = ${rSnap.mechanicalAdvantage}×  |  ` },
      { base: 'F', sub: 'denge' },
      { text: ` = ${rSnap.equilibriumEffortForceN} N` },
    ];

    if (rSnap.machineKind === 'GEAR_SET') {
      const centerDist = r1 + r2 - 4;
      const x1 = -centerDist * 0.5;
      const x2 = centerDist * 0.5;
      const gear1Path = buildGearPath(r1, rSnap.primaryRadiusOrTeeth * 0.5);
      const gear2Path = buildGearPath(r2, rSnap.secondaryRadiusOrTeeth * 0.5);

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <g transform={`translate(${x1}, 0) rotate(${deg1})`}>
            <path d={gear1Path} fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2.8" strokeLinejoin="round" />
            <line x1={-r1 * 0.65} y1="0" x2={r1 * 0.65} y2="0" stroke="#312E81" strokeWidth="3" />
            <line x1="0" y1={-r1 * 0.65} x2="0" y2={r1 * 0.65} stroke="#312E81" strokeWidth="3" />
            <circle r="6" fill="#1E293B" />
          </g>
          <g transform={`translate(${x2}, 0) rotate(${deg2 + 15})`}>
            <path d={gear2Path} fill="#CCFBF1" stroke="#0284C7" strokeWidth="2.8" strokeLinejoin="round" />
            <line x1={-r2 * 0.65} y1="0" x2={r2 * 0.65} y2="0" stroke="#134E4A" strokeWidth="2.8" />
            <line x1="0" y1={-r2 * 0.65} x2="0" y2={r2 * 0.65} stroke="#134E4A" strokeWidth="2.8" />
            <circle r="5" fill="#1E293B" />
          </g>
          {showValues && <SvgTelemetryPill x={0} y={Math.max(r1, r2) + 36} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    if (rSnap.machineKind === 'BELT_PULLEY') {
      const beltOffset = (deg1 * 0.4) % 16;
      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <g stroke="#334155" strokeWidth="4" fill="none">
            <line x1="-54" y1={-r1} x2="54" y2={item.beltCrossed ? r2 : -r2} />
            <line x1="-54" y1={r1} x2="54" y2={item.beltCrossed ? -r2 : r2} />
          </g>
          <g stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 12" strokeDashoffset={-beltOffset} fill="none">
            <line x1="-54" y1={-r1} x2="54" y2={item.beltCrossed ? r2 : -r2} />
            <line x1="-54" y1={r1} x2="54" y2={item.beltCrossed ? -r2 : r2} />
          </g>
          <g transform={`translate(-54, 0) rotate(${deg1})`}>
            <circle r={r1} fill="#DBEAFE" stroke="#2563EB" strokeWidth="3.2" />
            <line x1={-r1 + 5} y1="0" x2={r1 - 5} y2="0" stroke="#1E3A8A" strokeWidth="2.8" />
            <circle r="5.5" fill="#1E293B" />
          </g>
          <g transform={`translate(54, 0) rotate(${deg2})`}>
            <circle r={r2} fill="#CCFBF1" stroke="#0284C7" strokeWidth="3.2" />
            <line x1={-r2 + 4} y1="0" x2={r2 - 4} y2="0" stroke="#134E4A" strokeWidth="2.5" />
            <circle r="4.5" fill="#1E293B" />
          </g>
          {showValues && <SvgTelemetryPill x={0} y={Math.max(r1, r2) + 36} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    if (rSnap.machineKind === 'WHEEL_AXLE') {
      const ropeLift = Math.sin((deg1 * Math.PI) / 180) * 18;
      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* Çıkrık silindiri ve halat */}
          <line x1={-r2} y1="0" x2={-r2} y2={48 - ropeLift} stroke="#475569" strokeWidth="2.8" />
          <rect x={-r2 - 16} y={48 - ropeLift} width="32" height="24" rx="4" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          <g transform={`rotate(${deg1})`}>
            <circle r={r1} fill="#FEF3C7" fillOpacity="0.85" stroke="#D97706" strokeWidth="3.2" />
            <circle r={r2} fill="#CBD5E1" stroke="#334155" strokeWidth="2.6" />
            <line x1="0" y1="0" x2={r1} y2="0" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
            <circle cx={r1} cy="0" r="6" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
          <circle r="4.5" fill="#0F172A" />
          {showValues && <SvgTelemetryPill x={0} y={Math.max(r1, 78) + 28} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // SCREW (Vida)
    const screwSink = ((deg1 % 360) / 360) * 14;
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x="-65" y="10" width="130" height="36" rx="5" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.2" />
        <g transform={`translate(0, ${screwSink})`}>
          <rect x="-12" y="-34" width="24" height="66" rx="3" fill="#CBD5E1" stroke="#334155" strokeWidth="2.4" />
          {[-20, -10, 0, 10, 20].map((ty) => (
            <line key={ty} x1="-13" y1={ty} x2="13" y2={ty + 4} stroke="#475569" strokeWidth="2.2" />
          ))}
          <rect x="-46" y="-44" width="92" height="10" rx="4" fill="#0284C7" stroke="#134E4A" strokeWidth="2" />
        </g>
        {showValues && <SvgTelemetryPill x={0} y={76} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 6. BASİT SARKAÇ
  if (item.kind === 'PENDULUM') {
    const pSnap = snapshot.mechanics.pendulums.find((p) => p.id === item.id);
    if (!pSnap) return null;
    const lenPx = Math.min(180, pSnap.lengthM * 48);
    const rad = (pSnap.angleDeg * Math.PI) / 180;
    const maxRad = (Math.abs(pSnap.initialAngleDeg) * Math.PI) / 180;
    const bobX = Math.sin(rad) * lenPx;
    const bobY = Math.cos(rad) * lenPx;
    const arcX1 = Math.sin(-maxRad) * lenPx;
    const arcY1 = Math.cos(-maxRad) * lenPx;
    const arcX2 = Math.sin(maxRad) * lenPx;
    const arcY2 = Math.cos(maxRad) * lenPx;
    const tangentVx = pSnap.angularVelocityRadPerS * pSnap.lengthM * Math.cos(rad);
    const tangentVy = -pSnap.angularVelocityRadPerS * pSnap.lengthM * Math.sin(rad);

    const segments: SvgTextSegment[] = [
      { text: `T = ${pSnap.periodS} s  |  θ = ${pSnap.angleDeg}°  |  L = ${pSnap.lengthM} m` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <path
          d={`M ${arcX1} ${arcY1} A ${lenPx} ${lenPx} 0 0 0 ${arcX2} ${arcY2}`}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <line x1="0" y1="0" x2="0" y2={lenPx} stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="-45" y="-8" width="90" height="10" rx="3" fill="#334155" />
        <line x1="0" y1="0" x2={bobX} y2={bobY} stroke="#475569" strokeWidth="2.8" />
        <circle cx={bobX} cy={bobY} r="18" fill="#0D9488" stroke={isSelected ? '#38BDF8' : '#0F172A'} strokeWidth="2.5" />
        <circle cx={bobX - 5} cy={bobY - 5} r="4" fill="#99F6E4" fillOpacity="0.6" />
        {showVectors && Math.hypot(tangentVx, tangentVy) > 0.2 && (
          <ForceVectorArrow
            originX={bobX}
            originY={bobY}
            vector={{
              name: 'F_net',
              label: 'v',
              vector: { x: tangentVx * 10, y: tangentVy * 10 },
              magnitudeN: Number(Math.hypot(tangentVx, tangentVy).toFixed(1)),
              angleDeg: 0,
            }}
          />
        )}
        {showValues && <SvgTelemetryPill x={0} y={lenPx + 42} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 7. EĞİK ATIŞ FIRLATICISI
  if (item.kind === 'PROJECTILE_LAUNCHER') {
    const pr = snapshot.mechanics.projectiles.find((p) => p.id === item.id);
    if (!pr) return null;
    const scale = 14;
    const ballX = pr.posX * scale;
    const ballY = -pr.posY * scale;

    // Öngörülen parabolik yörünge önizlemesi
    const previewPts: string[] = [];
    const g = snapshot.assumptions.gravityMps2;
    const rad = (pr.launchAngleDeg * Math.PI) / 180;
    const vx0 = pr.initialSpeedMps * Math.cos(rad);
    const vy0 = pr.initialSpeedMps * Math.sin(rad);
    const tEnd = pr.predictedFlightTimeS;
    for (let i = 0; i <= 24; i++) {
      const t = (i / 24) * tEnd;
      const px = vx0 * t * scale;
      const py = -(vy0 * t - 0.5 * g * t * t) * scale;
      previewPts.push(`${px.toFixed(1)},${Math.min(0, py).toFixed(1)}`);
    }

    const trailPts = pr.trajectoryPoints.map((p) => `${(p.x * scale).toFixed(1)},${(-p.y * scale).toFixed(1)}`).join(' ');

    const segments: SvgTextSegment[] = [
      { base: 'H', sub: 'maks' },
      { text: ` = ${pr.maxHeightM} m  |  Menzil = ${pr.predictedRangeM} m` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <line x1="-20" y1="0" x2={Math.max(260, pr.predictedRangeM * scale + 24)} y2="0" stroke="#64748B" strokeWidth="3" />
        <polyline points={previewPts.join(' ')} fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" />
        {pr.trajectoryPoints.length > 1 && (
          <polyline points={trailPts} fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}
        <g transform={`rotate(${-pr.launchAngleDeg})`}>
          <rect x="0" y="-12" width="46" height="24" rx="5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
        </g>
        <circle cx={ballX} cy={ballY} r="9" fill="#0F172A" stroke="#FACC15" strokeWidth="2.4" />
        {showValues && <SvgTelemetryPill x={80} y={36} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 8. ÇARPIŞMA ARABALARI
  if (item.kind === 'COLLISION_CARTS') {
    const cc = snapshot.mechanics.collisionCarts.find((c) => c.id === item.id);
    if (!cc) return null;
    const c1x = Math.max(-3.2, Math.min(3.2, cc.cart1PosM)) * 42;
    const c2x = Math.max(-3.2, Math.min(3.2, cc.cart2PosM)) * 42;
    const w1Deg = (cc.cart1PosM / 0.15) * (180 / Math.PI);
    const w2Deg = (cc.cart2PosM / 0.15) * (180 / Math.PI);

    const segments: SvgTextSegment[] = [
      { base: 'P', sub: 'toplam' },
      { text: ` = ${cc.totalMomentumKgMps} kg·m/s  |  ` },
      { base: 'E', sub: 'kinetik' },
      { text: ` = ${cc.totalKineticEnergyJ} J` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <line x1="-175" y1="22" x2="175" y2="22" stroke="#334155" strokeWidth="4" />
        <g transform={`translate(${c1x}, 0)`}>
          <rect x="-28" y="-18" width="56" height="32" rx="6" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
          <text x="0" y="3" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
            {cc.cart1MassKg} kg
          </text>
          <g transform={`translate(-16, 18) rotate(${w1Deg})`}>
            <circle r="5.5" fill="#1E293B" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#94A3B8" strokeWidth="1.4" />
          </g>
          <g transform={`translate(16, 18) rotate(${w1Deg})`}>
            <circle r="5.5" fill="#1E293B" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#94A3B8" strokeWidth="1.4" />
          </g>
          {showValues && (
            <text x="0" y="-26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1D4ED8">
              v₁={cc.cart1VelocityMps} m/s
            </text>
          )}
        </g>
        <g transform={`translate(${c2x}, 0)`}>
          <rect x="-28" y="-18" width="56" height="32" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <text x="0" y="3" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
            {cc.cart2MassKg} kg
          </text>
          <g transform={`translate(-16, 18) rotate(${w2Deg})`}>
            <circle r="5.5" fill="#1E293B" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#94A3B8" strokeWidth="1.4" />
          </g>
          <g transform={`translate(16, 18) rotate(${w2Deg})`}>
            <circle r="5.5" fill="#1E293B" />
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#94A3B8" strokeWidth="1.4" />
          </g>
          {showValues && (
            <text x="0" y="-26" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#C2410C">
              v₂={cc.cart2VelocityMps} m/s
            </text>
          )}
        </g>
        {cc.hasCollided && (
          <circle cx={(c1x + c2x) * 0.5} cy="-2" r="14" fill="none" stroke="#FACC15" strokeWidth="2.2" strokeDasharray="3 3" />
        )}
        {showValues && <SvgTelemetryPill x={0} y={56} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 9. SÜRTÜNMELİ YATAY ZEMİN
  if (item.kind === 'FRICTION_TRACK') {
    const ft = snapshot.mechanics.frictionTracks.find((f) => f.id === item.id);
    if (!ft) return null;
    const bx = ft.positionM * 42;
    const icy = snapshot.assumptions.ignoreFriction;
    const segments: SvgTextSegment[] = [
      { base: 'F', sub: 'net' },
      { text: ` = ${ft.netForceN} N  |  ` },
      { base: 'F', sub: 's' },
      { text: ` = ${ft.frictionForceN} N  |  v = ${ft.velocityMps} m/s` },
    ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect
          x="-160"
          y="16"
          width="320"
          height="14"
          rx="4"
          fill={icy ? '#E0F2FE' : '#CBD5E1'}
          stroke={icy ? '#0284C7' : '#475569'}
          strokeWidth="2"
        />
        {!icy &&
          Array.from({ length: 15 }).map((_, i) => (
            <line key={i} x1={-145 + i * 21} y1="16" x2={-151 + i * 21} y2="23" stroke="#64748B" strokeWidth="1.5" />
          ))}
        <g transform={`translate(${bx}, 0)`}>
          <rect x="-32" y="-24" width="64" height="40" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <text x="0" y="1" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
            {ft.massKg} kg
          </text>
          {showVectors && ft.appliedForceN > 0 && (
            <ForceVectorArrow
              originX={32}
              originY={-4}
              vector={{
                name: 'F_ext',
                label: 'Fuyg',
                vector: { x: ft.appliedForceN, y: 0 },
                magnitudeN: Number(ft.appliedForceN.toFixed(1)),
                angleDeg: 0,
              }}
            />
          )}
          {showVectors && ft.frictionForceN > 0.1 && (
            <ForceVectorArrow
              originX={-32}
              originY={12}
              vector={{
                name: 'F_friction',
                label: 'Fs',
                vector: { x: -ft.frictionForceN, y: 0 },
                magnitudeN: Number(ft.frictionForceN.toFixed(1)),
                angleDeg: 180,
              }}
            />
          )}
        </g>
        {showValues && <SvgTelemetryPill x={0} y={62} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 10. ÖLÇÜM ARAÇLARI (Dinamometre, Terazi, Kronometre, Cetvel, Açıölçer)
  if (item.kind === 'DYNAMOMETER') {
    const dyn = snapshot.mechanics.dynamometers.find((d) => d.id === item.id);
    const valN = dyn?.measuredForceN ?? (item.massKg ?? 2) * snapshot.assumptions.gravityMps2;
    const maxCap = dyn?.maxCapacityN ?? item.leftForceN ?? 100;
    const ratio = Math.max(0, Math.min(1, valN / Math.max(1, maxCap)));
    const needleY = -34 + ratio * 54;
    const springD = buildSpringCoilPath(0, -40, 0, needleY, 6, 6);

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <circle cx="0" cy="-72" r="7" fill="none" stroke="#475569" strokeWidth="3" />
        <rect x="-24" y="-65" width="48" height="118" rx="9" fill="#FEF3C7" stroke={isSelected ? '#0284C7' : '#D97706'} strokeWidth="3" />
        <rect x="-13" y="-44" width="26" height="76" rx="4" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <line key={t} x1="-13" y1={-34 + t * 11} x2="-7" y2={-34 + t * 11} stroke="#64748B" strokeWidth="1.4" />
        ))}
        <path d={springD} fill="none" stroke="#64748B" strokeWidth="1.8" />
        <line x1="-11" y1={needleY} x2="11" y2={needleY} stroke="#DC2626" strokeWidth="3.2" style={{ transition: 'all 150ms ease-out' }} />
        <path d="M 0 53 L 0 64 Q 0 70 -6 70" fill="none" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
        {showValues && (
          <SvgTelemetryPill
            x={0}
            y={94}
            segments={[{ text: `Dinamometre: ${valN.toFixed(1)} N` }]}
          />
        )}
      </g>
    );
  }

  if (item.kind === 'SCALE_BALANCE') {
    const bal = snapshot.mechanics.balances.find((b) => b.id === item.id);
    const tilt = bal?.tiltAngleDeg ?? 0;
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <polygon points="0,-6 -16,36 16,36" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
        <g transform={`rotate(${tilt})`} style={{ transition: 'transform 220ms ease-out' }}>
          <line x1="-85" y1="-6" x2="85" y2="-6" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="-100" y="-32" width="38" height="24" rx="4" fill="#0284C7" />
          <text x="-81" y="-16" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#FFFFFF">
            {bal?.leftMassKg ?? 3} kg
          </text>
          <rect x="62" y="-32" width="38" height="24" rx="4" fill="#0284C7" />
          <text x="81" y="-16" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#FFFFFF">
            {bal?.rightMassKg ?? 2} kg
          </text>
        </g>
        {showValues && (
          <SvgTelemetryPill
            x={0}
            y={68}
            segments={[{ text: bal?.isBalanced ? 'Dengede' : `Fark: ${Math.abs((bal?.leftMassKg ?? 0) - (bal?.rightMassKg ?? 0)).toFixed(1)} kg` }]}
          />
        )}
      </g>
    );
  }

  if (item.kind === 'STOPWATCH') {
    const sw = snapshot.mechanics.stopwatches.find((s) => s.id === item.id);
    const elapsed = sw?.elapsedTimeS ?? 0;
    const handDeg = (elapsed % 60) * 6;
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <circle r="44" fill="#FFFFFF" stroke={isSelected ? '#0284C7' : '#334155'} strokeWidth="3.5" />
        <rect x="-10" y="-54" width="20" height="10" rx="3" fill="#334155" />
        <line
          x1="0"
          y1="0"
          x2={Math.sin((handDeg * Math.PI) / 180) * 30}
          y2={-Math.cos((handDeg * Math.PI) / 180) * 30}
          stroke="#EA580C"
          strokeOpacity="0.4"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <text x="0" y="6" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0F172A">
          {elapsed.toFixed(2)}s
        </text>
      </g>
    );
  }

  if (item.kind === 'CALIBRATED_RULER') {
    const lenPx = (item.lengthM ?? 4) * PIXELS_PER_METER;
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${item.angleDeg ?? 0})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x={-lenPx / 2} y="-18" width={lenPx} height="36" rx="4" fill="#FEF3C7" fillOpacity="0.92" stroke={isSelected ? '#0284C7' : '#B45309'} strokeWidth="2.5" />
        {Array.from({ length: Math.round((item.lengthM ?? 4) * 4) + 1 }).map((_, idx) => {
          const tx = -lenPx / 2 + idx * (PIXELS_PER_METER / 4);
          const isMajor = idx % 4 === 0;
          return (
            <g key={idx}>
              <line x1={tx} y1="-18" x2={tx} y2={isMajor ? -2 : -9} stroke="#78350F" strokeWidth={isMajor ? 2 : 1.2} />
              {isMajor && (
                <text x={tx} y="11" textAnchor="middle" fontSize="10" fontWeight="800" fill="#78350F">
                  {idx / 4}m
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  if (item.kind === 'PROTRACTOR') {
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y}) rotate(${item.angleDeg ?? 0})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <path
          d="M -90 0 A 90 90 0 0 1 90 0 Z"
          fill="#ECFEFF"
          fillOpacity="0.72"
          stroke={isSelected ? '#0284C7' : '#0284C7'}
          strokeWidth="2.5"
        />
        <line x1="0" y1="0" x2="0" y2="-90" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="0" cy="0" r="4" fill="#0F172A" />
        <text x="0" y="-42" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369A1">
          {item.angleDeg ?? 0}°
        </text>
      </g>
    );
  }

  return null;
});
