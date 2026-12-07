/**
 * @file performanceGovernor.ts
 * @description FizyOpia Uyarlanabilir Performans Yöneticisi.
 * - Donanım profili (CPU çekirdeği, bellek, hareket azaltma tercihi), sahne karmaşıklığı
 *   ve aktif kare süresi (EMA) temelinde HIGH / BALANCED / LOW kademelerini yönetir.
 * - Gerektiğinde akım boncuğu animasyonları, optik ışın parıltısı, CSS animasyonları
 *   ve sürükleme sırasındaki ızgarayı otomatik azaltır veya kapatır.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type PerfTier = 'HIGH' | 'BALANCED' | 'LOW';
export type PerfMode = 'AUTO' | PerfTier;

export interface PerfSettings {
  readonly tier: PerfTier;
  readonly mode: PerfMode;
  readonly fpsCap: number;
  readonly visualStepMs: number;
  readonly enableVisualAnimations: boolean;
  readonly enableRayGlow: boolean;
  readonly enableWireFlow: boolean;
  readonly enableGridOnDrag: boolean;
  readonly beadDensityMultiplier: number;
  readonly enableCssAnimations: boolean;
}

const STORAGE_KEY = 'fizyopia-perf-mode';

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

export function buildPerfSettings(tier: PerfTier, mode: PerfMode): PerfSettings {
  if (tier === 'LOW') {
    return {
      tier,
      mode,
      fpsCap: 30,
      visualStepMs: 0,
      enableVisualAnimations: false,
      enableRayGlow: false,
      enableWireFlow: false,
      enableGridOnDrag: false,
      beadDensityMultiplier: 0,
      enableCssAnimations: false,
    };
  }
  if (tier === 'BALANCED') {
    return {
      tier,
      mode,
      fpsCap: 45,
      visualStepMs: 75,
      enableVisualAnimations: true,
      enableRayGlow: false,
      enableWireFlow: true,
      enableGridOnDrag: false,
      beadDensityMultiplier: 0.5,
      enableCssAnimations: false,
    };
  }
  return {
    tier,
    mode,
    fpsCap: 60,
    visualStepMs: 33,
    enableVisualAnimations: true,
    enableRayGlow: true,
    enableWireFlow: true,
    enableGridOnDrag: true,
    beadDensityMultiplier: 1,
    enableCssAnimations: true,
  };
}

export function usePerformanceGovernor(sceneComplexity: number) {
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

  // Sahne karmaşıklığı ve aktif kare süresi monitörü
  useEffect(() => {
    if (mode !== 'AUTO' || typeof window === 'undefined') return;

    const now = performance.now();
    if (sceneComplexity > 18) {
      setAutoTier('LOW');
      lastTierChangeRef.current = now;
      return;
    }
    if (sceneComplexity > 10 && autoTier === 'HIGH') {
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

      if (ema > 46) {
        setAutoTier((prev) => {
          if (prev !== 'LOW') lastTierChangeRef.current = now;
          return 'LOW';
        });
      } else if (ema > 28 && sceneComplexity <= 18) {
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
          if (prev === 'LOW' && sceneComplexity <= 18 && baseline !== 'LOW') {
            lastTierChangeRef.current = now;
            return 'BALANCED';
          }
          if (prev === 'BALANCED' && sceneComplexity <= 10 && baseline === 'HIGH') {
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
    () => buildPerfSettings(effectiveTier, mode),
    [effectiveTier, mode]
  );

  return {
    ...settings,
    setMode,
    cycleMode,
    recordFrame,
  };
}
