'use client';

import { getPriorityLabel } from '@/lib/scoring';

interface PriorityBadgeProps {
  score: number;
  showScore?: boolean;
}

export default function PriorityBadge({ score, showScore = true }: PriorityBadgeProps) {
  const { label, color } = getPriorityLabel(score);

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}
      {showScore && <span className="opacity-75">({score})</span>}
    </span>
  );
}
