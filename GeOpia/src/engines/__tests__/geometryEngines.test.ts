import { describe, expect, it, vi } from 'vitest';
import {
  Solid3DAndNetEngine,
  PlaneGeometry2DEngine,
  BasicDesmosEngine,
  serializeSequence,
  setHapticHandler,
  type HapticEventType,
} from '../index';

describe('Solid3DAndNetEngine — 3B Katı Cisimler, Köşegenler & Menteşeli Açınım', () => {
  it('Küp (a=6) hacim, yüzey alanı, cisim/yüzey köşegeni ve düzlemsel açınımı doğru hesaplar', () => {
    const engine = new Solid3DAndNetEngine('cube', { a: 6 });
    const metrics = engine.computeMetrics();

    expect(metrics.baseArea).toBeCloseTo(36, 6);
    expect(metrics.lateralArea).toBeCloseTo(144, 6);
    expect(metrics.totalSurfaceArea).toBeCloseTo(216, 6);
    expect(metrics.volume).toBeCloseTo(216, 6);
    expect(metrics.spaceDiagonal?.exact).toBe('6√3');
    expect(metrics.spaceDiagonal?.value).toBeCloseTo(6 * Math.sqrt(3), 6);
    expect(metrics.faceDiagonal?.exact).toBe('6√2');
    expect(metrics.faceDiagonal?.value).toBeCloseTo(6 * Math.sqrt(2), 6);

    // Tam açınım (unfoldProgress = 1): tüm yüzlerin tüm köşeleri Y = 0 düzleminde olmalı
    engine.setUnfoldProgress(1);
    const unfoldedFaces = engine.evaluateFaces3D();
    expect(unfoldedFaces.length).toBe(6);
    for (const face of unfoldedFaces) {
      for (const v of face.vertices3D) {
        expect(Math.abs(v.y)).toBeLessThan(1e-6);
      }
    }
  });

  it('Dikdörtgenler Prizması (3-4-12) hacim, yüzey alanı, cisim köşegeni (13) ve tam açınım', () => {
    const engine = new Solid3DAndNetEngine('rectangular_prism', { a: 3, b: 4, c: 12 });
    const metrics = engine.computeMetrics();

    expect(metrics.volume).toBeCloseTo(144, 6);
    expect(metrics.totalSurfaceArea).toBeCloseTo(2 * (12 + 36 + 48), 6);
    expect(metrics.spaceDiagonal?.exact).toBe('13');
    expect(metrics.spaceDiagonal?.value).toBeCloseTo(13, 6);

    engine.setUnfoldProgress(1);
    for (const face of engine.evaluateFaces3D()) {
      for (const v of face.vertices3D) {
        expect(Math.abs(v.y)).toBeLessThan(1e-6);
      }
    }
  });

  it('Dik Dairesel Silindir (r=3, h=10) metrikleri ve düzlemsel açınımı (y=0)', () => {
    const engine = new Solid3DAndNetEngine('cylinder', { r: 3, h: 10 });
    const metrics = engine.computeMetrics();

    expect(metrics.baseArea).toBeCloseTo(9 * Math.PI, 6);
    expect(metrics.lateralArea).toBeCloseTo(60 * Math.PI, 6);
    expect(metrics.totalSurfaceArea).toBeCloseTo(78 * Math.PI, 6);
    expect(metrics.volume).toBeCloseTo(90 * Math.PI, 6);

    engine.setUnfoldProgress(1);
    const faces = engine.evaluateFaces3D();
    expect(faces.length).toBe(26); // alt + üst + 24 şerit
    for (const face of faces) {
      for (const v of face.vertices3D) {
        expect(Math.abs(v.y)).toBeLessThan(1e-5);
      }
    }
  });

  it('Dik Dairesel Koni (r=3, h=4) ana doğru (l=5), hacim, alan ve düzlemsel açınım', () => {
    const engine = new Solid3DAndNetEngine('cone', { r: 3, h: 4 });
    const metrics = engine.computeMetrics();

    expect(metrics.slantHeight).toBeCloseTo(5, 6);
    expect(metrics.baseArea).toBeCloseTo(9 * Math.PI, 6);
    expect(metrics.lateralArea).toBeCloseTo(15 * Math.PI, 6);
    expect(metrics.totalSurfaceArea).toBeCloseTo(24 * Math.PI, 6);
    expect(metrics.volume).toBeCloseTo(12 * Math.PI, 6);

    engine.setUnfoldProgress(1);
    for (const face of engine.evaluateFaces3D()) {
      for (const v of face.vertices3D) {
        expect(Math.abs(v.y)).toBeLessThan(1e-5);
      }
    }
  });

  it('Kare Dik Piramit yatay kesit düzlemi alanı ve haptic kancası', () => {
    const hapticEvents: HapticEventType[] = [];
    const spy = vi.fn((type: HapticEventType) => hapticEvents.push(type));
    setHapticHandler(spy);

    const engine = new Solid3DAndNetEngine('square_pyramid', { a: 6, h: 4 });
    engine.setToggles({
      showSlantHeight: true,
      crossSection: { enabled: true, orientation: 'horizontal', position: 0.5 },
    });

    const snapshot = engine.renderSnapshot();
    expect(snapshot.metrics.slantHeight).toBeCloseTo(5, 6);
    expect(snapshot.metrics.volume).toBeCloseTo(48, 6);
    expect(snapshot.crossSection).not.toBeNull();
    // Yükseklik ortasındaki kare kesit kenarı 6 * 0.5 = 3, alanı 9
    expect(snapshot.crossSection!.area).toBeCloseTo(9, 6);

    engine.setUnfoldProgress(1);
    expect(hapticEvents).toContain('fold');
    setHapticHandler(null);
  });

  it('Küre düzlemsel açılamaz (kilitli) ve Silindir/Koni tek parça gerçek açınım üretir', () => {
    const sphere = new Solid3DAndNetEngine('sphere', { r: 4 });
    expect(sphere.isDevelopable()).toBe(false);
    sphere.setUnfoldProgress(1);
    expect(sphere.getUnfoldProgress()).toBe(0);
    expect(sphere.renderSnapshot().curvedData?.kind).toBe('sphere_3d');

    const cyl = new Solid3DAndNetEngine('cylinder', { r: 3, h: 6 });
    expect(cyl.renderSnapshot().curvedData?.kind).toBe('cylinder_3d');
    cyl.setUnfoldProgress(1);
    expect(cyl.renderSnapshot().curvedData?.kind).toBe('cylinder_net');

    const cone = new Solid3DAndNetEngine('cone', { r: 3, h: 4 });
    expect(cone.renderSnapshot().curvedData?.kind).toBe('cone_3d');
    cone.setUnfoldProgress(1);
    const coneNet = cone.renderSnapshot().curvedData;
    expect(coneNet?.kind).toBe('cone_net');
    if (coneNet?.kind === 'cone_net') {
      // r=3, l=5 => alpha = 360 * 3 / 5 = 216°
      expect(coneNet.sectorAngleDeg).toBeCloseTo(216, 4);
      expect(coneNet.slantLength).toBeCloseTo(5, 6);
    }
  });
});

describe('PlaneGeometry2DEngine — 2B Parametrik Şekil İnşası & Yardımcı Elemanlar', () => {
  it('5-12-13 dik üçgen inşası, alan/çevre, ağırlık merkezi (G) 2:1 oranı ve özel merkezler', () => {
    const engine = new PlaneGeometry2DEngine();
    const tri = engine.constructTriangle({ mode: 'RIGHT', legA: 5, hypotenuse: 13 });
    const metrics = engine.computeMetrics(tri);

    const sortedSides = [...metrics.sideLengths].sort((a, b) => a - b);
    expect(sortedSides[0]).toBeCloseTo(5, 6);
    expect(sortedSides[1]).toBeCloseTo(12, 6);
    expect(sortedSides[2]).toBeCloseTo(13, 6);
    expect(metrics.perimeter).toBeCloseTo(30, 6);
    expect(metrics.area).toBeCloseTo(30, 6);
    expect(metrics.interiorAnglesDeg.some((ang) => Math.abs(ang - 90) < 1e-6)).toBe(true);

    // Tüm yardımcı elemanları aç
    engine.setShapeToggles(tri.id, {
      diagonals: true,
      medians: true,
      angleBisectors: true,
      altitudes: true,
      perpendicularBisectors: true,
      midsegment: true,
    });

    const aux = engine.computeAuxiliaryElements(tri);
    expect(aux.diagonals?.count).toBe(0);

    // Ağırlık merkezi G: her kenarortayda 2:1 oranı
    expect(aux.medians).not.toBeNull();
    expect(aux.medians!.items.length).toBe(3);
    for (const m of aux.medians!.items) {
      expect(m.ratio).toBeCloseTo(2, 6);
      expect(m.vertexToG).toBeCloseTo(2 * m.gToMidpoint, 6);
    }

    // 5-12-13 dik üçgende iç teğet çember yarıçapı r = (5+12-13)/2 = 2
    expect(aux.angleBisectors?.inradius).toBeCloseTo(2, 6);

    // 5-12-13 dik üçgende çevrel çember yarıçapı R = 13/2 = 6.5
    expect(aux.perpendicularBisectors?.circumradius).toBeCloseTo(6.5, 6);

    // Orta taban uzunluğu tabanın yarısı
    expect(aux.midsegment?.ratioToBase).toBeCloseTo(0.5, 6);
  });

  it('Üçgen eşitsizliği sağlanmayan kenarlarda hata fırlatır', () => {
    const engine = new PlaneGeometry2DEngine();
    expect(() =>
      engine.constructTriangle({ mode: 'SSS', a: 2, b: 3, c: 10 })
    ).toThrow();
  });

  it('Düzgün altıgen köşegen sayısı 9 ve köşegen çizgileri eksiksiz', () => {
    const engine = new PlaneGeometry2DEngine();
    const hex = engine.constructRegularPolygon(6, { sideLength: 4 });
    engine.setShapeToggles(hex.id, { diagonals: true });

    const aux = engine.computeAuxiliaryElements(hex);
    expect(aux.diagonals?.count).toBe(9);
    expect(aux.diagonals?.segments.length).toBe(9);

    const metrics = engine.computeMetrics(hex);
    expect(metrics.perimeter).toBeCloseTo(24, 6);
    expect(metrics.area).toBeCloseTo(((3 * Math.sqrt(3)) / 2) * 16, 6);
  });

  it('Geniş açılı üçgende dışarı uzanan yükseklik uzantısını hesaplar', () => {
    const engine = new PlaneGeometry2DEngine();
    const obtuse = engine.constructTriangle({ mode: 'SAS', a: 6, b: 6, angleDeg: 120 });
    engine.setShapeToggles(obtuse.id, { altitudes: true });
    const aux = engine.computeAuxiliaryElements(obtuse);

    expect(aux.altitudes).not.toBeNull();
    const outsideAltitudes = aux.altitudes!.items.filter((a) => a.isFootOutsideEdge);
    expect(outsideAltitudes.length).toBe(2);
    expect(outsideAltitudes[0].extensionSegment).not.toBeNull();
  });

  it('Köşe sürüklendiğinde başlık dinamik güncellenir ve özel dörtgen/çokgenleri tanır', () => {
    const engine = new PlaneGeometry2DEngine();
    const tri = engine.constructTriangle({ mode: 'SSS', a: 5, b: 12, c: 13 });
    expect(engine.classifyShapeName(tri)).toBe('Dik Üçgen');

    engine.moveVertex(tri.id, 2, { x: 1, y: 4 });
    expect(tri.name).not.toContain('5-12-13');

    expect(engine.classifyShapeName(engine.constructSquare(5))).toBe('Kare');
    expect(engine.classifyShapeName(engine.constructRectangle(8, 5))).toBe('Dikdörtgen');
    expect(engine.classifyShapeName(engine.constructRhombus(6, 60))).toBe('Eşkenar Dörtgen');
    expect(engine.classifyShapeName(engine.constructParallelogram(8, 5, 60))).toBe('Paralelkenar');
    expect(engine.classifyShapeName(engine.constructTrapezoid(10, 6, 4))).toBe('İkizkenar Yamuk');
    expect(engine.classifyShapeName(engine.constructRegularPolygon(6, { radius: 5 }))).toBe(
      'Düzgün Altıgen'
    );

    const hex16 = engine.constructRegularPolygon(16, { radius: 5 });
    expect(hex16.vertices.length).toBe(16);
    expect(engine.classifyShapeName(hex16)).toBe('Düzgün 16-gen');

    // Çizilemez üçgen uyarısı kontrolü
    expect(() => engine.constructTriangle({ mode: 'SSS', a: 2, b: 3, c: 10 })).toThrow(
      /çizilemez/i
    );
    expect(() =>
      engine.constructTriangle({ mode: 'ASA', side: 6, angleADeg: 100, angleBDeg: 90 })
    ).toThrow(/çizilemez/i);
  });
});

describe('BasicDesmosEngine — Kutu Bloklu AST, İmleç Navigasyonu & Grafik Analizi', () => {
  it('Kök içine yazıp exitCurrentContainer ("Dışarı Çık ➔") ile dışarı çıkınca ifade doğru ayrışır', () => {
    const engine = new BasicDesmosEngine();
    const fn = engine.addFunction('=');

    // √(x) + 2 inşa et
    engine.insertBlock(fn.id, { type: 'sqrt' }); // İmleç otomatik radicand içinde
    engine.insertBlock(fn.id, { type: 'variable', name: 'x' });
    expect(fn.cursor.steps.length).toBe(1);

    const exited = engine.exitCurrentContainer(fn.id);
    expect(exited).toBe(true);
    expect(fn.cursor.steps.length).toBe(0);

    engine.insertBlock(fn.id, { type: 'operator', op: '+' });
    engine.insertBlock(fn.id, { type: 'number', value: '2' });

    expect(serializeSequence(fn.root)).toBe('√(x)+2');
    // f(4) = √4 + 2 = 4 (imleç tuzağı olsaydı √(4+2) = √6 olurdu)
    expect(engine.evaluate(fn.id, 4)).toBeCloseTo(4, 6);
    expect(engine.evaluate(fn.id, 9)).toBeCloseTo(5, 6);
  });

  it('1/x fonksiyonunda x=0 asimptot kopmasını yakalar ve dikey sıçrama çizgisi çizmez', () => {
    const engine = new BasicDesmosEngine();
    const fn = engine.addFunction('=');

    // 1 / x (FractionNode ile)
    engine.insertBlock(fn.id, { type: 'fraction' }); // imleç num içinde
    engine.insertBlock(fn.id, { type: 'number', value: '1' });
    engine.stepRight(fn.id); // den içine geç
    engine.insertBlock(fn.id, { type: 'variable', name: 'x' });
    engine.exitCurrentContainer(fn.id);

    const sampled = engine.sampleFunction(fn.id, -5, 5, -10, 10, 401);
    expect(sampled.hasDiscontinuity).toBe(true);
    // x < 0 ve x > 0 olmak üzere 2 ayrı sürekli kol olmalı
    expect(sampled.polylines.length).toBe(2);
    expect(sampled.polylines[0].every((p) => p.x < 0)).toBe(true);
    expect(sampled.polylines[1].every((p) => p.x > 0)).toBe(true);

    // Asimptot noktası kök olarak raporlanmamalı
    const critical = engine.findCriticalPoints(fn.id, -5, 5);
    expect(critical.roots.length).toBe(0);
    expect(critical.yIntercept).toBeNull();
  });

  it('x² - 4 köklerini (-2, +2), tepe noktasını (0, -4) ve y = x - 2 ile kesişimlerini bulur', () => {
    const engine = new BasicDesmosEngine();

    // f1(x) = x^2 - 4
    const f1 = engine.addFunction('=');
    engine.insertBlock(f1.id, { type: 'power' }); // base içinde
    engine.insertBlock(f1.id, { type: 'variable', name: 'x' });
    engine.stepRight(f1.id); // exp içinde
    engine.insertBlock(f1.id, { type: 'number', value: '2' });
    engine.exitCurrentContainer(f1.id);
    engine.insertBlock(f1.id, { type: 'operator', op: '-' });
    engine.insertBlock(f1.id, { type: 'number', value: '4' });

    const critical = engine.findCriticalPoints(f1.id, -5, 5);
    const rootXs = critical.roots.map((r) => r.x).sort((a, b) => a - b);
    expect(rootXs.length).toBe(2);
    expect(rootXs[0]).toBeCloseTo(-2, 5);
    expect(rootXs[1]).toBeCloseTo(2, 5);

    expect(critical.yIntercept?.x).toBe(0);
    expect(critical.yIntercept?.y).toBeCloseTo(-4, 6);
    expect(critical.localMinima.length).toBe(1);
    expect(critical.localMinima[0].x).toBeCloseTo(0, 4);
    expect(critical.localMinima[0].y).toBeCloseTo(-4, 5);

    // f2(x) = x - 2
    const f2 = engine.addFunction('=');
    engine.insertBlock(f2.id, { type: 'variable', name: 'x' });
    engine.insertBlock(f2.id, { type: 'operator', op: '-' });
    engine.insertBlock(f2.id, { type: 'number', value: '2' });

    // x^2 - 4 = x - 2  =>  x^2 - x - 2 = 0  =>  x = -1 (y=-3) ve x = 2 (y=0)
    const intersections = engine
      .findIntersections(f1.id, f2.id, -5, 5)
      .sort((a, b) => a.x - b.x);
    expect(intersections.length).toBe(2);
    expect(intersections[0].x).toBeCloseTo(-1, 5);
    expect(intersections[0].y).toBeCloseTo(-3, 5);
    expect(intersections[1].x).toBeCloseTo(2, 5);
    expect(intersections[1].y).toBeCloseTo(0, 5);
  });

  it('Parametre sürgüsü ve eşitsizlik (y > a·x) yön bilgisini doğru hesaplar', () => {
    const engine = new BasicDesmosEngine();
    engine.setParameter('a', 3);
    const fn = engine.addFunction('>');
    engine.insertBlock(fn.id, { type: 'parameter', name: 'a' });
    engine.insertBlock(fn.id, { type: 'variable', name: 'x' });

    expect(engine.evaluate(fn.id, 4)).toBeCloseTo(12, 6);
    engine.setParameter('a', -2);
    expect(engine.evaluate(fn.id, 4)).toBeCloseTo(-8, 6);

    const sampled = engine.sampleFunction(fn.id, -5, 5, -10, 10, 100);
    expect(sampled.shadeDirection).toBe('above');
    expect(sampled.isStrictInequality).toBe(true);
  });
});
