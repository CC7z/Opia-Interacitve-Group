/**
 * @file BioFormula.tsx
 * @description Biyokimyasal formülleri (O2, CO2, H2O2, H2O, C6H12O6) ham alt çizgi olmadan
 * gerçek <sub> ve <sup> HTML tipografisiyle sunan hafif bileşen.
 */

import React from 'react';

interface BioFormulaProps {
  readonly formula: string;
  readonly className?: string;
}

/** Sayıları otomatik olarak alt simgeye dönüştüren formül parçacıkları */
const TOKEN_REGEX = /([A-Za-z]+|\d+|\^[-+\d]+|[()·])/g;

export const BioFormula: React.FC<BioFormulaProps> = ({ formula, className = '' }) => {
  const parts: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let idx = 0;

  TOKEN_REGEX.lastIndex = 0;
  let lastEnd = 0;

  while ((match = TOKEN_REGEX.exec(formula)) !== null) {
    if (match.index > lastEnd) {
      parts.push(<span key={`raw_${idx++}`}>{formula.slice(lastEnd, match.index)}</span>);
    }
    const token = match[0];
    if (token.startsWith('^')) {
      parts.push(
        <sup key={`sup_${idx++}`} className="text-[0.72em] leading-none">
          {token.slice(1)}
        </sup>
      );
    } else if (/^\d+$/.test(token)) {
      parts.push(
        <sub key={`sub_${idx++}`} className="text-[0.72em] leading-none">
          {token}
        </sub>
      );
    } else {
      parts.push(<span key={`txt_${idx++}`}>{token}</span>);
    }
    lastEnd = match.index + token.length;
  }

  if (lastEnd < formula.length) {
    parts.push(<span key={`tail_${idx++}`}>{formula.slice(lastEnd)}</span>);
  }

  return <span className={`inline-flex items-baseline whitespace-nowrap ${className}`}>{parts}</span>;
};
