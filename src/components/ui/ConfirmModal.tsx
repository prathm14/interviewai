'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative z-10 w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl animate-scale-in">
        <div className="flex items-start justify-between p-5 pb-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              variant === 'danger' ?'bg-red-500/10 border border-red-500/20' :'bg-amber-500/10 border border-amber-500/20'
            }`}
          >
            <AlertTriangle
              size={20}
              className={
                variant === 'danger' ? 'text-red-400' : 'text-amber-400'
              }
            />
          </div>
          <button
            onClick={onCancel}
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 pt-4">
          <h3
            id="modal-title"
            className="text-white font-semibold text-base mb-2"
          >
            {title}
          </h3>
          <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
        </div>

        <div className="flex gap-3 p-5 pt-0">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-700 text-zinc-300 text-sm font-medium hover:bg-zinc-800 hover:border-zinc-600 transition-all duration-150 active:scale-95"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-all duration-150 active:scale-95 ${
              variant === 'danger' ?'bg-red-600 hover:bg-red-500 border border-red-500' :'bg-amber-600 hover:bg-amber-500 border border-amber-500'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}