/**
 * @file WorkbenchCanvas.tsx
 * @description FizyOpia Akıllı Tahta ve Mobil Uyumlu İnteraktif Deney Tuvali.
 * - Sıfır boşta re-render, rAF birleştirmeli sürükleme/pan, çift parmak pinch-to-zoom.
 * - Uyarlanabilir performans kademesine göre görsel animasyon hızı, optik parıltı ve sürükleme ızgarasını yönetir.
 */

import React, { useEffect, useRef, useState } from 'react';
import { IPhysicsAssumptions } from '../core/PhysicsAssumptions.js';
import { PerfSettings } from '../core/performanceGovernor.js';
import { WorldStateSnapshot } from '../core/PhysicsWorld.js';
import { IVector2D } from '../core/Vector2D.js';
import { ContextualInspector, NumpadTarget } from './components/ContextualInspector.js';
import { FloatingHud } from './components/FloatingHud.js';
import {
  ElectricityRenderer,
  TerminalRef,
  WireLayer,
} from './renderers/ElectricityRenderer.js';
import {
  MechanicsRenderer,
  PIXELS_PER_METER,
} from './renderers/MechanicsRenderer.js';
import { OpticsRenderer } from './renderers/OpticsRenderer.js';
import { PressureRenderer } from './renderers/PressureRenderer.js';
import { ThemeMode } from './useTheme.js';
import {
  getCircuitTerminalsWorld,
  WireEndpoint,
  WorkbenchItem,
  WorkbenchWire,
} from './workbenchTypes.js';

interface WorkbenchCanvasProps {
  readonly items: readonly WorkbenchItem[];
  readonly wires: readonly WorkbenchWire[];
  readonly snapshot: WorldStateSnapshot;
  readonly assumptions: IPhysicsAssumptions;
  readonly perf: PerfSettings;
  readonly theme: ThemeMode;
  readonly isRunning: boolean;
  readonly speedMultiplier: 0.2 | 0.5 | 1.0;
  readonly showVectors: boolean;
  readonly showValues: boolean;
  readonly showGrid: boolean;
  readonly electronFlowMode: boolean;
  readonly selectedItemId: string | null;
  readonly isCatalogOpen: boolean;
  readonly isWireModeActive: boolean;
  readonly onToggleRun: () => void;
  readonly onStepForward: () => void;
  readonly onReset: () => void;
  readonly onClearWorkbench: () => void;
  readonly onChangeSpeed: (speed: 0.2 | 0.5 | 1.0) => void;
  readonly onChangeAssumptions: (next: IPhysicsAssumptions) => void;
  readonly onToggleVectors: () => void;
  readonly onToggleValues: () => void;
  readonly onToggleGrid: () => void;
  readonly onToggleElectronFlow: () => void;
  readonly onCancelWireMode: () => void;
  readonly onSelectItem: (id: string | null) => void;
  readonly onUpdateItem: (item: WorkbenchItem) => void;
  readonly onDeleteItem: (id: string) => void;
  readonly onDropCatalogEntry: (entryId: string, worldX: number, worldY: number) => void;
  readonly onAddWire: (start: WireEndpoint, end: WireEndpoint) => void;
  readonly onDeleteWire: (id: string) => void;
  readonly onOpenNumpad: (target: NumpadTarget) => void;
  readonly onRecordFrame: (ms: number) => void;
  readonly onCameraChange?: (centerWorld: IVector2D) => void;
}

type DragState =
  | {
      mode: 'PAN';
      pointerId: number;
      startClientX: number;
      startClientY: number;
      initialPanX: number;
      initialPanY: number;
    }
  | {
      mode: 'ITEM';
      pointerId: number;
      itemId: string;
      startClientX: number;
      startClientY: number;
      initialItemX: number;
      initialItemY: number;
    }
  | {
      mode: 'WIRE';
      pointerId: number;
      startRef: WireEndpoint;
      startClientX: number;
      startClientY: number;
      currentRef: WireEndpoint & { snapped: boolean };
    }
  | {
      mode: 'PROBE';
      pointerId: number;
      itemId: string;
      probeColor: 'RED' | 'BLACK';
    };

export const WorkbenchCanvas: React.FC<WorkbenchCanvasProps> = ({
  items,
  wires,
  snapshot,
  assumptions,
  perf,
  theme,
  isRunning,
  speedMultiplier,
  showVectors,
  showValues,
  showGrid,
  electronFlowMode,
  selectedItemId,
  isCatalogOpen,
  isWireModeActive,
  onToggleRun,
  onStepForward,
  onReset,
  onClearWorkbench,
  onChangeSpeed,
  onChangeAssumptions,
  onToggleVectors,
  onToggleValues,
  onToggleGrid,
  onToggleElectronFlow,
  onCancelWireMode,
  onSelectItem,
  onUpdateItem,
  onDeleteItem,
  onDropCatalogEntry,
  onAddWire,
  onDeleteWire,
  onOpenNumpad,
  onRecordFrame,
  onCameraChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1.0);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [pendingWireStart, setPendingWireStart] = useState<WireEndpoint | null>(null);
  const [cursorWorld, setCursorWorld] = useState<IVector2D | null>(null);
  const [hoveredTerminal, setHoveredTerminal] = useState<TerminalRef | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [visualTimeS, setVisualTimeS] = useState<number>(0);

  // Çoklu dokunma (pinch-to-zoom) ve rAF sürükleme birleştirme ref'leri
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const moveRafRef = useRef<number | null>(null);
  const latestPointerRef = useRef<{ clientX: number; clientY: number; pointerId: number } | null>(null);

  const dragRef = useRef(dragState);
  dragRef.current = dragState;
  const panRef = useRef(pan);
  panRef.current = pan;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  useEffect(() => {
    onCameraChange?.({
      x: Number((-pan.x / (PIXELS_PER_METER * zoom)).toFixed(2)),
      y: Number((pan.y / (PIXELS_PER_METER * zoom)).toFixed(2)),
    });
  }, [pan, zoom, onCameraChange]);

  const hasSteadyAnimations =
    perf.enableVisualAnimations &&
    (snapshot.electricity.components.some((c) => Math.abs(c.currentA) > 0.02) ||
      snapshot.electricity.wires.some((w) => Math.abs(w.currentA) > 0.02) ||
      snapshot.optics.raySegments.length > 0 ||
      items.some(
        (i) =>
          i.kind === 'GAS_BALLOON' ||
          (i.kind === 'FLUID_CONTAINER' &&
            (i.containerKind === 'VENTURI_TUBE' ||
              i.containerKind === 'BEAKER' ||
              i.containerKind === 'OVERFLOW_VESSEL'))
      ));

  useEffect(() => {
    if (!perf.enableVisualAnimations || (!hasSteadyAnimations && !isRunning)) return;
    let rafId = 0;
    const start = performance.now();
    let lastEmit = 0;
    const stepMs = Math.max(28, perf.visualStepMs || 33);

    const loop = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      if (now - lastEmit >= stepMs) {
        lastEmit = now;
        setVisualTimeS((now - start) / 1000);
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [hasSteadyAnimations, isRunning, perf.enableVisualAnimations, perf.visualStepMs]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        onToggleRun();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedWireId) {
          onDeleteWire(selectedWireId);
          setSelectedWireId(null);
        } else if (selectedItemId) {
          onDeleteItem(selectedItemId);
        }
      } else if (e.key === 'Escape') {
        setPendingWireStart(null);
        setSelectedWireId(null);
        onCancelWireMode();
        onSelectItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedItemId,
    selectedWireId,
    onToggleRun,
    onDeleteItem,
    onDeleteWire,
    onCancelWireMode,
    onSelectItem,
  ]);

  const clientToWorld = (clientX: number, clientY: number): IVector2D => {
    const rect = containerRef.current?.getBoundingClientRect();
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const width = rect?.width ?? window.innerWidth - (isCatalogOpen && isDesktop ? 356 : 0);
    const height = rect?.height ?? window.innerHeight;
    const localX = clientX - (rect?.left ?? 0);
    const localY = clientY - (rect?.top ?? 0);
    const worldX = (localX - (width / 2 + panRef.current.x)) / (PIXELS_PER_METER * zoomRef.current);
    const worldY = -(localY - (height / 2 + panRef.current.y)) / (PIXELS_PER_METER * zoomRef.current);
    return {
      x: Number(worldX.toFixed(2)),
      y: Number(worldY.toFixed(2)),
    };
  };

  const snapToCircuitTerminal = (
    pos: IVector2D,
    excludeRef?: WireEndpoint | null
  ): WireEndpoint & { snapped: boolean } => {
    let best: WireEndpoint & { snapped: boolean } = { pos, snapped: false };
    let bestDist = 42 / (PIXELS_PER_METER * zoomRef.current);

    for (const it of itemsRef.current) {
      if (it.kind !== 'CIRCUIT_COMPONENT' || it.circuitRole === 'VOLTMETER') continue;
      const terms = getCircuitTerminalsWorld(it);
      const candidates: Array<{ pos: IVector2D; terminal: 'A' | 'B' | 'JUNCTION' }> =
        it.circuitRole === 'JUNCTION'
          ? [{ pos: terms.a, terminal: 'JUNCTION' }]
          : [
              { pos: terms.a, terminal: 'A' },
              { pos: terms.b, terminal: 'B' },
            ];

      for (const cand of candidates) {
        if (
          excludeRef?.itemId === it.id &&
          excludeRef?.terminal === cand.terminal
        ) {
          continue;
        }
        const d = Math.hypot(cand.pos.x - pos.x, cand.pos.y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = {
            pos: cand.pos,
            itemId: it.id,
            terminal: cand.terminal,
            snapped: true,
          };
        }
      }
    }
    return best;
  };

  const completeWire = (startEp: WireEndpoint, endEp: WireEndpoint) => {
    if (
      startEp.itemId &&
      endEp.itemId &&
      startEp.itemId === endEp.itemId &&
      startEp.terminal === endEp.terminal
    ) {
      return;
    }
    const dist = Math.hypot(endEp.pos.x - startEp.pos.x, endEp.pos.y - startEp.pos.y);
    if (dist < 0.15) return;
    onAddWire(startEp, endEp);
  };

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = { dist: Math.max(10, dist), zoom: zoomRef.current };
      setDragState(null);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedWireId(null);

    if (pendingWireStart) {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const snap = snapToCircuitTerminal(worldPt, pendingWireStart);
      if (snap.snapped) {
        completeWire(pendingWireStart, {
          itemId: snap.itemId,
          terminal: snap.terminal,
          pos: snap.pos,
        });
      }
      setPendingWireStart(null);
      setHoveredTerminal(null);
      return;
    }

    if (isWireModeActive) {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const snap = snapToCircuitTerminal(worldPt);
      const startRef: WireEndpoint = {
        itemId: snap.itemId,
        terminal: snap.terminal,
        pos: snap.pos,
      };
      setDragState({
        mode: 'WIRE',
        pointerId: e.pointerId,
        startRef,
        startClientX: e.clientX,
        startClientY: e.clientY,
        currentRef: { ...startRef, snapped: snap.snapped },
      });
      return;
    }

    onSelectItem(null);
    setDragState({
      mode: 'PAN',
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialPanX: panRef.current.x,
      initialPanY: panRef.current.y,
    });
  };

  const handlePointerDownItem = (
    e: React.PointerEvent<SVGGElement>,
    item: WorkbenchItem
  ) => {
    e.stopPropagation();
    setSelectedWireId(null);

    if (pendingWireStart && item.kind === 'CIRCUIT_COMPONENT') {
      const snap = snapToCircuitTerminal(clientToWorld(e.clientX, e.clientY), pendingWireStart);
      if (snap.snapped) {
        completeWire(pendingWireStart, {
          itemId: snap.itemId,
          terminal: snap.terminal,
          pos: snap.pos,
        });
        setPendingWireStart(null);
        setHoveredTerminal(null);
        return;
      }
    }

    containerRef.current?.setPointerCapture(e.pointerId);
    onSelectItem(item.id);
    setDragState({
      mode: 'ITEM',
      pointerId: e.pointerId,
      itemId: item.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialItemX: item.x,
      initialItemY: item.y,
    });
  };

  const handlePointerDownTerminal = (
    e: React.PointerEvent<SVGGElement>,
    ref: TerminalRef
  ) => {
    e.stopPropagation();
    setSelectedWireId(null);

    const endpoint: WireEndpoint = {
      itemId: ref.itemId,
      terminal: ref.terminal,
      pos: ref.pos,
    };

    if (pendingWireStart) {
      if (
        pendingWireStart.itemId === endpoint.itemId &&
        pendingWireStart.terminal === endpoint.terminal
      ) {
        setPendingWireStart(null);
        return;
      }
      completeWire(pendingWireStart, endpoint);
      setPendingWireStart(null);
      setHoveredTerminal(null);
      return;
    }

    containerRef.current?.setPointerCapture(e.pointerId);
    setDragState({
      mode: 'WIRE',
      pointerId: e.pointerId,
      startRef: endpoint,
      startClientX: e.clientX,
      startClientY: e.clientY,
      currentRef: { ...endpoint, snapped: true },
    });
  };

  const handlePointerDownVoltmeterProbe = (
    e: React.PointerEvent<SVGGElement>,
    item: WorkbenchItem,
    probeColor: 'RED' | 'BLACK'
  ) => {
    e.stopPropagation();
    containerRef.current?.setPointerCapture(e.pointerId);
    onSelectItem(item.id);
    setDragState({
      mode: 'PROBE',
      pointerId: e.pointerId,
      itemId: item.id,
      probeColor,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // İki parmaklı yakınlaştırma (Pinch-to-Zoom)
    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / pinchRef.current.dist;
      const nextZoom = Math.min(2.0, Math.max(0.5, Number((pinchRef.current.zoom * ratio).toFixed(2))));
      if (moveRafRef.current === null) {
        moveRafRef.current = requestAnimationFrame(() => {
          moveRafRef.current = null;
          setZoom(nextZoom);
        });
      }
      return;
    }

    const activeDrag = dragRef.current;
    const needsWireHover = Boolean(pendingWireStart || isWireModeActive);
    if (!activeDrag && !needsWireHover) return;

    latestPointerRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      pointerId: e.pointerId,
    };

    if (moveRafRef.current !== null) return;
    moveRafRef.current = requestAnimationFrame(() => {
      moveRafRef.current = null;
      const pt = latestPointerRef.current;
      if (!pt) return;
      const t0 = performance.now();
      const worldPt = clientToWorld(pt.clientX, pt.clientY);

      if (pendingWireStart) {
        setCursorWorld(worldPt);
      }

      if (pendingWireStart || isWireModeActive) {
        const snap = snapToCircuitTerminal(worldPt, pendingWireStart);
        setHoveredTerminal(
          snap.snapped
            ? { pos: snap.pos, itemId: snap.itemId, terminal: snap.terminal }
            : null
        );
      } else if (hoveredTerminal) {
        setHoveredTerminal(null);
      }

      const d = dragRef.current;
      if (!d || d.pointerId !== pt.pointerId) return;

      if (d.mode === 'PAN') {
        setPan({
          x: d.initialPanX + (pt.clientX - d.startClientX),
          y: d.initialPanY + (pt.clientY - d.startClientY),
        });
      } else if (d.mode === 'ITEM') {
        const target = itemsRef.current.find((i) => i.id === d.itemId);
        if (target) {
          const dWorldX = (pt.clientX - d.startClientX) / (PIXELS_PER_METER * zoomRef.current);
          const dWorldY = -(pt.clientY - d.startClientY) / (PIXELS_PER_METER * zoomRef.current);
          onUpdateItem({
            ...target,
            x: Number((d.initialItemX + dWorldX).toFixed(2)),
            y: Number((d.initialItemY + dWorldY).toFixed(2)),
          });
        }
      } else if (d.mode === 'WIRE') {
        const snapped = snapToCircuitTerminal(worldPt, d.startRef);
        setHoveredTerminal(
          snapped.snapped
            ? { pos: snapped.pos, itemId: snapped.itemId, terminal: snapped.terminal }
            : null
        );
        setDragState({ ...d, currentRef: snapped });
      } else if (d.mode === 'PROBE') {
        const target = itemsRef.current.find((i) => i.id === d.itemId);
        if (target) {
          const snapped = snapToCircuitTerminal(worldPt);
          onUpdateItem({
            ...target,
            ...(d.probeColor === 'RED'
              ? { probeRedPos: snapped.pos }
              : { probeBlackPos: snapped.pos }),
          });
        }
      }

      onRecordFrame(performance.now() - t0 + 8);
    });
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (moveRafRef.current !== null) {
      cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = null;
    }

    const d = dragRef.current;
    if (d && d.mode === 'WIRE') {
      const movePx = Math.hypot(
        e.clientX - d.startClientX,
        e.clientY - d.startClientY
      );
      if (movePx < 8 && d.startRef.itemId) {
        setPendingWireStart(d.startRef);
      } else {
        completeWire(d.startRef, {
          itemId: d.currentRef.itemId,
          terminal: d.currentRef.terminal,
          pos: d.currentRef.pos,
        });
      }
      setHoveredTerminal(null);
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // pointer capture may already be released
    }
    setDragState(null);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const entryId =
      e.dataTransfer.getData('application/x-fizyopia-catalog') ||
      e.dataTransfer.getData('text/plain');
    if (!entryId) return;
    const worldPt = clientToWorld(e.clientX, e.clientY);
    onDropCatalogEntry(entryId, worldPt.x, worldPt.y);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Number(Math.min(2.0, Math.max(0.5, z + delta)).toFixed(2)));
  };

  const selectedItem = items.find((i) => i.id === selectedItemId) ?? null;

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const centerW =
    containerRef.current?.clientWidth ??
    (typeof window !== 'undefined' ? window.innerWidth - (isCatalogOpen && isDesktop ? 356 : 0) : 1000);
  const centerH =
    containerRef.current?.clientHeight ??
    (typeof window !== 'undefined' ? window.innerHeight : 800);

  const hasCircuitItems = items.some((i) => i.kind === 'CIRCUIT_COMPONENT');
  const activeDraftWire =
    dragState?.mode === 'WIRE'
      ? {
          start: dragState.startRef.pos,
          end: dragState.currentRef.pos,
          snapped: dragState.currentRef.snapped,
        }
      : pendingWireStart && cursorWorld
        ? (() => {
            const snap = snapToCircuitTerminal(cursorWorld, pendingWireStart);
            return {
              start: pendingWireStart.pos,
              end: snap.pos,
              snapped: snap.snapped,
            };
          })()
        : null;

  const renderGrid = showGrid && (!dragState || perf.enableGridOnDrag);
  const gridStepPx = 24 * zoom;
  const gridStroke = theme === 'dark' ? '#172742' : '#DCE7F3';

  return (
    <main
      ref={containerRef}
      onPointerDown={handlePointerDownCanvas}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onWheel={handleWheel}
      className={`smartboard-canvas flex-1 relative overflow-hidden select-none ${
        isWireModeActive || pendingWireStart
          ? 'cursor-crosshair'
          : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Boş Tezgah Yönergesi */}
      {items.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none px-4 sm:px-6">
          <div className="bg-[var(--bg-surface)] rounded-[4px] px-5 py-4 sm:px-7 sm:py-5 text-center max-w-md">
            <h1 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] mb-1">
              FizyOpia STEM Laboratuvarı
            </h1>
            <p className="text-[11.5px] sm:text-xs text-[var(--text-secondary)] leading-relaxed">
              Araçlar menüsünden deney tuvaline malzeme ekleyin. Eklenen
              nesnelere dokunarak ayarlarını tuval üzerinde düzenleyebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Elektrik Kablo Rehber Balonu */}
      {(pendingWireStart ||
        isWireModeActive ||
        (hasCircuitItems && !snapshot.electricity.circuitSummary.isCircuitClosed)) && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-20 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-[4px] text-[10.5px] sm:text-[11px] font-bold flex items-center gap-2 max-w-[190px] sm:max-w-[320px] ${
            pendingWireStart
              ? 'bg-[var(--warn-bg)] text-[var(--warn-text)]'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-[2px] shrink-0 ${
              pendingWireStart ? 'bg-amber-500' : 'bg-[var(--brand-light)]'
            }`}
          />
          <span className="leading-tight">
            {pendingWireStart
              ? 'İkinci devre ucuna dokunun'
              : 'Devre uçlarına dokunarak kablo bağlayın'}
          </span>
          {pendingWireStart && (
            <button
              type="button"
              onClick={() => setPendingWireStart(null)}
              className="ml-1 px-1.5 py-0.5 rounded-[2px] bg-[var(--brand)] text-white font-extrabold cursor-pointer shrink-0"
            >
              İptal
            </button>
          )}
        </div>
      )}

      {/* PhET Yüzen Kontroller ve Oynatma Çubuğu */}
      <FloatingHud
        itemCount={items.length}
        snapshot={snapshot}
        assumptions={assumptions}
        isRunning={isRunning}
        speedMultiplier={speedMultiplier}
        showVectors={showVectors}
        showValues={showValues}
        showGrid={showGrid}
        electronFlowMode={electronFlowMode}
        zoom={zoom}
        onToggleRun={onToggleRun}
        onStepForward={onStepForward}
        onReset={onReset}
        onClearWorkbench={onClearWorkbench}
        onChangeSpeed={onChangeSpeed}
        onChangeAssumptions={onChangeAssumptions}
        onToggleVectors={onToggleVectors}
        onToggleValues={onToggleValues}
        onToggleGrid={onToggleGrid}
        onToggleElectronFlow={onToggleElectronFlow}
        onZoomChange={setZoom}
        onCenterCamera={() => {
          setPan({ x: 0, y: 0 });
          setZoom(1.0);
        }}
      />

      {/* Seçili Nesne Ayar Balonu */}
      {selectedItem && (
        <ContextualInspector
          item={selectedItem}
          assumptions={assumptions}
          onUpdate={onUpdateItem}
          onDelete={onDeleteItem}
          onOpenNumpad={onOpenNumpad}
          onClose={() => onSelectItem(null)}
        />
      )}

      {/* Ana Vektörel SVG Tuval */}
      <svg className="w-full h-full block">
        <defs>
          {renderGrid && (
            <pattern
              id="fizyopia-grid"
              x={(centerW / 2 + pan.x) % gridStepPx}
              y={(centerH / 2 + pan.y) % gridStepPx}
              width={gridStepPx}
              height={gridStepPx}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M ${gridStepPx} 0 L 0 0 0 ${gridStepPx}`}
                fill="none"
                stroke={gridStroke}
                strokeWidth="1"
              />
            </pattern>
          )}
          {['G', 'G_x', 'G_y', 'N', 'F_friction', 'F_ext', 'F_spring', 'F_buoyancy', 'T', 'F_net'].map(
            (k) => (
              <marker
                key={k}
                id={`arrow_${k}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path
                  d="M 0 1 L 10 5 L 0 9 z"
                  fill={
                    k === 'G' || k === 'G_x' || k === 'G_y'
                      ? '#2563EB'
                      : k === 'N'
                        ? '#7C3AED'
                        : k === 'F_friction'
                          ? '#EA580C'
                          : k === 'T'
                            ? '#16A34A'
                            : k === 'F_spring'
                              ? '#9333EA'
                              : '#DC2626'
                  }
                />
              </marker>
            )
          )}
        </defs>

        {renderGrid && (
          <rect x="0" y="0" width="100%" height="100%" fill="url(#fizyopia-grid)" />
        )}

        <g transform={`translate(${centerW / 2 + pan.x}, ${centerH / 2 + pan.y}) scale(${zoom})`}>
          {snapshot.optics.raySegments.map((seg, idx) => {
            const p1 = { x: seg.start.x * PIXELS_PER_METER, y: -seg.start.y * PIXELS_PER_METER };
            const p2 = { x: seg.end.x * PIXELS_PER_METER, y: -seg.end.y * PIXELS_PER_METER };
            const strokeColor = seg.colorHex === '#FFFFFF' ? '#F59E0B' : seg.colorHex;
            return (
              <g key={`ray_${idx}`} className="pointer-events-none">
                {perf.enableRayGlow && (
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeColor} strokeWidth="7" strokeOpacity="0.2" strokeLinecap="round" />
                )}
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
                {perf.enableRayGlow && (
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#FFFFFF"
                    strokeOpacity="0.65"
                    strokeWidth="1.8"
                    strokeDasharray="6 18"
                    strokeDashoffset={-(visualTimeS * 54)}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}

          <WireLayer
            wires={wires}
            items={items}
            snapshot={snapshot}
            electronFlowMode={electronFlowMode}
            visualTimeS={perf.enableWireFlow ? visualTimeS : 0}
            selectedWireId={selectedWireId}
            activeDraftWire={activeDraftWire}
            onSelectWire={(id) => {
              onSelectItem(null);
              setSelectedWireId(id);
            }}
            onDeleteWire={(id) => {
              setSelectedWireId(null);
              onDeleteWire(id);
            }}
          />

          {items.map((item) => {
            const commonProps = {
              item,
              items,
              snapshot,
              isSelected: item.id === selectedItemId,
              showVectors,
              showValues,
              visualTimeS,
              onPointerDownItem: handlePointerDownItem,
            };

            if (
              item.kind === 'PULLEY' ||
              item.kind === 'INCLINED_PLANE' ||
              item.kind === 'SPRING' ||
              item.kind === 'LEVER' ||
              item.kind === 'ROTARY_MACHINE' ||
              item.kind === 'PENDULUM' ||
              item.kind === 'PROJECTILE_LAUNCHER' ||
              item.kind === 'COLLISION_CARTS' ||
              item.kind === 'FRICTION_TRACK' ||
              item.kind === 'DYNAMOMETER' ||
              item.kind === 'SCALE_BALANCE' ||
              item.kind === 'STOPWATCH' ||
              item.kind === 'CALIBRATED_RULER' ||
              item.kind === 'PROTRACTOR'
            ) {
              return <MechanicsRenderer key={item.id} {...commonProps} />;
            }

            if (
              item.kind === 'SPONGE_GROUND' ||
              item.kind === 'MASS_OBJECT' ||
              item.kind === 'FLUID_CONTAINER' ||
              item.kind === 'GAS_BALLOON'
            ) {
              return <PressureRenderer key={item.id} {...commonProps} />;
            }

            if (
              item.kind === 'LIGHT_SOURCE' ||
              item.kind === 'PLANE_MIRROR' ||
              item.kind === 'SPHERICAL_MIRROR' ||
              item.kind === 'LENS' ||
              item.kind === 'REFRACTIVE_BLOCK' ||
              item.kind === 'COLOR_FILTER' ||
              item.kind === 'OPAQUE_SCREEN'
            ) {
              return <OpticsRenderer key={item.id} {...commonProps} />;
            }

            if (
              item.kind === 'CIRCUIT_COMPONENT' ||
              item.kind === 'MAGNET_ITEM' ||
              item.kind === 'ELECTROSTATIC_ITEM'
            ) {
              return (
                <ElectricityRenderer
                  key={item.id}
                  {...commonProps}
                  wires={wires}
                  electronFlowMode={electronFlowMode}
                  isWireModeActive={isWireModeActive}
                  pendingWireStart={pendingWireStart}
                  hoveredTerminal={hoveredTerminal}
                  onPointerDownTerminal={handlePointerDownTerminal}
                  onPointerDownVoltmeterProbe={handlePointerDownVoltmeterProbe}
                  onQuickToggleSwitch={(sw) =>
                    onUpdateItem({
                      ...sw,
                      isSwitchClosed: !(sw.isSwitchClosed !== false),
                    })
                  }
                />
              );
            }

            return null;
          })}
        </g>
      </svg>
    </main>
  );
};
