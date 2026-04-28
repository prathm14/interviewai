'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import Topbar from '@/components/Topbar';
import QuestionPanel from './QuestionPanel';
import ProctoringPanel from './ProctoringPanel';
import ViolationWarningOverlay from './ViolationWarningOverlay';
import InterviewProgressBar from './InterviewProgressBar';
import TerminationScreen from './TerminationScreen';

export interface Violation {
  id: string;
  type: 'tab_switch' | 'ocr_detected' | 'clipboard_abuse' | 'keyboard_guard';
  timestamp: string;
  description: string;
  screenshot?: string;
}

export interface Answer {
  questionIndex: number;
  questionText: string;
  answerText: string;
  score: number;
  feedback: string;
  evaluatedAt: string;
}

export interface SessionState {
  sessionId: string;
  candidateName: string;
  candidateEmail: string;
  jobRole: string;
  jobRoleLabel: string;
  experienceLevel: string;
  experienceLevelLabel: string;
  status: 'pending' | 'in_progress' | 'completed' | 'terminated';
  startedAt: string;
}

const TOTAL_QUESTIONS = 5;
const MAX_VIOLATIONS = 3;

// Mock questions per role — Backend integration point: replace with POST /api/interviews/:id/generate-question
const ROLE_QUESTIONS: Record<string, string[]> = {
  'frontend-engineer': [
    "Explain the difference between `useEffect` and `useLayoutEffect` in React. When would you choose one over the other, and what are the performance implications?",
    "Describe how the browser's critical rendering path works. What techniques would you apply to optimize Time to First Contentful Paint (FCP) on a page with heavy assets?",
    "You're building a design system from scratch for a large engineering organization. Walk me through your component API design decisions, token strategy, and how you'd handle theming.",
    "Explain JavaScript's event loop, microtask queue, and macrotask queue. How does this affect async/await behavior compared to Promise chaining?",
    "A React application is re-rendering too frequently and causing frame drops. Walk me through your debugging process and the optimization strategies you'd apply.",
  ],
  'backend-engineer': [
    "Describe the tradeoffs between SQL and NoSQL databases. Given a high-write, low-read social media feed system, which would you choose and why?",
    "How would you design a rate-limiting system for a public API that serves 10 million requests per day? Discuss algorithms, storage, and edge cases.",
    "Explain the CAP theorem and how it applies to distributed systems design decisions you've made in production.",
    "Walk me through how you'd implement a distributed job queue with exactly-once delivery guarantees. What failure modes would you design for?",
    "A microservice is experiencing intermittent latency spikes under load. Describe your systematic debugging process from metrics to root cause.",
  ],
  'fullstack-engineer': [
    "You need to build a real-time collaborative document editor. Walk through the full architecture — frontend state management, backend synchronization, and conflict resolution.",
    "Explain the tradeoffs between server-side rendering, static site generation, and client-side rendering. How do you decide which to use for different parts of an application?",
    "Describe how you'd implement authentication and authorization in a full-stack application with multiple user roles and fine-grained permissions.",
    "A user reports that a form submission occasionally loses data. Walk me through how you'd debug this across the frontend, network layer, and backend.",
    "How would you design and implement a multi-tenant SaaS application ensuring strict data isolation between tenants?",
  ],
  'data-scientist': [
    "Explain the bias-variance tradeoff. How do you diagnose which problem you're facing, and what techniques address each?",
    "Walk me through how you'd build a churn prediction model from scratch — data collection, feature engineering, model selection, and deployment.",
    "How do you handle class imbalance in a classification problem? Discuss at least three techniques and when each is appropriate.",
    "Explain how gradient boosting works at an intuitive level. How does it differ from bagging methods like Random Forest?",
    "A model performs well in offline evaluation but degrades in production. What are the most likely causes and how would you address them?",
  ],
  'product-manager': [
    "Walk me through how you prioritize features when you have competing demands from sales, engineering, and customer success.",
    "Describe a time you had to kill a feature or project you championed. What was the decision process and how did you communicate it?",
    "How do you define success metrics for a new feature before it ships? Give a concrete example with a specific product.",
    "Explain how you'd structure a discovery process to validate whether a problem is worth solving before committing engineering resources.",
    "A key metric drops 15% week-over-week. Walk me through your investigation process from alert to root cause to response.",
  ],
  default: [
    "Tell me about a technically challenging project you led. What made it difficult and how did you navigate the obstacles?",
    "Describe your approach to code review. What do you look for, and how do you handle disagreement with reviewers?",
    "How do you stay current with rapidly changing technology in your field? Give a recent example of something you learned and applied.",
    "Walk me through how you've handled a production incident. What was your process from detection to resolution to post-mortem?",
    "Describe a situation where you had to influence a technical decision without direct authority. How did you approach it?",
  ],
};

function getQuestionsForRole(role: string): string[] {
  return ROLE_QUESTIONS[role] || ROLE_QUESTIONS.default;
}

// Mock AI evaluation — Backend integration point: replace with POST /api/interviews/:id/evaluate-answer
async function evaluateAnswer(
  question: string,
  answer: string,
  role: string,
  level: string
): Promise<{ score: number; feedback: string }> {
  await new Promise((res) => setTimeout(res, 1800 + Math.random() * 800));

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  let score = 5;

  if (wordCount < 20) score = 2;
  else if (wordCount < 50) score = 4;
  else if (wordCount < 100) score = 6;
  else if (wordCount < 200) score = 7;
  else score = 8;

  const feedbackPool = [
    "Good foundational understanding demonstrated. Consider adding concrete examples from production experience to strengthen your answer.",
    "Strong technical depth shown. The explanation was clear and well-structured. Adding edge case handling would make this answer excellent.",
    "The answer addresses the core concept but lacks specificity. Try quantifying impact or referencing specific tools and trade-offs.",
    "Excellent response — you covered the technical mechanics, business context, and trade-offs clearly. This demonstrates senior-level thinking.",
    "The answer shows awareness of the topic but stays surface-level. Deeper exploration of the underlying mechanisms would improve the score.",
    "Very strong answer with good structure. You correctly identified the key considerations and presented a systematic approach.",
  ];

  const feedback = feedbackPool[Math.floor(wordCount % feedbackPool.length)];

  return { score: Math.min(10, Math.max(0, score)), feedback };
}

export default function InterviewScreenClient() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [latestViolation, setLatestViolation] = useState<Violation | null>(null);
  const [isTerminated, setIsTerminated] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [ocrScanCountdown, setOcrScanCountdown] = useState(15);
  const [lastOcrResult, setLastOcrResult] = useState<'clear' | 'flagged' | 'scanning'>('clear');

  // Use refs to avoid stale closures in event listeners
  const isTerminatedRef = useRef(false);
  const isCompletedRef = useRef(false);
  const violationsRef = useRef<Violation[]>([]);
  const answersRef = useRef<Answer[]>([]);

  // Keep refs in sync with state
  useEffect(() => { isTerminatedRef.current = isTerminated; }, [isTerminated]);
  useEffect(() => { isCompletedRef.current = isCompleted; }, [isCompleted]);
  useEffect(() => { violationsRef.current = violations; }, [violations]);
  useEffect(() => { answersRef.current = answers; }, [answers]);

  // Load session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('interviewSession');
    if (!stored) {
      router.push('/interview-setup');
      return;
    }
    const parsed: SessionState = JSON.parse(stored);
    setSession(parsed);
    const qs = getQuestionsForRole(parsed.jobRole);
    setQuestions(qs);

    // Update session status
    const updated = { ...parsed, status: 'in_progress' as const };
    localStorage.setItem('interviewSession', JSON.stringify(updated));
  }, [router]);

  // OCR countdown simulation — scans every 15s, 20% chance of flagging
  useEffect(() => {
    const interval = setInterval(() => {
      setOcrScanCountdown((prev) => {
        if (prev <= 1) {
          if (isTerminatedRef.current || isCompletedRef.current) return 15;

          setLastOcrResult('scanning');
          setTimeout(() => {
            // 20% chance OCR detects suspicious content (simulates real OCR behavior)
            const flagged = Math.random() < 0.2;
            if (flagged) {
              setLastOcrResult('flagged');
              // Trigger violation via a custom event to avoid stale closure
              window.dispatchEvent(new CustomEvent('ocr-violation', {
                detail: { description: 'OCR scan detected text or notes visible on screen' }
              }));
              // Reset to clear after showing flagged state
              setTimeout(() => setLastOcrResult('clear'), 3000);
            } else {
              setLastOcrResult('clear');
            }
          }, 1200);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Tab visibility monitor — uses ref to avoid stale closure
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isTerminatedRef.current && !isCompletedRef.current) {
        window.dispatchEvent(new CustomEvent('proctoring-violation', {
          detail: { type: 'tab_switch', description: 'Tab or window switch detected via Visibility API' }
        }));
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Keyboard guard — uses ref to avoid stale closure
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTerminatedRef.current || isCompletedRef.current) return;
      const suspicious =
        e.key === 'PrintScreen' ||
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
        e.key === 'F12';
      if (suspicious) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('proctoring-violation', {
          detail: {
            type: 'keyboard_guard',
            description: `Suspicious keyboard shortcut detected: ${e.key}${e.ctrlKey ? ' (Ctrl)' : ''}${e.shiftKey ? ' (Shift)' : ''}`
          }
        }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Clipboard copy guard — detect when user copies text FROM the page
  useEffect(() => {
    const handleCopy = () => {
      if (isTerminatedRef.current || isCompletedRef.current) return;
      const selection = window.getSelection()?.toString() ?? '';
      if (selection.length > 30) {
        window.dispatchEvent(new CustomEvent('proctoring-violation', {
          detail: {
            type: 'clipboard_abuse',
            description: `Text copied from interview page: "${selection.substring(0, 60)}${selection.length > 60 ? '…' : ''}"`
          }
        }));
      }
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, []);

  const addViolation = useCallback(
    (type: Violation['type'], description: string) => {
      const newViolation: Violation = {
        id: `violation-${Date.now()}`,
        type,
        timestamp: new Date().toISOString(),
        description,
      };

      setViolations((prev) => {
        const updated = [...prev, newViolation];
        violationsRef.current = updated;
        setLatestViolation(newViolation);
        setShowViolationWarning(true);

        if (updated.length >= MAX_VIOLATIONS) {
          isTerminatedRef.current = true;
          setIsTerminated(true);
          toast.error('Interview terminated — 3 violations reached', { duration: 5000 });
          saveReport(updated, answersRef.current, 'terminated');
        } else {
          toast.warning(`Violation ${updated.length}/${MAX_VIOLATIONS} recorded`, {
            description: description,
            duration: 4000,
          });
        }
        return updated;
      });
    },
    []
  );

  // Central violation event listener — avoids stale closures in all guards
  useEffect(() => {
    const handleProctoringViolation = (e: Event) => {
      const { type, description } = (e as CustomEvent).detail;
      addViolation(type, description);
    };
    const handleOcrViolation = (e: Event) => {
      const { description } = (e as CustomEvent).detail;
      addViolation('ocr_detected', description);
    };
    window.addEventListener('proctoring-violation', handleProctoringViolation);
    window.addEventListener('ocr-violation', handleOcrViolation);
    return () => {
      window.removeEventListener('proctoring-violation', handleProctoringViolation);
      window.removeEventListener('ocr-violation', handleOcrViolation);
    };
  }, [addViolation]);

  const handleClipboardPaste = useCallback(
    (text: string) => {
      if (text.length > 200 && !isTerminatedRef.current && !isCompletedRef.current) {
        addViolation(
          'clipboard_abuse',
          `Large clipboard paste detected: ${text.length} characters pasted into answer field`
        );
      }
    },
    [addViolation]
  );

  const saveReport = (
    violationList: Violation[],
    answerList: Answer[],
    status: 'completed' | 'terminated'
  ) => {
    const stored = localStorage.getItem('interviewSession');
    if (!stored) return;
    const sess: SessionState = JSON.parse(stored);
    const totalScore =
      answerList.length > 0
        ? answerList.reduce((sum, a) => sum + a.score, 0) / answerList.length
        : 0;

    const report = {
      ...sess,
      status,
      completedAt: new Date().toISOString(),
      answers: answerList,
      violations: violationList,
      overallScore: Math.round(totalScore * 10) / 10,
      grade: getGrade(totalScore),
    };
    localStorage.setItem('interviewReport', JSON.stringify(report));
    localStorage.setItem('interviewSession', JSON.stringify({ ...sess, status }));
  };

  const getGrade = (score: number): string => {
    if (score >= 9) return 'A+';
    if (score >= 8) return 'A';
    if (score >= 7) return 'B+';
    if (score >= 6) return 'B';
    if (score >= 5) return 'C';
    if (score >= 4) return 'D';
    return 'F';
  };

  const handleSubmitAnswer = async (answerText: string) => {
    if (!session || questions.length === 0) return;
    setIsEvaluating(true);

    try {
      const { score, feedback } = await evaluateAnswer(
        questions[currentQuestionIndex],
        answerText,
        session.jobRole,
        session.experienceLevel
      );

      const newAnswer: Answer = {
        questionIndex: currentQuestionIndex,
        questionText: questions[currentQuestionIndex],
        answerText,
        score,
        feedback,
        evaluatedAt: new Date().toISOString(),
      };

      const updatedAnswers = [...answersRef.current, newAnswer];
      setAnswers(updatedAnswers);
      answersRef.current = updatedAnswers;

      toast.success(`Answer scored: ${score}/10`, {
        description: feedback.substring(0, 80) + '…',
        duration: 4000,
      });

      if (currentQuestionIndex + 1 >= TOTAL_QUESTIONS) {
        isCompletedRef.current = true;
        setIsCompleted(true);
        saveReport(violationsRef.current, updatedAnswers, 'completed');
        setTimeout(() => {
          router.push('/interview-report');
        }, 2000);
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch {
      toast.error('Failed to evaluate answer', {
        description: 'Your answer was saved. Proceeding to next question.',
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-zinc-800 border-t-teal-500 rounded-full animate-spin" />
          <span className="text-zinc-500 text-sm">Loading session…</span>
        </div>
      </div>
    );
  }

  if (isTerminated) {
    return (
      <TerminationScreen
        sessionId={session.sessionId}
        violations={violations}
        answers={answers}
        onViewReport={() => router.push('/interview-report')}
      />
    );
  }

  if (isCompleted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12L10 17L19 7"
                stroke="#14b8a6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="text-white font-semibold text-xl mb-2">
            Interview Complete
          </h2>
          <p className="text-zinc-400 text-sm mb-4">
            Generating your performance report…
          </p>
          <div className="flex items-center justify-center gap-2 text-zinc-600 text-xs">
            <div className="w-4 h-4 border-2 border-zinc-800 border-t-teal-500 rounded-full animate-spin" />
            Redirecting to report
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Topbar
        sessionId={session.sessionId}
        candidateName={session.candidateName}
      />

      <InterviewProgressBar
        current={currentQuestionIndex}
        total={TOTAL_QUESTIONS}
        violations={violations.length}
        maxViolations={MAX_VIOLATIONS}
      />

      <main className="pt-28 pb-10 px-4 sm:px-6 lg:px-8 xl:px-10 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-3 gap-6">
          {/* Main: Question + Answer */}
          <div className="lg:col-span-3 xl:col-span-2">
            <QuestionPanel
              questionIndex={currentQuestionIndex}
              totalQuestions={TOTAL_QUESTIONS}
              questionText={questions[currentQuestionIndex] || ''}
              isEvaluating={isEvaluating}
              onSubmitAnswer={handleSubmitAnswer}
              onClipboardPaste={handleClipboardPaste}
              previousAnswers={answers}
            />
          </div>

          {/* Right: Proctoring panel */}
          <div className="lg:col-span-2 xl:col-span-1">
            <ProctoringPanel
              violations={violations}
              maxViolations={MAX_VIOLATIONS}
              ocrScanCountdown={ocrScanCountdown}
              lastOcrResult={lastOcrResult}
              candidateName={session.candidateName}
            />
          </div>
        </div>
      </main>

      {/* Violation Warning Overlay */}
      <ViolationWarningOverlay
        isVisible={showViolationWarning}
        violation={latestViolation}
        violationCount={violations.length}
        maxViolations={MAX_VIOLATIONS}
        onDismiss={() => setShowViolationWarning(false)}
      />
    </div>
  );
}