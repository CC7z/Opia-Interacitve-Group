/**
 * @file App.tsx
 * @description FizyOpia K-12 PhET Standardında İnteraktif STEM Laboratuvarı Ana Uygulaması.
 * - Açık mavi / koyu mavi marka renkleri, Aydınlık/Karanlık tema, mobil uyumlu alt çekmece ve performans yöneticisi.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import logoDark from '../assets/logo-dark.png';
import logoLight from '../assets/logo-light.png';
import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from '../core/PhysicsAssumptions.js';
import { PhysicsWorld, WorldStateSnapshot } from '../core/PhysicsWorld.js';
import { usePerformanceGovernor } from '../core/performanceGovernor.js';
import { IVector2D } from '../core/Vector2D.js';
import { CATALOG_ITEMS, CatalogEntry } from './catalogData.js';
import { NumpadTarget } from './components/ContextualInspector.js';
import { SmartboardNumpad } from './components/SmartboardNumpad.js';
import { CircuitPresetKind, RightSidebar } from './RightSidebar.js';
import { useTheme } from './useTheme.js';
import { WorkbenchCanvas } from './WorkbenchCanvas.js';
import {
  buildPhysicsWorldFromScene,
  getCircuitTerminalsWorld,
  syncPhysicsWorldFromScene,
  WireEndpoint,
  WorkbenchItem,
  WorkbenchWire,
} from './workbenchTypes.js';

const PERF_LABEL: Record<'HIGH' | 'BALANCED' | 'LOW', string> = {
  HIGH: 'Yüksek',
  BALANCED: 'Dengeli',
  LOW: 'Tasarruf',
};

export const App: React.FC = () => {
  const [items, setItems] = useState<WorkbenchItem[]>([]);
  const [wires, setWires] = useState<WorkbenchWire[]>([]);
  const [assumptions, setAssumptions] = useState<IPhysicsAssumptions>(
    DEFAULT_PHYSICS_ASSUMPTIONS
  );

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<0.2 | 0.5 | 1.0>(1.0);
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [showValues, setShowValues] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [electronFlowMode, setElectronFlowMode] = useState<boolean>(true);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isWireModeActive, setIsWireModeActive] = useState<boolean>(false);
  const [numpadTarget, setNumpadTarget] = useState<NumpadTarget | null>(null);
  const cameraCenterRef = useRef<IVector2D>({ x: 0, y: 0 });

  const { theme, toggleTheme } = useTheme();
  const perf = usePerformanceGovernor(items.length + wires.length);

  const worldRef = useRef<PhysicsWorld | null>(null);
  const [snapshot, setSnapshot] = useState<WorldStateSnapshot>(() => {
    const built = buildPhysicsWorldFromScene([], [], DEFAULT_PHYSICS_ASSUMPTIONS);
    worldRef.current = built.world;
    return built.snapshot;
  });

  const rebuildWorld = useCallback(
    (
      nextItems: readonly WorkbenchItem[],
      nextWires: readonly WorkbenchWire[],
      nextAssumptions: IPhysicsAssumptions,
      preserveRunningState: boolean = true
    ) => {
      const built = preserveRunningState
        ? syncPhysicsWorldFromScene(
            worldRef.current,
            nextItems,
            nextWires,
            nextAssumptions
          )
        : buildPhysicsWorldFromScene(nextItems, nextWires, nextAssumptions);
      worldRef.current = built.world;
      setSnapshot(built.snapshot);
    },
    []
  );

  useEffect(() => {
    if (!isRunning) return;

    let animFrameId = 0;
    let lastTime = performance.now();
    let lastRender = lastTime;
    const minIntervalMs = 1000 / Math.max(15, perf.fpsCap);

    const tick = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastTime = now;
        lastRender = now;
        animFrameId = requestAnimationFrame(tick);
        return;
      }

      const elapsedSinceRender = now - lastRender;
      if (elapsedSinceRender >= minIntervalMs) {
        const rawDt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        lastRender = now;

        const t0 = performance.now();
        if (worldRef.current && rawDt > 0) {
          const nextSnap = worldRef.current.step(rawDt * speedMultiplier);
          setSnapshot(nextSnap);
        }
        perf.recordFrame(performance.now() - t0 + elapsedSinceRender * 0.25);
      }

      animFrameId = requestAnimationFrame(tick);
    };

    animFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameId);
  }, [isRunning, speedMultiplier, perf.fpsCap, perf.recordFrame]);

  const closeCatalogOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsCatalogOpen(false);
    }
  };

  const createItemFromEntry = (
    entry: CatalogEntry,
    worldX: number,
    worldY: number
  ) => {
    const uniqueId = `${entry.id}-${Date.now().toString(36)}-${Math.floor(
      Math.random() * 900 + 100
    )}`;

    const newItem: WorkbenchItem = {
      ...entry.defaultProps,
      id: uniqueId,
      catalogId: entry.id,
      kind: entry.defaultProps.kind ?? 'MASS_OBJECT',
      domain: entry.domain,
      title: entry.name,
      subtitle: entry.badgeText,
      accentColor: entry.accentColor,
      x: worldX,
      y: worldY,
      angleDeg: entry.defaultProps.angleDeg ?? 0,
      ...(entry.defaultProps.circuitRole === 'VOLTMETER'
        ? {
            probeRedPos: { x: Number((worldX - 1.5).toFixed(2)), y: Number((worldY + 1.5).toFixed(2)) },
            probeBlackPos: { x: Number((worldX + 1.5).toFixed(2)), y: Number((worldY + 1.5).toFixed(2)) },
          }
        : {}),
    };

    setItems((prev) => {
      const next = [...prev, newItem];
      rebuildWorld(next, wires, assumptions, true);
      return next;
    });
    setSelectedItemId(uniqueId);
    setIsWireModeActive(false);
    closeCatalogOnMobile();
  };

  const handleAddItemClick = (entry: CatalogEntry) => {
    const cx = cameraCenterRef.current.x;
    const cy = cameraCenterRef.current.y;
    const offsets: Array<[number, number]> = [
      [-3.5, 0.4],
      [2.8, 0.4],
      [-3.5, -3.6],
      [2.8, -3.6],
      [-3.5, 4.2],
      [0, -1.8],
      [-7.2, 0.4],
      [6.5, 0.4],
      [-7.2, -3.6],
      [6.5, -3.6],
    ];
    let worldX = Number((cx - 2.0).toFixed(2));
    let worldY = Number(cy.toFixed(2));
    for (const [ox, oy] of offsets) {
      const candX = Number((cx + ox).toFixed(2));
      const candY = Number((cy + oy).toFixed(2));
      const overlaps = items.some(
        (it) => Math.abs(it.x - candX) < 4.8 && Math.abs(it.y - candY) < 3.2
      );
      if (!overlaps) {
        worldX = candX;
        worldY = candY;
        break;
      }
    }
    createItemFromEntry(entry, worldX, worldY);
  };

  const handleDropCatalogEntry = (
    entryId: string,
    worldX: number,
    worldY: number
  ) => {
    const entry = CATALOG_ITEMS.find((c) => c.id === entryId);
    if (!entry) return;
    if (entry.isWireTool) {
      setIsWireModeActive(true);
      closeCatalogOnMobile();
      return;
    }
    createItemFromEntry(entry, worldX, worldY);
  };

  const handleUpdateItem = (updated: WorkbenchItem) => {
    setItems((prev) => {
      const next = prev.map((it) => (it.id === updated.id ? updated : it));
      rebuildWorld(next, wires, assumptions, true);
      return next;
    });
  };

  const handleDeleteItem = (id: string) => {
    setSelectedItemId((prev) => (prev === id ? null : prev));
    const nextWires = wires.filter(
      (w) => w.start.itemId !== id && w.end.itemId !== id
    );
    setWires(nextWires);
    setItems((prev) => {
      const next = prev.filter((it) => it.id !== id);
      rebuildWorld(next, nextWires, assumptions, true);
      return next;
    });
  };

  const handleAddWire = (start: WireEndpoint, end: WireEndpoint) => {
    const newWire: WorkbenchWire = {
      id: `wire-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`,
      start,
      end,
    };
    setWires((prev) => {
      const next = [...prev, newWire];
      rebuildWorld(items, next, assumptions, true);
      return next;
    });
  };

  const handleDeleteWire = (id: string) => {
    setWires((prev) => {
      const next = prev.filter((w) => w.id !== id);
      rebuildWorld(items, next, assumptions, true);
      return next;
    });
  };

  const makeBoundWire = (
    id: string,
    fromItem: WorkbenchItem,
    fromTerm: 'A' | 'B' | 'JUNCTION',
    toItem: WorkbenchItem,
    toTerm: 'A' | 'B' | 'JUNCTION'
  ): WorkbenchWire => {
    const tFrom = getCircuitTerminalsWorld(fromItem);
    const tTo = getCircuitTerminalsWorld(toItem);
    return {
      id,
      start: {
        itemId: fromItem.id,
        terminal: fromTerm,
        pos: fromTerm === 'B' ? tFrom.b : tFrom.a,
      },
      end: {
        itemId: toItem.id,
        terminal: toTerm,
        pos: toTerm === 'B' ? tTo.b : tTo.a,
      },
    };
  };

  const handleLoadCircuitPreset = (preset: CircuitPresetKind) => {
    const stamp = Date.now().toString(36);
    let nextItems: WorkbenchItem[] = [];
    let nextWires: WorkbenchWire[] = [];

    if (preset === 'SIMPLE') {
      const bat: WorkbenchItem = {
        id: `bat-${stamp}`,
        catalogId: 'elec-battery',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Pil',
        subtitle: '9V Güç Kaynağı',
        accentColor: '#D97706',
        x: 0,
        y: -2.0,
        angleDeg: 0,
        circuitRole: 'BATTERY',
        voltageV: 9.0,
        internalResistanceOhm: 0.5,
      };
      const sw: WorkbenchItem = {
        id: `sw-${stamp}`,
        catalogId: 'elec-switch',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Anahtar',
        subtitle: 'Devreyi Aç / Kapat',
        accentColor: '#1E3A8A',
        x: -2.6,
        y: 1.5,
        angleDeg: 0,
        circuitRole: 'SWITCH',
        isSwitchClosed: true,
      };
      const bulb: WorkbenchItem = {
        id: `bulb-${stamp}`,
        catalogId: 'elec-bulb',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Ampul',
        subtitle: 'Işık Kaynağı',
        accentColor: '#F59E0B',
        x: 2.6,
        y: 1.5,
        angleDeg: 0,
        circuitRole: 'BULB',
        resistanceOhm: 6.0,
      };
      nextItems = [bat, sw, bulb];
      nextWires = [
        makeBoundWire(`w1-${stamp}`, bat, 'A', sw, 'A'),
        makeBoundWire(`w2-${stamp}`, sw, 'B', bulb, 'A'),
        makeBoundWire(`w3-${stamp}`, bulb, 'B', bat, 'B'),
      ];
    } else if (preset === 'SERIES') {
      const bat: WorkbenchItem = {
        id: `bat-${stamp}`,
        catalogId: 'elec-battery',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Pil',
        subtitle: '9V Güç Kaynağı',
        accentColor: '#D97706',
        x: 0,
        y: -2.2,
        angleDeg: 0,
        circuitRole: 'BATTERY',
        voltageV: 9.0,
        internalResistanceOhm: 0.5,
      };
      const b1: WorkbenchItem = {
        id: `bulb1-${stamp}`,
        catalogId: 'elec-bulb',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Ampul 1',
        subtitle: 'Seri Ampul',
        accentColor: '#F59E0B',
        x: -2.5,
        y: 1.6,
        angleDeg: 0,
        circuitRole: 'BULB',
        resistanceOhm: 6.0,
      };
      const b2: WorkbenchItem = {
        id: `bulb2-${stamp}`,
        catalogId: 'elec-bulb',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Ampul 2',
        subtitle: 'Seri Ampul',
        accentColor: '#F59E0B',
        x: 2.5,
        y: 1.6,
        angleDeg: 0,
        circuitRole: 'BULB',
        resistanceOhm: 6.0,
      };
      nextItems = [bat, b1, b2];
      nextWires = [
        makeBoundWire(`w1-${stamp}`, bat, 'A', b1, 'A'),
        makeBoundWire(`w2-${stamp}`, b1, 'B', b2, 'A'),
        makeBoundWire(`w3-${stamp}`, b2, 'B', bat, 'B'),
      ];
    } else {
      const bat: WorkbenchItem = {
        id: `bat-${stamp}`,
        catalogId: 'elec-battery',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Pil',
        subtitle: '9V Güç Kaynağı',
        accentColor: '#D97706',
        x: 0,
        y: -2.6,
        angleDeg: 0,
        circuitRole: 'BATTERY',
        voltageV: 9.0,
        internalResistanceOhm: 0.5,
      };
      const jl: WorkbenchItem = {
        id: `jl-${stamp}`,
        catalogId: 'elec-junction',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Bağlantı Noktası',
        subtitle: 'Kablo Birleştirici',
        accentColor: '#475569',
        x: -3.2,
        y: 0.9,
        angleDeg: 0,
        circuitRole: 'JUNCTION',
      };
      const jr: WorkbenchItem = {
        id: `jr-${stamp}`,
        catalogId: 'elec-junction',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Bağlantı Noktası',
        subtitle: 'Kablo Birleştirici',
        accentColor: '#475569',
        x: 3.2,
        y: 0.9,
        angleDeg: 0,
        circuitRole: 'JUNCTION',
      };
      const b1: WorkbenchItem = {
        id: `bulb1-${stamp}`,
        catalogId: 'elec-bulb',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Ampul 1',
        subtitle: 'Üst Paralel Kol',
        accentColor: '#F59E0B',
        x: 0,
        y: 2.3,
        angleDeg: 0,
        circuitRole: 'BULB',
        resistanceOhm: 6.0,
      };
      const b2: WorkbenchItem = {
        id: `bulb2-${stamp}`,
        catalogId: 'elec-bulb',
        kind: 'CIRCUIT_COMPONENT',
        domain: 'ELECTRICITY',
        title: 'Ampul 2',
        subtitle: 'Alt Paralel Kol',
        accentColor: '#F59E0B',
        x: 0,
        y: -0.3,
        angleDeg: 0,
        circuitRole: 'BULB',
        resistanceOhm: 6.0,
      };
      nextItems = [bat, jl, jr, b1, b2];
      nextWires = [
        makeBoundWire(`w1-${stamp}`, bat, 'A', jl, 'JUNCTION'),
        makeBoundWire(`w2-${stamp}`, jl, 'JUNCTION', b1, 'A'),
        makeBoundWire(`w3-${stamp}`, jl, 'JUNCTION', b2, 'A'),
        makeBoundWire(`w4-${stamp}`, b1, 'B', jr, 'JUNCTION'),
        makeBoundWire(`w5-${stamp}`, b2, 'B', jr, 'JUNCTION'),
        makeBoundWire(`w6-${stamp}`, jr, 'JUNCTION', bat, 'B'),
      ];
    }

    setIsRunning(false);
    setIsWireModeActive(false);
    setSelectedItemId(null);
    setItems(nextItems);
    setWires(nextWires);
    rebuildWorld(nextItems, nextWires, assumptions, false);
    closeCatalogOnMobile();
  };

  return (
    <div className="w-screen h-[100dvh] overflow-hidden select-none flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Üst Başlık Çubuğu */}
      <header className="flex h-12 sm:h-13 shrink-0 items-center justify-between bg-[var(--bg-surface)] px-2.5 sm:px-4 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <img
            src={theme === 'dark' ? logoDark : logoLight}
            alt="FizyOpia"
            className="h-6 sm:h-8 w-auto object-contain select-none shrink-0"
            draggable={false}
          />
          <span className="hidden sm:inline-flex rounded-[4px] bg-[var(--brand-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-soft-text)] tabular-nums">
            {items.length} nesne, {wires.length} kablo
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={perf.cycleMode}
            title="Performans modunu değiştir"
            className="h-8 sm:h-9 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-xs font-bold text-[var(--text-secondary)] cursor-pointer tabular-nums"
          >
            <span className="sm:hidden">{PERF_LABEL[perf.tier]}</span>
            <span className="hidden sm:inline">
              Perf: {perf.mode === 'AUTO' ? `Oto (${PERF_LABEL[perf.tier]})` : PERF_LABEL[perf.tier]}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Tema Değiştir"
            className="h-8 sm:h-9 rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <span className="sm:hidden">{theme === 'dark' ? 'Aydınlık' : 'Karanlık'}</span>
            <span className="hidden sm:inline">{theme === 'dark' ? 'Aydınlık Tema' : 'Karanlık Tema'}</span>
          </button>

          {!isCatalogOpen && (
            <button
              type="button"
              onClick={() => setIsCatalogOpen(true)}
              className="h-8 sm:h-9 rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold text-white cursor-pointer"
            >
              Araçlar ({CATALOG_ITEMS.length})
            </button>
          )}
        </div>
      </header>

      {/* Ana Çalışma Alanı ve Katalog */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        <WorkbenchCanvas
          items={items}
          wires={wires}
          snapshot={snapshot}
          assumptions={assumptions}
          perf={perf}
          theme={theme}
          isRunning={isRunning}
          speedMultiplier={speedMultiplier}
          showVectors={showVectors}
          showValues={showValues}
          showGrid={showGrid}
          electronFlowMode={electronFlowMode}
          selectedItemId={selectedItemId}
          isCatalogOpen={isCatalogOpen}
          isWireModeActive={isWireModeActive}
          onToggleRun={() => setIsRunning((p) => !p)}
          onStepForward={() => {
            setIsRunning(false);
            if (worldRef.current) {
              setSnapshot(worldRef.current.step(0.1 * speedMultiplier));
            }
          }}
          onReset={() => {
            setIsRunning(false);
            rebuildWorld(items, wires, assumptions, false);
          }}
          onClearWorkbench={() => {
            setIsRunning(false);
            setSelectedItemId(null);
            setItems([]);
            setWires([]);
            rebuildWorld([], [], assumptions, false);
          }}
          onChangeSpeed={setSpeedMultiplier}
          onChangeAssumptions={(next) => {
            setAssumptions(next);
            rebuildWorld(items, wires, next, true);
          }}
          onToggleVectors={() => setShowVectors((v) => !v)}
          onToggleValues={() => setShowValues((v) => !v)}
          onToggleGrid={() => setShowGrid((g) => !g)}
          onToggleElectronFlow={() => setElectronFlowMode((f) => !f)}
          onCancelWireMode={() => setIsWireModeActive(false)}
          onSelectItem={setSelectedItemId}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onDropCatalogEntry={handleDropCatalogEntry}
          onAddWire={handleAddWire}
          onDeleteWire={handleDeleteWire}
          onOpenNumpad={setNumpadTarget}
          onRecordFrame={perf.recordFrame}
          onCameraChange={(c) => {
            cameraCenterRef.current = c;
          }}
        />

        <RightSidebar
          isOpen={isCatalogOpen}
          isWireModeActive={isWireModeActive}
          onToggleOpen={() => setIsCatalogOpen((o) => !o)}
          onAddItemFromCatalog={handleAddItemClick}
          onToggleWireMode={() => {
            setIsWireModeActive((w) => !w);
            closeCatalogOnMobile();
          }}
          onLoadCircuitPreset={handleLoadCircuitPreset}
        />
      </div>

      {numpadTarget && (
        <SmartboardNumpad
          label={numpadTarget.label}
          unit={numpadTarget.unit}
          initialValue={numpadTarget.value}
          min={numpadTarget.min}
          max={numpadTarget.max}
          onApply={(val) => {
            const targetItem = items.find((i) => i.id === numpadTarget.itemId);
            if (!targetItem) return;
            handleUpdateItem({
              ...targetItem,
              [numpadTarget.field]: val,
            });
          }}
          onClose={() => setNumpadTarget(null)}
        />
      )}
    </div>
  );
};
