'use client';

import React, { useState } from 'react';
import PerQuestionBarChart from './PerQuestionBarChart';
import { ChevronDown, ChevronUp, MessageSquare, Star } from 'lucide-react';

interface Answer {
  questionIndex: number;
  questionText: string;
  answerText: string;
  score: number;
  feedback: string;
  evaluatedAt: string;
}

interface QuestionBreakdownProps {
  answers: Answer[];
}

function getScoreBadgeClass(score: number): string {
  if (score >= 8) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (score >= 6) return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
  if (score >= 4) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  return 'text-red-400 border-red-500/30 bg-red-500/10';
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 8
      ? 'bg-emerald-500'
      : score >= 6
      ? 'bg-teal-500'
      : score >= 4
      ? 'bg-amber-500' :'bg-red-500';

  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${(score / 10) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function QuestionBreakdown({ answers }: QuestionBreakdownProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  if (answers.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
        <MessageSquare size={32} className="text-zinc-700 mx-auto mb-3" />
        <p className="text-zinc-400 font-medium text-sm">No answers recorded</p>
        <p className="text-zinc-600 text-xs mt-1">
          The interview was terminated before any questions were answered.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Bar chart overview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Star size={14} className="text-teal-400" />
          <h3 className="text-white font-semibold text-sm">Score Overview</h3>
          <span className="ml-auto text-zinc-500 text-xs">
            per question (0–10)
          </span>
        </div>
        <PerQuestionBarChart answers={answers} />
      </div>

      {/* Per-question accordion */}
      <div className="space-y-3">
        {answers.map((answer) => {
          const isExpanded = expandedIdx === answer.questionIndex;
          const badgeClass = getScoreBadgeClass(answer.score);

          return (
            <div
              key={`answer-card-q${answer.questionIndex}`}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden transition-all duration-200"
            >
              {/* Header row */}
              <button
                type="button"
                onClick={() =>
                  setExpandedIdx(isExpanded ? null : answer.questionIndex)
                }
                className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-zinc-800/40 transition-colors duration-150"
              >
                {/* Question number */}
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                  <span className="text-zinc-400 font-mono text-xs font-semibold">
                    Q{answer.questionIndex + 1}
                  </span>
                </div>

                {/* Question text */}
                <div className="flex-1 min-w-0">
                  <p className="text-zinc-200 text-sm font-medium leading-snug line-clamp-2">
                    {answer.questionText}
                  </p>
                  <ScoreBar score={answer.score} />
                </div>

                {/* Score badge */}
                <div className="shrink-0 flex items-center gap-3">
                  <span
                    className={`font-mono text-sm font-bold border rounded-lg px-2.5 py-1 tabular-nums ${badgeClass}`}
                  >
                    {answer.score}/10
                  </span>
                  {isExpanded ? (
                    <ChevronUp size={15} className="text-zinc-500" />
                  ) : (
                    <ChevronDown size={15} className="text-zinc-500" />
                  )}
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="border-t border-zinc-800 px-5 py-5 space-y-4 animate-fade-in">
                  {/* Answer */}
                  <div>
                    <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-2">
                      Candidate Answer
                    </p>
                    <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-4">
                      <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                        {answer.answerText}
                      </p>
                    </div>
                    <p className="text-zinc-600 text-xs mt-1.5 text-right">
                      {answer.answerText.trim().split(/\s+/).filter(Boolean).length} words ·{' '}
                      {answer.answerText.length} characters
                    </p>
                  </div>

                  {/* AI Feedback */}
                  <div>
                    <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-2">
                      AI Feedback
                    </p>
                    <div
                      className={`border rounded-lg p-4 ${
                        answer.score >= 8
                          ? 'bg-emerald-500/5 border-emerald-500/20'
                          : answer.score >= 6
                          ? 'bg-teal-500/5 border-teal-500/20'
                          : answer.score >= 4
                          ? 'bg-amber-500/5 border-amber-500/20' :'bg-red-500/5 border-red-500/20'
                      }`}
                    >
                      <p className="text-zinc-300 text-sm leading-relaxed">
                        {answer.feedback}
                      </p>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-xs text-zinc-600">
                    <span>
                      Evaluated at{' '}
                      {new Date(answer.evaluatedAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                    <span className="font-mono tabular-nums">
                      Score: {answer.score}/10 (
                      {Math.round((answer.score / 10) * 100)}%)
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}