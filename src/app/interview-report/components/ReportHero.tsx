'use client';

import React from 'react';
import ScoreRadialChart from './ScoreRadialChart';
import type { ReportData } from './ReportClient';
import { CheckCircle2, XCircle, Clock, MessageSquare, AlertTriangle, User, Briefcase } from 'lucide-react';

interface ReportHeroProps {
  report: ReportData;
}

function getGradeColor(grade: string): string {
  if (grade.startsWith('A')) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (grade.startsWith('B')) return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
  if (grade.startsWith('C')) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  if (grade.startsWith('D')) return 'text-orange-400 border-orange-500/30 bg-orange-500/10';
  return 'text-red-400 border-red-500/30 bg-red-500/10';
}

function getScoreLabel(score: number): string {
  if (score >= 9) return 'Outstanding';
  if (score >= 8) return 'Excellent';
  if (score >= 7) return 'Strong';
  if (score >= 6) return 'Good';
  if (score >= 5) return 'Average';
  if (score >= 4) return 'Below Average';
  return 'Needs Improvement';
}

export default function ReportHero({ report }: ReportHeroProps) {
  const gradeColorClass = getGradeColor(report.grade);
  const avgScore = report.overallScore;
  const highestScore = report.answers.length > 0
    ? Math.max(...report.answers.map((a) => a.score))
    : 0;
  const lowestScore = report.answers.length > 0
    ? Math.min(...report.answers.map((a) => a.score))
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-slide-up">
      {/* Score + Radial Chart — Hero card spans 2 cols */}
      <div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="shrink-0">
          <ScoreRadialChart score={report.overallScore} maxScore={10} />
        </div>
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
            <span
              className={`text-3xl font-bold border rounded-xl px-4 py-2 font-mono tabular-nums ${gradeColorClass}`}
            >
              {report.grade}
            </span>
            <div>
              <p className="text-white font-semibold text-lg leading-tight">
                {getScoreLabel(avgScore)}
              </p>
              <p className="text-zinc-500 text-sm">
                {report.overallScore.toFixed(1)} / 10 overall
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
            {report.status === 'completed' ? (
              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded px-2.5 py-1">
                <CheckCircle2 size={12} className="text-emerald-400" />
                <span className="text-emerald-400 text-xs font-medium">Completed</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 rounded px-2.5 py-1">
                <XCircle size={12} className="text-red-400" />
                <span className="text-red-400 text-xs font-medium">Terminated</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1">
              <MessageSquare size={12} className="text-zinc-400" />
              <span className="text-zinc-400 text-xs">
                {report.answers.length} questions answered
              </span>
            </div>
            {report.violations.length > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded px-2.5 py-1">
                <AlertTriangle size={12} className="text-amber-400" />
                <span className="text-amber-400 text-xs">
                  {report.violations.length} violation{report.violations.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Candidate Info */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <User size={14} className="text-zinc-500" />
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            Candidate
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Full Name</p>
            <p className="text-white text-sm font-medium">{report.candidateName}</p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Email</p>
            <p className="text-zinc-300 text-sm truncate">{report.candidateEmail}</p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Session ID</p>
            <p className="text-zinc-400 text-xs font-mono bg-zinc-800 rounded px-2 py-1 inline-block">
              {report.sessionId}
            </p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Date</p>
            <p className="text-zinc-300 text-sm">
              {new Date(report.startedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Role + Score Range */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase size={14} className="text-zinc-500" />
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            Interview Details
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Role</p>
            <p className="text-white text-sm font-medium">{report.jobRoleLabel}</p>
          </div>
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Experience</p>
            <p className="text-zinc-300 text-sm">{report.experienceLevelLabel}</p>
          </div>
          <div className="pt-2 border-t border-zinc-800 grid grid-cols-2 gap-3">
            <div>
              <p className="text-zinc-500 text-xs mb-0.5">Highest</p>
              <p className="text-emerald-400 text-sm font-semibold font-mono tabular-nums">
                {highestScore}/10
              </p>
            </div>
            <div>
              <p className="text-zinc-500 text-xs mb-0.5">Lowest</p>
              <p className="text-amber-400 text-sm font-semibold font-mono tabular-nums">
                {lowestScore}/10
              </p>
            </div>
          </div>
          <div>
            <p className="text-zinc-500 text-xs mb-0.5">Time</p>
            <div className="flex items-center gap-1.5">
              <Clock size={11} className="text-zinc-500" />
              <p className="text-zinc-300 text-sm">
                {new Date(report.startedAt).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {' → '}
                {new Date(report.completedAt).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}