import React from 'react';
import type { GeoPerfSettings } from '../engines/performanceGovernor';
import { BasicDesmosRenderer } from './renderers/BasicDesmosRenderer';
import { Plane2DRenderer } from './renderers/Plane2DRenderer';
import { Solid3DRenderer } from './renderers/Solid3DRenderer';
import type { ThemeMode } from './useTheme';

export type WorkbenchMode = '2d' | '3d' | 'desmos';

interface WorkbenchCanvasProps {
  mode: WorkbenchMode;
  showMeasurements: boolean;
  clearSignal: number;
  theme: ThemeMode;
  perf: GeoPerfSettings & { recordFrame: (ms: number) => void };
}

export function WorkbenchCanvas({
  mode,
  showMeasurements,
  clearSignal,
  theme,
  perf,
}: WorkbenchCanvasProps): React.ReactElement {
  return (
    <div className="flex flex-1 min-h-0 w-full overflow-hidden bg-[var(--bg-canvas)]">
      {mode === '2d' && (
        <Plane2DRenderer
          showMeasurements={showMeasurements}
          clearSignal={clearSignal}
          theme={theme}
          perf={perf}
        />
      )}
      {mode === '3d' && (
        <Solid3DRenderer
          showMeasurements={showMeasurements}
          clearSignal={clearSignal}
          theme={theme}
          perf={perf}
        />
      )}
      {mode === 'desmos' && (
        <BasicDesmosRenderer
          showMeasurements={showMeasurements}
          clearSignal={clearSignal}
          theme={theme}
          perf={perf}
        />
      )}
    </div>
  );
}
