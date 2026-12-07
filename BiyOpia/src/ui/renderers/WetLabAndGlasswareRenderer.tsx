/**
 * @file WetLabAndGlasswareRenderer.tsx
 * @description 2.5D Islak Laboratuvar ve Cam Malzeme SVG Renderlayıcısı:
 * - Hacimsel Kan Örnekleri (Şırınga / Beher / Tüp)
 * - Omurilik Kurbağası Refleks Askısı + Sarı Sinir İmpulsu + ms Kronometre
 * - Katalaz H2O2 Tüpleri (Köpük + Alev Testi)
 * - Su Üstü Tarçın/Karabiber Beheri (parçacıklar tek Canvas'ta çizilir)
 * - Besin Ayıraç Tüpleri, Havan ve Isıtıcı İstasyonları.
 */

import React from 'react';
import { BloodSampleEntity } from '../../core/BiologicalEntity.js';
import { BiologyWorld } from '../../core/BiologyWorld.js';
import { ToolId, WorkbenchStation } from '../workbenchTypes.js';

interface WetLabAndGlasswareRendererProps {
  readonly world: BiologyWorld;
  readonly bloodSamples: readonly BloodSampleEntity[];
  readonly stations: readonly WorkbenchStation[];
  readonly selectedId: string | null;
  readonly activeTool: ToolId;
  readonly showLabels: boolean;
  readonly onPointerDownBlood: (
    e: React.PointerEvent<SVGGElement>,
    sampleId: string
  ) => void;
  readonly onPointerDownStation: (
    e: React.PointerEvent<SVGGElement>,
    stationId: string
  ) => void;
  readonly onTapTarget: (kind: 'BLOOD_SAMPLE' | 'STATION', id: string) => void;
}

export const WetLabAndGlasswareRenderer: React.FC<
  WetLabAndGlasswareRendererProps
> = React.memo(({
  world,
  bloodSamples,
  stations,
  selectedId,
  activeTool,
  showLabels,
  onPointerDownBlood,
  onPointerDownStation,
  onTapTarget,
}) => {
  return (
    <g>
      {/* HACİMSEL KAN ÖRNEKLERİ */}
      {bloodSamples.map((sample) => {
        const isSelected = selectedId === sample.id;
        return (
          <g
            key={sample.id}
            transform={`translate(${sample.position.x}, ${sample.position.y})`}
            onPointerDown={(e) => {
              if (activeTool === 'DROPPER') {
                e.stopPropagation();
                onTapTarget('BLOOD_SAMPLE', sample.id);
                return;
              }
              onPointerDownBlood(e, sample.id);
            }}
            className="cursor-grab active:cursor-grabbing"
          >
            <rect x={-26} y={-40} width={52} height={80} fill="transparent" />
            {sample.container === 'SYRINGE' ? (
              <g>
                <rect x={-10} y={-28} width={20} height={48} rx={4} fill="#E0F2FE" stroke={isSelected ? '#0F766E' : '#475569'} strokeWidth={isSelected ? 3 : 1.5} />
                <rect x={-8} y={-8} width={16} height={26} rx={2} fill="#B91C1C" />
                <line x1={0} y1={-40} x2={0} y2={-28} stroke="#64748B" strokeWidth={4} />
                <line x1={-10} y1={-40} x2={10} y2={-40} stroke="#334155" strokeWidth={3} strokeLinecap="round" />
                <line x1={0} y1={20} x2={0} y2={34} stroke="#64748B" strokeWidth={2} />
              </g>
            ) : (
              <g>
                <rect x={-16} y={-26} width={32} height={52} rx={8} fill="#E0F2FE" stroke={isSelected ? '#0F766E' : '#475569'} strokeWidth={isSelected ? 3 : 1.5} />
                <rect x={-14} y={-2} width={28} height={26} rx={5} fill="#B91C1C" />
              </g>
            )}
            <text y={50} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A" className="font-mono tabular-nums pointer-events-none">
              {sample.volumeMl} mL ({sample.bloodGroup.abo}{sample.bloodGroup.rh})
            </text>
          </g>
        );
      })}

      {/* ISLAK LAB & CAM MALZEME İSTASYONLARI */}
      {stations.map((st) => {
        const isSelected = selectedId === st.id;

        if (st.kind === 'REFLEX_STAND') {
          const rig = st.linkedId ? world.wetLab.getReflexRig(st.linkedId) : undefined;
          const legAngle = rig?.legFlexionAngleDeg ?? 0;
          const imp = rig?.impulseProgress01 ?? 0;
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
              <rect x={-70} y={-95} width={140} height={190} fill="transparent" />
              {/* Statif Kaide ve Direk */}
              <rect x={-52} y={76} width={104} height={12} rx={4} fill="#334155" stroke={isSelected ? '#0F766E' : '#0F172A'} strokeWidth={isSelected ? 3 : 1.5} />
              <line x1={-36} y1={76} x2={-36} y2={-82} stroke="#475569" strokeWidth={5} />
              <line x1={-36} y1={-76} x2={14} y2={-76} stroke="#0F766E" strokeWidth={4} />
              <line x1={12} y1={-76} x2={12} y2={-48} stroke="#94A3B8" strokeWidth={2} strokeDasharray="3 3" />

              {/* Başı Ayrılmış Kurbağa Gövdesi */}
              <ellipse cx={12} cy={-24} rx={16} ry={24} fill="#65A30D" stroke="#365314" strokeWidth={1.6} />
              {/* Sağ Bacak */}
              <g transform={`translate(20, -2) rotate(${-legAngle})`}>
                <path d="M0,0 L8,24 L2,46" fill="none" stroke="#4D7C0F" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </g>
              {/* Sol Bacak */}
              <path d="M4,-2 L-2,24 L4,44" fill="none" stroke="#4D7C0F" strokeWidth={6} strokeLinecap="round" />

              {/* Omurilikten Geçen Sarı Sinir İmpulsu */}
              <path d="M18,22 Q12,-14 14,-34 Q18,-10 22,18" fill="none" stroke="#FACC15" strokeWidth={2} strokeDasharray="3 3" />
              {rig?.reflexTriggered && imp < 1 && (
                <circle
                  cx={14 + Math.sin(imp * Math.PI) * 6}
                  cy={20 - Math.sin(imp * Math.PI) * 52}
                  r={5}
                  fill="#FDE047"
                  stroke="#CA8A04"
                  strokeWidth={1.5}
                />
              )}

              {/* Alt Asit Beheri */}
              <path d="M-4,44 L-4,74 L36,74 L36,44 Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth={1.5} />
              <rect x={-2} y={54} width={36} height={18} fill="#F59E0B" opacity={0.45} />

              {/* Ölçüm Rozeti */}
              <g transform="translate(0, 102)" className="pointer-events-none">
                <rect x={-64} y={-10} width={128} height={20} rx={6} fill="#0F172A" opacity={0.9} />
                <text x={0} y={4} textAnchor="middle" className="fill-white text-[10px] font-bold tabular-nums">
                  {rig?.reflexTriggered
                    ? `Tepki: ${rig.latencyMs} ms (${Math.round(rig.legFlexionAngleDeg)}°)`
                    : rig && !rig.spinalCordIntact
                      ? 'Omurilik Tahrip (0°)'
                      : rig?.localAnestheticApplied
                        ? 'Anestezik (Refleks Yok)'
                        : 'Omurilik Kurbağası Askısı'}
                </text>
              </g>
            </g>
          );
        }

        if (st.kind === 'CATALASE_TUBE') {
          const tube = st.linkedId ? world.wetLab.getCatalaseTube(st.linkedId) : undefined;
          const foamH = tube?.foamHeightMm ?? 0;
          const flame = tube ? world.wetLab.performFlameTest(tube.id) : null;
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
              <rect x={-32} y={-74} width={64} height={150} fill="transparent" />
              <path
                d="M-16,-58 L16,-58 L16,38 C16,49 8,56 0,56 C-8,56 -16,49 -16,38 Z"
                fill="#E0F2FE"
                stroke={isSelected ? '#0F766E' : '#0284C7'}
                strokeWidth={isSelected ? 3 : 1.6}
              />
              {/* H2O2 Sıvısı */}
              <path d="M-14,4 L14,4 L14,38 C14,47 7,53 0,53 C-7,53 -14,47 -14,38 Z" fill="#BAE6FD" opacity={0.72} />
              {/* Köpük Sütunu */}
              {foamH > 0 && (
                <rect
                  x={-14}
                  y={Math.max(-52, 4 - foamH * 0.7)}
                  width={28}
                  height={Math.min(56, foamH * 0.7)}
                  rx={4}
                  fill="#F8FAFC"
                  opacity={0.9}
                />
              )}
              {/* Karaciğer Dokusu */}
              <ellipse
                cx={0}
                cy={40}
                rx={tube?.tissueState === 'CRUSHED' ? 11 : 8}
                ry={5}
                fill={tube?.tissueState === 'BOILED' ? '#9CA3AF' : '#991B1B'}
              />
              {/* Alev Parlama Göstergesi */}
              {flame && flame.ok && flame.data.reignitesFlame && (
                <path d="M-6,-60 Q0,-80 6,-60 Z" fill="#F97316" stroke="#FDE047" strokeWidth={1.2} />
              )}
              <g transform="translate(0, 74)" className="pointer-events-none">
                <rect x={-48} y={-10} width={96} height={20} rx={6} fill="#0F172A" opacity={0.86} />
                <text x={0} y={4} textAnchor="middle" className="fill-white text-[9.5px] font-bold tabular-nums">
                  {st.titleTr}, {tube ? `${tube.o2RateMlPerSec} mL/s` : 'H2O2'}
                </text>
              </g>
            </g>
          );
        }

        if (st.kind === 'BEAKER_SURFACE') {
          const beaker = st.linkedId
            ? world.wetLab.getSurfaceTensionBeaker(st.linkedId)
            : undefined;
          const r = beaker?.beakerRadiusPx ?? 85;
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
              <circle r={r + 12} fill="#E0F2FE" stroke={isSelected ? '#0F766E' : '#0369A1'} strokeWidth={isSelected ? 3.5 : 2} />
              <circle r={r} fill="#BAE6FD" stroke="#0284C7" strokeWidth={1.2} />
              <g transform={`translate(0, ${r + 24})`} className="pointer-events-none">
                <rect x={-68} y={-10} width={136} height={20} rx={6} fill="#0F172A" opacity={0.88} />
                <text x={0} y={4} textAnchor="middle" className="fill-white text-[10px] font-bold tabular-nums">
                  Yüzey Gerilimi: {beaker ? beaker.surfaceTensionMnPerM : 72.8} mN/m
                </text>
              </g>
            </g>
          );
        }

        if (st.kind === 'FOOD_TEST_TUBE') {
          const testRes = st.lastReagent
            ? world.wetLab.runFoodIndicatorTest({
                foodSample: st.foodSample ?? 'STARCH',
                reagent: st.lastReagent,
                isHeated: Boolean(st.isHeated),
              })
            : null;
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => {
                if (activeTool === 'DROPPER' || activeTool === 'HEATER') {
                  e.stopPropagation();
                  onTapTarget('STATION', st.id);
                  return;
                }
                onPointerDownStation(e, st.id);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <rect x={-28} y={-68} width={56} height={138} fill="transparent" />
              <path
                d="M-15,-52 L15,-52 L15,34 C15,44 7,50 0,50 C-7,50 -15,44 -15,34 Z"
                fill="#E0F2FE"
                stroke={isSelected ? '#0F766E' : '#0284C7'}
                strokeWidth={isSelected ? 3 : 1.5}
              />
              <path
                d="M-13,4 L13,4 L13,34 C13,42 6,48 0,48 C-6,48 -13,42 -13,34 Z"
                fill={testRes ? testRes.resultColorHex : '#E2E8F0'}
                opacity={0.88}
              />
              {st.isHeated && (
                <path d="M-8,62 Q0,48 8,62 Z" fill="#F97316" />
              )}
              <g transform="translate(0, 72)" className="pointer-events-none">
                <rect x={-56} y={-10} width={112} height={20} rx={6} fill="#0F172A" opacity={0.86} />
                <text x={0} y={4} textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                  {testRes ? `${st.foodSample} (${testRes.colorNameTr})` : `${st.foodSample ?? 'STARCH'} Tüpü`}
                </text>
              </g>
            </g>
          );
        }

        if (st.kind === 'MORTAR') {
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <circle r={48} fill="transparent" />
              <path
                d="M-32,-8 C-32,22 -18,32 0,32 C18,32 32,22 32,-8 Z"
                fill="#F1F5F9"
                stroke={isSelected ? '#0F766E' : '#64748B'}
                strokeWidth={isSelected ? 3.5 : 2}
              />
              <line x1={4} y1={-4} x2={34} y2={-36} stroke="#94A3B8" strokeWidth={9} strokeLinecap="round" />
              {showLabels && (
                <text y={48} textAnchor="middle" className="fill-slate-800 text-[10px] font-bold pointer-events-none">
                  Havan (Doku Ezme)
                </text>
              )}
            </g>
          );
        }

        if (st.kind === 'HEATER') {
          return (
            <g
              key={st.id}
              transform={`translate(${st.position.x}, ${st.position.y})`}
              onPointerDown={(e) => onPointerDownStation(e, st.id)}
              className="cursor-grab active:cursor-grabbing"
            >
              <circle r={48} fill="transparent" />
              <rect
                x={-36}
                y={10}
                width={72}
                height={20}
                rx={5}
                fill="#334155"
                stroke={isSelected ? '#0F766E' : '#0F172A'}
                strokeWidth={isSelected ? 3 : 1.5}
              />
              <rect x={-26} y={4} width={52} height={6} fill="#EF4444" />
              <path d="M-12,2 Q0,-26 12,2 Z" fill="#F97316" />
              <path d="M-6,2 Q0,-14 6,2 Z" fill="#FDE047" />
              {showLabels && (
                <text y={48} textAnchor="middle" className="fill-slate-800 text-[10px] font-bold pointer-events-none">
                  Isıtıcı (95 °C)
                </text>
              )}
            </g>
          );
        }

        return null;
      })}
    </g>
  );
});
