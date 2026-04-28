'use client';

import React from 'react';
import { XCircle, AlertTriangle, FileText, Monitor, Eye, Clipboard, Keyboard } from 'lucide-react';
import type { Violation, Answer } from './InterviewScreenClient';

interface TerminationScreenProps {
  sessionId: string;
  violations: Violation[];
  answers: Answer[];
  onViewReport: () => void;
}

const VIOLATION_ICONS = {
  tab_switch: Monitor,
  ocr_detected: Eye,
  clipboard_abuse: Clipboard,
  keyboard_guard: Keyboard,
};

const VIOLATION_LABELS = {
  tab_switch: 'Tab Switch',
  ocr_detected: 'OCR Flagged',
  clipboard_abuse: 'Clipboard Abuse',
  keyboard_guard: 'Keyboard Guard',
};

export default function TerminationScreen({
  sessionId,
  violations,
  answers,
  onViewReport,
}: TerminationScreenProps) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg animate-scale-in">
        {/* Termination header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-4">
            <XCircle size={32} className="text-red-400" />
          </div>
          <h1 className="text-white font-semibold text-2xl mb-2">
            Interview Terminated
          </h1>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Your session was automatically terminated after reaching 3
            proctoring violations.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 rounded px-3 py-1">
            <span className="text-zinc-500 text-xs">Session</span>
            <span className="font-mono text-xs text-zinc-300">{sessionId}</span>
          </div>
        </div>

        {/* Violations summary */}
        <div className="bg-zinc-900 border border-red-500/20 rounded-xl p-5 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-red-400" />
            <h3 className="text-red-300 font-semibold text-sm">
              Recorded Violations
            </h3>
          </div>
          <div className="space-y-3">
            {violations.map((v, idx) => {
              const IconComponent = VIOLATION_ICONS[v.type];
              return (
                <div
                  key={v.id}
                  className="flex items-start gap-3 p-3 bg-red-500/5 border border-red-500/15 rounded-lg"
                >
                  <div className="w-6 h-6 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                    <span className="text-red-400 font-mono text-xs font-bold">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <IconComponent size={11} className="text-red-400" />
                        <span className="text-red-300 text-xs font-semibold">
                          {VIOLATION_LABELS[v.type]}
                        </span>
                      </div>
                      <span className="text-zinc-600 font-mono text-xs tabular-nums">
                        {new Date(v.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-zinc-500 text-xs mt-0.5">{v.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Answers so far */}
        {answers.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-6">
            <p className="text-zinc-400 text-sm mb-2">
              <span className="text-white font-semibold">{answers.length}</span>{' '}
              question{answers.length !== 1 ? 's' : ''} completed before
              termination
            </p>
            <p className="text-zinc-600 text-xs">
              A partial report has been saved with your completed answers.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onViewReport}
            className="w-full flex items-center justify-center gap-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 text-white font-semibold text-sm py-3 rounded-lg transition-all duration-150 active:scale-[0.98]"
          >
            <FileText size={16} />
            View Partial Report
          </button>
        </div>
      </div>
    </div>
  );
}