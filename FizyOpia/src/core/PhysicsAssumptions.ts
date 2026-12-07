/**
 * @file PhysicsAssumptions.ts
 * @description K-12 (Ortaokul 5-8 ve Lise 9-12) İdeal Fizik İhmalleri ve Ortam Ayarları.
 * Varsayılan olarak tüm ihmaller AÇIK (true) başlar; böylece öğrenci temel ders kitabı
 * formüllerini (F = G/n, P = G/S, P = h·d·g, V = I·R) sıfır yan etkiyle gözlemler.
 */

export interface IPhysicsAssumptions {
  /** Sürtünmeleri ihmal et (ks = 0, kk = 0) — Varsayılan: true */
  readonly ignoreFriction: boolean;
  /** Makara ve kaldıraç çubuğu ağırlıklarını ihmal et (m_makara = 0) — Varsayılan: true */
  readonly ignorePulleyWeight: boolean;
  /** Hava direncini (sürüklenme kuvvetini) ihmal et — Varsayılan: true */
  readonly ignoreAirResistance: boolean;
  /** Pil ve bağlantı telleri iç direncini ihmal et (r_iç = 0) — Varsayılan: true */
  readonly ignoreInternalResistance: boolean;
  /** Yerçekimi ivmesi g (m/s²) — Varsayılan: 10.0 (Okul kolay hesap modu) */
  readonly gravityMps2: number;
  /** Açık hava basıncı P0 (kPa) — Varsayılan: 100.0 kPa (76 cmHg) */
  readonly atmosphericPressureKPa: number;
}

export const DEFAULT_PHYSICS_ASSUMPTIONS: IPhysicsAssumptions = {
  ignoreFriction: true,
  ignorePulleyWeight: true,
  ignoreAirResistance: true,
  ignoreInternalResistance: true,
  gravityMps2: 10.0,
  atmosphericPressureKPa: 100.0,
};

export interface IGravityPresetOption {
  readonly id: string;
  readonly label: string;
  readonly gravityMps2: number;
}

export const GRAVITY_PRESET_OPTIONS: readonly IGravityPresetOption[] = [
  { id: 'SCHOOL_10', label: 'Okul Modu (g = 10 m/s²)', gravityMps2: 10.0 },
  { id: 'EARTH_98', label: 'Dünya Standart (g = 9.8 m/s²)', gravityMps2: 9.8 },
  { id: 'MOON_16', label: 'Ay (g = 1.6 m/s²)', gravityMps2: 1.6 },
  { id: 'MARS_37', label: 'Mars (g = 3.7 m/s²)', gravityMps2: 3.7 },
  { id: 'JUPITER_248', label: 'Jüpiter (g = 24.8 m/s²)', gravityMps2: 24.8 },
  { id: 'SPACE_0', label: 'Uzay / Sıfır Yerçekimi (g = 0)', gravityMps2: 0.0 },
];
