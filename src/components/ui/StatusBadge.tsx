import React from 'react';

type BadgeVariant =
  | 'pending' |'in_progress' |'completed' |'terminated' |'violation' |'warning' |'success' |'neutral';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  size?: 'sm' | 'md';
}

const variantStyles: Record<BadgeVariant, string> = {
  pending: 'bg-zinc-700/50 text-zinc-300 border-zinc-600/50',
  in_progress: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  terminated: 'bg-red-500/10 text-red-400 border-red-500/30',
  violation: 'bg-red-500/15 text-red-400 border-red-500/40',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  neutral: 'bg-zinc-700/50 text-zinc-400 border-zinc-600/50',
};

export default function StatusBadge({
  variant,
  label,
  size = 'sm',
}: StatusBadgeProps) {
  const sizeStyles =
    size === 'sm' ?'text-xs px-2 py-0.5' :'text-sm px-2.5 py-1 font-medium';

  return (
    <span
      className={`inline-flex items-center rounded border font-medium tracking-wide ${sizeStyles} ${variantStyles[variant]}`}
    >
      {label}
    </span>
  );
}