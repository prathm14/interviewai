'use client';

import React from 'react';
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
} from 'recharts';

interface ScoreRadialChartProps {
  score: number;
  maxScore: number;
}

function getScoreColor(score: number): string {
  if (score >= 8) return '#10b981';
  if (score >= 6) return '#14b8a6';
  if (score >= 4) return '#f59e0b';
  return '#ef4444';
}

export default function ScoreRadialChart({
  score,
  maxScore,
}: ScoreRadialChartProps) {
  const percentage = (score / maxScore) * 100;
  const color = getScoreColor(score);

  const data = [
    {
      name: 'score',
      value: percentage,
      fill: color,
    },
  ];

  return (
    <div className="relative w-32 h-32 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="100%"
          startAngle={90}
          endAngle={-270}
          data={data}
          barSize={10}
        >
          <RadialBar
            background={{ fill: '#27272a' }}
            dataKey="value"
            cornerRadius={6}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span
          className="text-2xl font-bold font-mono tabular-nums leading-none"
          style={{ color }}
        >
          {score.toFixed(1)}
        </span>
        <span className="text-zinc-500 text-xs mt-0.5">/ {maxScore}</span>
      </div>
    </div>
  );
}