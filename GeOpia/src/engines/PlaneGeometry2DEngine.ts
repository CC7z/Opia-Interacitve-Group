/**
 * GeoOpia — 2B Parametrik Şekil İnşası, Serbest Çizim & Yardımcı Elemanlar Motoru
 *
 * Tamamen UI'dan bağımsız saf TypeScript geometri çekirdeğidir.
 * Üçgen (SSS, SAS, ASA, Dik), Dörtgen, Düzgün n-gen (3..12), Çember/Daire Dilimi,
 * serbest çizim elemanları ve yardımcı elemanları (Köşegenler, Kenarortaylar & G,
 * Açıortaylar & I, Yükseklikler & H, Orta Dikmeler & O, Orta Taban) hesaplar.
 */

import { triggerHaptic } from './haptics';

export interface Point2D {
  x: number;
  y: number;
}

export interface Segment2D {
  start: Point2D;
  end: Point2D;
  length: number;
  label?: string;
}

export interface Circle2D {
  center: Point2D;
  radius: number;
}

export type ShapeKind =
  | 'triangle'
  | 'square'
  | 'rectangle'
  | 'parallelogram'
  | 'rhombus'
  | 'trapezoid'
  | 'regular_polygon'
  | 'circle';

export interface AuxiliaryToggles {
  diagonals: boolean;
  medians: boolean;
  angleBisectors: boolean;
  altitudes: boolean;
  perpendicularBisectors: boolean;
  midsegment: boolean;
}

export interface DiagonalInfo extends Segment2D {
  fromIndex: number;
  toIndex: number;
}

export interface MedianInfo {
  vertexIndex: number;
  vertex: Point2D;
  midpoint: Point2D;
  length: number;
  vertexToG: number;
  gToMidpoint: number;
  ratio: number; // Daima 2.0
}

export interface AltitudeInfo {
  vertexIndex: number;
  vertex: Point2D;
  foot: Point2D;
  length: number;
  isFootOutsideEdge: boolean;
  extensionSegment: Segment2D | null;
}

export interface AngleBisectorInfo {
  vertexIndex: number;
  vertex: Point2D;
  oppositePoint: Point2D;
  length: number;
}

export interface PerpendicularBisectorInfo {
  edgeIndex: number;
  midpoint: Point2D;
  target: Point2D; // Çevrel çember merkezi O
}

export interface MidsegmentInfo {
  segment: Segment2D;
  baseLength: number;
  ratioToBase: number; // Üçgende 0.5, yamukta (a+c)/2 ilişkisi
  description: string;
}

export interface AuxiliaryElements {
  diagonals: {
    count: number;
    formula: string;
    segments: DiagonalInfo[];
  } | null;
  medians: {
    centroid: Point2D;
    items: MedianInfo[];
  } | null;
  angleBisectors: {
    incenter: Point2D;
    inradius: number;
    incircle: Circle2D;
    items: AngleBisectorInfo[];
  } | null;
  altitudes: {
    orthocenter: Point2D;
    items: AltitudeInfo[];
  } | null;
  perpendicularBisectors: {
    circumcenter: Point2D;
    circumradius: number;
    circumcircle: Circle2D;
    items: PerpendicularBisectorInfo[];
  } | null;
  midsegment: MidsegmentInfo | null;
}

export interface ShapeMetrics2D {
  sideLengths: number[];
  interiorAnglesDeg: number[];
  exteriorAnglesDeg: number[];
  perimeter: number;
  area: number;
  /** Çember/daire özel metrikleri */
  circleMetrics?: {
    radius: number;
    diameter: number;
    circumference: number;
    centralAngleDeg: number;
    arcLength: number;
    sectorArea: number;
    segmentArea: number;
  };
}

export interface GeometryShape2D {
  id: string;
  kind: ShapeKind;
  name: string;
  vertices: Point2D[]; // Çember için boş, çokgenler için CCW sıralı
  center?: Point2D; // Çember merkezi
  radius?: number; // Çember yarıçapı
  centralAngleDeg?: number; // Daire dilimi/kesmesi merkez açısı
  vertexLabels: string[];
  toggles: AuxiliaryToggles;
}

export type FreehandKind =
  | 'point'
  | 'segment'
  | 'ray'
  | 'line'
  | 'parallel_line'
  | 'perpendicular_line'
  | 'angle';

export interface FreehandElement {
  id: string;
  kind: FreehandKind;
  points: Point2D[];
  label?: string;
  measuredValue?: number; // Uzunluk veya açı (derece)
}

export type TriangleSpec =
  | { mode: 'SSS'; a: number; b: number; c: number }
  | { mode: 'SAS'; a: number; b: number; angleDeg: number }
  | { mode: 'ASA'; side: number; angleADeg: number; angleBDeg: number }
  | { mode: 'RIGHT'; legA: number; legB?: number; hypotenuse?: number };

// ============================================================================
// Saf 2B Geometri Yardımcıları
// ============================================================================

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const LABELS = 'ABCDEFGHIJKLMNOP'.split('');

export function dist2D(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function mid2D(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function cross2D(o: Point2D, a: Point2D, b: Point2D): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * İki doğrunun (p1-p2 ve p3-p4) kesişim noktasını bulur.
 */
export function intersectLines2D(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D
): Point2D | null {
  const a1 = p2.y - p1.y;
  const b1 = p1.x - p2.x;
  const c1 = a1 * p1.x + b1 * p1.y;

  const a2 = p4.y - p3.y;
  const b2 = p3.x - p4.x;
  const c2 = a2 * p3.x + b2 * p3.y;

  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) < 1e-10) return null;

  return {
    x: (b2 * c1 - b1 * c2) / det,
    y: (a1 * c2 - a2 * c1) / det,
  };
}

/**
 * Noktanın (p) doğru (a-b) üzerindeki dik izdüşümünü ve parametre t değerini verir.
 */
function projectPointOnLine(
  p: Point2D,
  a: Point2D,
  b: Point2D
): { foot: Point2D; t: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-12) return { foot: { ...a }, t: 0 };
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  return {
    foot: { x: a.x + t * dx, y: a.y + t * dy },
    t,
  };
}

/**
 * Çokgenin işaretli alanını hesaplar (Shoelace formülü).
 */
export function signedPolygonArea(vertices: Point2D[]): number {
  let sum = 0;
  const n = vertices.length;
  for (let i = 0; i < n; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];
    sum += curr.x * next.y - next.x * curr.y;
  }
  return sum / 2;
}

/**
 * Çokgen köşelerini orijine (ağırlık merkezine) göre ortalar.
 */
function centerVertices(vertices: Point2D[]): Point2D[] {
  if (vertices.length === 0) return [];
  let cx = 0;
  let cy = 0;
  for (const v of vertices) {
    cx += v.x;
    cy += v.y;
  }
  cx /= vertices.length;
  cy /= vertices.length;
  return vertices.map((v) => ({ x: v.x - cx, y: v.y - cy }));
}

function defaultToggles(): AuxiliaryToggles {
  return {
    diagonals: false,
    medians: false,
    angleBisectors: false,
    altitudes: false,
    perpendicularBisectors: false,
    midsegment: false,
  };
}

// ============================================================================
// Ana 2B Geometri Motoru Sınıfı
// ============================================================================

export class PlaneGeometry2DEngine {
  private shapes: GeometryShape2D[] = [];
  private freehand: FreehandElement[] = [];
  private idCounter = 1;

  private nextId(prefix: string): string {
    return `${prefix}_${this.idCounter++}`;
  }

  public getShapes(): GeometryShape2D[] {
    return this.shapes;
  }

  public getShape(id: string): GeometryShape2D | undefined {
    return this.shapes.find((s) => s.id === id);
  }

  public getFreehandElements(): FreehandElement[] {
    return this.freehand;
  }

  public clearAll(): void {
    this.shapes = [];
    this.freehand = [];
  }

  public removeShape(id: string): boolean {
    const before = this.shapes.length;
    this.shapes = this.shapes.filter((s) => s.id !== id);
    return this.shapes.length < before;
  }

  // ==========================================================================
  // Parametrik Şekil İnşaları
  // ==========================================================================

  /**
   * Üçgen inşası: SSS (üçgen eşitsizliği doğrulamalı), SAS, ASA veya Dik Üçgen.
   */
  public constructTriangle(spec: TriangleSpec): GeometryShape2D {
    let A: Point2D;
    let B: Point2D;
    let C: Point2D;
    let name = 'Üçgen';

    if (spec.mode === 'SSS') {
      const { a, b, c } = spec; // a = |BC|, b = |AC|, c = |AB|
      if (a <= 0 || b <= 0 || c <= 0) {
        throw new Error('Bu değerlerle üçgen çizilemez: Kenar uzunlukları pozitif olmalıdır.');
      }
      if (a + b <= c || a + c <= b || b + c <= a) {
        throw new Error(
          `Bu değerlerle üçgen çizilemez: (${a}, ${b}, ${c}) kenarları üçgen eşitsizliğini sağlamıyor.`
        );
      }
      // Kosinüs teoremi: cos(A) = (b^2 + c^2 - a^2) / (2bc)
      const cosA = Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)));
      const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
      A = { x: 0, y: 0 };
      B = { x: c, y: 0 };
      C = { x: b * cosA, y: b * sinA };
      name = `Üçgen (${a}-${b}-${c})`;
    } else if (spec.mode === 'SAS') {
      const { a, b, angleDeg } = spec;
      if (a <= 0 || b <= 0) {
        throw new Error('Bu değerlerle üçgen çizilemez: Kenar uzunlukları pozitif olmalıdır.');
      }
      if (angleDeg <= 0 || angleDeg >= 180) {
        throw new Error(
          `Bu değerlerle üçgen çizilemez: Aradaki açı (${angleDeg}°) 0° ile 180° arasında olmalıdır.`
        );
      }
      const rad = angleDeg * DEG_TO_RAD;
      A = { x: 0, y: 0 };
      B = { x: a, y: 0 };
      C = { x: b * Math.cos(rad), y: b * Math.sin(rad) };
      name = `Üçgen (SAS ${angleDeg}°)`;
    } else if (spec.mode === 'ASA') {
      const { side, angleADeg, angleBDeg } = spec;
      if (side <= 0) {
        throw new Error('Bu değerlerle üçgen çizilemez: Kenar uzunluğu pozitif olmalıdır.');
      }
      if (angleADeg <= 0 || angleBDeg <= 0 || angleADeg + angleBDeg >= 180) {
        throw new Error(
          `Bu değerlerle üçgen çizilemez: İki açının toplamı (${angleADeg}° + ${angleBDeg}° = ${angleADeg + angleBDeg}°) 180°'den küçük olmalıdır.`
        );
      }
      const angleCDeg = 180 - angleADeg - angleBDeg;
      // Sinüs teoremi: b / sin(B) = side / sin(C)
      const bLen = (side * Math.sin(angleBDeg * DEG_TO_RAD)) / Math.sin(angleCDeg * DEG_TO_RAD);
      const radA = angleADeg * DEG_TO_RAD;
      A = { x: 0, y: 0 };
      B = { x: side, y: 0 };
      C = { x: bLen * Math.cos(radA), y: bLen * Math.sin(radA) };
      name = `Üçgen (ASA ${angleADeg}°-${angleBDeg}°)`;
    } else {
      // RIGHT
      const { legA, legB, hypotenuse } = spec;
      if (legA <= 0) throw new Error('Dik kenar pozitif olmalıdır.');
      let bLen: number;
      if (legB !== undefined) {
        if (legB <= 0) throw new Error('İkinci dik kenar pozitif olmalıdır.');
        bLen = legB;
      } else if (hypotenuse !== undefined) {
        if (hypotenuse <= legA) {
          throw new Error('Hipotenüs dik kenardan büyük olmalıdır.');
        }
        bLen = Math.sqrt(hypotenuse * hypotenuse - legA * legA);
      } else {
        throw new Error('Dik üçgen için ikinci dik kenar veya hipotenüs verilmelidir.');
      }
      A = { x: 0, y: 0 };
      B = { x: legA, y: 0 };
      C = { x: 0, y: bLen };
      name = 'Dik Üçgen';
    }

    const shape: GeometryShape2D = {
      id: this.nextId('tri'),
      kind: 'triangle',
      name,
      vertices: centerVertices([A, B, C]),
      vertexLabels: ['A', 'B', 'C'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructSquare(side: number): GeometryShape2D {
    if (side <= 0) throw new Error('Kare kenarı pozitif olmalıdır.');
    const hs = side / 2;
    const shape: GeometryShape2D = {
      id: this.nextId('sq'),
      kind: 'square',
      name: `Kare (${side})`,
      vertices: [
        { x: -hs, y: -hs },
        { x: hs, y: -hs },
        { x: hs, y: hs },
        { x: -hs, y: hs },
      ],
      vertexLabels: ['A', 'B', 'C', 'D'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructRectangle(width: number, height: number): GeometryShape2D {
    if (width <= 0 || height <= 0) throw new Error('Kenar uzunlukları pozitif olmalıdır.');
    const hw = width / 2;
    const hh = height / 2;
    const shape: GeometryShape2D = {
      id: this.nextId('rect'),
      kind: 'rectangle',
      name: `Dikdörtgen (${width}×${height})`,
      vertices: [
        { x: -hw, y: -hh },
        { x: hw, y: -hh },
        { x: hw, y: hh },
        { x: -hw, y: hh },
      ],
      vertexLabels: ['A', 'B', 'C', 'D'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructParallelogram(
    base: number,
    side: number,
    angleDeg: number
  ): GeometryShape2D {
    if (base <= 0 || side <= 0 || angleDeg <= 0 || angleDeg >= 180) {
      throw new Error('Geçersiz paralelkenar parametreleri.');
    }
    const rad = angleDeg * DEG_TO_RAD;
    const dx = side * Math.cos(rad);
    const dy = side * Math.sin(rad);
    const shape: GeometryShape2D = {
      id: this.nextId('para'),
      kind: 'parallelogram',
      name: `Paralelkenar (${base}, ${side}, ${angleDeg}°)`,
      vertices: centerVertices([
        { x: 0, y: 0 },
        { x: base, y: 0 },
        { x: base + dx, y: dy },
        { x: dx, y: dy },
      ]),
      vertexLabels: ['A', 'B', 'C', 'D'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructRhombus(side: number, angleDeg: number): GeometryShape2D {
    if (side <= 0 || angleDeg <= 0 || angleDeg >= 180) {
      throw new Error('Geçersiz eşkenar dörtgen parametreleri.');
    }
    const rad = angleDeg * DEG_TO_RAD;
    const dx = side * Math.cos(rad);
    const dy = side * Math.sin(rad);
    const shape: GeometryShape2D = {
      id: this.nextId('rhomb'),
      kind: 'rhombus',
      name: `Eşkenar Dörtgen (${side}, ${angleDeg}°)`,
      vertices: centerVertices([
        { x: 0, y: 0 },
        { x: side, y: 0 },
        { x: side + dx, y: dy },
        { x: dx, y: dy },
      ]),
      vertexLabels: ['A', 'B', 'C', 'D'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructTrapezoid(
    bottomBase: number,
    topBase: number,
    height: number,
    leftOffset?: number
  ): GeometryShape2D {
    if (bottomBase <= 0 || topBase <= 0 || height <= 0) {
      throw new Error('Yamuk boyutları pozitif olmalıdır.');
    }
    const offset = leftOffset ?? (bottomBase - topBase) / 2;
    const shape: GeometryShape2D = {
      id: this.nextId('trap'),
      kind: 'trapezoid',
      name: `Yamuk (${bottomBase}, ${topBase}, h=${height})`,
      vertices: centerVertices([
        { x: 0, y: 0 },
        { x: bottomBase, y: 0 },
        { x: offset + topBase, y: height },
        { x: offset, y: height },
      ]),
      vertexLabels: ['A', 'B', 'C', 'D'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  /**
   * Düzgün n-gen (n = 3..16), kenar uzunluğu veya çevrel yarıçap ile.
   */
  public constructRegularPolygon(
    n: number,
    options: { sideLength?: number; radius?: number }
  ): GeometryShape2D {
    const sides = Math.round(n);
    if (sides < 3 || sides > 16) {
      throw new Error('Düzgün çokgen kenar sayısı 3 ile 16 arasında olmalıdır.');
    }
    let R: number;
    if (options.sideLength !== undefined && options.sideLength > 0) {
      R = options.sideLength / (2 * Math.sin(Math.PI / sides));
    } else if (options.radius !== undefined && options.radius > 0) {
      R = options.radius;
    } else {
      throw new Error('Kenar uzunluğu veya yarıçap belirtilmelidir.');
    }

    const vertices: Point2D[] = [];
    for (let i = 0; i < sides; i++) {
      const phi = (2 * Math.PI * i) / sides - Math.PI / 2;
      vertices.push({ x: R * Math.cos(phi), y: R * Math.sin(phi) });
    }

    const shape: GeometryShape2D = {
      id: this.nextId('poly'),
      kind: 'regular_polygon',
      name: `Düzgün ${sides}-gen`,
      vertices,
      vertexLabels: LABELS.slice(0, sides),
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  public constructCircle(
    radius: number,
    centralAngleDeg = 360,
    center: Point2D = { x: 0, y: 0 }
  ): GeometryShape2D {
    if (radius <= 0) throw new Error('Yarıçap pozitif olmalıdır.');
    const angle = Math.max(0, Math.min(360, centralAngleDeg));
    const shape: GeometryShape2D = {
      id: this.nextId('circ'),
      kind: 'circle',
      name: `Çember (r=${radius})`,
      vertices: [],
      center: { ...center },
      radius,
      centralAngleDeg: angle,
      vertexLabels: ['O'],
      toggles: defaultToggles(),
    };
    this.shapes.push(shape);
    triggerHaptic('snap');
    return shape;
  }

  // ==========================================================================
  // Köşe Sürükleme & Toggle Güncelleme
  // ==========================================================================

  /**
   * Şeklin güncel köşe koordinatlarına göre dinamik adını sınıflandırır.
   * Üçgen çeşitleri, özel dörtgenler (Kare, Dikdörtgen, Eşkenar Dörtgen,
   * Paralelkenar, Yamuk, Deltoid) ve düzgün/genel çokgenleri otomatik tanır.
   */
  public classifyShapeName(shape: GeometryShape2D): string {
    if (shape.kind === 'circle') {
      return `Çember (r=${(shape.radius ?? 1).toFixed(1)})`;
    }
    const verts = shape.vertices;
    const n = verts.length;
    if (n < 3) return 'Şekil';

    const m = this.computeMetrics(shape);
    const sides = m.sideLengths;
    const angles = m.interiorAnglesDeg;
    const avgSide = sides.reduce((acc, s) => acc + s, 0) / n;
    const sideTol = Math.max(0.12, avgSide * 0.025);
    const eq = (a: number, b: number) => Math.abs(a - b) <= sideTol;
    const isRight = (ang: number) => Math.abs(ang - 90) <= 1.5;

    if (n === 3) {
      const [s0, s1, s2] = sides;
      const allEq = eq(s0, s1) && eq(s1, s2) && eq(s0, s2);
      if (allEq) return 'Eşkenar Üçgen';
      const hasRight = angles.some(isRight);
      const isIso = eq(s0, s1) || eq(s1, s2) || eq(s0, s2);
      if (hasRight && isIso) return 'İkizkenar Dik Üçgen';
      if (hasRight) return 'Dik Üçgen';
      if (isIso) return 'İkizkenar Üçgen';
      if (angles.some((a) => a > 91.5)) return 'Geniş Açılı Üçgen';
      return 'Çeşitkenar Üçgen';
    }

    if (n === 4) {
      const [s0, s1, s2, s3] = sides;
      const allSidesEq = eq(s0, s1) && eq(s1, s2) && eq(s2, s3);
      const allAnglesRight = angles.every(isRight);

      if (allSidesEq && allAnglesRight) return 'Kare';
      if (allAnglesRight && eq(s0, s2) && eq(s1, s3)) return 'Dikdörtgen';
      if (allSidesEq) return 'Eşkenar Dörtgen';

      // Karşılıklı kenarların paralellik testi (normalize edilmiş çapraz çarpım)
      const isParallel = (a: Point2D, b: Point2D, c: Point2D, d: Point2D): boolean => {
        const dx1 = b.x - a.x;
        const dy1 = b.y - a.y;
        const dx2 = d.x - c.x;
        const dy2 = d.y - c.y;
        const m1 = Math.hypot(dx1, dy1);
        const m2 = Math.hypot(dx2, dy2);
        if (m1 < 1e-6 || m2 < 1e-6) return false;
        const sinTheta = Math.abs((dx1 * dy2 - dy1 * dx2) / (m1 * m2));
        return sinTheta < 0.045;
      };

      const p02 = isParallel(verts[0], verts[1], verts[2], verts[3]);
      const p13 = isParallel(verts[1], verts[2], verts[3], verts[0]);

      if (p02 && p13) return 'Paralelkenar';
      if (p02 || p13) {
        const legsEq = p02 ? eq(s1, s3) : eq(s0, s2);
        if (angles.some(isRight)) return 'Dik Yamuk';
        if (legsEq) return 'İkizkenar Yamuk';
        return 'Yamuk';
      }

      if ((eq(s0, s1) && eq(s2, s3)) || (eq(s1, s2) && eq(s3, s0))) {
        return 'Deltoid';
      }
      return 'Dörtgen';
    }

    const polyNames: Record<number, string> = {
      5: 'Beşgen',
      6: 'Altıgen',
      7: 'Yedigen',
      8: 'Sekizgen',
      9: 'Dokuzgen',
      10: 'Ongen',
      11: 'Onbirgen',
      12: 'Onikigen',
    };
    const baseName = polyNames[n] ?? `${n}-gen`;
    const allSidesEq = sides.every((s) => eq(s, sides[0]));
    const targetAng = ((n - 2) * 180) / n;
    const allAnglesEq = angles.every((a) => Math.abs(a - targetAng) <= 2.0);
    return allSidesEq && allAnglesEq ? `Düzgün ${baseName}` : baseName;
  }

  public moveVertex(shapeId: string, vertexIndex: number, newPos: Point2D): void {
    const shape = this.getShape(shapeId);
    if (!shape) return;
    if (shape.kind === 'circle') {
      shape.center = { ...newPos };
      shape.name = this.classifyShapeName(shape);
      triggerHaptic('vertex');
      return;
    }
    if (vertexIndex < 0 || vertexIndex >= shape.vertices.length) return;
    shape.vertices[vertexIndex] = { ...newPos };
    shape.name = this.classifyShapeName(shape);
    triggerHaptic('vertex');
  }

  public setShapeToggles(shapeId: string, partial: Partial<AuxiliaryToggles>): void {
    const shape = this.getShape(shapeId);
    if (!shape) return;
    shape.toggles = { ...shape.toggles, ...partial };
  }

  // ==========================================================================
  // Serbest Çizim Araçları (Nokta, Doğru Parçası, Işın, Doğru, Paralel, Dik, Açı)
  // ==========================================================================

  public addFreehandPoint(p: Point2D, label?: string): FreehandElement {
    const el: FreehandElement = {
      id: this.nextId('pt'),
      kind: 'point',
      points: [{ ...p }],
      label,
    };
    this.freehand.push(el);
    triggerHaptic('vertex');
    return el;
  }

  public addFreehandSegment(a: Point2D, b: Point2D, label?: string): FreehandElement {
    const el: FreehandElement = {
      id: this.nextId('seg'),
      kind: 'segment',
      points: [{ ...a }, { ...b }],
      label,
      measuredValue: dist2D(a, b),
    };
    this.freehand.push(el);
    triggerHaptic('snap');
    return el;
  }

  public addFreehandRay(origin: Point2D, through: Point2D, label?: string): FreehandElement {
    const el: FreehandElement = {
      id: this.nextId('ray'),
      kind: 'ray',
      points: [{ ...origin }, { ...through }],
      label,
    };
    this.freehand.push(el);
    return el;
  }

  public addFreehandLine(a: Point2D, b: Point2D, label?: string): FreehandElement {
    const el: FreehandElement = {
      id: this.nextId('line'),
      kind: 'line',
      points: [{ ...a }, { ...b }],
      label,
    };
    this.freehand.push(el);
    return el;
  }

  /**
   * Verilen `refA-refB` doğrusuna paralel ve `through` noktasından geçen doğru oluşturur.
   */
  public addParallelLine(
    refA: Point2D,
    refB: Point2D,
    through: Point2D,
    label?: string
  ): FreehandElement {
    const dx = refB.x - refA.x;
    const dy = refB.y - refA.y;
    const el: FreehandElement = {
      id: this.nextId('par'),
      kind: 'parallel_line',
      points: [{ ...through }, { x: through.x + dx, y: through.y + dy }],
      label,
    };
    this.freehand.push(el);
    triggerHaptic('snap');
    return el;
  }

  /**
   * Verilen `refA-refB` doğrusuna dik ve `through` noktasından geçen doğru oluşturur.
   */
  public addPerpendicularLine(
    refA: Point2D,
    refB: Point2D,
    through: Point2D,
    label?: string
  ): FreehandElement {
    const dx = refB.x - refA.x;
    const dy = refB.y - refA.y;
    const el: FreehandElement = {
      id: this.nextId('perp'),
      kind: 'perpendicular_line',
      points: [{ ...through }, { x: through.x - dy, y: through.y + dx }],
      label,
    };
    this.freehand.push(el);
    triggerHaptic('snap');
    return el;
  }

  /**
   * A-B-C açısını (köşe B) hesaplayarak ekler.
   */
  public addFreehandAngle(a: Point2D, vertex: Point2D, c: Point2D, label?: string): FreehandElement {
    const v1x = a.x - vertex.x;
    const v1y = a.y - vertex.y;
    const v2x = c.x - vertex.x;
    const v2y = c.y - vertex.y;
    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    let deg = 0;
    if (m1 > 1e-12 && m2 > 1e-12) {
      const cosVal = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
      deg = Math.acos(cosVal) * RAD_TO_DEG;
    }
    const el: FreehandElement = {
      id: this.nextId('ang'),
      kind: 'angle',
      points: [{ ...a }, { ...vertex }, { ...c }],
      label,
      measuredValue: deg,
    };
    this.freehand.push(el);
    return el;
  }

  // ==========================================================================
  // Canlı Metrikler (Uzunluklar, İç/Dış Açılar, Çevre, Alan)
  // ==========================================================================

  public computeMetrics(shape: GeometryShape2D): ShapeMetrics2D {
    if (shape.kind === 'circle') {
      const r = shape.radius ?? 1;
      const thetaDeg = shape.centralAngleDeg ?? 360;
      const thetaRad = thetaDeg * DEG_TO_RAD;
      const circumference = 2 * Math.PI * r;
      const fullArea = Math.PI * r * r;
      const arcLength = r * thetaRad;
      const sectorArea = 0.5 * r * r * thetaRad;
      const segmentArea = 0.5 * r * r * (thetaRad - Math.sin(thetaRad));

      return {
        sideLengths: [],
        interiorAnglesDeg: [],
        exteriorAnglesDeg: [],
        perimeter: circumference,
        area: fullArea,
        circleMetrics: {
          radius: r,
          diameter: 2 * r,
          circumference,
          centralAngleDeg: thetaDeg,
          arcLength,
          sectorArea,
          segmentArea,
        },
      };
    }

    const verts = shape.vertices;
    const n = verts.length;
    const sideLengths: number[] = [];
    let perimeter = 0;
    for (let i = 0; i < n; i++) {
      const len = dist2D(verts[i], verts[(i + 1) % n]);
      sideLengths.push(len);
      perimeter += len;
    }

    const signedArea = signedPolygonArea(verts);
    const area = Math.abs(signedArea);
    const orientationSign = signedArea >= 0 ? 1 : -1;

    const interiorAnglesDeg: number[] = [];
    const exteriorAnglesDeg: number[] = [];

    for (let i = 0; i < n; i++) {
      const prev = verts[(i - 1 + n) % n];
      const curr = verts[i];
      const next = verts[(i + 1) % n];
      const v1x = prev.x - curr.x;
      const v1y = prev.y - curr.y;
      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);

      let deg = 0;
      if (m1 > 1e-12 && m2 > 1e-12) {
        const dot = (v1x * v2x + v1y * v2y) / (m1 * m2);
        const rawDeg = Math.acos(Math.max(-1, Math.min(1, dot))) * RAD_TO_DEG;
        // İçbükey köşe kontrolü
        const c = cross2D(prev, curr, next) * orientationSign;
        deg = c < 0 ? 360 - rawDeg : rawDeg;
      }
      interiorAnglesDeg.push(deg);
      exteriorAnglesDeg.push(180 - deg);
    }

    return {
      sideLengths,
      interiorAnglesDeg,
      exteriorAnglesDeg,
      perimeter,
      area,
    };
  }

  // ==========================================================================
  // Yardımcı Elemanlar (Köşegenler, Kenarortay & G, Açıortay & I, Yükseklik & H,
  //                     Orta Dikme & O, Orta Taban)
  // ==========================================================================

  public computeAuxiliaryElements(
    shape: GeometryShape2D,
    ignoreToggles = false
  ): AuxiliaryElements {
    const result: AuxiliaryElements = {
      diagonals: null,
      medians: null,
      angleBisectors: null,
      altitudes: null,
      perpendicularBisectors: null,
      midsegment: null,
    };

    if (shape.kind === 'circle' || shape.vertices.length < 3) {
      return result;
    }

    const verts = shape.vertices;
    const n = verts.length;

    // 1. Köşegenler: n(n-3)/2
    if (ignoreToggles || shape.toggles.diagonals) {
      const segments: DiagonalInfo[] = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue; // Komşu kenar
          segments.push({
            fromIndex: i,
            toIndex: j,
            start: verts[i],
            end: verts[j],
            length: dist2D(verts[i], verts[j]),
            label: `${shape.vertexLabels[i] ?? i}${shape.vertexLabels[j] ?? j}`,
          });
        }
      }
      result.diagonals = {
        count: (n * (n - 3)) / 2,
        formula: `n(n-3)/2 = ${n}·(${n}-3)/2`,
        segments,
      };
    }

    // Üçgen özel yardımcı elemanları
    if (n === 3) {
      const [A, B, C] = verts;
      const a = dist2D(B, C);
      const b = dist2D(A, C);
      const c = dist2D(A, B);

      // 2. Kenarortaylar & Ağırlık Merkezi (G) + 2:1 oranı
      if (ignoreToggles || shape.toggles.medians) {
        const G: Point2D = {
          x: (A.x + B.x + C.x) / 3,
          y: (A.y + B.y + C.y) / 3,
        };
        const mids = [mid2D(B, C), mid2D(A, C), mid2D(A, B)];
        const items: MedianInfo[] = verts.map((v, idx) => {
          const m = mids[idx];
          const len = dist2D(v, m);
          const vToG = dist2D(v, G);
          const gToM = dist2D(G, m);
          return {
            vertexIndex: idx,
            vertex: v,
            midpoint: m,
            length: len,
            vertexToG: vToG,
            gToMidpoint: gToM,
            ratio: gToM > 1e-12 ? vToG / gToM : 2,
          };
        });
        result.medians = { centroid: G, items };
      }

      // 3. Açıortaylar & İç Teğet Çember (I)
      if (ignoreToggles || shape.toggles.angleBisectors) {
        const perim = a + b + c;
        if (perim > 1e-12) {
          const I: Point2D = {
            x: (a * A.x + b * B.x + c * C.x) / perim,
            y: (a * A.y + b * B.y + c * C.y) / perim,
          };
          const area = Math.abs(signedPolygonArea(verts));
          const inradius = (2 * area) / perim;

          // İç açıortay teoremi: karşı kenarı komşu kenarlar oranında böler
          const dA: Point2D = {
            x: (c * C.x + b * B.x) / (b + c),
            y: (c * C.y + b * B.y) / (b + c),
          };
          const dB: Point2D = {
            x: (c * C.x + a * A.x) / (a + c),
            y: (c * C.y + a * A.y) / (a + c),
          };
          const dC: Point2D = {
            x: (b * B.x + a * A.x) / (a + b),
            y: (b * B.y + a * A.y) / (a + b),
          };

          const oppPoints = [dA, dB, dC];
          const items: AngleBisectorInfo[] = verts.map((v, idx) => ({
            vertexIndex: idx,
            vertex: v,
            oppositePoint: oppPoints[idx],
            length: dist2D(v, oppPoints[idx]),
          }));

          result.angleBisectors = {
            incenter: I,
            inradius,
            incircle: { center: I, radius: inradius },
            items,
          };
        }
      }

      // 4. Yükseklikler & Diklik Merkezi (H) — geniş açılı üçgende dışarı uzanan uzantı dahil
      if (ignoreToggles || shape.toggles.altitudes) {
        const edges: Array<[Point2D, Point2D]> = [
          [B, C],
          [A, C],
          [A, B],
        ];
        const items: AltitudeInfo[] = verts.map((v, idx) => {
          const [e1, e2] = edges[idx];
          const { foot, t } = projectPointOnLine(v, e1, e2);
          const isFootOutsideEdge = t < -1e-9 || t > 1 + 1e-9;
          let extensionSegment: Segment2D | null = null;
          if (isFootOutsideEdge) {
            const nearestEnd = t < 0 ? e1 : e2;
            extensionSegment = {
              start: nearestEnd,
              end: foot,
              length: dist2D(nearestEnd, foot),
            };
          }
          return {
            vertexIndex: idx,
            vertex: v,
            foot,
            length: dist2D(v, foot),
            isFootOutsideEdge,
            extensionSegment,
          };
        });

        const H =
          intersectLines2D(
            items[0].vertex,
            items[0].foot,
            items[1].vertex,
            items[1].foot
          ) ?? items[0].foot;

        result.altitudes = { orthocenter: H, items };
      }

      // 5. Orta Dikmeler & Çevrel Çember (O)
      if (ignoreToggles || shape.toggles.perpendicularBisectors) {
        const d =
          2 *
          (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
        if (Math.abs(d) > 1e-10) {
          const aSq = A.x * A.x + A.y * A.y;
          const bSq = B.x * B.x + B.y * B.y;
          const cSq = C.x * C.x + C.y * C.y;
          const O: Point2D = {
            x: (aSq * (B.y - C.y) + bSq * (C.y - A.y) + cSq * (A.y - B.y)) / d,
            y: (aSq * (C.x - B.x) + bSq * (A.x - C.x) + cSq * (B.x - A.x)) / d,
          };
          const R = dist2D(O, A);
          const edgeMids = [mid2D(A, B), mid2D(B, C), mid2D(C, A)];
          const items: PerpendicularBisectorInfo[] = edgeMids.map((m, idx) => ({
            edgeIndex: idx,
            midpoint: m,
            target: O,
          }));
          result.perpendicularBisectors = {
            circumcenter: O,
            circumradius: R,
            circumcircle: { center: O, radius: R },
            items,
          };
        }
      }

      // 6. Orta Taban (Üçgen: AC ve BC orta noktalarını birleştirir, AB'ye paralel ve |AB|/2)
      if (ignoreToggles || shape.toggles.midsegment) {
        const m1 = mid2D(A, C);
        const m2 = mid2D(B, C);
        const baseLen = dist2D(A, B);
        const midLen = dist2D(m1, m2);
        result.midsegment = {
          segment: { start: m1, end: m2, length: midLen, label: 'Orta Taban' },
          baseLength: baseLen,
          ratioToBase: baseLen > 1e-12 ? midLen / baseLen : 0.5,
          description: 'Tabana paralel ve uzunluğu tabanın yarısına eşittir (|AB|/2).',
        };
      }
    } else if (shape.kind === 'trapezoid' && n === 4) {
      // Yamuk orta tabanı: AD ve BC yan kenarlarının orta noktaları
      if (ignoreToggles || shape.toggles.midsegment) {
        const [A, B, C, D] = verts;
        const mLeft = mid2D(A, D);
        const mRight = mid2D(B, C);
        const bottomLen = dist2D(A, B);
        const topLen = dist2D(D, C);
        const midLen = dist2D(mLeft, mRight);
        result.midsegment = {
          segment: { start: mLeft, end: mRight, length: midLen, label: 'Orta Taban' },
          baseLength: (bottomLen + topLen) / 2,
          ratioToBase: 1,
          description: 'Alt ve üst tabanlara paralel, uzunluğu (a + c)/2.',
        };
      }
    }

    return result;
  }
}
