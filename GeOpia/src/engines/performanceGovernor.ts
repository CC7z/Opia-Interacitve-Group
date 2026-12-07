/**
 * @file performanceGovernor.ts
 * @description GeOpia Uyarlanabilir Performans Yöneticisi.
 * - Donanım profili, sahne karmaşıklığı ve aktif kare süresine göre
 *   HIGH / BALANCED / LOW kademelerini yönetir.
 * - Gerektiğinde fonksiyon örnekleme çözünürlüğünü, kritik nokta/kesişim aramasını,
 *   3B açınım animasyonunu ve sahne ızgarasını otomatik azaltır veya kapatır.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type PerfTier = 'HIGH' | 'BALANCED' | 'LOW';
export type PerfMode = 'AUTO' | PerfTier;

export interface GeoPerfSettings {
  readonly tier: PerfTier;
  readonly mode: PerfMode;
  readonly desmosSampleCount: number;
  readonly desmosCritSamples: number;
  readonly deferCritDuringDrag: boolean;
  readonly enableUnfoldAnimation: boolean;
  readonly enableGrid: boolean;
  readonly enable3DShadingOverlay: boolean;
}

const STORAGE_KEY = 'geopia-perf-mode';

function detectHardwareBaseline(): PerfTier {
  if (typeof window === 'undefined') return 'HIGH';
  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return 'LOW';

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 8;

  const isMobileOrCoarse =
    window.innerWidth <= 768 ||
    (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);

  if (cores <= 2 || mem <= 2) return 'LOW';
  if (cores <= 4 || mem <= 4 || (isMobileOrCoarse && cores <= 6)) return 'BALANCED';
  return 'HIGH';
}

export function buildGeoPerfSettings(tier: PerfTier, mode: PerfMode): GeoPerfSettings {
  if (tier === 'LOW') {
    return {
      tier,
      mode,
      desmosSampleCount: 96,
      desmosCritSamples: 0,
      deferCritDuringDrag: true,
      enableUnfoldAnimation: false,
      enableGrid: false,
      enable3DShadingOverlay: false,
    };
  }
  if (tier === 'BALANCED') {
    return {
      tier,
      mode,
      desmosSampleCount: 160,
      desmosCritSamples: 100,
      deferCritDuringDrag: true,
      enableUnfoldAnimation: true,
      enableGrid: true,
      enable3DShadingOverlay: false,
    };
  }
  return {
    tier,
    mode,
    desmosSampleCount: 320,
    desmosCritSamples: 200,
    deferCritDuringDrag: true,
    enableUnfoldAnimation: true,
    enableGrid: true,
    enable3DShadingOverlay: true,
  };
}

export function usePerformanceGovernor(sceneComplexity: number = 1) {
  const [mode, setModeState] = useState<PerfMode>(() => {
    if (typeof window === 'undefined') return 'AUTO';
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'HIGH' || saved === 'BALANCED' || saved === 'LOW' || saved === 'AUTO') {
      return saved;
    }
    return 'AUTO';
  });

  const [autoTier, setAutoTier] = useState<PerfTier>(() => detectHardwareBaseline());
  const emaMsRef = useRef<number>(16.6);
  const lastTierChangeRef = useRef<number>(0);

  const setMode = useCallback((next: PerfMode) => {
    setModeState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
    if (next === 'AUTO') {
      setAutoTier(detectHardwareBaseline());
    }
  }, []);

  const cycleMode = useCallback(() => {
    const order: PerfMode[] = ['AUTO', 'HIGH', 'BALANCED', 'LOW'];
    const idx = order.indexOf(mode);
    setMode(order[(idx + 1) % order.length]);
  }, [mode, setMode]);

  const effectiveTier: PerfTier = mode === 'AUTO' ? autoTier : mode;

  useEffect(() => {
    if (mode !== 'AUTO' || typeof window === 'undefined') return;
    const now = performance.now();
    if (sceneComplexity > 14) {
      setAutoTier('LOW');
      lastTierChangeRef.current = now;
    } else if (sceneComplexity > 7 && autoTier === 'HIGH') {
      setAutoTier('BALANCED');
      lastTierChangeRef.current = now;
    }
  }, [sceneComplexity, mode, autoTier]);

  const recordFrame = useCallback(
    (frameMs: number) => {
      if (mode !== 'AUTO') return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!Number.isFinite(frameMs) || frameMs <= 0 || frameMs > 250) return;

      emaMsRef.current = emaMsRef.current * 0.88 + frameMs * 0.12;
      const ema = emaMsRef.current;
      const now = performance.now();

      if (ema > 45) {
        setAutoTier((prev) => {
          if (prev !== 'LOW') lastTierChangeRef.current = now;
          return 'LOW';
        });
      } else if (ema > 28 && sceneComplexity <= 14) {
        setAutoTier((prev) => {
          if (prev === 'HIGH') {
            lastTierChangeRef.current = now;
            return 'BALANCED';
          }
          return prev;
        });
      } else if (ema < 15 && now - lastTierChangeRef.current > 8000) {
        const baseline = detectHardwareBaseline();
        setAutoTier((prev) => {
          if (prev === 'LOW' && sceneComplexity <= 14 && baseline !== 'LOW') {
            lastTierChangeRef.current = now;
            return 'BALANCED';
          }
          if (prev === 'BALANCED' && sceneComplexity <= 7 && baseline === 'HIGH') {
            lastTierChangeRef.current = now;
            return 'HIGH';
          }
          return prev;
        });
      }
    },
    [mode, sceneComplexity]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.perfTier = effectiveTier.toLowerCase();
  }, [effectiveTier]);

  const settings = useMemo(
    () => buildGeoPerfSettings(effectiveTier, mode),
    [effectiveTier, mode]
  );

  return {
    ...settings,
    setMode,
    cycleMode,
    recordFrame,
  };
}
