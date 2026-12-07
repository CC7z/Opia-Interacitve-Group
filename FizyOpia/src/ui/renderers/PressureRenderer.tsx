/**
 * @file PressureRenderer.tsx
 * @description 14 Basınç & Akışkanlar aracının tamamı için PhET seviyesinde animasyonlu SVG çizici.
 * - Venturi akış parçacıkları, gaz molekülleri, yüzen cisim dalgalanması, orantılı piston genişlikleri.
 */

import React from 'react';
import { SvgTelemetryPill, SvgTextSegment } from '../components/PhysicsSymbol.js';
import { PIXELS_PER_METER, RendererProps } from './MechanicsRenderer.js';

function getMaterialColors(materialName?: string): { fill: string; stroke: string; text: string } {
  switch (materialName) {
    case 'Ahşap':
      return { fill: '#D97706', stroke: '#78350F', text: '#FFFBEB' };
    case 'Buz':
      return { fill: '#BAE6FD', stroke: '#0284C7', text: '#0F172A' };
    case 'Alüminyum':
      return { fill: '#CBD5E1', stroke: '#475569', text: '#0F172A' };
    case 'Altın':
      return { fill: '#FACC15', stroke: '#A16207', text: '#422006' };
    case 'Tuğla':
      return { fill: '#EA580C', stroke: '#7C2D12', text: '#FFFFFF' };
    default:
      return { fill: '#475569', stroke: '#0F172A', text: '#F8FAFC' };
  }
}

export const PressureRenderer: React.FC<RendererProps> = React.memo(({
  item,
  items,
  snapshot,
  isSelected,
  showVectors,
  showValues,
  visualTimeS = 0,
  onPointerDownItem,
}) => {
  const pt = { x: item.x * PIXELS_PER_METER, y: -item.y * PIXELS_PER_METER };

  // 1. BASINÇ SÜNGERİ ZEMİNİ
  if (item.kind === 'SPONGE_GROUND') {
    const internalRec = item.spongeHasBlock
      ? snapshot.pressure.solidPressures.find((s) => s.id === `${item.id}_sponge_block`)
      : undefined;
    const touchingBlock = items.find(
      (b) =>
        b.kind === 'MASS_OBJECT' &&
        Math.abs(b.x - item.x) < 1.8 &&
        Math.abs(b.y - item.y) < 1.5
    );
    const externalRec = touchingBlock
      ? snapshot.pressure.solidPressures.find((s) => s.id === touchingBlock.id)
      : undefined;
    const activeRec = internalRec ?? externalRec ?? null;
    const depCm = activeRec ? activeRec.spongeDepressionCm : 0;
    const depPx = Math.min(36, depCm * 4.6);

    const isVert = item.spongeBlockIsVertical ?? false;
    const brickW = isVert ? 52 : 110;
    const brickH = isVert ? 100 : 50;

    const segments: SvgTextSegment[] = activeRec
      ? [
          { base: 'P' },
          { text: ` = ${activeRec.pressurePa} Pa  |  Δy = ${depCm} cm` },
        ]
      : [{ text: 'Üzerinde Yük Yok (0 Pa)' }];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {item.spongeHasBlock && activeRec && (
          <g transform={`translate(0, ${depPx * 0.85 - brickH})`} style={{ transition: 'transform 220ms ease-out' }}>
            <rect x={-brickW / 2} y="0" width={brickW} height={brickH} rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.6" />
            <line x1={-brickW / 2 + 8} y1="8" x2={brickW / 2 - 8} y2="8" stroke="#FDBA74" strokeWidth="1.6" strokeOpacity="0.6" />
            <text x="0" y={brickH / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
              {item.spongeBlockMassKg ?? 4} kg ({isVert ? 'S₂' : 'S₁'})
            </text>
          </g>
        )}

        <path
          d={`M -140 0 Q 0 ${depPx * 1.7} 140 0 L 140 56 L -140 56 Z`}
          fill="#FDE047"
          stroke={isSelected ? '#0284C7' : '#CA8A04'}
          strokeWidth="3"
        />
        {[-95, -52, -12, 32, 74, 108].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy={24 + (i % 2) * 12}
            r={3.5 + (i % 3)}
            fill="#CA8A04"
            fillOpacity="0.38"
          />
        ))}
        {depPx > 1 && (
          <g>
            <line x1="-145" y1="0" x2="145" y2="0" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
            <line x1="0" y1="0" x2="0" y2={depPx * 0.85} stroke="#DC2626" strokeWidth="2.2" />
          </g>
        )}
        {showValues && <SvgTelemetryPill x={0} y={86} segments={segments} border={isSelected ? '#0284C7' : '#F59E0B'} />}
      </g>
    );
  }

  // 2. KATI CİSİM / ÖZKÜTLE KÜPLERİ SETİ / TERS ÇEVRİLEBİLİR KESİK KONİ
  if (item.kind === 'MASS_OBJECT') {
    const rec = snapshot.pressure.solidPressures.find((s) => s.id === item.id);
    const isVert = item.isVerticalOrientation ?? false;
    const matStyle = getMaterialColors(item.materialName);

    const segments: SvgTextSegment[] = rec
      ? [
          { base: 'P' },
          { text: ` = ${rec.pressurePa} Pa  |  m = ${rec.massKg} kg  |  d = ${item.densityGPerCm3 ?? 7.8} g/cm³` },
        ]
      : [{ text: `${item.materialName ?? 'Cisim'} (${item.massKg ?? 4} kg, d = ${item.densityGPerCm3 ?? 7.8})` }];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {item.solidShape === 'TRUNCATED_CONE' ? (
          <g>
            <polygon
              points={isVert ? '-42,-36 42,-36 20,36 -20,36' : '-20,-36 20,-36 42,36 -42,36'}
              fill={matStyle.fill}
              stroke={isSelected ? '#0284C7' : matStyle.stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <line
              x1={isVert ? -20 : -42}
              y1="36"
              x2={isVert ? 20 : 42}
              y2="36"
              stroke="#DC2626"
              strokeWidth="4"
            />
          </g>
        ) : item.catalogId === 'pres-density-set' ? (
          <g>
            <rect x="-64" y="-6" width="22" height="32" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="1.8" opacity="0.7" />
            <rect x="-38" y="2" width="20" height="24" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" opacity="0.7" />
            <rect x="-14" y="-22" width="54" height="48" rx="6" fill={matStyle.fill} stroke={isSelected ? '#0284C7' : matStyle.stroke} strokeWidth="3" />
            <line x1="-8" y1="-15" x2="32" y2="-15" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" />
            <text x="13" y="-1" textAnchor="middle" fontSize="12" fontWeight="900" fill={matStyle.text}>
              {item.materialName ?? 'Altın'}
            </text>
            <text x="13" y="15" textAnchor="middle" fontSize="11" fontWeight="800" fill={matStyle.text}>
              {item.massKg ?? 2} kg
            </text>
          </g>
        ) : (
          <g>
            <rect
              x={isVert ? -25 : -44}
              y={isVert ? -44 : -25}
              width={isVert ? 50 : 88}
              height={isVert ? 88 : 50}
              rx="6"
              fill={matStyle.fill}
              stroke={isSelected ? '#0284C7' : matStyle.stroke}
              strokeWidth="2.8"
            />
            <line
              x1={isVert ? -18 : -36}
              y1={isVert ? -37 : -18}
              x2={isVert ? 18 : 36}
              y2={isVert ? -37 : -18}
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="2"
            />
          </g>
        )}

        {item.catalogId !== 'pres-density-set' && (
          <text x="0" y="5" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={matStyle.text}>
            {item.massKg ?? 4} kg
          </text>
        )}
        {showValues && <SvgTelemetryPill x={0} y={68} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 3. SIVI KAPLARI & ÖZEL BASINÇ DÜZENEKLERİ
  if (item.kind === 'FLUID_CONTAINER') {
    const cSnap = snapshot.pressure.fluidContainers.find((c) => c.id === item.id);
    if (!cSnap) return null;
    const fluidColor = item.fluidColorHex ?? '#38BDF8';
    const strokeSel = isSelected ? '#0284C7' : '#1E293B';

    // 3A. TORRICELLI CIVA BAROMETRESİ
    if (cSnap.containerKind === 'TORRICELLI_BAROMETER') {
      const tubeLenPx = Math.min(185, cSnap.torricelliTubeLengthCm * 1.45);
      const fillRatio = Math.min(
        1.0,
        cSnap.torricelliColumnLengthCm / Math.max(1, cSnap.torricelliTubeLengthCm)
      );
      const colPx = tubeLenPx * fillRatio;

      const segments: SvgTextSegment[] = cSnap.torricelliFilledToTop
        ? [
            { text: `Boru Tam Dolu (Vakum Yok)  |  ` },
            { base: 'h', sub: 'dikey' },
            { text: ` = ${cSnap.torricelliHeightCm} cm` },
          ]
        : [
            { base: 'h' },
            { text: ` = ${cSnap.torricelliHeightCm} cm  |  ` },
            { base: 'P', sub: '0' },
            { text: ` = ${snapshot.assumptions.atmosphericPressureKPa} kPa` },
          ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <path d="M -82 18 L -82 58 Q -82 64 -74 64 L 74 64 Q 82 64 82 58 L 82 18" fill="#E2E8F0" stroke={strokeSel} strokeWidth="3" />
          <rect x="-79" y="28" width="158" height="33" rx="4" fill={fluidColor} />
          <ellipse cx="0" cy="28" rx="78" ry="4" fill="#CBD5E1" />

          <g transform={`translate(0, 34) rotate(${cSnap.torricelliTubeTiltDeg})`} style={{ transition: 'transform 200ms ease-out' }}>
            <path
              d={`M -15 8 L -15 ${-tubeLenPx} A 15 15 0 0 1 15 ${-tubeLenPx} L 15 8`}
              fill="#F8FAFC"
              fillOpacity="0.88"
              stroke={strokeSel}
              strokeWidth="2.8"
            />
            <rect x="-12" y={-colPx} width="24" height={colPx + 8} fill={fluidColor} />
            <line x1="-8" y1={-tubeLenPx + 8} x2="-8" y2="0" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="2.5" strokeLinecap="round" />
            {Array.from({ length: 8 }).map((_, idx) => {
              const tickY = -((idx + 1) * (tubeLenPx / 9));
              return (
                <line
                  key={idx}
                  x1="7"
                  y1={tickY}
                  x2="15"
                  y2={tickY}
                  stroke="#DC2626"
                  strokeWidth={idx % 2 === 0 ? 2 : 1.2}
                />
              );
            })}
            {!cSnap.torricelliFilledToTop && (
              <text x="0" y={-tubeLenPx + 18} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">
                Vakum
              </text>
            )}
          </g>

          <line
            x1="56"
            y1="28"
            x2="56"
            y2={28 - Math.min(tubeLenPx, cSnap.torricelliHeightCm * 1.45)}
            stroke="#DC2626"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          {showValues && <SvgTelemetryPill x={0} y={96} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3B. PASCAL SU CENDERESİ (Orantılı piston genişlikleri)
    if (cSnap.containerKind === 'HYDRAULIC_LIFT') {
      const dy1 = Math.min(24, cSnap.piston1DisplacementCm * 2);
      const dy2 = Math.min(24, cSnap.piston2DisplacementCm * 2);
      const a1 = item.piston1AreaCm2 ?? 10;
      const a2 = item.piston2AreaCm2 ?? 50;
      const w1 = Math.max(24, Math.min(54, 18 + Math.sqrt(a1) * 4.5));
      const w2 = Math.max(36, Math.min(92, 24 + Math.sqrt(a2) * 5.2));
      const leftX = -98;
      const rightX = 98 - w2;
      const segments: SvgTextSegment[] = [
        { base: 'F', sub: '1' },
        { text: ` = ${item.hydraulicInputForceN ?? 20} N → ` },
        { base: 'F', sub: '2' },
        { text: ` = ${cSnap.hydraulicOutputForceN} N (${cSnap.hydraulicMechanicalAdvantage}×)` },
      ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <path
            d={`M ${leftX} -44 L ${leftX} 48 L 98 48 L 98 -44 L ${rightX} -44 L ${rightX} 18 L ${leftX + w1} 18 L ${leftX + w1} -44 Z`}
            fill={fluidColor}
            fillOpacity="0.68"
            stroke={strokeSel}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <g style={{ transition: 'transform 200ms ease-out' }} transform={`translate(0, ${dy1})`}>
            <rect x={leftX + 2} y="-32" width={w1 - 4} height="12" rx="2" fill="#1E293B" />
            <rect x={leftX + w1 * 0.15} y="-54" width={w1 * 0.7} height="22" rx="3" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
            <line x1={leftX + w1 * 0.5} y1="-76" x2={leftX + w1 * 0.5} y2="-57" stroke="#DC2626" strokeWidth="3" />
            <polygon points={`${leftX + w1 * 0.5},-54 ${leftX + w1 * 0.5 - 5},-62 ${leftX + w1 * 0.5 + 5},-62`} fill="#DC2626" />
          </g>

          <g style={{ transition: 'transform 200ms ease-out' }} transform={`translate(0, ${-dy2})`}>
            <rect x={rightX + 2} y="-24" width={w2 - 4} height="14" rx="2" fill="#1E293B" />
            <rect x={rightX + w2 * 0.18} y="-54" width={w2 * 0.64} height="30" rx="4" fill="#0284C7" stroke="#134E4A" strokeWidth="2" />
            <line x1={rightX + w2 * 0.5} y1="-56" x2={rightX + w2 * 0.5} y2="-84" stroke="#16A34A" strokeWidth="3.5" />
            <polygon points={`${rightX + w2 * 0.5},-88 ${rightX + w2 * 0.5 - 6},-78 ${rightX + w2 * 0.5 + 6},-78`} fill="#16A34A" />
          </g>

          {showValues && <SvgTelemetryPill x={0} y={84} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3C. VENTURI / PITOT AKIŞ BORUSU (Animasyonlu Akış Parçacıkları)
    if (cSnap.containerKind === 'VENTURI_TUBE') {
      const h1Px = Math.min(76, Math.max(8, cSnap.venturiWideColumnCm * 2.3));
      const h2Px = Math.min(76, Math.max(8, cSnap.venturiThroatColumnCm * 2.3));
      const flowSpeed = cSnap.venturiWideSpeedMps;
      const segments: SvgTextSegment[] = [
        { base: 'v', sub: '1' },
        { text: ` = ${cSnap.venturiWideSpeedMps} m/s → ` },
        { base: 'v', sub: '2' },
        { text: ` = ${cSnap.venturiThroatSpeedMps} m/s  |  ΔP = ${cSnap.venturiPressureDropPa} Pa` },
      ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <path
            d="M -128 -28 L -42 -28 L -18 -12 L 18 -12 L 42 -28 L 128 -28 L 128 28 L 42 28 L 18 12 L -18 12 L -42 28 L -128 28 Z"
            fill={fluidColor}
            fillOpacity="0.52"
            stroke={strokeSel}
            strokeWidth="3"
          />
          {/* Hareketli akış damlacıkları (dar boğazda hızlanır) */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const rawT = ((idx / 6) + visualTimeS * flowSpeed * 0.18) % 1;
            const px = -120 + rawT * 240;
            const inThroat = Math.abs(px) < 30;
            const py = ((idx % 3) - 1) * (inThroat ? 5 : 13);
            return (
              <circle
                key={idx}
                cx={px}
                cy={py}
                r={inThroat ? 3.5 : 4.2}
                fill={inThroat ? '#DC2626' : '#0369A1'}
                fillOpacity="0.82"
              />
            );
          })}

          <rect x="-86" y={-28 - 80} width="18" height="80" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2" />
          <rect x="-84" y={-28 - h1Px} width="14" height={h1Px} fill="#0284C7" />
          <rect x="-9" y={-12 - 80} width="18" height="80" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2" />
          <rect x="-7" y={-12 - h2Px} width="14" height={h2Px} fill="#0284C7" />

          {showValues && <SvgTelemetryPill x={0} y={66} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3D. BİLEŞİK KAPLAR
    if (cSnap.containerKind === 'COMMUNICATING_VESSELS') {
      const levelH = Math.min(68, Math.max(20, cSnap.fluidDepthCm * 2.4));
      const topFluidY = 40 - levelH;
      const segments: SvgTextSegment[] = [
        { text: `${cSnap.fluidName}  |  Eşit Seviye h = ${cSnap.fluidDepthCm} cm  |  ` },
        { base: 'P', sub: 'taban' },
        { text: ` = ${cSnap.bottomFluidPressurePa} Pa` },
      ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <rect x="-112" y="36" width="224" height="18" rx="6" fill={fluidColor} stroke={strokeSel} strokeWidth="2.8" />
          <rect x="-98" y="-44" width="20" height="82" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.4" />
          <rect x="-96" y={topFluidY} width="16" height={40 - topFluidY} fill={fluidColor} />
          <rect x="-54" y="-44" width="40" height="82" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.4" />
          <rect x="-52" y={topFluidY} width="36" height={40 - topFluidY} fill={fluidColor} />
          <polygon points="8,38 28,38 48,-44 28,-44" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.4" />
          <polygon
            points={`9,38 27,38 ${27 + ((40 - topFluidY) / 82) * 20},${topFluidY} ${9 + ((40 - topFluidY) / 82) * 20},${topFluidY}`}
            fill={fluidColor}
          />
          <rect x="74" y="-44" width="18" height="82" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.4" />
          <circle cx="83" cy="2" r="20" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.4" />
          <rect x="76" y={topFluidY} width="14" height={40 - topFluidY} fill={fluidColor} />
          {topFluidY < 18 && <circle cx="83" cy="2" r="18" fill={fluidColor} />}
          <line x1="-116" y1={topFluidY} x2="116" y2={topFluidY} stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 4" />
          {showValues && <SvgTelemetryPill x={0} y={86} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3E. ÇİFT SIVILI U-BORUSU (Doğru Su/Yağ Renkleri)
    if (cSnap.containerKind === 'U_TUBE_IMMISCIBLE') {
      const h1Px = Math.min(54, cSnap.fluidDepthCm * 2.2);
      const h2Px = Math.min(64, cSnap.secondFluidHeightCm * 2.2);
      const segments: SvgTextSegment[] = [
        { base: 'h', sub: '1' },
        { text: ` = ${cSnap.fluidDepthCm} cm (d=${cSnap.fluidDensityGPerCm3})  |  ` },
        { base: 'h', sub: '2' },
        { text: ` = ${cSnap.secondFluidHeightCm} cm (d=${cSnap.secondFluidDensityGPerCm3})` },
      ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <path d="M -54 -62 L -54 34 A 54 36 0 0 0 54 34 L 54 -62" fill="none" stroke={strokeSel} strokeWidth="24" strokeLinecap="round" />
          <path d="M -54 -62 L -54 34 A 54 36 0 0 0 54 34 L 54 -62" fill="none" stroke="#F8FAFC" strokeWidth="18" strokeLinecap="round" />
          {/* Alttaki yoğun sıvı (Su/Cıva rengi) */}
          <path d={`M -54 16 L -54 34 A 54 36 0 0 0 54 34 L 54 ${16 - h1Px}`} fill="none" stroke={fluidColor} strokeWidth="18" />
          {/* Sol koldaki hafif karışmayan sıvı (Zeytinyağı sarısı) */}
          <line x1="-54" y1="16" x2="-54" y2={16 - h2Px} stroke="#F59E0B" strokeWidth="18" />
          <line x1="-74" y1="16" x2="74" y2="16" stroke="#DC2626" strokeWidth="1.6" strokeDasharray="4 3" />
          {showValues && <SvgTelemetryPill x={0} y={96} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3F. AÇIK UÇLU VE KAPALI UÇLU GAZ MANOMETRELERİ
    if (cSnap.containerKind === 'U_TUBE' || cSnap.containerKind === 'U_TUBE_CLOSED') {
      const isClosed = cSnap.containerKind === 'U_TUBE_CLOSED';
      const diffPx = Math.max(-36, Math.min(36, cSnap.manometerLevelDiffCm * 1.1));
      const leftY = 2 + diffPx * 0.5;
      const rightY = 2 - diffPx * 0.5;

      const segments: SvgTextSegment[] = [
        { base: 'P', sub: 'gaz' },
        { text: ` = ${cSnap.manometerGasPressureKPa} kPa  |  Δh = ${cSnap.manometerLevelDiffCm} cm` },
      ];

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <circle cx="-98" cy="-24" r="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <text x="-98" y="-20" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#92400E">GAZ</text>
          <path d="M -70 -24 L -36 -24 L -36 34 A 42 32 0 0 0 48 34 L 48 -56" fill="none" stroke={strokeSel} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -70 -24 L -36 -24 L -36 34 A 42 32 0 0 0 48 34 L 48 -56" fill="none" stroke="#F8FAFC" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          {isClosed ? (
            <g>
              <rect x="37" y="-68" width="22" height="10" rx="4" fill="#0F172A" />
              <text x="48" y="-73" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#475569">Kapalı (Vakum)</text>
            </g>
          ) : (
            <text x="48" y="-70" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0284C7">Açık Uç (P₀)</text>
          )}
          <path d={`M -36 ${leftY} L -36 34 A 42 32 0 0 0 48 34 L 48 ${rightY}`} fill="none" stroke="#64748B" strokeWidth="14" />
          {showValues && <SvgTelemetryPill x={-16} y={94} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    // 3G. ARŞİMET SIVI TANKI & TAŞMA KABI (Tüm batırılan cisimleri çizer + yüzme dalgalanması)
    const firstBody = cSnap.submergedBodies[0];
    const segments: SvgTextSegment[] = firstBody
      ? [
          { base: 'F', sub: 'k' },
          { text: ` = ${firstBody.buoyancyForceN} N  |  ` },
          { base: item.isDynamometerWeighing ? 'T' : 'G' },
          { text: ` = ${item.isDynamometerWeighing ? firstBody.apparentWeightN : firstBody.weightInAirN} N  |  ${cSnap.containerKind === 'OVERFLOW_VESSEL' ? `Taşan = ${cSnap.overflowVolumeCm3} cm³` : firstBody.buoyancyState === 'FLOATING' ? 'Yüzüyor' : firstBody.buoyancyState === 'SUSPENDED' ? 'Askıda' : 'Batıyor'}` },
        ]
      : [
          { base: 'P', sub: 'taban' },
          { text: ` = ${cSnap.bottomFluidPressurePa} Pa (${cSnap.fluidName}, h=${cSnap.fluidDepthCm} cm)` },
        ];

    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        <rect x="-76" y="-26" width="152" height="94" rx="4" fill={fluidColor} fillOpacity="0.52" />
        <path d="M -76 -64 L -76 68 L 76 68 L 76 -64" fill="none" stroke={strokeSel} strokeWidth="3.5" strokeLinejoin="round" />
        {[-12, 8, 28, 48].map((ty) => (
          <line key={ty} x1="-76" y1={ty} x2="-62" y2={ty} stroke="#0369A1" strokeWidth="1.6" />
        ))}

        {cSnap.containerKind === 'OVERFLOW_VESSEL' && (
          <g>
            <path d="M 76 -24 L 106 -8" stroke={strokeSel} strokeWidth="5" strokeLinecap="round" />
            <rect x="96" y="4" width="44" height="64" rx="3" fill="#F8FAFC" stroke={strokeSel} strokeWidth="2.5" />
            <rect
              x="98"
              y={66 - Math.min(56, cSnap.overflowVolumeCm3 * 0.035)}
              width="40"
              height={Math.min(56, cSnap.overflowVolumeCm3 * 0.035)}
              fill={fluidColor}
            />
            {[18, 30, 42, 54].map((gy) => (
              <line key={gy} x1="96" y1={gy} x2="108" y2={gy} stroke="#0369A1" strokeWidth="1.5" />
            ))}
          </g>
        )}

        {cSnap.submergedBodies.map((body, idx) => {
          const bob = body.buoyancyState === 'FLOATING' ? Math.sin(visualTimeS * 2.6 + idx) * 3 : 0;
          const bY =
            (body.buoyancyState === 'FLOATING'
              ? -24
              : body.buoyancyState === 'SUSPENDED'
                ? 12
                : 42) + bob;
          const bX = cSnap.submergedBodies.length === 1 ? 0 : (idx - (cSnap.submergedBodies.length - 1) / 2) * 52;
          return (
            <g key={body.bodyId} transform={`translate(${bX}, ${bY})`} style={{ transition: 'transform 180ms ease-out' }}>
              {item.isDynamometerWeighing && idx === 0 && (
                <g>
                  <rect x="-14" y="-112" width="28" height="44" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
                  <line x1="-8" y1="-90" x2="8" y2="-90" stroke="#DC2626" strokeWidth="2.4" />
                  <line x1="0" y1="-68" x2="0" y2="-18" stroke="#334155" strokeWidth="2.5" />
                </g>
              )}
              <rect x="-24" y="-18" width="48" height="36" rx="5" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.4" />
              <text x="0" y="4" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#FFFFFF">
                d={body.densityGPerCm3}
              </text>
              {showVectors && (
                <g>
                  <line x1="34" y1="16" x2="34" y2="-22" stroke="#0284C7" strokeWidth="3.2" />
                  <polygon points="34,-26 28,-16 40,-16" fill="#0284C7" />
                  <text x="48" y="-8" fontSize="11" fontWeight="900" fill="#0369A1">Fk</text>
                </g>
              )}
            </g>
          );
        })}

        {showValues && <SvgTelemetryPill x={0} y={104} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  // 4. HAREKETLİ PİSTONLU GAZ SİLİNDİRİ & VAKUM FANUSU (Canlı Gaz Molekülleri)
  if (item.kind === 'GAS_BALLOON') {
    const gSnap = snapshot.pressure.balloonsAndGases.find((g) => g.id === item.id);
    if (!gSnap) return null;

    const segments: SvgTextSegment[] = [
      { base: 'P', sub: 'iç' },
      { text: ` = ${gSnap.internalPressureKPa} kPa  |  V = ${gSnap.currentVolumeL} L` },
    ];

    if (gSnap.gasKind === 'PISTON_CYLINDER') {
      const compRatio = item.pistonCompressionRatio ?? 1.0;
      const pistonY = 44 - Math.min(96, compRatio * 48);
      const chamberTop = pistonY + 14;
      const chamberBot = 44;
      const chamberH = Math.max(12, chamberBot - chamberTop);
      const speedScale = 1.6 / Math.max(0.3, compRatio);

      return (
        <g
          transform={`translate(${pt.x}, ${pt.y})`}
          onPointerDown={(e) => onPointerDownItem(e, item)}
          className="cursor-grab active:cursor-grabbing"
        >
          <rect x="-48" y="-70" width="96" height="118" rx="6" fill="#F0F9FF" stroke={isSelected ? '#0284C7' : '#1E293B'} strokeWidth="3" />
          <line x1="-28" y1={pistonY - 34} x2="28" y2={pistonY - 34} stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
          <line x1="0" y1={pistonY - 34} x2="0" y2={pistonY} stroke="#475569" strokeWidth="6" />
          <rect x="-45" y={pistonY} width="90" height="12" rx="2" fill="#1E293B" />
          {Array.from({ length: 8 }).map((_, idx) => {
            const phX = visualTimeS * (1.8 + (idx % 3) * 0.6) * speedScale + idx * 1.7;
            const phY = visualTimeS * (2.2 + (idx % 2) * 0.9) * speedScale + idx * 2.3;
            const gx = Math.sin(phX) * 34;
            const gy = chamberTop + (0.5 + 0.45 * Math.sin(phY)) * chamberH;
            return (
              <circle
                key={idx}
                cx={gx}
                cy={gy}
                r="3.2"
                fill="#0284C7"
              />
            );
          })}
          {showValues && <SvgTelemetryPill x={0} y={80} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
        </g>
      );
    }

    const rScaled = Math.min(54, Math.max(18, 28 * gSnap.radiusScaleFactor));
    return (
      <g
        transform={`translate(${pt.x}, ${pt.y})`}
        onPointerDown={(e) => onPointerDownItem(e, item)}
        className="cursor-grab active:cursor-grabbing"
      >
        {gSnap.gasKind === 'VACUUM_BELL_JAR' && (
          <g>
            <rect x="-84" y="48" width="168" height="10" rx="4" fill="#334155" />
            <path d="M -72 48 L -72 -32 A 72 64 0 0 1 72 -32 L 72 48 Z" fill="#EEF2FF" fillOpacity="0.52" stroke="#4F46E5" strokeWidth="3" />
          </g>
        )}
        <circle cx="0" cy="4" r={rScaled} fill="#EF4444" fillOpacity="0.88" stroke="#991B1B" strokeWidth="2.5" style={{ transition: 'r 200ms ease-out' }} />
        <circle cx={-rScaled * 0.3} cy={4 - rScaled * 0.3} r={rScaled * 0.18} fill="#FFFFFF" fillOpacity="0.4" />
        {showValues && <SvgTelemetryPill x={0} y={86} segments={segments} border={isSelected ? '#0284C7' : '#CBD5E1'} />}
      </g>
    );
  }

  return null;
});
