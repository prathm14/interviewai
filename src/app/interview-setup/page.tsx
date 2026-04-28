import React from 'react';
import Topbar from '@/components/Topbar';
import SetupForm from './components/SetupForm';
import ProctoringDisclosure from './components/ProctoringDisclosure';

export default function InterviewSetupPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Topbar />
      <main className="pt-14 min-h-screen">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8">
          {/* Page header */}
          <div className="mb-8 animate-slide-down">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1 h-5 bg-teal-500 rounded-full" />
              <span className="text-teal-400 text-sm font-medium tracking-wide uppercase">
                Interview Setup
              </span>
            </div>
            <h1 className="text-2xl font-semibold text-white mb-1">
              Before we begin
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
              Complete your profile, grant camera access, and review the
              proctoring rules. All fields are required to start the interview.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Form */}
            <div className="lg:col-span-3">
              <SetupForm />
            </div>

            {/* Right: Camera + Proctoring */}
            <div className="lg:col-span-2">
              <ProctoringDisclosure />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}