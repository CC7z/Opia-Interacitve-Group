/**
 * @file ElectricityRenderer.tsx
 * @description PhET Standartlarında Akıllı Kablolu, Canlı Akım Boncuklu Elektrik & Manyetizma Çizicisi.
 * - Uçlara bağlı kablolar bileşen sürüklendiğinde esnek biçimde takip eder.
 * - Tıkla-tıkla veya sürükle-bırak kablo bağlama; seçili kabloda tek tıkla silme kapsülü.
 * - Duraklatılmışken bile canlı elektron/akım boncukları, motor dönüşü, zil titreşimi ve elektromıknatıs alanı.
 */

import React from 'react';
import { WorldStateSnapshot } from '../../core/PhysicsWorld.js';
import { IVector2D } from '../../core/Vector2D.js';
import { ElectricityEngine } from '../../engines/electricity/ElectricityEngine.js';
import { SvgTelemetryPill, SvgTextSegment } from '../components/PhysicsSymbol.js';
import {
  getCircuitTerminalsWorld,
  resolveWireEndpointPos,
  WorkbenchItem,
  WorkbenchWire,
  WireEndpoint,
} from '../workbenchTypes.js';
import { PIXELS_PER_METER, RendererProps } from './MechanicsRenderer.js';

export interface TerminalRef {
  readonly pos: IVector2D;
  readonly itemId?: string;
  readonly terminal?: 'A' | 'B' | 'JUNCTION';
}

interface ElectricityExtraProps extends RendererProps {
  readonly wires: readonly WorkbenchWire[];
  readonly electronFlowMode: boolean;
  readonly isWireModeActive: boolean;
  readonly pendingWireStart: WireEndpoint | null;
  readonly hoveredTerminal: TerminalRef | null;
  readonly onPointerDownTerminal: (
    e: React.PointerEvent<SVGGElement>,
    ref: TerminalRef
  ) => void;
  readonly onPointerDownVoltmeterProbe: (
    e: React.PointerEvent<SVGGElement>,
    item: WorkbenchItem,
    probeColor: 'RED' | 'BLACK'
  ) => void;
  readonly onQuickToggleSwitch: (item: WorkbenchItem) => void;
}

const SNAP_R = ElectricityEngine.TERMINAL_SNAP_RADIUS;

function isPointConnected(
  pos: IVector2D,
  items: readonly WorkbenchItem[],
  wires: readonly WorkbenchWire[],
  excludeItemId?: string,
  excludeWireId?: string
): boolean {
  for (const w of wires) {
    if (w.id === excludeWireId) continue;
    const sp = resolveWireEndpointPos(w.start, items);
    const ep = resolveWireEndpointPos(w.end, items);
    if (
      Math.hypot(sp.x - pos.x, sp.y - pos.y) <= SNAP_R ||
      Math.hypot(ep.x - pos.x, ep.y - pos.y) <= SNAP_R
    ) {
      return true;
    }
  }
  for (const it of items) {
    if (it.id === excludeItemId) continue;
    if (it.kind !== 'CIRCUIT_COMPONENT' || it.circuitRole === 'VOLTMETER') continue;
    const terms = getCircuitTerminalsWorld(it);
    if (
      Math.hypot(terms.a.x - pos.x, terms.a.y - pos.y) <= SNAP_R ||
      Math.hypot(terms.b.x - pos.x, terms.b.y - pos.y) <= SNAP_R
    ) {
      return true;
    }
  }
  return false;
}

function qBezierPoint(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
    y: mt * mt * y1 + 2 * mt * t * cy + t * t * y2,
  };
}

/** PhET tarzı bağlantı ucu göstergesi */
const TerminalStatusDot: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly connected: boolean;
  readonly highlightTarget?: boolean;
  readonly isPendingSource?: boolean;
}> = ({ cx, cy, connected, highlightTarget, isPendingSource }) => (
  <g>
    {(highlightTarget || isPendingSource) && (
      <circle
        cx={cx}
        cy={cy}
        r="15"
        fill={isPendingSource ? '#F59E0B' : '#10B981'}
        fillOpacity="0.25"
        stroke={isPendingSource ? '#EA580C' : '#059669'}
        strokeWidth="2.4"
        className="terminal-pulse-ring"
      />
    )}
    {connected ? (
      <circle cx={cx} cy={cy} r="8.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.2" />
    ) : (
      <>
        <circle
          cx={cx}
          cy={cy}
          r="9.5"
          fill="#FEF2F2"
          fillOpacity="0.92"
          stroke={isPendingSource ? '#EA580C' : '#EF4444'}
          strokeWidth="2.2"
          strokeDasharray="3.5 2.5"
        />
        <circle cx={cx} cy={cy} r="3" fill={isPendingSource ? '#EA580C' : '#EF4444'} />
      </>
    )}
  </g>
);

export const WireLayer: React.FC<{
  readonly wires: readonly WorkbenchWire[];
  readonly items: readonly WorkbenchItem[];
  readonly snapshot: WorldStateSnapshot;
  readonly electronFlowMode: boolean;
  readonly visualTimeS: number;
  readonly selectedWireId: string | null;
  readonly activeDraftWire: { start: IVector2D; end: IVector2D; snapped: boolean } | null;
  readonly onSelectWire: (id: string) => void;
  readonly onDeleteWire: (id: string) => void;
}> = React.memo(({
  wires,
  items,
  snapshot,
  electronFlowMode,
  visualTimeS,
  selectedWireId,
  activeDraftWire,
  onSelectWire,
  onDeleteWire,
}) => {
  return (
    <g>
      {wires.map((w) => {
        const wState = snapshot.electricity.wires.find((ws) => ws.id === w.id);
        const cur = wState?.currentA ?? 0;
        const absI = Math.abs(cur);
        const isShort = wState?.isShortCircuited ?? false;
        const isWireSel = selectedWireId === w.id;

        const startWorld = resolveWireEndpointPos(w.start, items);
        const endWorld = resolveWireEndpointPos(w.end, items);

        const x1 = startWorld.x * PIXELS_PER_METER;
        const y1 = -startWorld.y * PIXELS_PER_METER;
        const x2 = endWorld.x * PIXELS_PER_METER;
        const y2 = -endWorld.y * PIXELS_PER_METER;
        const distPx = Math.hypot(x2 - x1, y2 - y1);
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2 + Math.min(28, distPx * 0.14);

        const startConnected = isPointConnected(startWorld, items, wires, undefined, w.id);
        const endConnected = isPointConnected(endWorld, items, wires, undefined, w.id);

        const dPath = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        const flowForward = electronFlowMode ? cur < 0 : cur > 0;
        const beadCount = Math.max(3, Math.min(8, Math.round(distPx / 46)));
        const speed = Math.min(2.4, Math.max(0.22, absI * 0.32));
        const midPt = qBezierPoint(x1, y1, cx, cy, x2, y2, 0.5);

        return (
          <g
            key={w.id}
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelectWire(w.id);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onDeleteWire(w.id);
            }}
            className="cursor-pointer"
          >
            {/* Geniş dokunma hit alanı */}
            <path d={dPath} fill="none" stroke="transparent" strokeWidth="26" />

            {/* Seçili kablo dış halesi */}
            {isWireSel && (
              <path d={dPath} fill="none" stroke="#38BDF8" strokeWidth="11" strokeOpacity="0.35" strokeLinecap="round" />
            )}

            {/* Ana kablo yalıtımı */}
            <path
              d={dPath}
              fill="none"
              stroke={isShort ? '#DC2626' : isWireSel ? '#0284C7' : '#334155'}
              strokeWidth={isShort ? '6.5' : '5.5'}
              strokeLinecap="round"
            />
            <path
              d={dPath}
              fill="none"
              stroke={isShort ? '#FCA5A5' : '#475569'}
              strokeWidth="1.5"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />

            {/* Akan Elektron / Akım Boncukları */}
            {absI > 0.02 &&
              Array.from({ length: beadCount }).map((_, bIdx) => {
                const rawPhase = ((bIdx / beadCount) + visualTimeS * speed) % 1;
                const t = flowForward ? rawPhase : 1 - rawPhase;
                const bp = qBezierPoint(x1, y1, cx, cy, x2, y2, t);
                return (
                  <g key={bIdx} className="pointer-events-none">
                    <circle
                      cx={bp.x}
                      cy={bp.y}
                      r={isShort ? 5.2 : 4.2}
                      fill={isShort ? '#F97316' : electronFlowMode ? '#38BDF8' : '#FACC15'}
                      stroke="#0F172A"
                      strokeWidth="1"
                    />
                    <circle cx={bp.x} cy={bp.y} r="1.6" fill="#FFFFFF" />
                  </g>
                );
              })}

            <TerminalStatusDot cx={x1} cy={y1} connected={startConnected} />
            <TerminalStatusDot cx={x2} cy={y2} connected={endConnected} />

            {/* Seçili kabloda tek tıkla silme kapsülü */}
            {isWireSel && (
              <g
                transform={`translate(${midPt.x}, ${midPt.y - 18})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onDeleteWire(w.id);
                }}
                className="cursor-pointer"
              >
                <rect x="-32" y="-12" width="64" height="24" rx="12" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
                  ✕ Kablo Sil
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Çizilmekte olan canlı taslak kablo */}
      {activeDraftWire && (
        <g className="pointer-events-none">
          {(() => {
            const x1 = activeDraftWire.start.x * PIXELS_PER_METER;
            const y1 = -activeDraftWire.start.y * PIXELS_PER_METER;
            const x2 = activeDraftWire.end.x * PIXELS_PER_METER;
            const y2 = -activeDraftWire.end.y * PIXELS_PER_METER;
            const cx = (x1 + x2) / 2;
            const cy = (y1 + y2) / 2 + Math.min(24, Math.hypot(x2 - x1, y2 - y1) * 0.12);
            return (
              <>
                <path
                  d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                  fill="none"
                  stroke={activeDraftWire.snapped ? '#10B981' : '#EA580C'}
                  strokeWidth="4.5"
                  strokeDasharray="7 5"
                  strokeLinecap="round"
                />
                <circle
                  cx={x2}
                  cy={y2}
                  r={activeDraftWire.snapped ? 13 : 9}
                  fill={activeDraftWire.snapped ? '#10B981' : '#EA580C'}
                  fillOpacity="0.3"
                  stroke={activeDraftWire.snapped ? '#059669' : '#EA580C'}
                  strokeWidth="2.5"
                />
              </>
            );
          })()}
        </g>
      )}
    </g>
  );
});

export const ElectricityRenderer: React.FC<ElectricityExtraProps> = React.memo(({
  item,
  items,
  wires,
  snapshot,
  isSelected,
  showValues,
  visualTimeS = 0,
  electronFlowMode,
  isWireModeActive,
  pendingWireStart,
  hoveredTerminal,
  onPointerDownItem,
  onPointerDownTerminal,
  onPointerDownVoltmeterProbe,
  onQuickToggleSwitch,
}) => {
  const pt = { x: item.x * PIXELS_PER_METER, y: -item.y * PIXELS_PER_METER };

  // 1. DEVRE BİLEŞENLERİ
  if (item.kind === 'CIRCUIT_COMPONENT') {
    const cState = snapshot.electricity.components.find((c) => c.id === item.id);
    const role = item.circuitRole ?? 'BULB';
    const activeI = cState?.currentA ?? 0;
    const isShort = cState?.isShortCircuited ?? false;
    const terms = getCircuitTerminalsWorld(item);

    // İki Problu Voltmetre
    if (role === 'VOLTMETER') {
      const redPos = item.probeRedPos ?? { x: item.x - 1.5, y: item.y + 1.5 };
      const blkPos = item.probeBlackPos ?? { x: item.x + 1.5, y: item.y + 1.5 };
      const rx = redPos.x * PIXELS_PER_METER;
      const ry = -redPos.y * PIXELS_PER_METER;
      const bx = blkPos.x * PIXELS_PER_METER;
      const by = -blkPos.y * PIXELS_PER_METER;
      const vVal = cState?.voltageDropV ?? 0;

      return (
        <g>
          <path d={`M ${pt.x - 20} ${pt.y + 34} Q ${(pt.x + rx) / 2} ${pt.y + 62} ${rx} ${ry}`} fill="none" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" />
          <path d={`M ${pt.x + 20} ${pt.y + 34} Q ${(pt.x + bx) / 2} ${pt.y + 62} ${bx} ${by}`} fill="none" stroke="#1E3A8A" strokeWidth="3.2" strokeLinecap="round" />

          <g
            transform={`translate(${pt.x}, ${pt.y})`}
            onPointerDown={(e) => onPointerDownItem(e, item)}
            className="cursor-grab active:cursor-grabbing"
          >
            <rect x="-54" y="-42" width="108" height="80" rx="12" fill="#0F172A" stroke={isSelected ? '#38BDF8' : '#0284C7'} strokeWidth="3" />
            <rect x="-42" y="-30" width="84" height="34" rx="6" fill="#ECFEFF" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="0" y="-7" textAnchor="middle" fontSize="15.5" fontWeight="900" fill="#0F172A">
              {vVal.toFixed(2)} V
            </text>
            <circle cx="-22" cy="23" r="8" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="-22" y="27" textAnchor="middle" fontSize="12" fontWeight="900" fill="#FFFFFF">+</text>
            <circle cx="22" cy="23" r="8" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="22" y="27" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">−</text>
            <text x="0" y="13" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94A3B8">
              VOLTMETRE
            </text>
          </g>

          <g
            transform={`translate(${rx}, ${ry})`}
            onPointerDown={(e) => onPointerDownVoltmeterProbe(e, item, 'RED')}
            className="cursor-grab active:cursor-grabbing"
          >
            <circle r="24" fill="transparent" />
            <polygon points="0,0 -5,-18 5,-18" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="0" cy="-20" r="7" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="0" y="-31" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">+</text>
          </g>

          <g
            transform={`translate(${bx}, ${by})`}
            onPointerDown={(e) => onPointerDownVoltmeterProbe(e, item, 'BLACK')}
            className="cursor-grab active:cursor-grabbing"
          >
            <circle r="24" fill="transparent" />
            <polygon points="0,0 -5,-18 5,-18" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="0" cy="-20" r="7" fill="#1E3A8A" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="0" y="-31" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1E3A8A">−</text>
          </g>
        </g>
      );
    }

    // Bağlantı Noktası (Junction)
    if (role === 'JUNCTION') {
      const jConn = isPointConnected(terms.a, items, wires, item.id);
      const isTarget =
        hoveredTerminal?.itemId === item.id ||
        (hoveredTerminal && Math.hypot(hoveredTerminal.pos.x - terms.a.x, hoveredTerminal.pos.y - terms.a.y) < 0.15);
      const isPending = pendingWireStart?.itemId === item.id;
      return (
        <g transform={`translate(${pt.x}, ${pt.y})`}>
          <g onPointerDown={(e) => onPointerDownItem(e, item)} className="cursor-grab">
            <circle r="22" fill="transparent" />
            <line x1="-18" y1="0" x2="18" y2="0" stroke="#475569" strokeWidth="4" />
            <line x1="0" y1="-18" x2="0" y2="18" stroke="#475569" strokeWidth="4" />
            <TerminalStatusDot
              cx={0}
              cy={0}
              connected={jConn}
              highlightTarget={Boolean(isTarget)}
              isPendingSource={isPending}
            />
          </g>
          <g
            onPointerDown={(e) =>
              onPointerDownTerminal(e, { pos: terms.a, itemId: item.id, terminal: 'JUNCTION' })
            }
            className="cursor-crosshair"
          >
            <circle cx="0" cy="-24" r="22" fill="transparent" />
            <circle cx="0" cy="-24" r="6" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.8" />
          </g>
        </g>
      );
    }

    const halfPx = 1.35 * PIXELS_PER_METER;
    const termAConnected = isPointConnected(terms.a, items, wires, item.id);
    const termBConnected = isPointConnected(terms.b, items, wires, item.id);
    const termATarget = hoveredTerminal?.itemId === item.id && hoveredTerminal.terminal === 'A';
    const termBTarget = hoveredTerminal?.itemId === item.id && hoveredTerminal.terminal === 'B';
    const termAPending = pendingWireStart?.itemId === item.id && pendingWireStart.terminal === 'A';
    const termBPending = pendingWireStart?.itemId === item.id && pendingWireStart.terminal === 'B';

    const showPolarity =
      role === 'BATTERY' ||
      role === 'BATTERY_PACK' ||
      role === 'LED' ||
      role === 'AMMETER';

    const emState =
      role === 'ELECTROMAGNET'
        ? snapshot.electricity.magnetism.find((m) => m.id === item.id)
        : undefined;

    const pillSegments: SvgTextSegment[] =
      role === 'BATTERY' || role === 'BATTERY_PACK'
        ? [
            {
              text: isShort
                ? '⚠️ Kısa Devre! Pil uçları dirençsiz birleşti.'
                : `Pil: ${item.voltageV ?? 9} V  |  Akım: ${Math.abs(activeI).toFixed(2)} A`,
            },
          ]
        : role === 'AMMETER'
          ? [{ text: `Ampermetre: ${activeI.toFixed(2)} A` }]
          : role === 'FUSE'
            ? [
                cState?.isBurnedOutOrTripped
                  ? { text: 'Sigorta Attı! (Devre Kesildi)' }
                  : { text: `Sigorta (${item.fuseRatingA ?? 5} A)  |  I = ${activeI.toFixed(2)} A` },
              ]
            : role === 'SWITCH'
              ? [
                  {
                    text:
                      item.isSwitchClosed !== false
                        ? `Anahtar: KAPALI  |  I = ${activeI.toFixed(2)} A`
                        : 'Anahtar: AÇIK (Akım Yok)',
                  },
                ]
              : role === 'LED'
              ? [{ text: cState?.isReverseBiased ? 'LED: Ters Bağlı (Işık Yok)' : `LED: ${activeI.toFixed(2)} A` }]
              : role === 'ELECTROMAGNET'
                ? [
                    {
                      text: `Bobin: ${activeI.toFixed(2)} A  |  B = ${emState?.magneticFieldMT ?? 0} mT  |  İğne: ${emState?.attractedPinCount ?? 0}`,
                    },
                  ]
                : [
                    { text: `R = ${cState?.effectiveResistanceOhm ?? item.resistanceOhm ?? 6} Ω  |  I = ${activeI.toFixed(2)} A` },
                  ];

    const fanRotDeg = activeI > 0.03 ? (visualTimeS * Math.min(8, activeI) * 140) % 360 : 0;
    const buzzerShift = activeI > 0.03 ? Math.sin(visualTimeS * 44) * 3.5 : 0;
    const pulseWave1 = (visualTimeS * 2.2) % 1;
    const pulseWave2 = (visualTimeS * 2.2 + 0.5) % 1;

    return (
      <g transform={`translate(${pt.x}, ${pt.y}) rotate(${-item.angleDeg})`}>
        <g onPointerDown={(e) => onPointerDownItem(e, item)} className="cursor-grab active:cursor-grabbing">
          <line x1={-halfPx} y1="0" x2={halfPx} y2="0" stroke="#475569" strokeWidth="4.5" />
          {Math.abs(activeI) > 0.02 && (
            <line
              x1={electronFlowMode ? halfPx : -halfPx}
              y1="0"
              x2={electronFlowMode ? -halfPx : halfPx}
              y2="0"
              stroke={electronFlowMode ? '#38BDF8' : '#FACC15'}
              strokeWidth="2.8"
              strokeDasharray="5 10"
              className="wire-flow-animate pointer-events-none"
              style={{
                ['--flow-duration' as string]: `${Math.max(0.25, Math.min(2.2, 1.3 / Math.max(0.25, Math.abs(activeI))))}s`,
              }}
            />
          )}

          {/* 1A. PİL & PİL KUTUSU */}
          {(role === 'BATTERY' || role === 'BATTERY_PACK') && (
            <g className={isShort ? 'battery-short-shake' : undefined}>
              {isShort && (
                <g>
                  <circle cx="0" cy="0" r="52" fill="#EF4444" fillOpacity="0.22" stroke="#DC2626" strokeWidth="2.8" strokeDasharray="5 4" />
                  <path d="M -38 -34 L -30 -24 M 38 -34 L 30 -24 M 0 -42 L 0 -30 M -46 0 L -56 -4 M 46 0 L 56 -4" stroke="#F97316" strokeWidth="3.2" strokeLinecap="round" />
                </g>
              )}
              <rect x="-42" y="-22" width="84" height="44" rx="7" fill="#FEF3C7" stroke={isShort ? '#DC2626' : '#D97706'} strokeWidth="3" />
              <rect x="-42" y="-22" width="24" height="44" rx="5" fill="#DC2626" />
              <rect x="-47" y="-9" width="5" height="18" rx="1.5" fill="#DC2626" />
              <text x="-30" y="7" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">+</text>
              <text x="31" y="7" textAnchor="middle" fontSize="19" fontWeight="900" fill="#1E3A8A">−</text>
              <text x="4" y="5" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#78350F">
                {role === 'BATTERY_PACK'
                  ? `${(item.voltageV ?? 6) * (item.connectionMode === 'PARALLEL' ? 1 : (item.batteryCellCount ?? 2))}V`
                  : `${item.voltageV ?? 9}V`}
              </text>
            </g>
          )}

          {/* 1B. RENK KODLU SABİT DİRENÇ */}
          {role === 'RESISTOR' && (
            <g>
              <rect x="-42" y="-16" width="84" height="32" rx="11" fill="#FDE68A" stroke="#B45309" strokeWidth="2.8" />
              <rect x="-26" y="-15" width="7" height="30" fill="#78350F" />
              <rect x="-11" y="-15" width="7" height="30" fill="#0F172A" />
              <rect x="4" y="-15" width="7" height="30" fill="#DC2626" />
              <rect x="22" y="-15" width="6.5" height="30" fill="#EAB308" />
              <line x1="-30" y1="-10" x2="28" y2="-10" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {/* 1C. SÜRGÜLÜ REOSTA */}
          {role === 'RHEOSTAT' && (
            <g>
              <line x1="-44" y1="-24" x2="44" y2="-24" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-44" y="-14" width="88" height="28" rx="6" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.8" />
              {[-32, -20, -8, 4, 16, 28].map((wx) => (
                <line key={wx} x1={wx} y1="-14" x2={wx} y2="14" stroke="#7C3AED" strokeWidth="2.2" />
              ))}
              <rect
                x={-36 + (item.rheostatSliderRatio ?? 0.5) * 60}
                y="-31"
                width="12"
                height="19"
                rx="3"
                fill="#5B21B6"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                style={{ transition: 'x 150ms ease-out' }}
              />
            </g>
          )}

          {/* 1D. AMPUL (Çok katmanlı sıcak ışık halesi + ışık ışınları) */}
          {role === 'BULB' && (
            <g>
              {(cState?.brightnessRatio ?? 0) > 0.04 && (
                <>
                  <circle
                    cx="0"
                    cy="-16"
                    r={38 + Math.min(34, (cState?.brightnessRatio ?? 0) * 24) + Math.sin(visualTimeS * 8) * 1.5}
                    fill="#FDE047"
                    fillOpacity={Math.min(0.45, 0.14 + (cState?.brightnessRatio ?? 0) * 0.25)}
                  />
                  <circle
                    cx="0"
                    cy="-16"
                    r={28 + Math.min(18, (cState?.brightnessRatio ?? 0) * 14)}
                    fill="#FEF08A"
                    fillOpacity={Math.min(0.75, 0.25 + (cState?.brightnessRatio ?? 0) * 0.35)}
                  />
                  {[0, 45, 90, 135, 180, -45, -90, -135].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const rA = 28;
                    const rB = 34 + Math.min(18, (cState?.brightnessRatio ?? 0) * 14);
                    return (
                      <line
                        key={deg}
                        x1={Math.cos(rad) * rA}
                        y1={-16 + Math.sin(rad) * rA}
                        x2={Math.cos(rad) * rB}
                        y2={-16 + Math.sin(rad) * rB}
                        stroke="#F59E0B"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeOpacity={Math.min(0.9, 0.3 + (cState?.brightnessRatio ?? 0) * 0.5)}
                      />
                    );
                  })}
                </>
              )}
              <circle cx="0" cy="-16" r="24" fill={(cState?.brightnessRatio ?? 0) > 0.04 ? '#FEF08A' : '#F8FAFC'} stroke="#D97706" strokeWidth="2.8" />
              <path d="M -8 4 L -5 -16 L 0 -10 L 5 -16 L 8 4" fill="none" stroke={(cState?.brightnessRatio ?? 0) > 0.04 ? '#EA580C' : '#64748B'} strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="-12" y="6" width="24" height="15" rx="3" fill="#64748B" stroke="#334155" strokeWidth="2" />
            </g>
          )}

          {/* 1E. LED LAMBA */}
          {role === 'LED' && (
            <g>
              {(cState?.brightnessRatio ?? 0) > 0.04 && (
                <circle cx="0" cy="-14" r={34 + Math.sin(visualTimeS * 9) * 2} fill="#34D399" fillOpacity="0.48" />
              )}
              <line x1="-10" y1="0" x2="-10" y2="-6" stroke="#64748B" strokeWidth="3" />
              <line x1="10" y1="0" x2="10" y2="-6" stroke="#64748B" strokeWidth="3" />
              <path
                d="M -20 -6 L -20 -24 A 20 20 0 0 1 20 -24 L 20 -6 Z"
                fill={(cState?.brightnessRatio ?? 0) > 0.04 ? '#10B981' : '#A7F3D0'}
                fillOpacity="0.85"
                stroke="#047857"
                strokeWidth="2.6"
              />
              <rect x="-23" y="-8" width="46" height="6" rx="2" fill="#047857" />
              <polygon points="-11,-8 -11,-22 -3,-16" fill="#064E3B" />
              <polygon points="11,-8 11,-24 1,-16" fill="#064E3B" />
            </g>
          )}

          {/* 1F. ANAHTAR (Koluna tek dokunuşla aç/kapa!) */}
          {role === 'SWITCH' && (
            <g>
              <rect x="-34" y="6" width="68" height="8" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.6" />
              <circle cx="-22" cy="0" r="5.5" fill="#0284C7" />
              <circle cx="22" cy="0" r="5.5" fill="#0284C7" />
              <g
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onQuickToggleSwitch(item);
                }}
                className="cursor-pointer"
              >
                <rect x="-28" y="-34" width="56" height="40" fill="transparent" />
                <line
                  x1="-22"
                  y1="0"
                  x2={item.isSwitchClosed !== false ? 22 : 16}
                  y2={item.isSwitchClosed !== false ? 0 : -26}
                  stroke={item.isSwitchClosed !== false ? '#0284C7' : '#DC2626'}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  style={{ transition: 'all 160ms ease-out' }}
                />
                <circle
                  cx={item.isSwitchClosed !== false ? 22 : 16}
                  cy={item.isSwitchClosed !== false ? 0 : -26}
                  r="5.5"
                  fill="#DC2626"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  style={{ transition: 'all 160ms ease-out' }}
                />
              </g>
            </g>
          )}

          {/* 1G. SİGORTA */}
          {role === 'FUSE' && (
            <g>
              <rect x="-28" y="-14" width="56" height="28" fill="#F8FAFC" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="2.2" />
              <line x1="-22" y1="-9" x2="22" y2="-9" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
              {cState?.isBurnedOutOrTripped ? (
                <g>
                  <circle cx="0" cy="0" r="9" fill="#475569" fillOpacity="0.28" />
                  <path d="M -26 0 L -7 -3 M 7 3 L 26 0" stroke="#991B1B" strokeWidth="2.6" strokeLinecap="round" />
                </g>
              ) : (
                <path d="M -26 0 Q 0 -3 26 0" fill="none" stroke="#DC2626" strokeWidth="2.4" />
              )}
              <rect x="-40" y="-16" width="13" height="32" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2.2" />
              <rect x="27" y="-16" width="13" height="32" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2.2" />
            </g>
          )}

          {/* 1H. AMPERMETRE */}
          {role === 'AMMETER' && (
            <g>
              <rect x="-30" y="-30" width="60" height="60" rx="10" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3.2" />
              <path d="M -20 2 A 20 20 0 0 1 20 2" fill="none" stroke="#CBD5E1" strokeWidth="2" />
              <line
                x1="0"
                y1="4"
                x2={Math.sin(Math.min(1.1, activeI * 0.25)) * 18}
                y2={4 - Math.cos(Math.min(1.1, activeI * 0.25)) * 18}
                stroke="#DC2626"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ transition: 'all 180ms ease-out' }}
              />
              <text x="0" y="22" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0D9488">A</text>
            </g>
          )}

          {/* 1I. ELEKTRİK MOTORU (Sürekli akıcı pervane dönüşü) */}
          {role === 'DC_FAN' && (
            <g>
              <rect x="-44" y="-22" width="44" height="44" rx="7" fill="#CBD5E1" stroke="#334155" strokeWidth="2.8" />
              <rect x="-35" y="-13" width="24" height="26" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
              <line x1="-29" y1="-13" x2="-29" y2="13" stroke="#D97706" strokeWidth="2.2" />
              <line x1="-23" y1="-13" x2="-23" y2="13" stroke="#D97706" strokeWidth="2.2" />
              <line x1="-17" y1="-13" x2="-17" y2="13" stroke="#D97706" strokeWidth="2.2" />
              <line x1="0" y1="0" x2="22" y2="0" stroke="#1E293B" strokeWidth="4.5" />
              <g transform={`translate(22, 0) rotate(${fanRotDeg})`}>
                <ellipse cx="0" cy="-18" rx="6" ry="15" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
                <ellipse cx="15" cy="9" rx="15" ry="6" transform="rotate(30 15 9)" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
                <ellipse cx="-15" cy="9" rx="15" ry="6" transform="rotate(-30 -15 9)" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
                <circle r="5.5" fill="#0F172A" />
              </g>
            </g>
          )}

          {/* 1J. ZİL (Sürekli titreşen tokmak ve yayılan ses dalgaları) */}
          {role === 'BUZZER' && (
            <g>
              <circle cx="-8" cy="-4" r="24" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
              <circle cx="-8" cy="-4" r="5.5" fill="#78350F" />
              <line
                x1="24"
                y1="20"
                x2={22 + buzzerShift}
                y2="-6"
                stroke="#334155"
                strokeWidth="3"
              />
              <circle
                cx={22 + buzzerShift}
                cy="-8"
                r="6.5"
                fill="#EA580C"
                stroke="#7C2D12"
                strokeWidth="1.8"
              />
              {activeI > 0.03 && (
                <g stroke="#EA580C" fill="none" strokeWidth="2.4" strokeLinecap="round">
                  <path
                    d={`M ${30 + pulseWave1 * 12} ${-16 - pulseWave1 * 6} A ${12 + pulseWave1 * 10} ${12 + pulseWave1 * 10} 0 0 1 ${30 + pulseWave1 * 12} ${4 + pulseWave1 * 6}`}
                    strokeOpacity={1 - pulseWave1}
                  />
                  <path
                    d={`M ${30 + pulseWave2 * 12} ${-16 - pulseWave2 * 6} A ${12 + pulseWave2 * 10} ${12 + pulseWave2 * 10} 0 0 1 ${30 + pulseWave2 * 12} ${4 + pulseWave2 * 6}`}
                    strokeOpacity={1 - pulseWave2}
                  />
                </g>
              )}
            </g>
          )}

          {/* 1K. ELEKTROMIKNATIS (Devre uçlu bobin + titreşen manyetik alan + çekilen iğneler) */}
          {role === 'ELECTROMAGNET' && (
            <g>
              {activeI > 0.03 && (
                <g stroke="#3B82F6" fill="none" strokeWidth="1.8" strokeDasharray="5 4" strokeOpacity={0.5 + 0.35 * Math.sin(visualTimeS * 5)}>
                  <ellipse cx="0" cy="-24" rx="52" ry="17" />
                  <ellipse cx="0" cy="24" rx="52" ry="17" />
                </g>
              )}
              <rect x="-46" y="-12" width="92" height="24" rx="5" fill="#64748B" stroke={isSelected ? '#0284C7' : '#1E293B'} strokeWidth="2.8" />
              <text x="-38" y="4" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#FEE2E2">N</text>
              <text x="38" y="4" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#DBEAFE">S</text>
              {[-24, -14, -4, 6, 16, 26].map((cx) => (
                <line key={cx} x1={cx} y1="-16" x2={cx + 3} y2="16" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
              ))}
              {activeI > 0.03 &&
                Array.from({ length: Math.min(4, Math.max(1, Math.round((emState?.attractedPinCount ?? 0) / 3))) }).map((_, i) => (
                  <g key={i} transform={`translate(${48 + i * 5}, ${-6 + i * 4}) rotate(${15 + i * 12})`}>
                    <line x1="0" y1="0" x2="10" y2="0" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="10" cy="0" r="2.2" fill="#DC2626" />
                  </g>
                ))}
            </g>
          )}
        </g>

        {/* Terminal A (+) >=44x44px tıkla-veya-sürükle kablo ucu */}
        <g
          transform={`translate(${-halfPx}, 0)`}
          onPointerDown={(e) =>
            onPointerDownTerminal(e, { pos: terms.a, itemId: item.id, terminal: 'A' })
          }
          className="cursor-crosshair"
        >
          <circle r="24" fill="transparent" />
          <TerminalStatusDot
            cx={0}
            cy={0}
            connected={termAConnected}
            highlightTarget={termATarget || (isWireModeActive && !termAConnected)}
            isPendingSource={termAPending}
          />
          {showPolarity && (
            <text x="0" y="-15" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">
              +
            </text>
          )}
        </g>

        {/* Terminal B (−) >=44x44px tıkla-veya-sürükle kablo ucu */}
        <g
          transform={`translate(${halfPx}, 0)`}
          onPointerDown={(e) =>
            onPointerDownTerminal(e, { pos: terms.b, itemId: item.id, terminal: 'B' })
          }
          className="cursor-crosshair"
        >
          <circle r="24" fill="transparent" />
          <TerminalStatusDot
            cx={0}
            cy={0}
            connected={termBConnected}
            highlightTarget={termBTarget || (isWireModeActive && !termBConnected)}
            isPendingSource={termBPending}
          />
          {showPolarity && (
            <text x="0" y="-15" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1E3A8A">
              −
            </text>
          )}
        </g>

        {showValues && (
          <g transform={`rotate(${item.angleDeg})`}>
            <SvgTelemetryPill
              x={0}
              y={58}
              segments={pillSegments}
              bg={isShort || cState?.isBurnedOutOrTripped ? '#FEF2F2' : '#FFFFFF'}
              border={isShort ? '#DC2626' : isSelected ? '#0284C7' : '#CBD5E1'}
              color={isShort ? '#B91C1C' : '#0F172A'}
            />
          </g>
        )}
      </g>
    );
  }

  // 2. PUSULA & BAĞIMSIZ MIKNATIS
  if (item.kind === 'MAGNET_ITEM') {
    const mState = snapshot.electricity.magnetism.find((m) => m.id === item.id);
    if (!mState) return null;
    const isCompass = mState.magnetKind === 'COMPASS';
    const segs: SvgTextSegment[] = isCompass
      ? [{ text: `Pusula: ${mState.compassNeedleAngleDeg}°` }]
      : [{ text: `Manyetik Alan: ${mState.magneticFieldMT} mT  |  İğne: ${mState.attractedPinCount}` }];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {isCompass ? (
          <g>
            <circle r="36" fill="#FFFFFF" stroke={isSelected ? '#0284C7' : '#1E293B'} strokeWidth="3.2" />
            <circle r="30" fill="none" stroke="#CBD5E1" strokeWidth="1.4" />
            <text x="0" y="-20" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">K</text>
            <text x="0" y="27" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748B">G</text>
            <g transform={`rotate(${90 - mState.compassNeedleAngleDeg})`} style={{ transition: 'transform 160ms ease-out' }}>
              <polygon points="0,-25 7,0 -7,0" fill="#DC2626" />
              <polygon points="0,25 7,0 -7,0" fill="#F1F5F9" stroke="#475569" strokeWidth="1.2" />
            </g>
            <circle r="3.5" fill="#0F172A" />
          </g>
        ) : (
          <g transform={`rotate(${-item.angleDeg})`}>
            <ellipse cx="0" cy="-24" rx="54" ry="18" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="4 4" />
            <ellipse cx="0" cy="24" rx="54" ry="18" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="4 4" />
            <rect x="-54" y="-14" width="108" height="28" rx="5" fill="#64748B" stroke={isSelected ? '#0284C7' : '#1E293B'} strokeWidth="2.8" />
            <text x="-44" y="5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FEE2E2">N</text>
            <text x="44" y="5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#DBEAFE">S</text>
            {[-28, -16, -4, 8, 20, 32].map((cx) => (
              <line key={cx} x1={cx} y1="-19" x2={cx + 3} y2="19" stroke="#D97706" strokeWidth="5.5" strokeLinecap="round" />
            ))}
          </g>
        )}
        {showValues && <SvgTelemetryPill x={0} y={62} segments={segs} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 3. ELEKTROSKOP
  if (item.kind === 'ELECTROSTATIC_ITEM') {
    const eState = snapshot.electricity.electrostatics.find((e) => e.id === item.id);
    if (!eState) return null;
    const leafDeg = Math.max(4, eState.leafAngleDeg);
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <circle cx="0" cy="-50" r="16" fill="#FBBF24" stroke="#B45309" strokeWidth="2.6" />
        <circle cx="-5" cy="-55" r="4" fill="#FEF08A" />
        <rect x="-10" y="-26" width="20" height="8" rx="2" fill="#334155" />
        <line x1="0" y1="-34" x2="0" y2="4" stroke="#B45309" strokeWidth="3.8" />
        <circle cx="0" cy="14" r="34" fill="#F0F9FF" fillOpacity="0.65" stroke={isSelected ? '#0284C7' : '#334155'} strokeWidth="2.8" />
        <path d="M -22 -2 A 26 26 0 0 0 -22 28" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <line
          x1="0"
          y1="4"
          x2={-Math.sin((leafDeg * Math.PI) / 180) * 24}
          y2={4 + Math.cos((leafDeg * Math.PI) / 180) * 24}
          stroke="#F59E0B"
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: 'all 180ms ease-out' }}
        />
        <line
          x1="0"
          y1="4"
          x2={Math.sin((leafDeg * Math.PI) / 180) * 24}
          y2={4 + Math.cos((leafDeg * Math.PI) / 180) * 24}
          stroke="#F59E0B"
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: 'all 180ms ease-out' }}
        />
        {showValues && (
          <SvgTelemetryPill
            x={0}
            y={72}
            segments={[{ text: `Yük: ${eState.chargeMicroC} μC  |  Yaprak: ${eState.leafAngleDeg}°` }]}
            border={isSelected ? '#0284C7' : '#CBD5E1'}
          />
        )}
      </g>
    );
  }

  return null;
});
