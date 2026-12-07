/**
 * @file MicroscopeAndBioRenderer.tsx
 * @description Gerçekçi 2.5D Bitki İllüstrasyonları (Elodea, Soğan, Bezelye),
 * Geniş Aydınlatmalı Optik Mikroskop Vizörü (Kaba & İnce Odak Tekerlekleri),
 * Bioenerji ve Genetik/Ekoloji SVG Renderlayıcısı.
 * - 1920x1080 akıllı tahta için 15px-16px okunaklı tipografi; yalnızca SVG gradyanları.
 */

import React, { useRef } from 'react';
import { BiologyWorld } from '../../core/BiologyWorld.js';
import { ToolId, WorkbenchStation } from '../workbenchTypes.js';

interface MicroscopeAndBioRendererProps {
  readonly world: BiologyWorld;
  readonly stations: readonly WorkbenchStation[];
  readonly selectedId: string | null;
  readonly activeTool: ToolId;
  readonly onPointerDownStation: (
    e: React.PointerEvent<SVGGElement>,
    stationId: string
  ) => void;
  readonly onTapTarget: (kind: 'STATION', id: string) => void;
  readonly onFocusWheelChange: (kind: 'COARSE' | 'FINE', delta: number) => void;
}

const LIGHT_BEAM_HEX: Record<string, string> = {
  VIOLET: '#8B5CF6',
  BLUE: '#3B82F6',
  GREEN: '#22C55E',
  YELLOW: '#EAB308',
  RED: '#EF4444',
  DARK: '#1E293B',
};

export const MicroscopeAndBioRenderer: React.FC<
  MicroscopeAndBioRendererProps
> = React.memo(({
  world,
  stations,
  selectedId,
  activeTool,
  onPointerDownStation,
  onTapTarget,
  onFocusWheelChange,
}) => {
  const wheelDragRef = useRef<{ kind: 'COARSE' | 'FINE'; lastY: number } | null>(null);

  return (
    <g>
      {stations.map((st) => {
        const isSelected = selectedId === st.id;

        /* ==============================================================
           1. GERÇEKÇİ BİTKİ İLLÜSTRASYONLARI (ELODEA, SOĞAN, BEZELYE)
           ============================================================== */
        if (st.kind === 'PLANT_SPECIMEN') {
          const pk = st.plantKind ?? 'ELODEA';
          return (
            <g
              key={st.id}
              data-plant-kind={pk}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => {
                if (activeTool === 'DROPPER') {
                  e.stopPropagation();
                  onTapTarget('STATION', st.id);
                  return;
                }
                onPointerDownStation(e, st.id);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              {pk === 'ELODEA' && (
                /* ELODEA SU BİTKİSİ (200x240px): Cam su kabı + boğumlu gövde + yapraklar + O2 kabarcıkları */
                <g data-silhouette="ELODEA">
                  <rect x={-76} y={-96} width={152} height={192} rx={18} fill="#E0F2FE" stroke={isSelected ? '#0F766E' : '#0284C7'} strokeWidth={isSelected ? 4 : 2.2} />
                  {/* Su yüzeyi menisküsü */}
                  <ellipse cx={0} cy={-66} rx={70} ry={10} fill="#7DD3FC" opacity={0.6} />
                  <rect x={-70} y={-66} width={140} height={154} rx={12} fill="#38BDF8" opacity={0.18} />
                  {/* Dip çakıl taşları */}
                  <ellipse cx={-34} cy={78} rx={18} ry={8} fill="#94A3B8" />
                  <ellipse cx={0} cy={80} rx={22} ry={9} fill="#64748B" />
                  <ellipse cx={36} cy={78} rx={16} ry={8} fill="#94A3B8" />
                  {/* Boğumlu yeşil gövde ve halkasal yapraklar */}
                  <path d="M0,76 Q-6,18 2,-48" fill="none" stroke="#15803D" strokeWidth={5.5} strokeLinecap="round" />
                  {[-34, -10, 14, 38, 58].map((ly, i) => (
                    <g key={ly} transform={`translate(${i % 2 === 0 ? 0 : -2}, ${ly})`}>
                      <ellipse cx={-26} cy={-4} rx={26} ry={7.5} fill="#22C55E" opacity={0.86} transform="rotate(-18 -26 -4)" stroke="#14532D" strokeWidth={1.1} />
                      <ellipse cx={26} cy={-4} rx={26} ry={7.5} fill="#22C55E" opacity={0.86} transform="rotate(18 26 -4)" stroke="#14532D" strokeWidth={1.1} />
                      <ellipse cx={0} cy={2} rx={16} ry={5.5} fill="#4ADE80" opacity={0.8} />
                    </g>
                  ))}
                  {/* Yükselen O2 kabarcıkları */}
                  <circle cx={14} cy={-56} r={4.5} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.3} />
                  <circle cx={-10} cy={-74} r={3.5} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.2} />
                  <circle cx={22} cy={-82} r={5} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.3} />
                  <rect x={-94} y={108} width={188} height={30} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
                  <text y={128} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                    Elodea Su Bitkisi
                  </text>
                </g>
              )}

              {pk === 'ONION' && (
                /* SOĞAN (170x210px): Katmanlı mor kabuk + yeşil uç filizi + saçak kökler */
                <g data-silhouette="ONION">
                  {/* Saçak kök demeti */}
                  <path
                    d="M-18,62 Q-28,84 -36,98 M-8,64 Q-12,86 -16,102 M0,66 L0,104 M8,64 Q12,86 16,102 M18,62 Q28,84 36,98"
                    fill="none"
                    stroke="#B45309"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                  {/* Yeşil uç filizleri */}
                  <path d="M-4,-58 Q-18,-86 -12,-104 Q-2,-84 2,-58 Z" fill="#22C55E" stroke="#15803D" strokeWidth={1.5} />
                  <path d="M4,-58 Q18,-84 14,-100 Q4,-82 -2,-58 Z" fill="#4ADE80" stroke="#15803D" strokeWidth={1.5} />
                  {/* Katmanlı mor soğan gövdesi */}
                  <path
                    d="M0,-64 C24,-36 74,-8 70,32 C66,62 36,74 0,74 C-36,74 -66,62 -70,32 C-74,-8 -24,-36 0,-64 Z"
                    fill="#C2410C"
                    stroke={isSelected ? '#0F766E' : '#581C87'}
                    strokeWidth={isSelected ? 4 : 2.2}
                  />
                  {/* Kabuk damarları */}
                  <path d="M0,-58 C-28,-22 -42,16 -24,68 M0,-58 C28,-22 42,16 24,68 M0,-58 L0,72" fill="none" stroke="#F5D0FE" strokeWidth={1.8} opacity={0.65} />
                  <rect x={-72} y={110} width={144} height={30} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
                  <text y={130} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                    Soğan Örneği
                  </text>
                </g>
              )}

              {pk === 'PEA' && (
                /* BEZELYE (220x160px): Açık kavisli yeşil bakla + parlak yeşil bezelye taneleri */
                <g data-silhouette="PEA">
                  {/* Sap */}
                  <path d="M-104,-20 Q-118,-36 -96,-44" fill="none" stroke="#15803D" strokeWidth={4} strokeLinecap="round" />
                  {/* Arka kabuk */}
                  <path
                    d="M-102,-18 Q-12,-66 106,-10 Q42,18 -102,-18 Z"
                    fill="#16A34A"
                    stroke={isSelected ? '#0F766E' : '#14532D'}
                    strokeWidth={isSelected ? 4 : 2}
                  />
                  {/* Ön açılmış kabuk */}
                  <path
                    d="M-102,-18 Q-16,66 106,-10 Q38,24 -102,-18 Z"
                    fill="#15803D"
                    stroke={isSelected ? '#0F766E' : '#14532D'}
                    strokeWidth={isSelected ? 4 : 2}
                  />
                  {/* Sıralı parlak bezelye taneleri */}
                  {[-62, -28, 6, 40, 72].map((px, idx) => {
                    const py = 2 + Math.sin((idx / 4) * Math.PI) * 14 - 4;
                    return (
                      <g key={px} transform={`translate(${px}, ${py})`}>
                        <circle r={15} fill="#4ADE80" stroke="#14532D" strokeWidth={1.5} />
                        <circle cx={-5} cy={-5} r={4} fill="#FFFFFF" opacity={0.75} />
                      </g>
                    );
                  })}
                  <rect x={-78} y={66} width={156} height={30} rx={10} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
                  <text y={86} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                    Bezelye Baklası
                  </text>
                </g>
              )}
            </g>
          );
        }

        /* ==============================================================
           2. GENİŞ AYDINLATMALI OPTİK MİKROSKOP VİZÖRÜ
           ============================================================== */
        if (st.kind === 'MICROSCOPE_STATION') {
          const optics = world.microscope.getOpticalState();
          const slide = optics.mountedSlideId
            ? world.microscope.getSlide(optics.mountedSlideId)
            : undefined;
          const blurOffset = optics.isInFocus ? 0 : Math.min(7, optics.blurRadiusPx * 0.6);
          const contentOpacity = optics.isInFocus
            ? 0.96
            : Math.max(0.32, 1 - optics.blurRadiusPx * 0.06);

          return (
            <g
              key={st.id}
              data-station-kind="MICROSCOPE_STATION"
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => {
                if (activeTool === 'DROPPER') {
                  e.stopPropagation();
                  onTapTarget('STATION', st.id);
                  return;
                }
                onPointerDownStation(e, st.id);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect
                x={-236}
                y={-200}
                width={472}
                height={400}
                rx={26}
                fill="#131C2E"
                stroke={isSelected ? '#2DD4BF' : '#334155'}
                strokeWidth={isSelected ? 3.5 : 2}
              />
              {/* Parlak aydınlatmalı dairesel optik vizör */}
              <circle cx={-48} cy={-14} r={154} fill="#38BDF8" opacity={0.12} className="pointer-events-none" />
              <circle cx={-48} cy={-14} r={146} fill="#F1F5F9" stroke="#475569" strokeWidth={7} />

              {/* Vizör İçeriği (optik odak dışı kontrast ve kontur simülasyonu) */}
              <g transform="translate(-48, -14)" opacity={contentOpacity}>
                {slide?.sampleKind === 'LEAF_STOMA' && (() => {
                  const openFactor = (slide.stomaAperturePct / 100) * 28 + 4;
                  return (
                    <g>
                      <path d={`M-52,0 Q-10,-${openFactor + 18} 52,0 Q-10,-10 -52,0 Z`} fill="#22C55E" stroke="#14532D" strokeWidth={2.5} />
                      <path d={`M-52,0 Q-10,${openFactor + 18} 52,0 Q-10,10 -52,0 Z`} fill="#22C55E" stroke="#14532D" strokeWidth={2.5} />
                      <ellipse cx={0} cy={0} rx={32} ry={openFactor * 0.48} fill="#0F172A" opacity={0.78} />
                    </g>
                  );
                })()}

                {(slide?.sampleKind === 'ONION_SKIN' || slide?.sampleKind === 'POTATO_TISSUE') && (
                  <g>
                    {[-56, 0, 56].map((x) =>
                      [-42, 20].map((y) => (
                        <g key={`${x}_${y}`} transform={`translate(${x}, ${y})`}>
                          <rect x={-25} y={-20} width={50} height={40} rx={4} fill="none" stroke="#166534" strokeWidth={2.4} />
                          <rect
                            x={-22 * slide.cellVolumeRatio * 0.85}
                            y={-17 * slide.cellVolumeRatio * 0.85}
                            width={44 * slide.cellVolumeRatio * 0.85}
                            height={34 * slide.cellVolumeRatio * 0.85}
                            rx={4}
                            fill={slide.stained ? '#93C5FD' : '#DCFCE7'}
                            stroke="#0284C7"
                            strokeWidth={1.4}
                          />
                        </g>
                      ))
                    )}
                  </g>
                )}

                {slide?.sampleKind === 'BLOOD' && (
                  <g>
                    {[-56, 0, 54, -30, 32].map((x, idx) => (
                      <circle
                        key={idx}
                        cx={x}
                        cy={idx % 2 === 0 ? -30 : 32}
                        r={slide.cellState === 'HEMOLYZED' ? 26 : slide.cellState === 'CRENATED' ? 12 : 18}
                        fill="#EF4444"
                        opacity={slide.cellState === 'HEMOLYZED' ? 0.36 : 0.9}
                        stroke="#991B1B"
                        strokeWidth={2}
                      />
                    ))}
                  </g>
                )}

                {slide?.sampleKind === 'POND_WATER' &&
                  slide.microbes.map((m) => (
                    <g key={m.id} transform={`translate(${m.x * 1.3}, ${m.y * 1.3})`}>
                      {m.species === 'AMOEBA' && (
                        <path d="M-16,0 Q-10,-16 6,-10 Q20,-4 14,14 Q-4,20 -16,0 Z" fill="#93C5FD" stroke="#1D4ED8" strokeWidth={1.8} />
                      )}
                      {m.species === 'EUGLENA' && (
                        <ellipse rx={18} ry={7.5} fill="#22C55E" stroke="#14532D" strokeWidth={1.6} />
                      )}
                      {m.species === 'PARAMECIUM' && (
                        <ellipse rx={22} ry={10} fill="#FDE68A" stroke="#B45309" strokeWidth={1.6} />
                      )}
                    </g>
                  ))}

                {(slide?.sampleKind === 'ONION_ROOT_MITOSIS' || slide?.sampleKind === 'MEIOSIS_SLIDE') && (
                  <g>
                    <circle r={72} fill="#FAF5FF" stroke="#7E22CE" strokeWidth={2.5} />
                    <text y={-14} textAnchor="middle" fontSize={15} fontWeight={700} fill="#581C87">
                      {slide.divisionStageNameTr}
                    </text>
                    <text y={18} textAnchor="middle" fontSize={16} fontWeight={800} fill="#7E22CE" className="font-mono">
                      Kromozom: {slide.chromosomeCount}
                    </text>
                  </g>
                )}

                {!slide && (
                  <text y={6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#64748B">
                    Lam Yerleştirilmedi
                  </text>
                )}

                {blurOffset > 0 && (
                  <circle r={126} fill="none" stroke="#94A3B8" strokeWidth={blurOffset} opacity={0.32} />
                )}
              </g>

              {/* Sağda Büyük Dokunmatik KABA ve İNCE Odak Tekerlekleri */}
              {(['COARSE', 'FINE'] as const).map((kind, idx) => {
                const wx = idx === 0 ? 136 : 190;
                const val = idx === 0 ? Math.round(optics.coarseFocus0100) : Math.round(optics.fineFocus0100);
                return (
                  <g
                    key={kind}
                    transform={`translate(${wx}, -14)`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      wheelDragRef.current = { kind, lastY: e.clientY };
                    }}
                    onPointerMove={(e) => {
                      const drag = wheelDragRef.current;
                      if (!drag || drag.kind !== kind) return;
                      const dy = e.clientY - drag.lastY;
                      drag.lastY = e.clientY;
                      if (Math.abs(dy) > 0.5) {
                        onFocusWheelChange(kind, -dy * (kind === 'COARSE' ? 0.45 : 0.25));
                      }
                    }}
                    onPointerUp={(e) => {
                      wheelDragRef.current = null;
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                    }}
                    className="cursor-ns-resize"
                  >
                    <rect x={-26} y={-92} width={52} height={184} fill="transparent" />
                    <rect x={-16} y={-78} width={32} height={156} rx={10} fill={idx === 0 ? '#334155' : '#0F766E'} stroke="#94A3B8" strokeWidth={1.8} />
                    {[-54, -36, -18, 0, 18, 36, 54].map((ly) => (
                      <line key={ly} x1={-12} y1={ly} x2={12} y2={ly} stroke="#CBD5E1" strokeWidth={2.5} />
                    ))}
                    <text y={-92} textAnchor="middle" fontSize={14} fontWeight={800} fill="#E2E8F0">
                      {idx === 0 ? 'Kaba' : 'İnce'}
                    </text>
                    <text y={98} textAnchor="middle" fontSize={14} fontWeight={800} fill="#5EEAD4" className="font-mono tabular-nums">
                      {val}
                    </text>
                  </g>
                );
              })}

              <text x={-48} y={168} textAnchor="middle" fontSize={16} fontWeight={800} fill="#E2E8F0" className="font-mono tabular-nums pointer-events-none">
                {optics.totalMagnification}x, {optics.isInFocus ? 'NET ODAK' : 'BULANIK'}
              </text>
            </g>
          );
        }

        if (st.kind === 'BLOOD_TYPING_CARD') {
          const assay = st.linkedId
            ? world.genetics.getBloodTypingAssay(st.linkedId)
            : undefined;
          const slots = [
            { id: 'slotA', label: 'Anti-A', x: -78, data: assay?.slots.slotA },
            { id: 'slotB', label: 'Anti-B', x: 0, data: assay?.slots.slotB },
            { id: 'slotD', label: 'Anti-D', x: 78, data: assay?.slots.slotD },
          ] as const;
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => {
                if (activeTool === 'DROPPER') {
                  e.stopPropagation();
                  onTapTarget('STATION', st.id);
                  return;
                }
                onPointerDownStation(e, st.id);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-130} y={-68} width={260} height={136} rx={16} fill="#FFFFFF" stroke={isSelected ? '#0F766E' : '#94A3B8'} strokeWidth={isSelected ? 4 : 2} />
              {slots.map((s) => (
                <g key={s.id} transform={`translate(${s.x}, -10)`}>
                  <circle r={26} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={2} />
                  {s.data?.appliedSerum && !s.data.agglutinated && (
                    <circle r={17} fill="#EF4444" opacity={0.85} />
                  )}
                  {s.data?.agglutinated && (
                    <g fill="#991B1B">
                      <circle cx={-8} cy={-6} r={5} />
                      <circle cx={8} cy={-7} r={4.5} />
                      <circle cx={0} cy={6} r={5.5} />
                      <circle cx={-7} cy={9} r={4} />
                      <circle cx={9} cy={5} r={4.2} />
                    </g>
                  )}
                  <text y={42} textAnchor="middle" fontSize={15} fontWeight={700} fill="#334155">
                    {s.label}
                  </text>
                </g>
              ))}
              <text y={58} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0F172A" className="font-mono pointer-events-none">
                {assay?.detectedBloodGroup
                  ? `Sonuç: ${assay.detectedBloodGroup.abo}${assay.detectedBloodGroup.rh}`
                  : 'Kan Grubu Test Kartı'}
              </text>
            </g>
          );
        }

        if (st.kind === 'ELODEA_SETUP') {
          const photo = world.bioenergetics.getPhotosynthesisSnapshot();
          const beamColor = LIGHT_BEAM_HEX[photo.lightColor] ?? '#3B82F6';
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-124} y={-106} width={248} height={212} rx={16} fill="#FFFFFF" stroke={isSelected ? '#0F766E' : '#CBD5E1'} strokeWidth={isSelected ? 4 : 2} />
              {photo.lightColor !== 'DARK' && (
                <polygon points="-98,-32 -20,-58 -20,38 -98,14" fill={beamColor} opacity={0.3} />
              )}
              <rect x={-110} y={-28} width={20} height={40} rx={4} fill="#334155" />
              <rect x={-20} y={-56} width={104} height={116} rx={10} fill="#E0F2FE" stroke="#0284C7" strokeWidth={2} />
              <polygon points="0,42 64,42 40,-16 24,-16" fill="#FFFFFF" opacity={0.55} stroke="#0369A1" strokeWidth={1.4} />
              <path d="M32,38 L32,-6" stroke="#15803D" strokeWidth={4} />
              <ellipse cx={20} cy={22} rx={14} ry={5} fill="#22C55E" />
              <ellipse cx={44} cy={14} rx={14} ry={5} fill="#22C55E" />
              <text y={86} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0F172A" className="font-mono tabular-nums pointer-events-none">
                {photo.wavelengthNm}nm, {photo.bubblesPerMinute} O2/dk
              </text>
            </g>
          );
        }

        if (st.kind === 'FERMENTATION_SETUP') {
          const ferm = world.bioenergetics.getFermentationSnapshot();
          const bR = Math.min(44, 14 + ferm.balloonRadiusCm * 6);
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-86} y={-106} width={172} height={212} rx={16} fill="#FFFFFF" stroke={isSelected ? '#0F766E' : '#CBD5E1'} strokeWidth={isSelected ? 4 : 2} />
              <circle cx={0} cy={-44} r={bR} fill="#F59E0B" opacity={0.88} stroke="#B45309" strokeWidth={2} />
              <path d="M-12,-6 L-40,56 L40,56 L12,-6 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth={2} />
              <text y={86} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0F172A" className="font-mono tabular-nums pointer-events-none">
                CO2: {ferm.totalCo2Ml} mL, {ferm.temperatureC}°C
              </text>
            </g>
          );
        }

        if (st.kind === 'ENZYME_GRAPH') {
          const pts = world.bioenergetics.sampleEnzymeCurve('TEMPERATURE', {
            temperatureC: 37,
            pH: 7,
            substrateConcMm: 20,
            inhibitorKind: 'NONE',
            inhibitorConcMm: 0,
          });
          const polyline = pts
            .map((p) => `${-96 + (p.x / 80) * 192},${44 - (p.y / 100) * 92}`)
            .join(' ');
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-120} y={-84} width={240} height={168} rx={16} fill="#FFFFFF" stroke={isSelected ? '#0F766E' : '#CBD5E1'} strokeWidth={isSelected ? 4 : 2} />
              <polyline points="-96,-56 -96,44 100,44" fill="none" stroke="#475569" strokeWidth={2} />
              <polyline points={polyline} fill="none" stroke="#0F766E" strokeWidth={3.5} />
              <text y={68} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A" className="pointer-events-none">
                Enzim Hızı (0 – 80 °C)
              </text>
            </g>
          );
        }

        if (st.kind === 'DNA_STATION') {
          const tpl = st.dnaTemplate ?? 'TACAAATTC';
          const tr = world.genetics.transcribeAndTranslate(tpl);
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-136} y={-68} width={272} height={136} rx={16} fill="#FFFFFF" stroke={isSelected ? '#0F766E' : '#CBD5E1'} strokeWidth={isSelected ? 4 : 2} />
              <text y={-28} textAnchor="middle" fontSize={15} fontWeight={700} fill="#334155" className="font-mono">
                DNA: {tr.templateDna}
              </text>
              <text y={4} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0369A1" className="font-mono">
                mRNA: {tr.mRna}
              </text>
              <text y={36} textAnchor="middle" fontSize={16} fontWeight={800} fill="#BE123C" className="font-mono">
                {tr.aminoAcids.join(' - ')}
              </text>
            </g>
          );
        }

        if (st.kind === 'ECOSYSTEM_STATION') {
          const lake = st.linkedId ? world.genetics.getLakeEcosystem(st.linkedId) : undefined;
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-136} y={-74} width={272} height={148} rx={16} fill={lake?.eutrophicationActive ? '#DCFCE7' : '#E0F2FE'} stroke={isSelected ? '#0F766E' : '#0284C7'} strokeWidth={isSelected ? 4 : 2} />
              <text y={-32} textAnchor="middle" fontSize={16} fontWeight={800} fill="#0F172A">
                Göl Ekosistemi
              </text>
              <text y={4} textAnchor="middle" fontSize={15} fontWeight={700} fill="#166534" className="font-mono tabular-nums">
                Alg: {Math.round(lake?.algaeBiomass ?? 12)}, Balık: {Math.round(lake?.fishPopulation ?? 40)}
              </text>
              <text y={38} textAnchor="middle" fontSize={15} fontWeight={800} fill="#0C4A6E" className="font-mono tabular-nums">
                Çözünmüş O2: {lake?.dissolvedOxygenMgL ?? 9.4} mg/L
              </text>
            </g>
          );
        }

        if (st.kind === 'SLIDE_BLANK') {
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <polygon points="-76,12 24,-28 76,-4 -24,36" fill="#E0F2FE" stroke={isSelected ? '#0F766E' : '#0284C7'} strokeWidth={isSelected ? 3.5 : 2} />
              <polygon points="-24,6 14,-10 34,0 -4,16" fill="#FFFFFF" opacity={0.8} stroke="#0369A1" strokeWidth={1.4} />
              <text y={56} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                Lam ve Lamel
              </text>
            </g>
          );
        }

        if (st.kind === 'LIGHT_SOURCE') {
          const beamHex = LIGHT_BEAM_HEX[st.lightColor ?? 'BLUE'] ?? '#3B82F6';
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-56} y={-24} width={44} height={48} rx={8} fill="#334155" stroke={isSelected ? '#0F766E' : '#0F172A'} strokeWidth={2.5} />
              <polygon points="-12,-18 86,-48 86,48 -12,18" fill={beamHex} opacity={0.38} />
              <text y={56} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                Renkli Işık Kaynağı
              </text>
            </g>
          );
        }

        return null;
      })}
    </g>
  );
});
