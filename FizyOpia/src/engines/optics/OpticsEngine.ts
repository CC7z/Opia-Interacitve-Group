/**
 * @file OpticsEngine.ts
 * @description 2D Analitik Geometrik Optik, Raycasting ve Renk Filtresi Çözücüsü.
 */

import { IVector2D, Vector2D } from '../../core/Vector2D.js';
import {
  IOpticalElement,
  IOpticalElementSnapshot,
  IOpticalHit,
} from './opticalElements.js';

export type OpticalBeamMode =
  | 'SINGLE_LASER'
  | 'PARALLEL_BEAM_3'
  | 'PARALLEL_BEAM_5'
  | 'DIVERGING_CONE_5'
  | 'POINT_SOURCE_8';

export interface IOpticalLightSource {
  readonly id: string;
  position: Vector2D;
  direction: Vector2D;
  intensity: number;
  wavelengthNm: number;
  colorHex: string;
  enabled: boolean;
  beamMode: OpticalBeamMode;
}

export interface IOpticalLightSourceSnapshot {
  readonly id: string;
  readonly position: IVector2D;
  readonly direction: IVector2D;
  readonly intensity: number;
  readonly wavelengthNm: number;
  readonly colorHex: string;
  readonly enabled: boolean;
  readonly beamMode: OpticalBeamMode;
}

export interface IRaySegment {
  readonly sourceId: string;
  readonly depth: number;
  readonly start: IVector2D;
  readonly end: IVector2D;
  readonly direction: IVector2D;
  readonly length: number;
  readonly intensity: number;
  readonly wavelengthNm: number;
  readonly colorHex: string;
  readonly mediumRefractiveIndex: number;
  readonly hitElementId: string | null;
  readonly interactionKind:
    | 'REFLECTION'
    | 'REFRACTION'
    | 'TOTAL_INTERNAL_REFLECTION'
    | 'COLOR_FILTER_PASS'
    | 'ABSORPTION'
    | 'FREE_PROPAGATION';
  readonly angleOfIncidenceDeg: number | null;
  readonly angleOfExitDeg: number | null;
  readonly criticalAngleDeg: number | null;
}

export interface IOpticsEngineSnapshot {
  readonly ambientRefractiveIndex: number;
  readonly maxBounceDepth: number;
  readonly lightSources: readonly IOpticalLightSourceSnapshot[];
  readonly elements: readonly IOpticalElementSnapshot[];
  readonly raySegments: readonly IRaySegment[];
}

export class OpticsEngine {
  public ambientRefractiveIndex: number;
  public maxBounceDepth: number;
  public maxRayDistance: number;

  private readonly lightSources: Map<string, IOpticalLightSource> = new Map();
  private readonly elements: Map<string, IOpticalElement> = new Map();
  private tracedRaySegments: IRaySegment[] = [];

  constructor(config?: {
    ambientRefractiveIndex?: number;
    maxBounceDepth?: number;
    maxRayDistance?: number;
  }) {
    this.ambientRefractiveIndex = config?.ambientRefractiveIndex ?? 1.0;
    this.maxBounceDepth = config?.maxBounceDepth ?? 16;
    this.maxRayDistance = config?.maxRayDistance ?? 40.0;
  }

  public addLightSource(config: {
    id: string;
    position: IVector2D;
    direction: IVector2D;
    intensity?: number;
    wavelengthNm?: number;
    colorHex?: string;
    enabled?: boolean;
    beamMode?: OpticalBeamMode;
  }): void {
    this.lightSources.set(config.id, {
      id: config.id,
      position: Vector2D.fromObject(config.position),
      direction: Vector2D.fromObject(config.direction).normalize(),
      intensity: config.intensity ?? 1.0,
      wavelengthNm: config.wavelengthNm ?? 650,
      colorHex: config.colorHex ?? '#EF4444',
      enabled: config.enabled ?? true,
      beamMode: config.beamMode ?? 'SINGLE_LASER',
    });
  }

  public addElement(element: IOpticalElement): void {
    this.elements.set(element.id, element);
  }

  public solve(): readonly IRaySegment[] {
    const segments: IRaySegment[] = [];

    for (const source of this.lightSources.values()) {
      if (!source.enabled || source.intensity <= 1e-6) {
        continue;
      }

      const initialRays: Array<{
        origin: Vector2D;
        dir: Vector2D;
        colorHex: string;
        wavelengthNm: number;
      }> = [];
      const baseDir = source.direction.normalize();
      const perp = baseDir.perpendicular();

      if (source.beamMode === 'PARALLEL_BEAM_3') {
        for (const offset of [-0.7, 0, 0.7]) {
          initialRays.push({
            origin: source.position.add(perp.scale(offset)),
            dir: baseDir,
            colorHex: source.colorHex,
            wavelengthNm: source.wavelengthNm,
          });
        }
      } else if (source.beamMode === 'PARALLEL_BEAM_5') {
        for (const offset of [-1.0, -0.5, 0, 0.5, 1.0]) {
          initialRays.push({
            origin: source.position.add(perp.scale(offset)),
            dir: baseDir,
            colorHex: source.colorHex,
            wavelengthNm: source.wavelengthNm,
          });
        }
      } else if (source.beamMode === 'DIVERGING_CONE_5') {
        for (const deg of [-14, -7, 0, 7, 14]) {
          initialRays.push({
            origin: source.position,
            dir: baseDir.rotateDegrees(deg),
            colorHex: source.colorHex,
            wavelengthNm: source.wavelengthNm,
          });
        }
      } else if (source.beamMode === 'POINT_SOURCE_8') {
        for (let k = 0; k < 8; k++) {
          initialRays.push({
            origin: source.position,
            dir: baseDir.rotateDegrees(k * 45),
            colorHex: source.colorHex,
            wavelengthNm: source.wavelengthNm,
          });
        }
      } else {
        initialRays.push({
          origin: source.position,
          dir: baseDir,
          colorHex: source.colorHex,
          wavelengthNm: source.wavelengthNm,
        });
      }

      const traceQueue: Array<{
        origin: Vector2D;
        dir: Vector2D;
        depth: number;
        intensity: number;
        mediumN: number;
        colorHex: string;
        wavelengthNm: number;
        hasDispersed: boolean;
      }> = initialRays.map((r) => ({
        origin: r.origin,
        dir: r.dir,
        depth: 0,
        intensity: source.intensity,
        mediumN: this.ambientRefractiveIndex,
        colorHex: r.colorHex,
        wavelengthNm: r.wavelengthNm,
        hasDispersed: false,
      }));

      const SPECTRUM_BANDS = [
        { wavelengthNm: 650, colorHex: '#EF4444' },
        { wavelengthNm: 590, colorHex: '#F97316' },
        { wavelengthNm: 570, colorHex: '#EAB308' },
        { wavelengthNm: 530, colorHex: '#22C55E' },
        { wavelengthNm: 470, colorHex: '#3B82F6' },
        { wavelengthNm: 410, colorHex: '#8B5CF6' },
      ];

      while (traceQueue.length > 0) {
        const task = traceQueue.shift()!;
        let currentOrigin = task.origin;
        let currentDir = task.dir;
        const currentIntensity = task.intensity;
        let currentMediumN = task.mediumN;
        let currentColorHex = task.colorHex;
        const currentWavelengthNm = task.wavelengthNm;
        let hasDispersed = task.hasDispersed;

        for (let depth = task.depth; depth < this.maxBounceDepth; depth++) {
          let closestHit: IOpticalHit | null = null;
          let hitElement: IOpticalElement | null = null;

          for (const element of this.elements.values()) {
            const hit = element.intersectRay(
              currentOrigin,
              currentDir,
              currentMediumN,
              this.ambientRefractiveIndex,
              1e-4,
              currentColorHex,
              currentWavelengthNm
            );
            if (hit && (!closestHit || hit.t < closestHit.t)) {
              closestHit = hit;
              hitElement = element;
            }
          }

          if (!closestHit || closestHit.t > this.maxRayDistance) {
            const endPoint = currentOrigin.add(
              currentDir.scale(this.maxRayDistance)
            );
            segments.push({
              sourceId: source.id,
              depth,
              start: currentOrigin.toJSON(),
              end: endPoint.toJSON(),
              direction: currentDir.toJSON(),
              length: Number(this.maxRayDistance.toFixed(4)),
              intensity: Number(currentIntensity.toFixed(3)),
              wavelengthNm: currentWavelengthNm,
              colorHex: currentColorHex,
              mediumRefractiveIndex: currentMediumN,
              hitElementId: null,
              interactionKind: 'FREE_PROPAGATION',
              angleOfIncidenceDeg: null,
              angleOfExitDeg: null,
              criticalAngleDeg: null,
            });
            break;
          }

          segments.push({
            sourceId: source.id,
            depth,
            start: currentOrigin.toJSON(),
            end: closestHit.point.toJSON(),
            direction: currentDir.toJSON(),
            length: Number(closestHit.t.toFixed(4)),
            intensity: Number(currentIntensity.toFixed(3)),
            wavelengthNm: currentWavelengthNm,
            colorHex: currentColorHex,
            mediumRefractiveIndex: currentMediumN,
            hitElementId: closestHit.elementId,
            interactionKind: closestHit.interactionKind,
            angleOfIncidenceDeg: closestHit.angleOfIncidenceDeg,
            angleOfExitDeg: closestHit.angleOfExitDeg,
            criticalAngleDeg: closestHit.criticalAngleDeg,
          });

          if (closestHit.interactionKind === 'ABSORPTION') {
            break;
          }

          // Beyaz ışık üçgen prizmaya ilk girdiğinde 6 spektrum rengine ayrışır
          const isWhite =
            currentColorHex.toUpperCase() === '#FFFFFF' ||
            currentColorHex.toUpperCase() === '#F8FAFC';
          const isTriangularPrism =
            hitElement &&
            hitElement.type === 'REFRACTIVE_POLYGON' &&
            (hitElement.toSnapshot().parameters['shapeKind'] === 'TRIANGULAR_PRISM');

          if (
            isWhite &&
            isTriangularPrism &&
            !hasDispersed &&
            closestHit.interactionKind === 'REFRACTION'
          ) {
            hasDispersed = true;
            for (const band of SPECTRUM_BANDS) {
              const bandHit = hitElement!.intersectRay(
                currentOrigin,
                currentDir,
                currentMediumN,
                this.ambientRefractiveIndex,
                1e-4,
                band.colorHex,
                band.wavelengthNm
              );
              if (bandHit) {
                traceQueue.push({
                  origin: bandHit.point.add(bandHit.outgoingDirection.scale(1e-4)),
                  dir: bandHit.outgoingDirection.normalize(),
                  depth: depth + 1,
                  intensity: currentIntensity * 0.85,
                  mediumN: bandHit.newMediumRefractiveIndex,
                  colorHex: band.colorHex,
                  wavelengthNm: band.wavelengthNm,
                  hasDispersed: true,
                });
              }
            }
            break;
          }

          if (closestHit.filteredColorHex) {
            currentColorHex = closestHit.filteredColorHex;
          }

          currentOrigin = closestHit.point.add(
            closestHit.outgoingDirection.scale(1e-4)
          );
          currentDir = closestHit.outgoingDirection.normalize();
          currentMediumN = closestHit.newMediumRefractiveIndex;
        }
      }
    }

    this.tracedRaySegments = segments;
    return this.tracedRaySegments;
  }

  public getSnapshot(): IOpticsEngineSnapshot {
    return {
      ambientRefractiveIndex: this.ambientRefractiveIndex,
      maxBounceDepth: this.maxBounceDepth,
      lightSources: Array.from(this.lightSources.values()).map((s) => ({
        id: s.id,
        position: s.position.toJSON(),
        direction: s.direction.toJSON(),
        intensity: s.intensity,
        wavelengthNm: s.wavelengthNm,
        colorHex: s.colorHex,
        enabled: s.enabled,
        beamMode: s.beamMode,
      })),
      elements: Array.from(this.elements.values()).map((el) => el.toSnapshot()),
      raySegments: this.tracedRaySegments,
    };
  }
}
