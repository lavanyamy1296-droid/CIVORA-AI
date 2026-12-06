import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Clock, PenLine } from 'lucide-react';
import VoiceButton from '../components/VoiceButton';

export default function DeadlinesPage({ t, deadlines, onUpdateDeadline, onSpeak, onNavigateToObjection }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.deadlinesTitle}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.deadlinesSub}</p>
      </div>

      <div className="space-y-3">
        {deadlines.map((d) => {
          const urgent = d.urgent || (d.days_remaining !== null && d.days_remaining <= 20);
          return (
            <div
              key={d.id}
              className={`rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 border-l-4 ${
                urgent ? 'border-l-rose-500' : 'border-l-civteal-600'
              } p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm`}
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                      urgent
                        ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300'
                        : 'bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {urgent ? 'URGENT · ' : ''}
                    {d.days_remaining !== null ? `${d.days_remaining} ${t.daysLeft}` : 'Check date'}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Due: {d.deadline_date}
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{d.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Legal Basis: {d.legal_basis}</p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <div className="text-xs">
                  <label className="text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                    <Bell className="w-3 h-3" /> {t.reminderLabel}
                  </label>
                  <select
                    value={d.reminder_channel}
                    onChange={(e) => onUpdateDeadline(d.id, { reminder_channel: e.target.value })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900 text-xs font-semibold text-slate-800 dark:text-slate-100"
                  >
                    <option value="Voice + SMS (7 days before)">Voice + SMS (7 days before)</option>
                    <option value="SMS (5 days before)">SMS (5 days before)</option>
                    <option value="WhatsApp + Voice Alert">WhatsApp + Voice Alert</option>
                    <option value="App Alert">App Alert</option>
                  </select>
                </div>

                <VoiceButton
                  onClick={() =>
                    onSpeak(`${d.title}. Deadline is ${d.deadline_date}. ${d.legal_basis}`)
                  }
                  label={t.listenBtn}
                />

                <button
                  onClick={() => onNavigateToObjection(d)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-civteal-600 hover:bg-civteal-700 text-white text-xs font-semibold transition"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>{t.draftObjBtn}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
