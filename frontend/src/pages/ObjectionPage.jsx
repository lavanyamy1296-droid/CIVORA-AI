import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Copy, Download, Loader2, Sparkles } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../utils/api';

export default function ObjectionPage({ t, lang, draftForm, setDraftForm, notifyToast }) {
  const [draftText, setDraftText] = useState(
    draftForm.draftText ||
      `To,\n${draftForm.issuing_authority}\n\nSubject: Formal Objection regarding ${draftForm.notice_reference_number} (${draftForm.property_or_survey_number})\n\nRespected Sir / Madam,\n\nI, ${draftForm.citizen_name}, residing at ${draftForm.address}, submit this formal objection regarding the notice referenced above.\n\nReason for Objection:\n${draftForm.reason_for_objection}\n\nSupporting Details:\n${draftForm.supporting_details}\n\nYours faithfully,\n${draftForm.citizen_name}\n\n---\n[AI-GENERATED DRAFT — REQUIRES HUMAN & LEGAL REVIEW BEFORE SUBMISSION]`,
  );
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.generateObjection({
        citizen_name: draftForm.citizen_name,
        address: draftForm.address,
        notice_reference_number: draftForm.notice_reference_number,
        property_or_survey_number: draftForm.property_or_survey_number,
        reason_for_objection: draftForm.reason_for_objection,
        supporting_details: draftForm.supporting_details,
        issuing_authority: draftForm.issuing_authority,
        language: lang,
      });
      setDraftText(res.draft_letter);
      notifyToast('AI objection draft generated.');
    } catch (err) {
      notifyToast(err.message || 'Could not generate objection draft.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(draftText);
      notifyToast('Copied objection draft to clipboard.');
    }
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('CIVORA AI - DRAFT OBJECTION LETTER (REQUIRES HUMAN REVIEW)', 40, 48);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(draftText, 515);
    doc.text(lines, 40, 80);
    doc.save('Civora-Objection-Draft.pdf');
    notifyToast('Downloaded Civora-Objection-Draft.pdf');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.objectionTitle}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.objectionSub}</p>
      </div>

      <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{t.draftWarning}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleGenerate}
          className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-3 text-xs shadow-sm"
        >
          <div>
            <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">Citizen Name</label>
            <input
              required
              value={draftForm.citizen_name}
              onChange={(e) => setDraftForm({ ...draftForm, citizen_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">Address</label>
            <input
              required
              value={draftForm.address}
              onChange={(e) => setDraftForm({ ...draftForm, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">
                Notice Reference Number
              </label>
              <input
                required
                value={draftForm.notice_reference_number}
                onChange={(e) => setDraftForm({ ...draftForm, notice_reference_number: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">
                Property / Survey Number
              </label>
              <input
                required
                value={draftForm.property_or_survey_number}
                onChange={(e) => setDraftForm({ ...draftForm, property_or_survey_number: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">
              Reason for Objection
            </label>
            <textarea
              required
              rows={2}
              value={draftForm.reason_for_objection}
              onChange={(e) => setDraftForm({ ...draftForm, reason_for_objection: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-200">
              Supporting Details
            </label>
            <textarea
              rows={3}
              value={draftForm.supporting_details}
              onChange={(e) => setDraftForm({ ...draftForm, supporting_details: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-civteal-600 hover:bg-civteal-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{t.generateBtn}</span>
          </button>
        </form>

        <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 flex flex-col gap-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-sm text-slate-900 dark:text-white">Editable Draft Preview</span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-civteal-500"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copyBtn}</span>
              </button>
              <button
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-civnavy-800 hover:bg-civnavy-700 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadPdfBtn}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={16}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            className="w-full flex-1 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900 text-xs font-mono leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-civteal-500"
          />
        </div>
      </div>
    </motion.div>
  );
}
