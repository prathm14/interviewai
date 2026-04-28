'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Briefcase,
  ChevronDown,
  Loader2,
  ArrowRight,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

// Backend integration point: POST /api/interviews/start
// Replace the mock session creation below with an actual API call

interface SetupFormData {
  candidateName: string;
  candidateEmail: string;
  jobRole: string;
  experienceLevel: string;
  termsAccepted: boolean;
}

const JOB_ROLES = [
  { value: 'frontend-engineer', label: 'Frontend Engineer', category: 'Engineering' },
  { value: 'backend-engineer', label: 'Backend Engineer', category: 'Engineering' },
  { value: 'fullstack-engineer', label: 'Full Stack Engineer', category: 'Engineering' },
  { value: 'devops-engineer', label: 'DevOps / Platform Engineer', category: 'Engineering' },
  { value: 'ml-engineer', label: 'Machine Learning Engineer', category: 'Engineering' },
  { value: 'data-scientist', label: 'Data Scientist', category: 'Data' },
  { value: 'data-analyst', label: 'Data Analyst', category: 'Data' },
  { value: 'product-manager', label: 'Product Manager', category: 'Product' },
  { value: 'product-designer', label: 'Product Designer / UX', category: 'Design' },
  { value: 'engineering-manager', label: 'Engineering Manager', category: 'Leadership' },
  { value: 'solutions-architect', label: 'Solutions Architect', category: 'Engineering' },
  { value: 'qa-engineer', label: 'QA / SDET Engineer', category: 'Engineering' },
  { value: 'security-engineer', label: 'Security Engineer', category: 'Engineering' },
  { value: 'mobile-engineer', label: 'Mobile Engineer (iOS/Android)', category: 'Engineering' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level (0–2 years)' },
  { value: 'mid', label: 'Mid Level (3–5 years)' },
  { value: 'senior', label: 'Senior Level (6–10 years)' },
  { value: 'staff', label: 'Staff / Principal (10+ years)' },
];

function generateSessionId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [4, 4, 4].map(() =>
    Array.from({ length: 4 }, (_, i) => chars[i * 7 % chars.length]).join('')
  );
  return segments.join('-');
}

export default function SetupForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SetupFormData>({
    defaultValues: {
      candidateName: '',
      candidateEmail: '',
      jobRole: '',
      experienceLevel: '',
      termsAccepted: false,
    },
  });

  const selectedRole = watch('jobRole');
  const selectedLevel = watch('experienceLevel');
  const termsAccepted = watch('termsAccepted');

  const selectedRoleLabel = JOB_ROLES.find((r) => r.value === selectedRole)?.label;
  const selectedLevelLabel = EXPERIENCE_LEVELS.find((l) => l.value === selectedLevel)?.label;

  const onSubmit = async (data: SetupFormData) => {
    setIsSubmitting(true);

    try {
      // Backend integration point: replace with actual API call
      // const response = await fetch('/api/interviews/start', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     candidateName: data.candidateName,
      //     candidateEmail: data.candidateEmail,
      //     jobRole: data.jobRole,
      //     experienceLevel: data.experienceLevel,
      //   }),
      // });
      // const session = await response.json();

      // Mock session creation
      await new Promise((res) => setTimeout(res, 1400));
      const sessionId = generateSessionId();

      // Store session in localStorage for cross-page access
      localStorage.setItem(
        'interviewSession',
        JSON.stringify({
          sessionId,
          candidateName: data.candidateName,
          candidateEmail: data.candidateEmail,
          jobRole: data.jobRole,
          jobRoleLabel: selectedRoleLabel,
          experienceLevel: data.experienceLevel,
          experienceLevelLabel: selectedLevelLabel,
          status: 'pending',
          startedAt: new Date().toISOString(),
        })
      );

      toast.success('Session created — starting interview', {
        description: `Session ID: ${sessionId}`,
        duration: 3000,
      });

      router.push('/interview-screen');
    } catch {
      toast.error('Failed to create interview session', {
        description: 'Check your connection and try again.',
      });
      setIsSubmitting(false);
    }
  };

  const groupedRoles = JOB_ROLES.reduce(
    (acc, role) => {
      if (!acc[role.category]) acc[role.category] = [];
      acc[role.category].push(role);
      return acc;
    },
    {} as Record<string, typeof JOB_ROLES>
  );

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
          <User size={16} className="text-teal-400" />
        </div>
        <div>
          <h2 className="text-white font-semibold text-base">
            Candidate Information
          </h2>
          <p className="text-zinc-500 text-xs mt-0.5">
            This information will appear on your report
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Full Name */}
        <div>
          <label
            htmlFor="candidateName"
            className="block text-sm font-medium text-zinc-300 mb-1.5"
          >
            Full Name
            <span className="text-red-400 ml-1">*</span>
          </label>
          <div className="relative">
            <User
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
            />
            <input
              id="candidateName"
              type="text"
              autoComplete="name"
              placeholder="Arjun Mehta"
              {...register('candidateName', {
                required: 'Full name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters',
                },
                maxLength: {
                  value: 80,
                  message: 'Name must be under 80 characters',
                },
              })}
              className={`w-full bg-zinc-800 border ${
                errors.candidateName
                  ? 'border-red-500/60 focus:border-red-500' :'border-zinc-700 focus:border-teal-500'
              } rounded-lg pl-9 pr-4 py-2.5 text-white text-sm placeholder-zinc-600 outline-none transition-colors duration-150`}
            />
          </div>
          {errors.candidateName && (
            <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
              {errors.candidateName.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="candidateEmail"
            className="block text-sm font-medium text-zinc-300 mb-1.5"
          >
            Email Address
            <span className="text-red-400 ml-1">*</span>
          </label>
          <div className="relative">
            <Mail
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
            />
            <input
              id="candidateEmail"
              type="email"
              autoComplete="email"
              placeholder="arjun.mehta@gmail.com"
              {...register('candidateEmail', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
              className={`w-full bg-zinc-800 border ${
                errors.candidateEmail
                  ? 'border-red-500/60 focus:border-red-500' :'border-zinc-700 focus:border-teal-500'
              } rounded-lg pl-9 pr-4 py-2.5 text-white text-sm placeholder-zinc-600 outline-none transition-colors duration-150`}
            />
          </div>
          {errors.candidateEmail && (
            <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
              {errors.candidateEmail.message}
            </p>
          )}
        </div>

        {/* Job Role */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Job Role
            <span className="text-red-400 ml-1">*</span>
          </label>
          <p className="text-zinc-500 text-xs mb-2">
            Questions will be tailored to this role
          </p>
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setRoleOpen(!roleOpen);
                setLevelOpen(false);
              }}
              className={`w-full bg-zinc-800 border ${
                errors.jobRole
                  ? 'border-red-500/60'
                  : selectedRole
                  ? 'border-teal-500/40' :'border-zinc-700'
              } rounded-lg px-4 py-2.5 text-sm text-left flex items-center justify-between transition-colors duration-150 hover:border-zinc-600 outline-none focus:border-teal-500`}
              aria-haspopup="listbox"
              aria-expanded={roleOpen}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Briefcase size={15} className="text-zinc-500 shrink-0" />
                <span
                  className={
                    selectedRoleLabel ? 'text-white' : 'text-zinc-600'
                  }
                >
                  {selectedRoleLabel || 'Select a job role'}
                </span>
              </div>
              <ChevronDown
                size={15}
                className={`text-zinc-500 shrink-0 transition-transform duration-200 ${
                  roleOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {roleOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl z-20 max-h-64 overflow-y-auto scrollbar-thin animate-slide-down">
                {Object.entries(groupedRoles).map(([category, roles]) => (
                  <div key={`category-${category}`}>
                    <div className="px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider border-b border-zinc-700/50">
                      {category}
                    </div>
                    {roles.map((role) => (
                      <button
                        key={`role-${role.value}`}
                        type="button"
                        onClick={() => {
                          setValue('jobRole', role.value, {
                            shouldValidate: true,
                          });
                          setRoleOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors duration-100 hover:bg-zinc-700 flex items-center justify-between ${
                          selectedRole === role.value
                            ? 'text-teal-400 bg-teal-500/5' :'text-zinc-300'
                        }`}
                      >
                        {role.label}
                        {selectedRole === role.value && (
                          <CheckCircle2 size={14} className="text-teal-400" />
                        )}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          {errors.jobRole && (
            <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
              {errors.jobRole.message}
            </p>
          )}
          <input
            type="hidden"
            {...register('jobRole', { required: 'Please select a job role' })}
          />
        </div>

        {/* Experience Level */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Experience Level
            <span className="text-red-400 ml-1">*</span>
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLevelOpen(!levelOpen);
                setRoleOpen(false);
              }}
              className={`w-full bg-zinc-800 border ${
                errors.experienceLevel
                  ? 'border-red-500/60'
                  : selectedLevel
                  ? 'border-teal-500/40' :'border-zinc-700'
              } rounded-lg px-4 py-2.5 text-sm text-left flex items-center justify-between transition-colors duration-150 hover:border-zinc-600 outline-none focus:border-teal-500`}
              aria-haspopup="listbox"
              aria-expanded={levelOpen}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BarChart3 size={15} className="text-zinc-500 shrink-0" />
                <span
                  className={
                    selectedLevelLabel ? 'text-white' : 'text-zinc-600'
                  }
                >
                  {selectedLevelLabel || 'Select experience level'}
                </span>
              </div>
              <ChevronDown
                size={15}
                className={`text-zinc-500 shrink-0 transition-transform duration-200 ${
                  levelOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {levelOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl z-20 overflow-hidden animate-slide-down">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={`level-${level.value}`}
                    type="button"
                    onClick={() => {
                      setValue('experienceLevel', level.value, {
                        shouldValidate: true,
                      });
                      setLevelOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors duration-100 hover:bg-zinc-700 flex items-center justify-between ${
                      selectedLevel === level.value
                        ? 'text-teal-400 bg-teal-500/5' :'text-zinc-300'
                    }`}
                  >
                    {level.label}
                    {selectedLevel === level.value && (
                      <CheckCircle2 size={14} className="text-teal-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          {errors.experienceLevel && (
            <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
              {errors.experienceLevel.message}
            </p>
          )}
          <input
            type="hidden"
            {...register('experienceLevel', {
              required: 'Please select your experience level',
            })}
          />
        </div>

        {/* Terms */}
        <div className="pt-2 border-t border-zinc-800">
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative mt-0.5 shrink-0">
              <input
                type="checkbox"
                {...register('termsAccepted', {
                  required: 'You must acknowledge the proctoring terms',
                })}
                className="sr-only"
                id="termsAccepted"
              />
              <div
                className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-150 ${
                  termsAccepted
                    ? 'bg-teal-500 border-teal-500' :'bg-zinc-800 border-zinc-600 group-hover:border-zinc-500'
                }`}
                onClick={() =>
                  setValue('termsAccepted', !termsAccepted, {
                    shouldValidate: true,
                  })
                }
              >
                {termsAccepted && (
                  <svg
                    width="10"
                    height="8"
                    viewBox="0 0 10 8"
                    fill="none"
                    className="text-white"
                  >
                    <path
                      d="M1 4L3.5 6.5L9 1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-zinc-400 text-sm leading-relaxed">
              I acknowledge that this interview session is{' '}
              <strong className="text-zinc-300">AI-proctored</strong> and
              recorded. Tab switching, clipboard abuse, and camera anomalies may
              result in automatic termination after 3 violations.
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
              <span className="inline-block w-1 h-1 rounded-full bg-red-400" />
              {errors.termsAccepted.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2.5 bg-teal-600 hover:bg-teal-500 disabled:bg-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-lg transition-all duration-150 active:scale-[0.98] mt-2"
          style={{ minHeight: '46px' }}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Creating session…</span>
            </>
          ) : (
            <>
              <span>Begin Interview</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>

        <p className="text-center text-zinc-600 text-xs">
          Required fields marked with{' '}
          <span className="text-red-400">*</span>
        </p>
      </form>
    </div>
  );
}