/**
 * @file ElectricityEngine.ts
 * @description K-12 Modified Nodal Analysis (MNA - Düğüm Gerilimleri Yöntemi) Tabanlı
 * Tam Etkileşimli DC Elektrik Devreleri, Çoklu Kol & Köprü Devresi, Kısa Devre,
 * İki Problu Voltmetre, Diyot/LED, Sigorta, Manyetizma ve Elektrostatik Motoru.
 */

import {
  DEFAULT_PHYSICS_ASSUMPTIONS,
  IPhysicsAssumptions,
} from '../../core/PhysicsAssumptions.js';
import { IVector2D, Vector2D } from '../../core/Vector2D.js';

export type CircuitComponentRole =
  | 'BATTERY'
  | 'BATTERY_PACK'
  | 'JUNCTION'
  | 'SWITCH'
  | 'RESISTOR'
  | 'RHEOSTAT'
  | 'WIRE_CONDUCTOR'
  | 'BULB'
  | 'LED'
  | 'BUZZER'
  | 'DC_FAN'
  | 'ELECTROMAGNET'
  | 'HEATER'
  | 'FUSE'
  | 'VOLTMETER'
  | 'AMMETER'
  | 'OHMMETER';

export interface ICircuitComponentInput {
  readonly id: string;
  readonly title: string;
  readonly role: CircuitComponentRole;
  /** Eski tek-devre geriye dönük uyumluluk modu */
  readonly connectionMode?: 'SERIES' | 'PARALLEL';
  /** İki uçlu serbest devre bağlantısı (Dünya koordinatı veya düğüm kimliği) */
  readonly terminalAPos?: IVector2D;
  readonly terminalBPos?: IVector2D;
  readonly nodeA?: string;
  readonly nodeB?: string;
  /** Bileşenin sahne konumu ve yönü (Elektromıknatıs alanı için) */
  readonly position?: IVector2D;
  readonly angleDeg?: number;
  readonly coilTurns?: number;
  /** İki problu voltmetre uç konumları */
  readonly probeRedPos?: IVector2D;
  readonly probeBlackPos?: IVector2D;
  /** Üreteç EMK gerilimi (V) */
  readonly voltageV?: number;
  /** Çoklu pil bloğu seri/paralel bilgisi (pil adedi) */
  readonly batteryCellCount?: number;
  /** Üreteç iç direnci (Ohm) */
  readonly internalResistanceOhm?: number;
  /** Direnç / Ampul / Tel direnci (Ohm) */
  readonly resistanceOhm?: number;
  /** Reosta sürgü oranı (0.0 - 1.0) */
  readonly rheostatSliderRatio?: number;
  /** Anahtar kapalı mı? */
  readonly isSwitchClosed?: boolean;
  /** Sigorta maksimum akım sınırı (Amper) */
  readonly fuseRatingA?: number;
}

export interface ICircuitWireInput {
  readonly id: string;
  readonly startPos: IVector2D;
  readonly endPos: IVector2D;
  readonly startNodeId?: string;
  readonly endNodeId?: string;
  readonly resistanceOhm?: number;
}

export interface ICircuitWireState {
  readonly id: string;
  readonly startPos: IVector2D;
  readonly endPos: IVector2D;
  readonly currentA: number;
  readonly voltageStartV: number;
  readonly voltageEndV: number;
  readonly isShortCircuited: boolean;
}

export interface ICircuitComponentState {
  readonly id: string;
  readonly title: string;
  readonly role: CircuitComponentRole;
  readonly effectiveResistanceOhm: number;
  readonly voltageDropV: number;
  readonly nodeAVoltageV: number;
  readonly nodeBVoltageV: number;
  readonly currentA: number;
  readonly powerW: number;
  /** Ampul/LED parlaklık oranı (0.0 - 1.5+) */
  readonly brightnessRatio: number;
  readonly isBurnedOutOrTripped: boolean;
  readonly isShortCircuited: boolean;
  readonly isReverseBiased?: boolean;
}

export interface IElectrostaticNodeSnapshot {
  readonly id: string;
  readonly title: string;
  readonly electroKind:
    | 'ELECTROSCOPE'
    | 'EBONITE_ROD'
    | 'GLASS_ROD'
    | 'WOOL_CLOTH'
    | 'SILK_CLOTH'
    | 'CONDUCTIVE_SPHERE'
    | 'GROUND_LINE';
  readonly chargeMicroC: number;
  readonly chargeSign: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  readonly sphereRadiusCm: number;
  /** Elektroskop yaprakları arasındaki açılma açısı (0° - 65°) */
  readonly leafAngleDeg: number;
}

export interface IMagnetNodeSnapshot {
  readonly id: string;
  readonly title: string;
  readonly magnetKind:
    | 'BAR_MAGNET'
    | 'U_MAGNET'
    | 'RING_MAGNET'
    | 'COMPASS'
    | 'ELECTROMAGNET'
    | 'IRON_FILINGS';
  readonly position: IVector2D;
  readonly angleDeg: number;
  readonly coilTurns: number;
  readonly currentA: number;
  readonly magneticFieldMT: number;
  /** Elektromıknatısın çektiği toplu iğne sayısı */
  readonly attractedPinCount: number;
  /** Yakındaki mıknatıslarla net manyetik kuvvet (Newton, + İtme, - Çekme) */
  readonly netMagneticForceN: number;
  /** Pusula ibresi yönelimi (Derece) */
  readonly compassNeedleAngleDeg: number;
}

export interface IElectricityEngineSnapshot {
  readonly circuitSummary: {
    readonly isCircuitClosed: boolean;
    readonly isFuseTripped: boolean;
    readonly isShortCircuited: boolean;
    readonly totalEmfVoltageV: number;
    readonly totalInternalResistanceOhm: number;
    readonly equivalentResistanceOhm: number;
    readonly mainCurrentA: number;
    readonly totalPowerW: number;
  };
  readonly components: readonly ICircuitComponentState[];
  readonly wires: readonly ICircuitWireState[];
  readonly electrostatics: readonly IElectrostaticNodeSnapshot[];
  readonly magnetism: readonly IMagnetNodeSnapshot[];
}

interface ElectricalPoint {
  key: string;
  pos?: IVector2D;
}

/** Kısmi pivotlu Gauss Eleme ile A·x = b lineer denklem sistemi çözücüsü */
function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  if (n === 0) return [];
  const M = A.map((row, i) => [...row, b[i]!]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    let maxVal = Math.abs(M[col]![col]!);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r]![col]!);
      if (val > maxVal) {
        maxVal = val;
        maxRow = r;
      }
    }

    if (maxVal < 1e-12) {
      // Zayıf koşullanmış ya da serbest düğüm için küçük regülarizasyon
      M[col]![col] = (M[col]![col] ?? 0) + 1e-9;
    }

    if (maxRow !== col) {
      const tmp = M[col]!;
      M[col] = M[maxRow]!;
      M[maxRow] = tmp;
    }

    const pivot = M[col]![col]!;
    for (let r = col + 1; r < n; r++) {
      const factor = M[r]![col]! / pivot;
      if (Math.abs(factor) < 1e-15) continue;
      for (let c = col; c <= n; c++) {
        M[r]![c] = M[r]![c]! - factor * M[col]![c]!;
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i]![n]!;
    for (let j = i + 1; j < n; j++) {
      sum -= M[i]![j]! * x[j]!;
    }
    const diag = M[i]![i]!;
    x[i] = Math.abs(diag) > 1e-14 ? sum / diag : 0;
  }
  return x;
}

export class ElectricityEngine {
  private assumptions: IPhysicsAssumptions;
  private componentsInput: ICircuitComponentInput[] = [];
  private wiresInput: ICircuitWireInput[] = [];
  private electrostaticInputs: Array<{
    id: string;
    title: string;
    electroKind: IElectrostaticNodeSnapshot['electroKind'];
    position: Vector2D;
    chargeMicroC: number;
    sphereRadiusCm: number;
  }> = [];
  private magnetInputs: Array<{
    id: string;
    title: string;
    magnetKind: IMagnetNodeSnapshot['magnetKind'];
    position: Vector2D;
    angleDeg: number;
    poleStrength: number;
    coilTurns: number;
  }> = [];

  public static readonly TERMINAL_SNAP_RADIUS = 0.67;
  private static readonly WIRE_RES_OHM = 0.002;
  private static readonly SHORT_CIRCUIT_CURRENT_A = 15.0;

  constructor(assumptions: IPhysicsAssumptions = DEFAULT_PHYSICS_ASSUMPTIONS) {
    this.assumptions = assumptions;
  }

  public setAssumptions(assumptions: IPhysicsAssumptions): void {
    this.assumptions = assumptions;
  }

  public clearAll(): void {
    this.componentsInput = [];
    this.wiresInput = [];
    this.electrostaticInputs = [];
    this.magnetInputs = [];
  }

  public addCircuitComponent(comp: ICircuitComponentInput): void {
    this.componentsInput.push(comp);
  }

  public addWire(wire: ICircuitWireInput): void {
    this.wiresInput.push(wire);
  }

  public addElectrostaticNode(input: {
    id: string;
    title: string;
    electroKind: IElectrostaticNodeSnapshot['electroKind'];
    position: IVector2D;
    chargeMicroC: number;
    sphereRadiusCm?: number;
  }): void {
    this.electrostaticInputs.push({
      id: input.id,
      title: input.title,
      electroKind: input.electroKind,
      position: Vector2D.fromObject(input.position),
      chargeMicroC: input.chargeMicroC,
      sphereRadiusCm: input.sphereRadiusCm ?? 4,
    });
  }

  public addMagnetNode(input: {
    id: string;
    title: string;
    magnetKind: IMagnetNodeSnapshot['magnetKind'];
    position: IVector2D;
    angleDeg?: number;
    poleStrength?: number;
    coilTurns?: number;
  }): void {
    this.magnetInputs.push({
      id: input.id,
      title: input.title,
      magnetKind: input.magnetKind,
      position: Vector2D.fromObject(input.position),
      angleDeg: input.angleDeg ?? 0,
      poleStrength: input.poleStrength ?? 1.0,
      coilTurns: input.coilTurns ?? 100,
    });
  }

  private getEffectiveResistance(c: ICircuitComponentInput): number {
    if (c.role === 'RHEOSTAT') {
      const maxR = Math.max(1, c.resistanceOhm ?? 20);
      const ratio = Math.max(0.05, Math.min(1.0, c.rheostatSliderRatio ?? 0.5));
      return maxR * ratio;
    }
    if (c.role === 'WIRE_CONDUCTOR') {
      return ElectricityEngine.WIRE_RES_OHM;
    }
    return Math.max(0.1, c.resistanceOhm ?? 6.0);
  }

  private getBatteryEmf(c: ICircuitComponentInput): number {
    if (c.role === 'BATTERY_PACK') {
      const cells = Math.max(1, c.batteryCellCount ?? 2);
      const baseV = c.voltageV ?? 6.0;
      return c.connectionMode === 'PARALLEL' ? baseV : baseV * cells;
    }
    return c.voltageV ?? 9.0;
  }

  private getBatteryInternalR(c: ICircuitComponentInput): number {
    if (this.assumptions.ignoreInternalResistance) return 0;
    const baseR = Math.max(0, c.internalResistanceOhm ?? 0.5);
    if (c.role === 'BATTERY_PACK') {
      const cells = Math.max(1, c.batteryCellCount ?? 2);
      return c.connectionMode === 'PARALLEL' ? baseR / cells : baseR * cells;
    }
    return baseR;
  }

  private solveWithMna(): {
    componentStates: ICircuitComponentState[];
    wireStates: ICircuitWireState[];
    isCircuitClosed: boolean;
    isFuseTripped: boolean;
    isShortCircuited: boolean;
    totalEmfV: number;
    totalInternalR: number;
    eqR: number;
    mainCurrentA: number;
    totalPowerW: number;
  } {
    const hasExplicitGraph =
      this.wiresInput.length > 0 ||
      this.componentsInput.some(
        (c) =>
          (c.nodeA !== undefined && c.nodeB !== undefined) ||
          (c.terminalAPos !== undefined && c.terminalBPos !== undefined)
      );

    // Eğer hiç kablo veya terminal düğümü tanımlanmamışsa (legacy headless seri/paralel modu)
    // elemanları otomatik bir kapalı döngüye düğümle.
    const workingComponents: ICircuitComponentInput[] = hasExplicitGraph
      ? this.componentsInput
      : this.buildAutoLoopComponents(this.componentsInput);

    // 1. Tüm bağlantı noktalarını topla ve dokunma yarıçapı (snap) içinde olanları Union-Find ile birleştir
    const points: ElectricalPoint[] = [];
    const pointIndexByKey = new Map<string, number>();

    const registerPoint = (key: string, pos?: IVector2D): number => {
      const existing = pointIndexByKey.get(key);
      if (existing !== undefined) return existing;
      const idx = points.length;
      points.push({ key, pos });
      pointIndexByKey.set(key, idx);
      return idx;
    };

    for (const c of workingComponents) {
      if (c.role === 'VOLTMETER' || c.role === 'OHMMETER') {
        if (c.probeRedPos) registerPoint(`probe_red_${c.id}`, c.probeRedPos);
        if (c.probeBlackPos) registerPoint(`probe_blk_${c.id}`, c.probeBlackPos);
        continue;
      }
      if (c.role === 'JUNCTION') {
        registerPoint(c.nodeA ?? `junc_${c.id}`, c.terminalAPos);
        continue;
      }
      registerPoint(c.nodeA ?? `${c.id}_A`, c.terminalAPos);
      registerPoint(c.nodeB ?? `${c.id}_B`, c.terminalBPos);
    }

    for (const w of this.wiresInput) {
      registerPoint(w.startNodeId ?? `w_${w.id}_S`, w.startPos);
      registerPoint(w.endNodeId ?? `w_${w.id}_E`, w.endPos);
    }

    const parent = points.map((_, i) => i);
    const find = (x: number): number => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]!]!;
        x = parent[x]!;
      }
      return x;
    };
    const unite = (a: number, b: number) => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent[rb] = ra;
    };

    // Aynı string düğüm adına sahip noktaları birleştir
    const firstByName = new Map<string, number>();
    for (let i = 0; i < points.length; i++) {
      const k = points[i]!.key;
      const prev = firstByName.get(k);
      if (prev !== undefined) unite(prev, i);
      else firstByName.set(k, i);
    }

    // Fiziksel olarak snap yarıçapı içinde birbirine değen uçları birleştir
    // (Bir bileşenin kendi A ve B uçları birbirine yapışmaz; kabloların da kendi iki ucu birbirine yapışmaz)
    for (let i = 0; i < points.length; i++) {
      const pi = points[i]!;
      if (!pi.pos) continue;
      for (let j = i + 1; j < points.length; j++) {
        const pj = points[j]!;
        if (!pj.pos) continue;
        // Aynı kablonun kendi başı ile sonunu birleştirme
        if (
          pi.key.startsWith('w_') &&
          pj.key.startsWith('w_') &&
          pi.key.slice(0, -2) === pj.key.slice(0, -2)
        ) {
          continue;
        }
        const dist = Math.hypot(pi.pos.x - pj.pos.x, pi.pos.y - pj.pos.y);
        if (dist <= ElectricityEngine.TERMINAL_SNAP_RADIUS) {
          unite(i, j);
        }
      }
    }

    const rootToNodeIdx = new Map<number, number>();
    let totalNodes = 0;
    const getNode = (key: string): number => {
      const pIdx = pointIndexByKey.get(key);
      if (pIdx === undefined) return 0;
      const r = find(pIdx);
      let n = rootToNodeIdx.get(r);
      if (n === undefined) {
        n = totalNodes++;
        rootToNodeIdx.set(r, n);
      }
      return n;
    };

    // Tüm elemanların ve kabloların düğüm numaralarını hazırla
    const compNodes = workingComponents.map((c) => {
      if (c.role === 'VOLTMETER' || c.role === 'OHMMETER') {
        const redKey = c.probeRedPos
          ? `probe_red_${c.id}`
          : c.nodeA ?? `${c.id}_A`;
        const blkKey = c.probeBlackPos
          ? `probe_blk_${c.id}`
          : c.nodeB ?? `${c.id}_B`;
        return {
          a: pointIndexByKey.has(redKey) ? getNode(redKey) : -1,
          b: pointIndexByKey.has(blkKey) ? getNode(blkKey) : -1,
        };
      }
      if (c.role === 'JUNCTION') {
        const n = getNode(c.nodeA ?? `junc_${c.id}`);
        return { a: n, b: n };
      }
      return {
        a: getNode(c.nodeA ?? `${c.id}_A`),
        b: getNode(c.nodeB ?? `${c.id}_B`),
      };
    });

    const wireNodes = this.wiresInput.map((w) => ({
      w,
      a: getNode(w.startNodeId ?? `w_${w.id}_S`),
      b: getNode(w.endNodeId ?? `w_${w.id}_E`),
    }));

    // Bağlı bileşenlere (Adalara) ayır
    const compGraphParent = Array.from({ length: totalNodes }, (_, i) => i);
    const findIsland = (x: number): number => {
      while (compGraphParent[x] !== x) {
        compGraphParent[x] = compGraphParent[compGraphParent[x]!]!;
        x = compGraphParent[x]!;
      }
      return x;
    };
    const uniteIsland = (a: number, b: number) => {
      if (a < 0 || b < 0) return;
      const ra = findIsland(a);
      const rb = findIsland(b);
      if (ra !== rb) compGraphParent[rb] = ra;
    };

    workingComponents.forEach((c, idx) => {
      if (c.role === 'VOLTMETER' || c.role === 'OHMMETER' || c.role === 'JUNCTION') return;
      if (c.role === 'SWITCH' && c.isSwitchClosed === false) return;
      uniteIsland(compNodes[idx]!.a, compNodes[idx]!.b);
    });
    wireNodes.forEach(({ a, b }) => uniteIsland(a, b));

    // Sigorta atma ve Diyot/LED iletim iterasyonu
    const trippedFuses = new Set<string>();
    const ledConducting = new Map<string, boolean>();
    for (const c of workingComponents) {
      if (c.role === 'LED') ledConducting.set(c.id, true);
    }

    let nodeVoltages = new Array<number>(totalNodes).fill(0);
    let batteryCurrents = new Map<string, number>();

    const runSingleMnaPass = () => {
      nodeVoltages = new Array<number>(totalNodes).fill(0);
      batteryCurrents = new Map<string, number>();

      // Her elektriksel ada için ayrı MNA çöz
      const nodesByIsland = new Map<number, number[]>();
      for (let n = 0; n < totalNodes; n++) {
        const isl = findIsland(n);
        const arr = nodesByIsland.get(isl) ?? [];
        arr.push(n);
        nodesByIsland.set(isl, arr);
      }

      for (const [, islandNodes] of nodesByIsland.entries()) {
        if (islandNodes.length <= 1) continue;

        // İlk düğümü referans toprak (0 V) seç
        const groundNode = islandNodes[0]!;
        const unknownNodeIdx = new Map<number, number>();
        islandNodes.slice(1).forEach((n, idx) => unknownNodeIdx.set(n, idx));
        const numV = islandNodes.length - 1;

        const islandBatteries: Array<{
          comp: ICircuitComponentInput;
          a: number;
          b: number;
        }> = [];
        workingComponents.forEach((c, i) => {
          if (c.role === 'BATTERY' || c.role === 'BATTERY_PACK') {
            const { a, b } = compNodes[i]!;
            if (findIsland(a) === findIsland(groundNode)) {
              islandBatteries.push({ comp: c, a, b });
            }
          }
        });

        const numSrc = islandBatteries.length;
        const dim = numV + numSrc;
        if (dim === 0) continue;

        const A: number[][] = Array.from({ length: dim }, () =>
          new Array<number>(dim).fill(0)
        );
        const rhs = new Array<number>(dim).fill(0);

        const stampConductance = (n1: number, n2: number, g: number) => {
          if (n1 === n2 || g <= 0) return;
          const i1 = unknownNodeIdx.get(n1);
          const i2 = unknownNodeIdx.get(n2);
          if (i1 !== undefined) A[i1]![i1] = A[i1]![i1]! + g;
          if (i2 !== undefined) A[i2]![i2] = A[i2]![i2]! + g;
          if (i1 !== undefined && i2 !== undefined) {
            A[i1]![i2] = A[i1]![i2]! - g;
            A[i2]![i1] = A[i2]![i1]! - g;
          }
        };

        // İletken elemanlar
        workingComponents.forEach((c, idx) => {
          if (
            c.role === 'BATTERY' ||
            c.role === 'BATTERY_PACK' ||
            c.role === 'VOLTMETER' ||
            c.role === 'OHMMETER' ||
            c.role === 'JUNCTION'
          ) {
            return;
          }
          const { a, b } = compNodes[idx]!;
          if (findIsland(a) !== findIsland(groundNode)) return;

          let r: number;
          if (c.role === 'SWITCH') {
            r = c.isSwitchClosed === false ? 1e9 : 0.002;
          } else if (c.role === 'FUSE') {
            r = trippedFuses.has(c.id) ? 1e9 : 0.002;
          } else if (c.role === 'AMMETER') {
            r = 0.002;
          } else if (c.role === 'LED') {
            r = ledConducting.get(c.id)
              ? Math.max(1.0, c.resistanceOhm ?? 4.0)
              : 1e9;
          } else {
            r = this.getEffectiveResistance(c);
          }
          stampConductance(a, b, 1 / r);
        });

        // Kablolar
        wireNodes.forEach(({ w, a, b }) => {
          if (findIsland(a) !== findIsland(groundNode)) return;
          const rw = Math.max(1e-4, w.resistanceOhm ?? ElectricityEngine.WIRE_RES_OHM);
          stampConductance(a, b, 1 / rw);
        });

        // Gerilim kaynakları (MNA KVL satırları)
        islandBatteries.forEach((bat, sIdx) => {
          const row = numV + sIdx;
          const ia = unknownNodeIdx.get(bat.a);
          const ib = unknownNodeIdx.get(bat.b);
          const emf = this.getBatteryEmf(bat.comp);
          let rInt = this.getBatteryInternalR(bat.comp);
          // Doğrudan aynı düğüme kısa devre ise tekil matrisi önle
          if (bat.a === bat.b) {
            rInt = Math.max(0.001, rInt);
          }

          if (ia !== undefined) {
            A[ia]![row] = A[ia]![row]! + 1;
            A[row]![ia] = A[row]![ia]! + 1;
          }
          if (ib !== undefined) {
            A[ib]![row] = A[ib]![row]! - 1;
            A[row]![ib] = A[row]![ib]! - 1;
          }
          A[row]![row] = A[row]![row]! - rInt;
          rhs[row] = emf;
        });

        const sol = solveLinearSystem(A, rhs);
        if (!sol) continue;

        islandNodes.slice(1).forEach((n, idx) => {
          nodeVoltages[n] = sol[idx] ?? 0;
        });
        islandBatteries.forEach((bat, sIdx) => {
          // MNA'da I_src (+)'dan (-)'ye içeri doğru tanımlı; dışarı verilen akım -sol[numV + sIdx]
          batteryCurrents.set(bat.comp.id, -(sol[numV + sIdx] ?? 0));
        });
      }
    };

    // İterasyon: LED diyot yönü ve Sigorta atması yakınsaması
    for (let iter = 0; iter < 10; iter++) {
      runSingleMnaPass();
      let changed = false;

      // LED kontrolü: Anot (A) > Katot (B) + 0.5V ise iletimde
      workingComponents.forEach((c, idx) => {
        if (c.role !== 'LED') return;
        const { a, b } = compNodes[idx]!;
        const vDrop = (nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0);
        const shouldConduct = vDrop >= 0.45;
        if (ledConducting.get(c.id) !== shouldConduct) {
          ledConducting.set(c.id, shouldConduct);
          changed = true;
        }
      });

      // Sigorta kontrolü
      workingComponents.forEach((c, idx) => {
        if (c.role !== 'FUSE' || trippedFuses.has(c.id)) return;
        const { a, b } = compNodes[idx]!;
        const iFuse = Math.abs(((nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0)) / 0.002);
        if (iFuse > (c.fuseRatingA ?? 5.0)) {
          trippedFuses.add(c.id);
          changed = true;
        }
      });

      if (!changed) break;
    }

    // Aktif devre düğümleri (voltmetre problarının boşta sahte okuma vermesini önler)
    const activeCircuitNodes = new Set<number>();
    workingComponents.forEach((c, idx) => {
      if (c.role === 'VOLTMETER' || c.role === 'OHMMETER') return;
      activeCircuitNodes.add(compNodes[idx]!.a);
      activeCircuitNodes.add(compNodes[idx]!.b);
    });
    wireNodes.forEach(({ a, b }) => {
      activeCircuitNodes.add(a);
      activeCircuitNodes.add(b);
    });

    // Bileşen durumlarını derle
    let totalEmfV = 0;
    let totalInternalR = 0;
    let totalBatteryCurrent = 0;
    let totalPowerW = 0;
    let totalLoadPowerW = 0;
    let anyShortCircuit = false;
    const batterySamples: Array<{
      va: number;
      vb: number;
      emf: number;
      rInt: number;
      cur: number;
    }> = [];

    const componentStates: ICircuitComponentState[] = workingComponents.map(
      (c, idx) => {
        const { a, b } = compNodes[idx]!;
        const va = a >= 0 ? (nodeVoltages[a] ?? 0) : 0;
        const vb = b >= 0 ? (nodeVoltages[b] ?? 0) : 0;
        const vDiff = va - vb;

        if (c.role === 'BATTERY' || c.role === 'BATTERY_PACK') {
          const emf = this.getBatteryEmf(c);
          const rInt = this.getBatteryInternalR(c);
          const cur =
            a === b
              ? emf / Math.max(0.001, rInt)
              : (batteryCurrents.get(c.id) ?? 0);
          const isShort =
            Math.abs(cur) >= ElectricityEngine.SHORT_CIRCUIT_CURRENT_A || a === b;
          if (isShort) anyShortCircuit = true;

          totalEmfV += emf;
          totalInternalR += rInt;
          totalBatteryCurrent = Math.max(totalBatteryCurrent, Math.abs(cur));
          const pwr = emf * Math.abs(cur);
          totalPowerW += pwr;
          batterySamples.push({ va, vb, emf, rInt, cur: Math.abs(cur) });

          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: Number(rInt.toFixed(2)),
            voltageDropV: Number(Math.abs(vDiff).toFixed(2)),
            nodeAVoltageV: Number(va.toFixed(2)),
            nodeBVoltageV: Number(vb.toFixed(2)),
            currentA: Number(cur.toFixed(2)),
            powerW: Number(pwr.toFixed(2)),
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: isShort,
          };
        }

        if (c.role === 'VOLTMETER') {
          const probesValid =
            a >= 0 &&
            b >= 0 &&
            activeCircuitNodes.has(a) &&
            activeCircuitNodes.has(b) &&
            findIsland(a) === findIsland(b);
          const measuredV = probesValid
            ? (nodeVoltages[a] ?? 0) - (nodeVoltages[b] ?? 0)
            : 0;
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: Infinity,
            voltageDropV: Number(measuredV.toFixed(2)),
            nodeAVoltageV: probesValid ? Number(va.toFixed(2)) : 0,
            nodeBVoltageV: probesValid ? Number(vb.toFixed(2)) : 0,
            currentA: 0,
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: false,
          };
        }

        if (c.role === 'AMMETER') {
          const cur = vDiff / 0.002;
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: 0,
            voltageDropV: 0,
            nodeAVoltageV: Number(va.toFixed(2)),
            nodeBVoltageV: Number(vb.toFixed(2)),
            currentA: Number(Math.abs(cur).toFixed(2)),
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: Math.abs(cur) >= ElectricityEngine.SHORT_CIRCUIT_CURRENT_A,
          };
        }

        if (c.role === 'OHMMETER') {
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm:
              totalBatteryCurrent > 1e-4
                ? Number((totalEmfV / totalBatteryCurrent).toFixed(2))
                : 0,
            voltageDropV: 0,
            nodeAVoltageV: 0,
            nodeBVoltageV: 0,
            currentA: 0,
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: false,
          };
        }

        if (c.role === 'JUNCTION') {
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: 0,
            voltageDropV: 0,
            nodeAVoltageV: Number(va.toFixed(2)),
            nodeBVoltageV: Number(va.toFixed(2)),
            currentA: 0,
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: false,
          };
        }

        if (c.role === 'SWITCH') {
          const closed = c.isSwitchClosed !== false;
          const cur = closed ? vDiff / 0.002 : 0;
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: closed ? 0 : Infinity,
            voltageDropV: Number(Math.abs(vDiff).toFixed(2)),
            nodeAVoltageV: Number(va.toFixed(2)),
            nodeBVoltageV: Number(vb.toFixed(2)),
            currentA: Number(Math.abs(cur).toFixed(2)),
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: false,
            isShortCircuited: false,
          };
        }

        if (c.role === 'FUSE') {
          const tripped = trippedFuses.has(c.id);
          const cur = tripped ? 0 : vDiff / 0.002;
          return {
            id: c.id,
            title: c.title,
            role: c.role,
            effectiveResistanceOhm: tripped ? Infinity : 0,
            voltageDropV: Number(Math.abs(vDiff).toFixed(2)),
            nodeAVoltageV: Number(va.toFixed(2)),
            nodeBVoltageV: Number(vb.toFixed(2)),
            currentA: Number(Math.abs(cur).toFixed(2)),
            powerW: 0,
            brightnessRatio: 0,
            isBurnedOutOrTripped: tripped,
            isShortCircuited: false,
          };
        }

        const r =
          c.role === 'LED'
            ? ledConducting.get(c.id)
              ? Math.max(1.0, c.resistanceOhm ?? 4.0)
              : 1e9
            : this.getEffectiveResistance(c);
        const cur = r >= 1e8 ? 0 : vDiff / r;
        const pwr = cur * cur * (r >= 1e8 ? 0 : r);
        totalLoadPowerW += pwr;
        const brightness =
          c.role === 'BULB' || c.role === 'LED'
            ? Math.min(1.5, pwr / 12.0)
            : 0;
        const isRev = c.role === 'LED' && !ledConducting.get(c.id) && vDiff < -0.05;

        return {
          id: c.id,
          title: c.title,
          role: c.role,
          effectiveResistanceOhm: r >= 1e8 ? Infinity : Number(r.toFixed(2)),
          voltageDropV: Number(Math.abs(vDiff).toFixed(2)),
          nodeAVoltageV: Number(va.toFixed(2)),
          nodeBVoltageV: Number(vb.toFixed(2)),
          currentA: Number(Math.abs(cur).toFixed(2)),
          powerW: Number(pwr.toFixed(2)),
          brightnessRatio: Number(brightness.toFixed(2)),
          isBurnedOutOrTripped: Math.abs(cur) > 12.0,
          isShortCircuited: Math.abs(cur) >= ElectricityEngine.SHORT_CIRCUIT_CURRENT_A,
          isReverseBiased: isRev,
        };
      }
    );

    const wireStates: ICircuitWireState[] = wireNodes.map(({ w, a, b }) => {
      const va = nodeVoltages[a] ?? 0;
      const vb = nodeVoltages[b] ?? 0;
      const rw = Math.max(1e-4, w.resistanceOhm ?? ElectricityEngine.WIRE_RES_OHM);
      const cur = (va - vb) / rw;
      const isShort = Math.abs(cur) >= ElectricityEngine.SHORT_CIRCUIT_CURRENT_A;
      if (isShort) anyShortCircuit = true;

      return {
        id: w.id,
        startPos: w.startPos,
        endPos: w.endPos,
        currentA: Number(cur.toFixed(2)),
        voltageStartV: Number(va.toFixed(2)),
        voltageEndV: Number(vb.toFixed(2)),
        isShortCircuited: isShort,
      };
    });

    const isFuseTripped = trippedFuses.size > 0;
    const isCircuitClosed = totalBatteryCurrent > 1e-3 && !isFuseTripped;

    // Çoklu (seri veya paralel) piller için doğru eşdeğer yük direnci (R_eş) hesabı
    let eqR = 0;
    let effectiveMainCurrent = totalBatteryCurrent;
    if (batterySamples.length === 1 && totalBatteryCurrent > 1e-4) {
      eqR = Math.max(0, totalEmfV / totalBatteryCurrent - totalInternalR);
    } else if (batterySamples.length > 1 && totalBatteryCurrent > 1e-4) {
      const first = batterySamples[0]!;
      const allParallel = batterySamples.every(
        (b) => Math.abs(b.va - first.va) < 0.15 && Math.abs(b.vb - first.vb) < 0.15
      );
      if (allParallel) {
        effectiveMainCurrent = batterySamples.reduce((s, b) => s + b.cur, 0);
        const busV = Math.abs(first.va - first.vb);
        eqR = effectiveMainCurrent > 1e-4 ? busV / effectiveMainCurrent : 0;
      } else if (totalLoadPowerW > 1e-5) {
        eqR = totalLoadPowerW / (effectiveMainCurrent * effectiveMainCurrent);
      } else {
        eqR = Math.max(0, totalEmfV / effectiveMainCurrent - totalInternalR);
      }
    }

    return {
      componentStates,
      wireStates,
      isCircuitClosed,
      isFuseTripped,
      isShortCircuited: anyShortCircuit,
      totalEmfV,
      totalInternalR,
      eqR,
      mainCurrentA: effectiveMainCurrent,
      totalPowerW,
    };
  }

  /**
   * Eğer kullanıcı/test hiçbir kablo veya açık düğüm belirtmeden eski seri/paralel
   * bileşen listesi verdiyse, geriye dönük uyumluluk için tek bir kapalı MNA döngüsü örer.
   */
  private buildAutoLoopComponents(
    comps: readonly ICircuitComponentInput[]
  ): ICircuitComponentInput[] {
    if (comps.length === 0) return [];
    const chainRoles = comps.filter(
      (c) =>
        c.role !== 'VOLTMETER' &&
        c.role !== 'OHMMETER' &&
        c.role !== 'JUNCTION'
    );
    const seriesItems = chainRoles.filter((c) => c.connectionMode !== 'PARALLEL');
    const parallelItems = chainRoles.filter((c) => c.connectionMode === 'PARALLEL');

    const nodeAssigned = new Map<string, { a: string; b: string }>();
    let cursor = 0;
    const firstNode = 'n0';

    for (const s of seriesItems) {
      const a = `n${cursor}`;
      cursor += 1;
      const b = `n${cursor}`;
      nodeAssigned.set(s.id, { a, b });
    }

    if (parallelItems.length > 0) {
      const pA = `n${cursor}`;
      cursor += 1;
      const pB = `n${cursor}`;
      for (const p of parallelItems) {
        nodeAssigned.set(p.id, { a: pA, b: pB });
      }
    }

    const lastNode = `n${cursor}`;
    // Son düğümü ilk düğüme kapat
    return comps.map((c) => {
      if (c.role === 'VOLTMETER' || c.role === 'OHMMETER') {
        const bat = comps.find((b) => b.role === 'BATTERY' || b.role === 'BATTERY_PACK');
        const batNodes = bat ? nodeAssigned.get(bat.id) : undefined;
        return {
          ...c,
          nodeA: batNodes?.a ?? firstNode,
          nodeB: batNodes?.b ?? lastNode,
        };
      }
      const pair = nodeAssigned.get(c.id);
      if (!pair) return { ...c, nodeA: firstNode, nodeB: firstNode };
      const bFixed = pair.b === lastNode ? firstNode : pair.b;
      return { ...c, nodeA: pair.a, nodeB: bFixed };
    });
  }

  public getSnapshot(): IElectricityEngineSnapshot {
    const solved = this.solveWithMna();

    // 2. ELEKTROSTATİK VE ELEKTROSKOP ÇÖZÜMÜ
    const electrostatics: IElectrostaticNodeSnapshot[] =
      this.electrostaticInputs.map((node) => {
        let inducedCharge = node.chargeMicroC;
        if (node.electroKind === 'ELECTROSCOPE') {
          for (const other of this.electrostaticInputs) {
            if (other.id === node.id) continue;
            const dist = node.position.distanceTo(other.position);
            if (dist < 3.5 && Math.abs(other.chargeMicroC) > 0.1) {
              inducedCharge += other.chargeMicroC * Math.max(0.2, 1 - dist / 4.0);
            }
          }
        }

        const absQ = Math.abs(inducedCharge);
        const sign: IElectrostaticNodeSnapshot['chargeSign'] =
          absQ < 0.05 ? 'NEUTRAL' : inducedCharge > 0 ? 'POSITIVE' : 'NEGATIVE';
        const leafAngle = Math.min(65, absQ * 6.5);

        return {
          id: node.id,
          title: node.title,
          electroKind: node.electroKind,
          chargeMicroC: Number(inducedCharge.toFixed(2)),
          chargeSign: sign,
          sphereRadiusCm: node.sphereRadiusCm,
          leafAngleDeg: Number(leafAngle.toFixed(1)),
        };
      });

    // 3. MANYETİZMA, PUSULA VE KABLOYA BAĞLI ELEKTROMIKNATIS (2D Dipol Alanı + B ~ N·I)
    // Devreye bağlı elektromıknatısları da manyetik kaynak listesine ekle
    const wiredElectromagnets: Array<{
      id: string;
      title: string;
      magnetKind: IMagnetNodeSnapshot['magnetKind'];
      position: Vector2D;
      angleDeg: number;
      poleStrength: number;
      coilTurns: number;
      branchCurrentA: number;
    }> = [];

    for (const comp of this.componentsInput) {
      if (comp.role !== 'ELECTROMAGNET') continue;
      const st = solved.componentStates.find((s) => s.id === comp.id);
      const pos = comp.position
        ? Vector2D.fromObject(comp.position)
        : comp.terminalAPos && comp.terminalBPos
          ? new Vector2D(
              (comp.terminalAPos.x + comp.terminalBPos.x) * 0.5,
              (comp.terminalAPos.y + comp.terminalBPos.y) * 0.5
            )
          : Vector2D.zero();
      wiredElectromagnets.push({
        id: comp.id,
        title: comp.title,
        magnetKind: 'ELECTROMAGNET',
        position: pos,
        angleDeg: comp.angleDeg ?? 0,
        poleStrength: 1.0,
        coilTurns: comp.coilTurns ?? 120,
        branchCurrentA: Math.abs(st?.currentA ?? 0),
      });
    }

    const combinedMagnetNodes = [
      ...this.magnetInputs.map((m) => ({
        ...m,
        branchCurrentA:
          m.magnetKind === 'ELECTROMAGNET' ? solved.mainCurrentA : 0,
      })),
      ...wiredElectromagnets,
    ];

    const activeBars = combinedMagnetNodes.filter(
      (m) =>
        m.magnetKind === 'BAR_MAGNET' ||
        m.magnetKind === 'U_MAGNET' ||
        m.magnetKind === 'ELECTROMAGNET'
    );

    const magnetism: IMagnetNodeSnapshot[] = combinedMagnetNodes.map((m) => {
      const effectiveCurrent =
        m.magnetKind === 'ELECTROMAGNET' ? m.branchCurrentA : 0;

      // B (mT) ~ μ0 * n * I (ölçeklendirilmiş eğitim değeri; akım yoksa 0)
      const bFieldMT =
        m.magnetKind === 'ELECTROMAGNET'
          ? 0.04 * m.coilTurns * effectiveCurrent
          : m.magnetKind === 'BAR_MAGNET' || m.magnetKind === 'U_MAGNET'
            ? 35 * m.poleStrength
            : 0;

      const pinCount =
        m.magnetKind === 'ELECTROMAGNET'
          ? Math.round((m.coilTurns / 25) * effectiveCurrent * 2)
          : 0;

      let netForceN = 0;
      let fieldVec = new Vector2D(0, 0.08); // Zayıf Dünya kuzey manyetik alanı (90° yukarı)

      for (const other of activeBars) {
        if (other.id === m.id) continue;
        const rVec = m.position.sub(other.position);
        const dist = Math.max(0.6, rVec.magnitude());
        const rHat = rVec.scale(1 / dist);
        const otherStrength =
          other.magnetKind === 'ELECTROMAGNET'
            ? (other.coilTurns / 100) * other.branchCurrentA
            : other.poleStrength;
        if (otherStrength <= 1e-4) continue;

        const sameOrientation =
          Math.cos(Vector2D.degToRad(m.angleDeg - other.angleDeg)) >= 0;
        const forceMag = (18 * m.poleStrength * otherStrength) / (dist * dist);
        netForceN += sameOrientation ? -forceMag : forceMag;

        // Gerçek 2D Manyetik Dipol Alanı: B(r) ~ (2(μ·r̂)r̂ - μ) / r³
        const mu = Vector2D.fromDegrees(other.angleDeg).scale(otherStrength * 2.5);
        const muDotR = mu.dot(rHat);
        const bDipole = rHat.scale(2 * muDotR).sub(mu).scale(1 / (dist * dist * dist));
        fieldVec = fieldVec.add(bDipole);
      }

      const compassAngle = Vector2D.radToDeg(fieldVec.angle());

      return {
        id: m.id,
        title: m.title,
        magnetKind: m.magnetKind,
        position: m.position.toJSON(),
        angleDeg: m.angleDeg,
        coilTurns: m.coilTurns,
        currentA: Number(effectiveCurrent.toFixed(2)),
        magneticFieldMT: Number(bFieldMT.toFixed(2)),
        attractedPinCount: pinCount,
        netMagneticForceN: Number(netForceN.toFixed(2)),
        compassNeedleAngleDeg: Number(compassAngle.toFixed(1)),
      };
    });

    return {
      circuitSummary: {
        isCircuitClosed: solved.isCircuitClosed,
        isFuseTripped: solved.isFuseTripped,
        isShortCircuited: solved.isShortCircuited,
        totalEmfVoltageV: Number(solved.totalEmfV.toFixed(2)),
        totalInternalResistanceOhm: Number(solved.totalInternalR.toFixed(2)),
        equivalentResistanceOhm: Number(solved.eqR.toFixed(2)),
        mainCurrentA: Number(solved.mainCurrentA.toFixed(2)),
        totalPowerW: Number(solved.totalPowerW.toFixed(2)),
      },
      components: solved.componentStates,
      wires: solved.wireStates,
      electrostatics,
      magnetism,
    };
  }
}
