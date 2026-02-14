'use client';

import { cn } from '@/lib/utils';
import type { AttributeFeedback, ComparisonResult } from '@/types';
import { formatDuration } from '@/lib/gameLogic';

interface AttributeCellProps {
  label: string;
  feedback: AttributeFeedback;
  type: 'text' | 'number' | 'duration' | 'array';
}

function getResultStyles(result: ComparisonResult): string {
  switch (result) {
    case 'correct':
      return 'bg-green-500 text-white';
    case 'partial':
      return 'bg-yellow-500 text-white';
    case 'higher':
    case 'lower':
    case 'before':
    case 'after':
      return 'bg-orange-500 text-white';
    case 'wrong':
    default:
      return 'bg-red-500 text-white';
  }
}

function getArrow(result: ComparisonResult): string {
  switch (result) {
    case 'higher':
      return '↑';
    case 'lower':
      return '↓';
    case 'before':
      return '←';
    case 'after':
      return '→';
    default:
      return '';
  }
}

function formatValue(
  value: string | number | string[],
  type: AttributeCellProps['type']
): string {
  if (type === 'array' && Array.isArray(value)) {
    return value.join(', ');
  }
  if (type === 'duration' && typeof value === 'number') {
    return formatDuration(value);
  }
  return String(value);
}

export function AttributeCell({ label, feedback, type }: AttributeCellProps) {
  const arrow = getArrow(feedback.result);
  const displayValue = formatValue(feedback.value, type);

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs text-muted-foreground mb-1">{label}</span>
      <div
        className={cn(
          'px-3 py-2 rounded-md text-sm font-medium min-w-[80px] text-center',
          getResultStyles(feedback.result)
        )}
      >
        <span className="truncate block max-w-[120px]" title={displayValue}>
          {displayValue}
        </span>
        {arrow && <span className="ml-1">{arrow}</span>}
      </div>
    </div>
  );
}
