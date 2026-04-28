'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface InterviewProgressBarProps {
  current: number;
  total: number;
  violations: number;
  maxViolations: number;
}

export default function InterviewProgressBar({
  current,
  total,
  violations,
  maxViolations,
}: InterviewProgressBarProps) {
  const progressPercent = (current / total) * 100;
  const isAtRisk = violations >= maxViolations - 1 && violations > 0;

  return (
    <div className="fixed top-14 left-0 right-0 z-40 bg-zinc-950/98 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-2.5 flex items-center gap-5">
        {/* Progress */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-zinc-500 text-xs whitespace-nowrap">
            <span className="text-white font-semibold tabular-nums">{current + 1}</span>
            <span className="text-zinc-700"> / {total}</span>
          </span>
          <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden min-w-0">
            <div
              className="h-full bg-teal-500 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-zinc-600 text-xs tabular-nums whitespace-nowrap font-mono">
            {Math.round(progressPercent)}%
          </span>
        </div>

        {/* Violations */}
        <div className="flex items-center gap-2 shrink-0">
          <AlertTriangle
            size={12}
            className={
              violations > 0
                ? isAtRisk
                  ? 'text-red-400' :'text-amber-400' :'text-zinc-700'
            }
          />
          <div className="flex items-center gap-1">
            {Array.from({ length: maxViolations }, (_, i) => (
              <div
                key={`violation-dot-${i}`}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < violations
                    ? violations >= maxViolations
                      ? 'bg-red-500' :'bg-amber-400' :'bg-zinc-800'
                }`}
              />
            ))}
          </div>
          <span
            className={`text-xs font-semibold tabular-nums font-mono ${
              isAtRisk
                ? 'text-red-400'
                : violations > 0
                ? 'text-amber-400' :'text-zinc-600'
            }`}
          >
            {violations}/{maxViolations}
          </span>
          <span className="text-zinc-700 text-xs hidden sm:inline">violations</span>
        </div>
      </div>
    </div>
  );
}