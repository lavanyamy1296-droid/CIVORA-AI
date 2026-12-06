import React from 'react';

export default function Footer({ t }) {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-civnavy-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="space-y-1 max-w-2xl">
          <div className="font-bold text-sm text-slate-900 dark:text-white">{t.footerQuote}</div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{t.disclaimer}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
          <span>contact@civora.ai</span>
          <span>•</span>
          <span>{t.demoDataNote}</span>
        </div>
      </div>
    </footer>
  );
}
