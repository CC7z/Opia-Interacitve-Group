/**
 * @file opticalElements.ts
 * @description Geometrik Optik ve Renk Fiziği Elemanları:
 * - Düz Ayna (PlaneMirror)
 * - Küresel Ayna (SphericalMirror - Çukur & Tümsek)
 * - İdeal Mercek (IdealLens - İnce & Kalın Kenarlı)
 * - Kırıcı Blok & Prizma (RefractivePolygon - Snell Yasası & Tam Yansıma)
 * - Saydam Renk Filtresi (ColorFilterElement) ve Opak Engel / Ekran (OpaqueScreenElement)
 */

import { IVector2D, Vector2D } from '../../core/Vector2D.js';

export type OpticalElementType =
  | 'PLANE_MIRROR'
  | 'SPHERICAL_MIRROR'
  | 'IDEAL_LENS'
  | 'REFRACTIVE_POLYGON'
  | 'COLOR_FILTER'
  | 'OPAQUE_SCREEN';

export interface IOpticalHit {
  readonly elementId: string;
  readonly elementType: OpticalElementType;
  readonly t: number;
  readonly point: Vector2D;
  readonly normal: Vector2D;
  readonly outgoingDirection: Vector2D;
  readonly interactionKind:
    | 'REFLECTION'
    | 'REFRACTION'
    | 'TOTAL_INTERNAL_REFLECTION'
    | 'COLOR_FILTER_PASS'
    | 'ABSORPTION';
  readonly newMediumRefractiveIndex: number;
  readonly angleOfIncidenceDeg: number;
  readonly angleOfExitDeg: number;
  readonly criticalAngleDeg: number | null;
  readonly filteredColorHex?: string;
}

export interface IImageFormationResult {
  readonly focalLength: number;
  readonly objectDistanceDo: number;
  readonly imageDistanceDi: number;
  readonly objectHeightHo: number;
  readonly imageHeightHi: number;
  readonly magnification: number;
  readonly isReal: boolean;
  readonly isInverted: boolean;
}

export interface IOpticalElementSnapshot {
  readonly id: string;
  readonly type: OpticalElementType;
  readonly center: IVector2D;
  readonly angleDeg: number;
  readonly parameters: Record<
    string,
    number | string | boolean | readonly IVector2D[]
  >;
}

export interface IOpticalElement {
  readonly id: string;
  readonly type: OpticalElementType;
  setAngleDeg(angleDeg: number): void;
  getAngleDeg(): number;
  intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    ambientMediumN: number,
    minT?: number,
    rayColorHex?: string,
    rayWavelengthNm?: number
  ): IOpticalHit | null;
  toSnapshot(): IOpticalElementSnapshot;
}

/**
 * 1. Düz Ayna (Plane Mirror)
 */
export class PlaneMirror implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'PLANE_MIRROR';
  public center: Vector2D;
  public readonly length: number;
  private _angleDeg: number;

  constructor(config: {
    id: string;
    center: IVector2D;
    length: number;
    angleDeg: number;
  }) {
    this.id = config.id;
    this.center = Vector2D.fromObject(config.center);
    this.length = config.length;
    this._angleDeg = config.angleDeg;
  }

  public setAngleDeg(angleDeg: number): void {
    this._angleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._angleDeg;
  }

  public getEndpoints(): { a: Vector2D; b: Vector2D } {
    const tangent = Vector2D.fromDegrees(this._angleDeg);
    const half = tangent.scale(this.length / 2);
    return {
      a: this.center.sub(half),
      b: this.center.add(half),
    };
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    _ambientMediumN: number,
    minT: number = 1e-6
  ): IOpticalHit | null {
    const { a, b } = this.getEndpoints();
    const hit = Vector2D.intersectRaySegment(rayOrigin, rayDir, a, b, minT);
    if (!hit) return null;

    const incident = rayDir.normalize();
    const reflected = incident.reflect(hit.normal).normalize();
    const cosTheta = Math.min(1, Math.max(0, -incident.dot(hit.normal)));
    const angleDeg = Vector2D.radToDeg(Math.acos(cosTheta));

    return {
      elementId: this.id,
      elementType: this.type,
      t: hit.t,
      point: hit.point,
      normal: hit.normal,
      outgoingDirection: reflected,
      interactionKind: 'REFLECTION',
      newMediumRefractiveIndex: currentMediumN,
      angleOfIncidenceDeg: Number(angleDeg.toFixed(2)),
      angleOfExitDeg: Number(angleDeg.toFixed(2)),
      criticalAngleDeg: null,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    const { a, b } = this.getEndpoints();
    return {
      id: this.id,
      type: this.type,
      center: this.center.toJSON(),
      angleDeg: Number(this._angleDeg.toFixed(2)),
      parameters: {
        length: this.length,
        endpoints: [a.toJSON(), b.toJSON()],
      },
    };
  }
}

/**
 * 2. Küresel Ayna (Çukur / Tümsek Ayna)
 */
export class SphericalMirror implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'SPHERICAL_MIRROR';
  public vertex: Vector2D;
  public readonly mirrorKind: 'CONCAVE' | 'CONVEX';
  public readonly focalLength: number;
  public readonly apertureHeight: number;
  private _principalAxisAngleDeg: number;

  constructor(config: {
    id: string;
    vertex: IVector2D;
    mirrorKind: 'CONCAVE' | 'CONVEX';
    focalLengthAbs: number;
    apertureHeight?: number;
    principalAxisAngleDeg?: number;
  }) {
    this.id = config.id;
    this.vertex = Vector2D.fromObject(config.vertex);
    this.mirrorKind = config.mirrorKind;
    const absF = Math.abs(config.focalLengthAbs);
    this.focalLength = config.mirrorKind === 'CONCAVE' ? absF : -absF;
    this.apertureHeight = config.apertureHeight ?? 3.6;
    this._principalAxisAngleDeg = config.principalAxisAngleDeg ?? 180;
  }

  public setAngleDeg(angleDeg: number): void {
    this._principalAxisAngleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._principalAxisAngleDeg;
  }

  public computeImage(
    objectDistanceDo: number,
    objectHeightHo: number = 1
  ): IImageFormationResult {
    const f = this.focalLength;
    const denom = objectDistanceDo - f;
    const di =
      Math.abs(denom) < 1e-12 ? Infinity : (objectDistanceDo * f) / denom;
    const magnification = !Number.isFinite(di)
      ? Infinity
      : -di / objectDistanceDo;
    const hi = magnification * objectHeightHo;

    return {
      focalLength: f,
      objectDistanceDo,
      imageDistanceDi: Number.isFinite(di) ? Number(di.toFixed(4)) : Infinity,
      objectHeightHo,
      imageHeightHi: Number.isFinite(hi) ? Number(hi.toFixed(4)) : Infinity,
      magnification: Number.isFinite(magnification)
        ? Number(magnification.toFixed(4))
        : Infinity,
      isReal: di > 0,
      isInverted: magnification < 0,
    };
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    _ambientMediumN: number,
    minT: number = 1e-6
  ): IOpticalHit | null {
    const nAxis = Vector2D.fromDegrees(this._principalAxisAngleDeg);
    const uAxis = nAxis.perpendicular();
    const halfAperture = uAxis.scale(this.apertureHeight / 2);
    const segA = this.vertex.sub(halfAperture);
    const segB = this.vertex.add(halfAperture);

    const hit = Vector2D.intersectRaySegment(rayOrigin, rayDir, segA, segB, minT);
    if (!hit) return null;

    const incident = rayDir.normalize();
    const cosWithAxis = -incident.dot(nAxis);
    if (cosWithAxis <= 1e-9) {
      return {
        elementId: this.id,
        elementType: this.type,
        t: hit.t,
        point: hit.point,
        normal: nAxis.scale(-1),
        outgoingDirection: Vector2D.zero(),
        interactionKind: 'ABSORPTION',
        newMediumRefractiveIndex: currentMediumN,
        angleOfIncidenceDeg: 0,
        angleOfExitDeg: 0,
        criticalAngleDeg: null,
      };
    }

    const h = hit.point.sub(this.vertex).dot(uAxis);
    const sIn = incident.dot(uAxis) / cosWithAxis;
    const sOut = sIn - h / this.focalLength;
    const reflected = nAxis.add(uAxis.scale(sOut)).normalize();

    const incAngleDeg = Vector2D.radToDeg(Math.atan(Math.abs(sIn)));
    const exitAngleDeg = Vector2D.radToDeg(Math.atan(Math.abs(sOut)));

    return {
      elementId: this.id,
      elementType: this.type,
      t: hit.t,
      point: hit.point,
      normal: nAxis,
      outgoingDirection: reflected,
      interactionKind: 'REFLECTION',
      newMediumRefractiveIndex: currentMediumN,
      angleOfIncidenceDeg: Number(incAngleDeg.toFixed(2)),
      angleOfExitDeg: Number(exitAngleDeg.toFixed(2)),
      criticalAngleDeg: null,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    return {
      id: this.id,
      type: this.type,
      center: this.vertex.toJSON(),
      angleDeg: Number(this._principalAxisAngleDeg.toFixed(2)),
      parameters: {
        mirrorKind: this.mirrorKind,
        focalLength: this.focalLength,
        apertureHeight: this.apertureHeight,
      },
    };
  }
}

/**
 * 3. İdeal İnce / Kalın Kenarlı Mercek
 */
export class IdealLens implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'IDEAL_LENS';
  public opticalCenter: Vector2D;
  public readonly lensKind: 'CONVERGING' | 'DIVERGING';
  public readonly focalLength: number;
  public readonly apertureHeight: number;
  private _principalAxisAngleDeg: number;

  constructor(config: {
    id: string;
    opticalCenter: IVector2D;
    lensKind: 'CONVERGING' | 'DIVERGING';
    focalLengthAbs: number;
    apertureHeight?: number;
    principalAxisAngleDeg?: number;
  }) {
    this.id = config.id;
    this.opticalCenter = Vector2D.fromObject(config.opticalCenter);
    this.lensKind = config.lensKind;
    const absF = Math.abs(config.focalLengthAbs);
    this.focalLength = config.lensKind === 'CONVERGING' ? absF : -absF;
    this.apertureHeight = config.apertureHeight ?? 3.8;
    this._principalAxisAngleDeg = config.principalAxisAngleDeg ?? 0;
  }

  public setAngleDeg(angleDeg: number): void {
    this._principalAxisAngleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._principalAxisAngleDeg;
  }

  public computeImage(
    objectDistanceDo: number,
    objectHeightHo: number = 1
  ): IImageFormationResult {
    const f = this.focalLength;
    const denom = objectDistanceDo - f;
    const di =
      Math.abs(denom) < 1e-12 ? Infinity : (objectDistanceDo * f) / denom;
    const magnification = !Number.isFinite(di)
      ? Infinity
      : -di / objectDistanceDo;
    const hi = magnification * objectHeightHo;

    return {
      focalLength: f,
      objectDistanceDo,
      imageDistanceDi: Number.isFinite(di) ? Number(di.toFixed(4)) : Infinity,
      objectHeightHo,
      imageHeightHi: Number.isFinite(hi) ? Number(hi.toFixed(4)) : Infinity,
      magnification: Number.isFinite(magnification)
        ? Number(magnification.toFixed(4))
        : Infinity,
      isReal: di > 0,
      isInverted: magnification < 0,
    };
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    _ambientMediumN: number,
    minT: number = 1e-6
  ): IOpticalHit | null {
    const baseAxis = Vector2D.fromDegrees(this._principalAxisAngleDeg);
    const uAxis = baseAxis.perpendicular();
    const halfAperture = uAxis.scale(this.apertureHeight / 2);
    const segA = this.opticalCenter.sub(halfAperture);
    const segB = this.opticalCenter.add(halfAperture);

    const hit = Vector2D.intersectRaySegment(rayOrigin, rayDir, segA, segB, minT);
    if (!hit) return null;

    const incident = rayDir.normalize();
    const dotBase = incident.dot(baseAxis);
    if (Math.abs(dotBase) < 1e-9) return null;

    const forwardAxis = dotBase >= 0 ? baseAxis : baseAxis.negate();
    const forwardComp = incident.dot(forwardAxis);
    const h = hit.point.sub(this.opticalCenter).dot(uAxis);
    const sIn = incident.dot(uAxis) / forwardComp;
    const sOut = sIn - h / this.focalLength;
    const refractedDir = forwardAxis.add(uAxis.scale(sOut)).normalize();

    const incAngleDeg = Vector2D.radToDeg(Math.atan(Math.abs(sIn)));
    const exitAngleDeg = Vector2D.radToDeg(Math.atan(Math.abs(sOut)));

    return {
      elementId: this.id,
      elementType: this.type,
      t: hit.t,
      point: hit.point,
      normal: hit.normal,
      outgoingDirection: refractedDir,
      interactionKind: 'REFRACTION',
      newMediumRefractiveIndex: currentMediumN,
      angleOfIncidenceDeg: Number(incAngleDeg.toFixed(2)),
      angleOfExitDeg: Number(exitAngleDeg.toFixed(2)),
      criticalAngleDeg: null,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    return {
      id: this.id,
      type: this.type,
      center: this.opticalCenter.toJSON(),
      angleDeg: Number(this._principalAxisAngleDeg.toFixed(2)),
      parameters: {
        lensKind: this.lensKind,
        focalLength: this.focalLength,
        apertureHeight: this.apertureHeight,
      },
    };
  }
}

/**
 * 4. Kırıcı Blok & Üçgen Prizma (Snell Yasası ve Tam Yansıma)
 */
export class RefractivePolygon implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'REFRACTIVE_POLYGON';
  public center: Vector2D;
  public readonly refractiveIndex: number;
  public readonly shapeKind:
    | 'RECTANGULAR_BLOCK'
    | 'TRIANGULAR_PRISM'
    | 'SEMI_CYLINDER'
    | 'CUSTOM_POLYGON';
  private readonly localVertices: readonly Vector2D[];
  private _angleDeg: number;

  constructor(config: {
    id: string;
    center: IVector2D;
    refractiveIndex: number;
    vertices: readonly IVector2D[];
    angleDeg?: number;
    shapeKind?:
      | 'RECTANGULAR_BLOCK'
      | 'TRIANGULAR_PRISM'
      | 'SEMI_CYLINDER'
      | 'CUSTOM_POLYGON';
  }) {
    this.id = config.id;
    this.center = Vector2D.fromObject(config.center);
    this.refractiveIndex = config.refractiveIndex;
    this._angleDeg = config.angleDeg ?? 0;
    this.shapeKind = config.shapeKind ?? 'CUSTOM_POLYGON';
    this.localVertices = config.vertices.map((v) => Vector2D.fromObject(v));
  }

  public static createSemiCylinder(config: {
    id: string;
    center: IVector2D;
    radius: number;
    refractiveIndex: number;
    angleDeg?: number;
  }): RefractivePolygon {
    const verts: IVector2D[] = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI / 2 + (Math.PI * i) / steps;
      verts.push({
        x: Math.cos(a) * config.radius,
        y: Math.sin(a) * config.radius,
      });
    }
    return new RefractivePolygon({
      id: config.id,
      center: config.center,
      refractiveIndex: config.refractiveIndex,
      angleDeg: config.angleDeg ?? 0,
      shapeKind: 'SEMI_CYLINDER',
      vertices: verts,
    });
  }

  public static createRectangularBlock(config: {
    id: string;
    center: IVector2D;
    width: number;
    height: number;
    refractiveIndex: number;
    angleDeg?: number;
  }): RefractivePolygon {
    const hw = config.width / 2;
    const hh = config.height / 2;
    return new RefractivePolygon({
      id: config.id,
      center: config.center,
      refractiveIndex: config.refractiveIndex,
      angleDeg: config.angleDeg ?? 0,
      shapeKind: 'RECTANGULAR_BLOCK',
      vertices: [
        { x: -hw, y: -hh },
        { x: hw, y: -hh },
        { x: hw, y: hh },
        { x: -hw, y: hh },
      ],
    });
  }

  public static createPrism(config: {
    id: string;
    center: IVector2D;
    baseWidth: number;
    height: number;
    refractiveIndex: number;
    angleDeg?: number;
  }): RefractivePolygon {
    const hw = config.baseWidth / 2;
    const hh = config.height / 2;
    return new RefractivePolygon({
      id: config.id,
      center: config.center,
      refractiveIndex: config.refractiveIndex,
      angleDeg: config.angleDeg ?? 0,
      shapeKind: 'TRIANGULAR_PRISM',
      vertices: [
        { x: -hw, y: -hh },
        { x: hw, y: -hh },
        { x: 0, y: hh },
      ],
    });
  }

  public setAngleDeg(angleDeg: number): void {
    this._angleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._angleDeg;
  }

  public getWorldVertices(): Vector2D[] {
    const rad = Vector2D.degToRad(this._angleDeg);
    return this.localVertices.map((lv) => lv.rotate(rad).add(this.center));
  }

  public containsPoint(point: IVector2D): boolean {
    const verts = this.getWorldVertices();
    let inside = false;
    for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
      const xi = verts[i].x;
      const yi = verts[i].y;
      const xj = verts[j].x;
      const yj = verts[j].y;
      const intersect =
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi + 1e-15) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    _currentMediumN: number,
    ambientMediumN: number,
    minT: number = 1e-5,
    _rayColorHex?: string,
    rayWavelengthNm?: number
  ): IOpticalHit | null {
    const verts = this.getWorldVertices();
    let closestHit: { t: number; point: Vector2D; normal: Vector2D } | null =
      null;

    for (let i = 0; i < verts.length; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % verts.length];
      const hit = Vector2D.intersectRaySegment(rayOrigin, rayDir, a, b, minT);
      if (hit && (!closestHit || hit.t < closestHit.t)) {
        closestHit = { t: hit.t, point: hit.point, normal: hit.normal };
      }
    }

    if (!closestHit) return null;

    const incident = rayDir.normalize();
    const pointBefore = closestHit.point.sub(incident.scale(1e-4));
    const wasInside = this.containsPoint(pointBefore);

    // Cauchy dispersiyon yaklaşımı: kısa dalga boyu (mavi/mor) daha fazla kırılır
    const lambdaNm = rayWavelengthNm ?? 580;
    const dispersionShift = ((580 - lambdaNm) / 180) * 0.045;
    const effectiveMediumN = Math.max(1.02, this.refractiveIndex + dispersionShift);

    const n1 = wasInside ? effectiveMediumN : ambientMediumN;
    const n2 = wasInside ? ambientMediumN : effectiveMediumN;

    const refraction = incident.refract(closestHit.normal, n1, n2);
    const theta1Deg = Vector2D.radToDeg(refraction.theta1Rad);
    const criticalDeg =
      refraction.criticalAngleRad !== null
        ? Number(Vector2D.radToDeg(refraction.criticalAngleRad).toFixed(2))
        : null;

    if (refraction.totalInternalReflection || !refraction.refracted) {
      return {
        elementId: this.id,
        elementType: this.type,
        t: closestHit.t,
        point: closestHit.point,
        normal: closestHit.normal,
        outgoingDirection: refraction.reflected,
        interactionKind: 'TOTAL_INTERNAL_REFLECTION',
        newMediumRefractiveIndex: n1,
        angleOfIncidenceDeg: Number(theta1Deg.toFixed(2)),
        angleOfExitDeg: Number(theta1Deg.toFixed(2)),
        criticalAngleDeg: criticalDeg,
      };
    }

    const theta2Deg =
      refraction.theta2Rad !== null
        ? Vector2D.radToDeg(refraction.theta2Rad)
        : 0;

    return {
      elementId: this.id,
      elementType: this.type,
      t: closestHit.t,
      point: closestHit.point,
      normal: closestHit.normal,
      outgoingDirection: refraction.refracted,
      interactionKind: 'REFRACTION',
      newMediumRefractiveIndex: n2,
      angleOfIncidenceDeg: Number(theta1Deg.toFixed(2)),
      angleOfExitDeg: Number(theta2Deg.toFixed(2)),
      criticalAngleDeg: criticalDeg,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    return {
      id: this.id,
      type: this.type,
      center: this.center.toJSON(),
      angleDeg: Number(this._angleDeg.toFixed(2)),
      parameters: {
        shapeKind: this.shapeKind,
        refractiveIndex: this.refractiveIndex,
        vertices: this.getWorldVertices().map((v) => v.toJSON()),
      },
    };
  }
}

/**
 * 5. Saydam Işık Renk Filtresi (Kırmızı, Yeşil, Mavi, Sarı, Magenta, Cyan)
 */
export class ColorFilterElement implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'COLOR_FILTER';
  public center: Vector2D;
  public readonly filterColorHex: string;
  public readonly height: number;
  private _angleDeg: number;

  constructor(config: {
    id: string;
    center: IVector2D;
    filterColorHex: string;
    height?: number;
    angleDeg?: number;
  }) {
    this.id = config.id;
    this.center = Vector2D.fromObject(config.center);
    this.filterColorHex = config.filterColorHex.toUpperCase();
    this.height = config.height ?? 3.2;
    this._angleDeg = config.angleDeg ?? 90;
  }

  public setAngleDeg(angleDeg: number): void {
    this._angleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._angleDeg;
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    _ambientMediumN: number,
    minT: number = 1e-6,
    rayColorHex: string = '#FFFFFF'
  ): IOpticalHit | null {
    const tangent = Vector2D.fromDegrees(this._angleDeg);
    const half = tangent.scale(this.height / 2);
    const hit = Vector2D.intersectRaySegment(
      rayOrigin,
      rayDir,
      this.center.sub(half),
      this.center.add(half),
      minT
    );
    if (!hit) return null;

    const inColor = rayColorHex.toUpperCase();
    const filterHex = this.filterColorHex.toUpperCase();
    const isWhiteRay = inColor === '#FFFFFF' || inColor === '#F8FAFC';
    const isYellowRay = inColor === '#F59E0B' || inColor === '#EAB308' || inColor === '#FACC15';
    const isCyanRay = inColor === '#06B6D4' || inColor === '#22D3EE';
    const isMagentaRay = inColor === '#EC4899' || inColor === '#D946EF';

    const isRedFilter = filterHex === '#EF4444' || filterHex === '#DC2626';
    const isGreenFilter = filterHex === '#22C55E' || filterHex === '#16A34A';
    const isBlueFilter = filterHex === '#3B82F6' || filterHex === '#2563EB';
    const isYellowFilter = filterHex === '#EAB308' || filterHex === '#F59E0B';
    const isCyanFilter = filterHex === '#06B6D4';

    const canPass =
      isWhiteRay ||
      inColor === filterHex ||
      (isYellowRay && (isRedFilter || isGreenFilter || isYellowFilter)) ||
      (isCyanRay && (isGreenFilter || isBlueFilter || isCyanFilter)) ||
      (isMagentaRay && (isRedFilter || isBlueFilter)) ||
      (isYellowFilter && (isRedFilter || isGreenFilter || inColor === '#EF4444' || inColor === '#22C55E')) ||
      (isCyanFilter && (inColor === '#22C55E' || inColor === '#3B82F6'));

    return {
      elementId: this.id,
      elementType: this.type,
      t: hit.t,
      point: hit.point,
      normal: hit.normal,
      outgoingDirection: rayDir.normalize(),
      interactionKind: canPass ? 'COLOR_FILTER_PASS' : 'ABSORPTION',
      newMediumRefractiveIndex: currentMediumN,
      angleOfIncidenceDeg: 0,
      angleOfExitDeg: 0,
      criticalAngleDeg: null,
      filteredColorHex: canPass ? this.filterColorHex : undefined,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    return {
      id: this.id,
      type: this.type,
      center: this.center.toJSON(),
      angleDeg: this._angleDeg,
      parameters: {
        filterColorHex: this.filterColorHex,
        height: this.height,
      },
    };
  }
}

/**
 * 6. Opak Engel / Gölge Topu / Odak Perdesi
 */
export class OpaqueScreenElement implements IOpticalElement {
  public readonly id: string;
  public readonly type: OpticalElementType = 'OPAQUE_SCREEN';
  public center: Vector2D;
  public readonly height: number;
  public readonly slitMode: 'SOLID' | 'SINGLE_SLIT' | 'DOUBLE_SLIT';
  private _angleDeg: number;

  constructor(config: {
    id: string;
    center: IVector2D;
    height?: number;
    angleDeg?: number;
    slitMode?: 'SOLID' | 'SINGLE_SLIT' | 'DOUBLE_SLIT';
  }) {
    this.id = config.id;
    this.center = Vector2D.fromObject(config.center);
    this.height = config.height ?? 3.4;
    this.slitMode = config.slitMode ?? 'SOLID';
    this._angleDeg = config.angleDeg ?? 90;
  }

  public setAngleDeg(angleDeg: number): void {
    this._angleDeg = angleDeg;
  }

  public getAngleDeg(): number {
    return this._angleDeg;
  }

  public intersectRay(
    rayOrigin: Vector2D,
    rayDir: Vector2D,
    currentMediumN: number,
    _ambientMediumN: number,
    minT: number = 1e-6
  ): IOpticalHit | null {
    const tangent = Vector2D.fromDegrees(this._angleDeg);
    const half = tangent.scale(this.height / 2);
    const hit = Vector2D.intersectRaySegment(
      rayOrigin,
      rayDir,
      this.center.sub(half),
      this.center.add(half),
      minT
    );
    if (!hit) return null;

    // Tek yarık veya çift yarık modunda yarık boşluğundan geçen ışın soğurulmaz
    const offsetAlong = hit.point.sub(this.center).dot(tangent);
    if (this.slitMode === 'SINGLE_SLIT' && Math.abs(offsetAlong) < 0.28) {
      return null;
    }
    if (
      this.slitMode === 'DOUBLE_SLIT' &&
      (Math.abs(offsetAlong - 0.55) < 0.22 || Math.abs(offsetAlong + 0.55) < 0.22)
    ) {
      return null;
    }

    return {
      elementId: this.id,
      elementType: this.type,
      t: hit.t,
      point: hit.point,
      normal: hit.normal,
      outgoingDirection: Vector2D.zero(),
      interactionKind: 'ABSORPTION',
      newMediumRefractiveIndex: currentMediumN,
      angleOfIncidenceDeg: 0,
      angleOfExitDeg: 0,
      criticalAngleDeg: null,
    };
  }

  public toSnapshot(): IOpticalElementSnapshot {
    return {
      id: this.id,
      type: this.type,
      center: this.center.toJSON(),
      angleDeg: this._angleDeg,
      parameters: {
        height: this.height,
        slitMode: this.slitMode,
      },
    };
  }
}
