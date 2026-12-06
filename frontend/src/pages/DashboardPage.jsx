import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, Clock, FileUp, Search } from 'lucide-react';
import { CATEGORIES } from '../i18n/translations';
import VoiceButton from '../components/VoiceButton';

export default function DashboardPage({
  t,
  lang,
  notices,
  deadlines,
  searchQuery,
  setSearchQuery,
  onSelectCategory,
  onNavigate,
  onAnalyzeNotice,
  onSpeak,
}) {
  const saved = notices.filter((n) => n.is_saved);
  const urgentDeadlines = deadlines.filter((d) => d.urgent || (d.days_remaining !== null && d.days_remaining <= 20));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.dashWelcome}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.dashSub}</p>
        </div>
        <button
          onClick={() => onNavigate('analyzer')}
          className="px-4 py-2.5 rounded-xl bg-civteal-600 hover:bg-civteal-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm self-start transition"
        >
          <FileUp className="w-4 h-4" />
          <span>{t.quickUpload}</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center gap-2 shadow-sm">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('explorer')}
          placeholder={t.searchPlaceholder}
          className="flex-1 px-2 py-1.5 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
        />
        <button
          onClick={() => onNavigate('explorer')}
          className="px-4 py-2 rounded-xl bg-civnavy-800 hover:bg-civnavy-700 text-white text-xs font-semibold transition"
        >
          {t.nav.explorer}
        </button>
      </div>

      {/* 6 Categories */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.categoriesTitle}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onSelectCategory(c.id);
                onNavigate('explorer');
              }}
              className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-4 text-left hover:border-civteal-500 transition flex flex-col gap-2 shadow-sm"
            >
              <span className="text-2xl">{c.emoji}</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                {c.label[lang] || c.label.en}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">{t.recentNotices}</h2>
            <span className="text-xs px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-bold">
              DEMO DATA
            </span>
          </div>

          <div className="space-y-3">
            {notices.slice(0, 4).map((n) => {
              const title = n.title?.[lang] || n.title?.en;
              const simple = n.simple?.[lang] || n.simple?.en;
              return (
                <div
                  key={n.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400 font-semibold">
                        {n.category}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {n.district}, {n.state}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">{title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {n.survey_or_property_no !== 'Not found in document'
                        ? n.survey_or_property_no
                        : n.reference_number}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <VoiceButton onClick={() => onSpeak(`${title}. ${simple}`)} label={t.listenBtn} />
                    <button
                      onClick={() => onAnalyzeNotice(n)}
                      className="px-3 py-1.5 rounded-lg bg-civteal-600 hover:bg-civteal-700 text-white text-xs font-semibold transition"
                    >
                      {t.analyzeBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {/* Urgent Deadlines */}
          <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-500" />
                <span>{t.urgentDeadlines}</span>
              </h2>
              <button
                onClick={() => onNavigate('deadlines')}
                className="text-xs font-semibold text-civteal-600 dark:text-civteal-400 hover:underline"
              >
                View all →
              </button>
            </div>
            {urgentDeadlines.map((d) => (
              <div
                key={d.id}
                className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-bold text-rose-700 dark:text-rose-400">
                  <span>{d.deadline_date}</span>
                  <span>
                    {d.days_remaining} {t.daysLeft}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{d.title}</div>
              </div>
            ))}
          </div>

          {/* Saved Notifications */}
          <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-3 shadow-sm">
            <h2 className="font-bold text-base text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-civteal-600" />
              <span>
                {t.savedNotices} ({saved.length})
              </span>
            </h2>
            {saved.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">No saved notices yet.</p>
            ) : (
              saved.map((n) => (
                <div
                  key={n.id}
                  className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0 text-xs"
                >
                  <button
                    onClick={() => onAnalyzeNotice(n)}
                    className="text-left font-semibold text-slate-800 dark:text-slate-100 hover:text-civteal-600 truncate"
                  >
                    {n.title?.[lang] || n.title?.en}
                  </button>
                  <VoiceButton
                    onClick={() => onSpeak(n.simple?.[lang] || n.simple?.en)}
                    label={t.listenBtn}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
