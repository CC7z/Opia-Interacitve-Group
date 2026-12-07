import React from 'react';
import type {
  OperatorSymbol,
  ParamName,
  RelationType,
  TrigFnName,
} from '../../engines/BasicDesmosEngine';

export type KeypadAction =
  | { kind: 'digit'; value: string }
  | { kind: 'variable' }
  | { kind: 'constant'; name: 'pi' | 'e' }
  | { kind: 'parameter'; name: ParamName }
  | { kind: 'operator'; op: OperatorSymbol }
  | { kind: 'relation'; rel: RelationType }
  | { kind: 'fraction' }
  | { kind: 'sqrt' }
  | { kind: 'nthroot' }
  | { kind: 'square' }
  | { kind: 'power' }
  | { kind: 'abs' }
  | { kind: 'paren' }
  | { kind: 'trig'; fn: TrigFnName }
  | { kind: 'log' }
  | { kind: 'ln' }
  | { kind: 'left' }
  | { kind: 'right' }
  | { kind: 'backspace' }
  | { kind: 'exit' };

interface MathBlockKeypadProps {
  onAction: (action: KeypadAction) => void;
  isInsideContainer: boolean;
  activeRelation: RelationType;
}

export const MathBlockKeypad = React.memo(function MathBlockKeypad({
  onAction,
  isInsideContainer,
  activeRelation,
}: MathBlockKeypadProps): React.ReactElement {
  const keyBase =
    'flex min-h-[38px] sm:min-h-[46px] min-w-0 cursor-pointer items-center justify-center rounded-[4px] text-[13px] sm:text-[15px] font-bold transition-colors select-none';
  const numKey = `${keyBase} bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]`;
  const opKey = `${keyBase} bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]`;
  const blockKey = `${keyBase} bg-[var(--brand-soft)] text-[var(--brand-soft-text)] hover:bg-[var(--bg-hover)]`;
  const fnKey = `${keyBase} bg-[var(--bg-subtle)] text-[var(--brand-deep)] hover:bg-[var(--bg-hover)]`;

  return (
    <div
      className="flex shrink-0 flex-col gap-1.5 sm:gap-2 bg-[var(--bg-app)] p-2 sm:p-3"
      aria-label="Kutu Bloklu Matematik Klavyesi"
    >
      <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
        <button type="button" onClick={() => onAction({ kind: 'sqrt' })} className={blockKey}>
          √□
        </button>
        <button type="button" onClick={() => onAction({ kind: 'nthroot' })} className={blockKey}>
          ⁿ√□
        </button>
        <button type="button" onClick={() => onAction({ kind: 'fraction' })} className={blockKey}>
          □/□
        </button>
        <button type="button" onClick={() => onAction({ kind: 'square' })} className={blockKey}>
          □²
        </button>
        <button type="button" onClick={() => onAction({ kind: 'power' })} className={blockKey}>
          □ⁿ
        </button>
        <button type="button" onClick={() => onAction({ kind: 'abs' })} className={blockKey}>
          |□|
        </button>
      </div>

      <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
        <button type="button" onClick={() => onAction({ kind: 'trig', fn: 'sin' })} className={fnKey}>
          sin
        </button>
        <button type="button" onClick={() => onAction({ kind: 'trig', fn: 'cos' })} className={fnKey}>
          cos
        </button>
        <button type="button" onClick={() => onAction({ kind: 'trig', fn: 'tan' })} className={fnKey}>
          tan
        </button>
        <button type="button" onClick={() => onAction({ kind: 'log' })} className={fnKey}>
          log
        </button>
        <button type="button" onClick={() => onAction({ kind: 'ln' })} className={fnKey}>
          ln
        </button>
        <button type="button" onClick={() => onAction({ kind: 'paren' })} className={blockKey}>
          ( )
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => onAction({ kind: 'variable' })}
          className={`${keyBase} bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]`}
        >
          x
        </button>
        <button
          type="button"
          onClick={() => onAction({ kind: 'constant', name: 'pi' })}
          className={opKey}
        >
          π
        </button>
        {(['a', 'b', 'c'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onAction({ kind: 'parameter', name: p })}
            className={`${keyBase} bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onAction({ kind: 'relation', rel: '<' })}
          className={`${keyBase} ${
            activeRelation === '<'
              ? 'bg-[var(--brand)] text-white'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          &lt;
        </button>
        <button
          type="button"
          onClick={() => onAction({ kind: 'relation', rel: '>' })}
          className={`${keyBase} ${
            activeRelation === '>'
              ? 'bg-[var(--brand)] text-white'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          &gt;
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '7' })} className={numKey}>7</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '8' })} className={numKey}>8</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '9' })} className={numKey}>9</button>
        <button type="button" onClick={() => onAction({ kind: 'operator', op: '/' })} className={opKey}>÷</button>
        <button
          type="button"
          onClick={() => onAction({ kind: 'backspace' })}
          className={`${keyBase} bg-[var(--brand-soft)] text-[var(--brand-soft-text)] hover:bg-[var(--bg-hover)]`}
          aria-label="Sil"
        >
          ⌫
        </button>

        <button type="button" onClick={() => onAction({ kind: 'digit', value: '4' })} className={numKey}>4</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '5' })} className={numKey}>5</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '6' })} className={numKey}>6</button>
        <button type="button" onClick={() => onAction({ kind: 'operator', op: '*' })} className={opKey}>×</button>
        <button
          type="button"
          onClick={() => onAction({ kind: 'relation', rel: '=' })}
          className={`${keyBase} ${
            activeRelation === '='
              ? 'bg-[var(--brand)] text-white'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          =
        </button>

        <button type="button" onClick={() => onAction({ kind: 'digit', value: '1' })} className={numKey}>1</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '2' })} className={numKey}>2</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '3' })} className={numKey}>3</button>
        <button type="button" onClick={() => onAction({ kind: 'operator', op: '-' })} className={opKey}>−</button>
        <button type="button" onClick={() => onAction({ kind: 'operator', op: '+' })} className={opKey}>+</button>

        <button type="button" onClick={() => onAction({ kind: 'digit', value: '0' })} className={numKey}>0</button>
        <button type="button" onClick={() => onAction({ kind: 'digit', value: '.' })} className={numKey}>.</button>
        <button type="button" onClick={() => onAction({ kind: 'left' })} className={opKey} aria-label="Sola Git">
          ←
        </button>
        <button
          type="button"
          onClick={() => onAction({ kind: 'exit' })}
          className={`col-span-2 flex min-h-[38px] sm:min-h-[46px] cursor-pointer items-center justify-center rounded-[4px] px-2 sm:px-3 text-[13px] sm:text-[15px] font-extrabold transition-colors select-none ${
            isInsideContainer
              ? 'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]'
              : 'bg-[var(--brand-soft)] text-[var(--brand-soft-text)] hover:bg-[var(--bg-hover)]'
          }`}
        >
          Dışarı Çık ➔
        </button>
      </div>
    </div>
  );
});
