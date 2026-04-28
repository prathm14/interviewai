'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, X, Monitor, Eye, Clipboard, Keyboard } from 'lucide-react';
import type { Violation } from './InterviewScreenClient';

interface ViolationWarningOverlayProps {
  isVisible: boolean;
  violation: Violation | null;
  violationCount: number;
  maxViolations: number;
  onDismiss: () => void;
}

const TYPE_CONFIG = {
  tab_switch: {
    icon: Monitor,
    title: 'Tab Switch Detected',
    color: 'amber',
  },
  ocr_detected: {
    icon: Eye,
    title: 'Suspicious Content Detected',
    color: 'red',
  },
  clipboard_abuse: {
    icon: Clipboard,
    title: 'Clipboard Violation',
    color: 'amber',
  },
  keyboard_guard: {
    icon: Keyboard,
    title: 'Restricted Shortcut Used',
    color: 'amber',
  },
};

export default function ViolationWarningOverlay({
  isVisible,
  violation,
  violationCount,
  maxViolations,
  onDismiss,
}: ViolationWarningOverlayProps) {
  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [isVisible, onDismiss, violation?.id]);

  if (!isVisible || !violation) return null;

  const config = TYPE_CONFIG[violation.type];
  const isLastWarning = violationCount === maxViolations - 1;
  const isRed = config.color === 'red' || isLastWarning;

  const colors = isRed
    ? {
        border: 'border-red-500/30',
        bg: 'bg-zinc-950',
        iconBg: 'bg-red-500/10 border-red-500/20',
        icon: 'text-red-400',
        title: 'text-red-300',
        badge: 'bg-red-500/10 text-red-400 border-red-500/20',
        bar: 'bg-red-500',
      }
    : {
        border: 'border-amber-500/30',
        bg: 'bg-zinc-950',
        iconBg: 'bg-amber-500/10 border-amber-500/20',
        icon: 'text-amber-400',
        title: 'text-amber-300',
        badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        bar: 'bg-amber-500',
      };

  return (
    <div
      className="fixed bottom-6 right-6 z-[90] w-full max-w-[340px] animate-slide-up"
      role="alert"
      aria-live="assertive"
    >
      <div
        className={`${colors.bg} ${colors.border} border rounded-xl shadow-2xl overflow-hidden`}
      >
        {/* Auto-dismiss progress bar at top */}
        <div className="h-0.5 bg-zinc-800">
          <div
            className={`h-full ${colors.bar} rounded-full`}
            style={{ animation: 'dismissProgress 6s linear forwards', width: '100%' }}
          />
        </div>

        <div className="p-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-lg ${colors.iconBg} border flex items-center justify-center shrink-0`}
            >
              <AlertTriangle size={16} className={colors.icon} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className={`font-semibold text-sm ${colors.title}`}>
                  {config.title}
                </p>
                <button
                  onClick={onDismiss}
                  className="text-zinc-600 hover:text-zinc-300 transition-colors p-0.5 rounded hover:bg-zinc-800 shrink-0"
                  aria-label="Dismiss violation warning"
                >
                  <X size={13} />
                </button>
              </div>

              <p className="text-zinc-400 text-xs leading-relaxed mb-3">
                {violation.description}
              </p>

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${colors.badge}`}
                >
                  Violation {violationCount}/{maxViolations}
                </span>
                {isLastWarning && (
                  <span className="text-red-400 text-xs font-semibold animate-pulse">
                    ⚠ Next = Terminated
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dismissProgress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}