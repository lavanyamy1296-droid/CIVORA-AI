import React from 'react';
import { Volume2 } from 'lucide-react';

export default function VoiceButton({ onClick, label, isActive = false, variant = 'soft' }) {
  const base =
    variant === 'primary'
      ? 'bg-civteal-600 hover:bg-civteal-700 text-white'
      : 'bg-slate-100 dark:bg-civnavy-700 text-slate-800 dark:text-slate-100 hover:border-civteal-500 border border-slate-200 dark:border-slate-600';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${base}`}
    >
      {isActive ? (
        <span className="speak-bars text-current" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
      <span>{label}</span>
    </button>
  );
}
