'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Download, Link2, RotateCcw, Loader2, Check } from 'lucide-react';
import type { ReportData } from './ReportClient';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface ReportActionsProps {
  report: ReportData;
  onNewInterview: () => void;
}

export default function ReportActions({
  report,
  onNewInterview,
}: ReportActionsProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showNewInterviewModal, setShowNewInterviewModal] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      toast.success('Report link copied to clipboard');
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    // Backend integration point: GET /api/interviews/:id/report/pdf
    // const response = await fetch(`/api/interviews/${report.sessionId}/report/pdf`);
    // const blob = await response.blob();
    // const url = URL.createObjectURL(blob);
    // const a = document.createElement('a'); a.href = url; a.download = `report-${report.sessionId}.pdf`; a.click();

    await new Promise((res) => setTimeout(res, 1500));
    const reportText = [
      `InterviewAI Report`,
      `==================`,
      `Candidate: ${report.candidateName}`,
      `Role: ${report.jobRoleLabel}`,
      `Level: ${report.experienceLevelLabel}`,
      `Session: ${report.sessionId}`,
      `Status: ${report.status}`,
      `Overall Score: ${report.overallScore}/10 (${report.grade})`,
      `Date: ${new Date(report.startedAt).toLocaleDateString()}`,
      ``,
      `Question Breakdown`,
      `------------------`,
      ...report.answers.map(
        (a) =>
          `Q${a.questionIndex + 1}: ${a.questionText}\nAnswer: ${a.answerText}\nScore: ${a.score}/10\nFeedback: ${a.feedback}\n`
      ),
      `Violations (${report.violations.length})`,
      `------------------`,
      ...report.violations.map(
        (v) => `[${new Date(v.timestamp).toLocaleTimeString()}] ${v.type}: ${v.description}`
      ),
    ].join('\n');

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-report-${report.sessionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Report downloaded successfully');
    setIsDownloading(false);
  };

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 text-zinc-300 hover:text-white text-sm font-medium transition-all duration-150 active:scale-[0.97]"
        >
          {isCopied ? (
            <>
              <Check size={14} className="text-teal-400" />
              <span className="text-teal-400">Copied</span>
            </>
          ) : (
            <>
              <Link2 size={14} />
              Copy Link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed border border-zinc-700 hover:border-zinc-600 text-zinc-300 hover:text-white text-sm font-medium transition-all duration-150 active:scale-[0.97]"
        >
          {isDownloading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Downloading…
            </>
          ) : (
            <>
              <Download size={14} />
              Download
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowNewInterviewModal(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 border border-teal-500 text-white text-sm font-semibold transition-all duration-150 active:scale-[0.97]"
        >
          <RotateCcw size={14} />
          New Interview
        </button>
      </div>

      <ConfirmModal
        isOpen={showNewInterviewModal}
        title="Start a new interview?"
        description="This will clear the current session and report from your browser. Make sure you've downloaded the report if you need it."
        confirmLabel="Yes, start new"
        cancelLabel="Keep this report"
        variant="warning"
        onConfirm={() => {
          setShowNewInterviewModal(false);
          onNewInterview();
        }}
        onCancel={() => setShowNewInterviewModal(false)}
      />
    </>
  );
}