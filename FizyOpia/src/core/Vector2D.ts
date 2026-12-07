/**
 * @file Vector2D.ts
 * @description Analitik 2D Vektör Matematiği, Optik Yansıma/Kırılma (Snell Yasası)
 * ve Kesişim Algoritmaları Çekirdeği.
 * Sıfır dış bağımlılık, ders kitabı kesinliğinde (analitik) hesaplama.
 */

export interface IVector2D {
  readonly x: number;
  readonly y: number;
}

export interface IBoundingBox {
  readonly min: IVector2D;
  readonly max: IVector2D;
}

export interface IRefractionResult {
  /** Kırılan ışının birim yön vektörü (Tam yansıma durumunda null) */
  readonly refracted: Vector2D | null;
  /** Tam yansıma (Total Internal Reflection) gerçekleştiyse yansıyan birim vektör */
  readonly reflected: Vector2D;
  /** Tam yansıma gerçekleşti mi? */
  readonly totalInternalReflection: boolean;
  /** Gelme açısı (Radyan) */
  readonly theta1Rad: number;
  /** Kırılma açısı (Radyan, tam yansımada null) */
  readonly theta2Rad: number | null;
  /** Sınır açısı (Radyan, yalnızca n1 > n2 ise tanımlı) */
  readonly criticalAngleRad: number | null;
}

export interface IRaySegmentHit {
  /** Işın başlangıcından kesişim noktasına olan parametrik mesafe (t > 0) */
  readonly t: number;
  /** Doğru parçası üzerindeki normalize konum parametresi (0 <= u <= 1) */
  readonly u: number;
  /** Kesişim noktası koordinatı */
  readonly point: Vector2D;
  /** Gelen ışına doğru yönlendirilmiş birim yüzey normali */
  readonly normal: Vector2D;
}

const EPSILON = 1e-10;

export class Vector2D implements IVector2D {
  public readonly x: number;
  public readonly y: number;

  constructor(x: number = 0, y: number = 0) {
    // -0.0 durumlarını temizleyerek temiz JSON çıktısı sağla
    this.x = Math.abs(x) < 1e-15 ? 0 : x;
    this.y = Math.abs(y) < 1e-15 ? 0 : y;
  }

  public static zero(): Vector2D {
    return new Vector2D(0, 0);
  }

  public static fromObject(v: IVector2D): Vector2D {
    return new Vector2D(v.x, v.y);
  }

  public static fromAngle(angleRad: number, length: number = 1): Vector2D {
    return new Vector2D(Math.cos(angleRad) * length, Math.sin(angleRad) * length);
  }

  public static fromDegrees(angleDeg: number, length: number = 1): Vector2D {
    return Vector2D.fromAngle(Vector2D.degToRad(angleDeg), length);
  }

  public static degToRad(degrees: number): number {
    return (degrees * Math.PI) / 180;
  }

  public static radToDeg(radians: number): number {
    return (radians * 180) / Math.PI;
  }

  /** Vektör toplama: this + v */
  public add(v: IVector2D): Vector2D {
    return new Vector2D(this.x + v.x, this.y + v.y);
  }

  /** Vektör çıkarma: this - v */
  public sub(v: IVector2D): Vector2D {
    return new Vector2D(this.x - v.x, this.y - v.y);
  }

  /** Skaler ile çarpma: this * s */
  public scale(scalar: number): Vector2D {
    return new Vector2D(this.x * scalar, this.y * scalar);
  }

  /** Skaler ile bölme: this / s */
  public div(scalar: number): Vector2D {
    if (Math.abs(scalar) < EPSILON) {
      throw new Error('Vector2D.div: Sıfıra bölme hatası (Division by zero).');
    }
    return new Vector2D(this.x / scalar, this.y / scalar);
  }

  /** Ters vektör: -this */
  public negate(): Vector2D {
    return new Vector2D(-this.x, -this.y);
  }

  /** Skaler (Nokta / İç) Çarpım: x1*x2 + y1*y2 */
  public dot(v: IVector2D): number {
    return this.x * v.x + this.y * v.y;
  }

  /** 2B Vektörel (Dış) Çarpım z-bileşeni: x1*y2 - y1*x2 */
  public cross(v: IVector2D): number {
    return this.x * v.y - this.y * v.x;
  }

  /** Vektör uzunluğunun karesi: |v|^2 */
  public magnitudeSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  /** Vektör uzunluğu (Norm / Büyüklük): |v| */
  public magnitude(): number {
    return Math.hypot(this.x, this.y);
  }

  /** İki nokta arasındaki Öklid mesafesi */
  public distanceTo(v: IVector2D): number {
    return Math.hypot(this.x - v.x, this.y - v.y);
  }

  /** Birim vektöre dönüştürme (Normalize) */
  public normalize(): Vector2D {
    const mag = this.magnitude();
    if (mag < EPSILON) {
      return new Vector2D(0, 0);
    }
    return new Vector2D(this.x / mag, this.y / mag);
  }

  /** Vektörü orijin etrafında radyan cinsinden döndürür (Saat yönünün tersi +) */
  public rotate(angleRad: number): Vector2D {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    return new Vector2D(
      this.x * cos - this.y * sin,
      this.x * sin + this.y * cos
    );
  }

  /** Vektörü orijin etrafında derece cinsinden döndürür */
  public rotateDegrees(angleDeg: number): Vector2D {
    return this.rotate(Vector2D.degToRad(angleDeg));
  }

  /** Vektörü belirli bir pivot noktası etrafında radyan cinsinden döndürür */
  public rotateAround(pivot: IVector2D, angleRad: number): Vector2D {
    return this.sub(pivot).rotate(angleRad).add(pivot);
  }

  /** Sol dikey (normal) vektör: (-y, x) */
  public perpendicular(): Vector2D {
    return new Vector2D(-this.y, this.x);
  }

  /** Vektörün +X ekseni ile yaptığı açı [-PI, PI] */
  public angle(): number {
    return Math.atan2(this.y, this.x);
  }

  /** İki vektör arasındaki dar açı [0, PI] */
  public angleBetween(v: IVector2D): number {
    const magProduct = this.magnitude() * Math.hypot(v.x, v.y);
    if (magProduct < EPSILON) {
      return 0;
    }
    const cosTheta = Math.max(-1, Math.min(1, this.dot(v) / magProduct));
    return Math.acos(cosTheta);
  }

  /** Bu vektörün hedef eksen üzerindeki izdüşümü */
  public projectOnto(axis: IVector2D): Vector2D {
    const axisVec = Vector2D.fromObject(axis);
    const lenSq = axisVec.magnitudeSq();
    if (lenSq < EPSILON) {
      return Vector2D.zero();
    }
    return axisVec.scale(this.dot(axisVec) / lenSq);
  }

  /**
   * Analitik Yansıma Yasası:
   * R = I - 2 * (I . N) * N
   * @param normal Yüzey normal vektörü (otomatik normalize edilir)
   */
  public reflect(normal: IVector2D): Vector2D {
    const n = Vector2D.fromObject(normal).normalize();
    const dotIN = this.dot(n);
    return this.sub(n.scale(2 * dotIN));
  }

  /**
   * Analitik Kırılma Yasası (Snell Yasası: n1 * sin(theta1) = n2 * sin(theta2))
   * ve Tam Yansıma (Total Internal Reflection) Hesabı.
   * @param normal Yüzey normali (gelen ışına karşı yönlendirilmiş veya herhangi bir yönde; içeride düzeltilir)
   * @param n1 Gelinen ortamın kırıcılık indisi
   * @param n2 Geçilen ortamın kırıcılık indisi
   */
  public refract(normal: IVector2D, n1: number, n2: number): IRefractionResult {
    const incident = this.normalize();
    let n = Vector2D.fromObject(normal).normalize();

    // Normalin gelen ışına karşı (dot(I, N) < 0) olduğundan emin ol
    let cosTheta1 = -incident.dot(n);
    if (cosTheta1 < 0) {
      n = n.negate();
      cosTheta1 = -incident.dot(n);
    }
    cosTheta1 = Math.min(1, Math.max(0, cosTheta1));

    const theta1Rad = Math.acos(cosTheta1);
    const reflected = incident.reflect(n).normalize();

    // Sınır açısı hesabı: yalnızca çok kırıcı ortamdan az kırıcı ortama geçerken (n1 > n2)
    const criticalAngleRad =
      n1 > n2 ? Math.asin(Math.min(1, n2 / n1)) : null;

    const eta = n1 / n2;
    const sin2Theta1 = Math.max(0, 1 - cosTheta1 * cosTheta1);
    const sin2Theta2 = eta * eta * sin2Theta1;

    // Tam Yansıma (Total Internal Reflection) kontrolü: sin(theta2) > 1 (veya sınır açısı aşımı)
    if (sin2Theta2 > 1.0 + 1e-12) {
      return {
        refracted: null,
        reflected,
        totalInternalReflection: true,
        theta1Rad,
        theta2Rad: null,
        criticalAngleRad,
      };
    }

    const clampedSin2Theta2 = Math.min(1, Math.max(0, sin2Theta2));
    const cosTheta2 = Math.sqrt(1 - clampedSin2Theta2);
    const theta2Rad = Math.asin(Math.sqrt(clampedSin2Theta2));

    // Vektörel Snell Formülü: T = eta * I + (eta * cos(theta1) - cos(theta2)) * N
    const refracted = incident
      .scale(eta)
      .add(n.scale(eta * cosTheta1 - cosTheta2))
      .normalize();

    return {
      refracted,
      reflected,
      totalInternalReflection: false,
      theta1Rad,
      theta2Rad,
      criticalAngleRad,
    };
  }

  /** Vektör bileşenlerini belirli bir ondalık basamağa yuvarlar */
  public round(decimals: number = 6): Vector2D {
    const factor = Math.pow(10, decimals);
    return new Vector2D(
      Math.round(this.x * factor) / factor,
      Math.round(this.y * factor) / factor
    );
  }

  public equals(v: IVector2D, tolerance: number = 1e-9): boolean {
    return (
      Math.abs(this.x - v.x) <= tolerance &&
      Math.abs(this.y - v.y) <= tolerance
    );
  }

  public toJSON(): IVector2D {
    return {
      x: Number(this.x.toFixed(6)),
      y: Number(this.y.toFixed(6)),
    };
  }

  /**
   * Analitik Işın - Doğru Parçası Kesişimi:
   * O + t * D = A + u * (B - A)
   * t >= minT ve 0 <= u <= 1 koşulunu sağlayan kesişimi döndürür.
   */
  public static intersectRaySegment(
    rayOrigin: IVector2D,
    rayDir: IVector2D,
    segA: IVector2D,
    segB: IVector2D,
    minT: number = 1e-6
  ): IRaySegmentHit | null {
    const origin = Vector2D.fromObject(rayOrigin);
    const dir = Vector2D.fromObject(rayDir).normalize();
    const a = Vector2D.fromObject(segA);
    const b = Vector2D.fromObject(segB);

    const segVec = b.sub(a);
    const denom = dir.cross(segVec);

    // Işın ve doğru parçası paralel ise kesişim yok
    if (Math.abs(denom) < EPSILON) {
      return null;
    }

    const originToA = a.sub(origin);
    const t = originToA.cross(segVec) / denom;
    const u = originToA.cross(dir) / denom;

    if (t >= minT && u >= -1e-9 && u <= 1 + 1e-9) {
      const point = origin.add(dir.scale(t));
      let normal = segVec.perpendicular().normalize();
      if (normal.dot(dir) > 0) {
        normal = normal.negate();
      }
      return {
        t,
        u: Math.max(0, Math.min(1, u)),
        point,
        normal,
      };
    }

    return null;
  }

  /**
   * Doğru parçası (P1 -> P2) ile Eksen Hizalı Sınırlayıcı Kutu (AABB) kesişim testi
   * (Liang-Barsky / Slab algoritması).
   */
  public static intersectSegmentAABB(
    p1: IVector2D,
    p2: IVector2D,
    box: IBoundingBox
  ): { intersects: boolean; entryPoint: Vector2D | null } {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;

    let tMin = 0;
    let tMax = 1;

    // X slab
    if (Math.abs(dx) < EPSILON) {
      if (p1.x < box.min.x || p1.x > box.max.x) {
        return { intersects: false, entryPoint: null };
      }
    } else {
      const invDx = 1 / dx;
      let t1 = (box.min.x - p1.x) * invDx;
      let t2 = (box.max.x - p1.x) * invDx;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) {
        return { intersects: false, entryPoint: null };
      }
    }

    // Y slab
    if (Math.abs(dy) < EPSILON) {
      if (p1.y < box.min.y || p1.y > box.max.y) {
        return { intersects: false, entryPoint: null };
      }
    } else {
      const invDy = 1 / dy;
      let t1 = (box.min.y - p1.y) * invDy;
      let t2 = (box.max.y - p1.y) * invDy;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) {
        return { intersects: false, entryPoint: null };
      }
    }

    const entryPoint = new Vector2D(p1.x + tMin * dx, p1.y + tMin * dy);
    return { intersects: true, entryPoint };
  }

  /** İki Eksen Hizalı Sınırlayıcı Kutunun (AABB) çakışma testi */
  public static aabbOverlap(a: IBoundingBox, b: IBoundingBox): boolean {
    return (
      a.min.x <= b.max.x &&
      a.max.x >= b.min.x &&
      a.min.y <= b.max.y &&
      a.max.y >= b.min.y
    );
  }
}
