import React from 'react';
import AppLogo from '@/components/ui/AppLogo';
import { Shield, Wifi, WifiOff } from 'lucide-react';

interface TopbarProps {
  isOnline?: boolean;
  sessionId?: string;
  candidateName?: string;
}

export default function Topbar({
  isOnline = true,
  sessionId,
  candidateName,
}: TopbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-zinc-950/98 backdrop-blur-md border-b border-zinc-800/80 flex items-center px-5 sm:px-6">
      {/* Brand */}
      <div className="flex items-center gap-2.5 min-w-0">
        <AppLogo size={26} />
        <span className="font-semibold text-[15px] tracking-tight text-white hidden sm:block">
          InterviewAI
        </span>
      </div>

      {/* Proctoring badge */}
      <div className="flex items-center gap-2 ml-4">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-500/8 border border-teal-500/20">
          <Shield size={10} className="text-teal-400" />
          <span className="text-teal-400 text-xs font-semibold tracking-widest">
            PROCTORED
          </span>
        </div>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-3 sm:gap-4">
        {sessionId && (
          <div className="hidden md:flex items-center gap-1.5">
            <span className="text-zinc-600 text-xs">Session</span>
            <span className="font-mono text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">
              {sessionId}
            </span>
          </div>
        )}

        {candidateName && (
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-teal-500/15 border border-teal-500/25 flex items-center justify-center">
              <span className="text-teal-400 text-xs font-bold">
                {candidateName.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-zinc-300 text-sm font-medium truncate max-w-[120px]">
              {candidateName}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5 pl-3 sm:pl-4 border-l border-zinc-800">
          {isOnline ? (
            <>
              <Wifi size={13} className="text-teal-400" />
              <span className="text-teal-400 text-xs font-medium hidden sm:block">
                Online
              </span>
            </>
          ) : (
            <>
              <WifiOff size={13} className="text-amber-400" />
              <span className="text-amber-400 text-xs font-medium hidden sm:block">
                Offline
              </span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}