import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoPerfSettings } from '../../engines/performanceGovernor';
import {
 Solid3DAndNetEngine,
 type ProjectionMode,
 type SolidDimensions,
 type SolidOverlayToggles,
 type SolidRenderSnapshot,
 type SolidType,
} from '../../engines/Solid3DAndNetEngine';
import type { ThemeMode } from '../useTheme';

interface Solid3DRendererProps {
 showMeasurements: boolean;
 clearSignal: number;
 theme: ThemeMode;
 perf: GeoPerfSettings & { recordFrame: (ms: number) => void };
}

const SOLID_OPTIONS: Array<{ id: SolidType; label: string }> = [
 { id: 'cube', label: 'Küp' },
 { id: 'rectangular_prism', label: 'Dikdörtgen Prizma' },
 { id: 'triangular_prism', label: 'Üçgen Prizma' },
 { id: 'hexagonal_prism', label: 'Altıgen Prizma' },
 { id: 'square_pyramid', label: 'Kare Piramit' },
 { id: 'tetrahedron', label: 'Dörtyüzlü' },
 { id: 'cylinder', label: 'Silindir' },
 { id: 'cone', label: 'Koni' },
 { id: 'sphere', label: 'Küre' },
];

function getRelevantDimensionKeys(type: SolidType): Array<{
 key: keyof SolidDimensions;
 label: string;
}> {
 switch (type) {
 case 'cube':
 return [{ key: 'a', label: 'Ayrıt (a)' }];
 case 'rectangular_prism':
 return [
 { key: 'a', label: 'Genişlik (a)' },
 { key: 'b', label: 'Derinlik (b)' },
 { key: 'c', label: 'Yükseklik (c)' },
 ];
 case 'triangular_prism':
 case 'hexagonal_prism':
 case 'square_pyramid':
 return [
 { key: 'a', label: 'Taban Ayrıtı (a)' },
 { key: 'h', label: 'Yükseklik (h)' },
 ];
 case 'tetrahedron':
 return [{ key: 'a', label: 'Ayrıt (a)' }];
 case 'cylinder':
 case 'cone':
 return [
 { key: 'r', label: 'Yarıçap (r)' },
 { key: 'h', label: 'Yükseklik (h)' },
 ];
 case 'sphere':
 return [{ key: 'r', label: 'Yarıçap (r)' }];
 }
}

function shadeHex(hex: string, factor: number): string {
 const clean = hex.replace('#', '');
 const num = parseInt(clean, 16);
 const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 0xff) * factor)));
 const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 0xff) * factor)));
 const b = Math.min(255, Math.max(0, Math.round((num & 0xff) * factor)));
 return `rgb(${r}, ${g}, ${b})`;
}

export function Solid3DRenderer({
 showMeasurements,
 clearSignal,
 theme,
 perf,
}: Solid3DRendererProps): React.ReactElement {
 const engineRef = useRef<Solid3DAndNetEngine>(
 new Solid3DAndNetEngine('cube', { a: 4, b: 3, c: 5, r: 2.5, h: 5 })
 );
 const svgContainerRef = useRef<HTMLDivElement | null>(null);
 const dragStateRef = useRef<{
 active: boolean;
 pointerId: number;
 lastX: number;
 lastY: number;
 }>({ active: false, pointerId: -1, lastX: 0, lastY: 0 });
 const animFrameRef = useRef<number | null>(null);
 const dragRafRef = useRef<number | null>(null);
 const pendingDragRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [isDragging3D, setIsDragging3D] = useState<boolean>(false);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      if (dragRafRef.current !== null) cancelAnimationFrame(dragRafRef.current);
    };
  }, []);

 const [canvasSize, setCanvasSize] = useState<{ w: number; h: number }>({
 w: 960,
 h: 640,
 });
 const [zoomFactor, setZoomFactor] = useState<number>(1);
 const zoomRef = useRef<number>(1);
 const [xrayOpacity, setXrayOpacity] = useState<number>(0.78);
 const [projection, setProjection] = useState<ProjectionMode>('perspective');
 const [isAnimating, setIsAnimating] = useState<boolean>(false);
 const [snapshot, setSnapshot] = useState<SolidRenderSnapshot>(() =>
 engineRef.current.renderSnapshot()
 );
 const [toggles, setTogglesState] = useState<SolidOverlayToggles>(() =>
 engineRef.current.getToggles()
 );

 const syncSnapshot = useCallback(() => {
 setSnapshot(engineRef.current.renderSnapshot());
 setTogglesState(engineRef.current.getToggles());
 }, []);

 useEffect(() => {
 const el = svgContainerRef.current;
 if (!el) return;
 const updateCameraSize = (w: number, h: number) => {
 if (w < 50 || h < 50) return;
 setCanvasSize({ w, h });
 const baseScale = Math.max(24, Math.min(64, Math.min(w, h) / 14));
 engineRef.current.setCamera({
 centerX: w / 2,
 centerY: h / 2,
 scale: baseScale * zoomRef.current,
 });
 syncSnapshot();
 };
 const rect = el.getBoundingClientRect();
 updateCameraSize(rect.width, rect.height);

 const observer = new ResizeObserver((entries) => {
 for (const entry of entries) {
 updateCameraSize(entry.contentRect.width, entry.contentRect.height);
 }
 });
 observer.observe(el);
 return () => observer.disconnect();
 }, [syncSnapshot]);

 useEffect(() => {
 if (clearSignal === 0) return;
 if (animFrameRef.current !== null) {
 cancelAnimationFrame(animFrameRef.current);
 animFrameRef.current = null;
 setIsAnimating(false);
 }
 const eng = engineRef.current;
 eng.setSolidType('cube');
 eng.setDimensions({ a: 4, b: 3, c: 5, r: 2.5, h: 5 });
 eng.setUnfoldProgress(0);
 eng.setCamera({ rotX: -0.45, rotY: 0.62, projection: 'perspective' });
 eng.setToggles({
 showSpaceDiagonal: false,
 showFaceDiagonal: false,
 showHeight: false,
 showSlantHeight: false,
 crossSection: { enabled: false, orientation: 'horizontal', position: 0.5 },
 });
 setProjection('perspective');
 setXrayOpacity(0.78);
 zoomRef.current = 1;
 setZoomFactor(1);
 const baseScale = Math.max(24, Math.min(64, Math.min(canvasSize.w, canvasSize.h) / 14));
 eng.setCamera({ scale: baseScale });
 syncSnapshot();
 }, [clearSignal, syncSnapshot, canvasSize.w, canvasSize.h]);

 const applyZoom = useCallback(
 (nextZoom: number) => {
 const clamped = Math.max(0.45, Math.min(2.5, Number(nextZoom.toFixed(2))));
 zoomRef.current = clamped;
 setZoomFactor(clamped);
 const baseScale = Math.max(
 24,
 Math.min(64, Math.min(canvasSize.w, canvasSize.h) / 14)
 );
 engineRef.current.setCamera({ scale: baseScale * clamped });
 syncSnapshot();
 },
 [canvasSize.w, canvasSize.h, syncSnapshot]
 );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchStartRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        zoom: zoomRef.current,
      };
      dragStateRef.current.active = false;
      setIsDragging3D(false);
      return;
    }
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    setIsDragging3D(true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 10) {
        applyZoom(pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist));
      }
      return;
    }
    if (!dragStateRef.current.active || dragStateRef.current.pointerId !== e.pointerId) {
      return;
    }
    pendingDragRef.current.dx += e.clientX - dragStateRef.current.lastX;
    pendingDragRef.current.dy += e.clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = e.clientX;
    dragStateRef.current.lastY = e.clientY;

    if (dragRafRef.current !== null) return;
    dragRafRef.current = requestAnimationFrame(() => {
      dragRafRef.current = null;
      const t0 = performance.now();
      const { dx, dy } = pendingDragRef.current;
      pendingDragRef.current = { dx: 0, dy: 0 };
      if (dx === 0 && dy === 0) return;
      engineRef.current.rotateCamera(dx * 0.0085, dy * 0.0085);
      syncSnapshot();
      perf.recordFrame(performance.now() - t0 + 8);
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (dragStateRef.current.pointerId === e.pointerId) {
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = -1;
      setIsDragging3D(false);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

 const handleSolidChange = (type: SolidType) => {
 engineRef.current.setSolidType(type);
 syncSnapshot();
 };

 const handleDimensionChange = (key: keyof SolidDimensions, val: number) => {
 if (!Number.isFinite(val)) return;
 engineRef.current.setDimensions({ [key]: val });
 syncSnapshot();
 };

 const handleUnfoldSlider = (val: number) => {
 if (animFrameRef.current !== null) {
 cancelAnimationFrame(animFrameRef.current);
 animFrameRef.current = null;
 setIsAnimating(false);
 }
 engineRef.current.setUnfoldProgress(val);
 syncSnapshot();
 };

 const handleToggleAnimateUnfold = () => {
 if (animFrameRef.current !== null) {
 cancelAnimationFrame(animFrameRef.current);
 animFrameRef.current = null;
 setIsAnimating(false);
 return;
 }
 const startVal = engineRef.current.getUnfoldProgress();
 const targetVal = startVal > 0.5 ? 0 : 1;

 if (!perf.enableUnfoldAnimation) {
 engineRef.current.setUnfoldProgress(targetVal);
 syncSnapshot();
 return;
 }

 const durationMs = 750;
 const startTime = performance.now();
 setIsAnimating(true);

 const step = (now: number) => {
 const elapsed = now - startTime;
 const p = Math.min(1, elapsed / durationMs);
 const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
 const current = startVal + (targetVal - startVal) * eased;
 engineRef.current.setUnfoldProgress(current);
 syncSnapshot();

 if (p < 1) {
 animFrameRef.current = requestAnimationFrame(step);
 } else {
 animFrameRef.current = null;
 setIsAnimating(false);
 }
 };
 animFrameRef.current = requestAnimationFrame(step);
 };

 const handleToggleOverlay = (partial: Partial<SolidOverlayToggles>) => {
 engineRef.current.setToggles(partial);
 syncSnapshot();
 };

 const handleProjectionChange = (mode: ProjectionMode) => {
 setProjection(mode);
 engineRef.current.setCamera({ projection: mode });
 syncSnapshot();
 };

 const dimKeys = getRelevantDimensionKeys(snapshot.solidType);
 const unfoldDeg = Math.round(snapshot.unfoldProgress * 90);
 const gridStep = Math.max(14, Math.round(40 * zoomFactor));
 const gridOffsetX = (((canvasSize.w / 2) % gridStep) + gridStep) % gridStep;
 const gridOffsetY = (((canvasSize.h / 2) % gridStep) + gridStep) % gridStep;

  return (
    <div className="relative flex flex-1 min-h-0 w-full overflow-hidden">
 <div className="flex flex-1 flex-col min-w-0 min-h-0 bg-[var(--bg-canvas)]">
 <div ref={svgContainerRef} className="relative flex-1 min-h-0 w-full overflow-hidden">
 <svg
 width={canvasSize.w}
 height={canvasSize.h}
 viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
 onPointerDown={handlePointerDown}
 onPointerMove={handlePointerMove}
 onPointerUp={handlePointerUp}
 onPointerCancel={handlePointerUp}
 onWheel={(e) => {
 e.preventDefault();
 applyZoom(zoomRef.current * (e.deltaY > 0 ? 0.9 : 1.11));
 }}
 className="block h-full w-full cursor-grab active:cursor-grabbing touch-none select-none"
 aria-label="3B Katı Cisim ve Menteşeli Açınım Sahnesi"
 >
 {perf.enableGrid && !(isDragging3D && !perf.enable3DShadingOverlay) && (
 <>
 <defs>
 <pattern
 id="geoopia-3d-grid"
 x={gridOffsetX}
 y={gridOffsetY}
 width={gridStep}
 height={gridStep}
 patternUnits="userSpaceOnUse"
 >
 <path
 d={`M ${gridStep} 0 L 0 0 0 ${gridStep}`}
 fill="none"
 stroke={theme === 'dark' ? '#2c1a1c' : '#eadcdc'}
 strokeWidth="1"
 />
 </pattern>
 </defs>
 <rect
 width={canvasSize.w}
 height={canvasSize.h}
 fill="url(#geoopia-3d-grid)"
 />
 </>
 )}

 {/* Pürüzsüz Yuvarlak Yüzeyler & Gerçek Tek Parça Açınımlar (Silindir, Koni, Küre) */}
 {snapshot.curvedData ? (
 (() => {
 const cd = snapshot.curvedData;
 const toPts = (arr: Array<{ x: number; y: number }>) =>
 arr.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

 if (cd.kind === 'cylinder_3d') {
 return (
 <g>
 <polygon
 points={toPts(cd.bottomRing)}
 fill="#0369a1"
 fillOpacity={Math.max(0.2, xrayOpacity * 0.65)}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2}
 strokeDasharray={cd.bottomVisible ? undefined : '6 4'}
 />
 <polygon
 points={toPts(cd.lateralBody)}
 fill="#38bdf8"
 fillOpacity={xrayOpacity}
 stroke="none"
 />
 <line
 x1={cd.leftEdge[0].x}
 y1={cd.leftEdge[0].y}
 x2={cd.leftEdge[1].x}
 y2={cd.leftEdge[1].y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 />
 <line
 x1={cd.rightEdge[0].x}
 y1={cd.rightEdge[0].y}
 x2={cd.rightEdge[1].x}
 y2={cd.rightEdge[1].y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 />
 <polygon
 points={toPts(cd.topRing)}
 fill="#0284c7"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.2}
 />
 </g>
 );
 }

 if (cd.kind === 'cylinder_net') {
 return (
 <g>
 <polygon
 points={toPts(cd.rect)}
 fill="#38bdf8"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 strokeLinejoin="round"
 />
 <polygon
 points={toPts(cd.topCircle)}
 fill="#0284c7"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.2}
 />
 <polygon
 points={toPts(cd.bottomCircle)}
 fill="#0369a1"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.2}
 />
 {showMeasurements && (
 <g transform={`translate(${cd.rectCenter.x}, ${cd.rectCenter.y})`}>
 <rect
 x={-88}
 y={-15}
 width={176}
 height={30}
 rx={8}
 fill="#ffffff"
 fillOpacity={0.92}
 stroke="#0284c7"
 strokeWidth={1.5}
 />
 <text
 y={5}
 textAnchor="middle"
 fill="#0369a1"
 fontSize={15}
 fontWeight={800}
 >
 {cd.widthLabel} × {cd.heightLabel}
 </text>
 </g>
 )}
 </g>
 );
 }

 if (cd.kind === 'cone_3d') {
 return (
 <g>
 <polygon
 points={toPts(cd.baseRing)}
 fill="#7c3aed"
 fillOpacity={Math.max(0.22, xrayOpacity * 0.7)}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2}
 strokeDasharray={cd.baseVisible ? undefined : '6 4'}
 />
 <polygon
 points={toPts(cd.lateralBody)}
 fill="#a78bfa"
 fillOpacity={xrayOpacity}
 stroke="none"
 />
 <line
 x1={cd.leftEdge[0].x}
 y1={cd.leftEdge[0].y}
 x2={cd.leftEdge[1].x}
 y2={cd.leftEdge[1].y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 strokeLinecap="round"
 />
 <line
 x1={cd.rightEdge[0].x}
 y1={cd.rightEdge[0].y}
 x2={cd.rightEdge[1].x}
 y2={cd.rightEdge[1].y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 strokeLinecap="round"
 />
 </g>
 );
 }

 if (cd.kind === 'cone_net') {
 return (
 <g>
 <polygon
 points={toPts(cd.sector)}
 fill="#a78bfa"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 strokeLinejoin="round"
 />
 <polygon
 points={toPts(cd.baseCircle)}
 fill="#7c3aed"
 fillOpacity={xrayOpacity}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.2}
 />
 {showMeasurements && (
 <g transform={`translate(${cd.sectorCenter.x}, ${cd.sectorCenter.y})`}>
 <rect
 x={-84}
 y={-15}
 width={168}
 height={30}
 rx={8}
 fill="#ffffff"
 fillOpacity={0.92}
 stroke="#7c3aed"
 strokeWidth={1.5}
 />
 <text
 y={5}
 textAnchor="middle"
 fill="#6d28d9"
 fontSize={15}
 fontWeight={800}
 >
 α={cd.sectorAngleDeg.toFixed(1)}° · l={cd.slantLength.toFixed(2)}
 </text>
 </g>
 )}
 </g>
 );
 }

 // sphere_3d
 return (
 <g>
 <circle
 cx={cd.center.x}
 cy={cd.center.y}
 r={cd.radiusPx}
 fill="#fb7185"
 fillOpacity={xrayOpacity * 0.78}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2.4}
 />
 <polygon
 points={toPts(cd.equator)}
 fill="none"
 stroke="#9f1239"
 strokeWidth={1.8}
 strokeDasharray="6 4"
 />
 <polygon
 points={toPts(cd.meridianA)}
 fill="none"
 stroke="#be123c"
 strokeWidth={1.4}
 strokeOpacity={0.55}
 />
 <polygon
 points={toPts(cd.meridianB)}
 fill="none"
 stroke="#be123c"
 strokeWidth={1.4}
 strokeOpacity={0.55}
 />
 </g>
 );
 })()
 ) : (
 /* Çokyüzlüler ve ara açınım aşamaları (curved_strip iç çizgileri gizli) */
 snapshot.projectedFaces.map((face) => {
 const pointsAttr = face.vertices2D
 .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
 .join(' ');
 const fillColor = shadeHex(face.color, face.shade);
 const opacity = face.isFrontFacing
 ? xrayOpacity
 : Math.max(0.15, xrayOpacity * 0.55);
 const isCurvedStrip = face.role === 'curved_strip';

 return (
 <polygon
 key={face.id}
 points={pointsAttr}
 fill={fillColor}
 fillOpacity={opacity}
 stroke={isCurvedStrip ? 'none' : '#0f172a'}
 strokeWidth={isCurvedStrip ? 0 : 2}
 strokeLinejoin="round"
 />
 );
 })
 )}

 {snapshot.crossSection && snapshot.crossSection.polygon2D.length >= 3 && (
 <g>
 <polygon
 points={snapshot.crossSection.polygon2D
 .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
 .join(' ')}
 fill="#f59e0b"
 fillOpacity={0.48}
 stroke="#b45309"
 strokeWidth={3}
 strokeDasharray="6 4"
 />
 </g>
 )}

 {snapshot.overlays.map((seg) => {
 const strokeColor =
 seg.kind === 'space_diagonal'
 ? '#ea580c'
 : seg.kind === 'face_diagonal'
 ? '#1d4ed8'
 : seg.kind === 'height'
 ? '#059669'
 : '#7c3aed';
 const mx = (seg.start2D.x + seg.end2D.x) / 2;
 const my = (seg.start2D.y + seg.end2D.y) / 2;
 const labelText = seg.exactText
 ? `${seg.exactText} (≈${seg.length.toFixed(2)})`
 : `${seg.length.toFixed(2)}`;

 return (
 <g key={seg.id}>
 <line
 x1={seg.start2D.x}
 y1={seg.start2D.y}
 x2={seg.end2D.x}
 y2={seg.end2D.y}
 stroke={strokeColor}
 strokeWidth={3.5}
 strokeDasharray="8 5"
 strokeLinecap="round"
 />
 <circle cx={seg.start2D.x} cy={seg.start2D.y} r={5} fill={strokeColor} />
 <circle cx={seg.end2D.x} cy={seg.end2D.y} r={5} fill={strokeColor} />
 {showMeasurements && (
 <g transform={`translate(${mx}, ${my - 14})`}>
 <rect
 x={-72}
 y={-14}
 width={144}
 height={28}
 rx={8}
 fill="#ffffff"
 stroke={strokeColor}
 strokeWidth={2}
 />
 <text
 x={0}
 y={5}
 textAnchor="middle"
 fill={strokeColor}
 fontSize={15}
 fontWeight={700}
 >
 {labelText}
 </text>
 </g>
 )}
 </g>
 );
 })}
 </svg>

          {showMeasurements && (
            <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-5 sm:left-5 w-44 sm:w-72 overflow-hidden rounded-[4px] bg-[var(--bg-surface)] p-2.5 sm:p-4">
              <div className="mb-1.5 sm:mb-2 flex items-center justify-between gap-2 pb-1.5 sm:pb-2">
                <span className="truncate text-[13px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
                  {SOLID_OPTIONS.find((s) => s.id === snapshot.solidType)?.label}
                </span>
                <span className="shrink-0 rounded-[4px] bg-[var(--brand-soft)] px-2 py-0.5 text-[12px] sm:text-[14px] font-bold text-[var(--brand)]">
                  {snapshot.isDevelopable ? `${unfoldDeg}°` : '3B'}
                </span>
              </div>
              {snapshot.solidType === 'sphere' ? (
                <dl className="space-y-1 sm:space-y-1.5 text-[12px] sm:text-[15px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Yarıçap (r)</dt>
                    <dd className="shrink-0 font-bold text-[var(--text-primary)]">
                      {snapshot.dimensions.r.toFixed(2)} br
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Çap (2r)</dt>
                    <dd className="shrink-0 font-bold text-[var(--text-primary)]">
                      {(2 * snapshot.dimensions.r).toFixed(2)} br
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Yüzey Alanı (4πr²)</dt>
                    <dd className="shrink-0 font-bold text-[var(--brand)]">
                      {snapshot.metrics.totalSurfaceArea.toFixed(2)} br²
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <dt className="font-semibold text-[var(--text-secondary)]">Hacim (4/3πr³)</dt>
                    <dd className="shrink-0 font-extrabold text-emerald-700">
                      {snapshot.metrics.volume.toFixed(2)} br³
                    </dd>
                  </div>
                </dl>
              ) : (
                <dl className="space-y-1 sm:space-y-1.5 text-[12px] sm:text-[15px]">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Taban Alanı</dt>
                    <dd className="shrink-0 font-bold text-[var(--text-primary)]">
                      {snapshot.metrics.baseArea.toFixed(2)} br²
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Yanal Alan</dt>
                    <dd className="shrink-0 font-bold text-[var(--text-primary)]">
                      {snapshot.metrics.lateralArea.toFixed(2)} br²
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-medium text-[var(--text-muted)]">Yüzey Alanı</dt>
                    <dd className="shrink-0 font-bold text-[var(--brand)]">
                      {snapshot.metrics.totalSurfaceArea.toFixed(2)} br²
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <dt className="font-semibold text-[var(--text-secondary)]">Hacim</dt>
                    <dd className="shrink-0 font-extrabold text-emerald-700">
                      {snapshot.metrics.volume.toFixed(2)} br³
                    </dd>
                  </div>
                  {snapshot.metrics.spaceDiagonal && (
                    <div className="flex items-center justify-between gap-2 text-orange-700">
                      <dt className="font-semibold">Cisim Köşegeni</dt>
                      <dd className="shrink-0 font-bold">
                        {snapshot.metrics.spaceDiagonal.exact} (≈
                        {snapshot.metrics.spaceDiagonal.value.toFixed(2)})
                      </dd>
                    </div>
                  )}
                  {snapshot.metrics.faceDiagonal && (
                    <div className="flex items-center justify-between gap-2 text-[var(--brand)]">
                      <dt className="font-semibold">Yüzey Köşegeni</dt>
                      <dd className="shrink-0 font-bold">
                        {snapshot.metrics.faceDiagonal.exact} (≈
                        {snapshot.metrics.faceDiagonal.value.toFixed(2)})
                      </dd>
                    </div>
                  )}
                  {snapshot.metrics.slantHeight !== null && (
                    <div className="flex items-center justify-between gap-2 text-purple-700">
                      <dt className="font-semibold">Ana Doğru (l)</dt>
                      <dd className="shrink-0 font-bold">
                        {snapshot.metrics.slantHeight.toFixed(2)} br
                      </dd>
                    </div>
                  )}
                  {snapshot.crossSection && (
                    <div className="flex items-center justify-between gap-2 pt-1 text-[var(--brand-soft-text)]">
                      <dt className="font-semibold">{snapshot.crossSection.label}</dt>
                      <dd className="shrink-0 font-bold">
                        {snapshot.crossSection.area.toFixed(2)} br²
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          )}

          {/* Mobil / Tablet Panel Açma Butonu */}
          <button
            type="button"
            onClick={() => setIsPanelOpen((prev) => !prev)}
            className="lg:hidden absolute top-2.5 right-2.5 z-20 flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--brand)] px-3 text-[12px] font-bold text-white hover:bg-[var(--brand-hover)]"
          >
            Cisim ve Ayarlar
          </button>

          {/* Alt Sol: 3B Sahne Yakınlaştırma Kontrolleri */}
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => applyZoom(zoomRef.current * 1.18)}
              className="flex h-9 w-9 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              aria-label="3B Yakınlaştır"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => applyZoom(zoomRef.current * 0.85)}
              className="flex h-9 w-9 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              aria-label="3B Uzaklaştır"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => applyZoom(1)}
              className="flex h-9 sm:h-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] px-2.5 sm:px-3.5 text-[12px] sm:text-[15px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              %{Math.round(zoomFactor * 100)}
            </button>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-5 bg-[var(--bg-surface)] px-3 sm:px-6 py-2.5 sm:py-3.5">
          {snapshot.isDevelopable ? (
            <>
              <button
                type="button"
                onClick={handleToggleAnimateUnfold}
                className="flex h-10 sm:h-12 min-w-[106px] sm:min-w-[148px] cursor-pointer items-center justify-center rounded-[4px] bg-[var(--brand)] px-3 sm:px-5 text-[13px] sm:text-[16px] font-bold text-white transition-colors hover:bg-[var(--brand-hover)]"
              >
                {isAnimating
                  ? 'Durdur'
                  : snapshot.unfoldProgress > 0.5
                    ? 'Kapat (3B)'
                    : 'Aç (Açınım)'}
              </button>

              <div className="flex flex-1 flex-col gap-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] sm:text-[15px] font-bold text-[var(--text-secondary)]">
                  <span className="hidden sm:inline">0° Kapalı (3B)</span>
                  <span className="text-[var(--brand)]">
                    Açınım: {unfoldDeg}° (%{Math.round(snapshot.unfoldProgress * 100)})
                  </span>
                  <span className="hidden sm:inline">90° Düz Açınım (2B)</span>
                </div>
                <input
                  type="range"
                  aria-label="Açınım Kaydırıcısı"
                  min={0}
                  max={1}
                  step={0.01}
                  value={snapshot.unfoldProgress}
                  onChange={(e) => handleUnfoldSlider(parseFloat(e.target.value))}
                  className="h-3 w-full cursor-pointer accent-[#dc2626]"
                />
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="rounded-[4px] bg-[var(--bg-subtle)] px-3 sm:px-4 py-1.5 sm:py-2 text-[12px] sm:text-[15px] font-extrabold text-[var(--brand-soft-text)]">
                  Küre düzlemsel açılamaz
                </span>
              </div>
              <input
                type="range"
                aria-label="Açınım Kaydırıcısı"
                min={0}
                max={1}
                step={0.01}
                value={0}
                disabled
                readOnly
                className="h-3 flex-1 cursor-not-allowed opacity-40 accent-slate-400"
              />
            </div>
          )}
        </div>
      </div>

      {isPanelOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setIsPanelOpen(false)}
        />
      )}

      <aside
        className={`flex flex-col gap-4 sm:gap-5 overflow-y-auto bg-[var(--bg-surface)] p-4 sm:p-5 ${
          isPanelOpen
            ? 'fixed inset-x-0 bottom-0 h-[58dvh] z-40 md:inset-x-auto md:inset-y-0 md:right-0 md:h-auto md:w-[340px] lg:static lg:w-[340px] xl:w-[360px] lg:shrink-0'
            : 'hidden lg:flex lg:w-[340px] xl:w-[360px] lg:shrink-0'
        }`}
      >
        <div className="flex items-center justify-between lg:hidden pb-1">
          <span className="text-[14px] font-extrabold text-[var(--text-primary)]">3B Cisim Ayarları</span>
          <button
            type="button"
            onClick={() => setIsPanelOpen(false)}
            className="h-8 cursor-pointer rounded-[4px] bg-[var(--bg-subtle)] px-3 text-[12px] font-bold text-[var(--text-primary)]"
          >
            Kapat
          </button>
        </div>

        <section>
          <h2 className="mb-2.5 text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
            Katı Cisim Seçimi
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {SOLID_OPTIONS.map((opt) => {
              const active = snapshot.solidType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSolidChange(opt.id)}
                  className={`flex min-h-[42px] sm:min-h-[48px] cursor-pointer items-center justify-center rounded-[4px] px-2 py-1.5 text-center text-[13px] sm:text-[15px] font-bold leading-tight transition-colors ${
                    active
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="pt-2">
          <h2 className="mb-2.5 text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
            Boyutlar (Birim)
          </h2>
          <div className="space-y-3">
            {dimKeys.map(({ key, label }) => {
              const val = snapshot.dimensions[key];
              return (
                <div key={key} className="flex items-center justify-between gap-2">
                  <label className="text-[14px] sm:text-[15px] font-semibold text-[var(--text-secondary)]">
                    {label}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleDimensionChange(key, Math.max(0.5, +(val - 0.5).toFixed(1)))
                      }
                      className="flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-subtle)] text-[18px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={0.5}
                      max={20}
                      step={0.5}
                      value={val}
                      onChange={(e) => handleDimensionChange(key, parseFloat(e.target.value))}
                      className="h-10 sm:h-11 w-16 sm:w-20 rounded-[4px] bg-[var(--bg-subtle)] text-center text-[15px] sm:text-[16px] font-bold text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleDimensionChange(key, Math.min(20, +(val + 0.5).toFixed(1)))
                      }
                      className="flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-subtle)] text-[18px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="pt-2">
          <h2 className="mb-2.5 text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
            İç ve Yüzey Elemanları
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                handleToggleOverlay({ showSpaceDiagonal: !toggles.showSpaceDiagonal })
              }
              className={`flex min-h-[42px] sm:min-h-[48px] cursor-pointer items-center justify-center rounded-[4px] px-3 text-[13px] sm:text-[15px] font-bold transition-colors ${
                toggles.showSpaceDiagonal
                  ? 'bg-orange-600 text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Cisim Köşegeni
            </button>

            <button
              type="button"
              onClick={() =>
                handleToggleOverlay({ showFaceDiagonal: !toggles.showFaceDiagonal })
              }
              className={`flex min-h-[42px] sm:min-h-[48px] cursor-pointer items-center justify-center rounded-[4px] px-3 text-[13px] sm:text-[15px] font-bold transition-colors ${
                toggles.showFaceDiagonal
                  ? 'bg-[var(--brand)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Yüzey Köşegeni
            </button>

            <button
              type="button"
              onClick={() => handleToggleOverlay({ showHeight: !toggles.showHeight })}
              className={`flex min-h-[42px] sm:min-h-[48px] cursor-pointer items-center justify-center rounded-[4px] px-3 text-[13px] sm:text-[15px] font-bold transition-colors ${
                toggles.showHeight
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Yükseklik (h)
            </button>

            <button
              type="button"
              onClick={() =>
                handleToggleOverlay({ showSlantHeight: !toggles.showSlantHeight })
              }
              className={`flex min-h-[42px] sm:min-h-[48px] cursor-pointer items-center justify-center rounded-[4px] px-3 text-[13px] sm:text-[15px] font-bold transition-colors ${
                toggles.showSlantHeight
                  ? 'bg-purple-600 text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              Ana Doğru (l)
            </button>
          </div>

          <div className="mt-3 rounded-[4px] bg-[var(--bg-subtle)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[14px] sm:text-[15px] font-bold text-[var(--text-primary)]">
                Kesit Düzlemi
              </span>
              <button
                type="button"
                onClick={() =>
                  handleToggleOverlay({
                    crossSection: {
                      ...toggles.crossSection,
                      enabled: !toggles.crossSection.enabled,
                    },
                  })
                }
                className={`h-9 cursor-pointer rounded-[4px] px-3 text-[14px] font-bold ${
                  toggles.crossSection.enabled
                    ? 'bg-amber-600 text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {toggles.crossSection.enabled ? 'Açık' : 'Kapalı'}
              </button>
            </div>

            {toggles.crossSection.enabled && (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {(['horizontal', 'vertical'] as const).map((orient) => (
                    <button
                      key={orient}
                      type="button"
                      onClick={() =>
                        handleToggleOverlay({
                          crossSection: {
                            ...toggles.crossSection,
                            orientation: orient,
                          },
                        })
                      }
                      className={`h-10 cursor-pointer rounded-[4px] text-[14px] font-bold ${
                        toggles.crossSection.orientation === orient
                          ? 'bg-amber-600 text-white'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {orient === 'horizontal' ? 'Yatay' : 'Dikey'}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  aria-label="Kesit Konumu"
                  min={0.05}
                  max={0.95}
                  step={0.01}
                  value={toggles.crossSection.position}
                  onChange={(e) =>
                    handleToggleOverlay({
                      crossSection: {
                        ...toggles.crossSection,
                        position: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="h-2.5 w-full cursor-pointer accent-[#dc2626]"
                />
              </div>
            )}
          </div>
        </section>

        <section className="pt-2 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-[14px] sm:text-[15px] font-bold text-[var(--text-secondary)]">
              <span>Şeffaflık (X-Ray)</span>
              <span>%{Math.round((1 - xrayOpacity) * 100)}</span>
            </div>
            <input
              type="range"
              aria-label="Şeffaflık (X-Ray)"
              min={0.18}
              max={0.95}
              step={0.02}
              value={xrayOpacity}
              onChange={(e) => setXrayOpacity(parseFloat(e.target.value))}
              className="h-2.5 w-full cursor-pointer accent-[#dc2626]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['perspective', 'orthographic'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleProjectionChange(mode)}
                className={`h-10 sm:h-11 cursor-pointer rounded-[4px] text-[14px] sm:text-[15px] font-bold ${
                  projection === mode
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {mode === 'perspective' ? 'Perspektif' : 'Ortografik'}
              </button>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
