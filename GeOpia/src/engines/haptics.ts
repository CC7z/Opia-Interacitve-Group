/**
 * GeoOpia — Capacitor Mobil Hazır Dokunsal Geri Bildirim (Haptic) Soyutlama Kancası
 *
 * UI'dan tamamen bağımsızdır. İlerideki Android/iOS Capacitor derlemelerinde
 * `setHapticHandler` ile `@capacitor/haptics` bağlanabilir.
 */

export type HapticEventType = 'snap' | 'fold' | 'vertex' | 'intersect';

export type HapticHandler = (type: HapticEventType) => void;

const DEFAULT_VIBRATE_MS: Record<HapticEventType, number> = {
  snap: 12,
  fold: 18,
  vertex: 10,
  intersect: 20,
};

let activeHandler: HapticHandler | null = null;

/**
 * Capacitor veya özel platform haptic sürücüsünü kaydeder.
 */
export function setHapticHandler(handler: HapticHandler | null): void {
  activeHandler = handler;
}

/**
 * Geometri etkileşimlerinde (yakalama, katlama, köşe, kesişim) haptic tetikler.
 */
export function triggerHaptic(type: HapticEventType): void {
  if (activeHandler) {
    activeHandler(type);
    return;
  }

  if (
    typeof globalThis !== 'undefined' &&
    'navigator' in globalThis &&
    typeof globalThis.navigator?.vibrate === 'function'
  ) {
    try {
      globalThis.navigator.vibrate(DEFAULT_VIBRATE_MS[type]);
    } catch {
      // Sessizce yoksay (desteklenmeyen veya izin verilmeyen ortamlar)
    }
  }
}
