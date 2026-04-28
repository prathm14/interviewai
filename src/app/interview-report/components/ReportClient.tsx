'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Topbar from '@/components/Topbar';
import ReportHero from './ReportHero';
import QuestionBreakdown from './QuestionBreakdown';
import ViolationLog from './ViolationLog';
import ReportActions from './ReportActions';
import { Loader2 } from 'lucide-react';

export interface ReportData {
  sessionId: string;
  candidateName: string;
  candidateEmail: string;
  jobRole: string;
  jobRoleLabel: string;
  experienceLevel: string;
  experienceLevelLabel: string;
  status: 'completed' | 'terminated';
  startedAt: string;
  completedAt: string;
  answers: {
    questionIndex: number;
    questionText: string;
    answerText: string;
    score: number;
    feedback: string;
    evaluatedAt: string;
  }[];
  violations: {
    id: string;
    type: string;
    timestamp: string;
    description: string;
  }[];
  overallScore: number;
  grade: string;
}

// Fallback mock report for demo purposes
const MOCK_REPORT: ReportData = {
  sessionId: 'DEMO-2024-ABCD',
  candidateName: 'Arjun Mehta',
  candidateEmail: 'arjun.mehta@gmail.com',
  jobRole: 'frontend-engineer',
  jobRoleLabel: 'Frontend Engineer',
  experienceLevel: 'senior',
  experienceLevelLabel: 'Senior Level (6–10 years)',
  status: 'completed',
  startedAt: '2026-04-28T05:15:00.000Z',
  completedAt: '2026-04-28T05:52:00.000Z',
  answers: [
    {
      questionIndex: 0,
      questionText:
        "Explain the difference between `useEffect` and `useLayoutEffect` in React. When would you choose one over the other, and what are the performance implications?",
      answerText:
        "useEffect runs asynchronously after the browser has painted, making it suitable for side effects that don't need to block the visual update — like data fetching, subscriptions, and logging. useLayoutEffect, on the other hand, fires synchronously after all DOM mutations but before the browser paints. This makes it the right choice when you need to read layout from the DOM and synchronously re-render, such as measuring an element's dimensions or preventing a flash of incorrect UI. The performance implication is that useLayoutEffect can delay the paint if it does heavy work, so it should be used sparingly.",
      score: 8,
      feedback:
        "Strong technical depth shown. The explanation was clear and well-structured. Adding edge case handling would make this answer excellent.",
      evaluatedAt: '2026-04-28T05:22:00.000Z',
    },
    {
      questionIndex: 1,
      questionText:
        "Describe how the browser's critical rendering path works. What techniques would you apply to optimize Time to First Contentful Paint (FCP) on a page with heavy assets?",
      answerText:
        "The critical rendering path involves parsing HTML into the DOM, CSS into the CSSOM, combining them into the render tree, layout, and painting. To optimize FCP, I'd focus on eliminating render-blocking resources by deferring non-critical CSS and scripts. I'd inline critical CSS, use resource hints like preload and preconnect, implement lazy loading for below-the-fold images, and serve next-gen image formats like WebP or AVIF. On the server side, CDN distribution and HTTP/2 multiplexing help reduce latency significantly.",
      score: 9,
      feedback:
        "Excellent response — you covered the technical mechanics, business context, and trade-offs clearly. This demonstrates senior-level thinking.",
      evaluatedAt: '2026-04-28T05:30:00.000Z',
    },
    {
      questionIndex: 2,
      questionText:
        "You're building a design system from scratch for a large engineering organization. Walk me through your component API design decisions, token strategy, and how you'd handle theming.",
      answerText:
        "I'd start by defining a token layer — primitive tokens (raw values like #3b82f6), semantic tokens (like color.action.primary), and component tokens. This separation allows theming without touching component internals. For component APIs, I'd prioritize composability over configuration — using compound components and slots rather than massive prop lists. I'd use CSS custom properties for the token layer to enable runtime theming. Documentation and Storybook stories are non-negotiable for adoption.",
      score: 7,
      feedback:
        "Very strong answer with good structure. You correctly identified the key considerations and presented a systematic approach.",
      evaluatedAt: '2026-04-28T05:38:00.000Z',
    },
    {
      questionIndex: 3,
      questionText:
        "Explain JavaScript's event loop, microtask queue, and macrotask queue. How does this affect async/await behavior compared to Promise chaining?",
      answerText:
        "The event loop continuously checks the call stack and task queues. Microtasks like Promise callbacks run before the next macrotask. async/await is syntactic sugar over Promises, so awaited operations go into the microtask queue. This means async/await and Promise.then have the same scheduling behavior. The practical implication is that long microtask chains can block rendering since they complete before the browser gets to paint.",
      score: 6,
      feedback:
        "The answer addresses the core concept but lacks specificity. Try quantifying impact or referencing specific tools and trade-offs.",
      evaluatedAt: '2026-04-28T05:44:00.000Z',
    },
    {
      questionIndex: 4,
      questionText:
        "A React application is re-rendering too frequently and causing frame drops. Walk me through your debugging process and the optimization strategies you'd apply.",
      answerText:
        "I'd start with React DevTools Profiler to identify which components are re-rendering and why. Common causes are unstable object/array references passed as props, missing dependency arrays in hooks, or context values that change on every render. Fixes include React.memo for pure components, useMemo and useCallback for stable references, splitting context into smaller pieces, and using state management libraries like Zustand that allow granular subscriptions.",
      score: 8,
      feedback:
        "Good foundational understanding demonstrated. Consider adding concrete examples from production experience to strengthen your answer.",
      evaluatedAt: '2026-04-28T05:52:00.000Z',
    },
  ],
  violations: [
    {
      id: 'violation-demo-1',
      type: 'tab_switch',
      timestamp: '2026-04-28T05:28:00.000Z',
      description: 'Tab or window switch detected via Visibility API',
    },
  ],
  overallScore: 7.6,
  grade: 'B+',
};

export default function ReportClient() {
  const router = useRouter();
  const [report, setReport] = useState<ReportData | null>(null);
  const [activeTab, setActiveTab] = useState<'breakdown' | 'violations'>('breakdown');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('interviewReport');
    if (stored) {
      try {
        setReport(JSON.parse(stored));
      } catch {
        setReport(MOCK_REPORT);
      }
    } else {
      setReport(MOCK_REPORT);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-500">
          <Loader2 size={18} className="animate-spin text-teal-500" />
          <span className="text-sm">Loading report…</span>
        </div>
      </div>
    );
  }

  if (!report) return null;

  const durationMinutes = Math.round(
    (new Date(report.completedAt).getTime() -
      new Date(report.startedAt).getTime()) /
      60000
  );

  return (
    <div className="min-h-screen bg-zinc-950">
      <Topbar
        sessionId={report.sessionId}
        candidateName={report.candidateName}
      />

      <main className="pt-14 pb-12">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8">
          {/* Report Header */}
          <div className="flex items-start justify-between gap-4 mb-8 animate-slide-down">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-1 h-5 bg-teal-500 rounded-full" />
                <span className="text-teal-400 text-sm font-medium tracking-wide uppercase">
                  Interview Report
                </span>
              </div>
              <h1 className="text-2xl font-semibold text-white mb-1">
                {report.candidateName}
              </h1>
              <p className="text-zinc-400 text-sm">
                {report.jobRoleLabel} · {report.experienceLevelLabel} ·{' '}
                {durationMinutes} min
              </p>
            </div>
            <ReportActions
              report={report}
              onNewInterview={() => {
                localStorage.removeItem('interviewReport');
                localStorage.removeItem('interviewSession');
                router.push('/interview-setup');
              }}
            />
          </div>

          {/* Hero Score Section */}
          <ReportHero report={report} />

          {/* Tabs */}
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1 w-fit mb-6 mt-8">
            {[
              { key: 'breakdown', label: `Question Breakdown (${report.answers.length})` },
              { key: 'violations', label: `Violation Log (${report.violations.length})` },
            ].map((tab) => (
              <button
                key={`tab-${tab.key}`}
                type="button"
                onClick={() => setActiveTab(tab.key as 'breakdown' | 'violations')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-150 ${
                  activeTab === tab.key
                    ? 'bg-zinc-800 text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'breakdown' ? (
            <QuestionBreakdown answers={report.answers} />
          ) : (
            <ViolationLog
              violations={report.violations}
              sessionStatus={report.status}
            />
          )}
        </div>
      </main>
    </div>
  );
}