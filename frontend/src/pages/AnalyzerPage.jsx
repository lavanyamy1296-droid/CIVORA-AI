import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, BookmarkPlus, CheckCircle2, FileText, FileUp, Loader2, PenLine } from 'lucide-react';
import { api } from '../utils/api';
import VoiceButton from '../components/VoiceButton';

export default function AnalyzerPage({
  t,
  lang,
  notices,
  analysis,
  setAnalysis,
  onSpeak,
  onSaveDeadline,
  onStartObjection,
  notifyToast,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rawText, setRawText] = useState('');

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const result = await api.uploadNotice(file);
      setAnalysis(result);
      notifyToast('Document extracted and analyzed successfully.');
    } catch (err) {
      setError(err.message || 'Failed to analyze uploaded document.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSample = async (notice) => {
    setError('');
    setLoading(true);
    try {
      // Build structured view directly from rich multilingual sample notice + allow live explain
      setAnalysis({
        notice_title: notice.title?.[lang] || notice.title?.en,
        issuing_authority: notice.issuing_authority,
        notice_category: notice.category,
        publication_date: notice.publication_date,
        important_names_and_references: notice.reference_number,
        survey_or_property_numbers: notice.survey_or_property_no,
        simple_english: notice.simple?.en,
        kannada_explanation: notice.simple?.kn,
        hindi_explanation: notice.simple?.hi,
        who_may_be_affected: notice.affected?.[lang] || notice.affected?.en,
        required_actions: notice.actions?.[lang] || notice.actions?.en || [],
        applicable_deadlines: `${notice.deadline_date} (${notice.days_remaining} days remaining)`,
        official_legal_references: notice.legal_basis,
        extracted_text_preview: notice.raw_excerpt || notice.simple?.en,
        ai_provider_mode: 'demo-sample-record',
        uncertainty_note: 'Loaded from verified DEMO DATA sample notice.',
        _source_notice: notice,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExplainPasted = async () => {
    if (rawText.trim().length < 15) {
      setError('Please enter at least 15 characters of notice text.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await api.explainText(rawText, lang);
      setAnalysis(result);
      notifyToast('Notice text analyzed.');
    } catch (err) {
      setError(err.message || 'Failed to analyze text.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.analyzerTitle}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.analyzerSub}</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400 font-semibold">
          OCR + Gemini API
        </span>
      </div>

      {/* Upload + Sample Triggers */}
      <div className="rounded-2xl bg-white dark:bg-civnavy-800 border-2 border-dashed border-slate-300 dark:border-slate-600 p-6 text-center space-y-4">
        <label className="cursor-pointer block space-y-2">
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-900/40 text-civteal-600 dark:text-civteal-400 flex items-center justify-center">
            <FileUp className="w-6 h-6" />
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-white">{t.uploadDrop}</div>
        </label>

        <div className="flex flex-wrap justify-center gap-2">
          {notices.slice(0, 3).map((n) => (
            <button
              key={n.id}
              onClick={() => handleAnalyzeSample(n)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 hover:border-civteal-500 text-xs font-semibold text-slate-800 dark:text-slate-100 transition"
            >
              DEMO: {n.category}
            </button>
          ))}
        </div>

        {/* Paste Notice Text Option */}
        <div className="max-w-3xl mx-auto pt-2 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Or paste raw notice text (e.g. Notice Ref, Survey No. 42/1B, Section 15...) to analyze"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-civteal-500"
          />
          <button
            onClick={handleExplainPasted}
            className="px-4 py-2 rounded-xl bg-civnavy-800 hover:bg-civnavy-700 text-white text-xs font-semibold transition"
          >
            Analyze Text
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-10 text-center space-y-3">
          <Loader2 className="w-8 h-8 mx-auto text-civteal-600 animate-spin" />
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.extractingMsg}</div>
        </div>
      )}

      {!loading && analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Structured Metadata */}
          <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-3 h-fit shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-civteal-600 dark:text-civteal-400">
                Extracted Fields
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-civnavy-900 text-slate-600 dark:text-slate-300 font-medium">
                {analysis.ai_provider_mode}
              </span>
            </div>

            {[
              { label: 'Notice Title', val: analysis.notice_title },
              { label: 'Issuing Authority', val: analysis.issuing_authority },
              { label: 'Notice Category', val: analysis.notice_category },
              { label: 'Publication Date', val: analysis.publication_date },
              { label: 'Names & References', val: analysis.important_names_and_references },
              { label: 'Survey / Property Numbers', val: analysis.survey_or_property_numbers, highlight: true },
              { label: 'Applicable Deadlines', val: analysis.applicable_deadlines, urgent: true },
              { label: t.legalRefs, val: analysis.official_legal_references },
            ].map((field) => (
              <div
                key={field.label}
                className={`p-3 rounded-xl border text-xs ${
                  field.urgent
                    ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900'
                }`}
              >
                <div className="text-slate-500 dark:text-slate-400">{field.label}</div>
                <div
                  className={`font-semibold mt-0.5 ${
                    field.highlight
                      ? 'text-civteal-700 dark:text-civteal-400 font-bold'
                      : field.urgent
                        ? 'text-rose-700 dark:text-rose-400 font-bold'
                        : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {field.val || t.notFoundDoc}
                </div>
              </div>
            ))}

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
              {analysis.uncertainty_note}
            </div>
          </div>

          {/* Multilingual Explanations + Voice + Actions */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-6 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.simpleMeaning}</h2>
                <div className="flex flex-wrap gap-2">
                  <VoiceButton
                    variant="primary"
                    onClick={() => onSpeak(analysis.simple_english, 'en')}
                    label="Listen (EN)"
                  />
                  <button
                    onClick={() => onSaveDeadline(analysis)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-civteal-500"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save Deadline</span>
                  </button>
                  <button
                    onClick={() => onStartObjection(analysis)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-civnavy-800 hover:bg-civnavy-700 text-white text-xs font-semibold"
                  >
                    <PenLine className="w-3.5 h-3.5" />
                    <span>{t.draftObjBtn}</span>
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {analysis.simple_english}
              </p>
            </div>

            {/* Kannada & Hindi Explanation Cards with Voice Playback */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{t.kannadaMeaning}</h3>
                  <VoiceButton
                    variant="primary"
                    onClick={() => onSpeak(analysis.kannada_explanation, 'kn')}
                    label="ಕೇಳಿ"
                  />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {analysis.kannada_explanation}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{t.hindiMeaning}</h3>
                  <VoiceButton
                    variant="primary"
                    onClick={() => onSpeak(analysis.hindi_explanation, 'hi')}
                    label="सुनें"
                  />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {analysis.hindi_explanation}
                </p>
              </div>
            </div>

            {/* Who Affected + Required Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-2 shadow-sm">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{t.whoAffected}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {analysis.who_may_be_affected}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-2 shadow-sm">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{t.requiredActions}</h3>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                  {(analysis.required_actions || []).map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-civteal-600 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {analysis.extracted_text_preview && (
              <div className="rounded-2xl bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Extracted Document Text Preview</span>
                </div>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                  {analysis.extracted_text_preview}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
