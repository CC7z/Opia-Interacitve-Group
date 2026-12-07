/**
 * KimyOpia — Uyarlanabilir Performans Yöneticisi
 * Donanım profili, aktif kare süresi (EMA) ve tezgâhtaki kap karmaşıklığına göre
 * HIGH / BALANCED / LOW kademelerini yönetir ve gerektiğinde animasyon/efektleri
 * otomatik azaltır veya kapatır.
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'kimyopia-perf-mode';

    function detectBaseline() {
        try {
            if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                return 'LOW';
            }
            const cores = (global.navigator && global.navigator.hardwareConcurrency) || 4;
            const mem = (global.navigator && global.navigator.deviceMemory) || 8;
            const isMobileOrCoarse =
                global.innerWidth <= 768 ||
                (global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
            if (cores <= 2 || mem <= 2) return 'LOW';
            if (cores <= 4 || mem <= 4 || (isMobileOrCoarse && cores <= 6)) return 'BALANCED';
        } catch (e) {
            // ignore
        }
        return 'HIGH';
    }

    const SETTINGS = {
        HIGH: {
            tier: 'HIGH',
            tickIntervalMs: 250,
            maxBubbles: 8,
            enableFxAnimations: true,
            enableDropShadows: true
        },
        BALANCED: {
            tier: 'BALANCED',
            tickIntervalMs: 420,
            maxBubbles: 4,
            enableFxAnimations: true,
            enableDropShadows: false
        },
        LOW: {
            tier: 'LOW',
            tickIntervalMs: 700,
            maxBubbles: 0,
            enableFxAnimations: false,
            enableDropShadows: false
        }
    };

    let mode = 'AUTO';
    try {
        const saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
        if (saved === 'AUTO' || saved === 'HIGH' || saved === 'BALANCED' || saved === 'LOW') {
            mode = saved;
        }
    } catch (e) {
        // ignore
    }

    let autoTier = detectBaseline();
    let complexity = 0;
    let emaMs = 16.6;
    let lastTierChange = 0;
    const listeners = new Set();

    function getEffectiveTier() {
        return mode === 'AUTO' ? autoTier : mode;
    }

    function applyTierToDom() {
        const tier = getEffectiveTier();
        if (global.document && global.document.documentElement) {
            global.document.documentElement.dataset.perfTier = tier.toLowerCase();
        }
        listeners.forEach((cb) => {
            try {
                cb(getSettings());
            } catch (err) {
                // ignore
            }
        });
    }

    function getSettings() {
        const tier = getEffectiveTier();
        const base = SETTINGS[tier] || SETTINGS.HIGH;
        return {
            tier: base.tier,
            mode,
            tickIntervalMs: base.tickIntervalMs,
            maxBubbles: base.maxBubbles,
            enableFxAnimations: base.enableFxAnimations,
            enableDropShadows: base.enableDropShadows
        };
    }

    function setMode(nextMode) {
        if (nextMode !== 'AUTO' && nextMode !== 'HIGH' && nextMode !== 'BALANCED' && nextMode !== 'LOW') {
            return;
        }
        mode = nextMode;
        try {
            if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, mode);
        } catch (e) {
            // ignore
        }
        if (mode === 'AUTO') {
            autoTier = detectBaseline();
        }
        applyTierToDom();
    }

    function cycleMode() {
        const order = ['AUTO', 'HIGH', 'BALANCED', 'LOW'];
        const idx = order.indexOf(mode);
        setMode(order[(idx + 1) % order.length]);
    }

    function setComplexity(n) {
        complexity = Math.max(0, Number(n) || 0);
        if (mode !== 'AUTO') return;
        const now = global.performance ? global.performance.now() : Date.now();
        let next = autoTier;
        if (complexity > 12) {
            next = 'LOW';
        } else if (complexity > 6 && autoTier === 'HIGH') {
            next = 'BALANCED';
        }
        if (next !== autoTier) {
            autoTier = next;
            lastTierChange = now;
            applyTierToDom();
        }
    }

    function recordFrame(frameMs) {
        if (mode !== 'AUTO') return;
        if (global.document && global.document.hidden) return;
        if (!Number.isFinite(frameMs) || frameMs <= 0 || frameMs > 250) return;

        emaMs = emaMs * 0.88 + frameMs * 0.12;
        const now = global.performance ? global.performance.now() : Date.now();
        let next = autoTier;

        if (emaMs > 46) {
            next = 'LOW';
        } else if (emaMs > 28 && complexity <= 12) {
            if (autoTier === 'HIGH') next = 'BALANCED';
        } else if (emaMs < 15 && now - lastTierChange > 8000) {
            const base = detectBaseline();
            if (autoTier === 'LOW' && complexity <= 12 && base !== 'LOW') {
                next = 'BALANCED';
            } else if (autoTier === 'BALANCED' && complexity <= 6 && base === 'HIGH') {
                next = 'HIGH';
            }
        }

        if (next !== autoTier) {
            autoTier = next;
            lastTierChange = now;
            applyTierToDom();
        }
    }

    function onChange(cb) {
        if (typeof cb === 'function') listeners.add(cb);
        return function () {
            listeners.delete(cb);
        };
    }

    applyTierToDom();

    global.KimyOpiaPerf = {
        getTier: getEffectiveTier,
        getMode: function () { return mode; },
        getSettings,
        setMode,
        cycleMode,
        setComplexity,
        recordFrame,
        onChange
    };
})(typeof window !== 'undefined' ? window : globalThis);
