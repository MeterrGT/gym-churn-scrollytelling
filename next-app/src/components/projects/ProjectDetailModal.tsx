'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  accent?: 'purple' | 'cyan';
  children: React.ReactNode;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  accent = 'purple',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const borderClass =
    accent === 'cyan'
      ? 'border-cyan-500/45 shadow-[0_20px_65px_rgba(0,0,0,0.85),0_0_35px_rgba(6,182,212,0.2)]'
      : 'border-[#b829ea]/45 shadow-[0_20px_65px_rgba(0,0,0,0.85),0_0_35px_rgba(184,41,234,0.25)]';

  const badgeClass =
    accent === 'cyan'
      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
      : 'bg-[#b829ea]/15 text-[#e0aaff] border-[#b829ea]/40';

  const closeHoverClass =
    accent === 'cyan'
      ? 'hover:border-cyan-400 hover:bg-cyan-500/20'
      : 'hover:border-[#b829ea] hover:bg-[#b829ea]/20';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-5 bg-black/80 backdrop-blur-md animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0d0d0d] border overflow-hidden ${borderClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-4 bg-[#140f26]/95 border-b border-white/10 shrink-0">
          <div className="space-y-1 min-w-0">
            {badge && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${badgeClass}`}
              >
                {badge}
              </span>
            )}
            <h3 className="text-base sm:text-xl font-extrabold text-white leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] sm:text-xs font-mono text-slate-400 leading-relaxed m-0">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold text-slate-200 hover:text-white bg-white/[0.06] border border-white/15 transition-all cursor-pointer ${closeHoverClass}`}
          >
            <span className="hidden sm:inline">Kapat</span>
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-7 bg-[#0d0d0d]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};
