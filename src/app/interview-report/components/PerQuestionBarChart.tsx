'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface Answer {
  questionIndex: number;
  score: number;
}

interface PerQuestionBarChartProps {
  answers: Answer[];
}

function getBarColor(score: number): string {
  if (score >= 8) return '#10b981';
  if (score >= 6) return '#14b8a6';
  if (score >= 4) return '#f59e0b';
  return '#ef4444';
}

interface TooltipPayloadItem {
  value: number;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const score = payload[0].value;
  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-zinc-400 text-xs mb-1">{label}</p>
      <p className="text-white font-semibold font-mono tabular-nums text-sm">
        {score} / 10
      </p>
    </div>
  );
}

export default function PerQuestionBarChart({ answers }: PerQuestionBarChartProps) {
  const data = answers.map((a) => ({
    name: `Q${a.questionIndex + 1}`,
    score: a.score,
  }));

  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart
        data={data}
        margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
        barSize={36}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(240 6% 14%)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fill: '#71717a', fontSize: 12, fontFamily: 'DM Sans' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 10]}
          ticks={[0, 2, 4, 6, 8, 10]}
          tick={{ fill: '#52525b', fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
        />
        <Bar dataKey="score" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={`bar-cell-q${index}`}
              fill={getBarColor(entry.score)}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}