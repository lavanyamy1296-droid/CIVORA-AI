import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../i18n/translations';
import NoticeCard from '../components/NoticeCard';

export default function ExplorerPage({
  t,
  lang,
  notices,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  stateFilter,
  setStateFilter,
  districtFilter,
  setDistrictFilter,
  onSpeak,
  onAnalyzeNotice,
  onToggleSave,
}) {
  const states = useMemo(() => [...new Set(notices.map((n) => n.state))], [notices]);
  const districts = useMemo(
    () =>
      [...new Set(notices.filter((n) => stateFilter === 'all' || n.state === stateFilter).map((n) => n.district))],
    [notices, stateFilter],
  );

 
const filtered = useMemo(() => {
  const q = searchQuery.trim().toLowerCase();

  return notices.filter((n) => {
    const matchCat =
      categoryFilter === 'all' || n.category === categoryFilter;

    const matchState =
      stateFilter === 'all' || n.state === stateFilter;

    const matchDistrict =
      districtFilter === 'all' || n.district === districtFilter;

    const searchableFields = [
      n.title?.[lang],
      n.title?.en,
      n.category,
      n.simple?.[lang],
      n.simple?.en,
      n.affected?.[lang],
      n.affected?.en,
      n.issuing_authority,
      n.survey_or_property_no,
      n.reference_number,
      n.district,
      n.state,
    ];

    const matchQuery =
      !q ||
      searchableFields.some((field) =>
        String(field || '').toLowerCase().includes(q)
      );

    return matchCat && matchState && matchDistrict && matchQuery;
  });
}, [
  notices,
  searchQuery,
  categoryFilter,
  stateFilter,
  districtFilter,
  lang,
]);


  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.explorerTitle}</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-bold">
              DEMO DATA
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.explorerSub}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-4 grid grid-cols-1 md:grid-cols-5 gap-3 shadow-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={"Search scholarships, ration cards, land acquisition..."}
          className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-civteal-500"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900 text-sm text-slate-900 dark:text-white"
        >
          <option value="all">{t.allCategories}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label[lang] || c.label.en}
            </option>
          ))}
        </select>
        <select
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setDistrictFilter('all');
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900 text-sm text-slate-900 dark:text-white"
        >
          <option value="all">{t.allStates}</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-civnavy-900 text-sm text-slate-900 dark:text-white"
        >
          <option value="all">{t.allDistricts}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No matching notices found. Try clearing filters or searching &ldquo;42/1B&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((notice) => (
            <NoticeCard
              key={notice.id}
              notice={notice}
              lang={lang}
              t={t}
              onSpeak={onSpeak}
              onAnalyze={onAnalyzeNotice}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
