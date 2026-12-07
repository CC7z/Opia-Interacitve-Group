/**
 * @file WorkbenchCanvas.tsx
 * @description Üst Segmented Slider ile Tam Ekran ve Mobil Uyumlu Çalışma Tezgâhı:
 * - rAF birleştirmeli sürükleme/pan, çift parmak pinch-to-zoom, dinamik çözünürlüklü parçacık canvas'ı.
 * - Sıfır gradyan, sıfır çerçeve/kabuk, Aydınlık ve Karanlık tema desteği.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  AnatomicalLabel,
  BloodSampleEntity,
  clampDt,
  IncisionLineId,
  OrganEntity,
  OrganType,
  WholeSpecimenEntity,
} from '../core/BiologicalEntity.js';
import { BiologyWorld } from '../core/BiologyWorld.js';
import { BioPerfSettings } from '../core/performanceGovernor.js';
import { MicroscopeAndBioRenderer } from './renderers/MicroscopeAndBioRenderer.js';
import { OrganismAndDissectionRenderer } from './renderers/OrganismAndDissectionRenderer.js';
import { WetLabAndGlasswareRenderer } from './renderers/WetLabAndGlasswareRenderer.js';
import { ThemeMode } from './useTheme.js';
import {
  DropperReagentId,
  SelectedTarget,
  StationKind,
  ToolId,
  WorkbenchMode,
  WorkbenchStation,
} from './workbenchTypes.js';

interface WorkbenchCanvasProps {
  readonly world: BiologyWorld;
  readonly perf: BioPerfSettings;
  readonly theme: ThemeMode;
  readonly activeMode: WorkbenchMode;
  readonly onChangeMode: (mode: WorkbenchMode) => void;
  readonly specimens: readonly WholeSpecimenEntity[];
  readonly organs: readonly OrganEntity[];
  readonly bloodSamples: readonly BloodSampleEntity[];
  readonly stations: readonly WorkbenchStation[];
  readonly selectedTarget: SelectedTarget | null;
  readonly activeTool: ToolId;
  readonly activeReagent: DropperReagentId;
  readonly showLabels: boolean;
  readonly stopwatchRunning: boolean;
  readonly onTickStopwatch: (deltaMs: number) => void;
  readonly onRecordFrame: (ms: number) => void;
  readonly onSelectTarget: (target: SelectedTarget | null) => void;
  readonly onDropCatalogEntry: (entryId: string, worldX: number, worldY: number) => void;
  readonly onScalpelProgress: (
    entityId: string,
    lineId: IncisionLineId | 'CROSS_SECTION',
    progress: number
  ) => void;
  readonly onForcepsExtract: (specimenId: string, organType: OrganType) => void;
  readonly onTapWithTool: (kind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE' | 'STATION', id: string) => void;
  readonly onDropEntityOnStation: (
    entityKind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE',
    entityId: string,
    station: WorkbenchStation
  ) => void;
  readonly onUpdateStationPos: (stationId: string, x: number, y: number) => void;
  readonly onSync: () => void;
}

type DragState =
  | {
      mode: 'ENTITY';
      pointerId: number;
      entityKind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE';
      entityId: string;
      startClientX: number;
      startClientY: number;
      initialX: number;
      initialY: number;
    }
  | {
      mode: 'STATION';
      pointerId: number;
      stationId: string;
      startClientX: number;
      startClientY: number;
      initialX: number;
      initialY: number;
    }
  | {
      mode: 'PAN';
      pointerId: number;
      startClientX: number;
      startClientY: number;
      initialPanX: number;
      initialPanY: number;
    };

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 760;

const MODE_TABS: ReadonlyArray<{ id: WorkbenchMode; labelTr: string; shortTr: string; titleTr: string }> = [
  { id: 'DISSECTION', labelTr: 'Diseksiyon Tezgâhı', shortTr: 'Diseksiyon', titleTr: 'Paslanmaz Çelik Cerrahi Tepsi' },
  { id: 'WET_LAB', labelTr: 'Islak Laboratuvar', shortTr: 'Islak Lab', titleTr: 'Islak Laboratuvar ve Refleks Masası' },
  { id: 'MICROSCOPE', labelTr: 'Mikroskop ve Analiz', shortTr: 'Mikroskop', titleTr: 'Optik Mikroskop ve Biyolojik Analiz' },
];

const WET_LAB_KINDS: ReadonlySet<StationKind> = new Set([
  'BEAKER_SURFACE',
  'CATALASE_TUBE',
  'FOOD_TEST_TUBE',
  'PROTEIN_DIGESTION_TUBE',
  'MORTAR',
  'HEATER',
  'REFLEX_STAND',
  'ELODEA_SETUP',
  'FERMENTATION_SETUP',
  'PLANT_SPECIMEN',
  'LIGHT_SOURCE',
]);

const MICROSCOPE_KINDS: ReadonlySet<StationKind> = new Set([
  'MICROSCOPE_STATION',
  'BLOOD_TYPING_CARD',
  'SLIDE_BLANK',
  'ENZYME_GRAPH',
  'MENDEL_STATION',
  'DNA_STATION',
  'ECOSYSTEM_STATION',
]);

export const WorkbenchCanvas: React.FC<WorkbenchCanvasProps> = ({
  world,
  perf,
  theme,
  activeMode,
  onChangeMode,
  specimens,
  organs,
  bloodSamples,
  stations,
  selectedTarget,
  activeTool,
  showLabels,
  stopwatchRunning,
  onTickStopwatch,
  onRecordFrame,
  onSelectTarget,
  onDropCatalogEntry,
  onScalpelProgress,
  onForcepsExtract,
  onTapWithTool,
  onDropEntityOnStation,
  onUpdateStationPos,
  onSync,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const panRef = useRef(pan);
  panRef.current = pan;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const moveRafRef = useRef<number | null>(null);
  const latestPointerRef = useRef<{ clientX: number; clientY: number; pointerId: number } | null>(null);

  const activeModeRef = useRef(activeMode);
  activeModeRef.current = activeMode;
  const stationsRef = useRef(stations);
  stationsRef.current = stations;
  const perfRef = useRef(perf);
  perfRef.current = perf;
  const stopwatchRunningRef = useRef(stopwatchRunning);
  stopwatchRunningRef.current = stopwatchRunning;
  const onTickStopwatchRef = useRef(onTickStopwatch);
  onTickStopwatchRef.current = onTickStopwatch;
  const onRecordFrameRef = useRef(onRecordFrame);
  onRecordFrameRef.current = onRecordFrame;
  const onSyncRef = useRef(onSync);
  onSyncRef.current = onSync;

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  const clientToWorld = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height > 0 === false) {
      return { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
    }
    const scaleX = WORLD_WIDTH / rect.width;
    const scaleY = WORLD_HEIGHT / rect.height;
    const z = zoomRef.current;
    return {
      x: ((clientX - rect.left) * scaleX - WORLD_WIDTH / 2) / z + WORLD_WIDTH / 2 - panRef.current.x,
      y: ((clientY - rect.top) * scaleY - WORLD_HEIGHT / 2) / z + WORLD_HEIGHT / 2 - panRef.current.y,
    };
  };

  // Talep odaklı rAF döngüsü (boş sahnede veya gizli sekmede çalışmaz)
  const hasSimulationNeed =
    stopwatchRunning ||
    specimens.length > 0 ||
    organs.length > 0 ||
    stations.length > 0 ||
    bloodSamples.length > 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!hasSimulationNeed) {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let syncTimer = 0;
    let canvasCleared = false;

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const t0 = performance.now();
      const dt = clampDt((now - lastTime) / 1000);
      lastTime = now;

      world.step(dt);
      if (stopwatchRunningRef.current && dt > 0) {
        onTickStopwatchRef.current(dt * 1000);
      }

      const curPerf = perfRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (activeModeRef.current === 'WET_LAB' && curPerf.enableParticleCanvas && curPerf.particleBudget > 0) {
            const cScale = curPerf.canvasScale || 1;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvasCleared = false;
            ctx.save();
            ctx.scale(cScale, cScale);
            ctx.translate(panRef.current.x, panRef.current.y);

            let budget = curPerf.particleBudget;
            for (const st of stationsRef.current) {
              if (budget <= 0) break;
              if (st.kind === 'BEAKER_SURFACE' && st.linkedId) {
                const beaker = world.wetLab.getSurfaceTensionBeaker(st.linkedId);
                if (beaker && beaker.particles.length > 0) {
                  ctx.fillStyle = beaker.particleKind === 'PEPPER' ? '#1E293B' : '#92400E';
                  const count = Math.min(beaker.particles.length, budget);
                  ctx.beginPath();
                  for (let i = 0; i < count; i++) {
                    const p = beaker.particles[i];
                    const px = st.position.x + p.x;
                    const py = st.position.y + p.y;
                    ctx.moveTo(px + p.radius, py);
                    ctx.arc(px, py, p.radius, 0, Math.PI * 2);
                  }
                  ctx.fill();
                  budget -= count;
                }
              } else if (st.kind === 'ELODEA_SETUP') {
                const photo = world.bioenergetics.getPhotosynthesisSnapshot();
                if (photo.bubbles.length > 0) {
                  ctx.fillStyle = '#0284C7';
                  const count = Math.min(photo.bubbles.length, budget);
                  ctx.beginPath();
                  for (let i = 0; i < count; i++) {
                    const b = photo.bubbles[i];
                    const bx = st.position.x + 32 + b.x;
                    const by = st.position.y - 12 + b.y * 0.5;
                    ctx.moveTo(bx + b.radius, by);
                    ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
                  }
                  ctx.fill();
                  budget -= count;
                }
              }
            }
            ctx.restore();
          } else if (!canvasCleared) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvasCleared = true;
          }
        }
      }

      syncTimer += dt;
      if (syncTimer >= curPerf.syncIntervalS) {
        syncTimer = 0;
        const hasLiveMotion =
          world.dissection.getAllOrgans().some((o) => o.organType === 'HEART') ||
          world.wetLab.getAllReflexRigs().some((r) => r.reflexTriggered) ||
          world.wetLab.getAllCatalaseTubes().some((t) => t.o2RateMlPerSec > 0) ||
          world.microscope.getAllSlides().some((s) => s.sampleKind === 'POND_WATER') ||
          world.genetics.getAllLakeEcosystems().some((l) => l.eutrophicationActive) ||
          stationsRef.current.some((s) => s.kind === 'FERMENTATION_SETUP' || s.kind === 'ELODEA_SETUP');
        if (hasLiveMotion) {
          onSyncRef.current();
        }
      }

      onRecordFrameRef.current(performance.now() - t0 + dt * 200);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [world, hasSimulationNeed]);

  const handlePointerDownBackground = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = { dist: Math.max(10, dist), zoom: zoomRef.current };
      dragRef.current = null;
      return;
    }

    if (
      e.target !== e.currentTarget &&
      (e.target as HTMLElement).tagName !== 'svg' &&
      (e.target as HTMLElement).dataset.bg !== 'true'
    ) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectTarget(null);
    dragRef.current = {
      mode: 'PAN',
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialPanX: panRef.current.x,
      initialPanY: panRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / pinchRef.current.dist;
      const nextZoom = Math.min(2.2, Math.max(0.65, Number((pinchRef.current.zoom * ratio).toFixed(2))));
      if (moveRafRef.current === null) {
        moveRafRef.current = requestAnimationFrame(() => {
          moveRafRef.current = null;
          setZoom(nextZoom);
        });
      }
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    latestPointerRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      pointerId: e.pointerId,
    };

    if (moveRafRef.current !== null) return;
    moveRafRef.current = requestAnimationFrame(() => {
      moveRafRef.current = null;
      const pt = latestPointerRef.current;
      const d = dragRef.current;
      if (!pt || !d || d.pointerId !== pt.pointerId) return;
      const t0 = performance.now();

      const rect = containerRef.current?.getBoundingClientRect();
      const scaleX = rect && rect.width > 0 ? WORLD_WIDTH / rect.width : 1;
      const scaleY = rect && rect.height > 0 ? WORLD_HEIGHT / rect.height : 1;
      const dx = ((pt.clientX - d.startClientX) * scaleX) / zoomRef.current;
      const dy = ((pt.clientY - d.startClientY) * scaleY) / zoomRef.current;

      if (d.mode === 'PAN') {
        setPan({ x: d.initialPanX + dx, y: d.initialPanY + dy });
      } else if (d.mode === 'ENTITY') {
        const nx = Math.max(40, Math.min(WORLD_WIDTH - 40, d.initialX + dx));
        const ny = Math.max(40, Math.min(WORLD_HEIGHT - 40, d.initialY + dy));
        world.dissection.setEntityPosition(d.entityId, { x: nx, y: ny });
        onSyncRef.current();
      } else if (d.mode === 'STATION') {
        const nx = Math.max(40, Math.min(WORLD_WIDTH - 40, d.initialX + dx));
        const ny = Math.max(40, Math.min(WORLD_HEIGHT - 40, d.initialY + dy));
        onUpdateStationPos(d.stationId, nx, ny);
      }
      onRecordFrameRef.current(performance.now() - t0 + 8);
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (moveRafRef.current !== null) {
      cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = null;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (drag.mode === 'ENTITY' && activeMode === 'WET_LAB') {
      const pt = clientToWorld(e.clientX, e.clientY);
      const hitStation = stations.find(
        (s) =>
          WET_LAB_KINDS.has(s.kind) &&
          Math.hypot(s.position.x - pt.x, s.position.y - pt.y) < 95
      );
      if (hitStation) {
        onDropEntityOnStation(drag.entityKind, drag.entityId, hitStation);
      }
    } else if (drag.mode === 'ENTITY' && activeMode === 'MICROSCOPE') {
      const pt = clientToWorld(e.clientX, e.clientY);
      const hitStation = stations.find(
        (s) =>
          MICROSCOPE_KINDS.has(s.kind) &&
          Math.hypot(s.position.x - pt.x, s.position.y - pt.y) < 105
      );
      if (hitStation) {
        onDropEntityOnStation(drag.entityKind, drag.entityId, hitStation);
      }
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    dragRef.current = null;
  };

  const handlePointerDownEntity = (
    e: React.PointerEvent,
    entityKind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE',
    entityId: string
  ) => {
    e.stopPropagation();
    onSelectTarget({ kind: entityKind, id: entityId });

    if (activeTool !== 'SELECT' && activeTool !== 'SCALPEL' && activeTool !== 'FORCEPS') {
      onTapWithTool(entityKind, entityId);
      return;
    }

    let initialX = 400;
    let initialY = 380;
    if (entityKind === 'SPECIMEN') {
      const s = world.dissection.getSpecimen(entityId);
      if (s) {
        initialX = s.position.x;
        initialY = s.position.y;
      }
    } else if (entityKind === 'ORGAN') {
      const o = world.dissection.getOrgan(entityId);
      if (o) {
        initialX = o.position.x;
        initialY = o.position.y;
      }
    } else {
      const b = world.dissection.getBloodSample(entityId);
      if (b) {
        initialX = b.position.x;
        initialY = b.position.y;
      }
    }

    containerRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'ENTITY',
      pointerId: e.pointerId,
      entityKind,
      entityId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialX,
      initialY,
    };
  };

  const handlePointerDownStation = (e: React.PointerEvent, stationId: string) => {
    e.stopPropagation();
    onSelectTarget({ kind: 'STATION', id: stationId });
    if (activeTool !== 'SELECT') {
      onTapWithTool('STATION', stationId);
      return;
    }
    const st = stations.find((s) => s.id === stationId);
    if (!st) return;

    containerRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode: 'STATION',
      pointerId: e.pointerId,
      stationId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialX: st.position.x,
      initialY: st.position.y,
    };
  };

  const getLabels = (entityId: string): AnatomicalLabel[] =>
    world.dissection.getAnatomicalLabels(entityId);

  const visibleStations = stations.filter((st) =>
    activeMode === 'WET_LAB'
      ? WET_LAB_KINDS.has(st.kind)
      : activeMode === 'MICROSCOPE'
        ? MICROSCOPE_KINDS.has(st.kind)
        : false
  );

  const activeTabMeta = MODE_TABS.find((t) => t.id === activeMode) ?? MODE_TABS[0];

  const isDark = theme === 'dark';
  const stageBg =
    activeMode === 'MICROSCOPE'
      ? isDark ? '#070C09' : '#101C16'
      : activeMode === 'WET_LAB'
        ? isDark ? '#0D1711' : '#DCE7E0'
        : isDark ? '#0B140F' : '#E7EFEA';

  const trayOuterFill = isDark ? '#1A2820' : '#DCE4DF';
  const trayInnerFill = isDark ? '#132018' : '#F6F9F7';
  const glassPadFill = isDark ? '#0F2B1D' : '#14532D';
  const wetBenchFill = isDark ? '#132018' : '#EEF4F0';
  const wetBenchText = isDark ? '#D1FAE5' : '#14532D';
  const trayText = isDark ? '#D1FAE5' : '#1E293B';

  const canvasScale = perf.canvasScale || 1;
  const scaledW = Math.round(WORLD_WIDTH * canvasScale);
  const scaledH = Math.round(WORLD_HEIGHT * canvasScale);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDownBackground}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={(e) => {
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        setZoom((z) => Math.min(2.2, Math.max(0.65, Number((z + delta).toFixed(2)))));
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={(e) => {
        e.preventDefault();
        const entryId = e.dataTransfer.getData('application/x-biyopia-catalog');
        if (!entryId) return;
        const pos = clientToWorld(e.clientX, e.clientY);
        onDropCatalogEntry(entryId, pos.x, pos.y);
      }}
      style={{ backgroundColor: stageBg }}
      className="smartboard-canvas relative h-full w-full overflow-hidden"
    >
      {/* ÜST ORTA SEGMENTED SLIDER */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="pointer-events-auto absolute top-2 sm:top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-[4px] bg-[var(--bg-surface)] p-1 select-none max-w-[calc(100vw-16px)]"
        role="tablist"
        aria-label="Çalışma Tezgâhı Seçici"
      >
        {MODE_TABS.map((tab) => {
          const isActive = tab.id === activeMode;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setPan({ x: 0, y: 0 });
                setZoom(1);
                onChangeMode(tab.id);
              }}
              className={`min-h-[38px] sm:min-h-[44px] rounded-[4px] px-2.5 sm:px-4 text-[12px] sm:text-[15px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--brand)] text-white'
                  : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <span className="sm:hidden">{tab.shortTr}</span>
              <span className="hidden sm:inline">{tab.labelTr}</span>
            </button>
          );
        })}
      </div>

      {/* TAM EKRAN TEZGÂH SVG ALANI */}
      <svg
        viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        role="img"
        aria-label={`BiyOpia ${activeTabMeta.labelTr}`}
      >
        <rect
          data-bg="true"
          x={0}
          y={0}
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          fill={stageBg}
        />

        <g transform={`translate(${WORLD_WIDTH / 2}, ${WORLD_HEIGHT / 2}) scale(${zoom}) translate(${-WORLD_WIDTH / 2 + pan.x}, ${-WORLD_HEIGHT / 2 + pan.y})`}>
          {activeMode === 'DISSECTION' && (
            <g data-bg="true" data-workbench-zone="DISSECTION">
              <rect data-bg="true" x={24} y={118} width={906} height={542} rx={4} fill={trayOuterFill} />
              <rect data-bg="true" x={40} y={134} width={874} height={510} rx={4} fill={trayInnerFill} />
              <text x={66} y={172} fontSize={20} fontWeight={800} fill={trayText} className="pointer-events-none">
                Paslanmaz Çelik Cerrahi Tepsi
              </text>

              <rect data-bg="true" x={950} y={118} width={300} height={542} rx={4} fill={glassPadFill} />
              <line x1={972} y1={322} x2={1228} y2={322} stroke="#86EFAC" strokeOpacity={0.28} strokeWidth={1.5} strokeDasharray="6 6" className="pointer-events-none" />
              <line x1={972} y1={488} x2={1228} y2={488} stroke="#86EFAC" strokeOpacity={0.28} strokeWidth={1.5} strokeDasharray="6 6" className="pointer-events-none" />
              <text x={974} y={156} fontSize={19} fontWeight={800} fill="#ECFDF5" className="pointer-events-none">
                Steril Organ Tablası
              </text>
            </g>
          )}

          {activeMode === 'WET_LAB' && (
            <g data-bg="true" data-workbench-zone="WET_LAB">
              <rect data-bg="true" x={24} y={118} width={1224} height={542} rx={4} fill={wetBenchFill} />
              <text x={54} y={158} fontSize={20} fontWeight={800} fill={wetBenchText} className="pointer-events-none">
                Islak Laboratuvar ve Refleks Masası
              </text>
              {perf.enableDetailedBenchMarks && (
                <g className="pointer-events-none" opacity={0.5}>
                  <line x1={64} y1={632} x2={1204} y2={632} stroke={isDark ? '#64748B' : '#475569'} strokeWidth={1.5} />
                  {Array.from({ length: 58 }, (_, i) => {
                    const tx = 64 + i * 20;
                    const major = i % 5 === 0;
                    return (
                      <g key={i}>
                        <line
                          x1={tx}
                          y1={632}
                          x2={tx}
                          y2={major ? 618 : 625}
                          stroke={isDark ? '#94A3B8' : '#334155'}
                          strokeWidth={major ? 1.8 : 1}
                        />
                        {major && (
                          <text x={tx} y={648} textAnchor="middle" fontSize={11} fontWeight={700} fill={isDark ? '#94A3B8' : '#334155'} className="font-mono">
                            {i} cm
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}
            </g>
          )}

          {activeMode === 'MICROSCOPE' && (
            <g data-bg="true" data-workbench-zone="MICROSCOPE">
              <rect data-bg="true" x={24} y={118} width={1224} height={542} rx={4} fill={isDark ? '#0B1610' : '#14261C'} />
              <text x={54} y={158} fontSize={20} fontWeight={800} fill="#E2E8F0" className="pointer-events-none">
                Optik Mikroskop ve Karanlık Oda Analizi
              </text>
            </g>
          )}

          {activeMode === 'DISSECTION' && (
            <OrganismAndDissectionRenderer
              specimens={specimens}
              organs={organs}
              selectedId={selectedTarget?.id ?? null}
              activeTool={activeTool}
              showLabels={showLabels}
              getLabels={getLabels}
              onPointerDownEntity={(e, kind, id) => handlePointerDownEntity(e, kind, id)}
              onScalpelProgress={onScalpelProgress}
              onForcepsExtract={onForcepsExtract}
              onTargetTap={(kind, id) => onTapWithTool(kind, id)}
            />
          )}

          <WetLabAndGlasswareRenderer
            world={world}
            bloodSamples={bloodSamples}
            stations={activeMode === 'WET_LAB' ? visibleStations : []}
            selectedId={selectedTarget?.id ?? null}
            activeTool={activeTool}
            showLabels={showLabels}
            onPointerDownBlood={(e, id) => handlePointerDownEntity(e, 'BLOOD_SAMPLE', id)}
            onPointerDownStation={handlePointerDownStation}
            onTapTarget={(kind, id) => onTapWithTool(kind, id)}
          />

          {activeMode !== 'DISSECTION' && (
            <MicroscopeAndBioRenderer
              world={world}
              stations={visibleStations}
              selectedId={selectedTarget?.id ?? null}
              activeTool={activeTool}
              onPointerDownStation={handlePointerDownStation}
              onTapTarget={(kind, id) => onTapWithTool(kind, id)}
              onFocusWheelChange={(kind, delta) => {
                const optics = world.microscope.getOpticalState();
                if (kind === 'COARSE') {
                  world.microscope.setCoarseFocus(optics.coarseFocus0100 + delta);
                } else {
                  world.microscope.setFineFocus(optics.fineFocus0100 + delta);
                }
                onSync();
              }}
            />
          )}
        </g>
      </svg>

      {/* Toplu Parçacık Canvas Katmanı (performans kademesine göre ölçekli) */}
      <canvas
        ref={canvasRef}
        width={scaledW}
        height={scaledH}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
};
