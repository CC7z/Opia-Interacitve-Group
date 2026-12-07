/**
 * GeoOpia — 3B Katı Cisimler, Köşegenler & Menteşeli Açınım Motoru
 *
 * Saf TypeScript ile yazılmış hafif 3B → 2B Ortografik/Perspektif izdüşüm,
 * Rodrigues rotasyon matrisi ve FaceHingeTree menteşeli açınım motorudur.
 * Intel i3-3400 + 4 GB RAM ortamında 60 FPS hedefler (saf 2B SVG/Canvas izdüşümü).
 */

import { triggerHaptic } from './haptics';

export type SolidType =
  | 'cube'
  | 'rectangular_prism'
  | 'triangular_prism'
  | 'hexagonal_prism'
  | 'square_pyramid'
  | 'tetrahedron'
  | 'cylinder'
  | 'cone'
  | 'sphere';

export type ProjectionMode = 'perspective' | 'orthographic';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface SolidDimensions {
  a: number; // Temel ayrıt / taban kenarı
  b: number; // Dikdörtgenler prizması derinlik / 2. kenar
  c: number; // Dikdörtgenler prizması yükseklik / 3. kenar
  r: number; // Yarıçap (silindir, koni, küre)
  h: number; // Yükseklik (prizma, piramit, silindir, koni)
}

export interface Camera3D {
  rotX: number; // Radyan (pitch)
  rotY: number; // Radyan (yaw)
  distance: number; // Perspektif kamera uzaklığı
  scale: number; // Piksel / birim ölçeği
  centerX: number; // Ekran merkezi X
  centerY: number; // Ekran merkezi Y
  projection: ProjectionMode;
}

export interface HingeSpec {
  origin: Vec3;
  axis: Vec3; // Birim vektör
  unfoldAngleRad: number;
}

export interface FaceHingeNode {
  id: string;
  label: string;
  role: 'base' | 'top' | 'lateral' | 'curved_strip' | 'sphere_gore';
  /** Kapalı 3B durumdaki köşeler (dışa bakan saat yönünün tersi sarım) */
  vertices: Vec3[];
  hinge?: HingeSpec;
  children: FaceHingeNode[];
  color: string;
}

export interface EvaluatedFace3D {
  id: string;
  label: string;
  role: FaceHingeNode['role'];
  vertices3D: Vec3[];
  normal: Vec3;
  color: string;
}

export interface ProjectedFace2D {
  id: string;
  label: string;
  role: FaceHingeNode['role'];
  vertices2D: Vec2[];
  avgZ: number;
  normalZ: number;
  isFrontFacing: boolean;
  shade: number; // 0..1 arası basit Lambert aydınlatma katsayısı
  color: string;
}

export interface RadicalMetric {
  exact: string;
  value: number;
}

export interface SolidMetrics {
  baseArea: number;
  baseAreaFormula: string;
  lateralArea: number;
  lateralAreaFormula: string;
  totalSurfaceArea: number;
  totalSurfaceAreaFormula: string;
  volume: number;
  volumeFormula: string;
  spaceDiagonal: RadicalMetric | null;
  faceDiagonal: RadicalMetric | null;
  height: number;
  slantHeight: number | null;
}

export interface OverlaySegment3D {
  id: string;
  kind: 'space_diagonal' | 'face_diagonal' | 'height' | 'slant_height';
  label: string;
  start: Vec3;
  end: Vec3;
  exactText?: string;
  length: number;
}

export interface CrossSectionOptions {
  enabled: boolean;
  orientation: 'horizontal' | 'vertical';
  /** 0..1 arası kesit konumu (0.5 = merkez) */
  position: number;
}

export interface CrossSectionResult {
  polygon3D: Vec3[];
  polygon2D: Vec2[];
  area: number;
  label: string;
}

export interface SolidOverlayToggles {
  showSpaceDiagonal: boolean;
  showFaceDiagonal: boolean;
  showHeight: boolean;
  showSlantHeight: boolean;
  crossSection: CrossSectionOptions;
}

export interface SolidRenderSnapshot {
  solidType: SolidType;
  dimensions: SolidDimensions;
  unfoldProgress: number;
  isDevelopable: boolean;
  faces3D: EvaluatedFace3D[];
  projectedFaces: ProjectedFace2D[];
  overlays: Array<OverlaySegment3D & { start2D: Vec2; end2D: Vec2 }>;
  crossSection: CrossSectionResult | null;
  metrics: SolidMetrics;
  curvedData: CurvedRenderData | null;
}

export type CurvedRenderData =
  | {
      kind: 'cylinder_3d';
      topRing: Vec2[];
      bottomRing: Vec2[];
      lateralBody: Vec2[];
      leftEdge: [Vec2, Vec2];
      rightEdge: [Vec2, Vec2];
      topVisible: boolean;
      bottomVisible: boolean;
    }
  | {
      kind: 'cylinder_net';
      rect: Vec2[];
      topCircle: Vec2[];
      bottomCircle: Vec2[];
      widthLabel: string;
      heightLabel: string;
      rectCenter: Vec2;
    }
  | {
      kind: 'cone_3d';
      baseRing: Vec2[];
      lateralBody: Vec2[];
      apex: Vec2;
      leftEdge: [Vec2, Vec2];
      rightEdge: [Vec2, Vec2];
      baseVisible: boolean;
    }
  | {
      kind: 'cone_net';
      sector: Vec2[];
      baseCircle: Vec2[];
      apex: Vec2;
      sectorAngleDeg: number;
      slantLength: number;
      sectorCenter: Vec2;
    }
  | {
      kind: 'sphere_3d';
      center: Vec2;
      radiusPx: number;
      equator: Vec2[];
      meridianA: Vec2[];
      meridianB: Vec2[];
    };

// ============================================================================
// Saf 3B Vektör ve Rodrigues Rotasyon Yardımcıları
// ============================================================================

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

export function add3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function scale3(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function length3(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function normalize3(v: Vec3): Vec3 {
  const len = length3(v);
  if (len < 1e-12) return { x: 0, y: 1, z: 0 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function distance3(a: Vec3, b: Vec3): number {
  return length3(sub3(a, b));
}

/**
 * Rodrigues Rotasyon Formülü:
 * Bir noktayı `origin` noktasından geçen birim `axis` ekseni etrafında `angleRad` kadar döndürür.
 */
export function rotateAroundAxis(
  point: Vec3,
  origin: Vec3,
  axis: Vec3,
  angleRad: number
): Vec3 {
  if (Math.abs(angleRad) < 1e-12) return { ...point };
  const k = normalize3(axis);
  const v = sub3(point, origin);
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const kDotV = dot3(k, v);
  const kCrossV = cross3(k, v);

  return {
    x: origin.x + v.x * cosA + kCrossV.x * sinA + k.x * kDotV * (1 - cosA),
    y: origin.y + v.y * cosA + kCrossV.y * sinA + k.y * kDotV * (1 - cosA),
    z: origin.z + v.z * cosA + kCrossV.z * sinA + k.z * kDotV * (1 - cosA),
  };
}

/**
 * Çokgen yüzün dışa bakan birim normal vektörünü hesaplar (Newell yöntemi).
 */
export function computeFaceNormal(vertices: Vec3[]): Vec3 {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  const n = vertices.length;
  for (let i = 0; i < n; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];
    nx += (curr.y - next.y) * (curr.z + next.z);
    ny += (curr.z - next.z) * (curr.x + next.x);
    nz += (curr.x - next.x) * (curr.y + next.y);
  }
  return normalize3({ x: nx, y: ny, z: nz });
}

/**
 * İki komşu yüzün ortak menteşe ekseni etrafında tam düzlemsel (aynı normal yönlü)
 * hale gelmesi için gereken Rodrigues rotasyon açısını hesaplar.
 */
function computeUnfoldAngleBetweenNormals(
  parentNormal: Vec3,
  childNormal: Vec3,
  hingeAxis: Vec3
): number {
  const k = normalize3(hingeAxis);
  const n1 = normalize3(parentNormal);
  const n2 = normalize3(childNormal);
  const cosTheta = Math.max(-1, Math.min(1, dot3(n2, n1)));
  const crossN = cross3(n2, n1);
  const sinTheta = dot3(crossN, k);
  return Math.atan2(sinTheta, cosTheta);
}

/**
 * Kök ifade biçimlendirici (örn. 6√3 veya √77).
 */
function formatRadical(radicand: number, multiplier = 1): string {
  const rounded = Math.round(radicand * 1000) / 1000;
  const isInt = Math.abs(rounded - Math.round(rounded)) < 1e-6;
  if (isInt) {
    let n = Math.round(rounded);
    let outside = multiplier;
    for (let d = 2; d * d <= n; d++) {
      while (n % (d * d) === 0) {
        outside *= d;
        n /= d * d;
      }
    }
    const outStr = Number.isInteger(outside)
      ? `${outside}`
      : outside.toFixed(2).replace(/\.?0+$/, '');
    if (n === 1) return outStr;
    if (Math.abs(outside - 1) < 1e-9) return `√${n}`;
    return `${outStr}√${n}`;
  }
  const val = multiplier * Math.sqrt(radicand);
  return val.toFixed(2);
}

// ============================================================================
// Ana Motor Sınıfı
// ============================================================================

const DEFAULT_DIMENSIONS: SolidDimensions = {
  a: 4,
  b: 3,
  c: 5,
  r: 2.5,
  h: 5,
};

const DEFAULT_CAMERA: Camera3D = {
  rotX: -0.45,
  rotY: 0.62,
  distance: 18,
  scale: 42,
  centerX: 320,
  centerY: 240,
  projection: 'perspective',
};

const DEFAULT_TOGGLES: SolidOverlayToggles = {
  showSpaceDiagonal: false,
  showFaceDiagonal: false,
  showHeight: false,
  showSlantHeight: false,
  crossSection: {
    enabled: false,
    orientation: 'horizontal',
    position: 0.5,
  },
};

export class Solid3DAndNetEngine {
  private solidType: SolidType;
  private dimensions: SolidDimensions;
  private unfoldProgress: number;
  private camera: Camera3D;
  private toggles: SolidOverlayToggles;
  private hingeTree: FaceHingeNode;

  constructor(
    solidType: SolidType = 'cube',
    dimensions: Partial<SolidDimensions> = {},
    camera: Partial<Camera3D> = {}
  ) {
    this.solidType = solidType;
    this.dimensions = { ...DEFAULT_DIMENSIONS, ...dimensions };
    this.unfoldProgress = 0;
    this.camera = { ...DEFAULT_CAMERA, ...camera };
    this.toggles = {
      ...DEFAULT_TOGGLES,
      crossSection: { ...DEFAULT_TOGGLES.crossSection },
    };
    this.hingeTree = this.buildHingeTree();
  }

  public getSolidType(): SolidType {
    return this.solidType;
  }

  public isDevelopable(): boolean {
    return this.solidType !== 'sphere';
  }

  public setSolidType(type: SolidType): void {
    this.solidType = type;
    if (type === 'sphere') {
      this.unfoldProgress = 0;
    }
    this.hingeTree = this.buildHingeTree();
    triggerHaptic('snap');
  }

  public getDimensions(): SolidDimensions {
    return { ...this.dimensions };
  }

  public setDimensions(partial: Partial<SolidDimensions>): void {
    const sanitize = (v: number | undefined, fallback: number): number => {
      if (v === undefined || !Number.isFinite(v)) return fallback;
      return Math.max(0.2, Math.min(100, v));
    };
    this.dimensions = {
      a: sanitize(partial.a, this.dimensions.a),
      b: sanitize(partial.b, this.dimensions.b),
      c: sanitize(partial.c, this.dimensions.c),
      r: sanitize(partial.r, this.dimensions.r),
      h: sanitize(partial.h, this.dimensions.h),
    };
    this.hingeTree = this.buildHingeTree();
  }

  public getUnfoldProgress(): number {
    return this.unfoldProgress;
  }

  public setUnfoldProgress(progress: number): void {
    if (!this.isDevelopable()) {
      this.unfoldProgress = 0;
      return;
    }
    const clamped = Math.max(0, Math.min(1, progress));
    const hitBoundary =
      (clamped === 0 && this.unfoldProgress !== 0) ||
      (clamped === 1 && this.unfoldProgress !== 1);
    this.unfoldProgress = clamped;
    if (hitBoundary) {
      triggerHaptic('fold');
    }
  }

  public getCamera(): Camera3D {
    return { ...this.camera };
  }

  public setCamera(partial: Partial<Camera3D>): void {
    this.camera = { ...this.camera, ...partial };
  }

  public rotateCamera(deltaYaw: number, deltaPitch: number): void {
    this.camera.rotY += deltaYaw;
    this.camera.rotX = Math.max(
      -Math.PI / 2 + 0.05,
      Math.min(Math.PI / 2 - 0.05, this.camera.rotX + deltaPitch)
    );
  }

  public getToggles(): SolidOverlayToggles {
    return {
      ...this.toggles,
      crossSection: { ...this.toggles.crossSection },
    };
  }

  public setToggles(partial: Partial<SolidOverlayToggles>): void {
    this.toggles = {
      ...this.toggles,
      ...partial,
      crossSection: {
        ...this.toggles.crossSection,
        ...(partial.crossSection ?? {}),
      },
    };
  }

  public getHingeTree(): FaceHingeNode {
    return this.hingeTree;
  }

  // ==========================================================================
  // 3B → 2B Kamera Dönüşümü ve İzdüşüm
  // ==========================================================================

  public worldToCamera(p: Vec3): Vec3 {
    // Cismin görsel merkezini Y ekseninde ortala (kapalıyken h/2, açıkken 0)
    const centerOffsetY = this.getVisualCenterY() * (1 - this.unfoldProgress);
    const x0 = p.x;
    const y0 = p.y - centerOffsetY;
    const z0 = p.z;

    // Yaw (Y ekseni etrafında)
    const cosY = Math.cos(this.camera.rotY);
    const sinY = Math.sin(this.camera.rotY);
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = -x0 * sinY + z0 * cosY;

    // Pitch (X ekseni etrafında)
    const cosX = Math.cos(this.camera.rotX);
    const sinX = Math.sin(this.camera.rotX);
    const y2 = y0 * cosX - z1 * sinX;
    const z2 = y0 * sinX + z1 * cosX;

    return { x: x1, y: y2, z: z2 };
  }

  public projectPoint(p: Vec3): { screen: Vec2; camZ: number } {
    const cam = this.worldToCamera(p);
    if (this.camera.projection === 'orthographic') {
      return {
        screen: {
          x: this.camera.centerX + cam.x * this.camera.scale,
          y: this.camera.centerY - cam.y * this.camera.scale,
        },
        camZ: cam.z,
      };
    }

    const denom = Math.max(1.0, this.camera.distance - cam.z);
    const factor = (this.camera.distance / denom) * this.camera.scale;
    return {
      screen: {
        x: this.camera.centerX + cam.x * factor,
        y: this.camera.centerY - cam.y * factor,
      },
      camZ: cam.z,
    };
  }

  private getVisualCenterY(): number {
    const { a, c, r, h } = this.dimensions;
    switch (this.solidType) {
      case 'cube':
        return a / 2;
      case 'rectangular_prism':
        return c / 2;
      case 'tetrahedron':
        return (a * Math.sqrt(2 / 3)) / 2;
      case 'sphere':
        return r;
      default:
        return h / 2;
    }
  }

  // ==========================================================================
  // Menteşeli Yüz Ağacı (FaceHingeTree) İnşası
  // ==========================================================================

  private buildHingeTree(): FaceHingeNode {
    switch (this.solidType) {
      case 'cube':
        return this.buildBoxTree(
          this.dimensions.a,
          this.dimensions.a,
          this.dimensions.a
        );
      case 'rectangular_prism':
        return this.buildBoxTree(
          this.dimensions.a,
          this.dimensions.b,
          this.dimensions.c
        );
      case 'triangular_prism':
        return this.buildRegularPrismTree(3, this.dimensions.a, this.dimensions.h);
      case 'hexagonal_prism':
        return this.buildRegularPrismTree(6, this.dimensions.a, this.dimensions.h);
      case 'square_pyramid':
        return this.buildSquarePyramidTree(this.dimensions.a, this.dimensions.h);
      case 'tetrahedron':
        return this.buildTetrahedronTree(this.dimensions.a);
      case 'cylinder':
        return this.buildCylinderTree(this.dimensions.r, this.dimensions.h, 24);
      case 'cone':
        return this.buildConeTree(this.dimensions.r, this.dimensions.h, 24);
      case 'sphere':
        return this.buildSphereTree(this.dimensions.r, 12, 8);
    }
  }

  /**
   * Küp ve Dikdörtgenler Prizması (genişlik w=a, derinlik d=b, yükseklik h=c)
   * Taban Y = 0 düzleminde, dışa bakan normali (0, -1, 0).
   */
  private buildBoxTree(w: number, d: number, h: number): FaceHingeNode {
    const hw = w / 2;
    const hd = d / 2;

    // Taban köşeleri (yukarıdan +Y'den bakınca CCW: ön-sol, ön-sağ, arka-sağ, arka-sol)
    const b0 = vec3(-hw, 0, hd);
    const b1 = vec3(hw, 0, hd);
    const b2 = vec3(hw, 0, -hd);
    const b3 = vec3(-hw, 0, -hd);

    const t0 = vec3(-hw, h, hd);
    const t1 = vec3(hw, h, hd);
    const t2 = vec3(hw, h, -hd);
    const t3 = vec3(-hw, h, -hd);

    // Taban normali (0, -1, 0) olacak şekilde sarım: b3, b2, b1, b0
    const baseVerts = [b3, b2, b1, b0];
    const baseNormal = computeFaceNormal(baseVerts); // (0, -1, 0)

    const sideDefs: Array<{
      id: string;
      label: string;
      verts: Vec3[];
      h0: Vec3;
      h1: Vec3;
      color: string;
    }> = [
      { id: 'front', label: 'Ön Yüz', verts: [b0, b1, t1, t0], h0: b0, h1: b1, color: '#38bdf8' },
      { id: 'right', label: 'Sağ Yüz', verts: [b1, b2, t2, t1], h0: b1, h1: b2, color: '#60a5fa' },
      { id: 'back', label: 'Arka Yüz', verts: [b2, b3, t3, t2], h0: b2, h1: b3, color: '#38bdf8' },
      { id: 'left', label: 'Sol Yüz', verts: [b3, b0, t0, t3], h0: b3, h1: b0, color: '#60a5fa' },
    ];

    const topVerts = [t0, t1, t2, t3];
    const topNormal = computeFaceNormal(topVerts); // (0, +1, 0)

    const children: FaceHingeNode[] = sideDefs.map((s, idx) => {
      const axis = normalize3(sub3(s.h1, s.h0));
      const normal = computeFaceNormal(s.verts);
      const angle = computeUnfoldAngleBetweenNormals(baseNormal, normal, axis);

      const sideNode: FaceHingeNode = {
        id: s.id,
        label: s.label,
        role: 'lateral',
        vertices: s.verts,
        hinge: { origin: s.h0, axis, unfoldAngleRad: angle },
        children: [],
        color: s.color,
      };

      // Üst tabanı ön yüze menteşele
      if (idx === 0) {
        const topAxis = normalize3(sub3(t1, t0));
        const topAngle = computeUnfoldAngleBetweenNormals(normal, topNormal, topAxis);
        sideNode.children.push({
          id: 'top',
          label: 'Üst Taban',
          role: 'top',
          vertices: topVerts,
          hinge: { origin: t0, axis: topAxis, unfoldAngleRad: topAngle },
          children: [],
          color: '#818cf8',
        });
      }

      return sideNode;
    });

    return {
      id: 'base',
      label: 'Alt Taban',
      role: 'base',
      vertices: baseVerts,
      children,
      color: '#2563eb',
    };
  }

  /**
   * Düzgün n-gen Dik Prizma (Üçgen ve Altıgen Prizma)
   */
  private buildRegularPrismTree(sides: number, edgeLen: number, h: number): FaceHingeNode {
    const circumRadius = edgeLen / (2 * Math.sin(Math.PI / sides));
    const baseCCW: Vec3[] = [];
    const topCCW: Vec3[] = [];

    for (let i = 0; i < sides; i++) {
      const phi = (2 * Math.PI * i) / sides - Math.PI / 2;
      const x = circumRadius * Math.cos(phi);
      const z = -circumRadius * Math.sin(phi);
      baseCCW.push(vec3(x, 0, z));
      topCCW.push(vec3(x, h, z));
    }

    const baseVerts = [...baseCCW].reverse();
    const baseNormal = computeFaceNormal(baseVerts); // (0, -1, 0)
    const topVerts = [...topCCW];
    const topNormal = computeFaceNormal(topVerts); // (0, +1, 0)

    const children: FaceHingeNode[] = [];
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      const b0 = baseCCW[i];
      const b1 = baseCCW[next];
      const t0 = topCCW[i];
      const t1 = topCCW[next];
      const sideVerts = [b0, b1, t1, t0];
      const axis = normalize3(sub3(b1, b0));
      const sideNormal = computeFaceNormal(sideVerts);
      const angle = computeUnfoldAngleBetweenNormals(baseNormal, sideNormal, axis);

      const node: FaceHingeNode = {
        id: `lateral_${i}`,
        label: `Yan Yüz ${i + 1}`,
        role: 'lateral',
        vertices: sideVerts,
        hinge: { origin: b0, axis, unfoldAngleRad: angle },
        children: [],
        color: i % 2 === 0 ? '#34d399' : '#10b981',
      };

      if (i === 0) {
        const topAxis = normalize3(sub3(t1, t0));
        const topAngle = computeUnfoldAngleBetweenNormals(sideNormal, topNormal, topAxis);
        node.children.push({
          id: 'top',
          label: 'Üst Taban',
          role: 'top',
          vertices: topVerts,
          hinge: { origin: t0, axis: topAxis, unfoldAngleRad: topAngle },
          children: [],
          color: '#059669',
        });
      }

      children.push(node);
    }

    return {
      id: 'base',
      label: 'Alt Taban',
      role: 'base',
      vertices: baseVerts,
      children,
      color: '#047857',
    };
  }

  /**
   * Kare Dik Piramit (taban kenarı a, yükseklik h)
   */
  private buildSquarePyramidTree(a: number, h: number): FaceHingeNode {
    const ha = a / 2;
    const baseCCW = [
      vec3(-ha, 0, ha),
      vec3(ha, 0, ha),
      vec3(ha, 0, -ha),
      vec3(-ha, 0, -ha),
    ];
    const apex = vec3(0, h, 0);
    const baseVerts = [...baseCCW].reverse();
    const baseNormal = computeFaceNormal(baseVerts);

    const children: FaceHingeNode[] = baseCCW.map((b0, i) => {
      const b1 = baseCCW[(i + 1) % 4];
      const verts = [b0, b1, apex];
      const axis = normalize3(sub3(b1, b0));
      const normal = computeFaceNormal(verts);
      const angle = computeUnfoldAngleBetweenNormals(baseNormal, normal, axis);

      return {
        id: `face_${i}`,
        label: `Yan Üçgen ${i + 1}`,
        role: 'lateral',
        vertices: verts,
        hinge: { origin: b0, axis, unfoldAngleRad: angle },
        children: [],
        color: i % 2 === 0 ? '#fbbf24' : '#f59e0b',
      };
    });

    return {
      id: 'base',
      label: 'Kare Taban',
      role: 'base',
      vertices: baseVerts,
      children,
      color: '#d97706',
    };
  }

  /**
   * Düzgün Dörtyüzlü (Üçgen Piramit — ayrıt a)
   */
  private buildTetrahedronTree(a: number): FaceHingeNode {
    const R = a / Math.sqrt(3);
    const h = a * Math.sqrt(2 / 3);
    const baseCCW: Vec3[] = [];
    for (let i = 0; i < 3; i++) {
      const phi = (2 * Math.PI * i) / 3 - Math.PI / 2;
      baseCCW.push(vec3(R * Math.cos(phi), 0, -R * Math.sin(phi)));
    }
    const apex = vec3(0, h, 0);
    const baseVerts = [...baseCCW].reverse();
    const baseNormal = computeFaceNormal(baseVerts);

    const children: FaceHingeNode[] = baseCCW.map((b0, i) => {
      const b1 = baseCCW[(i + 1) % 3];
      const verts = [b0, b1, apex];
      const axis = normalize3(sub3(b1, b0));
      const normal = computeFaceNormal(verts);
      const angle = computeUnfoldAngleBetweenNormals(baseNormal, normal, axis);

      return {
        id: `face_${i}`,
        label: `Yüz ${i + 1}`,
        role: 'lateral',
        vertices: verts,
        hinge: { origin: b0, axis, unfoldAngleRad: angle },
        children: [],
        color: i % 2 === 0 ? '#f472b6' : '#ec4899',
      };
    });

    return {
      id: 'base',
      label: 'Üçgen Taban',
      role: 'base',
      vertices: baseVerts,
      children,
      color: '#db2777',
    };
  }

  /**
   * Dik Dairesel Silindir — N şeritli menteşe zinciri ile düz dikdörtgen açınım
   */
  private buildCylinderTree(r: number, h: number, segments: number): FaceHingeNode {
    const baseCCW: Vec3[] = [];
    const topCCW: Vec3[] = [];

    for (let i = 0; i < segments; i++) {
      const phi = (2 * Math.PI * i) / segments;
      const x = r * Math.cos(phi);
      const z = -r * Math.sin(phi);
      baseCCW.push(vec3(x, 0, z));
      topCCW.push(vec3(x, h, z));
    }

    const baseVerts = [...baseCCW].reverse();
    const baseNormal = computeFaceNormal(baseVerts);
    const topVerts = [...topCCW];
    const topNormal = computeFaceNormal(topVerts);

    const stripVerts = (i: number): Vec3[] => {
      const next = (i + 1) % segments;
      return [baseCCW[i], baseCCW[next], topCCW[next], topCCW[i]];
    };

    // Şerit 0 tabana menteşeli
    const s0Verts = stripVerts(0);
    const s0Axis = normalize3(sub3(baseCCW[1], baseCCW[0]));
    const s0Normal = computeFaceNormal(s0Verts);
    const s0Angle = computeUnfoldAngleBetweenNormals(baseNormal, s0Normal, s0Axis);

    const rootStrip: FaceHingeNode = {
      id: 'strip_0',
      label: 'Yanal Yüzey',
      role: 'curved_strip',
      vertices: s0Verts,
      hinge: { origin: baseCCW[0], axis: s0Axis, unfoldAngleRad: s0Angle },
      children: [],
      color: '#38bdf8',
    };

    // Üst daire şerit 0'ın üst kenarına menteşeli
    const topAxis = normalize3(sub3(topCCW[1], topCCW[0]));
    const topAngle = computeUnfoldAngleBetweenNormals(s0Normal, topNormal, topAxis);
    rootStrip.children.push({
      id: 'top',
      label: 'Üst Daire',
      role: 'top',
      vertices: topVerts,
      hinge: { origin: topCCW[0], axis: topAxis, unfoldAngleRad: topAngle },
      children: [],
      color: '#0284c7',
    });

    // Sağ zincir: 1 .. floor(segments/2)
    const half = Math.floor(segments / 2);
    let prevNode = rootStrip;
    let prevNormal = s0Normal;
    for (let i = 1; i <= half; i++) {
      const verts = stripVerts(i);
      const normal = computeFaceNormal(verts);
      const hingeOrigin = baseCCW[i];
      const hingeAxis = normalize3(sub3(topCCW[i], baseCCW[i]));
      const angle = computeUnfoldAngleBetweenNormals(prevNormal, normal, hingeAxis);
      const node: FaceHingeNode = {
        id: `strip_${i}`,
        label: `Şerit ${i}`,
        role: 'curved_strip',
        vertices: verts,
        hinge: { origin: hingeOrigin, axis: hingeAxis, unfoldAngleRad: angle },
        children: [],
        color: '#38bdf8',
      };
      prevNode.children.push(node);
      prevNode = node;
      prevNormal = normal;
    }

    // Sol zincir: segments-1 .. half+1
    prevNode = rootStrip;
    prevNormal = s0Normal;
    for (let i = segments - 1; i > half; i--) {
      const verts = stripVerts(i);
      const normal = computeFaceNormal(verts);
      const nextIdx = (i + 1) % segments;
      const hingeOrigin = baseCCW[nextIdx];
      const hingeAxis = normalize3(sub3(topCCW[nextIdx], baseCCW[nextIdx]));
      const angle = computeUnfoldAngleBetweenNormals(prevNormal, normal, hingeAxis);
      const node: FaceHingeNode = {
        id: `strip_${i}`,
        label: `Şerit ${i}`,
        role: 'curved_strip',
        vertices: verts,
        hinge: { origin: hingeOrigin, axis: hingeAxis, unfoldAngleRad: angle },
        children: [],
        color: '#38bdf8',
      };
      prevNode.children.push(node);
      prevNode = node;
      prevNormal = normal;
    }

    return {
      id: 'base',
      label: 'Alt Daire',
      role: 'base',
      vertices: baseVerts,
      children: [rootStrip],
      color: '#0369a1',
    };
  }

  /**
   * Dik Dairesel Koni — N üçgen dilimli menteşe zinciri ile düz daire dilimi açınım
   */
  private buildConeTree(r: number, h: number, segments: number): FaceHingeNode {
    const baseCCW: Vec3[] = [];
    for (let i = 0; i < segments; i++) {
      const phi = (2 * Math.PI * i) / segments;
      baseCCW.push(vec3(r * Math.cos(phi), 0, -r * Math.sin(phi)));
    }
    const apex = vec3(0, h, 0);
    const baseVerts = [...baseCCW].reverse();
    const baseNormal = computeFaceNormal(baseVerts);

    const sectorVerts = (i: number): Vec3[] => {
      const next = (i + 1) % segments;
      return [baseCCW[i], baseCCW[next], apex];
    };

    const s0Verts = sectorVerts(0);
    const s0Axis = normalize3(sub3(baseCCW[1], baseCCW[0]));
    const s0Normal = computeFaceNormal(s0Verts);
    const s0Angle = computeUnfoldAngleBetweenNormals(baseNormal, s0Normal, s0Axis);

    const rootSector: FaceHingeNode = {
      id: 'sector_0',
      label: 'Yanal Dilim',
      role: 'curved_strip',
      vertices: s0Verts,
      hinge: { origin: baseCCW[0], axis: s0Axis, unfoldAngleRad: s0Angle },
      children: [],
      color: '#a78bfa',
    };

    const half = Math.floor(segments / 2);

    // Sağ zincir
    let prevNode = rootSector;
    let prevNormal = s0Normal;
    for (let i = 1; i <= half; i++) {
      const verts = sectorVerts(i);
      const normal = computeFaceNormal(verts);
      const hingeOrigin = baseCCW[i];
      const hingeAxis = normalize3(sub3(apex, baseCCW[i]));
      const angle = computeUnfoldAngleBetweenNormals(prevNormal, normal, hingeAxis);
      const node: FaceHingeNode = {
        id: `sector_${i}`,
        label: `Dilim ${i}`,
        role: 'curved_strip',
        vertices: verts,
        hinge: { origin: hingeOrigin, axis: hingeAxis, unfoldAngleRad: angle },
        children: [],
        color: '#a78bfa',
      };
      prevNode.children.push(node);
      prevNode = node;
      prevNormal = normal;
    }

    // Sol zincir
    prevNode = rootSector;
    prevNormal = s0Normal;
    for (let i = segments - 1; i > half; i--) {
      const verts = sectorVerts(i);
      const normal = computeFaceNormal(verts);
      const nextIdx = (i + 1) % segments;
      const hingeOrigin = baseCCW[nextIdx];
      const hingeAxis = normalize3(sub3(apex, baseCCW[nextIdx]));
      const angle = computeUnfoldAngleBetweenNormals(prevNormal, normal, hingeAxis);
      const node: FaceHingeNode = {
        id: `sector_${i}`,
        label: `Dilim ${i}`,
        role: 'curved_strip',
        vertices: verts,
        hinge: { origin: hingeOrigin, axis: hingeAxis, unfoldAngleRad: angle },
        children: [],
        color: '#a78bfa',
      };
      prevNode.children.push(node);
      prevNode = node;
      prevNormal = normal;
    }

    return {
      id: 'base',
      label: 'Daire Taban',
      role: 'base',
      vertices: baseVerts,
      children: [rootSector],
      color: '#7c3aed',
    };
  }

  /**
   * Küre — Güney kutbuna (0, 0, 0) oturtulmuş hafif UV dilim (gore) ağı.
   * Açınım sırasında dilimler güney kutbundan dışa doğru Y=0 düzlemine serilir.
   */
  private buildSphereTree(r: number, lonSegments: number, latSegments: number): FaceHingeNode {
    const southCapVerts: Vec3[] = [];
    const latStep = Math.PI / latSegments;
    const lonStep = (2 * Math.PI) / lonSegments;

    // Merkez referans noktası (Y=0'a teğet küre merkezi (0, r, 0))
    const spherePt = (latIdx: number, lonIdx: number): Vec3 => {
      const theta = -Math.PI / 2 + latIdx * latStep; // -pi/2 (güney) .. +pi/2 (kuzey)
      const phi = lonIdx * lonStep;
      const cosT = Math.cos(theta);
      return vec3(
        r * cosT * Math.cos(phi),
        r + r * Math.sin(theta),
        -r * cosT * Math.sin(phi)
      );
    };

    // Küçük güney taban çokgeni (Y=0)
    const capR = r * 0.05;
    for (let j = 0; j < lonSegments; j++) {
      const phi = j * lonStep;
      southCapVerts.push(vec3(capR * Math.cos(phi), 0, -capR * Math.sin(phi)));
    }
    const baseVerts = [...southCapVerts].reverse();
    const baseNormal = computeFaceNormal(baseVerts);

    const children: FaceHingeNode[] = [];
    for (let j = 0; j < lonSegments; j++) {
      const jNext = (j + 1) % lonSegments;
      let parentNode: FaceHingeNode | null = null;
      let parentNormal = baseNormal;

      for (let i = 0; i < latSegments; i++) {
        let verts: Vec3[];
        let h0: Vec3;
        let h1: Vec3;

        if (i === 0) {
          const pSouth = vec3(0, 0, 0);
          const p10 = spherePt(1, j);
          const p11 = spherePt(1, jNext);
          verts = [pSouth, p10, p11];
          // Güney kutbundaki teğet menteşe ekseni
          const phiMid = (j + 0.5) * lonStep;
          h0 = pSouth;
          h1 = add3(pSouth, vec3(-Math.sin(phiMid), 0, -Math.cos(phiMid)));
        } else if (i === latSegments - 1) {
          const p00 = spherePt(i, j);
          const p01 = spherePt(i, jNext);
          const pNorth = vec3(0, 2 * r, 0);
          verts = [p00, p01, pNorth];
          h0 = p00;
          h1 = p01;
        } else {
          const p00 = spherePt(i, j);
          const p01 = spherePt(i, jNext);
          const p11 = spherePt(i + 1, jNext);
          const p10 = spherePt(i + 1, j);
          verts = [p00, p01, p11, p10];
          h0 = p00;
          h1 = p01;
        }

        const normal = computeFaceNormal(verts);
        const axis = normalize3(sub3(h1, h0));
        const angle = computeUnfoldAngleBetweenNormals(parentNormal, normal, axis);

        const patchNode: FaceHingeNode = {
          id: `gore_${j}_${i}`,
          label: `Dilim ${j + 1}-${i + 1}`,
          role: 'sphere_gore',
          vertices: verts,
          hinge: { origin: h0, axis, unfoldAngleRad: angle },
          children: [],
          color: (i + j) % 2 === 0 ? '#fb7185' : '#f43f5e',
        };

        if (parentNode === null) {
          children.push(patchNode);
        } else {
          parentNode.children.push(patchNode);
        }
        parentNode = patchNode;
        parentNormal = normal;
      }
    }

    return {
      id: 'base',
      label: 'Güney Kutbu',
      role: 'base',
      vertices: baseVerts,
      children,
      color: '#e11d48',
    };
  }

  // ==========================================================================
  // Menteşe Ağacının Değerlendirilmesi (t ∈ [0, 1])
  // ==========================================================================

  /**
   * Mevcut `unfoldProgress` değeri için tüm yüzlerin 3B koordinatlarını döndürür.
   * Çocuk düğümler önce kendi menteşelerinde, ardından ata menteşelerinde döndürülür.
   */
  public evaluateFaces3D(): EvaluatedFace3D[] {
    const results: EvaluatedFace3D[] = [];
    const t = this.unfoldProgress;

    const traverse = (node: FaceHingeNode, ancestorHinges: HingeSpec[]): void => {
      const chain = node.hinge ? [node.hinge, ...ancestorHinges] : ancestorHinges;

      const transformedVerts = node.vertices.map((v) => {
        let p = v;
        for (const h of chain) {
          p = rotateAroundAxis(p, h.origin, h.axis, t * h.unfoldAngleRad);
        }
        return p;
      });

      results.push({
        id: node.id,
        label: node.label,
        role: node.role,
        vertices3D: transformedVerts,
        normal: computeFaceNormal(transformedVerts),
        color: node.color,
      });

      for (const child of node.children) {
        traverse(child, chain);
      }
    };

    traverse(this.hingeTree, []);
    return results;
  }

  // ==========================================================================
  // Canlı Formül ve Metrik Hesapları
  // ==========================================================================

  public computeMetrics(): SolidMetrics {
    const { a, b, c, r, h } = this.dimensions;

    switch (this.solidType) {
      case 'cube': {
        const baseArea = a * a;
        const lateralArea = 4 * a * a;
        const totalSurfaceArea = 6 * a * a;
        const volume = a * a * a;
        return {
          baseArea,
          baseAreaFormula: `a² = ${a}²`,
          lateralArea,
          lateralAreaFormula: `4a² = 4·${a}²`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `6a² = 6·${a}²`,
          volume,
          volumeFormula: `a³ = ${a}³`,
          spaceDiagonal: { exact: formatRadical(3, a), value: a * Math.sqrt(3) },
          faceDiagonal: { exact: formatRadical(2, a), value: a * Math.sqrt(2) },
          height: a,
          slantHeight: null,
        };
      }

      case 'rectangular_prism': {
        const baseArea = a * b;
        const lateralArea = 2 * (a + b) * c;
        const totalSurfaceArea = 2 * (a * b + a * c + b * c);
        const volume = a * b * c;
        const spaceRad = a * a + b * b + c * c;
        const faceRad = a * a + b * b;
        return {
          baseArea,
          baseAreaFormula: `a·b = ${a}·${b}`,
          lateralArea,
          lateralAreaFormula: `2(a+b)·c`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `2(ab + ac + bc)`,
          volume,
          volumeFormula: `a·b·c = ${a}·${b}·${c}`,
          spaceDiagonal: { exact: formatRadical(spaceRad), value: Math.sqrt(spaceRad) },
          faceDiagonal: { exact: formatRadical(faceRad), value: Math.sqrt(faceRad) },
          height: c,
          slantHeight: null,
        };
      }

      case 'triangular_prism': {
        const baseArea = (Math.sqrt(3) / 4) * a * a;
        const lateralArea = 3 * a * h;
        const totalSurfaceArea = 2 * baseArea + lateralArea;
        const volume = baseArea * h;
        const faceRad = a * a + h * h;
        return {
          baseArea,
          baseAreaFormula: `(a²√3)/4`,
          lateralArea,
          lateralAreaFormula: `3a·h`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `2·Taban + Yanal`,
          volume,
          volumeFormula: `Taban·h`,
          spaceDiagonal: null,
          faceDiagonal: { exact: formatRadical(faceRad), value: Math.sqrt(faceRad) },
          height: h,
          slantHeight: null,
        };
      }

      case 'hexagonal_prism': {
        const baseArea = ((3 * Math.sqrt(3)) / 2) * a * a;
        const lateralArea = 6 * a * h;
        const totalSurfaceArea = 2 * baseArea + lateralArea;
        const volume = baseArea * h;
        const spaceRad = 4 * a * a + h * h; // En uzun cisim köşegeni (taban çapı 2a)
        const faceRad = a * a + h * h;
        return {
          baseArea,
          baseAreaFormula: `(3a²√3)/2`,
          lateralArea,
          lateralAreaFormula: `6a·h`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `2·Taban + 6ah`,
          volume,
          volumeFormula: `Taban·h`,
          spaceDiagonal: { exact: formatRadical(spaceRad), value: Math.sqrt(spaceRad) },
          faceDiagonal: { exact: formatRadical(faceRad), value: Math.sqrt(faceRad) },
          height: h,
          slantHeight: null,
        };
      }

      case 'square_pyramid': {
        const baseArea = a * a;
        const slantHeight = Math.hypot(a / 2, h);
        const lateralArea = 2 * a * slantHeight;
        const totalSurfaceArea = baseArea + lateralArea;
        const volume = (baseArea * h) / 3;
        return {
          baseArea,
          baseAreaFormula: `a²`,
          lateralArea,
          lateralAreaFormula: `2a·l`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `a² + 2a·l`,
          volume,
          volumeFormula: `(a²·h)/3`,
          spaceDiagonal: null,
          faceDiagonal: { exact: formatRadical(2, a), value: a * Math.sqrt(2) },
          height: h,
          slantHeight,
        };
      }

      case 'tetrahedron': {
        const tetH = a * Math.sqrt(2 / 3);
        const slantH = (a * Math.sqrt(3)) / 2;
        const baseArea = (Math.sqrt(3) / 4) * a * a;
        const lateralArea = 3 * baseArea;
        const totalSurfaceArea = Math.sqrt(3) * a * a;
        const volume = (a * a * a) / (6 * Math.sqrt(2));
        return {
          baseArea,
          baseAreaFormula: `(a²√3)/4`,
          lateralArea,
          lateralAreaFormula: `3·(a²√3)/4`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `a²√3`,
          volume,
          volumeFormula: `(a³√2)/12`,
          spaceDiagonal: null,
          faceDiagonal: null,
          height: tetH,
          slantHeight: slantH,
        };
      }

      case 'cylinder': {
        const baseArea = Math.PI * r * r;
        const lateralArea = 2 * Math.PI * r * h;
        const totalSurfaceArea = 2 * baseArea + lateralArea;
        const volume = baseArea * h;
        const spaceRad = 4 * r * r + h * h;
        return {
          baseArea,
          baseAreaFormula: `πr²`,
          lateralArea,
          lateralAreaFormula: `2πrh`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `2πr² + 2πrh`,
          volume,
          volumeFormula: `πr²h`,
          spaceDiagonal: { exact: formatRadical(spaceRad), value: Math.sqrt(spaceRad) },
          faceDiagonal: null,
          height: h,
          slantHeight: null,
        };
      }

      case 'cone': {
        const baseArea = Math.PI * r * r;
        const slantHeight = Math.hypot(r, h);
        const lateralArea = Math.PI * r * slantHeight;
        const totalSurfaceArea = baseArea + lateralArea;
        const volume = (baseArea * h) / 3;
        return {
          baseArea,
          baseAreaFormula: `πr²`,
          lateralArea,
          lateralAreaFormula: `πr·l`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `πr² + πr·l`,
          volume,
          volumeFormula: `(πr²h)/3`,
          spaceDiagonal: null,
          faceDiagonal: null,
          height: h,
          slantHeight,
        };
      }

      case 'sphere': {
        const totalSurfaceArea = 4 * Math.PI * r * r;
        const volume = (4 / 3) * Math.PI * r * r * r;
        return {
          baseArea: Math.PI * r * r,
          baseAreaFormula: `πr² (Büyük Daire)`,
          lateralArea: totalSurfaceArea,
          lateralAreaFormula: `4πr²`,
          totalSurfaceArea,
          totalSurfaceAreaFormula: `4πr²`,
          volume,
          volumeFormula: `(4/3)πr³`,
          spaceDiagonal: { exact: `${2 * r}`, value: 2 * r },
          faceDiagonal: null,
          height: 2 * r,
          slantHeight: null,
        };
      }
    }
  }

  // ==========================================================================
  // İç & Yüzey Elemanları (Köşegenler, Yükseklik, Ana Doğru, Kesit Düzlemi)
  // ==========================================================================

  public computeOverlaySegments(): OverlaySegment3D[] {
    const segments: OverlaySegment3D[] = [];
    const { a, b, c, r, h } = this.dimensions;
    const metrics = this.computeMetrics();

    // Açınım sırasında iç elemanları sadece kapalı veya yarı-kapalıyken (t < 0.15) göster
    if (this.unfoldProgress > 0.15) return segments;

    if (this.toggles.showSpaceDiagonal && metrics.spaceDiagonal) {
      if (this.solidType === 'cube') {
        const ha = a / 2;
        segments.push({
          id: 'space_diag',
          kind: 'space_diagonal',
          label: 'Cisim Köşegeni',
          start: vec3(-ha, 0, ha),
          end: vec3(ha, a, -ha),
          exactText: metrics.spaceDiagonal.exact,
          length: metrics.spaceDiagonal.value,
        });
      } else if (this.solidType === 'rectangular_prism') {
        segments.push({
          id: 'space_diag',
          kind: 'space_diagonal',
          label: 'Cisim Köşegeni',
          start: vec3(-a / 2, 0, b / 2),
          end: vec3(a / 2, c, -b / 2),
          exactText: metrics.spaceDiagonal.exact,
          length: metrics.spaceDiagonal.value,
        });
      } else if (this.solidType === 'hexagonal_prism') {
        segments.push({
          id: 'space_diag',
          kind: 'space_diagonal',
          label: 'Cisim Köşegeni',
          start: vec3(-a, 0, 0),
          end: vec3(a, h, 0),
          exactText: metrics.spaceDiagonal.exact,
          length: metrics.spaceDiagonal.value,
        });
      } else if (this.solidType === 'cylinder') {
        segments.push({
          id: 'space_diag',
          kind: 'space_diagonal',
          label: 'Eksenel Köşegen',
          start: vec3(-r, 0, 0),
          end: vec3(r, h, 0),
          exactText: metrics.spaceDiagonal.exact,
          length: metrics.spaceDiagonal.value,
        });
      } else if (this.solidType === 'sphere') {
        segments.push({
          id: 'space_diag',
          kind: 'space_diagonal',
          label: 'Çap (2r)',
          start: vec3(-r, r, 0),
          end: vec3(r, r, 0),
          exactText: metrics.spaceDiagonal.exact,
          length: 2 * r,
        });
      }
    }

    if (this.toggles.showFaceDiagonal && metrics.faceDiagonal) {
      if (this.solidType === 'cube') {
        const ha = a / 2;
        segments.push({
          id: 'face_diag',
          kind: 'face_diagonal',
          label: 'Yüzey Köşegeni',
          start: vec3(-ha, 0, ha),
          end: vec3(ha, a, ha),
          exactText: metrics.faceDiagonal.exact,
          length: metrics.faceDiagonal.value,
        });
      } else if (this.solidType === 'rectangular_prism') {
        segments.push({
          id: 'face_diag',
          kind: 'face_diagonal',
          label: 'Taban Köşegeni',
          start: vec3(-a / 2, 0, b / 2),
          end: vec3(a / 2, 0, -b / 2),
          exactText: metrics.faceDiagonal.exact,
          length: metrics.faceDiagonal.value,
        });
      } else if (this.solidType === 'square_pyramid') {
        segments.push({
          id: 'face_diag',
          kind: 'face_diagonal',
          label: 'Taban Köşegeni',
          start: vec3(-a / 2, 0, a / 2),
          end: vec3(a / 2, 0, -a / 2),
          exactText: metrics.faceDiagonal.exact,
          length: metrics.faceDiagonal.value,
        });
      }
    }

    if (this.toggles.showHeight) {
      const topY = metrics.height;
      segments.push({
        id: 'height',
        kind: 'height',
        label: 'Yükseklik (h)',
        start: vec3(0, 0, 0),
        end: vec3(0, topY, 0),
        length: topY,
      });
    }

    if (this.toggles.showSlantHeight && metrics.slantHeight !== null) {
      if (this.solidType === 'cone') {
        segments.push({
          id: 'slant_height',
          kind: 'slant_height',
          label: 'Ana Doğru (l)',
          start: vec3(r, 0, 0),
          end: vec3(0, h, 0),
          length: metrics.slantHeight,
        });
      } else if (this.solidType === 'square_pyramid') {
        segments.push({
          id: 'slant_height',
          kind: 'slant_height',
          label: 'Yan Yüz Yüksekliği (l)',
          start: vec3(a / 2, 0, 0),
          end: vec3(0, h, 0),
          length: metrics.slantHeight,
        });
      } else if (this.solidType === 'tetrahedron') {
        const tetH = a * Math.sqrt(2 / 3);
        const apothem = a / (2 * Math.sqrt(3));
        segments.push({
          id: 'slant_height',
          kind: 'slant_height',
          label: 'Yan Yüz Yüksekliği (l)',
          start: vec3(0, 0, -apothem),
          end: vec3(0, tetH, 0),
          length: metrics.slantHeight,
        });
      }
    }

    return segments;
  }

  /**
   * Yatay veya dikey kesit düzleminin 3B çokgenini ve arakesit alanını hesaplar.
   */
  public computeCrossSection(): CrossSectionResult | null {
    const cs = this.toggles.crossSection;
    if (!cs.enabled || this.unfoldProgress > 0.05) return null;

    const pos = Math.max(0.02, Math.min(0.98, cs.position));
    const { a, b, c, r, h } = this.dimensions;
    let polygon3D: Vec3[] = [];
    let area = 0;

    if (cs.orientation === 'horizontal') {
      switch (this.solidType) {
        case 'cube': {
          const y = pos * a;
          const ha = a / 2;
          polygon3D = [
            vec3(-ha, y, ha),
            vec3(ha, y, ha),
            vec3(ha, y, -ha),
            vec3(-ha, y, -ha),
          ];
          area = a * a;
          break;
        }
        case 'rectangular_prism': {
          const y = pos * c;
          polygon3D = [
            vec3(-a / 2, y, b / 2),
            vec3(a / 2, y, b / 2),
            vec3(a / 2, y, -b / 2),
            vec3(-a / 2, y, -b / 2),
          ];
          area = a * b;
          break;
        }
        case 'triangular_prism':
        case 'hexagonal_prism': {
          const sides = this.solidType === 'triangular_prism' ? 3 : 6;
          const R = a / (2 * Math.sin(Math.PI / sides));
          const y = pos * h;
          for (let i = 0; i < sides; i++) {
            const phi = (2 * Math.PI * i) / sides - Math.PI / 2;
            polygon3D.push(vec3(R * Math.cos(phi), y, -R * Math.sin(phi)));
          }
          area =
            sides === 3
              ? (Math.sqrt(3) / 4) * a * a
              : ((3 * Math.sqrt(3)) / 2) * a * a;
          break;
        }
        case 'square_pyramid': {
          const y = pos * h;
          const scale = 1 - pos;
          const hs = (a * scale) / 2;
          polygon3D = [
            vec3(-hs, y, hs),
            vec3(hs, y, hs),
            vec3(hs, y, -hs),
            vec3(-hs, y, -hs),
          ];
          area = a * a * scale * scale;
          break;
        }
        case 'tetrahedron': {
          const tetH = a * Math.sqrt(2 / 3);
          const y = pos * tetH;
          const scale = 1 - pos;
          const R = (a / Math.sqrt(3)) * scale;
          for (let i = 0; i < 3; i++) {
            const phi = (2 * Math.PI * i) / 3 - Math.PI / 2;
            polygon3D.push(vec3(R * Math.cos(phi), y, -R * Math.sin(phi)));
          }
          area = (Math.sqrt(3) / 4) * a * a * scale * scale;
          break;
        }
        case 'cylinder': {
          const y = pos * h;
          for (let i = 0; i < 24; i++) {
            const phi = (2 * Math.PI * i) / 24;
            polygon3D.push(vec3(r * Math.cos(phi), y, -r * Math.sin(phi)));
          }
          area = Math.PI * r * r;
          break;
        }
        case 'cone': {
          const y = pos * h;
          const rc = r * (1 - pos);
          for (let i = 0; i < 24; i++) {
            const phi = (2 * Math.PI * i) / 24;
            polygon3D.push(vec3(rc * Math.cos(phi), y, -rc * Math.sin(phi)));
          }
          area = Math.PI * rc * rc;
          break;
        }
        case 'sphere': {
          const y = pos * 2 * r;
          const dy = y - r;
          const rc = Math.sqrt(Math.max(0, r * r - dy * dy));
          for (let i = 0; i < 24; i++) {
            const phi = (2 * Math.PI * i) / 24;
            polygon3D.push(vec3(rc * Math.cos(phi), y, -rc * Math.sin(phi)));
          }
          area = Math.PI * rc * rc;
          break;
        }
      }
    } else {
      // Dikey kesit (Z = sabit düzlem, merkezde z = 0)
      const zOffset = (pos - 0.5) * 2; // -1..1
      switch (this.solidType) {
        case 'cube': {
          const z = zOffset * (a / 2);
          polygon3D = [
            vec3(-a / 2, 0, z),
            vec3(a / 2, 0, z),
            vec3(a / 2, a, z),
            vec3(-a / 2, a, z),
          ];
          area = a * a;
          break;
        }
        case 'rectangular_prism': {
          const z = zOffset * (b / 2);
          polygon3D = [
            vec3(-a / 2, 0, z),
            vec3(a / 2, 0, z),
            vec3(a / 2, c, z),
            vec3(-a / 2, c, z),
          ];
          area = a * c;
          break;
        }
        case 'cylinder': {
          const z = zOffset * r;
          const halfChord = Math.sqrt(Math.max(0, r * r - z * z));
          polygon3D = [
            vec3(-halfChord, 0, z),
            vec3(halfChord, 0, z),
            vec3(halfChord, h, z),
            vec3(-halfChord, h, z),
          ];
          area = 2 * halfChord * h;
          break;
        }
        case 'cone': {
          // Merkezden geçen dikey kesit üçgenidir
          const z = zOffset * r;
          const halfChord = Math.sqrt(Math.max(0, r * r - z * z));
          const apexY = h * (1 - Math.abs(z) / r);
          polygon3D = [
            vec3(-halfChord, 0, z),
            vec3(halfChord, 0, z),
            vec3(0, apexY, z),
          ];
          area = halfChord * apexY;
          break;
        }
        case 'sphere': {
          const z = zOffset * r;
          const rc = Math.sqrt(Math.max(0, r * r - z * z));
          for (let i = 0; i < 24; i++) {
            const phi = (2 * Math.PI * i) / 24;
            polygon3D.push(vec3(rc * Math.cos(phi), r + rc * Math.sin(phi), z));
          }
          area = Math.PI * rc * rc;
          break;
        }
        default: {
          // Diğer prizma ve piramitler için merkez dikey kesit
          const topH = this.computeMetrics().height;
          const halfW = a / 2;
          polygon3D = [
            vec3(-halfW, 0, 0),
            vec3(halfW, 0, 0),
            vec3(0, topH, 0),
          ];
          area = halfW * topH;
          break;
        }
      }
    }

    const polygon2D = polygon3D.map((p) => this.projectPoint(p).screen);
    return {
      polygon3D,
      polygon2D,
      area,
      label: cs.orientation === 'horizontal' ? 'Yatay Kesit' : 'Dikey Kesit',
    };
  }

  // ==========================================================================
  // 60 FPS Render Anlık Görüntüsü (Painter's Algorithm + Backface Info)
  // ==========================================================================

  public renderSnapshot(): SolidRenderSnapshot {
    const faces3D = this.evaluateFaces3D();
    const lightDir = normalize3(vec3(0.4, 0.8, 0.5));

    const projectedFaces: ProjectedFace2D[] = faces3D.map((face) => {
      let sumZ = 0;
      const vertices2D: Vec2[] = [];
      for (const v of face.vertices3D) {
        const proj = this.projectPoint(v);
        vertices2D.push(proj.screen);
        sumZ += proj.camZ;
      }
      const avgZ = sumZ / face.vertices3D.length;

      // Kamera uzayındaki normalin Z bileşeni (ekrana bakan ön yüz kontrolü)
      const camOrigin = this.worldToCamera(vec3(0, 0, 0));
      const camNormalEnd = this.worldToCamera(face.normal);
      const camNormal = normalize3(sub3(camNormalEnd, camOrigin));
      const shade = Math.max(0.25, Math.min(1, 0.45 + 0.55 * Math.abs(dot3(face.normal, lightDir))));

      return {
        id: face.id,
        label: face.label,
        role: face.role,
        vertices2D,
        avgZ,
        normalZ: camNormal.z,
        isFrontFacing: camNormal.z > 0,
        shade,
        color: face.color,
      };
    });

    // Painter's algorithm: uzak yüzler önce, yakın yüzler sonra çizilir
    projectedFaces.sort((a, b) => a.avgZ - b.avgZ);

    const overlays = this.computeOverlaySegments().map((seg) => ({
      ...seg,
      start2D: this.projectPoint(seg.start).screen,
      end2D: this.projectPoint(seg.end).screen,
    }));

    return {
      solidType: this.solidType,
      dimensions: this.getDimensions(),
      unfoldProgress: this.unfoldProgress,
      isDevelopable: this.isDevelopable(),
      faces3D,
      projectedFaces,
      overlays,
      crossSection: this.computeCrossSection(),
      metrics: this.computeMetrics(),
      curvedData: this.computeCurvedRenderData(),
    };
  }

  /**
   * Silindir, Koni ve Küre için dikey çokgen çizgisi olmayan pürüzsüz 3B yüzey ve
   * tek parça gerçek matematiksel düzlemsel açınım geometrisini üretir.
   */
  public computeCurvedRenderData(): CurvedRenderData | null {
    const { r, h } = this.dimensions;
    const t = this.unfoldProgress;
    const N = 48;

    if (this.solidType === 'sphere') {
      const center3D = vec3(0, r, 0);
      const centerProj = this.projectPoint(center3D);
      // Ekran yarıçapı (perspektif/ortografik uyumlu)
      const camCenter = this.worldToCamera(center3D);
      const radiusPx =
        this.camera.projection === 'orthographic'
          ? r * this.camera.scale
          : (this.camera.distance / Math.max(1, this.camera.distance - camCenter.z)) *
            r *
            this.camera.scale;

      const equator: Vec2[] = [];
      const meridianA: Vec2[] = [];
      const meridianB: Vec2[] = [];
      for (let i = 0; i < N; i++) {
        const phi = (2 * Math.PI * i) / N;
        equator.push(
          this.projectPoint(vec3(r * Math.cos(phi), r, -r * Math.sin(phi))).screen
        );
        meridianA.push(
          this.projectPoint(vec3(r * Math.cos(phi), r + r * Math.sin(phi), 0)).screen
        );
        meridianB.push(
          this.projectPoint(vec3(0, r + r * Math.sin(phi), r * Math.cos(phi))).screen
        );
      }
      return {
        kind: 'sphere_3d',
        center: centerProj.screen,
        radiusPx,
        equator,
        meridianA,
        meridianB,
      };
    }

    if (this.solidType === 'cylinder') {
      // Tam açınım: 1 tek parça dikdörtgen (2πr × h) + 2 teğet daire (r)
      if (t >= 0.92) {
        const W = 2 * Math.PI * r;
        const hw = W / 2;
        const hh = h / 2;
        const rect3D = [
          vec3(-hw, 0, -hh),
          vec3(hw, 0, -hh),
          vec3(hw, 0, hh),
          vec3(-hw, 0, hh),
        ];
        const topCircle: Vec2[] = [];
        const bottomCircle: Vec2[] = [];
        for (let i = 0; i < N; i++) {
          const phi = (2 * Math.PI * i) / N;
          topCircle.push(
            this.projectPoint(vec3(r * Math.cos(phi), 0, -hh - r + r * Math.sin(phi))).screen
          );
          bottomCircle.push(
            this.projectPoint(vec3(r * Math.cos(phi), 0, hh + r + r * Math.sin(phi))).screen
          );
        }
        return {
          kind: 'cylinder_net',
          rect: rect3D.map((p) => this.projectPoint(p).screen),
          topCircle,
          bottomCircle,
          widthLabel: `2πr ≈ ${W.toFixed(2)}`,
          heightLabel: `h = ${h.toFixed(1)}`,
          rectCenter: this.projectPoint(vec3(0, 0, 0)).screen,
        };
      }

      // Kapalı 3B görünüm: pürüzsüz siluet + 2 dış teğet ana doğru + üst/alt elips
      if (t < 0.02) {
        const topRing: Vec2[] = [];
        const bottomRing: Vec2[] = [];
        const bottomCamZ: number[] = [];
        for (let i = 0; i < N; i++) {
          const phi = (2 * Math.PI * i) / N;
          const x = r * Math.cos(phi);
          const z = -r * Math.sin(phi);
          topRing.push(this.projectPoint(vec3(x, h, z)).screen);
          const bProj = this.projectPoint(vec3(x, 0, z));
          bottomRing.push(bProj.screen);
          bottomCamZ.push(bProj.camZ);
        }

        const topC = this.projectPoint(vec3(0, h, 0)).screen;
        const botC = this.projectPoint(vec3(0, 0, 0)).screen;
        const axisDx = topC.x - botC.x;
        const axisDy = topC.y - botC.y;
        const axisLen = Math.hypot(axisDx, axisDy) || 1;
        // Eksenin sol-sağ dik vektörü
        const px = -axisDy / axisLen;
        const py = axisDx / axisLen;

        let iMin = 0;
        let iMax = 0;
        let minProj = Infinity;
        let maxProj = -Infinity;
        for (let i = 0; i < N; i++) {
          const d = (bottomRing[i].x - botC.x) * px + (bottomRing[i].y - botC.y) * py;
          if (d < minProj) {
            minProj = d;
            iMin = i;
          }
          if (d > maxProj) {
            maxProj = d;
            iMax = i;
          }
        }

        // Ön yay (daha büyük camZ) üzerinden siluet poligonunu oluştur
        const buildArc = (ring: Vec2[], start: number, end: number, stepDir: 1 | -1): Vec2[] => {
          const pts: Vec2[] = [];
          let idx = start;
          for (let count = 0; count <= N; count++) {
            pts.push(ring[idx]);
            if (idx === end) break;
            idx = (idx + stepDir + N) % N;
          }
          return pts;
        };

        const midIdxFwd = (iMin + Math.floor(((iMax - iMin + N) % N) / 2)) % N;
        const midIdxBwd = (iMin - Math.floor(((iMin - iMax + N) % N) / 2) + N) % N;
        const frontDir: 1 | -1 = bottomCamZ[midIdxFwd] >= bottomCamZ[midIdxBwd] ? 1 : -1;

        const botArc = buildArc(bottomRing, iMin, iMax, frontDir);
        const topArc = buildArc(topRing, iMax, iMin, (frontDir === 1 ? -1 : 1));
        const lateralBody = [...botArc, ...topArc];

        const camOrigin = this.worldToCamera(vec3(0, 0, 0));
        const camUp = sub3(this.worldToCamera(vec3(0, 1, 0)), camOrigin);

        return {
          kind: 'cylinder_3d',
          topRing,
          bottomRing,
          lateralBody,
          leftEdge: [bottomRing[iMin], topRing[iMin]],
          rightEdge: [bottomRing[iMax], topRing[iMax]],
          topVisible: camUp.z > 0,
          bottomVisible: camUp.z < 0,
        };
      }
    }

    if (this.solidType === 'cone') {
      const l = Math.hypot(r, h);

      // Tam açınım: 1 tek parça daire dilimi (yarıçap l, merkez açı 360*r/l) + 1 teğet taban dairesi (r)
      if (t >= 0.92) {
        const alphaRad = (2 * Math.PI * r) / l;
        const alphaDeg = (360 * r) / l;
        const apexZ = -(l + r) * 0.45;
        const apex3D = vec3(0, 0, apexZ);
        const sector3D: Vec3[] = [apex3D];
        const steps = 60;
        for (let i = 0; i <= steps; i++) {
          const ang = -alphaRad / 2 + (alphaRad * i) / steps;
          sector3D.push(vec3(l * Math.sin(ang), 0, apexZ + l * Math.cos(ang)));
        }

        const baseCircle: Vec2[] = [];
        const circleCenterZ = apexZ + l + r;
        for (let i = 0; i < N; i++) {
          const phi = (2 * Math.PI * i) / N;
          baseCircle.push(
            this.projectPoint(vec3(r * Math.cos(phi), 0, circleCenterZ + r * Math.sin(phi))).screen
          );
        }

        return {
          kind: 'cone_net',
          sector: sector3D.map((p) => this.projectPoint(p).screen),
          baseCircle,
          apex: this.projectPoint(apex3D).screen,
          sectorAngleDeg: alphaDeg,
          slantLength: l,
          sectorCenter: this.projectPoint(vec3(0, 0, apexZ + l * 0.55)).screen,
        };
      }

      // Kapalı 3B görünüm: pürüzsüz konik siluet + 2 dış teğet ana doğru + taban elipsi
      if (t < 0.02) {
        const baseRing: Vec2[] = [];
        const baseCamZ: number[] = [];
        for (let i = 0; i < N; i++) {
          const phi = (2 * Math.PI * i) / N;
          const proj = this.projectPoint(vec3(r * Math.cos(phi), 0, -r * Math.sin(phi)));
          baseRing.push(proj.screen);
          baseCamZ.push(proj.camZ);
        }
        const apex = this.projectPoint(vec3(0, h, 0)).screen;
        const baseC = this.projectPoint(vec3(0, 0, 0)).screen;
        const refAng = Math.atan2(baseC.y - apex.y, baseC.x - apex.x);

        let iMin = 0;
        let iMax = 0;
        let minDiff = Infinity;
        let maxDiff = -Infinity;
        for (let i = 0; i < N; i++) {
          let diff = Math.atan2(baseRing[i].y - apex.y, baseRing[i].x - apex.x) - refAng;
          while (diff < -Math.PI) diff += 2 * Math.PI;
          while (diff > Math.PI) diff -= 2 * Math.PI;
          if (diff < minDiff) {
            minDiff = diff;
            iMin = i;
          }
          if (diff > maxDiff) {
            maxDiff = diff;
            iMax = i;
          }
        }

        const midIdxFwd = (iMin + Math.floor(((iMax - iMin + N) % N) / 2)) % N;
        const midIdxBwd = (iMin - Math.floor(((iMin - iMax + N) % N) / 2) + N) % N;
        const frontDir: 1 | -1 = baseCamZ[midIdxFwd] >= baseCamZ[midIdxBwd] ? 1 : -1;

        const arc: Vec2[] = [];
        let idx = iMin;
        for (let count = 0; count <= N; count++) {
          arc.push(baseRing[idx]);
          if (idx === iMax) break;
          idx = (idx + frontDir + N) % N;
        }

        const camOrigin = this.worldToCamera(vec3(0, 0, 0));
        const camDown = sub3(this.worldToCamera(vec3(0, -1, 0)), camOrigin);

        return {
          kind: 'cone_3d',
          baseRing,
          lateralBody: [apex, ...arc],
          apex,
          leftEdge: [apex, baseRing[iMin]],
          rightEdge: [apex, baseRing[iMax]],
          baseVisible: camDown.z > 0,
        };
      }
    }

    return null;
  }
}
