import React from 'react';
import { Bookmark, Clock, ExternalLink, Sparkles } from 'lucide-react';
import VoiceButton from './VoiceButton';

export default function NoticeCard({ notice, lang, t, onSpeak, onAnalyze, onToggleSave }) {
  const title = notice.title?.[lang] || notice.title?.en;
  const summary = notice.simple?.[lang] || notice.simple?.en;

  return (
    <article className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400 font-semibold">
              {notice.category}
            </span>
            {notice.is_demo && (
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-bold">
                DEMO DATA
              </span>
            )}
          </div>
          {notice.days_remaining !== null && notice.days_remaining !== undefined && (
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                notice.urgent ? 'text-rose-600 dark:text-rose-400' : 'text-civteal-600 dark:text-civteal-400'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {notice.days_remaining} {t.daysLeft} ({notice.deadline_date})
            </span>
          )}
        </div>

        <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{title}</h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{summary}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 block">Authority</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">{notice.issuing_authority}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 block">Survey / Ref No.</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {notice.survey_or_property_no !== 'Not found in document'
                ? notice.survey_or_property_no
                : notice.reference_number}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {notice.publication_date} · {notice.district}, {notice.state}
          </span>
          <a
            href={notice.official_source_url.split(' ')[0]}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-civteal-600 dark:text-civteal-400 hover:underline font-medium"
          >
            {t.officialSource} <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VoiceButton onClick={() => onSpeak(`${title}. ${summary}`)} label={t.listenBtn} />
          <button
            onClick={() => onToggleSave(notice.id)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              notice.is_saved
                ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-civteal-500'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{notice.is_saved ? t.savedBtn : t.saveBtn}</span>
          </button>
          <button
            onClick={() => onAnalyze(notice)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-civteal-600 hover:bg-civteal-700 text-white text-xs font-semibold transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.analyzeBtn}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
