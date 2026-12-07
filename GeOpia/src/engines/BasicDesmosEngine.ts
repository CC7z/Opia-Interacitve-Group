/**
 * GeoOpia — Kutu Bloklu AST Matematik İfade & Grafik Motoru (Basic Desmos Engine)
 *
 * Ham metin (string) yerine imleç tuzaksız yapısal AST (`MathNode`) kullanır.
 * `eval()` kullanmadan <0.2 ms hızda doğrudan AST değerlendirmesi yapar.
 * Asimptot/tanım kümesi kopma kontrolü, parametre sürgüleri, eşitsizlik taraması
 * ve sayısal (Brent/bisection) kritik nokta (kök, y-keseni, ekstremum, kesişim)
 * bulucu içerir.
 */

import { triggerHaptic } from './haptics';

// ============================================================================
// Kutu Bloklu AST Düğüm Tipleri
// ============================================================================

export type ParamName = 'a' | 'b' | 'c' | 'm' | 'n';
export type OperatorSymbol = '+' | '-' | '*' | '/';
export type TrigFnName = 'sin' | 'cos' | 'tan' | 'cot';
export type RelationType = '=' | '>' | '>=' | '<' | '<=';

export type ContainerSlot =
  | 'num'
  | 'den'
  | 'base'
  | 'exp'
  | 'radicand'
  | 'degree'
  | 'inner';

export interface NumberNode {
  id: string;
  type: 'number';
  value: string;
}

export interface VariableNode {
  id: string;
  type: 'variable';
  name: 'x';
}

export interface ConstantNode {
  id: string;
  type: 'constant';
  name: 'pi' | 'e';
}

export interface ParameterNode {
  id: string;
  type: 'parameter';
  name: ParamName;
}

export interface OperatorNode {
  id: string;
  type: 'operator';
  op: OperatorSymbol;
}

export interface FractionNode {
  id: string;
  type: 'fraction';
  num: MathNode[];
  den: MathNode[];
}

export interface PowerNode {
  id: string;
  type: 'power';
  base: MathNode[];
  exp: MathNode[];
}

export interface SqrtNode {
  id: string;
  type: 'sqrt';
  radicand: MathNode[];
}

export interface NthRootNode {
  id: string;
  type: 'nthroot';
  degree: MathNode[];
  radicand: MathNode[];
}

export interface AbsNode {
  id: string;
  type: 'abs';
  inner: MathNode[];
}

export interface TrigNode {
  id: string;
  type: 'trig';
  fn: TrigFnName;
  inner: MathNode[];
}

export interface LogNode {
  id: string;
  type: 'log';
  base: MathNode[]; // Boşsa taban 10 kabul edilir
  inner: MathNode[];
}

export interface ParenNode {
  id: string;
  type: 'paren';
  inner: MathNode[];
}

export type ContainerMathNode =
  | FractionNode
  | PowerNode
  | SqrtNode
  | NthRootNode
  | AbsNode
  | TrigNode
  | LogNode
  | ParenNode;

export type MathNode =
  | NumberNode
  | VariableNode
  | ConstantNode
  | ParameterNode
  | OperatorNode
  | ContainerMathNode;

export type MathNodeInput =
  | { type: 'number'; value: string }
  | { type: 'variable'; name: 'x' }
  | { type: 'constant'; name: 'pi' | 'e' }
  | { type: 'parameter'; name: ParamName }
  | { type: 'operator'; op: OperatorSymbol }
  | { type: 'fraction'; num?: MathNode[]; den?: MathNode[] }
  | { type: 'power'; base?: MathNode[]; exp?: MathNode[] }
  | { type: 'sqrt'; radicand?: MathNode[] }
  | { type: 'nthroot'; degree?: MathNode[]; radicand?: MathNode[] }
  | { type: 'abs'; inner?: MathNode[] }
  | { type: 'trig'; fn: TrigFnName; inner?: MathNode[] }
  | { type: 'log'; base?: MathNode[]; inner?: MathNode[] }
  | { type: 'paren'; inner?: MathNode[] };

export interface CursorStep {
  nodeIndex: number;
  slot: ContainerSlot;
}

export interface CursorPath {
  steps: CursorStep[];
  index: number;
}

export interface PlotPoint {
  x: number;
  y: number;
}

export interface FunctionEntry {
  id: string;
  label: string;
  root: MathNode[];
  cursor: CursorPath;
  color: string;
  visible: boolean;
  relation: RelationType;
}

export interface SampledGraph {
  functionId: string;
  polylines: PlotPoint[][];
  relation: RelationType;
  shadeDirection: 'none' | 'above' | 'below';
  isStrictInequality: boolean;
  hasDiscontinuity: boolean;
}

export interface CriticalPointsReport {
  roots: PlotPoint[];
  yIntercept: PlotPoint | null;
  localMinima: PlotPoint[];
  localMaxima: PlotPoint[];
}

export interface IntersectionPoint extends PlotPoint {
  fnId1: string;
  fnId2: string;
}

export interface ParameterMap {
  a: number;
  b: number;
  c: number;
  m: number;
  n: number;
}

// ============================================================================
// Kapsayıcı Slot Yardımcıları
// ============================================================================

function getContainerSlots(node: MathNode): ContainerSlot[] {
  switch (node.type) {
    case 'fraction':
      return ['num', 'den'];
    case 'power':
      return ['base', 'exp'];
    case 'sqrt':
      return ['radicand'];
    case 'nthroot':
      return ['degree', 'radicand'];
    case 'abs':
    case 'trig':
    case 'paren':
      return ['inner'];
    case 'log':
      return ['base', 'inner'];
    default:
      return [];
  }
}

function isContainerNode(node: MathNode): node is ContainerMathNode {
  return getContainerSlots(node).length > 0;
}

function getSlotArray(node: ContainerMathNode, slot: ContainerSlot): MathNode[] | null {
  switch (node.type) {
    case 'fraction':
      return slot === 'num' ? node.num : slot === 'den' ? node.den : null;
    case 'power':
      return slot === 'base' ? node.base : slot === 'exp' ? node.exp : null;
    case 'sqrt':
      return slot === 'radicand' ? node.radicand : null;
    case 'nthroot':
      return slot === 'degree' ? node.degree : slot === 'radicand' ? node.radicand : null;
    case 'abs':
    case 'trig':
    case 'paren':
      return slot === 'inner' ? node.inner : null;
    case 'log':
      return slot === 'base' ? node.base : slot === 'inner' ? node.inner : null;
  }
}

// ============================================================================
// Güvenli ve Hızlı AST Sayısal Değerlendirici (eval() YOK)
// ============================================================================

export function evaluateSequence(
  nodes: MathNode[],
  x: number,
  params: ParameterMap
): number {
  if (nodes.length === 0) return NaN;
  let pos = 0;

  const peek = (): MathNode | undefined => nodes[pos];
  const consume = (): MathNode => nodes[pos++];

  const isPrimaryStart = (node: MathNode | undefined): boolean => {
    if (!node) return false;
    return node.type !== 'operator';
  };

  const evalPrimary = (): number => {
    const node = peek();
    if (!node) return NaN;

    // Tekli (unary) + veya -
    if (node.type === 'operator') {
      if (node.op === '-') {
        consume();
        return -evalPrimary();
      }
      if (node.op === '+') {
        consume();
        return evalPrimary();
      }
      return NaN;
    }

    consume();

    switch (node.type) {
      case 'number': {
        const parsed = Number(node.value);
        return Number.isFinite(parsed) ? parsed : NaN;
      }
      case 'variable':
        return x;
      case 'constant':
        return node.name === 'pi' ? Math.PI : Math.E;
      case 'parameter':
        return params[node.name];
      case 'fraction': {
        const num = evaluateSequence(node.num, x, params);
        const den = evaluateSequence(node.den, x, params);
        if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) < 1e-12) {
          return NaN;
        }
        return num / den;
      }
      case 'power': {
        const base = evaluateSequence(node.base, x, params);
        const exp = evaluateSequence(node.exp, x, params);
        if (!Number.isFinite(base) || !Number.isFinite(exp)) return NaN;
        const val = Math.pow(base, exp);
        return Number.isFinite(val) ? val : NaN;
      }
      case 'sqrt': {
        const rad = evaluateSequence(node.radicand, x, params);
        if (!Number.isFinite(rad) || rad < 0) return NaN;
        return Math.sqrt(rad);
      }
      case 'nthroot': {
        const deg = evaluateSequence(node.degree, x, params);
        const rad = evaluateSequence(node.radicand, x, params);
        if (!Number.isFinite(deg) || !Number.isFinite(rad) || Math.abs(deg) < 1e-12) {
          return NaN;
        }
        if (rad < 0) {
          // Tek tam sayı dereceli köklerde negatif sayıya izin ver (örn. küpkök(-8) = -2)
          const rounded = Math.round(deg);
          if (Math.abs(deg - rounded) < 1e-9 && Math.abs(rounded) % 2 === 1) {
            return -Math.pow(-rad, 1 / rounded);
          }
          return NaN;
        }
        return Math.pow(rad, 1 / deg);
      }
      case 'abs': {
        const inner = evaluateSequence(node.inner, x, params);
        return Number.isFinite(inner) ? Math.abs(inner) : NaN;
      }
      case 'trig': {
        const inner = evaluateSequence(node.inner, x, params);
        if (!Number.isFinite(inner)) return NaN;
        switch (node.fn) {
          case 'sin':
            return Math.sin(inner);
          case 'cos':
            return Math.cos(inner);
          case 'tan': {
            const c = Math.cos(inner);
            if (Math.abs(c) < 1e-9) return NaN;
            return Math.sin(inner) / c;
          }
          case 'cot': {
            const s = Math.sin(inner);
            if (Math.abs(s) < 1e-9) return NaN;
            return Math.cos(inner) / s;
          }
        }
      }
      case 'log': {
        const inner = evaluateSequence(node.inner, x, params);
        if (!Number.isFinite(inner) || inner <= 0) return NaN;
        if (node.base.length === 0) {
          return Math.log10(inner);
        }
        const base = evaluateSequence(node.base, x, params);
        if (!Number.isFinite(base) || base <= 0 || Math.abs(base - 1) < 1e-12) {
          return NaN;
        }
        return Math.log(inner) / Math.log(base);
      }
      case 'paren':
        return evaluateSequence(node.inner, x, params);
    }
  };

  const evalMulDiv = (): number => {
    let left = evalPrimary();
    while (pos < nodes.length) {
      const next = peek();
      if (next && next.type === 'operator' && (next.op === '*' || next.op === '/')) {
        consume();
        const right = evalPrimary();
        if (next.op === '*') {
          left = left * right;
        } else {
          if (Math.abs(right) < 1e-12) return NaN;
          left = left / right;
        }
      } else if (isPrimaryStart(next)) {
        // Örtük çarpma (örn. 2x, 3(x+1), a·x²)
        const right = evalPrimary();
        left = left * right;
      } else {
        break;
      }
    }
    return left;
  };

  const evalAddSub = (): number => {
    let left = evalMulDiv();
    while (pos < nodes.length) {
      const next = peek();
      if (next && next.type === 'operator' && (next.op === '+' || next.op === '-')) {
        consume();
        const right = evalMulDiv();
        left = next.op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const result = evalAddSub();
  return Number.isFinite(result) ? result : NaN;
}

/**
 * AST düğüm ağacını insan tarafından okunabilir matematiksel metne çevirir.
 */
export function serializeSequence(nodes: MathNode[]): string {
  return nodes
    .map((n) => {
      switch (n.type) {
        case 'number':
          return n.value;
        case 'variable':
          return n.name;
        case 'constant':
          return n.name === 'pi' ? 'π' : 'e';
        case 'parameter':
          return n.name;
        case 'operator':
          return n.op === '*' ? '·' : n.op === '-' ? '−' : n.op;
        case 'fraction':
          return `(${serializeSequence(n.num)})/(${serializeSequence(n.den)})`;
        case 'power':
          return `(${serializeSequence(n.base)})^(${serializeSequence(n.exp)})`;
        case 'sqrt':
          return `√(${serializeSequence(n.radicand)})`;
        case 'nthroot':
          return `${serializeSequence(n.degree)}√(${serializeSequence(n.radicand)})`;
        case 'abs':
          return `|${serializeSequence(n.inner)}|`;
        case 'trig':
          return `${n.fn}(${serializeSequence(n.inner)})`;
        case 'log':
          return n.base.length > 0
            ? `log_${serializeSequence(n.base)}(${serializeSequence(n.inner)})`
            : `log(${serializeSequence(n.inner)})`;
        case 'paren':
          return `(${serializeSequence(n.inner)})`;
      }
    })
    .join('');
}

// ============================================================================
// Sayısal Kök Bulucu (Brent / Bisection Hibrit)
// ============================================================================

function brentOrBisectionRoot(
  fn: (x: number) => number,
  a0: number,
  b0: number,
  tol = 1e-10,
  maxIter = 60
): number | null {
  let a = a0;
  let b = b0;
  let fa = fn(a);
  let fb = fn(b);

  if (!Number.isFinite(fa) || !Number.isFinite(fb)) return null;
  if (Math.abs(fa) < tol) return a;
  if (Math.abs(fb) < tol) return b;
  if (fa * fb > 0) return null;

  let c = a;
  let fc = fa;
  let d = b - a;
  let e = d;

  for (let iter = 0; iter < maxIter; iter++) {
    if ((fb > 0 && fc > 0) || (fb < 0 && fc < 0)) {
      c = a;
      fc = fa;
      d = b - a;
      e = d;
    }
    if (Math.abs(fc) < Math.abs(fb)) {
      a = b;
      b = c;
      c = a;
      fa = fb;
      fb = fc;
      fc = fa;
    }

    const tol1 = 2 * Number.EPSILON * Math.abs(b) + 0.5 * tol;
    const xm = 0.5 * (c - b);

    if (Math.abs(xm) <= tol1 || Math.abs(fb) < tol) {
      return b;
    }

    if (Math.abs(e) >= tol1 && Math.abs(fa) > Math.abs(fb)) {
      const s = fb / fa;
      let p: number;
      let q: number;
      if (a === c) {
        p = 2 * xm * s;
        q = 1 - s;
      } else {
        q = fa / fc;
        const r = fb / fc;
        p = s * (2 * xm * q * (q - r) - (b - a) * (r - 1));
        q = (q - 1) * (r - 1) * (s - 1);
      }
      if (p > 0) q = -q;
      p = Math.abs(p);

      const min1 = 3 * xm * q - Math.abs(tol1 * q);
      const min2 = Math.abs(e * q);
      if (2 * p < Math.min(min1, min2)) {
        e = d;
        d = p / q;
      } else {
        d = xm;
        e = d;
      }
    } else {
      d = xm;
      e = d;
    }

    a = b;
    fa = fb;
    b += Math.abs(d) > tol1 ? d : xm >= 0 ? tol1 : -tol1;
    fb = fn(b);
    if (!Number.isFinite(fb)) return null;
  }

  return b;
}

// ============================================================================
// Ana BasicDesmosEngine Sınıfı
// ============================================================================

const DEFAULT_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2'];

export class BasicDesmosEngine {
  private functions: FunctionEntry[] = [];
  private parameters: ParameterMap = { a: 1, b: 0, c: 0, m: 1, n: 0 };
  private nodeCounter = 1;
  private fnCounter = 1;

  private nextNodeId(): string {
    return `node_${this.nodeCounter++}`;
  }

  public createNode(input: MathNodeInput): MathNode {
    const id = this.nextNodeId();
    switch (input.type) {
      case 'number':
        return { id, type: 'number', value: input.value };
      case 'variable':
        return { id, type: 'variable', name: input.name };
      case 'constant':
        return { id, type: 'constant', name: input.name };
      case 'parameter':
        return { id, type: 'parameter', name: input.name };
      case 'operator':
        return { id, type: 'operator', op: input.op };
      case 'fraction':
        return { id, type: 'fraction', num: input.num ?? [], den: input.den ?? [] };
      case 'power':
        return { id, type: 'power', base: input.base ?? [], exp: input.exp ?? [] };
      case 'sqrt':
        return { id, type: 'sqrt', radicand: input.radicand ?? [] };
      case 'nthroot':
        return { id, type: 'nthroot', degree: input.degree ?? [], radicand: input.radicand ?? [] };
      case 'abs':
        return { id, type: 'abs', inner: input.inner ?? [] };
      case 'trig':
        return { id, type: 'trig', fn: input.fn, inner: input.inner ?? [] };
      case 'log':
        return { id, type: 'log', base: input.base ?? [], inner: input.inner ?? [] };
      case 'paren':
        return { id, type: 'paren', inner: input.inner ?? [] };
    }
  }

  // ==========================================================================
  // Fonksiyon & Parametre Yönetimi
  // ==========================================================================

  public addFunction(
    relation: RelationType = '=',
    initialNodes: MathNode[] = [],
    color?: string
  ): FunctionEntry {
    const idx = this.fnCounter++;
    const entry: FunctionEntry = {
      id: `fn_${idx}`,
      label: `f${idx}(x)`,
      root: initialNodes,
      cursor: { steps: [], index: initialNodes.length },
      color: color ?? DEFAULT_COLORS[(idx - 1) % DEFAULT_COLORS.length],
      visible: true,
      relation,
    };
    this.functions.push(entry);
    return entry;
  }

  public getFunctions(): FunctionEntry[] {
    return this.functions;
  }

  public getFunction(id: string): FunctionEntry | undefined {
    return this.functions.find((f) => f.id === id);
  }

  public removeFunction(id: string): boolean {
    const before = this.functions.length;
    this.functions = this.functions.filter((f) => f.id !== id);
    return this.functions.length < before;
  }

  public setFunctionRelation(id: string, relation: RelationType): void {
    const fn = this.getFunction(id);
    if (fn) fn.relation = relation;
  }

  public getParameters(): ParameterMap {
    return { ...this.parameters };
  }

  public setParameter(name: ParamName, value: number): void {
    if (Number.isFinite(value)) {
      this.parameters[name] = value;
    }
  }

  // ==========================================================================
  // İmleç Tuzaksız Kutu Bloklu AST Navigasyonu
  // ==========================================================================

  public getActiveSequence(fnId: string): MathNode[] {
    const fn = this.getFunction(fnId);
    if (!fn) throw new Error(`Fonksiyon bulunamadı: ${fnId}`);
    return this.resolveSequence(fn.root, fn.cursor.steps);
  }

  private resolveSequence(root: MathNode[], steps: CursorStep[]): MathNode[] {
    let seq = root;
    for (const step of steps) {
      const node = seq[step.nodeIndex];
      if (!node || !isContainerNode(node)) {
        throw new Error('Geçersiz imleç yolu (CursorPath).');
      }
      const nextSeq = getSlotArray(node, step.slot);
      if (!nextSeq) {
        throw new Error(`Düğümde geçersiz slot: ${step.slot}`);
      }
      seq = nextSeq;
    }
    return seq;
  }

  /**
   * Aktif imleç konumuna blok ekler. Kapsayıcı blok ise imleci otomatik içine taşır.
   */
  public insertBlock(fnId: string, input: MathNodeInput): MathNode {
    const fn = this.getFunction(fnId);
    if (!fn) throw new Error(`Fonksiyon bulunamadı: ${fnId}`);
    const seq = this.resolveSequence(fn.root, fn.cursor.steps);
    const node = this.createNode(input);
    const insertIdx = Math.max(0, Math.min(fn.cursor.index, seq.length));
    seq.splice(insertIdx, 0, node);

    if (isContainerNode(node)) {
      const slots = getContainerSlots(node);
      // Eğer power bloğu dolu taban ile geliyorsa doğrudan üsse geç
      const targetSlot: ContainerSlot =
        node.type === 'power' && node.base.length > 0 ? 'exp' : slots[0];
      const slotArr = getSlotArray(node, targetSlot)!;
      fn.cursor.steps.push({ nodeIndex: insertIdx, slot: targetSlot });
      fn.cursor.index = slotArr.length;
    } else {
      fn.cursor.index = insertIdx + 1;
    }

    return node;
  }

  /**
   * İmleci bir adım sola kaydırır (gerektiğinde kapsayıcı bloklara girer veya çıkar).
   */
  public stepLeft(fnId: string): void {
    const fn = this.getFunction(fnId);
    if (!fn) return;
    const seq = this.resolveSequence(fn.root, fn.cursor.steps);

    if (fn.cursor.index > 0) {
      const prevNode = seq[fn.cursor.index - 1];
      if (isContainerNode(prevNode)) {
        const slots = getContainerSlots(prevNode);
        const lastSlot = slots[slots.length - 1];
        const slotArr = getSlotArray(prevNode, lastSlot)!;
        fn.cursor.steps.push({ nodeIndex: fn.cursor.index - 1, slot: lastSlot });
        fn.cursor.index = slotArr.length;
      } else {
        fn.cursor.index -= 1;
      }
      return;
    }

    // Aktif dizinin başındayız (index === 0)
    if (fn.cursor.steps.length === 0) return;

    const currentStep = fn.cursor.steps[fn.cursor.steps.length - 1];
    const parentSeq = this.resolveSequence(fn.root, fn.cursor.steps.slice(0, -1));
    const container = parentSeq[currentStep.nodeIndex];
    if (container && isContainerNode(container)) {
      const slots = getContainerSlots(container);
      const slotIdx = slots.indexOf(currentStep.slot);
      if (slotIdx > 0) {
        const prevSlot = slots[slotIdx - 1];
        const prevArr = getSlotArray(container, prevSlot)!;
        currentStep.slot = prevSlot;
        fn.cursor.index = prevArr.length;
        return;
      }
    }

    // Kapsayıcının soluna çık
    const popped = fn.cursor.steps.pop()!;
    fn.cursor.index = popped.nodeIndex;
  }

  /**
   * İmleci bir adım sağa kaydırır (gerektiğinde kapsayıcı bloklara girer veya çıkar).
   */
  public stepRight(fnId: string): void {
    const fn = this.getFunction(fnId);
    if (!fn) return;
    const seq = this.resolveSequence(fn.root, fn.cursor.steps);

    if (fn.cursor.index < seq.length) {
      const nextNode = seq[fn.cursor.index];
      if (isContainerNode(nextNode)) {
        const slots = getContainerSlots(nextNode);
        const firstSlot = slots[0];
        fn.cursor.steps.push({ nodeIndex: fn.cursor.index, slot: firstSlot });
        fn.cursor.index = 0;
      } else {
        fn.cursor.index += 1;
      }
      return;
    }

    // Aktif dizinin sonundayız (index === seq.length)
    if (fn.cursor.steps.length === 0) return;

    const currentStep = fn.cursor.steps[fn.cursor.steps.length - 1];
    const parentSeq = this.resolveSequence(fn.root, fn.cursor.steps.slice(0, -1));
    const container = parentSeq[currentStep.nodeIndex];
    if (container && isContainerNode(container)) {
      const slots = getContainerSlots(container);
      const slotIdx = slots.indexOf(currentStep.slot);
      if (slotIdx >= 0 && slotIdx < slots.length - 1) {
        const nextSlot = slots[slotIdx + 1];
        currentStep.slot = nextSlot;
        fn.cursor.index = 0;
        return;
      }
    }

    // Kapsayıcının sağına çık
    const popped = fn.cursor.steps.pop()!;
    fn.cursor.index = popped.nodeIndex + 1;
  }

  /**
   * "Dışarı Çık ➔" komutu:
   * Öğrenciyi kök, üs, kesir/payda, mutlak değer veya parantez içinden tek dokunuşla
   * bir üst bloğun hemen sağına çıkarır.
   */
  public exitCurrentContainer(fnId: string): boolean {
    const fn = this.getFunction(fnId);
    if (!fn || fn.cursor.steps.length === 0) return false;
    const popped = fn.cursor.steps.pop()!;
    fn.cursor.index = popped.nodeIndex + 1;
    triggerHaptic('snap');
    return true;
  }

  /**
   * Aktif imleç solundaki bloğu siler; boş kapsayıcı başındaysa kapsayıcıyı kaldırır.
   */
  public backspace(fnId: string): void {
    const fn = this.getFunction(fnId);
    if (!fn) return;
    const seq = this.resolveSequence(fn.root, fn.cursor.steps);

    if (fn.cursor.index > 0) {
      seq.splice(fn.cursor.index - 1, 1);
      fn.cursor.index -= 1;
      return;
    }

    if (fn.cursor.steps.length === 0) return;

    const popped = fn.cursor.steps.pop()!;
    const parentSeq = this.resolveSequence(fn.root, fn.cursor.steps);
    const container = parentSeq[popped.nodeIndex];

    if (container && isContainerNode(container)) {
      const allEmpty = getContainerSlots(container).every(
        (s) => (getSlotArray(container, s)?.length ?? 0) === 0
      );
      if (allEmpty) {
        parentSeq.splice(popped.nodeIndex, 1);
        fn.cursor.index = popped.nodeIndex;
        return;
      }
    }

    fn.cursor.index = popped.nodeIndex;
  }

  // ==========================================================================
  // Değerlendirme & Asimptot Korumalı Grafik Örnekleme
  // ==========================================================================

  public evaluate(fnId: string, x: number): number {
    const fn = this.getFunction(fnId);
    if (!fn) return NaN;
    return evaluateSequence(fn.root, x, this.parameters);
  }

  /**
   * Fonksiyonu [xMin, xMax] aralığında örnekler.
   * Tanım kümesi dışındaki noktaları ve dikey asimptotları (1/x, tan(x) vb.)
   * tespit ederek polylines dizisini böler — dikey sıçrama çizgisi çizmez.
   */
  public sampleFunction(
    fnId: string,
    xMin: number,
    xMax: number,
    yMin: number,
    yMax: number,
    samples = 400
  ): SampledGraph {
    const fn = this.getFunction(fnId);
    if (!fn) {
      throw new Error(`Fonksiyon bulunamadı: ${fnId}`);
    }

    const polylines: PlotPoint[][] = [];
    let current: PlotPoint[] = [];
    let hasDiscontinuity = false;

    const ySpan = Math.max(1, yMax - yMin);
    const clipMargin = ySpan * 4;
    const jumpLimit = ySpan * 1.5;
    const step = (xMax - xMin) / Math.max(10, samples);

    let prevPt: PlotPoint | null = null;

    const flush = (): void => {
      if (current.length > 0) {
        polylines.push(current);
        current = [];
      }
      prevPt = null;
    };

    for (let i = 0; i <= samples; i++) {
      const x = xMin + i * step;
      const y = evaluateSequence(fn.root, x, this.parameters);

      if (!Number.isFinite(y) || Math.abs(y) > Math.max(Math.abs(yMin), Math.abs(yMax)) + clipMargin) {
        if (prevPt !== null) hasDiscontinuity = true;
        flush();
        continue;
      }

      if (prevPt !== null) {
        const dy = Math.abs(y - prevPt.y);
        if (dy > jumpLimit) {
          // Orta nokta testi ile gerçek dikey asimptot / sıçrama doğrulaması
          const midX = (prevPt.x + x) * 0.5;
          const midY = evaluateSequence(fn.root, midX, this.parameters);
          const minY = Math.min(prevPt.y, y);
          const maxY = Math.max(prevPt.y, y);
          const oppositeSignLarge =
            prevPt.y * y < 0 && dy > ySpan * 0.8;
          const midOutsideOrNaN =
            !Number.isFinite(midY) || midY < minY - ySpan * 0.5 || midY > maxY + ySpan * 0.5;

          if (oppositeSignLarge || midOutsideOrNaN) {
            hasDiscontinuity = true;
            flush();
          }
        }
      }

      const pt = { x, y };
      current.push(pt);
      prevPt = pt;
    }

    flush();

    const shadeDirection: SampledGraph['shadeDirection'] =
      fn.relation === '>' || fn.relation === '>='
        ? 'above'
        : fn.relation === '<' || fn.relation === '<='
          ? 'below'
          : 'none';

    return {
      functionId: fn.id,
      polylines,
      relation: fn.relation,
      shadeDirection,
      isStrictInequality: fn.relation === '>' || fn.relation === '<',
      hasDiscontinuity,
    };
  }

  // ==========================================================================
  // Otomatik Kritik Nokta Bulucu (Kökler, y-Keseni, Yerel Min/Max, Kesişimler)
  // ==========================================================================

  public findCriticalPoints(
    fnId: string,
    xMin: number,
    xMax: number,
    gridSteps = 400
  ): CriticalPointsReport {
    const fn = this.getFunction(fnId);
    if (!fn) {
      return { roots: [], yIntercept: null, localMinima: [], localMaxima: [] };
    }

    const evalF = (x: number): number => evaluateSequence(fn.root, x, this.parameters);
    const roots: PlotPoint[] = [];
    const localMinima: PlotPoint[] = [];
    const localMaxima: PlotPoint[] = [];

    const addUnique = (arr: PlotPoint[], pt: PlotPoint, eps = 1e-3): void => {
      if (!arr.some((p) => Math.abs(p.x - pt.x) < eps)) {
        arr.push(pt);
      }
    };

    // 1. y-keseni f(0)
    let yIntercept: PlotPoint | null = null;
    if (xMin <= 0 && xMax >= 0) {
      const y0 = evalF(0);
      if (Number.isFinite(y0)) {
        yIntercept = { x: 0, y: y0 };
      }
    }

    // 2. Kökler f(x) = 0 (işaret değişimi + teğet kök taraması)
    const dx = (xMax - xMin) / gridSteps;
    for (let i = 0; i < gridSteps; i++) {
      const x1 = xMin + i * dx;
      const x2 = x1 + dx;
      const y1 = evalF(x1);
      const y2 = evalF(x2);

      if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;

      if (Math.abs(y1) < 1e-9) {
        addUnique(roots, { x: x1, y: 0 });
        continue;
      }

      if (y1 * y2 < 0) {
        const r = brentOrBisectionRoot(evalF, x1, x2);
        if (r !== null) {
          const yr = evalF(r);
          // Dikey asimptotları (örn. 1/x) kök sanmamak için |f(r)| doğrulaması
          if (Number.isFinite(yr) && Math.abs(yr) < 1e-4) {
            addUnique(roots, { x: r, y: 0 });
          }
        }
      }
    }

    // 3. Yerel Minimum ve Maksimum (sayısal türev işaret değişimi)
    const h = Math.max(1e-5, dx * 0.05);
    const deriv = (x: number): number => {
      const fp = evalF(x + h);
      const fm = evalF(x - h);
      if (!Number.isFinite(fp) || !Number.isFinite(fm)) return NaN;
      return (fp - fm) / (2 * h);
    };

    for (let i = 1; i < gridSteps - 1; i++) {
      const x1 = xMin + i * dx;
      const x2 = x1 + dx;
      const d1 = deriv(x1);
      const d2 = deriv(x2);

      if (!Number.isFinite(d1) || !Number.isFinite(d2)) continue;

      if (d1 * d2 <= 0 && (Math.abs(d1) > 1e-12 || Math.abs(d2) > 1e-12)) {
        const xe = brentOrBisectionRoot(deriv, x1, x2, 1e-7, 45);
        if (xe !== null) {
          const ye = evalF(xe);
          const yLeft = evalF(xe - h * 2);
          const yRight = evalF(xe + h * 2);
          if (
            Number.isFinite(ye) &&
            Number.isFinite(yLeft) &&
            Number.isFinite(yRight) &&
            Math.abs(ye - yLeft) < 10 &&
            Math.abs(ye - yRight) < 10
          ) {
            if (yLeft > ye && yRight > ye) {
              addUnique(localMinima, { x: xe, y: ye });
            } else if (yLeft < ye && yRight < ye) {
              addUnique(localMaxima, { x: xe, y: ye });
            }
            // Teğet kök kontrolü (ekstremum tam x eksenindeyse, örn. y = x²)
            if (Math.abs(ye) < 1e-5) {
              addUnique(roots, { x: xe, y: 0 });
            }
          }
        }
      }
    }

    return { roots, yIntercept, localMinima, localMaxima };
  }

  /**
   * İki fonksiyon arasındaki kesişim noktalarını (f1(x) = f2(x)) bulur.
   */
  public findIntersections(
    fnId1: string,
    fnId2: string,
    xMin: number,
    xMax: number,
    gridSteps = 400
  ): IntersectionPoint[] {
    const fn1 = this.getFunction(fnId1);
    const fn2 = this.getFunction(fnId2);
    if (!fn1 || !fn2) return [];

    const eval1 = (x: number): number => evaluateSequence(fn1.root, x, this.parameters);
    const eval2 = (x: number): number => evaluateSequence(fn2.root, x, this.parameters);
    const diff = (x: number): number => eval1(x) - eval2(x);

    const intersections: IntersectionPoint[] = [];
    const addUnique = (pt: IntersectionPoint): void => {
      if (!intersections.some((p) => Math.abs(p.x - pt.x) < 1e-3)) {
        intersections.push(pt);
      }
    };

    const dx = (xMax - xMin) / gridSteps;
    for (let i = 0; i < gridSteps; i++) {
      const x1 = xMin + i * dx;
      const x2 = x1 + dx;
      const d1 = diff(x1);
      const d2 = diff(x2);

      if (!Number.isFinite(d1) || !Number.isFinite(d2)) continue;

      if (Math.abs(d1) < 1e-9) {
        const y = eval1(x1);
        if (Number.isFinite(y)) {
          addUnique({ x: x1, y, fnId1, fnId2 });
        }
        continue;
      }

      if (d1 * d2 < 0) {
        const xr = brentOrBisectionRoot(diff, x1, x2);
        if (xr !== null) {
          const y1 = eval1(xr);
          const y2 = eval2(xr);
          if (
            Number.isFinite(y1) &&
            Number.isFinite(y2) &&
            Math.abs(y1 - y2) < 1e-4
          ) {
            addUnique({ x: xr, y: (y1 + y2) / 2, fnId1, fnId2 });
          }
        }
      }
    }

    if (intersections.length > 0) {
      triggerHaptic('intersect');
    }

    return intersections;
  }
}
