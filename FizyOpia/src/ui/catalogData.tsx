/**
 * @file catalogData.tsx
 * @description FizyOpia 64 Araçlık K-12 STEM Laboratuvar Kataloğu.
 * - Her bir araç için %100 benzersiz, fiziksel yapısını birebir yansıtan çok renkli 2D SVG ikonu içerir.
 * - Ham alt çizgi (`_`) içermez; tüm matematiksel indisler `<PhysicsSymbol />` (`<sub>`/`<sup>`) ile çizilir.
 * - 4 Ana Kategori: Mekanik ve Enerji (20), Basınç ve Akışkanlar (14), Optik (13), Elektrik ve Manyetizma (17).
 */

import React from 'react';
import { PhysicsSymbol } from './components/PhysicsSymbol.js';
import { MainDomainTab, WorkbenchItem } from './workbenchTypes.js';

export interface CatalogEntry {
  readonly id: string;
  readonly domain: MainDomainTab;
  readonly name: string;
  /** Arama indekslemesi için düz metin (alt çizgisiz) */
  readonly badgeText: string;
  /** Zengin matematiksel rozet içeriği (<sub> / <sup> destekli) */
  readonly badgeNode?: React.ReactNode;
  readonly keywords: string;
  readonly accentColor: string;
  readonly isWireTool?: boolean;
  readonly defaultProps: Partial<WorkbenchItem>;
}

export const DOMAIN_META: Record<
  MainDomainTab,
  { label: string; shortLabel: string; accent: string }
> = {
  MECHANICS: { label: 'Mekanik ve Enerji', shortLabel: 'Mekanik', accent: '#1E3A8A' },
  PRESSURE: { label: 'Basınç ve Akışkanlar', shortLabel: 'Basınç', accent: '#0284C7' },
  OPTICS: { label: 'Optik', shortLabel: 'Optik', accent: '#7C3AED' },
  ELECTRICITY: { label: 'Elektrik ve Manyetizma', shortLabel: 'Elektrik', accent: '#D97706' },
};

export const CATALOG_ITEMS: readonly CatalogEntry[] = [
  // =========================================================================
  // 1. MEKANİK & ENERJİ (20 ARAÇ)
  // =========================================================================
  {
    id: 'mech-incline',
    domain: 'MECHANICS',
    name: 'Eğik Düzlem',
    badgeText: 'Sürtünmeli / İdeal',
    keywords: 'eğik düzlem rampa açı sürtünme ivme',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'INCLINED_PLANE',
      angleDeg: 30,
      lengthM: 5.0,
      massKg: 4.0,
      staticFrictionCoeff: 0.25,
      kineticFrictionCoeff: 0.15,
      hasBoxOnPlane: true,
    },
  },
  {
    id: 'mech-mass-block',
    domain: 'MECHANICS',
    name: 'Dinamik Kütle Bloğu',
    badgeText: 'G = m · g Ağırlık',
    keywords: 'kütle blok ağırlık cisim demir tahta',
    accentColor: '#EA580C',
    defaultProps: {
      kind: 'MASS_OBJECT',
      solidShape: 'CUBE',
      materialName: 'Demir',
      massKg: 4.0,
      densityGPerCm3: 7.8,
      baseAreaHorizontalM2: 0.04,
      baseAreaVerticalM2: 0.01,
    },
  },
  {
    id: 'mech-fixed-pulley',
    domain: 'MECHANICS',
    name: 'Sabit Makara',
    badgeText: 'F = G (Yön Değiştirir)',
    keywords: 'sabit makara ip kuvvet',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'PULLEY',
      pulleyType: 'FIXED_PULLEY',
      fixedPulleyCount: 1,
      movablePulleyCount: 0,
      supportingRopeStrands: 1,
      massKg: 6.0,
      ropePullDistanceM: 0,
    },
  },
  {
    id: 'mech-movable-pulley',
    domain: 'MECHANICS',
    name: 'Hareketli Makara',
    badgeText: 'F = G / 2 Kazanç',
    keywords: 'hareketli makara kuvvet kazancı',
    accentColor: '#0D9488',
    defaultProps: {
      kind: 'PULLEY',
      pulleyType: 'MOVABLE_PULLEY',
      fixedPulleyCount: 0,
      movablePulleyCount: 1,
      supportingRopeStrands: 2,
      massKg: 8.0,
      ropePullDistanceM: 0,
    },
  },
  {
    id: 'mech-palanga',
    domain: 'MECHANICS',
    name: 'Palanga Sistemi',
    badgeText: 'F = G / n Çoklu İp',
    keywords: 'palanga makara kuvvet kazancı ip kolu',
    accentColor: '#2563EB',
    defaultProps: {
      kind: 'PULLEY',
      pulleyType: 'BLOCK_AND_TACKLE',
      fixedPulleyCount: 2,
      movablePulleyCount: 2,
      ropeStartFrom: 'FIXED',
      supportingRopeStrands: 4,
      massKg: 12.0,
      ropePullDistanceM: 0,
    },
  },
  {
    id: 'mech-lever',
    domain: 'MECHANICS',
    name: 'Çift Taraflı Kaldıraç',
    badgeText: 'F1·d1 = F2·d2 Tork',
    badgeNode: (
      <span>
        <PhysicsSymbol base="F" sub="1" />·<PhysicsSymbol base="d" sub="1" /> ={' '}
        <PhysicsSymbol base="F" sub="2" />·<PhysicsSymbol base="d" sub="2" />
      </span>
    ),
    keywords: 'kaldıraç tork denge destek',
    accentColor: '#D97706',
    defaultProps: {
      kind: 'LEVER',
      leverKind: 'DOUBLE_SIDED',
      leftForceN: 60,
      leftArmLengthM: 2.0,
      rightForceN: 40,
      rightArmLengthM: 3.0,
    },
  },
  {
    id: 'mech-gear-set',
    domain: 'MECHANICS',
    name: 'Dişli Çark Seti',
    badgeText: 'n1·r1 = n2·r2 Oran',
    badgeNode: (
      <span>
        <PhysicsSymbol base="n" sub="1" />·<PhysicsSymbol base="r" sub="1" /> ={' '}
        <PhysicsSymbol base="n" sub="2" />·<PhysicsSymbol base="r" sub="2" />
      </span>
    ),
    keywords: 'dişli çark tur sayısı oran',
    accentColor: '#4F46E5',
    defaultProps: {
      kind: 'ROTARY_MACHINE',
      rotaryKind: 'GEAR_SET',
      primaryRadiusOrTeeth: 24,
      secondaryRadiusOrTeeth: 12,
      massKg: 4.0,
      rotationAngleDeg: 0,
    },
  },
  {
    id: 'mech-belt-pulley',
    domain: 'MECHANICS',
    name: 'Kayış-Kasnak Sistemi',
    badgeText: 'Düz / Çapraz Bağlı',
    keywords: 'kasnak kayış dönme yönü',
    accentColor: '#0891B2',
    defaultProps: {
      kind: 'ROTARY_MACHINE',
      rotaryKind: 'BELT_PULLEY',
      primaryRadiusOrTeeth: 30,
      secondaryRadiusOrTeeth: 15,
      beltCrossed: false,
      massKg: 4.0,
      rotationAngleDeg: 0,
    },
  },
  {
    id: 'mech-wheel-axle',
    domain: 'MECHANICS',
    name: 'Çıkrık Sistemi',
    badgeText: 'F · R = P · r',
    keywords: 'çıkrık kuyu makarası silindir kol',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'ROTARY_MACHINE',
      rotaryKind: 'WHEEL_AXLE',
      primaryRadiusOrTeeth: 40,
      secondaryRadiusOrTeeth: 10,
      massKg: 8.0,
      rotationAngleDeg: 0,
    },
  },
  {
    id: 'mech-screw',
    domain: 'MECHANICS',
    name: 'Vida (Adım ve Tur)',
    badgeText: 'F · 2πR = P · a',
    keywords: 'vida eğik düzlem adım',
    accentColor: '#64748B',
    defaultProps: {
      kind: 'ROTARY_MACHINE',
      rotaryKind: 'SCREW',
      primaryRadiusOrTeeth: 20,
      secondaryRadiusOrTeeth: 4,
      massKg: 10.0,
      rotationAngleDeg: 0,
    },
  },
  {
    id: 'mech-spring',
    domain: 'MECHANICS',
    name: 'Esnek Yay (Hooke)',
    badgeText: 'Fyay = −k · Δx',
    badgeNode: (
      <span>
        <PhysicsSymbol base="F" sub="yay" /> = −k · Δx
      </span>
    ),
    keywords: 'yay hooke esneklik potansiyel enerji salınım',
    accentColor: '#9333EA',
    defaultProps: {
      kind: 'SPRING',
      springOrientation: 'VERTICAL',
      springConstantNPerM: 100,
      massKg: 3.0,
    },
  },
  {
    id: 'mech-pendulum',
    domain: 'MECHANICS',
    name: 'Basit Sarkaç',
    badgeText: 'T = 2π√(L / g)',
    keywords: 'sarkaç periyot salınım yerçekimi',
    accentColor: '#0D9488',
    defaultProps: {
      kind: 'PENDULUM',
      pendulumLengthM: 2.0,
      massKg: 1.5,
      angleDeg: 30,
    },
  },
  {
    id: 'mech-projectile',
    domain: 'MECHANICS',
    name: 'Eğik Atış Fırlatıcısı',
    badgeText: 'v0 Hız ve θ Açı Ayarlı',
    badgeNode: (
      <span>
        <PhysicsSymbol base="v" sub="0" /> Hız ve θ Açı
      </span>
    ),
    keywords: 'eğik atış menzil maksimum yükseklik top',
    accentColor: '#DC2626',
    defaultProps: {
      kind: 'PROJECTILE_LAUNCHER',
      launchSpeedMps: 14,
      angleDeg: 45,
    },
  },
  {
    id: 'mech-collision-carts',
    domain: 'MECHANICS',
    name: 'Çarpışma Arabaları',
    badgeText: 'pönce = psonra Korunum',
    badgeNode: (
      <span>
        <PhysicsSymbol base="p" sub="ilk" /> = <PhysicsSymbol base="p" sub="son" />
      </span>
    ),
    keywords: 'çarpışma momentum korunumu araba esnek',
    accentColor: '#2563EB',
    defaultProps: {
      kind: 'COLLISION_CARTS',
      cart1MassKg: 2.0,
      cart2MassKg: 2.0,
      cart1VelocityMps: 3.0,
      cart2VelocityMps: -1.5,
      restitution: 1.0,
    },
  },
  {
    id: 'mech-friction-track',
    domain: 'MECHANICS',
    name: 'Sürtünmeli Yatay Zemin',
    badgeText: 'Fs = μ · N Sürtünme',
    badgeNode: (
      <span>
        <PhysicsSymbol base="F" sub="s" /> = μ · N
      </span>
    ),
    keywords: 'yatay zemin sürtünme net kuvvet ivme',
    accentColor: '#EA580C',
    defaultProps: {
      kind: 'FRICTION_TRACK',
      massKg: 4.0,
      externalForceParallelN: 20,
      staticFrictionCoeff: 0.3,
      kineticFrictionCoeff: 0.2,
    },
  },
  {
    id: 'mech-dynamometer',
    domain: 'MECHANICS',
    name: 'Dinamometre',
    badgeText: 'Kuvvet Ölçer (N)',
    keywords: 'dinamometre kuvvet ağırlık ölçüm',
    accentColor: '#D97706',
    defaultProps: {
      kind: 'DYNAMOMETER',
      leftForceN: 100,
      massKg: 2.5,
    },
  },
  {
    id: 'mech-balance',
    domain: 'MECHANICS',
    name: 'Eşit Kollu Terazi',
    badgeText: 'msol = msağ Denge',
    badgeNode: (
      <span>
        <PhysicsSymbol base="m" sub="sol" /> = <PhysicsSymbol base="m" sub="sağ" />
      </span>
    ),
    keywords: 'terazi eşit kollu kütle denge',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'SCALE_BALANCE',
      massKg: 3.0,
      rightMassKg: 2.0,
    },
  },
  {
    id: 'mech-stopwatch',
    domain: 'MECHANICS',
    name: 'Dijital Kronometre',
    badgeText: 'Zaman Ölçer (s)',
    keywords: 'kronometre zaman süre saat',
    accentColor: '#334155',
    defaultProps: {
      kind: 'STOPWATCH',
    },
  },
  {
    id: 'mech-ruler',
    domain: 'MECHANICS',
    name: 'Kalibre Cetvel',
    badgeText: 'Ölçekli Uzunluk (m)',
    keywords: 'cetvel metre uzunluk mesafe ölçüm',
    accentColor: '#B45309',
    defaultProps: {
      kind: 'CALIBRATED_RULER',
      lengthM: 4.0,
      angleDeg: 0,
    },
  },
  {
    id: 'mech-protractor',
    domain: 'MECHANICS',
    name: 'Açıölçer (İletki)',
    badgeText: '0° – 180° Derece',
    keywords: 'açıölçer iletki derece açı',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'PROTRACTOR',
      angleDeg: 0,
    },
  },

  // =========================================================================
  // 2. BASINÇ & AKIŞKANLAR (14 ARAÇ)
  // =========================================================================
  {
    id: 'pres-torricelli',
    domain: 'PRESSURE',
    name: 'Torricelli Cıva Barometresi',
    badgeText: 'h = P0 / (ρ·g)',
    badgeNode: (
      <span>
        h = <PhysicsSymbol base="P" sub="0" /> / (ρ·g)
      </span>
    ),
    keywords: 'torricelli barometre cıva açık hava basıncı',
    accentColor: '#475569',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'TORRICELLI_BAROMETER',
      fluidName: 'Cıva (Hg)',
      fluidDensityGPerCm3: 13.6,
      fluidDepthCm: 76,
      fluidColorHex: '#94A3B8',
      tubeTiltDeg: 0,
      tubeLengthCm: 100,
    },
  },
  {
    id: 'pres-utube-open',
    domain: 'PRESSURE',
    name: 'Açık Uçlu Manometre',
    badgeText: 'Pgaz = P0 + ρ·g·Δh',
    badgeNode: (
      <span>
        <PhysicsSymbol base="P" sub="gaz" /> = <PhysicsSymbol base="P" sub="0" /> + Δh
      </span>
    ),
    keywords: 'manometre açık uçlu u borusu gaz basıncı',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'U_TUBE',
      fluidName: 'Cıva (Hg)',
      fluidDensityGPerCm3: 13.6,
      fluidDepthCm: 30,
      fluidColorHex: '#94A3B8',
      gasPressureKPa: 120,
    },
  },
  {
    id: 'pres-utube-closed',
    domain: 'PRESSURE',
    name: 'Kapalı Uçlu Manometre',
    badgeText: 'Mutlak Gaz Basıncı',
    keywords: 'kapalı uçlu manometre vakum mutlak basınç',
    accentColor: '#0369A1',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'U_TUBE_CLOSED',
      fluidName: 'Cıva (Hg)',
      fluidDensityGPerCm3: 13.6,
      fluidDepthCm: 30,
      fluidColorHex: '#64748B',
      gasPressureKPa: 90,
    },
  },
  {
    id: 'pres-utube-immiscible',
    domain: 'PRESSURE',
    name: 'Çift Sıvılı U-Borusu',
    badgeText: 'h1·d1 = h2·d2',
    badgeNode: (
      <span>
        <PhysicsSymbol base="h" sub="1" />·<PhysicsSymbol base="d" sub="1" /> ={' '}
        <PhysicsSymbol base="h" sub="2" />·<PhysicsSymbol base="d" sub="2" />
      </span>
    ),
    keywords: 'u borusu karışmayan sıvılar özkütle su yağ',
    accentColor: '#CA8A04',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'U_TUBE_IMMISCIBLE',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 16,
      fluidColorHex: '#38BDF8',
      secondFluidDensityGPerCm3: 0.8,
    },
  },
  {
    id: 'pres-communicating',
    domain: 'PRESSURE',
    name: 'Bileşik Kaplar (4 Kollu)',
    badgeText: 'Eşit Sıvı Seviyesi',
    keywords: 'bileşik kaplar farklı kesit sıvı basıncı',
    accentColor: '#0EA5E9',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'COMMUNICATING_VESSELS',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 22,
      fluidColorHex: '#38BDF8',
    },
  },
  {
    id: 'pres-hydraulic',
    domain: 'PRESSURE',
    name: 'Pascal Su Cenderesi',
    badgeText: 'F1/A1 = F2/A2',
    badgeNode: (
      <span>
        <PhysicsSymbol base="F" sub="1" />/<PhysicsSymbol base="A" sub="1" /> ={' '}
        <PhysicsSymbol base="F" sub="2" />/<PhysicsSymbol base="A" sub="2" />
      </span>
    ),
    keywords: 'su cenderesi pascal hidrolik lift piston',
    accentColor: '#2563EB',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'HYDRAULIC_LIFT',
      fluidName: 'Hidrolik Yağ',
      fluidDensityGPerCm3: 0.9,
      fluidDepthCm: 20,
      fluidColorHex: '#60A5FA',
      piston1AreaCm2: 10,
      piston2AreaCm2: 50,
      hydraulicInputForceN: 20,
    },
  },
  {
    id: 'pres-overflow',
    domain: 'PRESSURE',
    name: 'Taşma Kabı ve Dereceli Silindir',
    badgeText: 'Taşan Hacim = Vbatan',
    badgeNode: (
      <span>
        Taşan Hacim = <PhysicsSymbol base="V" sub="batan" />
      </span>
    ),
    keywords: 'taşma kabı dereceli silindir arşimet hacim',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'OVERFLOW_VESSEL',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 25,
      fluidColorHex: '#38BDF8',
      immersedBodyMassKg: 1.2,
      immersedBodyDensityGPerCm3: 0.6,
      immersedBodyLabel: 'Tahta (0.6 g/cm³)',
    },
  },
  {
    id: 'pres-archimedes-tank',
    domain: 'PRESSURE',
    name: 'Arşimet Sıvı Tankı',
    badgeText: 'Fk = Vbatan · dsıvı · g',
    badgeNode: (
      <span>
        <PhysicsSymbol base="F" sub="k" /> = <PhysicsSymbol base="V" sub="batan" />·<PhysicsSymbol base="d" sub="sıvı" />·g
      </span>
    ),
    keywords: 'arşimet kaldırma kuvveti dinamometre tank sıvı',
    accentColor: '#0D9488',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'BEAKER',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 28,
      fluidColorHex: '#38BDF8',
      immersedBodyMassKg: 3.9,
      immersedBodyDensityGPerCm3: 7.8,
      immersedBodyLabel: 'Demir (7.8 g/cm³)',
      isDynamometerWeighing: true,
    },
  },
  {
    id: 'pres-density-set',
    domain: 'PRESSURE',
    name: 'Özkütle Cisimleri Seti',
    badgeText: 'Ahşap / Al / Fe / Au',
    keywords: 'özkütle ahşap buz alüminyum demir altın',
    accentColor: '#B45309',
    defaultProps: {
      kind: 'MASS_OBJECT',
      solidShape: 'CUBE',
      materialName: 'Altın',
      massKg: 2.0,
      densityGPerCm3: 19.3,
      baseAreaHorizontalM2: 0.02,
      baseAreaVerticalM2: 0.02,
    },
  },
  {
    id: 'pres-sponge',
    domain: 'PRESSURE',
    name: 'Basınç Süngeri Zemini',
    badgeText: 'Batma Derinliği (Δy)',
    keywords: 'basınç süngeri katı basıncı batma derinliği',
    accentColor: '#EAB308',
    defaultProps: {
      kind: 'SPONGE_GROUND',
      spongeHasBlock: false,
      spongeBlockMassKg: 4.0,
      spongeBlockAreaS1M2: 0.04,
      spongeBlockAreaS2M2: 0.01,
      spongeBlockIsVertical: false,
      spongeBlockLabel: 'Özdeş Tuğla (4 kg)',
    },
  },
  {
    id: 'pres-reversible-block',
    domain: 'PRESSURE',
    name: 'Kesik Koni / Ters Blok',
    badgeText: 'S1 ↔ S2 Yüzey Alanı',
    badgeNode: (
      <span>
        <PhysicsSymbol base="S" sub="1" /> ↔ <PhysicsSymbol base="S" sub="2" /> Yüzey Alanı
      </span>
    ),
    keywords: 'kesik koni prizma ters çevirme katı basıncı',
    accentColor: '#EA580C',
    defaultProps: {
      kind: 'MASS_OBJECT',
      solidShape: 'TRUNCATED_CONE',
      materialName: 'Tuğla',
      massKg: 4.0,
      densityGPerCm3: 2.0,
      baseAreaHorizontalM2: 0.04,
      baseAreaVerticalM2: 0.01,
      isVerticalOrientation: false,
    },
  },
  {
    id: 'pres-piston-cylinder',
    domain: 'PRESSURE',
    name: 'Pistonlu Gaz Silindiri',
    badgeText: 'Boyle: P1·V1 = P2·V2',
    badgeNode: (
      <span>
        <PhysicsSymbol base="P" sub="1" />·<PhysicsSymbol base="V" sub="1" /> ={' '}
        <PhysicsSymbol base="P" sub="2" />·<PhysicsSymbol base="V" sub="2" />
      </span>
    ),
    keywords: 'piston gaz silindiri boyle yasası hacim basınç',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'GAS_BALLOON',
      gasKind: 'PISTON_CYLINDER',
      initialVolumeL: 4.0,
      pistonCompressionRatio: 1.0,
      chamberPressureKPa: 100,
    },
  },
  {
    id: 'pres-vacuum-jar',
    domain: 'PRESSURE',
    name: 'Vakum Fanusu',
    badgeText: 'Pdış Azaldıkça Şişer',
    badgeNode: (
      <span>
        <PhysicsSymbol base="P" sub="dış" /> Azaldıkça Şişer
      </span>
    ),
    keywords: 'vakum fanusu balon açık hava basıncı',
    accentColor: '#6366F1',
    defaultProps: {
      kind: 'GAS_BALLOON',
      gasKind: 'VACUUM_BELL_JAR',
      initialVolumeL: 3.0,
      chamberPressureKPa: 60.0,
    },
  },
  {
    id: 'pres-venturi',
    domain: 'PRESSURE',
    name: 'Venturi / Pitot Borusu',
    badgeText: 'Bernoulli Basınç Farkı',
    keywords: 'venturi pitot bernoulli akış hız basınç',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'FLUID_CONTAINER',
      containerKind: 'VENTURI_TUBE',
      fluidName: 'Su',
      fluidDensityGPerCm3: 1.0,
      fluidDepthCm: 28,
      fluidColorHex: '#38BDF8',
      venturiFlowSpeedMps: 2.0,
      venturiAreaRatio: 2.8,
    },
  },

  // =========================================================================
  // 3. OPTİK (13 ARAÇ)
  // =========================================================================
  {
    id: 'opt-single-laser',
    domain: 'OPTICS',
    name: 'Tekli Lazer Kaynağı',
    badgeText: 'Monokromatik Işın',
    keywords: 'lazer tekil ışın kırmızı yeşil mavi beyaz',
    accentColor: '#EF4444',
    defaultProps: {
      kind: 'LIGHT_SOURCE',
      beamMode: 'SINGLE_LASER',
      wavelengthNm: 650,
      colorHex: '#EF4444',
      enabled: true,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-parallel-beam',
    domain: 'OPTICS',
    name: 'Paralel Işın Demeti',
    badgeText: '5’li Paralel Kaynak',
    keywords: 'paralel ışın demeti çoklu kaynak',
    accentColor: '#F59E0B',
    defaultProps: {
      kind: 'LIGHT_SOURCE',
      beamMode: 'PARALLEL_BEAM_5',
      wavelengthNm: 550,
      colorHex: '#F59E0B',
      enabled: true,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-point-source',
    domain: 'OPTICS',
    name: 'Noktasal Işık Kaynağı',
    badgeText: 'Dağılan Işın Demeti',
    keywords: 'noktasal ışık kaynağı fener gölge',
    accentColor: '#EAB308',
    defaultProps: {
      kind: 'LIGHT_SOURCE',
      beamMode: 'DIVERGING_CONE_5',
      wavelengthNm: 580,
      colorHex: '#FFFFFF',
      enabled: true,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-plane-mirror',
    domain: 'OPTICS',
    name: 'Düzlem Ayna',
    badgeText: 'θgelme = θyansıma',
    badgeNode: (
      <span>
        <PhysicsSymbol base="θ" sub="i" /> = <PhysicsSymbol base="θ" sub="r" /> Yansıma
      </span>
    ),
    keywords: 'düzlem ayna yansıma açı',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'PLANE_MIRROR',
      lengthM: 3.0,
      angleDeg: 45,
    },
  },
  {
    id: 'opt-concave-mirror',
    domain: 'OPTICS',
    name: 'Çukur Ayna',
    badgeText: 'Toplayıcı Odak (+f)',
    keywords: 'çukur ayna toplayıcı odak',
    accentColor: '#0D9488',
    defaultProps: {
      kind: 'SPHERICAL_MIRROR',
      mirrorKind: 'CONCAVE',
      focalLengthAbs: 2.5,
      apertureHeight: 3.8,
      angleDeg: 180,
    },
  },
  {
    id: 'opt-convex-mirror',
    domain: 'OPTICS',
    name: 'Tümsek Ayna',
    badgeText: 'Sanal Odak (−f)',
    keywords: 'tümsek ayna dağıtıcı sanal odak',
    accentColor: '#0891B2',
    defaultProps: {
      kind: 'SPHERICAL_MIRROR',
      mirrorKind: 'CONVEX',
      focalLengthAbs: 2.5,
      apertureHeight: 3.8,
      angleDeg: 180,
    },
  },
  {
    id: 'opt-converging-lens',
    domain: 'OPTICS',
    name: 'İnce Kenarlı Mercek',
    badgeText: 'Yakınsak (+f)',
    keywords: 'ince kenarlı mercek yakınsak odak',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'LENS',
      lensKind: 'CONVERGING',
      focalLengthAbs: 2.5,
      apertureHeight: 3.8,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-diverging-lens',
    domain: 'OPTICS',
    name: 'Kalın Kenarlı Mercek',
    badgeText: 'Iraksak (−f)',
    keywords: 'kalın kenarlı mercek ıraksak',
    accentColor: '#4F46E5',
    defaultProps: {
      kind: 'LENS',
      lensKind: 'DIVERGING',
      focalLengthAbs: 2.5,
      apertureHeight: 3.8,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-prism',
    domain: 'OPTICS',
    name: 'Üçgen Cam Prizma',
    badgeText: 'Beyaz Işık Spektrumu',
    keywords: 'prizma spektrum gökkuşağı ayrışma kırılma',
    accentColor: '#7C3AED',
    defaultProps: {
      kind: 'REFRACTIVE_BLOCK',
      shapeKind: 'TRIANGULAR_PRISM',
      refractiveIndex: 1.52,
      prismBaseWidthM: 3.2,
      prismHeightM: 2.8,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-semicylinder',
    domain: 'OPTICS',
    name: 'Yarı Silindirik Blok',
    badgeText: 'Sınır Açısı ve Tam Yansıma',
    keywords: 'yarı silindirik blok tam yansıma sınır açısı',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'REFRACTIVE_BLOCK',
      shapeKind: 'SEMI_CYLINDER',
      refractiveIndex: 1.52,
      prismBaseWidthM: 3.0,
      prismHeightM: 3.0,
      angleDeg: 0,
    },
  },
  {
    id: 'opt-parallel-slab',
    domain: 'OPTICS',
    name: 'Paralel Yüzlü Cam Blok',
    badgeText: 'Paralel Kayma (Δx)',
    keywords: 'paralel yüzlü cam blok kayma miktarı snell',
    accentColor: '#0369A1',
    defaultProps: {
      kind: 'REFRACTIVE_BLOCK',
      shapeKind: 'RECTANGULAR_BLOCK',
      refractiveIndex: 1.52,
      prismBaseWidthM: 2.8,
      prismHeightM: 2.2,
      angleDeg: 18,
    },
  },
  {
    id: 'opt-color-filter',
    domain: 'OPTICS',
    name: 'RGB Renk Filtresi',
    badgeText: 'Seçici Geçirgenlik',
    keywords: 'renk filtresi rgb kırmızı yeşil mavi soğurma',
    accentColor: '#DC2626',
    defaultProps: {
      kind: 'COLOR_FILTER',
      colorHex: '#EF4444',
      apertureHeight: 3.2,
      angleDeg: 90,
    },
  },
  {
    id: 'opt-slit-screen',
    domain: 'OPTICS',
    name: 'Yarık Engel ve Perde',
    badgeText: 'Tek-Çift Yarık ve Gölge',
    keywords: 'opak engel tek yarık çift yarık perde gölge',
    accentColor: '#334155',
    defaultProps: {
      kind: 'OPAQUE_SCREEN',
      slitMode: 'SOLID',
      apertureHeight: 3.6,
      angleDeg: 90,
    },
  },

  // =========================================================================
  // 4. ELEKTRİK & MANYETİZMA (17 BAĞIMSIZ ARAÇ - ÖĞRENCİ DİLİ)
  // =========================================================================
  {
    id: 'elec-wire',
    domain: 'ELECTRICITY',
    name: 'Kablo',
    badgeText: 'Çiz ve Bağla',
    keywords: 'kablo tel bağlantı iletken esnek',
    accentColor: '#EA580C',
    isWireTool: true,
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'WIRE_CONDUCTOR',
    },
  },
  {
    id: 'elec-junction',
    domain: 'ELECTRICITY',
    name: 'Bağlantı Noktası',
    badgeText: 'Kablo Birleştirici',
    keywords: 'bağlantı noktası düğüm junction paralel kol birleşim',
    accentColor: '#475569',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'JUNCTION',
    },
  },
  {
    id: 'elec-battery',
    domain: 'ELECTRICITY',
    name: 'Pil',
    badgeText: '1.5V / 9V Güç Kaynağı',
    keywords: 'pil üreteç voltaj güç kaynağı dc',
    accentColor: '#D97706',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'BATTERY',
      voltageV: 9.0,
      internalResistanceOhm: 0.5,
    },
  },
  {
    id: 'elec-battery-pack',
    domain: 'ELECTRICITY',
    name: 'Pil Kutusu',
    badgeText: 'Çoklu Pil Bloğu',
    keywords: 'pil kutusu bloğu seri paralel üreteç batarya',
    accentColor: '#B45309',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'BATTERY_PACK',
      connectionMode: 'SERIES',
      batteryCellCount: 2,
      voltageV: 6.0,
      internalResistanceOhm: 0.4,
    },
  },
  {
    id: 'elec-switch',
    domain: 'ELECTRICITY',
    name: 'Anahtar',
    badgeText: 'Devreyi Aç / Kapat',
    keywords: 'anahtar bıçaklı açma kapama devre',
    accentColor: '#1E3A8A',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'SWITCH',
      isSwitchClosed: true,
    },
  },
  {
    id: 'elec-rheostat',
    domain: 'ELECTRICITY',
    name: 'Reosta',
    badgeText: 'Ayarlı Direnç',
    keywords: 'reosta sürgülü ayarlı direnç',
    accentColor: '#7C3AED',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'RHEOSTAT',
      resistanceOhm: 20.0,
      rheostatSliderRatio: 0.5,
    },
  },
  {
    id: 'elec-resistor',
    domain: 'ELECTRICITY',
    name: 'Direnç',
    badgeText: 'Sabit Direnç (Ω)',
    keywords: 'direnç renk kodlu sabit ohm',
    accentColor: '#2563EB',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'RESISTOR',
      resistanceOhm: 6.0,
    },
  },
  {
    id: 'elec-bulb',
    domain: 'ELECTRICITY',
    name: 'Ampul',
    badgeText: 'Işık Kaynağı',
    keywords: 'ampul lamba flaman parlaklık ışık',
    accentColor: '#F59E0B',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'BULB',
      resistanceOhm: 6.0,
    },
  },
  {
    id: 'elec-led',
    domain: 'ELECTRICITY',
    name: 'LED Lamba',
    badgeText: 'Tek Yönlü Işık',
    keywords: 'led lamba diyot tek yönlü kutuplu ışık',
    accentColor: '#10B981',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'LED',
      resistanceOhm: 4.0,
    },
  },
  {
    id: 'elec-fuse',
    domain: 'ELECTRICITY',
    name: 'Sigorta',
    badgeText: 'Aşırı Akım Koruması',
    keywords: 'cam sigorta kısa devre koruma amper',
    accentColor: '#DC2626',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'FUSE',
      fuseRatingA: 5.0,
    },
  },
  {
    id: 'elec-voltmeter',
    domain: 'ELECTRICITY',
    name: 'Voltmetre',
    badgeText: 'Gerilim Ölçer (V)',
    keywords: 'voltmetre prob gerilim ölçer potansiyel fark',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'VOLTMETER',
      probeRedPos: { x: -1.5, y: 1.5 },
      probeBlackPos: { x: 1.5, y: 1.5 },
    },
  },
  {
    id: 'elec-ammeter',
    domain: 'ELECTRICITY',
    name: 'Ampermetre',
    badgeText: 'Akım Ölçer (A)',
    keywords: 'ampermetre akım seri ölçer',
    accentColor: '#0D9488',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'AMMETER',
    },
  },
  {
    id: 'elec-electromagnet',
    domain: 'ELECTRICITY',
    name: 'Elektromıknatıs',
    badgeText: 'Sargılı Bobin',
    keywords: 'elektromıknatıs bobin sarım demir çekirdek manyetik alan',
    accentColor: '#B45309',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'ELECTROMAGNET',
      resistanceOhm: 4.0,
      coilTurns: 120,
    },
  },
  {
    id: 'elec-dc-motor',
    domain: 'ELECTRICITY',
    name: 'Elektrik Motoru',
    badgeText: 'Dönen Motor',
    keywords: 'dc elektrik motoru rotor pervane dönme hareket',
    accentColor: '#0284C7',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'DC_FAN',
      resistanceOhm: 8.0,
    },
  },
  {
    id: 'elec-buzzer',
    domain: 'ELECTRICITY',
    name: 'Zil',
    badgeText: 'Sesli Uyarı',
    keywords: 'elektrikli zil buzzer çan tokmak ses',
    accentColor: '#EA580C',
    defaultProps: {
      kind: 'CIRCUIT_COMPONENT',
      circuitRole: 'BUZZER',
      resistanceOhm: 10.0,
    },
  },
  {
    id: 'elec-compass',
    domain: 'ELECTRICITY',
    name: 'Pusula',
    badgeText: 'Yön Gösterici',
    keywords: 'pusula ibre kuzey güney manyetik alan',
    accentColor: '#DC2626',
    defaultProps: {
      kind: 'MAGNET_ITEM',
      magnetKind: 'COMPASS',
      angleDeg: 0,
    },
  },
  {
    id: 'elec-electroscope',
    domain: 'ELECTRICITY',
    name: 'Elektroskop',
    badgeText: 'Yük Ölçer',
    keywords: 'elektroskop altın yaprak yük etki dokunma topraklama',
    accentColor: '#D97706',
    defaultProps: {
      kind: 'ELECTROSTATIC_ITEM',
      electroKind: 'ELECTROSCOPE',
      chargeMicroC: 3,
    },
  },
];

/**
 * 64 aracın tamamı için %100 özgün, kopyasız, PhET kalitesinde vektörel SVG önizleme çizicisi.
 */
export const CatalogSvgIcon: React.FC<{
  readonly entry: CatalogEntry;
}> = ({ entry }) => {
  switch (entry.id) {
    // =======================================================================
    // 1. MEKANİK & ENERJİ (20 ÖZGÜN İKON)
    // =======================================================================
    case 'mech-incline':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <polygon points="10,48 76,48 18,14" fill="#CCFBF1" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M 60 48 A 16 16 0 0 0 52 39" fill="none" stroke="#1E3A8A" strokeWidth="1.6" />
          <rect x="27" y="15" width="16" height="12" rx="2" transform="rotate(30 35 21)" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.6" />
          <line x1="42" y1="24" x2="56" y2="32" stroke="#DC2626" strokeWidth="2" />
        </svg>
      );

    case 'mech-mass-block':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <path d="M 39 14 A 5 5 0 1 1 49 14" fill="none" stroke="#475569" strokeWidth="2.4" />
          <polygon points="28,16 60,16 64,46 24,46" fill="#475569" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="30" y1="20" x2="58" y2="20" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="44" y="36" textAnchor="middle" fontSize="11" fontWeight="900" fill="#F8FAFC">4 kg</text>
        </svg>
      );

    case 'mech-fixed-pulley':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="24" y="4" width="40" height="5" rx="2" fill="#334155" />
          <line x1="44" y1="9" x2="44" y2="20" stroke="#475569" strokeWidth="2.5" />
          <line x1="33" y1="20" x2="33" y2="40" stroke="#475569" strokeWidth="2" />
          <line x1="55" y1="20" x2="64" y2="44" stroke="#EA580C" strokeWidth="2.2" />
          <circle cx="44" cy="20" r="11" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="44" cy="20" r="3" fill="#0F172A" />
          <rect x="25" y="40" width="16" height="11" rx="2" fill="#2563EB" />
          <circle cx="64" cy="44" r="3.5" fill="#EA580C" />
        </svg>
      );

    case 'mech-movable-pulley':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="20" y="4" width="48" height="5" rx="2" fill="#334155" />
          <line x1="34" y1="9" x2="34" y2="29" stroke="#475569" strokeWidth="2" />
          <line x1="54" y1="29" x2="58" y2="9" stroke="#EA580C" strokeWidth="2.2" />
          <circle cx="44" cy="29" r="10" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.5" />
          <circle cx="44" cy="29" r="2.8" fill="#0F172A" />
          <line x1="44" y1="39" x2="44" y2="43" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="43" width="20" height="10" rx="2" fill="#2563EB" />
        </svg>
      );

    case 'mech-palanga':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="20" y="3" width="48" height="4.5" rx="2" fill="#334155" />
          <line x1="35" y1="15" x2="36" y2="33" stroke="#475569" strokeWidth="1.8" />
          <line x1="44" y1="15" x2="44" y2="33" stroke="#475569" strokeWidth="1.8" />
          <line x1="52" y1="33" x2="53" y2="15" stroke="#475569" strokeWidth="1.8" />
          <line x1="53" y1="15" x2="66" y2="38" stroke="#EA580C" strokeWidth="2" />
          <circle cx="44" cy="15" r="8.5" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.2" />
          <circle cx="44" cy="33" r="8" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2.2" />
          <rect x="34" y="43" width="20" height="10" rx="2" fill="#1D4ED8" />
        </svg>
      );

    case 'mech-lever':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <polygon points="44,31 35,48 53,48" fill="#FDE68A" stroke="#D97706" strokeWidth="2.2" />
          <line x1="12" y1="31" x2="76" y2="31" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <rect x="15" y="17" width="15" height="13" rx="2" fill="#2563EB" />
          <rect x="58" y="20" width="14" height="10" rx="2" fill="#EA580C" />
        </svg>
      );

    case 'mech-gear-set':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="33" cy="28" r="15" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="3.5" strokeDasharray="5 3" />
          <circle cx="33" cy="28" r="4" fill="#312E81" />
          <circle cx="59" cy="30" r="10" fill="#CCFBF1" stroke="#1E3A8A" strokeWidth="3.2" strokeDasharray="4 2.8" />
          <circle cx="59" cy="30" r="3" fill="#134E4A" />
        </svg>
      );

    case 'mech-belt-pulley':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="28" y1="14" x2="62" y2="19" stroke="#334155" strokeWidth="2.2" />
          <line x1="28" y1="42" x2="62" y2="37" stroke="#334155" strokeWidth="2.2" />
          <circle cx="28" cy="28" r="14" fill="#ECFEFF" stroke="#0891B2" strokeWidth="2.8" />
          <circle cx="28" cy="28" r="3.5" fill="#1E293B" />
          <circle cx="62" cy="28" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.6" />
          <circle cx="62" cy="28" r="2.5" fill="#1E293B" />
        </svg>
      );

    case 'mech-wheel-axle':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="16" y1="46" x2="16" y2="18" stroke="#475569" strokeWidth="3" />
          <line x1="64" y1="46" x2="64" y2="18" stroke="#475569" strokeWidth="3" />
          <rect x="24" y="16" width="32" height="12" rx="3" fill="#CBD5E1" stroke="#1E3A8A" strokeWidth="2.2" />
          <line x1="16" y1="22" x2="74" y2="22" stroke="#1E293B" strokeWidth="2.5" />
          <polyline points="64,22 74,22 74,10" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="28" x2="40" y2="41" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="41" width="12" height="10" rx="2" fill="#2563EB" />
        </svg>
      );

    case 'mech-screw':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="20" y="38" width="48" height="12" rx="2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
          <rect x="30" y="8" width="28" height="6" rx="2" fill="#475569" />
          <polygon points="38,14 50,14 48,46 40,46" fill="#94A3B8" stroke="#334155" strokeWidth="1.8" />
          <line x1="38" y1="20" x2="50" y2="23" stroke="#1E293B" strokeWidth="2" />
          <line x1="39" y1="27" x2="49" y2="30" stroke="#1E293B" strokeWidth="2" />
          <line x1="39" y1="34" x2="49" y2="37" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );

    case 'mech-spring':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="26" y="4" width="36" height="4.5" rx="2" fill="#334155" />
          <polyline points="44,8 34,13 54,18 34,23 54,28 34,33 44,37" fill="none" stroke="#9333EA" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="33" y="37" width="22" height="14" rx="3" fill="#1E3A8A" stroke="#134E4A" strokeWidth="1.8" />
        </svg>
      );

    case 'mech-pendulum':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="26" y="5" width="36" height="4.5" rx="2" fill="#334155" />
          <path d="M 30 42 A 26 26 0 0 0 58 42" fill="none" stroke="#CBD5E1" strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="44" y1="9" x2="60" y2="38" stroke="#475569" strokeWidth="2" />
          <circle cx="60" cy="40" r="8.5" fill="#0D9488" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );

    case 'mech-projectile':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="8" y1="48" x2="80" y2="48" stroke="#64748B" strokeWidth="2.2" />
          <path d="M 22 36 Q 48 6 76 47" fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="10" y="33" width="22" height="10" rx="3" transform="rotate(-35 21 38)" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.8" />
          <circle cx="48" cy="21" r="4.5" fill="#0F172A" />
        </svg>
      );

    case 'mech-collision-carts':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="8" y1="46" x2="80" y2="46" stroke="#334155" strokeWidth="2.8" />
          <rect x="12" y="26" width="22" height="14" rx="3" fill="#2563EB" />
          <path d="M 36 33 L 43 33" stroke="#2563EB" strokeWidth="2.2" />
          <rect x="54" y="26" width="22" height="14" rx="3" fill="#EA580C" />
          <path d="M 52 33 L 45 33" stroke="#EA580C" strokeWidth="2.2" />
          <circle cx="17" cy="43" r="3" fill="#0F172A" />
          <circle cx="29" cy="43" r="3" fill="#0F172A" />
          <circle cx="59" cy="43" r="3" fill="#0F172A" />
          <circle cx="71" cy="43" r="3" fill="#0F172A" />
        </svg>
      );

    case 'mech-friction-track':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="10" y="40" width="68" height="8" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" />
          <line x1="14" y1="40" x2="74" y2="40" stroke="#EA580C" strokeWidth="2.5" strokeDasharray="2 3" />
          <rect x="28" y="20" width="26" height="20" rx="3" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
          <line x1="54" y1="30" x2="74" y2="30" stroke="#0D9488" strokeWidth="2.8" />
          <polygon points="74,30 68,26 68,34" fill="#0D9488" />
        </svg>
      );

    case 'mech-dynamometer':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="44" cy="7" r="3.5" fill="none" stroke="#475569" strokeWidth="2" />
          <rect x="33" y="11" width="22" height="34" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          <rect x="39" y="16" width="10" height="24" rx="2" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.2" />
          <line x1="39" y1="24" x2="44" y2="24" stroke="#78350F" strokeWidth="1.4" />
          <line x1="39" y1="30" x2="49" y2="30" stroke="#DC2626" strokeWidth="2.4" />
          <line x1="39" y1="35" x2="44" y2="35" stroke="#78350F" strokeWidth="1.4" />
          <path d="M 44 45 L 44 50 A 3 3 0 0 0 49 50" fill="none" stroke="#334155" strokeWidth="2.2" />
        </svg>
      );

    case 'mech-balance':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="32" y="46" width="24" height="5" rx="2" fill="#334155" />
          <line x1="44" y1="16" x2="44" y2="46" stroke="#475569" strokeWidth="3" />
          <line x1="18" y1="18" x2="70" y2="18" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          <line x1="22" y1="18" x2="22" y2="32" stroke="#64748B" strokeWidth="1.6" />
          <line x1="66" y1="18" x2="66" y2="32" stroke="#64748B" strokeWidth="1.6" />
          <path d="M 13 32 Q 22 38 31 32 Z" fill="#0284C7" />
          <path d="M 57 32 Q 66 38 75 32 Z" fill="#0284C7" />
        </svg>
      );

    case 'mech-stopwatch':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="39" y="4" width="10" height="5" rx="1.5" fill="#334155" />
          <circle cx="44" cy="30" r="20" fill="#FFFFFF" stroke="#334155" strokeWidth="2.8" />
          <circle cx="44" cy="30" r="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
          <line x1="44" y1="30" x2="44" y2="18" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="44" y1="30" x2="53" y2="30" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="44" cy="30" r="2.5" fill="#0F172A" />
        </svg>
      );

    case 'mech-ruler':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="8" y="18" width="72" height="20" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          {[16, 24, 32, 40, 48, 56, 64, 72].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1="18"
              x2={x}
              y2={idx % 2 === 0 ? 28 : 24}
              stroke="#78350F"
              strokeWidth={idx % 2 === 0 ? 1.8 : 1.2}
            />
          ))}
        </svg>
      );

    case 'mech-protractor':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <path d="M 16 44 A 28 28 0 0 1 72 44 Z" fill="#ECFEFF" stroke="#1E3A8A" strokeWidth="2.2" />
          <path d="M 28 44 A 16 16 0 0 1 60 44 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
          <line x1="44" y1="44" x2="44" y2="16" stroke="#1E3A8A" strokeWidth="1.5" strokeDasharray="2 2" />
          <circle cx="44" cy="44" r="2.5" fill="#0F172A" />
        </svg>
      );

    // =======================================================================
    // 2. BASINÇ & AKIŞKANLAR (14 ÖZGÜN PHET İKONU)
    // =======================================================================
    case 'pres-torricelli':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Cıva çanağı */}
          <path d="M 20 38 L 20 49 Q 20 51 23 51 L 65 51 Q 68 51 68 49 L 68 38" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
          <ellipse cx="44" cy="39" rx="23" ry="3" fill="#CBD5E1" />
          {/* Ters cam tüp + üst vakum boşluğu */}
          <path d="M 39 45 L 39 9 A 5 5 0 0 1 49 9 L 49 45" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2" />
          {/* Cıva sütunu */}
          <rect x="40.5" y="18" width="7" height="27" fill="#64748B" />
          {/* Milimetrik skala çizgileri */}
          {[14, 19, 24, 29, 34].map((y) => (
            <line key={y} x1="49" y1={y} x2="54" y2={y} stroke="#DC2626" strokeWidth="1.4" />
          ))}
        </svg>
      );

    case 'pres-utube-open':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Sol gaz balonu */}
          <circle cx="20" cy="18" r="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path d="M 30 18 L 38 18 L 38 40 A 11 11 0 0 0 60 40 L 60 10" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 30 18 L 38 18 L 38 40 A 11 11 0 0 0 60 40 L 60 10" fill="none" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
          {/* Farklı seviyede cıva (sağ kol daha yüksek, ucu açık) */}
          <path d="M 38 30 L 38 40 A 11 11 0 0 0 60 40 L 60 18" fill="none" stroke="#64748B" strokeWidth="3.4" strokeLinecap="round" />
          {/* Açık uç atmosfer oku */}
          <line x1="60" y1="3" x2="60" y2="9" stroke="#0284C7" strokeWidth="1.8" />
        </svg>
      );

    case 'pres-utube-closed':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Sol gaz haznesi */}
          <circle cx="20" cy="20" r="9.5" fill="#E0E7FF" stroke="#4338CA" strokeWidth="2" />
          {/* Sağ ucu kapalı (kubbeli) U-borusu */}
          <path d="M 29.5 20 L 38 20 L 38 40 A 11 11 0 0 0 60 40 L 60 11" fill="none" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M 29.5 20 L 38 20 L 38 40 A 11 11 0 0 0 60 40 L 60 11" fill="none" stroke="#F1F5F9" strokeWidth="3.2" strokeLinecap="round" />
          {/* Kapalı uç kapağı */}
          <rect x="56" y="7" width="8" height="4" rx="2" fill="#0F172A" />
          {/* Cıva dolumu */}
          <path d="M 38 32 L 38 40 A 11 11 0 0 0 60 40 L 60 20" fill="none" stroke="#475569" strokeWidth="3.4" />
        </svg>
      );

    case 'pres-utube-immiscible':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Cam U-borusu dış çerçevesi */}
          <path d="M 26 9 L 26 38 A 18 14 0 0 0 62 38 L 62 9" fill="none" stroke="#334155" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M 26 9 L 26 38 A 18 14 0 0 0 62 38 L 62 9" fill="none" stroke="#F8FAFC" strokeWidth="5" strokeLinecap="round" />
          {/* Altta yoğun sarı/amber sıvı */}
          <path d="M 26 31 L 26 38 A 18 14 0 0 0 62 38 L 62 21" fill="none" stroke="#F59E0B" strokeWidth="5" />
          {/* Sol kolda üstte daha yüksek mavi sıvı katmanı */}
          <line x1="26" y1="13" x2="26" y2="31" stroke="#0EA5E9" strokeWidth="5" />
        </svg>
      );

    case 'pres-communicating':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Taban birleştirici boru */}
          <rect x="12" y="42" width="64" height="7" rx="3" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.8" />
          {/* 1. Düz dar kol */}
          <rect x="14" y="14" width="7" height="30" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="15" y="23" width="5" height="21" fill="#38BDF8" />
          {/* 2. Geniş kol */}
          <rect x="27" y="14" width="14" height="30" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="28" y="23" width="12" height="21" fill="#38BDF8" />
          {/* 3. Eğik kol */}
          <polygon points="47,44 53,44 59,14 53,14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <polygon points="47.5,44 53,44 57,23 51.5,23" fill="#38BDF8" />
          {/* 4. Boğumlu/küresel kol */}
          <circle cx="69" cy="31" r="7" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="66" y="14" width="6" height="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" />
          <rect x="67" y="23" width="4" height="21" fill="#38BDF8" />
          {/* Eşit seviye kesikli çizgi */}
          <line x1="10" y1="23" x2="78" y2="23" stroke="#0F172A" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
        </svg>
      );

    case 'pres-hydraulic':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* U-biçimli su cenderesi gövdesi */}
          <path d="M 16 18 L 16 47 L 72 47 L 72 18 L 48 18 L 48 37 L 30 37 L 30 18 Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" strokeLinejoin="round" />
          {/* Dar giriş pistonu + küçük ağırlık */}
          <rect x="17.5" y="21" width="11" height="4" fill="#1E293B" />
          <rect x="19" y="12" width="8" height="9" rx="1.5" fill="#EA580C" />
          {/* Geniş çıkış pistonu + yukarı kuvvet vektörü */}
          <rect x="49.5" y="23" width="21" height="5" fill="#1E293B" />
          <line x1="60" y1="21" x2="60" y2="7" stroke="#16A34A" strokeWidth="2.8" />
          <polygon points="60,5 55,11 65,11" fill="#16A34A" />
        </svg>
      );

    case 'pres-overflow':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Ana taşma kabı */}
          <rect x="14" y="20" width="34" height="29" fill="#38BDF8" fillOpacity="0.65" />
          <path d="M 14 11 L 14 49 L 48 49 L 48 20 L 58 26" fill="none" stroke="#0369A1" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Batırılan cisim */}
          <rect x="25" y="24" width="12" height="11" rx="2" fill="#EA580C" />
          {/* Dereceli silindir */}
          <rect x="58" y="27" width="16" height="22" rx="1.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
          <rect x="59.5" y="38" width="13" height="10" fill="#38BDF8" />
          <line x1="58" y1="33" x2="63" y2="33" stroke="#0369A1" strokeWidth="1.2" />
          <line x1="58" y1="38" x2="64" y2="38" stroke="#0369A1" strokeWidth="1.2" />
          <line x1="58" y1="43" x2="63" y2="43" stroke="#0369A1" strokeWidth="1.2" />
        </svg>
      );

    case 'pres-archimedes-tank':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Sıvı tankı */}
          <rect x="20" y="25" width="48" height="25" fill="#38BDF8" fillOpacity="0.55" />
          <path d="M 20 16 L 20 50 L 68 50 L 68 16" fill="none" stroke="#1E3A8A" strokeWidth="2.3" />
          {/* Üst dinamometre */}
          <rect x="39" y="3" width="10" height="14" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <line x1="44" y1="17" x2="44" y2="26" stroke="#334155" strokeWidth="1.6" />
          {/* Yarı batmış cisim + yukarı Fk oku */}
          <rect x="36" y="26" width="16" height="14" rx="2" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.6" />
          <line x1="58" y1="44" x2="58" y2="28" stroke="#0284C7" strokeWidth="2.5" />
          <polygon points="58,25 54,31 62,31" fill="#0284C7" />
        </svg>
      );

    case 'pres-density-set':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Ahşap */}
          <rect x="8" y="22" width="16" height="24" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
          {/* Alüminyum */}
          <rect x="28" y="26" width="14" height="20" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.6" />
          {/* Demir */}
          <rect x="46" y="29" width="13" height="17" rx="2" fill="#475569" stroke="#0F172A" strokeWidth="1.6" />
          {/* Altın */}
          <rect x="63" y="32" width="14" height="14" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="1.8" />
          <line x1="5" y1="47" x2="83" y2="47" stroke="#334155" strokeWidth="2" />
        </svg>
      );

    case 'pres-sponge':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="31" y="10" width="26" height="15" rx="2" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.8" />
          <path d="M 12 24 Q 44 35 76 24 L 76 47 L 12 47 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.2" />
          <circle cx="24" cy="36" r="2" fill="#CA8A04" fillOpacity="0.5" />
          <circle cx="44" cy="40" r="2.2" fill="#CA8A04" fillOpacity="0.5" />
          <circle cx="64" cy="36" r="2" fill="#CA8A04" fillOpacity="0.5" />
        </svg>
      );

    case 'pres-reversible-block':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <polygon points="18,45 44,45 37,15 25,15" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="54,15 74,15 68,45 60,45" fill="#FB923C" stroke="#7C2D12" strokeWidth="1.8" strokeDasharray="2 2" />
          <path d="M 43 28 Q 49 20 55 28" fill="none" stroke="#1E3A8A" strokeWidth="2" />
        </svg>
      );

    case 'pres-piston-cylinder':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="26" y="14" width="36" height="36" rx="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.2" />
          {/* T-kollu piston */}
          <line x1="34" y1="6" x2="54" y2="6" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="44" y1="6" x2="44" y2="23" stroke="#475569" strokeWidth="3" />
          <rect x="27.5" y="23" width="33" height="5" fill="#1E293B" />
          {/* Sıkışan gaz tanecikleri */}
          <circle cx="35" cy="36" r="2" fill="#0284C7" />
          <circle cx="45" cy="41" r="2" fill="#0284C7" />
          <circle cx="53" cy="35" r="2" fill="#0284C7" />
          <circle cx="39" cy="45" r="2" fill="#0284C7" />
        </svg>
      );

    case 'pres-vacuum-jar':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="18" y="45" width="52" height="5" rx="2" fill="#334155" />
          <path d="M 24 45 L 24 23 A 20 18 0 0 1 64 23 L 64 45" fill="#EEF2FF" fillOpacity="0.7" stroke="#4F46E5" strokeWidth="2.2" />
          <circle cx="44" cy="31" r="10" fill="#EF4444" stroke="#991B1B" strokeWidth="1.8" />
        </svg>
      );

    case 'pres-venturi':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Boğumlu Venturi akış borusu */}
          <path d="M 10 24 L 30 24 L 38 30 L 50 30 L 58 24 L 78 24 L 78 44 L 58 44 L 50 38 L 38 38 L 30 44 L 10 44 Z" fill="#BAE6FD" stroke="#1E3A8A" strokeWidth="2" />
          {/* Farklı yükseklikte iki manometre tüpü */}
          <rect x="18" y="8" width="6" height="16" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.4" />
          <rect x="41" y="18" width="6" height="12" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.4" />
        </svg>
      );

    // =======================================================================
    // 3. OPTİK (13 ÖZGÜN İKON)
    // =======================================================================
    case 'opt-single-laser':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="10" y="20" width="24" height="16" rx="3" fill="#1E293B" />
          <circle cx="33" cy="28" r="3" fill="#EF4444" />
          <line x1="34" y1="28" x2="78" y2="28" stroke="#EF4444" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'opt-parallel-beam':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="10" y="12" width="18" height="32" rx="3" fill="#1E293B" />
          {[17, 24, 32, 39].map((y) => (
            <line key={y} x1="28" y1={y} x2="78" y2={y} stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          ))}
        </svg>
      );

    case 'opt-point-source':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="24" cy="28" r="7" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <line x1="33" y1="24" x2="74" y2="10" stroke="#EAB308" strokeWidth="2" />
          <line x1="34" y1="28" x2="76" y2="28" stroke="#EAB308" strokeWidth="2" />
          <line x1="33" y1="32" x2="74" y2="46" stroke="#EAB308" strokeWidth="2" />
        </svg>
      );

    case 'opt-plane-mirror':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="18" y1="42" x2="70" y2="42" stroke="#0284C7" strokeWidth="4" />
          {[22, 30, 38, 46, 54, 62].map((x) => (
            <line key={x} x1={x} y1="42" x2={x - 4} y2="48" stroke="#64748B" strokeWidth="1.5" />
          ))}
          <polyline points="18,14 44,40 70,14" fill="none" stroke="#EF4444" strokeWidth="2.2" />
        </svg>
      );

    case 'opt-concave-mirror':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="12" y1="28" x2="74" y2="28" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 56 8 Q 70 28 56 48" fill="none" stroke="#0D9488" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="36" cy="28" r="3" fill="#EF4444" />
        </svg>
      );

    case 'opt-convex-mirror':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="12" y1="28" x2="74" y2="28" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 48 8 Q 34 28 48 48" fill="none" stroke="#0891B2" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="62" cy="28" r="3" fill="#0891B2" />
        </svg>
      );

    case 'opt-converging-lens':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="10" y1="28" x2="78" y2="28" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 44 6 Q 58 28 44 50 Q 30 28 44 6 Z" fill="#CCFBF1" stroke="#1E3A8A" strokeWidth="2.3" />
        </svg>
      );

    case 'opt-diverging-lens':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="10" y1="28" x2="78" y2="28" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 35 8 L 53 8 Q 44 28 53 48 L 35 48 Q 44 28 35 8 Z" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2.3" />
        </svg>
      );

    case 'opt-prism':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <polygon points="44,8 22,46 66,46" fill="#DBEAFE" stroke="#7C3AED" strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="8" y1="30" x2="33" y2="27" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="54" y1="26" x2="80" y2="19" stroke="#EF4444" strokeWidth="2" />
          <line x1="55" y1="29" x2="80" y2="29" stroke="#22C55E" strokeWidth="2" />
          <line x1="56" y1="32" x2="80" y2="39" stroke="#6366F1" strokeWidth="2" />
        </svg>
      );

    case 'opt-semicylinder':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <path d="M 34 8 A 20 20 0 0 1 34 48 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.3" />
          <polyline points="14,14 34,28 14,42" fill="none" stroke="#EF4444" strokeWidth="2.2" />
        </svg>
      );

    case 'opt-parallel-slab':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="28" y="12" width="32" height="32" rx="2" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.2" />
          <polyline points="10,16 28,23 60,33 78,40" fill="none" stroke="#EF4444" strokeWidth="2.2" />
        </svg>
      );

    case 'opt-color-filter':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="34" cy="26" r="12" fill="#EF4444" fillOpacity="0.65" />
          <circle cx="52" cy="26" r="12" fill="#22C55E" fillOpacity="0.65" />
          <circle cx="43" cy="36" r="12" fill="#3B82F6" fillOpacity="0.65" />
        </svg>
      );

    case 'opt-slit-screen':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="34" y="6" width="5" height="14" rx="1" fill="#334155" />
          <rect x="34" y="24" width="5" height="8" rx="1" fill="#334155" />
          <rect x="34" y="36" width="5" height="14" rx="1" fill="#334155" />
          <rect x="64" y="8" width="4" height="40" rx="1" fill="#1E3A8A" />
        </svg>
      );

    // =======================================================================
    // 4. ELEKTRİK & MANYETİZMA (17 ÖZGÜN PHET İKONU)
    // =======================================================================
    case 'elec-wire':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <path d="M 16 38 C 30 10, 58 46, 72 18" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
          <circle cx="16" cy="38" r="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="72" cy="18" r="5" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'elec-junction':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="14" y1="28" x2="74" y2="28" stroke="#475569" strokeWidth="3.2" />
          <line x1="44" y1="10" x2="44" y2="46" stroke="#475569" strokeWidth="3.2" />
          <circle cx="44" cy="28" r="7.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 'elec-battery':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="18" y="15" width="48" height="26" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.3" />
          <rect x="18" y="15" width="15" height="26" rx="3" fill="#D97706" />
          <rect x="66" y="22" width="4" height="12" rx="1" fill="#64748B" />
          <text x="25.5" y="32" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">+</text>
          <text x="49" y="32" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">9V</text>
        </svg>
      );

    case 'elec-battery-pack':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="16" y="9" width="52" height="16" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <rect x="16" y="9" width="14" height="16" rx="2" fill="#D97706" />
          <rect x="16" y="31" width="52" height="16" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <rect x="16" y="31" width="14" height="16" rx="2" fill="#D97706" />
          <path d="M 68 17 L 75 17 L 75 39 L 68 39" fill="none" stroke="#334155" strokeWidth="2" />
        </svg>
      );

    case 'elec-switch':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <rect x="16" y="36" width="56" height="8" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.6" />
          <circle cx="28" cy="34" r="4.5" fill="#1E3A8A" />
          <circle cx="60" cy="34" r="4.5" fill="#1E3A8A" />
          <line x1="28" y1="34" x2="56" y2="15" stroke="#1E3A8A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="58" cy="14" r="4" fill="#DC2626" />
        </svg>
      );

    case 'elec-rheostat':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="16" y1="14" x2="72" y2="14" stroke="#475569" strokeWidth="2.8" />
          <rect x="20" y="24" width="48" height="18" rx="4" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" />
          {[26, 32, 38, 44, 50, 56, 62].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="42" stroke="#7C3AED" strokeWidth="1.6" />
          ))}
          <rect x="41" y="9" width="8" height="15" rx="2" fill="#6D28D9" />
        </svg>
      );

    case 'elec-resistor':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="8" y1="28" x2="80" y2="28" stroke="#64748B" strokeWidth="3" />
          {/* Seramik direnç gövdesi */}
          <rect x="20" y="17" width="48" height="22" rx="7" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          {/* 4 renk bandı: Kahverengi - Siyah - Kırmızı - Altın */}
          <rect x="28" y="18" width="4.5" height="20" fill="#78350F" />
          <rect x="37" y="18" width="4.5" height="20" fill="#0F172A" />
          <rect x="46" y="18" width="4.5" height="20" fill="#DC2626" />
          <rect x="57" y="18" width="4.5" height="20" fill="#EAB308" />
        </svg>
      );

    case 'elec-bulb':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="44" cy="21" r="15" fill="#FEF08A" stroke="#D97706" strokeWidth="2.2" />
          <path d="M 39 30 L 41 19 L 44 23 L 47 19 L 49 30" fill="none" stroke="#EA580C" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="37" y="35" width="14" height="12" rx="2.5" fill="#64748B" stroke="#334155" strokeWidth="1.6" />
        </svg>
      );

    case 'elec-led':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Uzun (+) ve kısa (-) metal bacaklar */}
          <line x1="39" y1="33" x2="39" y2="52" stroke="#64748B" strokeWidth="2.5" />
          <line x1="49" y1="33" x2="49" y2="45" stroke="#64748B" strokeWidth="2.5" />
          <text x="32" y="50" fontSize="10" fontWeight="900" fill="#DC2626">+</text>
          <text x="54" y="45" fontSize="11" fontWeight="900" fill="#334155">−</text>
          {/* Şeffaf renkli epoksi kubbe */}
          <path d="M 31 33 L 31 19 A 13 13 0 0 1 57 19 L 57 33 Z" fill="#34D399" fillOpacity="0.72" stroke="#059669" strokeWidth="2.2" />
          <rect x="29" y="31" width="30" height="4" rx="1.5" fill="#059669" />
          {/* İç anot/katot plakaları */}
          <polygon points="38,31 38,22 42,25" fill="#064E3B" />
          <polygon points="50,31 50,20 44,25" fill="#064E3B" />
        </svg>
      );

    case 'elec-fuse':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="8" y1="28" x2="18" y2="28" stroke="#64748B" strokeWidth="2.8" />
          <line x1="70" y1="28" x2="80" y2="28" stroke="#64748B" strokeWidth="2.8" />
          {/* Cam silindir tüp */}
          <rect x="26" y="18" width="36" height="20" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          {/* İnce sigorta teli */}
          <path d="M 26 28 Q 44 25 62 28" fill="none" stroke="#DC2626" strokeWidth="2" />
          {/* Metal başlıklar */}
          <rect x="17" y="17" width="10" height="22" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <rect x="61" y="17" width="10" height="22" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
        </svg>
      );

    case 'elec-voltmeter':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Ölçü aleti gövdesi */}
          <rect x="24" y="5" width="40" height="32" rx="5" fill="#0F172A" stroke="#0284C7" strokeWidth="2.2" />
          <rect x="29" y="10" width="30" height="14" rx="2" fill="#ECFEFF" />
          <text x="44" y="21" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">12V</text>
          {/* Kırmızı (+) ve Siyah (-) problar */}
          <path d="M 35 37 Q 25 46 16 49" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="12,50 18,46 19,51" fill="#DC2626" />
          <path d="M 53 37 Q 63 46 72 49" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="76,50 70,46 69,51" fill="#1E293B" />
        </svg>
      );

    case 'elec-ammeter':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <line x1="10" y1="28" x2="24" y2="28" stroke="#DC2626" strokeWidth="3" />
          <line x1="64" y1="28" x2="78" y2="28" stroke="#1E293B" strokeWidth="3" />
          <rect x="24" y="8" width="40" height="40" rx="7" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
          <path d="M 31 28 A 13 13 0 0 1 57 28" fill="none" stroke="#94A3B8" strokeWidth="1.6" />
          <line x1="44" y1="30" x2="51" y2="18" stroke="#DC2626" strokeWidth="2" />
          <text x="44" y="43" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0D9488">A</text>
        </svg>
      );

    case 'elec-electromagnet':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Demir çekirdek */}
          <rect x="16" y="21" width="56" height="14" rx="3" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
          {/* Bakır sargılar */}
          {[25, 34, 43, 52, 61].map((x) => (
            <line key={x} x1={x} y1="17" x2={x + 2} y2="39" stroke="#D97706" strokeWidth="3.8" strokeLinecap="round" />
          ))}
          <path d="M 25 39 L 20 48 M 63 39 L 68 48" stroke="#B45309" strokeWidth="2.2" />
        </svg>
      );

    case 'elec-dc-motor':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Motor gövdesi + rotor penceresi */}
          <rect x="14" y="16" width="34" height="24" rx="5" fill="#CBD5E1" stroke="#334155" strokeWidth="2.2" />
          <rect x="21" y="21" width="16" height="14" rx="2" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
          <line x1="48" y1="28" x2="62" y2="28" stroke="#1E293B" strokeWidth="3.5" />
          {/* 3 kanatlı rotor pervanesi */}
          <ellipse cx="64" cy="16" rx="4.5" ry="10" fill="#0284C7" />
          <ellipse cx="72" cy="34" rx="9" ry="4.5" transform="rotate(30 72 34)" fill="#0284C7" />
          <ellipse cx="56" cy="34" rx="9" ry="4.5" transform="rotate(-30 56 34)" fill="#0284C7" />
          <circle cx="64" cy="28" r="4" fill="#0F172A" />
        </svg>
      );

    case 'elec-buzzer':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Çan kubbesi */}
          <circle cx="38" cy="28" r="16" fill="#FBBF24" stroke="#B45309" strokeWidth="2.3" />
          <circle cx="38" cy="28" r="4" fill="#78350F" />
          {/* Tokmak kolu ve ses dalgaları */}
          <line x1="58" y1="44" x2="57" y2="26" stroke="#334155" strokeWidth="2.5" />
          <circle cx="57" cy="24" r="4.5" fill="#EA580C" />
          <path d="M 65 16 A 12 12 0 0 1 65 32" fill="none" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
          <path d="M 71 12 A 18 18 0 0 1 71 36" fill="none" stroke="#FB923C" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'elec-compass':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          <circle cx="44" cy="28" r="21" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="44" cy="28" r="17.5" fill="none" stroke="#CBD5E1" strokeWidth="1" />
          <g transform="rotate(-35 44 28)">
            <polygon points="44,11 49,28 39,28" fill="#DC2626" />
            <polygon points="44,45 49,28 39,28" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
          </g>
          <circle cx="44" cy="28" r="2.5" fill="#0F172A" />
        </svg>
      );

    case 'elec-electroscope':
      return (
        <svg viewBox="0 0 88 56" className="w-full h-full">
          {/* Üst iletken topuz */}
          <circle cx="44" cy="9" r="6" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
          <line x1="44" y1="15" x2="44" y2="29" stroke="#78350F" strokeWidth="2.4" />
          {/* Cam fanus */}
          <circle cx="44" cy="35" r="16" fill="#F0F9FF" fillOpacity="0.7" stroke="#334155" strokeWidth="2" />
          {/* Açılmış altın yapraklar */}
          <line x1="44" y1="29" x2="35" y2="43" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="44" y1="29" x2="53" y2="43" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
  }

  return null;
};
