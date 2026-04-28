'use client';

import React from 'react';
import {
  Monitor,
  Eye,
  Clipboard,
  Keyboard,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  Clock,
} from 'lucide-react';

interface Violation {
  id: string;
  type: string;
  timestamp: string;
  description: string;
  screenshot?: string;
}

interface ViolationLogProps {
  violations: Violation[];
  sessionStatus: 'completed' | 'terminated';
}

const VIOLATION_CONFIG: Record<
  string,
  { icon: React.ElementType; label: string; color: string }
> = {
  tab_switch: {
    icon: Monitor,
    label: 'Tab / Window Switch',
    color: 'amber',
  },
  ocr_detected: {
    icon: Eye,
    label: 'OCR Text Detected',
    color: 'red',
  },
  clipboard_abuse: {
    icon: Clipboard,
    label: 'Clipboard Abuse',
    color: 'amber',
  },
  keyboard_guard: {
    icon: Keyboard,
    label: 'Restricted Shortcut',
    color: 'amber',
  },
};

const colorMap: Record<string, { bg: string; border: string; icon: string; badge: string }> = {
  amber: {
    bg: 'bg-amber-500/5',
    border: 'border-amber-500/20',
    icon: 'text-amber-400',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  red: {
    bg: 'bg-red-500/5',
    border: 'border-red-500/20',
    icon: 'text-red-400',
    badge: 'bg-red-500/10 text-red-400 border-red-500/20',
  },
};

export default function ViolationLog({
  violations,
  sessionStatus,
}: ViolationLogProps) {
  if (violations.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center animate-fade-in">
        <div className="w-14 h-14 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto mb-4">
          <ShieldCheck size={24} className="text-teal-400" />
        </div>
        <p className="text-white font-semibold text-sm mb-1">
          Zero violations recorded
        </p>
        <p className="text-zinc-500 text-xs leading-relaxed max-w-xs mx-auto">
          The candidate completed the interview with no proctoring flags. All
          guards reported clear throughout the session.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Summary banner */}
      <div
        className={`border rounded-xl p-4 flex items-start gap-3 ${
          sessionStatus === 'terminated' ?'bg-red-500/5 border-red-500/20' :'bg-amber-500/5 border-amber-500/20'
        }`}
      >
        {sessionStatus === 'terminated' ? (
          <XCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
        )}
        <div>
          <p
            className={`text-sm font-semibold mb-1 ${
              sessionStatus === 'terminated' ? 'text-red-300' : 'text-amber-300'
            }`}
          >
            {sessionStatus === 'terminated'
              ? `Session terminated after ${violations.length} violations`
              : `${violations.length} violation${violations.length !== 1 ? 's' : ''} recorded during session`}
          </p>
          <p className="text-zinc-500 text-xs leading-relaxed">
            Each violation is timestamped and logged for review. Proctoring
            data is retained with the session record.
          </p>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h3 className="text-white font-semibold text-sm">Violation Timeline</h3>
          <span className="text-zinc-500 text-xs">
            {violations.length} event{violations.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="divide-y divide-zinc-800">
          {violations.map((v, idx) => {
            const config =
              VIOLATION_CONFIG[v.type] || VIOLATION_CONFIG['tab_switch'];
            const colors = colorMap[config.color] || colorMap['amber'];
            const IconComponent = config.icon;

            return (
              <div
                key={v.id}
                className="flex items-start gap-4 px-5 py-4 hover:bg-zinc-800/30 transition-colors duration-150"
              >
                {/* Timeline dot + line */}
                <div className="flex flex-col items-center shrink-0 pt-1">
                  <div
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center ${colors.bg} ${colors.border}`}
                  >
                    <IconComponent size={13} className={colors.icon} />
                  </div>
                  {idx < violations.length - 1 && (
                    <div className="w-px h-6 bg-zinc-800 mt-1" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white text-sm font-semibold">
                        {config.label}
                      </span>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded border ${colors.badge}`}
                      >
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Clock size={11} className="text-zinc-600" />
                      <span className="text-zinc-500 text-xs font-mono tabular-nums">
                        {new Date(v.timestamp).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    {v.description}
                  </p>
                  <p className="text-zinc-600 text-xs mt-1">
                    {new Date(v.timestamp).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}