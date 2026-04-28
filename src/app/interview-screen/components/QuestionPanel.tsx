'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2, Send, Save, ChevronDown, ChevronUp, CheckCircle2, Clock } from 'lucide-react';
import type { Answer } from './InterviewScreenClient';

interface QuestionPanelProps {
  questionIndex: number;
  totalQuestions: number;
  questionText: string;
  isEvaluating: boolean;
  onSubmitAnswer: (answer: string) => void;
  onClipboardPaste: (text: string) => void;
  previousAnswers: Answer[];
}

const MIN_WORDS = 20;

export default function QuestionPanel({
  questionIndex,
  totalQuestions,
  questionText,
  isEvaluating,
  onSubmitAnswer,
  onClipboardPaste,
  previousAnswers,
}: QuestionPanelProps) {
  const [answerText, setAnswerText] = useState('');
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showPrevious, setShowPrevious] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset answer when question changes
  useEffect(() => {
    setAnswerText('');
    setAutoSaveStatus('idle');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [questionIndex]);

  // Auto-save logic
  useEffect(() => {
    if (answerText.trim().length === 0) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    setAutoSaveStatus('saving');
    autoSaveTimer.current = setTimeout(() => {
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus('idle'), 2500);
    }, 1500);
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, [answerText, questionIndex]);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const pastedText = e.clipboardData.getData('text');
      onClipboardPaste(pastedText);
    },
    [onClipboardPaste]
  );

  const wordCount = answerText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = answerText.length;
  const isAnswerSufficient = wordCount >= MIN_WORDS;
  const canSubmit = isAnswerSufficient && !isEvaluating;
  const progressPercent = Math.min(100, Math.round((wordCount / MIN_WORDS) * 100));

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmitAnswer(answerText);
  };

  return (
    <div className="space-y-4">
      {/* Question Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        {/* Question header bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/80">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center shrink-0">
              <span className="text-teal-400 font-mono text-xs font-bold tabular-nums">
                {questionIndex + 1}
              </span>
            </div>
            <div>
              <span className="text-white text-sm font-semibold">Question {questionIndex + 1}</span>
              <span className="text-zinc-600 text-sm"> of {totalQuestions}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-teal-400 text-xs font-semibold tracking-wide">IN PROGRESS</span>
          </div>
        </div>

        {/* Question text */}
        <div className="p-5">
          <p className="text-white text-[15px] leading-[1.75] font-medium">
            {questionText}
          </p>
          <div className="flex items-center gap-1.5 mt-4">
            <Clock size={11} className="text-zinc-600" />
            <p className="text-zinc-600 text-xs">
              Take your time. Minimum {MIN_WORDS} words required for submission.
            </p>
          </div>
        </div>
      </div>

      {/* Answer Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
          <label
            htmlFor="answerTextarea"
            className="text-zinc-300 text-xs font-semibold uppercase tracking-wider"
          >
            Your Answer
          </label>
          <div className="flex items-center gap-3">
            {autoSaveStatus === 'saving' && (
              <span className="text-zinc-500 text-xs flex items-center gap-1.5">
                <Save size={11} className="animate-pulse" />
                Saving…
              </span>
            )}
            {autoSaveStatus === 'saved' && (
              <span className="text-teal-400 text-xs flex items-center gap-1.5">
                <Save size={11} />
                Saved
              </span>
            )}
            <span
              className={`text-xs tabular-nums font-mono font-medium ${
                wordCount === 0
                  ? 'text-zinc-600'
                  : wordCount < MIN_WORDS
                  ? 'text-amber-500'
                  : wordCount >= 150
                  ? 'text-teal-400' :'text-zinc-400'
              }`}
            >
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span className="text-zinc-700 text-xs tabular-nums font-mono">
              {charCount} chars
            </span>
          </div>
        </div>

        <div className="p-5">
          <textarea
            id="answerTextarea"
            ref={textareaRef}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            onPaste={handlePaste}
            disabled={isEvaluating}
            placeholder="Type your answer here. Be specific, use examples from your experience, and explain your reasoning clearly…"
            className="w-full bg-zinc-800/60 border border-zinc-700/80 focus:border-teal-500/60 focus:bg-zinc-800 rounded-lg p-4 text-white text-sm leading-relaxed placeholder-zinc-600 outline-none resize-none transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed scrollbar-thin"
            rows={12}
            aria-label="Your answer to the interview question"
            aria-required="true"
          />

          {/* Word count progress */}
          <div className="mt-3 mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-zinc-600 text-xs">
                {wordCount < MIN_WORDS
                  ? `${MIN_WORDS - wordCount} more word${MIN_WORDS - wordCount !== 1 ? 's' : ''} needed to submit`
                  : 'Minimum length reached — ready to submit'}
              </span>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  isAnswerSufficient ? 'text-teal-400' : 'text-zinc-600'
                }`}
              >
                {progressPercent}%
              </span>
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isAnswerSufficient ? 'bg-teal-500' : 'bg-zinc-600'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full flex items-center justify-center gap-2.5 bg-teal-600 hover:bg-teal-500 active:bg-teal-700 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-lg transition-all duration-150 active:scale-[0.99]"
            style={{ minHeight: '46px' }}
          >
            {isEvaluating ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>AI is evaluating your answer…</span>
              </>
            ) : (
              <>
                <span>
                  {questionIndex + 1 === totalQuestions
                    ? 'Submit Final Answer' :'Submit & Next Question'}
                </span>
                <Send size={14} />
              </>
            )}
          </button>

          {!isAnswerSufficient && !isEvaluating && (
            <p className="text-center text-zinc-600 text-xs mt-2.5">
              Write at least {MIN_WORDS} words to enable submission
            </p>
          )}
        </div>
      </div>

      {/* Previous answers accordion */}
      {previousAnswers.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPrevious(!showPrevious)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-zinc-800/40 transition-colors duration-150"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={14} className="text-teal-400" />
              <span className="text-zinc-300 text-sm font-medium">
                Previous Answers
              </span>
              <span className="text-xs bg-zinc-800 border border-zinc-700 text-zinc-400 rounded-md px-2 py-0.5 font-mono tabular-nums">
                {previousAnswers.length}
              </span>
            </div>
            {showPrevious ? (
              <ChevronUp size={14} className="text-zinc-500" />
            ) : (
              <ChevronDown size={14} className="text-zinc-500" />
            )}
          </button>

          {showPrevious && (
            <div className="border-t border-zinc-800 divide-y divide-zinc-800/60">
              {previousAnswers.map((ans) => (
                <div
                  key={`prev-answer-q${ans.questionIndex}`}
                  className="px-5 py-4 animate-fade-in"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wide">
                      Q{ans.questionIndex + 1}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-bold tabular-nums font-mono ${
                          ans.score >= 8
                            ? 'text-teal-400'
                            : ans.score >= 6
                            ? 'text-amber-400' :'text-red-400'
                        }`}
                      >
                        {ans.score}/10
                      </span>
                    </div>
                  </div>
                  <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2 mb-1.5">
                    {ans.questionText}
                  </p>
                  <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3">
                    {ans.answerText}
                  </p>
                  {ans.feedback && (
                    <p className="text-zinc-600 text-xs mt-2 italic leading-relaxed">
                      {ans.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}