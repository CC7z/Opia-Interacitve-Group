/**
 * @file OrganismAndDissectionRenderer.tsx
 * @description BioRender / PhET Standardında 2.5D Bilimsel Atlas Renderlayıcısı:
 * - Sert siyah kontur yok: tüm dış çizgiler dolgu renginin %30 koyu tonal rengindedir.
 * - 3 katmanlı ışık ve hacim: 3 duraklı SVG gradyan + ıslak doku parlama şeridi + iç gölge.
 * - Çift katmanlı (Closed + Cutaway) <clipPath> pürüzsüz neşter açılımı ve sıfır-çakışmalı etiketler.
 */

import React, { useRef } from 'react';
import { BioAssetKey, getBioAssetUrl } from '../../assets/bio/bioAssets.js';
import {
  AnatomicalLabel,
  IncisionLineId,
  OrganEntity,
  OrganType,
  SpecimenSpecies,
  WholeSpecimenEntity,
} from '../../core/BiologicalEntity.js';
import { ToolId } from '../workbenchTypes.js';

interface OrganismAndDissectionRendererProps {
  readonly specimens: readonly WholeSpecimenEntity[];
  readonly organs: readonly OrganEntity[];
  readonly selectedId: string | null;
  readonly activeTool: ToolId;
  readonly showLabels: boolean;
  readonly getLabels: (entityId: string) => AnatomicalLabel[];
  readonly onPointerDownEntity: (
    e: React.PointerEvent<SVGGElement>,
    kind: 'SPECIMEN' | 'ORGAN',
    id: string
  ) => void;
  readonly onScalpelProgress: (
    entityId: string,
    lineId: IncisionLineId | 'CROSS_SECTION',
    progress: number
  ) => void;
  readonly onForcepsExtract: (specimenId: string, organType: OrganType) => void;
  readonly onTargetTap: (kind: 'SPECIMEN' | 'ORGAN', id: string) => void;
}

interface PositionedLabel {
  id: string;
  nameTr: string;
  anchorX: number;
  anchorY: number;
  boxX: number;
  boxY: number;
  boxWidth: number;
  side: 'LEFT' | 'RIGHT';
}

const MIN_VERTICAL_STEP = 44;
const LABEL_BOX_HEIGHT = 32;

function computeBalancedLabels(
  labels: readonly AnatomicalLabel[],
  halfSpanX: number
): PositionedLabel[] {
  const leftRaw = labels.filter((l) => l.x < 0).sort((a, b) => a.y - b.y);
  const rightRaw = labels.filter((l) => l.x >= 0).sort((a, b) => a.y - b.y);

  const layoutSide = (
    items: readonly AnatomicalLabel[],
    side: 'LEFT' | 'RIGHT'
  ): PositionedLabel[] => {
    if (items.length === 0) return [];
    const ys = items.map((item) => item.y);
    for (let i = 1; i < ys.length; i++) {
      if (ys[i] - ys[i - 1] < MIN_VERTICAL_STEP) {
        ys[i] = ys[i - 1] + MIN_VERTICAL_STEP;
      }
    }
    const avgBefore = items.reduce((s, it) => s + it.y, 0) / items.length;
    const avgAfter = ys.reduce((s, y) => s + y, 0) / ys.length;
    const shift = avgBefore - avgAfter;

    return items.map((item, idx) => {
      const boxWidth = Math.max(102, Math.round(item.nameTr.length * 9.3 + 24));
      const boxY = Math.round(ys[idx] + shift);
      const boxX = side === 'LEFT' ? -(halfSpanX + 28) : halfSpanX + 28;
      return {
        id: item.id,
        nameTr: item.nameTr,
        anchorX: item.x,
        anchorY: item.y,
        boxX,
        boxY,
        boxWidth,
        side,
      };
    });
  };

  return [...layoutSide(leftRaw, 'LEFT'), ...layoutSide(rightRaw, 'RIGHT')];
}

const BalancedLabelLayer: React.FC<{
  labels: readonly AnatomicalLabel[];
  halfSpanX: number;
}> = ({ labels, halfSpanX }) => {
  const positioned = computeBalancedLabels(labels, halfSpanX);
  return (
    <g className="pointer-events-none" data-label-layer="true">
      {positioned.map((lbl) => {
        const elbowX = lbl.side === 'LEFT' ? lbl.boxX + 12 : lbl.boxX - 12;
        const rectX = lbl.side === 'LEFT' ? lbl.boxX - lbl.boxWidth : lbl.boxX;
        const textX = lbl.side === 'LEFT' ? lbl.boxX - 12 : lbl.boxX + 12;
        return (
          <g key={lbl.id} data-anatomical-label={lbl.id}>
            <polyline
              points={`${lbl.anchorX},${lbl.anchorY} ${elbowX},${lbl.boxY} ${lbl.boxX},${lbl.boxY}`}
              fill="none"
              stroke="#0D9488"
              strokeWidth={1.8}
            />
            <circle cx={lbl.anchorX} cy={lbl.anchorY} r={4.2} fill="#0D9488" stroke="#FFFFFF" strokeWidth={1.6} />
            <rect
              x={rectX}
              y={lbl.boxY - LABEL_BOX_HEIGHT / 2}
              width={lbl.boxWidth}
              height={LABEL_BOX_HEIGHT}
              rx={9}
              fill="#FFFFFF"
              stroke="#0D9488"
              strokeWidth={1.6}
            />
            <text
              x={textX}
              y={lbl.boxY + 5}
              textAnchor={lbl.side === 'LEFT' ? 'end' : 'start'}
              fontSize={15}
              fontWeight={700}
              fill="#0F172A"
            >
              {lbl.nameTr}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const REQUIRED_LINE_FOR_ORGAN: Record<OrganType, IncisionLineId> = {
  HEART: 'thoracic',
  LUNG: 'thoracic',
  LIVER: 'abdominal',
  STOMACH: 'abdominal',
  KIDNEY: 'abdominal',
  BRAIN: 'cranial',
  EYE: 'cranial',
};

function getVisualIncisionSegment(
  species: SpecimenSpecies,
  lineId: IncisionLineId
): { x1: number; y1: number; x2: number; y2: number } {
  if (species === 'SHEEP') {
    switch (lineId) {
      case 'cervical': return { x1: -125, y1: -56, x2: -125, y2: 24 };
      case 'thoracic': return { x1: -98, y1: -10, x2: 10, y2: -10 };
      case 'abdominal': return { x1: 14, y1: -10, x2: 122, y2: -4 };
      case 'cranial': return { x1: -206, y1: -96, x2: -154, y2: -96 };
    }
  }
  if (species === 'FROG') {
    switch (lineId) {
      case 'cervical': return { x1: -26, y1: -44, x2: 26, y2: -44 };
      case 'thoracic': return { x1: 0, y1: -36, x2: 0, y2: 4 };
      case 'abdominal': return { x1: 0, y1: 6, x2: 0, y2: 52 };
      case 'cranial': return { x1: -18, y1: -72, x2: 18, y2: -72 };
    }
  }
  switch (lineId) {
    case 'cervical': return { x1: -88, y1: -36, x2: -84, y2: 34 };
    case 'thoracic': return { x1: -72, y1: 26, x2: -16, y2: 30 };
    case 'abdominal': return { x1: -14, y1: 30, x2: 72, y2: 20 };
    case 'cranial': return { x1: -130, y1: -26, x2: -98, y2: -26 };
  }
}

function getOrganPosInSpecimen(
  species: SpecimenSpecies,
  organType: OrganType
): { x: number; y: number; color: string; stroke: string; shortTr: string } {
  if (species === 'SHEEP') {
    switch (organType) {
      case 'BRAIN': return { x: -182, y: -88, color: '#F472B6', stroke: '#9D174D', shortTr: 'Beyin' };
      case 'EYE': return { x: -202, y: -74, color: '#38BDF8', stroke: '#0369A1', shortTr: 'Göz' };
      case 'HEART': return { x: -58, y: 12, color: '#DC2626', stroke: '#881337', shortTr: 'Kalp' };
      case 'LUNG': return { x: -32, y: -26, color: '#FB7185', stroke: '#BE123C', shortTr: 'Akciğer' };
      case 'LIVER': return { x: 24, y: -14, color: '#991B1B', stroke: '#450A0A', shortTr: 'Karaciğer' };
      case 'STOMACH': return { x: 64, y: 18, color: '#EA580C', stroke: '#9A3412', shortTr: 'Mide' };
      case 'KIDNEY': return { x: 102, y: -22, color: '#B91C1C', stroke: '#5C1414', shortTr: 'Böbrek' };
    }
  }
  if (species === 'FROG') {
    switch (organType) {
      case 'BRAIN': return { x: 0, y: -68, color: '#F472B6', stroke: '#9D174D', shortTr: 'Beyin' };
      case 'EYE': return { x: 20, y: -70, color: '#38BDF8', stroke: '#0369A1', shortTr: 'Göz' };
      case 'HEART': return { x: 0, y: -22, color: '#DC2626', stroke: '#881337', shortTr: 'Kalp' };
      case 'LUNG': return { x: 22, y: -14, color: '#FB7185', stroke: '#BE123C', shortTr: 'Akciğer' };
      case 'LIVER': return { x: -16, y: 8, color: '#991B1B', stroke: '#450A0A', shortTr: 'Karaciğer' };
      case 'STOMACH': return { x: 16, y: 20, color: '#EA580C', stroke: '#9A3412', shortTr: 'Mide' };
      case 'KIDNEY': return { x: -14, y: 36, color: '#B91C1C', stroke: '#5C1414', shortTr: 'Böbrek' };
    }
  }
  switch (organType) {
    case 'BRAIN': return { x: -116, y: -22, color: '#F472B6', stroke: '#9D174D', shortTr: 'Beyin' };
    case 'EYE': return { x: -134, y: -14, color: '#38BDF8', stroke: '#0369A1', shortTr: 'Göz' };
    case 'HEART': return { x: -56, y: 22, color: '#DC2626', stroke: '#881337', shortTr: 'Kalp' };
    case 'LUNG': return { x: -74, y: 0, color: '#FB7185', stroke: '#BE123C', shortTr: 'Solungaç' };
    case 'LIVER': return { x: -18, y: 18, color: '#991B1B', stroke: '#450A0A', shortTr: 'Karaciğer' };
    case 'STOMACH': return { x: 22, y: 20, color: '#EA580C', stroke: '#9A3412', shortTr: 'Mide' };
    case 'KIDNEY': return { x: 52, y: -8, color: '#B91C1C', stroke: '#5C1414', shortTr: 'Böbrek' };
  }
}

export const OrganismAndDissectionRenderer: React.FC<
  OrganismAndDissectionRendererProps
> = React.memo(({
  specimens,
  organs,
  selectedId,
  activeTool,
  showLabels,
  getLabels,
  onPointerDownEntity,
  onScalpelProgress,
  onForcepsExtract,
  onTargetTap,
}) => {
  const scalpelDragRef = useRef<{
    entityId: string;
    lineId: IncisionLineId | 'CROSS_SECTION';
    startClientX: number;
    startClientY: number;
    startProgress: number;
  } | null>(null);

  return (
    <g>
      <defs>
        {/* 3 Duraklı BioRender Organik Gradyanlar (Sıfır sert siyah kontur) */}
        </defs>

      {/* ====================================================================
          1. BÜTÜN CANLILAR (TONAL KONTUR + 3 KATMANLI IŞIK + CLIPPATH KESİT)
          ==================================================================== */}
      {specimens.map((spec) => {
        const isSelected = selectedId === spec.id;
        const openProgress = Math.max(
          spec.incisions.thoracic.progress,
          spec.incisions.abdominal.progress,
          spec.incisions.cranial.progress
        );
        const clipId = `specimen_cut_clip_${spec.id}`;
        const closedAsset = getBioAssetUrl(`${spec.species.toLowerCase()}-closed` as BioAssetKey);
        const cutawayAsset = getBioAssetUrl(`${spec.species.toLowerCase()}-cutaway` as BioAssetKey);
        const labels = showLabels ? getLabels(spec.id) : [];

        const dims =
          spec.species === 'SHEEP'
            ? { w: 480, h: 310, halfX: 242 }
            : spec.species === 'FROG'
              ? { w: 215, h: 205, halfX: 114 }
              : { w: 340, h: 175, halfX: 176 };

        return (
          <g
            key={spec.id}
            data-specimen-species={spec.species}
            data-specimen-id={spec.id}
            transform={`translate(${spec.position.x}, ${spec.position.y})`}
            onPointerDown={(e) => {
              if (activeTool === 'DROPPER' || activeTool === 'SYRINGE') {
                e.stopPropagation();
                onTargetTap('SPECIMEN', spec.id);
                return;
              }
              onPointerDownEntity(e, 'SPECIMEN', spec.id);
            }}
            className="cursor-grab active:cursor-grabbing"
          >
            <defs>
              <clipPath id={clipId}>
                {spec.species === 'SHEEP' && (
                  <ellipse cx={16} cy={-6} rx={Math.max(0.1, 134 * openProgress)} ry={Math.max(0.1, 62 * openProgress)} />
                )}
                {spec.species === 'FROG' && (
                  <ellipse cx={0} cy={10} rx={Math.max(0.1, 44 * openProgress)} ry={Math.max(0.1, 56 * openProgress)} />
                )}
                {spec.species === 'FISH' && (
                  <ellipse cx={-6} cy={10} rx={Math.max(0.1, 96 * openProgress)} ry={Math.max(0.1, 42 * openProgress)} />
                )}
              </clipPath>
            </defs>

            {/* Tepsi üzerinde yumuşak temas gölgesi */}
            <ellipse cx={4} cy={dims.h / 2 - 4} rx={dims.w * 0.36} ry={14} fill="#64748B" opacity={0.22} className="pointer-events-none" />

            {/* ÜST KATMAN (CLOSED LAYER) */}
            {closedAsset ? (
              <image href={closedAsset} x={-dims.w / 2} y={-dims.h / 2} width={dims.w} height={dims.h} preserveAspectRatio="xMidYMid meet" />
            ) : spec.species === 'SHEEP' ? (
              <g data-silhouette="SHEEP">
                {/* Arka bacaklar (yumuşak koyu ton) */}
                <path d="M-92,52 L-100,136 L-86,144 L-74,136 L-70,56 Z" fill="#57534E" stroke="#3B3734" strokeWidth={1.6} />
                <path d="M108,52 L118,136 L132,144 L142,136 L132,54 Z" fill="#57534E" stroke="#3B3734" strokeWidth={1.6} />
                {/* Kuyruk */}
                <path d="M168,-26 Q210,-12 204,22 Q188,28 176,8 Z" fill="#E2E8F0" stroke="#A8A29E" strokeWidth={1.8} />
                {/* Ön bacaklar ve eklemler */}
                <path d="M-74,48 L-80,138 L-62,142 L-54,54 Z" fill="#475569" stroke="#44403C" strokeWidth={1.6} />
                <rect x={-82} y={134} width={22} height={12} rx={3.5} fill="#292524" stroke="#1C1917" strokeWidth={1.2} />
                <path d="M84,48 L92,138 L110,142 L106,52 Z" fill="#475569" stroke="#44403C" strokeWidth={1.6} />
                <rect x={90} y={134} width={22} height={12} rx={3.5} fill="#292524" stroke="#1C1917" strokeWidth={1.2} />
                {/* Kabarık yün gövde + iç gölge + parlama */}
                <path
                  d="M-128,-22 C-136,-66 -92,-96 -36,-92 C2,-106 58,-104 96,-88 C148,-92 184,-60 182,-12 C188,36 154,68 106,66 C64,76 8,74 -34,66 C-88,72 -130,44 -128,-22 Z"
                  fill="#E2E8F0"
                  stroke={isSelected ? '#0D9488' : '#A8A29E'}
                  strokeWidth={isSelected ? 3.5 : 2}
                />
                {/* Alt karın gölge poligonu */}
                <path d="M-116,28 C-74,64 78,72 162,30 C142,64 64,74 -34,66 C-86,70 -116,52 -116,28 Z" fill="#A8A29E" opacity={0.28} />
                {/* Üst yün parlama şeridi */}
                <path d="M-86,-72 Q12,-96 118,-68 Q62,-58 -86,-72 Z" fill="#FFFFFF" opacity={0.55} />
                <path d="M-86,-58 Q-64,-70 -44,-56 M-10,-64 Q18,-76 44,-60 M76,-54 Q104,-64 128,-44" fill="none" stroke="#D6CFC2" strokeWidth={2.4} strokeLinecap="round" />
                {/* Baş (cervical kesisi açıksa ayrık görünür) */}
                <g transform={spec.isDecerebrated ? 'translate(-22, -10)' : undefined}>
                  <path d="M-140,-42 C-164,-98 -216,-116 -236,-76 C-244,-54 -226,-26 -196,-20 C-170,-16 -148,-20 -132,-12 Z" fill="#475569" stroke="#44403C" strokeWidth={1.8} />
                  <path d="M-164,-82 Q-204,-96 -222,-66 Q-192,-68 -164,-82 Z" fill="#FFFDF9" opacity={0.22} />
                  <ellipse cx={-168} cy={-94} rx={25} ry={14} fill="#E2E8F0" stroke="#A8A29E" strokeWidth={1.5} />
                  <ellipse cx={-150} cy={-74} rx={22} ry={9} fill="#57534E" stroke="#3B3734" strokeWidth={1.5} transform="rotate(-24 -150 -74)" />
                  <circle cx={-194} cy={-66} r={6} fill="#292524" />
                  <circle cx={-196} cy={-68} r={2.2} fill="#FFFFFF" />
                  <ellipse cx={-228} cy={-50} rx={5.2} ry={3.2} fill="#292524" />
                </g>
              </g>
            ) : spec.species === 'FROG' ? (
              <g data-silhouette="FROG">
                {/* Perdeli arka bacaklar (tonal zeytin kontur) */}
                <path d="M-38,44 Q-96,42 -96,82 Q-80,98 -48,84 L-62,96 M-48,84 L-40,98 M-48,84 L-72,90" fill="none" stroke="#365314" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M-38,44 Q-96,42 -96,82 Q-80,98 -48,84" fill="none" stroke="#65A30D" strokeWidth={7} strokeLinecap="round" />
                <path d="M38,44 Q96,42 96,82 Q80,98 48,84 L62,96 M48,84 L40,98 M48,84 L72,90" fill="none" stroke="#365314" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M38,44 Q96,42 96,82 Q80,98 48,84" fill="none" stroke="#65A30D" strokeWidth={7} strokeLinecap="round" />
                {/* Kısa ön ayaklar */}
                <path d="M-40,-20 Q-78,-30 -84,-6 L-94,2 M-84,-6 L-82,8" fill="none" stroke="#3F6212" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                <path d="M40,-20 Q78,-30 84,-6 L94,2 M84,-6 L82,8" fill="none" stroke="#3F6212" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                {/* Gövde + ıslak amfibi parlaması + iç gölge */}
                <path
                  d="M0,-44 C38,-44 52,-8 48,34 C44,64 24,78 0,78 C-24,78 -44,64 -48,34 C-52,-8 -38,-44 0,-44 Z"
                  fill="#15803D"
                  stroke={isSelected ? '#0D9488' : '#2B470D'}
                  strokeWidth={isSelected ? 3.5 : 1.8}
                />
                <ellipse cx={0} cy={16} rx={30} ry={46} fill="#DCFCE7" opacity={0.52} />
                <ellipse cx={-16} cy={-10} rx={10} ry={26} fill="#FFFDF9" opacity={0.34} transform="rotate(-10 -16 -10)" />
                <circle cx={-32} cy={4} r={5.5} fill="#2B470D" opacity={0.45} />
                <circle cx={34} cy={18} r={6.5} fill="#2B470D" opacity={0.45} />
                <circle cx={-28} cy={42} r={4.8} fill="#2B470D" opacity={0.45} />
                {/* Baş ve altın halkalı gözler */}
                <g transform={spec.isDecerebrated ? 'translate(0, -14)' : undefined}>
                  <path d="M-36,-42 C-38,-82 -18,-96 0,-96 C18,-96 38,-82 36,-42 Z" fill="#15803D" stroke="#2B470D" strokeWidth={1.8} />
                  <ellipse cx={-10} cy={-74} rx={12} ry={5} fill="#FFFDF9" opacity={0.32} />
                  <circle cx={-22} cy={-74} r={10} fill="#FACC15" stroke="#854D0E" strokeWidth={1.6} />
                  <circle cx={22} cy={-74} r={10} fill="#FACC15" stroke="#854D0E" strokeWidth={1.6} />
                  <circle cx={-22} cy={-74} r={5} fill="#1C1917" />
                  <circle cx={22} cy={-74} r={5} fill="#1C1917" />
                  <circle cx={-24} cy={-76} r={2} fill="#FFFFFF" />
                  <circle cx={20} cy={-76} r={2} fill="#FFFFFF" />
                </g>
              </g>
            ) : (
              <g data-silhouette="FISH">
                <path d="M-42,-48 Q12,-86 68,-44 Q20,-38 -42,-48 Z" fill="#F59E0B" stroke="#075985" strokeWidth={1.5} />
                <path d="M-24,46 L-4,76 L26,48 Z" fill="#F59E0B" stroke="#075985" strokeWidth={1.4} />
                <path d="M46,42 L72,66 L88,36 Z" fill="#F59E0B" stroke="#075985" strokeWidth={1.4} />
                <path d="M114,-10 L166,-56 L146,0 L166,56 L114,10 Z" fill="#F59E0B" stroke="#075985" strokeWidth={1.6} />
                <path
                  d="M-164,0 C-140,-56 -44,-66 48,-46 C94,-36 122,-18 126,0 C122,18 94,36 48,46 C-44,66 -140,56 -164,0 Z"
                  fill="#38BDF8"
                  stroke={isSelected ? '#0D9488' : '#075985'}
                  strokeWidth={isSelected ? 3.5 : 1.8}
                />
                {/* Islak pul parlama şeridi */}
                <path d="M-118,-28 Q-12,-48 92,-20 Q12,-28 -118,-28 Z" fill="#FFFFFF" opacity={0.45} />
                <path d="M-92,-38 Q-74,0 -92,38" fill="none" stroke="#075985" strokeWidth={2.6} />
                <path d="M-76,14 Q-44,24 -48,44 Q-72,38 -76,14 Z" fill="#F59E0B" stroke="#075985" strokeWidth={1.4} />
                <path d="M-78,-4 Q10,-10 112,-2" fill="none" stroke="#0284C7" strokeWidth={1.4} strokeDasharray="5 4" />
                {[-40, -10, 20, 50, 80].map((sx) => (
                  <path key={sx} d={`M${sx},-22 Q${sx + 8},-12 ${sx},-2 M${sx + 12},4 Q${sx + 20},14 ${sx + 12},24`} fill="none" stroke="#BAE6FD" strokeWidth={1.3} opacity={0.75} />
                ))}
                <circle cx={-128} cy={-12} r={9} fill="#FFFFFF" stroke="#0369A1" strokeWidth={1.5} />
                <circle cx={-129} cy={-12} r={4.8} fill="#0C4A6E" />
                <circle cx={-131} cy={-14} r={2} fill="#FFFFFF" />
              </g>
            )}

            {/* ALT KATMAN (CUTAWAY LAYER) */}
            {openProgress > 0.02 && (
              <g clipPath={`url(#${clipId})`}>
                {cutawayAsset ? (
                  <image href={cutawayAsset} x={-dims.w / 2} y={-dims.h / 2} width={dims.w} height={dims.h} preserveAspectRatio="xMidYMid meet" />
                ) : (
                  <g>
                    <rect x={-dims.w / 2} y={-dims.h / 2} width={dims.w} height={dims.h} fill="#7F1D1D" />
                    {spec.species !== 'FISH' ? (
                      <g className="pointer-events-none" opacity={0.85}>
                        {spec.species === 'SHEEP' ? (
                          <>
                            {[-88, -66, -44, -22, 0].map((rx) => (
                              <path key={rx} d={`M${rx},-66 Q${rx - 8},-8 ${rx},46`} fill="none" stroke="#FFF1F2" strokeWidth={4} strokeLinecap="round" opacity={0.44} />
                            ))}
                            <path d="M-112,-6 L124,-6" stroke="#DC2626" strokeWidth={5} />
                            <path d="M-112,4 L124,4" stroke="#2563EB" strokeWidth={4.5} />
                          </>
                        ) : (
                          <>
                            <path d="M-4,-42 L-4,56" stroke="#DC2626" strokeWidth={3.5} />
                            <path d="M4,-42 L4,56" stroke="#2563EB" strokeWidth={3.5} />
                          </>
                        )}
                      </g>
                    ) : (
                      <g className="pointer-events-none">
                        <path d="M-84,-24 Q-70,0 -84,24" fill="none" stroke="#DC2626" strokeWidth={5} />
                        <path d="M-76,-22 Q-64,0 -76,22" fill="none" stroke="#EF4444" strokeWidth={4} />
                        <ellipse cx={22} cy={-16} rx={44} ry={14} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={1.6} />
                      </g>
                    )}

                    {spec.containedOrgans.map((orgType) => {
                      const reqLine = REQUIRED_LINE_FOR_ORGAN[orgType];
                      const isAccessible = spec.incisions[reqLine].isOpen;
                      const pos = getOrganPosInSpecimen(spec.species, orgType);
                      const rOrgan = spec.species === 'SHEEP' ? 22 : spec.species === 'FROG' ? 14 : 15;
                      return (
                        <g
                          key={orgType}
                          transform={`translate(${pos.x}, ${pos.y})`}
                          onPointerDown={(e) => {
                            if (activeTool === 'FORCEPS') {
                              e.stopPropagation();
                              onForcepsExtract(spec.id, orgType);
                            }
                          }}
                          className={activeTool === 'FORCEPS' && isAccessible ? 'cursor-pointer' : undefined}
                        >
                          <circle r={26} fill="transparent" />
                          {activeTool === 'FORCEPS' && isAccessible && (
                            <circle r={rOrgan + 6} fill="none" stroke="#10B981" strokeWidth={3} strokeDasharray="5 3" />
                          )}
                          <circle r={rOrgan} fill={pos.color} stroke={pos.stroke} strokeWidth={2} />
                          <ellipse cx={-rOrgan * 0.25} cy={-rOrgan * 0.28} rx={rOrgan * 0.35} ry={rOrgan * 0.2} fill="#FFFDF9" opacity={0.35} />
                          <text y={5} textAnchor="middle" fontSize={spec.species === 'SHEEP' ? 12 : 10} fontWeight={800} fill="#FFFFFF" className="pointer-events-none">
                            {pos.shortTr}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </g>
            )}

            {/* KILAVUZ KESİM HATLARI */}
            {(Object.keys(spec.incisions) as IncisionLineId[]).map((lineId) => {
              const inc = spec.incisions[lineId];
              const seg = getVisualIncisionSegment(spec.species, lineId);
              const canCut = activeTool === 'SCALPEL' && !inc.isOpen;
              return (
                <g
                  key={lineId}
                  data-incision-line={`${spec.id}:${lineId}`}
                  pointerEvents={canCut ? 'auto' : 'none'}
                  onPointerDown={(e) => {
                    if (!canCut) return;
                    e.stopPropagation();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    scalpelDragRef.current = {
                      entityId: spec.id,
                      lineId,
                      startClientX: e.clientX,
                      startClientY: e.clientY,
                      startProgress: inc.progress,
                    };
                    onScalpelProgress(spec.id, lineId, Math.max(inc.progress, 0.25));
                  }}
                  onPointerMove={(e) => {
                    const drag = scalpelDragRef.current;
                    if (!drag || drag.entityId !== spec.id || drag.lineId !== lineId) return;
                    const moved = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
                    onScalpelProgress(spec.id, lineId, Math.min(1, Math.max(0.25, drag.startProgress) + moved / 75));
                  }}
                  onPointerUp={(e) => {
                    const drag = scalpelDragRef.current;
                    if (!drag || drag.entityId !== spec.id || drag.lineId !== lineId) return;
                    scalpelDragRef.current = null;
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                    onScalpelProgress(spec.id, lineId, 1.0);
                  }}
                  className={canCut ? 'cursor-crosshair' : undefined}
                >
                  <line x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke="transparent" strokeWidth={48} strokeLinecap="round" />
                  {!inc.isOpen && (
                    <line
                      x1={seg.x1}
                      y1={seg.y1}
                      x2={seg.x2}
                      y2={seg.y2}
                      stroke={activeTool === 'SCALPEL' ? '#F59E0B' : '#0D9488'}
                      strokeWidth={activeTool === 'SCALPEL' ? 4 : 2.5}
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}

            {/* Alt Örnek Rozeti */}
            <g transform={`translate(0, ${dims.h / 2 + 24})`} className="pointer-events-none">
              <rect x={-114} y={-16} width={228} height={32} rx={10} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.5} />
              <text x={0} y={5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A" className="tabular-nums">
                {spec.labelTr}, {spec.bloodVolumeMl} mL
              </text>
            </g>

            {labels.length > 0 && <BalancedLabelLayer labels={labels} halfSpanX={dims.halfX} />}
          </g>
        );
      })}

      {/* ====================================================================
          2. BAĞIMSIZ ORGANLAR (BİORENDER SEVİYESİ ANATOMİK DETAY + SPECULAR)
          ==================================================================== */}
      {organs.map((organ) => {
        const isSelected = selectedId === organ.id;
        const labels = showLabels ? getLabels(organ.id) : [];
        const clipId = `organ_cut_clip_${organ.id}`;
        const closedUrl = getBioAssetUrl(`${organ.organType.toLowerCase()}-closed` as BioAssetKey);
        const cutawayUrl = getBioAssetUrl(`${organ.organType.toLowerCase()}-cutaway` as BioAssetKey);
        const prog = organ.crossSectionProgress;

        return (
          <g
            key={organ.id}
            data-organ-type={organ.organType}
            data-organ-id={organ.id}
            transform={`translate(${organ.position.x}, ${organ.position.y})`}
            onPointerDown={(e) => {
              if (activeTool === 'SCALPEL') {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                scalpelDragRef.current = {
                  entityId: organ.id,
                  lineId: 'CROSS_SECTION',
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startProgress: organ.crossSectionProgress,
                };
                onScalpelProgress(organ.id, 'CROSS_SECTION', Math.max(organ.crossSectionProgress, 0.35));
                return;
              }
              if (activeTool === 'DROPPER' || activeTool === 'SYRINGE' || activeTool === 'MORTAR' || activeTool === 'HEATER') {
                e.stopPropagation();
                onTargetTap('ORGAN', organ.id);
                return;
              }
              onPointerDownEntity(e, 'ORGAN', organ.id);
            }}
            onPointerMove={(e) => {
              const drag = scalpelDragRef.current;
              if (!drag || drag.entityId !== organ.id || drag.lineId !== 'CROSS_SECTION') return;
              const moved = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
              onScalpelProgress(organ.id, 'CROSS_SECTION', Math.min(1, Math.max(0.35, drag.startProgress) + moved / 65));
            }}
            onPointerUp={(e) => {
              const drag = scalpelDragRef.current;
              if (!drag || drag.entityId !== organ.id || drag.lineId !== 'CROSS_SECTION') return;
              scalpelDragRef.current = null;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              onScalpelProgress(organ.id, 'CROSS_SECTION', 1.0);
            }}
            className={activeTool === 'SCALPEL' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}
          >
            <defs>
              <clipPath id={clipId}>
                <ellipse cx={0} cy={0} rx={Math.max(0.1, 94 * prog)} ry={Math.max(0.1, 94 * prog)} />
              </clipPath>
            </defs>

            <circle r={88} fill="transparent" />
            <ellipse cx={4} cy={82} rx={52} ry={10} fill="#475569" opacity={0.22} className="pointer-events-none" />

            {/* ÜST KATMAN (CLOSED ORGAN — BioRender 3 Katmanlı Işık ve Hacim) */}
            {closedUrl ? (
              <image href={closedUrl} x={-86} y={-86} width={172} height={172} />
            ) : organ.physiology.kind === 'HEART' ? (() => {
              const beatScale = organ.physiology.isSystole ? 0.96 : 1.04;
              return (
                <g transform={`scale(${beatScale})`}>
                  {/* Üst ve Alt Ana Toplardamar (Vena Cava) */}
                  <path d="M-38,-36 L-38,-82 L-20,-82 L-20,-34 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth={1.6} />
                  <path d="M-34,40 L-34,76 L-18,76 L-18,42 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth={1.6} />
                  {/* Aort Kemeri ve 3 Üst Dalı */}
                  <path d="M-8,-40 C-8,-86 30,-94 34,-44 L18,-42 C16,-70 4,-68 4,-40 Z" fill="#B91C1C" stroke="#881337" strokeWidth={1.6} />
                  <rect x={-3} y={-92} width={7} height={18} rx={3} fill="#B91C1C" stroke="#881337" strokeWidth={1.2} />
                  <rect x={8} y={-95} width={7} height={19} rx={3} fill="#B91C1C" stroke="#881337" strokeWidth={1.2} />
                  <rect x={19} y={-90} width={7} height={18} rx={3} fill="#B91C1C" stroke="#881337" strokeWidth={1.2} />
                  {/* Akciğer Atardamarı (Pulmoner Arter) */}
                  <path d="M4,-36 Q18,-56 54,-52 L52,-38 Q22,-40 12,-24 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth={1.5} />
                  {/* Ana Kalp Kas Gövdesi (Myocardium) */}
                  <path
                    d="M2,86 C-68,50 -76,-28 -32,-48 C-10,-58 0,-36 0,-36 C0,-36 16,-56 44,-44 C80,-24 68,52 2,86 Z"
                    fill="#DC2626"
                    stroke={isSelected ? '#0D9488' : '#881337'}
                    strokeWidth={isSelected ? 4 : 2}
                  />
                  {/* İç gölge ve ıslak doku parlama şeridi */}
                  <path d="M-54,18 C-40,56 -12,74 2,84 C36,64 58,34 62,4 C42,42 12,68 -54,18 Z" fill="#7F1D1D" opacity={0.34} />
                  <ellipse cx={-26} cy={-16} rx={12} ry={28} fill="#FFFDF9" opacity={0.34} transform="rotate(-18 -26 -16)" />
                  {/* Koroner damarlar */}
                  <path d="M-4,-28 Q8,14 -14,56 M4,4 Q28,24 24,52 M-6,6 Q-26,18 -34,36" fill="none" stroke="#991B1B" strokeWidth={2.4} strokeLinecap="round" opacity={0.78} />
                </g>
              );
            })() : organ.physiology.kind === 'LUNG' ? (() => {
              const exp = 0.9 + organ.physiology.alveolarExpansion01 * 0.16;
              const diaphY = 76 + organ.physiology.diaphragmPull01 * 22;
              return (
                <g>
                  {/* Kıkırdak Halkalı Soluk Borusu (Trakea) */}
                  <rect x={-9} y={-88} width={18} height={52} rx={6} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1.6} />
                  {[-78, -68, -58, -48].map((ry) => (
                    <line key={ry} x1={-8} y1={ry} x2={8} y2={ry} stroke="#CBD5E1" strokeWidth={2.5} />
                  ))}
                  <g transform={`scale(${exp})`}>
                    {/* Sağ ve Sol Mercan-Pembe Akciğer Lobları */}
                    <path d="M-10,-36 C-68,-34 -80,34 -56,58 C-36,70 -8,56 -8,28 Z" fill="#FB7185" stroke={isSelected ? '#0D9488' : '#BE123C'} strokeWidth={isSelected ? 4 : 2} />
                    <path d="M10,-36 C68,-34 80,34 56,58 C36,70 8,56 8,28 Z" fill="#FB7185" stroke={isSelected ? '#0D9488' : '#BE123C'} strokeWidth={isSelected ? 4 : 2} />
                    {/* Yarı saydam loblar içinde dallanan bronş ağacı */}
                    <path d="M0,-38 L-26,-12 M-26,-12 L-44,6 M-26,-12 L-28,24 M0,-38 L26,-12 M26,-12 L44,6 M26,-12 L28,24" fill="none" stroke="#9F1239" strokeWidth={3.2} strokeLinecap="round" opacity={0.5} />
                    {/* Islak parlama şeritleri */}
                    <ellipse cx={-38} cy={-6} rx={10} ry={22} fill="#FFFDF9" opacity={0.4} transform="rotate(14 -38 -6)" />
                    <ellipse cx={38} cy={-6} rx={10} ry={22} fill="#FFFDF9" opacity={0.4} transform="rotate(-14 38 -6)" />
                  </g>
                  {/* Kubbeli Kaslı Diyafram */}
                  <path d={`M-74,${diaphY} Q0,${diaphY - 22 + organ.physiology.diaphragmPull01 * 20} 74,${diaphY}`} fill="none" stroke="#C2410C" strokeWidth={9} strokeLinecap="round" />
                  <path d={`M-72,${diaphY - 1} Q0,${diaphY - 23 + organ.physiology.diaphragmPull01 * 20} 72,${diaphY - 1}`} fill="none" stroke="#FB923C" strokeWidth={4} strokeLinecap="round" />
                </g>
              );
            })() : organ.physiology.kind === 'EYE' ? (() => {
              const pupilR = 4 + (organ.physiology.pupilDiameterMm / 7.5) * 14;
              return (
                <g>
                  {/* Görme Siniri */}
                  <path d="M58,-12 L88,-6 L88,12 L58,14 Z" fill="#FDE68A" stroke="#B45309" strokeWidth={1.6} />
                  {/* Küresel Sklera */}
                  <circle cx={0} cy={0} r={66} fill="#F8FAFC" stroke={isSelected ? '#0D9488' : '#64748B'} strokeWidth={isSelected ? 4 : 2} />
                  {/* Kavisli Saydam Kornea Kubbesi */}
                  <path d="M-54,-36 Q-80,0 -54,36" fill="#E0F2FE" fillOpacity={0.55} stroke="#38BDF8" strokeWidth={2} />
                  {/* Işınsal Dokulu İris ve Göz Bebeği */}
                  <circle cx={-18} cy={0} r={26} fill="#0284C7" stroke="#075985" strokeWidth={1.8} />
                  <circle cx={-18} cy={0} r={pupilR} fill="#0F172A" />
                  <ellipse cx={-26} cy={-10} rx={7} ry={4} fill="#FFFFFF" opacity={0.85} transform="rotate(-24 -26 -10)" />
                </g>
              );
            })() : organ.physiology.kind === 'KIDNEY' ? (
              <g>
                {/* Kırmızı Böbrek Atardamarı, Mavi Toplardamar ve Üreter */}
                <path d="M12,-8 L58,-14" stroke="#DC2626" strokeWidth={7} strokeLinecap="round" />
                <path d="M12,6 L58,6" stroke="#2563EB" strokeWidth={7} strokeLinecap="round" />
                <path d="M12,18 Q36,34 44,68" fill="none" stroke="#EAB308" strokeWidth={6} strokeLinecap="round" />
                {/* Fasulye Biçimli Kabuk (Korteks) */}
                <path
                  d="M-12,-66 C-66,-66 -70,66 -12,66 C18,66 22,30 6,16 C-8,6 14,-16 10,-42 C6,-60 0,-66 -12,-66 Z"
                  fill="#991B1B"
                  stroke={isSelected ? '#0D9488' : '#5C1414'}
                  strokeWidth={isSelected ? 4 : 2}
                />
                <ellipse cx={-30} cy={-20} rx={11} ry={28} fill="#FFFDF9" opacity={0.32} transform="rotate(14 -30 -20)" />
              </g>
            ) : organ.physiology.kind === 'BRAIN' ? (
              <g>
                {/* Beyin Sapı ve Omurilik */}
                <path d="M12,24 L26,24 L22,86 L8,86 Z" fill="#F1F5F9" stroke="#94A3B8" strokeWidth={1.6} />
                {/* Beyincik */}
                <ellipse cx={38} cy={28} rx={24} ry={18} fill="#EC4899" stroke="#831843" strokeWidth={1.8} />
                {/* Kıvrımlı Beyin Lobları (Gyri & Sulci) */}
                <path d="M-58,14 C-68,-34 -30,-64 22,-60 C68,-56 76,-16 56,18 C28,28 -34,26 -58,14 Z" fill="#F9A8D4" stroke={isSelected ? '#0D9488' : '#831843'} strokeWidth={isSelected ? 4 : 2} />
                <path d="M-40,-20 Q-18,-42 4,-24 Q26,-42 46,-18 M-36,2 Q-8,-14 16,4 Q36,-8 48,8" fill="none" stroke="#9D174D" strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
                <ellipse cx={-12} cy={-38} rx={26} ry={9} fill="#FFFDF9" opacity={0.38} transform="rotate(-8 -12 -38)" />
              </g>
            ) : organ.physiology.kind === 'LIVER' ? (
              <g>
                {/* Asimetrik Sağ ve Sol Karaciğer Lobları + Falciform Bağ */}
                <path
                  d={
                    organ.tissueState === 'CRUSHED'
                      ? 'M-64,22 Q-16,-36 58,-12 Q70,28 16,38 Q-42,46 -64,22 Z'
                      : 'M-74,26 C-76,-38 -2,-60 72,-34 C78,-8 46,20 4,32 C-30,42 -68,42 -74,26 Z'
                  }
                  fill={organ.tissueState === 'BOILED' ? '#9CA3AF' : '#7C2D12'}
                  stroke={isSelected ? '#0D9488' : '#450A0A'}
                  strokeWidth={isSelected ? 4 : 2}
                />
                <path d="M-6,-44 Q0,-10 -8,28" fill="none" stroke="#FECACA" strokeWidth={2.5} opacity={0.45} />
                <ellipse cx={-28} cy={-16} rx={24} ry={10} fill="#FFFDF9" opacity={0.26} transform="rotate(-16 -28 -16)" />
                {/* Zümrüt Yeşili Armut Biçimli Safra Kesesi */}
                <path d="M10,28 C10,16 34,16 36,30 C38,44 10,44 10,28 Z" fill="#16A34A" stroke="#14532D" strokeWidth={1.6} />
                <ellipse cx={20} cy={26} rx={5} ry={3} fill="#FFFDF9" opacity={0.45} />
              </g>
            ) : (
              <g>
                {/* Mide: Yemek Borusu + Fundus Kubbesi + J-Gövde + Pilor + Mukoza */}
                <path
                  d="M-16,-68 L-16,-36 C-58,-22 -58,48 -4,58 C46,68 70,26 46,-6 C30,-28 10,-12 6,-36 L6,-68 Z"
                  fill="#EA580C"
                  stroke={isSelected ? '#0D9488' : '#9A3412'}
                  strokeWidth={isSelected ? 4 : 2}
                />
                <ellipse cx={-24} cy={-8} rx={12} ry={24} fill="#FFFDF9" opacity={0.36} transform="rotate(-14 -24 -8)" />
                <path d="M-24,18 Q0,38 28,16 M-18,32 Q2,46 24,30" fill="none" stroke="#C2410C" strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
              </g>
            )}

            {/* ALT KATMAN (CUTAWAY ORGAN — clipPath ile 0 -> 1 açılır) */}
            {prog > 0.02 && (
              <g clipPath={`url(#${clipId})`} className="pointer-events-none">
                {cutawayUrl ? (
                  <image href={cutawayUrl} x={-86} y={-86} width={172} height={172} />
                ) : organ.physiology.kind === 'HEART' ? (() => {
                  const p = organ.physiology;
                  return (
                    <g>
                      <path d="M2,80 C-62,46 -68,-24 -26,-44 C-6,-52 0,-32 0,-32 C0,-32 14,-52 38,-40 C70,-22 62,46 2,80 Z" fill="#FFF1F2" stroke="#881337" strokeWidth={2.8} />
                      {/* Sağ kalp (ince duvar 5mm, mavi kirli kan) */}
                      <path d="M-46,-18 Q-48,26 -6,58 L-6,-26 Z" fill="#1D4ED8" opacity={0.86} />
                      {/* Sol kalp (kalın duvar 14mm, kırmızı temiz kan) */}
                      <path d="M34,-16 Q34,24 10,52 L10,-26 Z" fill="#B91C1C" opacity={0.92} />
                      {/* Septum ve kapakçık iplikçikleri (chordae tendineae) */}
                      <rect x={-5} y={-30} width={12} height={92} rx={5} fill="#FDA4AF" stroke="#BE123C" strokeWidth={1.2} />
                      <line x1={-40} y1={-4} x2={-8} y2={p.avValves === 'OPEN' ? 10 : -4} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
                      <line x1={32} y1={-4} x2={10} y2={p.avValves === 'OPEN' ? 10 : -4} stroke="#FEF08A" strokeWidth={4} strokeLinecap="round" />
                      <path d="M-24,6 L-18,34 M20,6 L18,32" stroke="#FFFBEB" strokeWidth={1.5} opacity={0.85} />
                    </g>
                  );
                })() : organ.physiology.kind === 'EYE' ? (() => {
                  const p = organ.physiology;
                  const focalX = 54 - p.focalOffsetMm * 6;
                  return (
                    <g>
                      <circle cx={0} cy={0} r={60} fill="#FEFCE8" stroke="#64748B" strokeWidth={2.5} />
                      <path d="M46,-38 A52,52 0 0,1 46,38" fill="none" stroke="#EAB308" strokeWidth={6} />
                      <ellipse cx={-26} cy={0} rx={10} ry={26} fill="#BAE6FD" stroke="#0284C7" strokeWidth={2} />
                      <line x1={-84} y1={-18} x2={-26} y2={-16} stroke="#F59E0B" strokeWidth={2.4} />
                      <line x1={-84} y1={18} x2={-26} y2={16} stroke="#F59E0B" strokeWidth={2.4} />
                      <line x1={-26} y1={-16} x2={focalX} y2={0} stroke="#F59E0B" strokeWidth={2.4} />
                      <line x1={-26} y1={16} x2={focalX} y2={0} stroke="#F59E0B" strokeWidth={2.4} />
                      <circle cx={focalX} cy={0} r={5} fill={p.isFocusedOnRetina ? '#16A34A' : '#DC2626'} />
                    </g>
                  );
                })() : organ.physiology.kind === 'LUNG' ? (() => {
                  const alveolR = 9 + organ.physiology.alveolarExpansion01 * 5;
                  return (
                    <g>
                      {[-38, -24, 24, 38].map((ax, i) => (
                        <circle key={i} cx={ax} cy={14 + (i % 2) * 18} r={alveolR} fill="#FFF1F2" stroke="#BE123C" strokeWidth={1.8} />
                      ))}
                    </g>
                  );
                })() : organ.physiology.kind === 'KIDNEY' ? (
                  <g>
                    {/* Çizgili Piramitler (Medulla) ve Havuzcuk */}
                    <path d="M-28,-38 L-4,-12 M-36,0 L-4,0 M-28,38 L-4,12" stroke="#FDE68A" strokeWidth={6} strokeLinecap="round" />
                    <path d="M-4,-12 Q10,0 -4,12 L26,28" fill="none" stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
                  </g>
                ) : organ.physiology.kind === 'BRAIN' ? (
                  <g>
                    {/* Beyincikte Hayat Ağacı (Arbor Vitae) */}
                    <path d="M24,28 L52,18 M24,28 L50,38 M24,28 L38,10 M36,24 L48,26" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
                  </g>
                ) : null}
              </g>
            )}

            {/* Organ Üzeri Kılavuz Kesim Çizgisi */}
            {!organ.crossSectionOpen && (
              <line
                x1={-56}
                y1={0}
                x2={56}
                y2={0}
                stroke={activeTool === 'SCALPEL' ? '#F59E0B' : '#FFFFFF'}
                strokeWidth={activeTool === 'SCALPEL' ? 4 : 2.2}
                strokeDasharray="8 6"
                strokeLinecap="round"
                className="pointer-events-none"
              />
            )}

            {/* Alt Etiket */}
            <g transform="translate(0, 104)" className="pointer-events-none">
              <rect x={-96} y={-16} width={192} height={32} rx={10} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.5} />
              <text x={0} y={5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0F172A">
                {organ.labelTr}
                {organ.tissueState === 'CRUSHED'
                  ? ', Ezilmiş'
                  : organ.tissueState === 'BOILED'
                    ? ', Haşlanmış'
                    : ''}
              </text>
            </g>

            {labels.length > 0 && <BalancedLabelLayer labels={labels} halfSpanX={98} />}
          </g>
        );
      })}
    </g>
  );
});
