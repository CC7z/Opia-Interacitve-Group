import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoPerfSettings } from '../../engines/performanceGovernor';
import {
 PlaneGeometry2DEngine,
 intersectLines2D,
 dist2D,
 type AuxiliaryToggles,
 type FreehandElement,
 type GeometryShape2D,
 type Point2D,
} from '../../engines/PlaneGeometry2DEngine';
import type { ThemeMode } from '../useTheme';

interface Plane2DRendererProps {
 showMeasurements: boolean;
 clearSignal: number;
 theme: ThemeMode;
 perf: GeoPerfSettings & { recordFrame: (ms: number) => void };
}

type SolverMode = 'SSS' | 'SAS' | 'ASA';
type QuadBuilderKind = 'rectangle' | 'square' | 'parallelogram' | 'rhombus' | 'trapezoid';
type BoardTool = 'select' | 'pen' | 'eraser' | 'segment' | 'parallel_line' | 'perpendicular_line' | 'angle';

const SOLVER_MODES: Array<{ id: SolverMode; short: string; full: string }> = [
 { id: 'SSS', short: 'K + K + K', full: 'Kenar + Kenar + Kenar' },
 { id: 'SAS', short: 'K + A + K', full: 'Kenar + Açı + Kenar' },
 { id: 'ASA', short: 'A + K + A', full: 'Açı + Kenar + Açı' },
];

const QUAD_OPTIONS: Array<{ id: QuadBuilderKind; label: string }> = [
 { id: 'rectangle', label: 'Dikdörtgen' },
 { id: 'square', label: 'Kare' },
 { id: 'parallelogram', label: 'Paralelkenar' },
 { id: 'rhombus', label: 'Eşkenar Dörtgen' },
 { id: 'trapezoid', label: 'Yamuk' },
];

const PEN_COLORS = [
 '#000000', '#64748b', '#ef4444', '#f97316',
 '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6',
 '#ec4899', '#1e293b', '#dc2626', '#ea580c',
 '#d97706', '#059669', '#2563eb', '#7c3aed',
];

export function Plane2DRenderer({
 showMeasurements,
 clearSignal,
 theme,
 perf,
}: Plane2DRendererProps): React.ReactElement {
 const engineRef = useRef<PlaneGeometry2DEngine>(new PlaneGeometry2DEngine());
 const containerRef = useRef<HTMLDivElement | null>(null);
 const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
 const fileInputRef = useRef<HTMLInputElement | null>(null);
 const moveRafRef = useRef<number | null>(null);
 const latestPointerRef = useRef<{ sx: number; sy: number; cx: number; cy: number }>({
 sx: 0,
 sy: 0,
 cx: 0,
 cy: 0,
 });

 const dragRef = useRef<{
 type: 'none' | 'vertex' | 'pan' | 'draw';
 pointerId: number;
 shapeId?: string;
 vertexIndex?: number;
 lastX: number;
 lastY: number;
 }>({ type: 'none', pointerId: -1, lastX: 0, lastY: 0 });

 const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>({
 w: 1200,
 h: 800,
 });
 const [viewOffset, setViewOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
 const [pixelsPerUnit, setPixelsPerUnit] = useState<number>(38);
 const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

 const [polySides, setPolySides] = useState<number>(3);
 const [builderTab, setBuilderTab] = useState<'triangle' | 'quad'>('triangle');
 const [solverMode, setSolverMode] = useState<SolverMode>('SSS');
 const [v1, setV1] = useState<string>('5');
 const [v2, setV2] = useState<string>('12');
 const [v3, setV3] = useState<string>('13');
 const [quadKind, setQuadKind] = useState<QuadBuilderKind>('rectangle');
 const [q1, setQ1] = useState<string>('8');
 const [q2, setQ2] = useState<string>('5');
 const [q3, setQ3] = useState<string>('60');
 const [errorMsg, setErrorMsg] = useState<string | null>(null);

 const [boardTool, setBoardTool] = useState<BoardTool>('select');
 const [penColor, setPenColor] = useState<string>('#000000');
 const [penSize, setPenSize] = useState<number>(4);
 const [bgPhotoUrl, setBgPhotoUrl] = useState<string | null>(null);
 const [pendingPoints, setPendingPoints] = useState<Point2D[]>([]);

  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [, setVersion] = useState<number>(0);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; ppu: number } | null>(null);

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

 const bump = useCallback(() => setVersion((v) => v + 1), []);

 const focusOnShape = useCallback(
 (shape: GeometryShape2D, sizeW: number, sizeH: number) => {
 if (shape.vertices.length === 0) return;
 let minX = Infinity;
 let maxX = -Infinity;
 let minY = Infinity;
 let maxY = -Infinity;
 for (const p of shape.vertices) {
 if (p.x < minX) minX = p.x;
 if (p.x > maxX) maxX = p.x;
 if (p.y < minY) minY = p.y;
 if (p.y > maxY) maxY = p.y;
 }
 const w = Math.max(1, maxX - minX);
 const h = Math.max(1, maxY - minY);
 const cx = (minX + maxX) / 2;
 const cy = (minY + maxY) / 2;
 const scale = Math.min((sizeW - 260) / w, (sizeH - 260) / h);
 const clampedScale = Math.max(16, Math.min(68, scale));
 setPixelsPerUnit(clampedScale);
 setViewOffset({ x: -cx * clampedScale, y: cy * clampedScale });
 },
 []
 );

 useEffect(() => {
 const eng = engineRef.current;
 if (eng.getShapes().length === 0) {
 const tri = eng.constructTriangle({ mode: 'SSS', a: 5, b: 12, c: 13 });
 tri.name = eng.classifyShapeName(tri);
 setSelectedShapeId(tri.id);
 bump();
 }
 }, [bump]);

 useEffect(() => {
 const el = containerRef.current;
 if (!el) return;
 const update = (w: number, h: number) => {
 if (w < 50 || h < 50) return;
 setCanvasSize({ w, h });
 const dcan = drawCanvasRef.current;
 if (dcan && (dcan.width !== Math.round(w) || dcan.height !== Math.round(h))) {
 const snapshot = document.createElement('canvas');
 snapshot.width = dcan.width;
 snapshot.height = dcan.height;
 const sctx = snapshot.getContext('2d');
 if (sctx && dcan.width > 0 && dcan.height > 0) {
 sctx.drawImage(dcan, 0, 0);
 }
 dcan.width = Math.round(w);
 dcan.height = Math.round(h);
 const ctx = dcan.getContext('2d');
 if (ctx && snapshot.width > 0 && snapshot.height > 0) {
 ctx.drawImage(snapshot, 0, 0);
 }
 }
 };
 const rect = el.getBoundingClientRect();
 update(rect.width, rect.height);
 let resizeTimer: number | null = null;
 const obs = new ResizeObserver((entries) => {
 const last = entries[entries.length - 1];
 if (!last) return;
 if (resizeTimer !== null) window.clearTimeout(resizeTimer);
 const { width, height } = last.contentRect;
 resizeTimer = window.setTimeout(() => update(width, height), 80);
 });
 obs.observe(el);
 return () => {
 if (resizeTimer !== null) window.clearTimeout(resizeTimer);
 obs.disconnect();
 };
 }, []);

 useEffect(() => {
 if (clearSignal === 0) return;
 const eng = engineRef.current;
 eng.clearAll();
 const tri = eng.constructRegularPolygon(3, { radius: 5 });
 tri.name = eng.classifyShapeName(tri);
 setSelectedShapeId(tri.id);
 setPolySides(3);
 setPendingPoints([]);
 setErrorMsg(null);
 setBgPhotoUrl(null);
 setViewOffset({ x: 0, y: 0 });
 setPixelsPerUnit(42);
 const dcan = drawCanvasRef.current;
 if (dcan) {
 dcan.getContext('2d')?.clearRect(0, 0, dcan.width, dcan.height);
 }
 bump();
 }, [clearSignal, bump]);

 const worldToScreen = useCallback(
 (p: Point2D): Point2D => ({
 x: canvasSize.w / 2 + viewOffset.x + p.x * pixelsPerUnit,
 y: canvasSize.h / 2 + viewOffset.y - p.y * pixelsPerUnit,
 }),
 [canvasSize, viewOffset, pixelsPerUnit]
 );

 const screenToWorld = useCallback(
 (sx: number, sy: number, applySnap = true): Point2D => {
 let wx = (sx - canvasSize.w / 2 - viewOffset.x) / pixelsPerUnit;
 let wy = -(sy - canvasSize.h / 2 - viewOffset.y) / pixelsPerUnit;
 if (applySnap && snapToGrid) {
 // 1/4 birim (0.25) hassas mıknatıslanma
 wx = Math.round(wx * 4) / 4;
 wy = Math.round(wy * 4) / 4;
 }
 return { x: wx, y: wy };
 },
 [canvasSize, viewOffset, pixelsPerUnit, snapToGrid]
 );

 const handlePolySidesChange = (n: number) => {
 setPolySides(n);
 setErrorMsg(null);
 const eng = engineRef.current;
 const prevToggles = selectedShapeId
 ? eng.getShape(selectedShapeId)?.toggles
 : undefined;
 eng.clearAll();
 const poly = eng.constructRegularPolygon(n, { radius: 5 });
 poly.name = eng.classifyShapeName(poly);
 if (prevToggles) {
 eng.setShapeToggles(poly.id, prevToggles);
 }
 setSelectedShapeId(poly.id);
 focusOnShape(poly, canvasSize.w, canvasSize.h);
 bump();
 };

 const handleSolveTriangle = () => {
 setErrorMsg(null);
 const a = parseFloat(v1);
 const b = parseFloat(v2);
 const c = parseFloat(v3);
 if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
 setErrorMsg('Bu değerlerle üçgen çizilemez: Lütfen 3 değeri de sayısal olarak girin.');
 return;
 }

 const eng = engineRef.current;
 const prevToggles = selectedShapeId
 ? eng.getShape(selectedShapeId)?.toggles
 : undefined;

 try {
 eng.clearAll();
 let tri: GeometryShape2D;
 if (solverMode === 'SSS') {
 tri = eng.constructTriangle({ mode: 'SSS', a, b, c });
 } else if (solverMode === 'SAS') {
 tri = eng.constructTriangle({ mode: 'SAS', a, angleDeg: b, b: c });
 } else {
 tri = eng.constructTriangle({
 mode: 'ASA',
 angleADeg: a,
 side: b,
 angleBDeg: c,
 });
 }
 tri.name = eng.classifyShapeName(tri);
 if (prevToggles) {
 eng.setShapeToggles(tri.id, prevToggles);
 }
 setPolySides(3);
 setSelectedShapeId(tri.id);
 focusOnShape(tri, canvasSize.w, canvasSize.h);
 bump();
 } catch (err) {
 setErrorMsg(
 err instanceof Error ? err.message : 'Bu değerlerle üçgen çizilemez.'
 );
 }
 };

 const handleConstructQuad = () => {
 setErrorMsg(null);
 const p1 = parseFloat(q1);
 const p2 = parseFloat(q2);
 const p3 = parseFloat(q3);

 const eng = engineRef.current;
 const prevToggles = selectedShapeId
 ? eng.getShape(selectedShapeId)?.toggles
 : undefined;

 try {
 let shape: GeometryShape2D;
 if (quadKind === 'square') {
 if (!Number.isFinite(p1) || p1 <= 0) {
 throw new Error('Bu değerle kare çizilemez: Kenar uzunluğu pozitif olmalıdır.');
 }
 eng.clearAll();
 shape = eng.constructSquare(p1);
 } else if (quadKind === 'rectangle') {
 if (!Number.isFinite(p1) || !Number.isFinite(p2) || p1 <= 0 || p2 <= 0) {
 throw new Error('Bu değerlerle dikdörtgen çizilemez: Genişlik ve yükseklik pozitif olmalıdır.');
 }
 eng.clearAll();
 shape = eng.constructRectangle(p1, p2);
 } else if (quadKind === 'parallelogram') {
 if (!Number.isFinite(p1) || !Number.isFinite(p2) || !Number.isFinite(p3) || p1 <= 0 || p2 <= 0 || p3 <= 0 || p3 >= 180) {
 throw new Error('Bu değerlerle paralelkenar çizilemez: Kenarlar pozitif ve açı 0°–180° arasında olmalıdır.');
 }
 eng.clearAll();
 shape = eng.constructParallelogram(p1, p2, p3);
 } else if (quadKind === 'rhombus') {
 if (!Number.isFinite(p1) || !Number.isFinite(p3) || p1 <= 0 || p3 <= 0 || p3 >= 180) {
 throw new Error('Bu değerlerle eşkenar dörtgen çizilemez: Kenar pozitif ve açı 0°–180° arasında olmalıdır.');
 }
 eng.clearAll();
 shape = eng.constructRhombus(p1, p3);
 } else {
 if (!Number.isFinite(p1) || !Number.isFinite(p2) || !Number.isFinite(p3) || p1 <= 0 || p2 <= 0 || p3 <= 0) {
 throw new Error('Bu değerlerle yamuk çizilemez: Alt taban, üst taban ve yükseklik pozitif olmalıdır.');
 }
 eng.clearAll();
 shape = eng.constructTrapezoid(p1, p2, p3);
 }

 shape.name = eng.classifyShapeName(shape);
 if (prevToggles) {
 eng.setShapeToggles(shape.id, prevToggles);
 }
 setPolySides(4);
 setSelectedShapeId(shape.id);
 focusOnShape(shape, canvasSize.w, canvasSize.h);
 bump();
 } catch (err) {
 setErrorMsg(
 err instanceof Error ? err.message : 'Bu değerlerle çokgen çizilemez.'
 );
 }
 };

 const handleToggleAux = (key: keyof AuxiliaryToggles) => {
 if (!selectedShapeId) return;
 const shape = engineRef.current.getShape(selectedShapeId);
 if (!shape) return;
 engineRef.current.setShapeToggles(selectedShapeId, {
 [key]: !shape.toggles[key],
 });
 bump();
 };

 const handleClearDrawings = () => {
 const dcan = drawCanvasRef.current;
 if (dcan) {
 dcan.getContext('2d')?.clearRect(0, 0, dcan.width, dcan.height);
 }
 };

 const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;
 const reader = new FileReader();
 reader.onload = (ev) => {
 if (typeof ev.target?.result === 'string') {
 setBgPhotoUrl(ev.target.result);
 }
 };
 reader.readAsDataURL(file);
 e.target.value = '';
 };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size === 2) {
      e.currentTarget.setPointerCapture(e.pointerId);
      const pts = Array.from(activePointersRef.current.values());
      pinchStartRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        ppu: pixelsPerUnit,
      };
      dragRef.current.type = 'none';
      dragRef.current.pointerId = -1;
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

 const shapes = engineRef.current.getShapes();
 for (const shape of shapes) {
 for (let i = 0; i < shape.vertices.length; i++) {
 const sv = worldToScreen(shape.vertices[i]);
 if (Math.hypot(sv.x - sx, sv.y - sy) < 26) {
 e.currentTarget.setPointerCapture(e.pointerId);
 setSelectedShapeId(shape.id);
 dragRef.current = {
 type: 'vertex',
 pointerId: e.pointerId,
 shapeId: shape.id,
 vertexIndex: i,
 lastX: sx,
 lastY: sy,
 };
 return;
 }
 }
 }

 if (boardTool === 'pen' || boardTool === 'eraser') {
 const ctx = drawCanvasRef.current?.getContext('2d');
 if (ctx) {
 e.currentTarget.setPointerCapture(e.pointerId);
 ctx.beginPath();
 ctx.moveTo(sx, sy);
 dragRef.current = {
 type: 'draw',
 pointerId: e.pointerId,
 lastX: sx,
 lastY: sy,
 };
 }
 return;
 }

 if (
 boardTool === 'segment' ||
 boardTool === 'parallel_line' ||
 boardTool === 'perpendicular_line' ||
 boardTool === 'angle'
 ) {
 const worldPt = screenToWorld(sx, sy);
 const needed = boardTool === 'segment' ? 2 : 3;
 const nextPts = [...pendingPoints, worldPt];
 if (nextPts.length >= needed) {
 const eng = engineRef.current;
 if (boardTool === 'segment') eng.addFreehandSegment(nextPts[0], nextPts[1]);
 else if (boardTool === 'parallel_line')
 eng.addParallelLine(nextPts[0], nextPts[1], nextPts[2]);
 else if (boardTool === 'perpendicular_line')
 eng.addPerpendicularLine(nextPts[0], nextPts[1], nextPts[2]);
 else if (boardTool === 'angle')
 eng.addFreehandAngle(nextPts[0], nextPts[1], nextPts[2]);
 setPendingPoints([]);
 bump();
 } else {
 setPendingPoints(nextPts);
 }
 return;
 }

 e.currentTarget.setPointerCapture(e.pointerId);
 dragRef.current = {
 type: 'pan',
 pointerId: e.pointerId,
 lastX: e.clientX,
 lastY: e.clientY,
 };
 };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 10) {
        const nextPpu = Math.max(
          14,
          Math.min(90, Math.round(pinchStartRef.current.ppu * (dist / pinchStartRef.current.dist)))
        );
        setPixelsPerUnit(nextPpu);
      }
      return;
    }
    if (dragRef.current.type === 'none' || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
 const rect = e.currentTarget.getBoundingClientRect();
 const sx = e.clientX - rect.left;
 const sy = e.clientY - rect.top;

 if (dragRef.current.type === 'draw') {
 const ctx = drawCanvasRef.current?.getContext('2d');
 if (ctx) {
 ctx.strokeStyle = penColor;
 ctx.lineWidth = boardTool === 'eraser' ? Math.max(14, penSize * 3) : penSize;
 ctx.globalCompositeOperation =
 boardTool === 'eraser' ? 'destination-out' : 'source-over';
 ctx.lineCap = 'round';
 ctx.lineJoin = 'round';
 ctx.lineTo(sx, sy);
 ctx.stroke();
 }
 return;
 }

 if (dragRef.current.type === 'pan' || dragRef.current.type === 'vertex') {
 latestPointerRef.current = { sx, sy, cx: e.clientX, cy: e.clientY };
 if (moveRafRef.current !== null) return;
 moveRafRef.current = requestAnimationFrame(() => {
 moveRafRef.current = null;
 const t0 = performance.now();
 const { sx: lsx, sy: lsy, cx, cy } = latestPointerRef.current;
 if (dragRef.current.type === 'pan') {
 const dx = cx - dragRef.current.lastX;
 const dy = cy - dragRef.current.lastY;
 dragRef.current.lastX = cx;
 dragRef.current.lastY = cy;
 setViewOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
 } else if (
 dragRef.current.type === 'vertex' &&
 dragRef.current.shapeId !== undefined &&
 dragRef.current.vertexIndex !== undefined
 ) {
 const worldPt = screenToWorld(lsx, lsy);
 engineRef.current.moveVertex(
 dragRef.current.shapeId,
 dragRef.current.vertexIndex,
 worldPt
 );
 bump();
 }
 perf.recordFrame(performance.now() - t0 + 8);
 });
 }
 };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.type = 'none';
      dragRef.current.pointerId = -1;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

 const shapes = engineRef.current.getShapes();
 const freehandEls = engineRef.current.getFreehandElements();
 const selectedShape =
 shapes.find((s) => s.id === selectedShapeId) ?? shapes[0] ?? null;
 const selectedMetrics = selectedShape
 ? engineRef.current.computeMetrics(selectedShape)
 : null;
 const selectedAux = selectedShape
 ? engineRef.current.computeAuxiliaryElements(selectedShape)
 : null;
 const dynamicTitle = selectedShape
 ? engineRef.current.classifyShapeName(selectedShape)
 : 'Boş Sahne';

 const originScreen = worldToScreen({ x: 0, y: 0 });
 const gridStepPx = pixelsPerUnit;

 const renderFreehand = (el: FreehandElement) => {
 const pts = el.points.map(worldToScreen);
 if (el.kind === 'segment' && pts.length >= 2) {
 const mx = (pts[0].x + pts[1].x) / 2;
 const my = (pts[0].y + pts[1].y) / 2;
 return (
 <g key={el.id}>
 <line
 x1={pts[0].x}
 y1={pts[0].y}
 x2={pts[1].x}
 y2={pts[1].y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={3}
 strokeLinecap="round"
 />
 <circle cx={pts[0].x} cy={pts[0].y} r={5} fill="#0f172a" />
 <circle cx={pts[1].x} cy={pts[1].y} r={5} fill="#0f172a" />
 {showMeasurements && el.measuredValue !== undefined && (
 <text
 x={mx}
 y={my - 10}
 textAnchor="middle"
 fill="#0f172a"
 fontSize={15}
 fontWeight={700}
 >
 {el.measuredValue.toFixed(1)}
 </text>
 )}
 </g>
 );
 }
 if ((el.kind === 'parallel_line' || el.kind === 'perpendicular_line') && pts.length >= 2) {
 const dx = pts[1].x - pts[0].x;
 const dy = pts[1].y - pts[0].y;
 const len = Math.hypot(dx, dy) || 1;
 const ux = (dx / len) * 2000;
 const uy = (dy / len) * 2000;
 const color = el.kind === 'parallel_line' ? '#0284c7' : '#dc2626';
 return (
 <line
 key={el.id}
 x1={pts[0].x - ux}
 y1={pts[0].y - uy}
 x2={pts[0].x + ux}
 y2={pts[0].y + uy}
 stroke={color}
 strokeWidth={2.5}
 strokeDasharray={el.kind === 'parallel_line' ? '8 4' : undefined}
 />
 );
 }
 if (el.kind === 'angle' && pts.length >= 3) {
 return (
 <g key={el.id}>
 <line x1={pts[1].x} y1={pts[1].y} x2={pts[0].x} y2={pts[0].y} stroke="#7c3aed" strokeWidth={3} />
 <line x1={pts[1].x} y1={pts[1].y} x2={pts[2].x} y2={pts[2].y} stroke="#7c3aed" strokeWidth={3} />
 {showMeasurements && el.measuredValue !== undefined && (
 <text x={pts[1].x + 14} y={pts[1].y - 12} fill="#6d28d9" fontSize={16} fontWeight={800}>
 {el.measuredValue.toFixed(1)}°
 </text>
 )}
 </g>
 );
 }
 return null;
 };

  return (
    <div className="relative flex flex-1 min-h-0 w-full overflow-hidden">
 <div className="relative flex flex-1 flex-col min-w-0 min-h-0 bg-[var(--bg-canvas)]">
 <div
 ref={containerRef}
 onPointerDown={handleStagePointerDown}
 onPointerMove={handleStagePointerMove}
 onPointerUp={handleStagePointerUp}
 onPointerCancel={handleStagePointerUp}
 className={`relative flex-1 min-h-0 w-full overflow-hidden touch-none select-none ${
 boardTool === 'pen' || boardTool === 'eraser' ? 'cursor-crosshair' : 'cursor-default'
 }`}
 >
 {bgPhotoUrl && (
 <img
 src={bgPhotoUrl}
 alt="Yüklenen soru görseli"
 className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-90"
 />
 )}

 <svg
 width={canvasSize.w}
 height={canvasSize.h}
 viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
 className="pointer-events-none block h-full w-full"
 aria-label="2B Parametrik Geometri ve Öklid Tuvali"
 >
 <defs>
 <pattern
 id="geoopia-2d-grid"
 x={((originScreen.x % gridStepPx) + gridStepPx) % gridStepPx}
 y={((originScreen.y % gridStepPx) + gridStepPx) % gridStepPx}
 width={gridStepPx}
 height={gridStepPx}
 patternUnits="userSpaceOnUse"
 >
 <path
 d={`M ${gridStepPx} 0 L 0 0 0 ${gridStepPx}`}
 fill="none"
 stroke={theme === "dark" ? "#2c1a1c" : "#eadcdc"}
 strokeWidth="1"
 />
 </pattern>
 </defs>
 {!bgPhotoUrl && (
 <rect width={canvasSize.w} height={canvasSize.h} fill="url(#geoopia-2d-grid)" />
 )}

 <line
 x1={0}
 y1={originScreen.y}
 x2={canvasSize.w}
 y2={originScreen.y}
 stroke={theme === "dark" ? "#472a2d" : "#d6bcbc"}
 strokeWidth={1.5}
 />
 <line
 x1={originScreen.x}
 y1={0}
 x2={originScreen.x}
 y2={canvasSize.h}
 stroke={theme === "dark" ? "#472a2d" : "#d6bcbc"}
 strokeWidth={1.5}
 />

 {shapes.map((shape) => {
 const metrics = engineRef.current.computeMetrics(shape);
 const aux = engineRef.current.computeAuxiliaryElements(shape);
 const screenVerts = shape.vertices.map(worldToScreen);
 const n = screenVerts.length;
 if (n < 3) return null;

 const polyPoints = screenVerts
 .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
 .join(' ');

 const bisectorRays: Array<{ start: Point2D; end: Point2D; worldLen: number }> = [];
 if (shape.toggles.angleBisectors) {
 for (let i = 0; i < n; i++) {
 const v = shape.vertices[i];
 const prev = shape.vertices[(i - 1 + n) % n];
 const next = shape.vertices[(i + 1) % n];
 const a1 = Math.atan2(prev.y - v.y, prev.x - v.x);
 const a2 = Math.atan2(next.y - v.y, next.x - v.x);
 let diff = a2 - a1;
 while (diff < -Math.PI) diff += Math.PI * 2;
 while (diff > Math.PI) diff -= Math.PI * 2;
 const bAng = a1 + diff / 2;
 const rayEnd: Point2D = {
 x: v.x + 2000 * Math.cos(bAng),
 y: v.y + 2000 * Math.sin(bAng),
 };

 let hit: Point2D | null = null;
 let bestDist = Infinity;
 for (let j = 0; j < n; j++) {
 if (j === i || j === (i - 1 + n) % n) continue;
 const e1 = shape.vertices[j];
 const e2 = shape.vertices[(j + 1) % n];
 const res = intersectLines2D(v, rayEnd, e1, e2);
 if (res) {
 const dEdge = dist2D(e1, e2);
 const d1 = dist2D(res, e1);
 const d2 = dist2D(res, e2);
 const dotRay =
 (res.x - v.x) * Math.cos(bAng) + (res.y - v.y) * Math.sin(bAng);
 if (dotRay > 1e-6 && d1 <= dEdge + 1e-3 && d2 <= dEdge + 1e-3) {
 const dHit = dist2D(v, res);
 if (dHit < bestDist) {
 bestDist = dHit;
 hit = res;
 }
 }
 }
 }
 if (hit) {
 bisectorRays.push({
 start: worldToScreen(v),
 end: worldToScreen(hit),
 worldLen: dist2D(v, hit),
 });
 }
 }
 }

 return (
 <g key={shape.id}>
 {aux.perpendicularBisectors && (() => {
 const o = worldToScreen(aux.perpendicularBisectors.circumcenter);
 const R = aux.perpendicularBisectors.circumradius * pixelsPerUnit;
 return (
 <g>
 <circle
 cx={o.x}
 cy={o.y}
 r={R}
 fill="none"
 stroke="#d97706"
 strokeWidth={2}
 strokeDasharray="6 4"
 />
 {aux.perpendicularBisectors.items.map((pb) => {
 const m = worldToScreen(pb.midpoint);
 return (
 <line
 key={`pb_${pb.edgeIndex}`}
 x1={m.x}
 y1={m.y}
 x2={o.x}
 y2={o.y}
 stroke="#d97706"
 strokeWidth={2}
 strokeDasharray="5 4"
 />
 );
 })}
 </g>
 );
 })()}

 <polygon
 points={polyPoints}
 fill="#3b82f6"
 fillOpacity={0.12}
 stroke="#1e293b"
 strokeWidth={3.5}
 strokeLinejoin="round"
 />

 {aux.diagonals &&
 aux.diagonals.segments.map((d, idx) => {
 const s = worldToScreen(d.start);
 const e = worldToScreen(d.end);
 return (
 <line
 key={`diag_${idx}`}
 x1={s.x}
 y1={s.y}
 x2={e.x}
 y2={e.y}
 stroke="#2563eb"
 strokeWidth={2.2}
 strokeDasharray="6 4"
 />
 );
 })}

 {aux.medians && (
 <g>
 {aux.medians.items.map((m) => {
 const v = worldToScreen(m.vertex);
 const mid = worldToScreen(m.midpoint);
 const mx = (v.x + mid.x) / 2;
 const my = (v.y + mid.y) / 2;
 return (
 <g key={`med_${m.vertexIndex}`}>
 <line
 x1={v.x}
 y1={v.y}
 x2={mid.x}
 y2={mid.y}
 stroke="#10b981"
 strokeWidth={2.5}
 />
 <circle cx={mid.x} cy={mid.y} r={4.5} fill="#10b981" />
 {showMeasurements && (
 <text
 x={mx}
 y={my - 6}
 textAnchor="middle"
 fill="#047857"
 fontSize={14}
 fontWeight={800}
 >
 {m.length.toFixed(1)}
 </text>
 )}
 </g>
 );
 })}
 {(() => {
 const gPt = worldToScreen(aux.medians.centroid);
 return (
 <g transform={`translate(${gPt.x}, ${gPt.y})`}>
 <circle r={13} fill="#10b981" stroke="#ffffff" strokeWidth={2.5} />
 <text y={5} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={800}>
 G
 </text>
 </g>
 );
 })()}
 </g>
 )}

 {shape.toggles.angleBisectors && (
 <g>
 {aux.angleBisectors && (() => {
 const iPt = worldToScreen(aux.angleBisectors.incenter);
 const rPx = aux.angleBisectors.inradius * pixelsPerUnit;
 return (
 <circle
 cx={iPt.x}
 cy={iPt.y}
 r={rPx}
 fill="#f59e0b"
 fillOpacity={0.07}
 stroke="#f59e0b"
 strokeWidth={2}
 strokeDasharray="5 4"
 />
 );
 })()}
 {bisectorRays.map((ray, idx) => {
 const mx = (ray.start.x + ray.end.x) / 2;
 const my = (ray.start.y + ray.end.y) / 2;
 return (
 <g key={`bis_${idx}`}>
 <line
 x1={ray.start.x}
 y1={ray.start.y}
 x2={ray.end.x}
 y2={ray.end.y}
 stroke="#f59e0b"
 strokeWidth={2.4}
 />
 {showMeasurements && (
 <text
 x={mx}
 y={my - 6}
 textAnchor="middle"
 fill="#b45309"
 fontSize={14}
 fontWeight={800}
 >
 {ray.worldLen.toFixed(1)}
 </text>
 )}
 </g>
 );
 })}
 {aux.angleBisectors && (() => {
 const iPt = worldToScreen(aux.angleBisectors.incenter);
 return (
 <g transform={`translate(${iPt.x}, ${iPt.y})`}>
 <circle r={13} fill="#f59e0b" stroke="#ffffff" strokeWidth={2.5} />
 <text y={5} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={800}>
 I
 </text>
 </g>
 );
 })()}
 </g>
 )}

 {aux.altitudes && (() => {
 const hPt = worldToScreen(aux.altitudes.orthocenter);
 return (
 <g>
 {aux.altitudes.items.map((alt) => {
 const v = worldToScreen(alt.vertex);
 const f = worldToScreen(alt.foot);
 const mx = (v.x + f.x) / 2;
 const my = (v.y + f.y) / 2;
 return (
 <g key={`alt_${alt.vertexIndex}`}>
 <line
 x1={v.x}
 y1={v.y}
 x2={f.x}
 y2={f.y}
 stroke="#ef4444"
 strokeWidth={2.6}
 />
 {alt.extensionSegment && (
 <line
 x1={worldToScreen(alt.extensionSegment.start).x}
 y1={worldToScreen(alt.extensionSegment.start).y}
 x2={worldToScreen(alt.extensionSegment.end).x}
 y2={worldToScreen(alt.extensionSegment.end).y}
 stroke="#94a3b8"
 strokeWidth={2}
 strokeDasharray="4 4"
 />
 )}
 <line
 x1={f.x}
 y1={f.y}
 x2={hPt.x}
 y2={hPt.y}
 stroke="#ef4444"
 strokeWidth={2}
 strokeDasharray="5 5"
 />
 <circle cx={f.x} cy={f.y} r={4} fill="#ef4444" />
 {showMeasurements && (
 <text
 x={mx + 14}
 y={my - 4}
 textAnchor="middle"
 fill="#dc2626"
 fontSize={14}
 fontWeight={800}
 >
 h={alt.length.toFixed(1)}
 </text>
 )}
 </g>
 );
 })}
 <g transform={`translate(${hPt.x}, ${hPt.y})`}>
 <circle r={13} fill="#ef4444" stroke="#ffffff" strokeWidth={2.5} />
 <text y={5} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={800}>
 H
 </text>
 </g>
 </g>
 );
 })()}

 {aux.perpendicularBisectors && (() => {
 const oPt = worldToScreen(aux.perpendicularBisectors.circumcenter);
 return (
 <g transform={`translate(${oPt.x}, ${oPt.y})`}>
 <circle r={13} fill="#d97706" stroke="#ffffff" strokeWidth={2.5} />
 <text y={5} textAnchor="middle" fill="#ffffff" fontSize={14} fontWeight={800}>
 O
 </text>
 </g>
 );
 })()}

 {aux.midsegment && (() => {
 const s = worldToScreen(aux.midsegment.segment.start);
 const e = worldToScreen(aux.midsegment.segment.end);
 return (
 <g>
 <line x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke="#0891b2" strokeWidth={3.2} />
 {showMeasurements && (
 <text
 x={(s.x + e.x) / 2}
 y={(s.y + e.y) / 2 - 8}
 textAnchor="middle"
 fill="#0e7490"
 fontSize={15}
 fontWeight={800}
 >
 {aux.midsegment.segment.length.toFixed(1)}
 </text>
 )}
 </g>
 );
 })()}

 {screenVerts.map((v, i) => {
 const prev = screenVerts[(i - 1 + n) % n];
 const next = screenVerts[(i + 1) % n];
 const a1 = Math.atan2(prev.y - v.y, prev.x - v.x);
 const a2 = Math.atan2(next.y - v.y, next.x - v.x);
 let diff = a2 - a1;
 while (diff < -Math.PI) diff += Math.PI * 2;
 while (diff > Math.PI) diff -= Math.PI * 2;

 const arcR = 32;
 const sx = v.x + Math.cos(a1) * arcR;
 const sy = v.y + Math.sin(a1) * arcR;
 const ex = v.x + Math.cos(a1 + diff) * arcR;
 const ey = v.y + Math.sin(a1 + diff) * arcR;
 const sweepFlag = diff >= 0 ? 1 : 0;
 const bAng = a1 + diff / 2;
 const tx = v.x + Math.cos(bAng) * 52;
 const ty = v.y + Math.sin(bAng) * 52;
 const angleDeg = Math.round(metrics.interiorAnglesDeg[i] ?? 0);

 return (
 <g key={`ang_arc_${i}`}>
 <path
 d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${arcR} ${arcR} 0 0 ${sweepFlag} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
 fill="none"
 stroke="#2563eb"
 strokeWidth={2.4}
 />
 {showMeasurements && (
 <g transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`}>
 <rect
 x={-23}
 y={-12}
 width={46}
 height={24}
 rx={6}
 fill="#ffffff"
 fillOpacity={0.94}
 stroke="#bfdbfe"
 strokeWidth={1.2}
 />
 <text
 y={5}
 textAnchor="middle"
 fill="#1d4ed8"
 fontSize={15}
 fontWeight={800}
 >
 {angleDeg}°
 </text>
 </g>
 )}
 </g>
 );
 })}

 {showMeasurements &&
 screenVerts.map((v, i) => {
 const next = screenVerts[(i + 1) % n];
 const mx = (v.x + next.x) / 2;
 const my = (v.y + next.y) / 2;
 const dx = next.x - v.x;
 const dy = next.y - v.y;
 const lenPx = Math.hypot(dx, dy) || 1;
 const ox = (dy / lenPx) * 18;
 const oy = (-dx / lenPx) * 18;
 const len = metrics.sideLengths[i];
 return (
 <g
 key={`side_lbl_${i}`}
 transform={`translate(${(mx + ox).toFixed(1)}, ${(my + oy).toFixed(1)})`}
 >
 <rect
 x={-24}
 y={-12}
 width={48}
 height={24}
 rx={6}
 fill="#ffffff"
 stroke={theme === "dark" ? "#472a2d" : "#d6bcbc"}
 strokeWidth={1.5}
 />
 <text y={5} textAnchor="middle" fill="#0f172a" fontSize={15} fontWeight={700}>
 {len.toFixed(1)}
 </text>
 </g>
 );
 })}

 {screenVerts.map((v, i) => (
 <g key={`vert_${i}`}>
 <circle
 cx={v.x}
 cy={v.y}
 r={10}
 fill="#1e293b"
 stroke="#ffffff"
 strokeWidth={3}
 />
 <text
 x={v.x + 15}
 y={v.y - 12}
 fill="#0f172a"
 fontSize={16}
 fontWeight={800}
 >
 {shape.vertexLabels[i] ?? `P${i + 1}`}
 </text>
 </g>
 ))}
 </g>
 );
 })}

 {freehandEls.map(renderFreehand)}

 {pendingPoints.map((pt, idx) => {
 const s = worldToScreen(pt);
 return (
 <circle
 key={`pending_${idx}`}
 cx={s.x}
 cy={s.y}
 r={6}
 fill="#ea580c"
 stroke="#ffffff"
 strokeWidth={2}
 />
 );
 })}
 </svg>

 <canvas
 ref={drawCanvasRef}
 className="pointer-events-none absolute inset-0 h-full w-full"
 />

          {showMeasurements && selectedShape && selectedMetrics && (
            <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-5 sm:left-5 w-44 sm:w-72 rounded-[4px] bg-[var(--bg-surface)] p-2.5 sm:p-4">
              <div className="mb-1.5 sm:mb-2 pb-1 text-[13px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
                {dynamicTitle}
              </div>
              <dl className="space-y-1 sm:space-y-1.5 text-[12px] sm:text-[15px]">
                <div className="flex justify-between">
                  <dt className="font-medium text-[var(--text-muted)]">Çevre</dt>
                  <dd className="font-bold text-[var(--text-primary)]">
                    {selectedMetrics.perimeter.toFixed(2)} br
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium text-[var(--text-muted)]">Alan</dt>
                  <dd className="font-extrabold text-[var(--brand)]">
                    {selectedMetrics.area.toFixed(2)} br²
                  </dd>
                </div>
                {selectedAux?.diagonals && (
                  <div className="flex justify-between text-[var(--brand)]">
                    <dt className="font-semibold">Köşegen Sayısı</dt>
                    <dd className="font-bold">{selectedAux.diagonals.count}</dd>
                  </div>
                )}
                {selectedAux?.medians && (
                  <div className="flex justify-between text-emerald-700">
                    <dt className="font-semibold">Ağırlık Mrk. (G)</dt>
                    <dd className="font-bold">2 : 1</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Mobil / Tablet Araçlar Açma Butonu */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setIsPanelOpen((prev) => !prev)}
            className="lg:hidden absolute top-2.5 right-2.5 z-20 flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--brand)] px-3 text-[12px] font-bold text-white hover:bg-[var(--brand-hover)]"
          >
            Araçlar
          </button>

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 flex items-center gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => setPixelsPerUnit((p) => Math.min(90, p + 8))}
              className="flex h-9 w-9 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              aria-label="Yakınlaştır"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setPixelsPerUnit((p) => Math.max(14, p - 8))}
              className="flex h-9 w-9 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              aria-label="Uzaklaştır"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setSnapToGrid((s) => !s)}
              className={`flex h-9 sm:h-11 cursor-pointer items-center rounded-[4px] px-2.5 sm:px-3.5 text-[12px] sm:text-[15px] font-bold ${
                snapToGrid
                  ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              Izgara: {snapToGrid ? '1/4 br' : 'Serbest'}
            </button>
          </div>
        </div>
      </div>

      {isPanelOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setIsPanelOpen(false)}
        />
      )}

      <aside
        className={`flex flex-col gap-4 overflow-y-auto bg-[var(--bg-surface)] p-4 sm:p-5 ${
          isPanelOpen
            ? 'fixed inset-x-0 bottom-0 h-[60dvh] z-40 md:inset-x-auto md:inset-y-0 md:right-0 md:h-auto md:w-[340px] lg:static lg:w-[340px] xl:w-[380px] lg:shrink-0'
            : 'hidden lg:flex lg:w-[340px] xl:w-[380px] lg:shrink-0'
        }`}
      >
        <div className="flex items-center justify-between lg:hidden pb-1">
          <span className="text-[14px] font-extrabold text-[var(--text-primary)]">2B İnşa ve Kalem Seti</span>
          <button
            type="button"
            onClick={() => setIsPanelOpen(false)}
            className="h-8 cursor-pointer rounded-[4px] bg-[var(--bg-subtle)] px-3 text-[12px] font-bold text-[var(--text-primary)]"
          >
            Kapat
          </button>
        </div>

        <section>
          <div className="mb-1.5 flex items-center justify-between">
            <h2 className="text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">Çokgen Kenarı</h2>
            <span className="rounded-[4px] bg-[var(--brand-soft)] px-2.5 py-0.5 text-[14px] sm:text-[15px] font-extrabold text-[var(--brand)]">
              {polySides} Kenar
            </span>
          </div>
          <input
            type="range"
            aria-label="Çokgen Kenarı"
            min={3}
            max={16}
            step={1}
            value={polySides}
            onChange={(e) => handlePolySidesChange(parseInt(e.target.value, 10))}
            className="h-3 w-full cursor-pointer accent-[#dc2626]"
          />
        </section>

        <section className="pt-2 space-y-2.5">
          {/* Üçgen Çizici / Dörtgen & Çokgen Geçişi */}
          <div className="grid grid-cols-2 rounded-[4px] bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => {
                setBuilderTab('triangle');
                setErrorMsg(null);
              }}
              className={`h-9 sm:h-10 cursor-pointer rounded-[4px] text-[14px] sm:text-[15px] font-bold transition-colors ${
                builderTab === 'triangle'
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Üçgen Çizici
            </button>
            <button
              type="button"
              onClick={() => {
                setBuilderTab('quad');
                setErrorMsg(null);
              }}
              className={`h-9 sm:h-10 cursor-pointer rounded-[4px] text-[14px] sm:text-[15px] font-bold transition-colors ${
                builderTab === 'quad'
                  ? 'bg-[var(--brand)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Dörtgenler
            </button>
          </div>

          {builderTab === 'triangle' ? (
            <>
              <div className="grid grid-cols-3 gap-1.5">
                {SOLVER_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    title={m.full}
                    onClick={() => {
                      setSolverMode(m.id);
                      setErrorMsg(null);
                    }}
                    className={`h-9 sm:h-10 cursor-pointer rounded-[4px] text-[13px] sm:text-[14px] font-bold ${
                      solverMode === m.id
                        ? 'bg-[var(--brand)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {m.short}
                  </button>
                ))}
              </div>
              <div className="rounded-[4px] bg-[var(--bg-subtle)] px-2.5 py-1 text-center text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                {SOLVER_MODES.find((m) => m.id === solverMode)?.full}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                    {solverMode === 'ASA' ? '1. Açı (°)' : '1. Kenar'}
                  </label>
                  <input
                    type="number"
                    aria-label="Değer 1"
                    value={v1}
                    onChange={(e) => setV1(e.target.value)}
                    className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                    {solverMode === 'SAS'
                      ? 'Aradaki Açı (°)'
                      : solverMode === 'ASA'
                        ? 'Aradaki Kenar'
                        : '2. Kenar'}
                  </label>
                  <input
                    type="number"
                    aria-label="Değer 2"
                    value={v2}
                    onChange={(e) => setV2(e.target.value)}
                    className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                    {solverMode === 'ASA'
                      ? '2. Açı (°)'
                      : solverMode === 'SAS'
                        ? '2. Kenar'
                        : '3. Kenar'}
                  </label>
                  <input
                    type="number"
                    aria-label="Değer 3"
                    value={v3}
                    onChange={(e) => setV3(e.target.value)}
                    className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[4px] bg-[var(--brand-soft)] px-3 py-2 text-[13px] sm:text-[14px] font-bold text-[var(--brand-soft-text)]"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleSolveTriangle}
                className="flex h-11 sm:h-12 w-full cursor-pointer items-center justify-center rounded-[4px] bg-[var(--brand)] text-[15px] sm:text-[16px] font-extrabold text-white transition-colors hover:bg-[var(--brand-hover)]"
              >
                Çiz ve Odakla
              </button>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {QUAD_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setQuadKind(opt.id);
                      setErrorMsg(null);
                      if (opt.id === 'trapezoid') {
                        setQ1('10');
                        setQ2('6');
                        setQ3('4');
                      } else if (opt.id === 'parallelogram' || opt.id === 'rhombus') {
                        setQ1('8');
                        setQ2('5');
                        setQ3('60');
                      }
                    }}
                    className={`h-9 sm:h-10 cursor-pointer rounded-[4px] text-[13px] sm:text-[14px] font-bold ${
                      quadKind === opt.id
                        ? 'bg-[var(--brand)] text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                    {quadKind === 'square' || quadKind === 'rhombus'
                      ? 'Kenar'
                      : quadKind === 'trapezoid'
                        ? 'Alt Taban'
                        : 'Genişlik'}
                  </label>
                  <input
                    type="number"
                    aria-label="Dörtgen Değer 1"
                    value={q1}
                    onChange={(e) => setQ1(e.target.value)}
                    className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                  />
                </div>
                {quadKind !== 'square' && quadKind !== 'rhombus' && (
                  <div>
                    <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                      {quadKind === 'trapezoid'
                        ? 'Üst Taban'
                        : quadKind === 'parallelogram'
                          ? 'Yan Kenar'
                          : 'Yükseklik'}
                    </label>
                    <input
                      type="number"
                      aria-label="Dörtgen Değer 2"
                      value={q2}
                      onChange={(e) => setQ2(e.target.value)}
                      className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                    />
                  </div>
                )}
                {(quadKind === 'parallelogram' ||
                  quadKind === 'rhombus' ||
                  quadKind === 'trapezoid') && (
                  <div>
                    <label className="mb-1 block text-[12px] sm:text-[13px] font-bold text-[var(--text-muted)]">
                      {quadKind === 'trapezoid' ? 'Yükseklik' : 'Açı (°)'}
                    </label>
                    <input
                      type="number"
                      aria-label="Dörtgen Değer 3"
                      value={q3}
                      onChange={(e) => setQ3(e.target.value)}
                      className="h-10 sm:h-11 w-full rounded-[4px] bg-[var(--bg-subtle)] px-2 text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                    />
                  </div>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[4px] bg-[var(--brand-soft)] px-3 py-2 text-[13px] sm:text-[14px] font-bold text-[var(--brand-soft-text)]"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                onClick={handleConstructQuad}
                className="flex h-11 sm:h-12 w-full cursor-pointer items-center justify-center rounded-[4px] bg-[var(--brand)] text-[15px] sm:text-[16px] font-extrabold text-white transition-colors hover:bg-[var(--brand-hover)]"
              >
                Çiz ve Odakla
              </button>
            </>
          )}
        </section>

        <section className="pt-2">
          <h2 className="mb-2 text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
            Yardımcı Elemanlar
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { key: 'medians', label: 'Kenarortaylar (G)', activeCls: 'bg-emerald-600 text-white' },
                { key: 'angleBisectors', label: 'Açıortaylar (I)', activeCls: 'bg-amber-500 text-white' },
                { key: 'altitudes', label: 'Yükseklikler (H)', activeCls: 'bg-red-600 text-white' },
                { key: 'diagonals', label: 'Köşegenler', activeCls: 'bg-[var(--brand)] text-white' },
                { key: 'perpendicularBisectors', label: 'Orta Dikmeler (O)', activeCls: 'bg-amber-700 text-white' },
                { key: 'midsegment', label: 'Orta Taban', activeCls: 'bg-cyan-600 text-white' },
              ] as Array<{ key: keyof AuxiliaryToggles; label: string; activeCls: string }>
            ).map((item) => {
              const isOn = selectedShape?.toggles[item.key] ?? false;
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={!selectedShape}
                  onClick={() => handleToggleAux(item.key)}
                  className={`flex min-h-[40px] sm:min-h-[46px] cursor-pointer items-center justify-center rounded-[4px] px-2 text-center text-[13px] sm:text-[15px] font-bold transition-colors disabled:opacity-40 ${
                    isOn
                      ? item.activeCls
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="pt-2 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">Kalem Seti</h2>
            <button
              type="button"
              onClick={handleClearDrawings}
              className="cursor-pointer rounded-[4px] px-2.5 py-1 text-[13px] sm:text-[14px] font-bold text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
            >
              Çizimi Sil
            </button>
          </div>

          <div className="grid grid-cols-8 gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Kalem rengi ${c}`}
                onClick={() => {
                  setPenColor(c);
                  setBoardTool('pen');
                }}
                className={`h-8 w-8 cursor-pointer rounded-[4px] ${
                  penColor === c && boardTool === 'pen' ? 'scale-110 opacity-100' : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[13px] sm:text-[14px] font-bold text-[var(--text-muted)]">Kalınlık</span>
            <input
              type="range"
              aria-label="Kalem Kalınlığı"
              min={1}
              max={24}
              value={penSize}
              onChange={(e) => setPenSize(parseInt(e.target.value, 10))}
              className="h-2.5 flex-1 cursor-pointer accent-[#dc2626]"
            />
            <span className="w-8 text-right text-[13px] sm:text-[14px] font-bold text-[var(--text-primary)]">
              {penSize}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'select', label: 'Taşı' },
                { id: 'pen', label: 'Kalem' },
                { id: 'eraser', label: 'Silgi' },
              ] as Array<{ id: BoardTool; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setBoardTool(t.id)}
                className={`h-10 sm:h-11 cursor-pointer rounded-[4px] text-[14px] sm:text-[15px] font-bold ${
                  boardTool === t.id
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-10 sm:h-12 flex-1 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--brand-soft)] text-[14px] sm:text-[15px] font-extrabold text-[var(--brand)] hover:bg-[var(--bg-hover)]"
            >
              Fotoğraf Ekle
            </button>
            {bgPhotoUrl && (
              <button
                type="button"
                onClick={() => setBgPhotoUrl(null)}
                className="flex h-10 sm:h-12 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--brand-soft)] px-3 text-[14px] sm:text-[15px] font-bold text-[var(--brand-soft-text)] hover:bg-[var(--bg-hover)]"
              >
                Kaldır
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
        </section>
      </aside>
    </div>
  );
}
