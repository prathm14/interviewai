'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Eye, Shield, Monitor, Clipboard, Keyboard, Camera, CameraOff, CheckCircle2 } from 'lucide-react';
import type { Violation } from './InterviewScreenClient';

interface ProctoringPanelProps {
  violations: Violation[];
  maxViolations: number;
  ocrScanCountdown: number;
  lastOcrResult: 'clear' | 'flagged' | 'scanning';
  candidateName: string;
}

const VIOLATION_TYPE_LABELS: Record<Violation['type'], string> = {
  tab_switch: 'Tab Switch',
  ocr_detected: 'OCR Flagged',
  clipboard_abuse: 'Clipboard Abuse',
  keyboard_guard: 'Keyboard Guard',
};

const VIOLATION_TYPE_ICONS: Record<Violation['type'], React.ElementType> = {
  tab_switch: Monitor,
  ocr_detected: Eye,
  clipboard_abuse: Clipboard,
  keyboard_guard: Keyboard,
};

export default function ProctoringPanel({
  violations,
  maxViolations,
  ocrScanCountdown,
  lastOcrResult,
  candidateName,
}: ProctoringPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let mounted = true;
    navigator.mediaDevices
      .getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: false })
      .then((mediaStream) => {
        if (!mounted) return;
        setStream(mediaStream);
        setCameraActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      })
      .catch(() => {
        if (mounted) setCameraActive(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (cameraActive && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [cameraActive, stream]);

  const remainingViolations = maxViolations - violations.length;
  const riskLevel =
    violations.length === 0
      ? 'safe'
      : violations.length === 1
      ? 'low'
      : violations.length === 2
      ? 'high' :'critical';

  const riskConfig = {
    safe: {
      border: 'border-teal-500/25',
      bg: 'bg-teal-500/5',
      text: 'text-teal-400',
      badge: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      label: 'All Clear',
    },
    low: {
      border: 'border-amber-500/25',
      bg: 'bg-amber-500/5',
      text: 'text-amber-400',
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      label: 'Warning',
    },
    high: {
      border: 'border-orange-500/25',
      bg: 'bg-orange-500/5',
      text: 'text-orange-400',
      badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      label: 'High Risk',
    },
    critical: {
      border: 'border-red-500/30',
      bg: 'bg-red-500/5',
      text: 'text-red-400',
      badge: 'bg-red-500/10 text-red-400 border-red-500/20',
      label: 'Critical',
    },
  };

  const risk = riskConfig[riskLevel];

  return (
    <div className="space-y-3 sticky top-28">
      {/* Proctoring Status Header */}
      <div className={`border ${risk.border} ${risk.bg} rounded-xl p-4`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Shield size={14} className={risk.text} />
            <span className={`text-sm font-semibold ${risk.text}`}>Proctoring Active</span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${risk.badge}`}>
            {risk.label}
          </span>
        </div>

        {/* Violation progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-500">Violations recorded</span>
            <span className={`font-mono text-sm font-bold tabular-nums ${risk.text}`}>
              {violations.length} / {maxViolations}
            </span>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: maxViolations }, (_, i) => (
              <div
                key={`vdot-${i}`}
                className={`flex-1 h-2 rounded-full transition-all duration-500 ${
                  i < violations.length
                    ? violations.length >= maxViolations
                      ? 'bg-red-500'
                      : i === violations.length - 1
                      ? 'bg-amber-400' :'bg-amber-500/50' :'bg-zinc-800'
                }`}
              />
            ))}
          </div>
          {remainingViolations > 0 && (
            <p className="text-xs text-zinc-600 mt-1.5">
              {remainingViolations} more violation{remainingViolations !== 1 ? 's' : ''} will terminate the session
            </p>
          )}
        </div>
      </div>

      {/* Webcam Feed */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Camera size={13} className={cameraActive ? 'text-teal-400' : 'text-zinc-600'} />
            <span className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">Webcam</span>
          </div>
          {cameraActive && (
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-semibold tracking-wide">LIVE</span>
            </div>
          )}
        </div>

        <div className="relative aspect-video bg-zinc-950">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1]"
              aria-label="Live webcam feed showing candidate during interview"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
              <CameraOff size={22} className="text-zinc-700" />
              <p className="text-zinc-600 text-xs">Camera unavailable</p>
            </div>
          )}

          {/* OCR status overlay */}
          {cameraActive && (
            <div className="absolute bottom-0 left-0 right-0 px-2 pb-2">
              <div
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-mono transition-all duration-300 ${
                  lastOcrResult === 'scanning' ?'bg-teal-500/20 text-teal-300 border border-teal-500/20'
                    : lastOcrResult === 'flagged' ?'bg-red-500/25 text-red-300 border border-red-500/25' :'bg-black/70 text-zinc-500'
                }`}
              >
                <Eye size={9} />
                {lastOcrResult === 'scanning' ?'OCR SCANNING…'
                  : lastOcrResult === 'flagged' ?'⚠ OCR: TEXT DETECTED'
                  : `OCR SCAN IN ${ocrScanCountdown}s`}
              </div>
            </div>
          )}

          {/* Name overlay */}
          {cameraActive && (
            <div className="absolute top-2 left-2 bg-black/70 rounded-md px-2 py-1">
              <span className="text-zinc-300 text-xs font-medium truncate max-w-[120px] block">
                {candidateName}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Guard Status */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <h4 className="text-zinc-500 text-xs font-semibold uppercase tracking-widest mb-3">
          Active Guards
        </h4>
        <div className="space-y-1">
          {[
            { id: 'guard-tab', icon: Monitor, label: 'Tab Monitor', active: true },
            { id: 'guard-ocr', icon: Eye, label: 'OCR Scanner', active: cameraActive },
            { id: 'guard-clip', icon: Clipboard, label: 'Clipboard Guard', active: true },
            { id: 'guard-key', icon: Keyboard, label: 'Keyboard Guard', active: true },
          ].map((guard) => (
            <div
              key={guard.id}
              className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-zinc-800/40 transition-colors duration-100"
            >
              <div className="flex items-center gap-2.5">
                <guard.icon size={12} className={guard.active ? 'text-zinc-400' : 'text-zinc-700'} />
                <span className={`text-xs font-medium ${guard.active ? 'text-zinc-300' : 'text-zinc-600'}`}>
                  {guard.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    guard.active ? 'bg-teal-400 animate-pulse' : 'bg-zinc-700'
                  }`}
                />
                <span className={`text-xs ${guard.active ? 'text-teal-400' : 'text-zinc-600'}`}>
                  {guard.active ? 'Active' : 'Off'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Violation Log */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h4 className="text-zinc-500 text-xs font-semibold uppercase tracking-widest">
            Violation Log
          </h4>
          {violations.length > 0 && (
            <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 rounded-md px-2 py-0.5 font-semibold tabular-nums">
              {violations.length}
            </span>
          )}
        </div>

        {violations.length === 0 ? (
          <div className="flex flex-col items-center py-6 gap-2.5 px-4">
            <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
              <CheckCircle2 size={15} className="text-teal-400" />
            </div>
            <p className="text-zinc-500 text-xs text-center">No violations recorded</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {violations.map((v, idx) => {
              const IconComponent = VIOLATION_TYPE_ICONS[v.type];
              return (
                <div key={v.id} className="px-4 py-3 flex items-start gap-3">
                  <div className="w-5 h-5 rounded bg-red-500/10 border border-red-500/15 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-red-400 font-mono text-xs font-bold">{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <div className="flex items-center gap-1.5">
                        <IconComponent size={10} className="text-red-400 shrink-0" />
                        <span className="text-red-300 text-xs font-semibold">
                          {VIOLATION_TYPE_LABELS[v.type]}
                        </span>
                      </div>
                      <span className="text-zinc-600 font-mono text-xs tabular-nums shrink-0">
                        {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-zinc-500 text-xs leading-relaxed">{v.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}