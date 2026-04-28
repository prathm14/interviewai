'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Camera,
  CameraOff,
  Eye,
  Clipboard,
  Keyboard,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const PROCTORING_RULES = [
  {
    id: 'rule-ocr',
    icon: Eye,
    title: 'Camera OCR Scan',
    description:
      'Your webcam feed is scanned every 15 seconds for visible notes or cheat sheets using OCR.',
    severity: 'violation',
  },
  {
    id: 'rule-tab',
    icon: AlertCircle,
    title: 'Tab / Window Switch',
    description:
      'Switching to another browser tab or application window is detected and logged immediately.',
    severity: 'violation',
  },
  {
    id: 'rule-clipboard',
    icon: Clipboard,
    title: 'Clipboard Guard',
    description:
      'Pasting text longer than 200 characters is flagged as a potential copied answer.',
    severity: 'violation',
  },
  {
    id: 'rule-keyboard',
    icon: Keyboard,
    title: 'Keyboard Guard',
    description:
      'PrintScreen and other suspicious keyboard shortcuts are blocked and logged.',
    severity: 'violation',
  },
];

export default function ProctoringDisclosure() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraStatus, setCameraStatus] = useState<
    'idle' | 'requesting' | 'granted' | 'denied'
  >('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);

  const requestCamera = useCallback(async () => {
    setCameraStatus('requesting');
    try {
      const mediaStream = await navigator.mediaDevices?.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      setStream(mediaStream);
      setCameraStatus('granted');
      if (videoRef?.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch {
      setCameraStatus('denied');
    }
  }, []);

  useEffect(() => {
    if (cameraStatus === 'granted' && videoRef?.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [cameraStatus, stream]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream?.getTracks()?.forEach((track) => track?.stop());
      }
    };
  }, [stream]);

  return (
    <div className="space-y-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      {/* Camera Preview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Camera size={16} className="text-teal-400" />
            <h3 className="text-white font-semibold text-sm">
              Camera Verification
            </h3>
          </div>
          {cameraStatus === 'granted' && (
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              <span className="text-teal-400 text-xs font-medium">Live</span>
            </div>
          )}
        </div>

        {/* Video preview area */}
        <div className="relative w-full aspect-video bg-zinc-800 rounded-lg overflow-hidden border border-zinc-700 mb-4">
          {cameraStatus === 'granted' ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1]"
              aria-label="Live webcam preview showing candidate face"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              {cameraStatus === 'denied' ? (
                <>
                  <CameraOff size={32} className="text-red-400" />
                  <div className="text-center px-4">
                    <p className="text-red-400 text-sm font-medium">
                      Camera Access Denied
                    </p>
                    <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
                      Allow camera access in your browser settings, then refresh
                      the page.
                    </p>
                  </div>
                </>
              ) : cameraStatus === 'requesting' ? (
                <>
                  <RefreshCw size={28} className="text-teal-400 animate-spin" />
                  <p className="text-zinc-400 text-sm">
                    Requesting camera access…
                  </p>
                </>
              ) : (
                <>
                  <Camera size={32} className="text-zinc-600" />
                  <div className="text-center px-4">
                    <p className="text-zinc-400 text-sm font-medium">
                      Camera not yet enabled
                    </p>
                    <p className="text-zinc-600 text-xs mt-1">
                      Click below to grant access
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* OCR overlay indicator */}
          {cameraStatus === 'granted' && (
            <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded px-2 py-1">
              <Eye size={10} className="text-teal-400" />
              <span className="text-teal-400 text-xs font-mono">OCR READY</span>
            </div>
          )}
        </div>

        {/* Camera action */}
        {cameraStatus !== 'granted' && (
          <button
            type="button"
            onClick={requestCamera}
            disabled={cameraStatus === 'requesting'}
            className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 border border-zinc-700 hover:border-teal-500/40 text-zinc-300 hover:text-white text-sm font-medium py-2.5 rounded-lg transition-all duration-150 active:scale-[0.98]"
          >
            {cameraStatus === 'requesting' ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Requesting…
              </>
            ) : cameraStatus === 'denied' ? (
              <>
                <RefreshCw size={14} />
                Retry Camera Access
              </>
            ) : (
              <>
                <Camera size={14} />
                Enable Camera
              </>
            )}
          </button>
        )}

        {cameraStatus === 'granted' && (
          <div className="flex items-center gap-2 bg-teal-500/5 border border-teal-500/20 rounded-lg px-3 py-2">
            <CheckCircle2 size={14} className="text-teal-400 shrink-0" />
            <p className="text-teal-400 text-xs">
              Camera active — OCR proctoring is ready
            </p>
          </div>
        )}
      </div>
      {/* Proctoring Rules */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert size={16} className="text-amber-400" />
          <h3 className="text-white font-semibold text-sm">
            Proctoring Rules
          </h3>
          <span className="ml-auto text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded font-medium">
            3 violations = terminated
          </span>
        </div>

        <div className="space-y-3">
          {PROCTORING_RULES?.map((rule) => (
            <div
              key={rule?.id}
              className="flex items-start gap-3 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700/50"
            >
              <div className="w-7 h-7 rounded-md bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <rule.icon size={13} className="text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-zinc-200 text-xs font-semibold mb-0.5">
                  {rule?.title}
                </p>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  {rule?.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2 bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-3">
          <ShieldCheck size={14} className="text-teal-400 shrink-0 mt-0.5" />
          <p className="text-zinc-400 text-xs leading-relaxed">
            All proctoring data is stored securely and reviewed only in case of
            suspected academic dishonesty.
          </p>
        </div>
      </div>
    </div>
  );
}