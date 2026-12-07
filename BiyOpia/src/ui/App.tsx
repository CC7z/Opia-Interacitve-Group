/**
 * @file App.tsx
 * @description BiyOpia Tam Ekran Segmented Slider Tezgâhı Ana Uygulama Koordinatörü.
 * - Koyu yeşil tema, Aydınlık/Karanlık modu, şeffaf logo ve uyarlanabilir performans yöneticisi.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import logoDark from '../assets/logo-dark.png';
import logoLight from '../assets/logo-light.png';
import {
  BloodSampleEntity,
  IncisionLineId,
  OrganEntity,
  OrganType,
  WholeSpecimenEntity,
} from '../core/BiologicalEntity.js';
import { BiologyWorld } from '../core/BiologyWorld.js';
import { usePerformanceGovernor } from '../core/performanceGovernor.js';
import { CATALOG_ITEMS, CatalogEntry } from './catalogData.js';
import { BioToolBelt } from './components/BioToolBelt.js';
import { ContextualInspector } from './components/ContextualInspector.js';
import { SmartboardNumpad } from './components/SmartboardNumpad.js';
import { RightSidebar } from './RightSidebar.js';
import { useTheme } from './useTheme.js';
import { WorkbenchCanvas } from './WorkbenchCanvas.js';
import {
  DropperReagentId,
  NumpadTarget,
  SelectedTarget,
  StationKind,
  ToolId,
  WorkbenchMode,
  WorkbenchStation,
} from './workbenchTypes.js';

interface WorldViewSnapshot {
  specimens: WholeSpecimenEntity[];
  organs: OrganEntity[];
  bloodSamples: BloodSampleEntity[];
}

const PERF_LABEL: Record<'HIGH' | 'BALANCED' | 'LOW', string> = {
  HIGH: 'Yüksek',
  BALANCED: 'Dengeli',
  LOW: 'Tasarruf',
};

function captureWorld(world: BiologyWorld): WorldViewSnapshot {
  return {
    specimens: world.dissection.getAllSpecimens().map((s) => ({
      ...s,
      position: { ...s.position },
      containedOrgans: [...s.containedOrgans],
      extractedOrgans: [...s.extractedOrgans],
    })),
    organs: world.dissection.getAllOrgans().map((o) => ({
      ...o,
      position: { ...o.position },
      physiology: { ...o.physiology },
    })),
    bloodSamples: world.dissection.getAllBloodSamples().map((b) => ({
      ...b,
      position: { ...b.position },
    })),
  };
}

export const App: React.FC = () => {
  const worldRef = useRef<BiologyWorld | null>(null);
  if (!worldRef.current) {
    worldRef.current = new BiologyWorld();
  }
  const world = worldRef.current;

  const stationSeqRef = useRef(0);
  const nextStationId = (prefix: string) => {
    stationSeqRef.current += 1;
    return `${prefix}_${stationSeqRef.current}`;
  };

  const [activeMode, setActiveMode] = useState<WorkbenchMode>('DISSECTION');
  const [snapshot, setSnapshot] = useState<WorldViewSnapshot>(() => captureWorld(world));
  const [stations, setStations] = useState<WorkbenchStation[]>([]);
  const [activeTool, setActiveTool] = useState<ToolId>('SELECT');
  const [activeReagent, setActiveReagent] = useState<DropperReagentId>('NEUTRAL');
  const [selectedTarget, setSelectedTarget] = useState<SelectedTarget | null>(null);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [statusMessage, setStatusMessage] = useState<string>('Tezgâh hazır');
  const [numpadTarget, setNumpadTarget] = useState<NumpadTarget | null>(null);
  const [stopwatchMs, setStopwatchMs] = useState<number>(0);
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);

  const { theme, toggleTheme } = useTheme();
  const complexity =
    snapshot.specimens.length +
    snapshot.organs.length +
    snapshot.bloodSamples.length +
    stations.length;
  const perf = usePerformanceGovernor(complexity);

  const syncWorld = useCallback(() => {
    setSnapshot(captureWorld(world));
  }, [world]);

  useEffect(() => {
    return () => {
      world.dispose();
    };
  }, [world]);

  const spawnStation = useCallback(
    (
      kind: StationKind,
      x: number,
      y: number,
      extra?: Partial<WorkbenchStation>
    ): WorkbenchStation => {
      const id = nextStationId(kind.toLowerCase());
      let linkedId = extra?.linkedId;
      let titleTr = extra?.titleTr ?? 'İstasyon';

      if (kind === 'BEAKER_SURFACE' && !linkedId) {
        const bId = nextStationId('surface');
        world.wetLab.createSurfaceTensionBeaker(bId, 'CINNAMON', 96, 86);
        linkedId = bId;
        titleTr = 'Tarçın Beheri';
      } else if (kind === 'MICROSCOPE_STATION') {
        titleTr = 'Optik Mikroskop';
        if (!world.microscope.getOpticalState().mountedSlideId) {
          world.microscope.prepareSlide('slide_default_stoma', 'LEAF_STOMA');
          world.microscope.mountSlide('slide_default_stoma');
          world.microscope.setObjective(40);
          world.microscope.autoFocus();
        }
      } else if (kind === 'MORTAR') {
        titleTr = 'Havan';
      } else if (kind === 'HEATER') {
        titleTr = 'Isıtıcı';
      } else if (kind === 'FOOD_TEST_TUBE') {
        titleTr = 'Besin Ayıraç Tüpü';
      } else if (kind === 'BLOOD_TYPING_CARD' && !linkedId) {
        const aId = nextStationId('assay');
        world.genetics.createBloodTypingAssay(aId, { abo: 'A', rh: '+' });
        linkedId = aId;
        titleTr = 'Kan Grubu Test Kartı';
      } else if (kind === 'ELODEA_SETUP') {
        titleTr = 'Elodea Fotosentez';
      } else if (kind === 'FERMENTATION_SETUP') {
        titleTr = 'Maya Fermantasyonu';
      } else if (kind === 'ENZYME_GRAPH') {
        titleTr = 'Enzim Kinetiği';
      } else if (kind === 'DNA_STATION') {
        titleTr = 'DNA ve Protein';
      } else if (kind === 'ECOSYSTEM_STATION' && !linkedId) {
        const lId = nextStationId('lake');
        world.genetics.createLakeEcosystem(lId);
        linkedId = lId;
        titleTr = 'Göl Ekosistemi';
      } else if (kind === 'SLIDE_BLANK') {
        titleTr = 'Lam ve Lamel';
      } else if (kind === 'LIGHT_SOURCE') {
        titleTr = 'Renkli Işık Kaynağı';
      } else if (kind === 'REFLEX_STAND') {
        titleTr = 'Statif Askı';
      }

      const st: WorkbenchStation = {
        id,
        kind,
        titleTr,
        position: { x, y },
        linkedId,
        foodSample: extra?.foodSample ?? 'STARCH',
        ...extra,
      };
      setStations((prev) => [...prev, st]);
      return st;
    },
    [world]
  );

  const handleSpawnCatalogEntry = useCallback(
    (entry: CatalogEntry, worldX?: number, worldY?: number) => {
      setActiveMode(entry.targetMode);
      const act = entry.action;

      if (act.kind === 'SPECIMEN') {
        const existingCount = world.dissection.getAllSpecimens().length;
        const x = worldX ?? 450 + (existingCount % 2) * 120;
        const y = worldY ?? 370;
        const sp = world.dissection.spawnWholeSpecimen(act.species, {
          position: { x, y },
        });
        setSelectedTarget({ kind: 'SPECIMEN', id: sp.id });
        setStatusMessage(`${sp.labelTr} cerrahi tepsiye kondu`);
        syncWorld();
      } else if (act.kind === 'ORGAN') {
        const existingCount = world.dissection.getAllOrgans().length;
        const x = worldX ?? 480 + (existingCount % 3) * 80;
        const y = worldY ?? 370;
        const org = world.dissection.spawnIndependentOrgan(act.organType, 'SHEEP', {
          position: { x, y },
        });
        setSelectedTarget({ kind: 'ORGAN', id: org.id });
        setStatusMessage(`${org.labelTr} cerrahi tepsiye kondu`);
        syncWorld();
      } else if (act.kind === 'STATION') {
        const existingCount = stations.length;
        const x = worldX ?? 480 + (existingCount % 3) * 240;
        const y = worldY ?? 370;
        const st = spawnStation(act.stationKind, x, y, {
          titleTr: entry.name,
          plantKind: act.plantKind,
        });
        setSelectedTarget({ kind: 'STATION', id: st.id });
        setStatusMessage(`${entry.name} tezgâha yerleştirildi`);
      }
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsCatalogOpen(false);
      }
    },
    [spawnStation, stations.length, syncWorld, world]
  );

  const handleDropCatalogEntry = useCallback(
    (entryId: string, worldX: number, worldY: number) => {
      const entry = CATALOG_ITEMS.find((i) => i.id === entryId);
      if (entry) handleSpawnCatalogEntry(entry, worldX, worldY);
    },
    [handleSpawnCatalogEntry]
  );

  const handleScalpelProgress = useCallback(
    (entityId: string, lineId: IncisionLineId | 'CROSS_SECTION', progress: number) => {
      const res = world.dissection.applyScalpel(entityId, lineId, progress);
      if (res.ok && res.data.isOpen) {
        setStatusMessage('Anatomik kesit açıldı');
      }
      syncWorld();
    },
    [syncWorld, world]
  );

  const handleForcepsExtract = useCallback(
    (specimenId: string, organType: OrganType) => {
      const idx = world.dissection.getAllOrgans().length;
      const targetPos = {
        x: 1106,
        y: 230 + (idx % 3) * 165,
      };
      const res = world.extractOrganToWorkbench(specimenId, organType, targetPos);
      if (res.ok) {
        setSelectedTarget({ kind: 'ORGAN', id: res.data.id });
        setStatusMessage(`${res.data.labelTr} steril tepsiye çıkarıldı`);
      } else {
        setStatusMessage(res.reason);
      }
      syncWorld();
    },
    [syncWorld, world]
  );

  const handleMountFrogToStand = useCallback(
    (frogId: string) => {
      const rigRes = world.mountSpecimenForReflex(frogId);
      if (rigRes.ok) {
        setActiveMode('WET_LAB');
        const st = spawnStation('REFLEX_STAND', 520, 380, {
          linkedId: rigRes.data.id,
          titleTr: 'Omurilik Kurbağası Askısı',
        });
        setSelectedTarget({ kind: 'STATION', id: st.id });
        setStatusMessage('Kurbağa refleks askısına takıldı');
      } else {
        setStatusMessage(rigRes.reason);
      }
      syncWorld();
    },
    [spawnStation, syncWorld, world]
  );

  const handleTransferBloodToSlide = useCallback(
    (sampleId: string) => {
      const res = world.placeBloodOnMicroscopeSlide(sampleId, `slide_${sampleId}`);
      if (res.ok) {
        setActiveMode('MICROSCOPE');
        const hasScope = stations.some((s) => s.kind === 'MICROSCOPE_STATION');
        if (!hasScope) spawnStation('MICROSCOPE_STATION', 420, 390);
        setStatusMessage('Kan örneği mikroskop lamına aktarıldı');
        syncWorld();
      } else {
        setStatusMessage(res.reason);
      }
    },
    [spawnStation, stations, syncWorld, world]
  );

  const handleTransferBloodToTypingCard = useCallback(
    (sampleId: string) => {
      const assayId = nextStationId('assay');
      const res = world.createBloodTypingFromSample(sampleId, assayId);
      if (res.ok) {
        setActiveMode('MICROSCOPE');
        const st = spawnStation('BLOOD_TYPING_CARD', 920, 370, {
          linkedId: res.data.id,
          titleTr: 'Kan Grubu Test Kartı',
        });
        setSelectedTarget({ kind: 'STATION', id: st.id });
        setStatusMessage('Kan örneği test kartına aktarıldı');
        syncWorld();
      } else {
        setStatusMessage(res.reason);
      }
    },
    [spawnStation, syncWorld, world]
  );

  const handleAddLiverToCatalase = useCallback(
    (liverId: string) => {
      const organ = world.dissection.getOrgan(liverId);
      if (!organ) return;
      const tId = nextStationId('catalase');
      const res = world.wetLab.createCatalaseTube(tId, organ, 6, 5);
      if (res.ok) {
        setActiveMode('WET_LAB');
        const existingCount = world.wetLab.getAllCatalaseTubes().length;
        const st = spawnStation('CATALASE_TUBE', 420 + (existingCount - 1) * 140, 380, {
          linkedId: tId,
          titleTr:
            organ.tissueState === 'CRUSHED'
              ? 'Ezilmiş'
              : organ.tissueState === 'BOILED'
                ? 'Haşlanmış'
                : 'Parça',
        });
        setSelectedTarget({ kind: 'STATION', id: st.id });
        setStatusMessage(`Katalaz O2 hızı: ${res.data.o2RateMlPerSec} mL/s`);
        syncWorld();
      } else {
        setStatusMessage(res.reason);
      }
    },
    [spawnStation, syncWorld, world]
  );

  const handleTapWithTool = useCallback(
    (kind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE' | 'STATION', id: string) => {
      if (activeTool === 'SYRINGE' && (kind === 'SPECIMEN' || kind === 'ORGAN')) {
        const res = world.drainBloodToContainer(id, 'SYRINGE', 15, {
          x: 1106,
          y: 540,
        });
        if (res.ok) {
          setSelectedTarget({ kind: 'BLOOD_SAMPLE', id: res.data.id });
          setStatusMessage(`${res.data.volumeMl} mL kan çekildi`);
        } else {
          setStatusMessage(res.reason);
        }
        syncWorld();
        return;
      }

      if (activeTool === 'MORTAR' && kind === 'ORGAN') {
        const res = world.processOrganTissue(id, 'CRUSH');
        setStatusMessage(res.ok ? 'Karaciğer havanda ezildi' : res.reason);
        syncWorld();
        return;
      }

      if (activeTool === 'HEATER') {
        if (kind === 'ORGAN') {
          const res = world.processOrganTissue(id, 'BOIL', 95);
          setStatusMessage(res.ok ? 'Karaciğer 95°C haşlandı' : res.reason);
          syncWorld();
        } else if (kind === 'STATION') {
          setStations((prev) =>
            prev.map((s) => (s.id === id ? { ...s, isHeated: true } : s))
          );
          setStatusMessage('Tüp ısıtıldı');
        }
        return;
      }

      if (activeTool === 'DROPPER') {
        if (kind === 'STATION') {
          const st = stations.find((s) => s.id === id);
          if (!st) return;

          if (st.kind === 'BEAKER_SURFACE' && st.linkedId) {
            if (activeReagent === 'WEAK_BASE' || activeReagent === 'STRONG_BASE') {
              world.wetLab.addDetergentDrop(st.linkedId, 0, 0, 1);
              setStatusMessage('Bazik çözelti damlatıldı, yüzey gerilimi düştü');
            } else {
              setStatusMessage('Nötr veya asidik damla yüzey gerilimini korudu');
            }
          } else if (st.kind === 'REFLEX_STAND' && st.linkedId) {
            if (activeReagent === 'STRONG_ACID') {
              const res = world.wetLab.stimulateHindLeg(st.linkedId, { kind: 'ACID_5' });
              if (res.ok && res.data.reflexTriggered) {
                setStatusMessage(`Güçlü Asit tepkisi: ${res.data.latencyMs} ms`);
              }
            } else if (activeReagent === 'WEAK_ACID') {
              const res = world.wetLab.stimulateHindLeg(st.linkedId, { kind: 'ACID_0_5' });
              if (res.ok && res.data.reflexTriggered) {
                setStatusMessage(`Zayıf Asit tepkisi: ${res.data.latencyMs} ms`);
              }
            } else if (activeReagent === 'NEUTRAL') {
              world.wetLab.applyLocalAnesthetic(st.linkedId, false);
              setStatusMessage('Nötr durulama uygulandı');
            }
          } else if (st.kind === 'MICROSCOPE_STATION') {
            const slideId = world.microscope.getOpticalState().mountedSlideId;
            if (slideId) {
              if (activeReagent === 'NEUTRAL') {
                world.microscope.applyDropToSlide(slideId, 'DISTILLED_WATER_HYPOTONIC');
                setStatusMessage('Nötr saf su (hipotonik) damlatıldı');
              } else {
                world.microscope.applyDropToSlide(slideId, 'SALT_WATER_HYPERTONIC');
                setStatusMessage('Hipertonik çözelti damlatıldı');
              }
            }
          }
          syncWorld();
        }
      }
    },
    [activeReagent, activeTool, stations, syncWorld, world]
  );

  const handleDropEntityOnStation = useCallback(
    (
      entityKind: 'SPECIMEN' | 'ORGAN' | 'BLOOD_SAMPLE',
      entityId: string,
      station: WorkbenchStation
    ) => {
      if (entityKind === 'ORGAN') {
        if (station.kind === 'MORTAR') {
          const res = world.processOrganTissue(entityId, 'CRUSH');
          setStatusMessage(res.ok ? 'Doku havanda ezildi' : res.reason);
        } else if (station.kind === 'HEATER') {
          const res = world.processOrganTissue(entityId, 'BOIL', 95);
          setStatusMessage(res.ok ? 'Doku 95°C haşlandı' : res.reason);
        } else if (station.kind === 'CATALASE_TUBE') {
          handleAddLiverToCatalase(entityId);
        }
      } else if (entityKind === 'BLOOD_SAMPLE') {
        if (station.kind === 'MICROSCOPE_STATION') {
          handleTransferBloodToSlide(entityId);
        } else if (station.kind === 'BLOOD_TYPING_CARD') {
          world.createBloodTypingFromSample(entityId, station.linkedId ?? nextStationId('assay'));
          setStatusMessage('Kan örneği test kartına aktarıldı');
        }
      } else if (entityKind === 'SPECIMEN' && station.kind === 'REFLEX_STAND') {
        handleMountFrogToStand(entityId);
      }
      syncWorld();
    },
    [
      handleAddLiverToCatalase,
      handleMountFrogToStand,
      handleTransferBloodToSlide,
      syncWorld,
      world,
    ]
  );

  const handleResetEntity = useCallback(
    (target: SelectedTarget) => {
      if (target.kind === 'ORGAN') {
        const org = world.dissection.getOrgan(target.id);
        if (org?.physiology.kind === 'HEART') {
          world.dissection.applyHeartReagent(org.id, 'RESET', 1);
          setStatusMessage('Kalp ritmi sıfırlandı');
        }
      } else if (target.kind === 'STATION') {
        const st = stations.find((s) => s.id === target.id);
        if (st?.kind === 'MICROSCOPE_STATION') {
          world.microscope.autoFocus();
          setStatusMessage('Mikroskop odağı sıfırlandı');
        }
      }
      syncWorld();
    },
    [stations, syncWorld, world]
  );

  const handleDeleteTarget = useCallback(
    (target: SelectedTarget) => {
      if (target.kind === 'STATION') {
        const st = stations.find((s) => s.id === target.id);
        if (st?.linkedId) world.wetLab.removeItem(st.linkedId);
        setStations((prev) => prev.filter((s) => s.id !== target.id));
      } else {
        world.dissection.removeEntity(target.id);
      }
      setSelectedTarget(null);
      syncWorld();
    },
    [stations, syncWorld, world]
  );

  const handleClearWorkbench = useCallback(() => {
    world.reset();
    setStations([]);
    setSelectedTarget(null);
    setStopwatchRunning(false);
    setStopwatchMs(0);
    setStatusMessage('Tezgâh temizlendi');
    syncWorld();
  }, [syncWorld, world]);

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Üst Başlık Çubuğu */}
      <header className="flex h-12 sm:h-14 shrink-0 items-center justify-between bg-[var(--bg-surface)] px-2.5 sm:px-4 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <img
            src={theme === 'dark' ? logoDark : logoLight}
            alt="BiyOpia"
            className="h-6 sm:h-9 w-auto object-contain select-none shrink-0"
            draggable={false}
          />
          <span className="hidden md:inline-flex rounded-[4px] bg-[var(--brand-soft)] px-3 py-1 text-[13px] font-bold text-[var(--brand-soft-text)] tabular-nums truncate max-w-[260px]">
            {statusMessage}
          </span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={perf.cycleMode}
            title="Performans modunu değiştir"
            className="h-8 sm:min-h-[40px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-[13px] font-bold text-[var(--text-secondary)] cursor-pointer tabular-nums"
          >
            <span className="sm:hidden">{PERF_LABEL[perf.tier]}</span>
            <span className="hidden sm:inline">
              Perf: {perf.mode === 'AUTO' ? `Oto (${PERF_LABEL[perf.tier]})` : PERF_LABEL[perf.tier]}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="h-8 sm:min-h-[40px] rounded-[4px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] px-2 sm:px-3 text-[11px] sm:text-[13px] font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <span className="sm:hidden">{theme === 'dark' ? 'Aydınlık' : 'Karanlık'}</span>
            <span className="hidden sm:inline">{theme === 'dark' ? 'Aydınlık Tema' : 'Karanlık Tema'}</span>
          </button>

          {!isCatalogOpen && (
            <button
              type="button"
              onClick={() => setIsCatalogOpen(true)}
              className="h-8 sm:min-h-[40px] rounded-[4px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-2.5 sm:px-3 text-[11px] sm:text-[13px] font-bold text-white cursor-pointer"
            >
              Katalog ({CATALOG_ITEMS.length})
            </button>
          )}

          <button
            type="button"
            onClick={handleClearWorkbench}
            className="h-8 sm:min-h-[40px] rounded-[4px] bg-[var(--danger-bg)] hover:bg-[var(--danger-hover)] px-2.5 sm:px-3.5 text-[11px] sm:text-[14px] font-bold text-[var(--danger-text)] cursor-pointer"
          >
            <span className="sm:hidden">Temizle</span>
            <span className="hidden sm:inline">Tezgâhı Temizle</span>
          </button>
        </div>
      </header>

      {/* Tam Ekran Çalışma Alanı ve Sağ Katalog */}
      <div className="relative flex flex-1 overflow-hidden">
        <div className="relative flex-1 overflow-hidden">
          <WorkbenchCanvas
            world={world}
            perf={perf}
            theme={theme}
            activeMode={activeMode}
            onChangeMode={(nextMode) => {
              setActiveMode(nextMode);
              setSelectedTarget(null);
            }}
            specimens={snapshot.specimens}
            organs={snapshot.organs}
            bloodSamples={snapshot.bloodSamples}
            stations={stations}
            selectedTarget={selectedTarget}
            activeTool={activeTool}
            activeReagent={activeReagent}
            showLabels={showLabels}
            stopwatchRunning={stopwatchRunning}
            onTickStopwatch={(deltaMs) => setStopwatchMs((prev) => prev + deltaMs)}
            onRecordFrame={perf.recordFrame}
            onSelectTarget={setSelectedTarget}
            onDropCatalogEntry={handleDropCatalogEntry}
            onScalpelProgress={handleScalpelProgress}
            onForcepsExtract={handleForcepsExtract}
            onTapWithTool={handleTapWithTool}
            onDropEntityOnStation={handleDropEntityOnStation}
            onUpdateStationPos={(stId, x, y) =>
              setStations((prev) =>
                prev.map((s) => (s.id === stId ? { ...s, position: { x, y } } : s))
              )
            }
            onSync={syncWorld}
          />

          {/* Sol Üst Sade Durum Rozeti */}
          {selectedTarget && (
            <div className="pointer-events-none absolute top-[54px] sm:top-[76px] left-2 sm:left-5 z-30 flex max-w-[calc(100%-16px)] sm:max-w-[calc(100%-40px)]">
              <ContextualInspector
                target={selectedTarget}
                world={world}
                stations={stations}
                onSync={syncWorld}
                onNotify={setStatusMessage}
                onOpenNumpad={setNumpadTarget}
                onMountFrogToStand={handleMountFrogToStand}
                onTransferBloodToSlide={handleTransferBloodToSlide}
                onTransferBloodToTypingCard={handleTransferBloodToTypingCard}
                onAddLiverToCatalase={handleAddLiverToCatalase}
                onUpdateStation={(stId, patch) =>
                  setStations((prev) =>
                    prev.map((s) => (s.id === stId ? { ...s, ...patch } : s))
                  )
                }
                onResetEntity={handleResetEntity}
                onDeleteTarget={handleDeleteTarget}
                onClose={() => setSelectedTarget(null)}
              />
            </div>
          )}

          {/* Alt Orta: Sade El Aleti Kemeri */}
          <div className="pointer-events-none absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-30 flex justify-center w-full px-1.5 sm:px-3">
            <BioToolBelt
              activeTool={activeTool}
              activeReagent={activeReagent}
              showLabels={showLabels}
              stopwatchMs={stopwatchMs}
              stopwatchRunning={stopwatchRunning}
              onSelectTool={setActiveTool}
              onSelectReagent={setActiveReagent}
              onToggleLabels={() => setShowLabels((prev) => !prev)}
              onToggleStopwatch={() => setStopwatchRunning((prev) => !prev)}
              onResetStopwatch={() => {
                setStopwatchRunning(false);
                setStopwatchMs(0);
              }}
            />
          </div>
        </div>

        {/* Sağ 3 Sekmeli Katlanabilir Katalog */}
        <RightSidebar
          isOpen={isCatalogOpen}
          onToggleOpen={() => setIsCatalogOpen((prev) => !prev)}
          onAddEntry={(entry) => handleSpawnCatalogEntry(entry)}
        />
      </div>

      {/* Dokunmatik Akıllı Tahta Numpad */}
      {numpadTarget && (
        <SmartboardNumpad
          label={numpadTarget.label}
          unitFormula={numpadTarget.unitFormula}
          unitText={numpadTarget.unitText}
          initialValue={numpadTarget.value}
          min={numpadTarget.min}
          max={numpadTarget.max}
          onApply={numpadTarget.onApply}
          onClose={() => setNumpadTarget(null)}
        />
      )}
    </div>
  );
};
