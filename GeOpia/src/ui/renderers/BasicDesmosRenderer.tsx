import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
 BasicDesmosEngine,
 type ContainerSlot,
 type CursorStep,
 type FunctionEntry,
 type MathNode,
 type ParamName,
 type PlotPoint,
} from '../../engines/BasicDesmosEngine';
import type { GeoPerfSettings } from '../../engines/performanceGovernor';
import type { ThemeMode } from '../useTheme';
import { MathBlockKeypad, type KeypadAction } from './MathBlockKeypad';

interface BasicDesmosRendererProps {
 showMeasurements: boolean;
 clearSignal: number;
 theme: ThemeMode;
 perf: GeoPerfSettings & { recordFrame: (ms: number) => void };
}

interface Viewport2D {
 xMin: number;
 xMax: number;
 yMin: number;
 yMax: number;
}

interface HighlightedPoint {
 id: string;
 x: number;
 y: number;
 kind: 'root' | 'yintercept' | 'min' | 'max' | 'intersection';
 label: string;
 color: string;
}

const DEFAULT_VIEWPORT: Viewport2D = {
 xMin: -8,
 xMax: 8,
 yMin: -5.5,
 yMax: 5.5,
};

const SLOT_LABELS: Record<ContainerSlot, string> = {
 num: 'Pay',
 den: 'Payda',
 base: 'Taban',
 exp: 'Üs',
 radicand: 'Kök İçi',
 degree: 'Kök Derecesi',
 inner: 'Blok İçi',
};

function stepsEqual(a: CursorStep[], b: CursorStep[]): boolean {
 if (a.length !== b.length) return false;
 for (let i = 0; i < a.length; i++) {
 if (a[i].nodeIndex !== b[i].nodeIndex || a[i].slot !== b[i].slot) return false;
 }
 return true;
}

function collectUsedParams(nodes: MathNode[], out: Set<ParamName>): void {
 for (const n of nodes) {
 if (n.type === 'parameter') {
 out.add(n.name);
 } else if (n.type === 'fraction') {
 collectUsedParams(n.num, out);
 collectUsedParams(n.den, out);
 } else if (n.type === 'power') {
 collectUsedParams(n.base, out);
 collectUsedParams(n.exp, out);
 } else if (n.type === 'sqrt') {
 collectUsedParams(n.radicand, out);
 } else if (n.type === 'nthroot') {
 collectUsedParams(n.degree, out);
 collectUsedParams(n.radicand, out);
 } else if (n.type === 'abs' || n.type === 'trig' || n.type === 'paren') {
 collectUsedParams(n.inner, out);
 } else if (n.type === 'log') {
 collectUsedParams(n.base, out);
 collectUsedParams(n.inner, out);
 }
 }
}

function niceTickStep(range: number): number {
 const rough = range / 10;
 const pow10 = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, rough))));
 const frac = rough / pow10;
 if (frac < 1.5) return pow10;
 if (frac < 3.5) return 2 * pow10;
 if (frac < 7.5) return 5 * pow10;
 return 10 * pow10;
}

interface MathSeqViewProps {
 nodes: MathNode[];
 path: CursorStep[];
 isActiveFn: boolean;
 cursorSteps: CursorStep[];
 cursorIndex: number;
 onSelectSlot: (steps: CursorStep[], index: number) => void;
}

const MathSeqView = React.memo(function MathSeqView({
  nodes,
  path,
  isActiveFn,
  cursorSteps,
  cursorIndex,
  onSelectSlot,
}: MathSeqViewProps): React.ReactElement {
 const isThisSeqActive = isActiveFn && stepsEqual(path, cursorSteps);

 const renderCaret = (idx: number) =>
 isThisSeqActive && cursorIndex === idx ? (
 <span
 aria-label="Aktif İmleç"
 className="mx-0.5 inline-block h-6 w-[2.5px] rounded-[2px] bg-[var(--brand)] align-middle"
 />
 ) : null;

 if (nodes.length === 0) {
 return (
 <span
 onClick={(e) => {
 e.stopPropagation();
 onSelectSlot(path, 0);
 }}
 className={`inline-flex min-h-[30px] min-w-[30px] cursor-pointer items-center justify-center rounded-[4px] px-1.5 text-[15px] ${
            isThisSeqActive
              ? 'bg-[var(--brand-soft)] text-[var(--brand)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
 }`}
 >
 {isThisSeqActive ? renderCaret(0) : '□'}
 </span>
 );
 }

 return (
 <span
 onClick={(e) => {
 e.stopPropagation();
 onSelectSlot(path, nodes.length);
 }}
 className={`inline-flex flex-wrap items-center gap-0.5 rounded-[4px] px-0.5 ${
 isThisSeqActive && path.length > 0 ? 'bg-[var(--brand-soft)]' : ''
 }`}
 >
 {renderCaret(0)}
 {nodes.map((node, idx) => {
 const afterCaret = renderCaret(idx + 1);
 const childPath = (slot: ContainerSlot): CursorStep[] => [
 ...path,
 { nodeIndex: idx, slot },
 ];

 const wrap = (content: React.ReactNode) => (
 <React.Fragment key={node.id}>
 <span
 onClick={(e) => {
 e.stopPropagation();
 onSelectSlot(path, idx + 1);
 }}
 className="inline-flex items-center"
 >
 {content}
 </span>
 {afterCaret}
 </React.Fragment>
 );

 switch (node.type) {
 case 'number':
 return wrap(
 <span className="font-mono text-[17px] font-bold text-[var(--text-primary)]">
 {node.value}
 </span>
 );
 case 'variable':
 return wrap(
 <span className="font-serif text-[18px] font-bold italic text-[var(--brand)]">
 x
 </span>
 );
 case 'constant':
 return wrap(
 <span className="font-serif text-[18px] font-bold text-indigo-700">
 {node.name === 'pi' ? 'π' : 'e'}
 </span>
 );
 case 'parameter':
 return wrap(
 <span className="rounded bg-amber-100 px-1 font-serif text-[17px] font-bold italic text-[var(--text-primary)]">
 {node.name}
 </span>
 );
 case 'operator':
 return wrap(
 <span className="px-1 text-[17px] font-bold text-[var(--text-secondary)]">
 {node.op === '*' ? '·' : node.op === '-' ? '−' : node.op === '/' ? '÷' : '+'}
 </span>
 );
 case 'fraction':
 return wrap(
 <span className="mx-1 inline-flex flex-col items-center align-middle">
 <span className="px-1 pb-0.5">
 <MathSeqView
 nodes={node.num}
 path={childPath('num')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 <span className="h-[2px] w-full min-w-[28px] bg-[var(--text-primary)]" />
 <span className="px-1 pt-0.5">
 <MathSeqView
 nodes={node.den}
 path={childPath('den')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 </span>
 );
 case 'sqrt':
 return wrap(
 <span className="mx-0.5 inline-flex items-stretch">
 <span className="text-[20px] font-extrabold leading-none text-[var(--text-primary)]">
 √
 </span>
 <span className="border-t-2 border-[var(--text-primary)] px-1 pt-0.5">
 <MathSeqView
 nodes={node.radicand}
 path={childPath('radicand')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 </span>
 );
 case 'nthroot':
 return wrap(
 <span className="mx-0.5 inline-flex items-stretch">
 <span className="self-start text-[12px] -mr-0.5">
 <MathSeqView
 nodes={node.degree}
 path={childPath('degree')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 <span className="text-[20px] font-extrabold leading-none text-[var(--text-primary)]">
 √
 </span>
 <span className="border-t-2 border-[var(--text-primary)] px-1 pt-0.5">
 <MathSeqView
 nodes={node.radicand}
 path={childPath('radicand')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 </span>
 );
 case 'power':
 return wrap(
 <span className="mx-0.5 inline-flex items-baseline">
 <MathSeqView
 nodes={node.base}
 path={childPath('base')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 <span className="-translate-y-2.5 scale-90">
 <MathSeqView
 nodes={node.exp}
 path={childPath('exp')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 </span>
 );
 case 'abs':
 return wrap(
 <span className="mx-0.5 inline-flex items-center">
 <span className="text-[19px] font-bold text-[var(--text-primary)]">|</span>
 <MathSeqView
 nodes={node.inner}
 path={childPath('inner')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 <span className="text-[19px] font-bold text-[var(--text-primary)]">|</span>
 </span>
 );
 case 'paren':
 return wrap(
 <span className="mx-0.5 inline-flex items-center">
 <span className="text-[19px] font-bold text-[var(--text-secondary)]">(</span>
 <MathSeqView
 nodes={node.inner}
 path={childPath('inner')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 <span className="text-[19px] font-bold text-[var(--text-secondary)]">)</span>
 </span>
 );
 case 'trig':
 return wrap(
 <span className="mx-0.5 inline-flex items-center">
 <span className="font-mono text-[16px] font-bold text-indigo-700">
 {node.fn}(
 </span>
 <MathSeqView
 nodes={node.inner}
 path={childPath('inner')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 <span className="font-mono text-[16px] font-bold text-indigo-700">)</span>
 </span>
 );
 case 'log':
 return wrap(
 <span className="mx-0.5 inline-flex items-baseline">
 <span className="font-mono text-[16px] font-bold text-indigo-700">
 log
 </span>
 {node.base.length > 0 && (
 <span className="translate-y-1.5 scale-75">
 <MathSeqView
 nodes={node.base}
 path={childPath('base')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 </span>
 )}
 <span className="font-mono text-[16px] font-bold text-indigo-700">(</span>
 <MathSeqView
 nodes={node.inner}
 path={childPath('inner')}
 isActiveFn={isActiveFn}
 cursorSteps={cursorSteps}
 cursorIndex={cursorIndex}
 onSelectSlot={onSelectSlot}
 />
 <span className="font-mono text-[16px] font-bold text-indigo-700">)</span>
 </span>
 );
 }
      })}
    </span>
  );
});

export function BasicDesmosRenderer({
 showMeasurements,
 clearSignal,
 theme,
 perf,
}: BasicDesmosRendererProps): React.ReactElement {
 const engineRef = useRef<BasicDesmosEngine>(new BasicDesmosEngine());
 const plotContainerRef = useRef<HTMLDivElement | null>(null);
 const panRef = useRef<{
 active: boolean;
 pointerId: number;
 lastX: number;
 lastY: number;
 }>({ active: false, pointerId: -1, lastX: 0, lastY: 0 });
 const panRafRef = useRef<number | null>(null);
 const pendingDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
 const wheelTimerRef = useRef<number | null>(null);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; viewport: Viewport2D } | null>(null);

  useEffect(() => {
    return () => {
      if (panRafRef.current !== null) cancelAnimationFrame(panRafRef.current);
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    };
  }, []);

 const [plotSize, setPlotSize] = useState<{ w: number; h: number }>({
 w: 960,
 h: 720,
 });
 const [viewport, setViewport] = useState<Viewport2D>(DEFAULT_VIEWPORT);
 const [activeFnId, setActiveFnId] = useState<string>('');
 const [selectedPoint, setSelectedPoint] = useState<HighlightedPoint | null>(null);
 const [version, setVersion] = useState<number>(0);

 const bump = useCallback(() => setVersion((v) => v + 1), []);

 useEffect(() => {
 const eng = engineRef.current;
 if (eng.getFunctions().length === 0) {
 const f1 = eng.addFunction('=');
 setActiveFnId(f1.id);
 bump();
 }
 }, [bump]);

 useEffect(() => {
 const el = plotContainerRef.current;
 if (!el) return;
 const update = (w: number, h: number) => {
 if (w < 50 || h < 50) return;
 setPlotSize({ w, h });
 };
 const rect = el.getBoundingClientRect();
 update(rect.width, rect.height);
 const obs = new ResizeObserver((entries) => {
 for (const e of entries) update(e.contentRect.width, e.contentRect.height);
 });
 obs.observe(el);
 return () => obs.disconnect();
 }, []);

 useEffect(() => {
 if (clearSignal === 0) return;
 const eng = engineRef.current;
 for (const f of [...eng.getFunctions()]) {
 eng.removeFunction(f.id);
 }
 const f1 = eng.addFunction('=');
 setActiveFnId(f1.id);
 setViewport(DEFAULT_VIEWPORT);
 setSelectedPoint(null);
 bump();
 }, [clearSignal, bump]);

 const functions = engineRef.current.getFunctions();
 const activeFn: FunctionEntry | undefined =
 functions.find((f) => f.id === activeFnId) ?? functions[0];

 const handleKeypadAction = (action: KeypadAction) => {
 if (!activeFn) return;
 const eng = engineRef.current;
 const id = activeFn.id;

 switch (action.kind) {
 case 'digit': {
 const seq = eng.getActiveSequence(id);
 const prev = activeFn.cursor.index > 0 ? seq[activeFn.cursor.index - 1] : undefined;
 if (prev && prev.type === 'number') {
 if (action.value === '.' && prev.value.includes('.')) break;
 prev.value += action.value;
 } else {
 eng.insertBlock(id, {
 type: 'number',
 value: action.value === '.' ? '0.' : action.value,
 });
 }
 break;
 }
 case 'variable':
 eng.insertBlock(id, { type: 'variable', name: 'x' });
 break;
 case 'constant':
 eng.insertBlock(id, { type: 'constant', name: action.name });
 break;
 case 'parameter':
 eng.insertBlock(id, { type: 'parameter', name: action.name });
 break;
 case 'operator':
 eng.insertBlock(id, { type: 'operator', op: action.op });
 break;
 case 'relation':
 eng.setFunctionRelation(id, action.rel);
 break;
 case 'fraction':
 eng.insertBlock(id, { type: 'fraction' });
 break;
 case 'sqrt':
 eng.insertBlock(id, { type: 'sqrt' });
 break;
 case 'nthroot':
 eng.insertBlock(id, { type: 'nthroot' });
 break;
 case 'square': {
 const seq = eng.getActiveSequence(id);
 if (activeFn.cursor.index > 0 && seq[activeFn.cursor.index - 1].type !== 'operator') {
 const prevNode = seq.splice(activeFn.cursor.index - 1, 1)[0];
 activeFn.cursor.index -= 1;
 eng.insertBlock(id, {
 type: 'power',
 base: [prevNode],
 exp: [eng.createNode({ type: 'number', value: '2' })],
 });
 eng.exitCurrentContainer(id);
 } else {
 eng.insertBlock(id, {
 type: 'power',
 base: [],
 exp: [eng.createNode({ type: 'number', value: '2' })],
 });
 }
 break;
 }
 case 'power': {
 const seq = eng.getActiveSequence(id);
 if (activeFn.cursor.index > 0 && seq[activeFn.cursor.index - 1].type !== 'operator') {
 const prevNode = seq.splice(activeFn.cursor.index - 1, 1)[0];
 activeFn.cursor.index -= 1;
 eng.insertBlock(id, { type: 'power', base: [prevNode], exp: [] });
 } else {
 eng.insertBlock(id, { type: 'power' });
 }
 break;
 }
 case 'abs':
 eng.insertBlock(id, { type: 'abs' });
 break;
 case 'paren':
 eng.insertBlock(id, { type: 'paren' });
 break;
 case 'trig':
 eng.insertBlock(id, { type: 'trig', fn: action.fn });
 break;
 case 'log':
 eng.insertBlock(id, { type: 'log' });
 break;
 case 'ln':
 eng.insertBlock(id, {
 type: 'log',
 base: [eng.createNode({ type: 'constant', name: 'e' })],
 inner: [],
 });
 eng.stepRight(id);
 break;
 case 'left':
 eng.stepLeft(id);
 break;
 case 'right':
 eng.stepRight(id);
 break;
 case 'backspace':
 eng.backspace(id);
 break;
 case 'exit':
 eng.exitCurrentContainer(id);
 break;
 }

 setSelectedPoint(null);
 bump();
 };

  const handlePlotPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchStartRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        viewport,
      };
      panRef.current.active = false;
      setIsInteracting(true);
      return;
    }
    panRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    setIsInteracting(true);
  };

  const handlePlotPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchStartRef.current.dist > 10 && dist > 10) {
        const factor = pinchStartRef.current.dist / dist;
        const base = pinchStartRef.current.viewport;
        const cx = (base.xMin + base.xMax) / 2;
        const cy = (base.yMin + base.yMax) / 2;
        const hw = Math.max(0.5, Math.min(200, ((base.xMax - base.xMin) / 2) * factor));
        const hh = Math.max(0.5, Math.min(200, ((base.yMax - base.yMin) / 2) * factor));
        setViewport({ xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh });
      }
      return;
    }
    if (!panRef.current.active || panRef.current.pointerId !== e.pointerId) return;
    pendingDeltaRef.current.dx += e.clientX - panRef.current.lastX;
    pendingDeltaRef.current.dy += e.clientY - panRef.current.lastY;
    panRef.current.lastX = e.clientX;
    panRef.current.lastY = e.clientY;

    if (panRafRef.current !== null) return;
    panRafRef.current = requestAnimationFrame(() => {
      panRafRef.current = null;
      const t0 = performance.now();
      const { dx, dy } = pendingDeltaRef.current;
      pendingDeltaRef.current = { dx: 0, dy: 0 };
      if (dx === 0 && dy === 0) return;

      setViewport((v) => {
        const worldDx = (dx / plotSize.w) * (v.xMax - v.xMin);
        const worldDy = (dy / plotSize.h) * (v.yMax - v.yMin);
        return {
          xMin: v.xMin - worldDx,
          xMax: v.xMax - worldDx,
          yMin: v.yMin + worldDy,
          yMax: v.yMax + worldDy,
        };
      });
      perf.recordFrame(performance.now() - t0 + 8);
    });
  };

  const handlePlotPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (panRef.current.pointerId === e.pointerId) {
      panRef.current.active = false;
      panRef.current.pointerId = -1;
      setIsInteracting(false);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

 const zoomViewport = (factor: number) => {
 setIsInteracting(true);
 if (wheelTimerRef.current !== null) {
 window.clearTimeout(wheelTimerRef.current);
 }
 wheelTimerRef.current = window.setTimeout(() => {
 setIsInteracting(false);
 }, 160);
 setViewport((v) => {
 const cx = (v.xMin + v.xMax) / 2;
 const cy = (v.yMin + v.yMax) / 2;
 const hw = ((v.xMax - v.xMin) / 2) * factor;
 const hh = ((v.yMax - v.yMin) / 2) * factor;
 return { xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh };
 });
 };

 const toScreen = useCallback(
 (pt: PlotPoint): PlotPoint => ({
 x: ((pt.x - viewport.xMin) / (viewport.xMax - viewport.xMin)) * plotSize.w,
 y: ((viewport.yMax - pt.y) / (viewport.yMax - viewport.yMin)) * plotSize.h,
 }),
 [viewport, plotSize]
 );

 const usedParams = useMemo(() => {
 const set = new Set<ParamName>();
 for (const f of functions) {
 collectUsedParams(f.root, set);
 }
 return Array.from(set);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [functions, version]);

 const plotData = useMemo(() => {
 const eng = engineRef.current;
 const visibleFns = functions.filter((f) => f.visible && f.root.length > 0);
 const graphs = visibleFns.map((f) => ({
 fn: f,
 sampled: eng.sampleFunction(
 f.id,
 viewport.xMin,
 viewport.xMax,
 viewport.yMin,
 viewport.yMax,
 perf.desmosSampleCount
 ),
 }));

 const points: HighlightedPoint[] = [];
 const skipCrit = (isInteracting && perf.deferCritDuringDrag) || perf.desmosCritSamples <= 0;
 if (!skipCrit) {
 for (const f of visibleFns) {
 const crit = eng.findCriticalPoints(f.id, viewport.xMin, viewport.xMax, perf.desmosCritSamples);
 crit.roots.forEach((p, idx) =>
 points.push({
 id: `${f.id}_root_${idx}`,
 x: p.x,
 y: p.y,
 kind: 'root',
 label: 'Kök',
 color: f.color,
 })
 );
 if (
 crit.yIntercept &&
 crit.yIntercept.y >= viewport.yMin &&
 crit.yIntercept.y <= viewport.yMax
 ) {
 points.push({
 id: `${f.id}_yint`,
 x: crit.yIntercept.x,
 y: crit.yIntercept.y,
 kind: 'yintercept',
 label: 'y-keseni',
 color: f.color,
 });
 }
 crit.localMinima.forEach((p, idx) =>
 points.push({
 id: `${f.id}_min_${idx}`,
 x: p.x,
 y: p.y,
 kind: 'min',
 label: 'Yerel Min',
 color: f.color,
 })
 );
 crit.localMaxima.forEach((p, idx) =>
 points.push({
 id: `${f.id}_max_${idx}`,
 x: p.x,
 y: p.y,
 kind: 'max',
 label: 'Yerel Max',
 color: f.color,
 })
 );
 }

 for (let i = 0; i < visibleFns.length; i++) {
 for (let j = i + 1; j < visibleFns.length; j++) {
 const hits = eng.findIntersections(
 visibleFns[i].id,
 visibleFns[j].id,
 viewport.xMin,
 viewport.xMax,
 perf.desmosCritSamples
 );
 hits.forEach((p, idx) => {
 if (p.y >= viewport.yMin && p.y <= viewport.yMax) {
 points.push({
 id: `inter_${i}_${j}_${idx}`,
 x: p.x,
 y: p.y,
 kind: 'intersection',
 label: 'Kesişim',
 color: theme === 'dark' ? '#f8f4f4' : '#1a1112',
 });
 }
 });
 }
 }
 }

 return { graphs, points };
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [functions, viewport, version, isInteracting, perf.desmosSampleCount, perf.desmosCritSamples, perf.deferCritDuringDrag, theme]);

  const { xTicks, yTicks } = useMemo(() => {
    const xStep = niceTickStep(viewport.xMax - viewport.xMin);
    const yStep = niceTickStep(viewport.yMax - viewport.yMin);
    const xt: number[] = [];
    for (let x = Math.ceil(viewport.xMin / xStep) * xStep; x <= viewport.xMax; x += xStep) {
      xt.push(Math.round(x * 1e6) / 1e6);
    }
    const yt: number[] = [];
    for (let y = Math.ceil(viewport.yMin / yStep) * yStep; y <= viewport.yMax; y += yStep) {
      yt.push(Math.round(y * 1e6) / 1e6);
    }
    return { xTicks: xt, yTicks: yt };
  }, [viewport]);

 const origin = toScreen({ x: 0, y: 0 });
 const paramsMap = engineRef.current.getParameters();
 const activeStep = activeFn?.cursor.steps[activeFn.cursor.steps.length - 1];

  return (
    <div className="relative flex flex-1 min-h-0 w-full overflow-hidden">
      {isPanelOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setIsPanelOpen(false)}
        />
      )}

      <aside
        className={`flex flex-col min-h-0 bg-[var(--bg-surface)] ${
          isPanelOpen
            ? 'fixed inset-x-0 bottom-0 h-[62dvh] z-40 md:inset-x-auto md:inset-y-0 md:left-0 md:h-auto md:w-[380px] lg:static lg:w-[380px] xl:w-[440px] lg:shrink-0'
            : 'hidden lg:flex lg:w-[380px] xl:w-[440px] lg:shrink-0'
        }`}
      >
        <div className="flex-1 overflow-y-auto p-3 sm:p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] sm:text-[16px] font-extrabold text-[var(--text-primary)]">
              Fonksiyonlar
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const created = engineRef.current.addFunction('=');
                  setActiveFnId(created.id);
                  bump();
                }}
                className="flex h-9 sm:h-10 cursor-pointer items-center rounded-[4px] bg-[var(--brand)] px-3 text-[13px] sm:text-[15px] font-bold text-white hover:bg-[var(--brand-hover)]"
              >
                + Fonksiyon
              </button>
              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                className="lg:hidden flex h-9 cursor-pointer items-center rounded-[4px] bg-[var(--bg-subtle)] px-3 text-[12px] font-bold text-[var(--text-primary)]"
              >
                Kapat
              </button>
            </div>
          </div>

          {functions.map((fn) => {
            const isActive = activeFn?.id === fn.id;
            return (
              <div
                key={fn.id}
                onClick={() => setActiveFnId(fn.id)}
                className={`rounded-[4px] p-2.5 sm:p-3 transition-colors ${
                  isActive
                    ? 'bg-[var(--brand-soft)]'
                    : 'bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fn.visible = !fn.visible;
                        bump();
                      }}
                      aria-label={`${fn.label} görünürlük`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] transition-opacity"
                      style={{
                        backgroundColor: fn.color,
                        opacity: fn.visible ? 1 : 0.25,
                      }}
                    />
 <span className="text-[15px] font-extrabold text-[var(--text-primary)]">
 y {fn.relation}
 </span>
 </div>

 <div className="flex items-center gap-1.5">
 {isActive && activeStep && (
 <span className="rounded-[4px] bg-[var(--brand-soft)] px-2 py-0.5 text-[13px] font-bold text-[var(--brand-soft-text)]">
 {SLOT_LABELS[activeStep.slot]}
 </span>
 )}
 {functions.length > 1 && (
 <button
 type="button"
 onClick={(e) => {
 e.stopPropagation();
 engineRef.current.removeFunction(fn.id);
 const rest = engineRef.current.getFunctions();
 if (activeFnId === fn.id && rest[0]) {
 setActiveFnId(rest[0].id);
 }
 bump();
 }}
 className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] text-[16px] font-bold text-[var(--text-muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
 aria-label="Fonksiyonu sil"
 >
 ×
 </button>
 )}
 </div>
 </div>

 <div className="flex min-h-[48px] flex-wrap items-center rounded-[4px] bg-[var(--bg-surface)] px-3 py-2">
 <MathSeqView
 nodes={fn.root}
 path={[]}
 isActiveFn={isActive}
 cursorSteps={fn.cursor.steps}
 cursorIndex={fn.cursor.index}
 onSelectSlot={(steps, idx) => {
 setActiveFnId(fn.id);
 fn.cursor = { steps: [...steps], index: idx };
 bump();
 }}
 />
 </div>
 </div>
 );
 })}

 {usedParams.length > 0 && (
<div className="rounded-[4px] bg-[var(--bg-subtle)] p-3 space-y-2.5">
 <div className="text-[15px] font-extrabold text-[var(--text-primary)]">
 Parametre Sürgüleri
 </div>
 {usedParams.map((p) => (
 <div key={p} className="space-y-1">
 <div className="flex justify-between text-[15px] font-bold text-[var(--text-primary)]">
 <span>{p}</span>
 <span>{paramsMap[p].toFixed(1)}</span>
 </div>
 <input
 type="range"
 aria-label={`Parametre ${p}`}
 min={-10}
 max={10}
 step={0.1}
 value={paramsMap[p]}
 onChange={(e) => {
 engineRef.current.setParameter(p, parseFloat(e.target.value));
 bump();
 }}
 className="h-2.5 w-full cursor-pointer accent-[#dc2626]"
 />
 </div>
 ))}
 </div>
 )}
 </div>

 <MathBlockKeypad
 onAction={handleKeypadAction}
 isInsideContainer={(activeFn?.cursor.steps.length ?? 0) > 0}
 activeRelation={activeFn?.relation ?? '='}
 />
 </aside>

 <div
 ref={plotContainerRef}
 className="relative flex-1 min-w-0 min-h-0 overflow-hidden bg-[var(--bg-canvas)]"
 >
 <svg
 width={plotSize.w}
 height={plotSize.h}
 viewBox={`0 0 ${plotSize.w} ${plotSize.h}`}
 onPointerDown={handlePlotPointerDown}
 onPointerMove={handlePlotPointerMove}
 onPointerUp={handlePlotPointerUp}
 onPointerCancel={handlePlotPointerUp}
 onWheel={(e) => {
 e.preventDefault();
 zoomViewport(e.deltaY > 0 ? 1.12 : 0.89);
 }}
 className="block h-full w-full cursor-grab active:cursor-grabbing touch-none select-none"
 aria-label="Koordinat Düzlemi ve Fonksiyon Grafiği"
 >
 {xTicks.map((x) => {
 const sx = toScreen({ x, y: 0 }).x;
 return (
 <g key={`xg_${x}`}>
 <line
 x1={sx}
 y1={0}
 x2={sx}
 y2={plotSize.h}
 stroke={theme === "dark" ? "#2c1a1c" : "#eadcdc"}
 strokeWidth={1}
 />
 {x !== 0 && (
 <text
 x={sx}
 y={Math.min(plotSize.h - 10, Math.max(20, origin.y + 20))}
 textAnchor="middle"
 fill={theme === "dark" ? "#b8989b" : "#7a5457"}
 fontSize={15}
 fontWeight={600}
 >
 {x}
 </text>
 )}
 </g>
 );
 })}

 {yTicks.map((y) => {
 const sy = toScreen({ x: 0, y }).y;
 return (
 <g key={`yg_${y}`}>
 <line
 x1={0}
 y1={sy}
 x2={plotSize.w}
 y2={sy}
 stroke={theme === "dark" ? "#2c1a1c" : "#eadcdc"}
 strokeWidth={1}
 />
 {y !== 0 && (
 <text
 x={Math.min(plotSize.w - 30, Math.max(28, origin.x - 10))}
 y={sy + 5}
 textAnchor="end"
 fill={theme === "dark" ? "#b8989b" : "#7a5457"}
 fontSize={15}
 fontWeight={600}
 >
 {y}
 </text>
 )}
 </g>
 );
 })}

 <line
 x1={0}
 y1={origin.y}
 x2={plotSize.w}
 y2={origin.y}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2}
 />
 <line
 x1={origin.x}
 y1={0}
 x2={origin.x}
 y2={plotSize.h}
 stroke={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 strokeWidth={2}
 />

 {plotData.graphs.map(({ fn, sampled }) => (
 <g key={fn.id}>
 {sampled.polylines.map((poly, pIdx) => {
 if (poly.length < 2) return null;
 const screenPts = poly.map(toScreen);
 const dLine = screenPts
 .map(
 (pt, i) =>
 `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
 )
 .join(' ');

 let shadePath: string | null = null;
 if (sampled.shadeDirection !== 'none') {
 const edgeY = sampled.shadeDirection === 'above' ? 0 : plotSize.h;
 const first = screenPts[0];
 const last = screenPts[screenPts.length - 1];
 shadePath = `${dLine} L ${last.x.toFixed(1)} ${edgeY} L ${first.x.toFixed(1)} ${edgeY} Z`;
 }

 return (
 <g key={`${fn.id}_poly_${pIdx}`}>
 {shadePath && (
 <path d={shadePath} fill={fn.color} fillOpacity={0.14} />
 )}
 <path
 d={dLine}
 fill="none"
 stroke={fn.color}
 strokeWidth={3.2}
 strokeLinecap="round"
 strokeLinejoin="round"
 strokeDasharray={sampled.isStrictInequality ? '8 6' : undefined}
 />
 </g>
 );
 })}
 </g>
 ))}

 {showMeasurements &&
 plotData.points.map((pt) => {
 const s = toScreen(pt);
 const isSelected = selectedPoint?.id === pt.id;
 return (
 <g
 key={pt.id}
 onPointerDown={(e) => {
 e.stopPropagation();
 setSelectedPoint(isSelected ? null : pt);
 }}
 className="cursor-pointer"
 >
 <circle
 cx={s.x}
 cy={s.y}
 r={isSelected ? 9 : 7}
 fill={pt.color}
 stroke="#ffffff"
 strokeWidth={2.5}
 />
 </g>
 );
 })}

 {showMeasurements && selectedPoint && (() => {
 const s = toScreen(selectedPoint);
 const bx = Math.min(plotSize.w - 110, Math.max(110, s.x));
 const by = Math.max(48, s.y - 24);
 return (
 <g transform={`translate(${bx}, ${by})`}>
 <rect
 x={-98}
 y={-28}
 width={196}
 height={36}
 rx={3} fill={theme === "dark" ? "#f8f4f4" : "#1a1112"}
 />
 <text
 y={-5}
 textAnchor="middle"
 fill={theme === "dark" ? "#1a1112" : "#ffffff"}
 fontSize={15}
 fontWeight={700}
 >
 {selectedPoint.label}: ({selectedPoint.x.toFixed(2)},{' '}
 {selectedPoint.y.toFixed(2)})
 </text>
 </g>
 );
 })()}
 </svg>

        {/* Mobil / Tablet Fonksiyon Paneli Açma Butonu */}
        <button
          type="button"
          onClick={() => setIsPanelOpen((prev) => !prev)}
          className="lg:hidden absolute top-2.5 right-2.5 z-20 flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--brand)] px-3 text-[12px] font-bold text-white hover:bg-[var(--brand-hover)]"
        >
          Fonksiyonlar ({functions.length})
        </button>

        <div className="absolute right-2.5 bottom-2.5 sm:right-4 sm:bottom-4 flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => zoomViewport(0.8)}
            className="flex h-9 w-9 sm:h-12 sm:w-12 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            aria-label="Yakınlaştır"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomViewport(1.25)}
            className="flex h-9 w-9 sm:h-12 sm:w-12 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[18px] sm:text-[20px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            aria-label="Uzaklaştır"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setViewport(DEFAULT_VIEWPORT)}
            className="flex h-9 sm:h-12 cursor-pointer items-center justify-center rounded-[4px] bg-[var(--bg-surface)] px-3 sm:px-4 text-[13px] sm:text-[15px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            Sıfırla
          </button>
        </div>
 </div>
 </div>
 );
}
