import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, FileUp, GraduationCap, Home, Scale, Search, Sprout, Volume2 } from 'lucide-react';
import VoiceButton from '../components/VoiceButton';

export default function LandingPage({ t, lang, easyMode, notices, onNavigate, onSpeak, onAnalyzeNotice }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-10"
    >
      {/* Hero */}
      <section className="rounded-3xl p-7 sm:p-11 text-white shadow-xl bg-gradient-to-br from-civnavy-950 via-civnavy-800 to-civteal-700 relative overflow-hidden">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-teal-200">
            <Scale className="w-3.5 h-3.5" />
            <span>{t.heroBadge}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
            {t.heroTitle}
          </h1>
          <p className={`text-slate-100 leading-relaxed max-w-2xl ${easyMode ? 'text-lg' : 'text-base'}`}>
            {t.heroSub}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('explorer')}
              className="px-5 py-3 rounded-xl bg-civteal-400 hover:bg-civteal-500 text-slate-950 font-bold text-sm shadow-lg transition inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>{t.ctaExplore}</span>
            </button>
            <button
              onClick={() => onNavigate('analyzer')}
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 transition inline-flex items-center gap-2"
            >
              <FileUp className="w-4 h-4" />
              <span>{t.ctaUpload}</span>
            </button>
            <button
              onClick={() => onSpeak(`${t.heroTitle}. ${t.heroSub}`)}
              className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition inline-flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t.ctaListenHero}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Easy Voice-First Mode Large Visual Cards */}
      {easyMode && (
        <section className="rounded-2xl bg-white dark:bg-civnavy-800 border-2 border-civteal-500 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white">
            <Volume2 className="w-5 h-5 text-civteal-600" />
            <span>Tap a Card to Hear in Simple Language</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {notices.slice(0, 3).map((n) => {
              const title = n.title?.[lang] || n.title?.en;
              const simple = n.simple?.[lang] || n.simple?.en;
              return (
                <button
                  key={n.id}
                  onClick={() => onSpeak(`${title}. ${simple}`)}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 hover:border-civteal-500 text-left transition flex flex-col gap-2"
                >
                  <div className="text-3xl">
                    {n.category === 'Land Acquisition' ? '🌾🛣️' : n.category === 'Property Notices' ? '🏠📋' : '🎓💳'}
                  </div>
                  <div className="font-bold text-base text-slate-900 dark:text-white">{title}</div>
                  <span className="text-xs font-bold text-civteal-600 dark:text-civteal-400">
                    ▶ {t.listenBtn}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* FIND -> UNDERSTAND -> ACT */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.fuaTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { num: '1', title: t.fuaFindT, desc: t.fuaFindD },
            { num: '2', title: t.fuaUnderT, desc: t.fuaUnderD },
            { num: '3', title: t.fuaActT, desc: t.fuaActD },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400 font-bold flex items-center justify-center">
                {step.num}
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{step.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Statutory Context */}
      <section className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 border-l-4 border-l-civteal-600 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-civteal-600 dark:text-civteal-400">
            {t.verifiedRuleTitle}
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-3xl">
            {t.verifiedRuleBody}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <VoiceButton onClick={() => onSpeak(t.verifiedRuleBody)} label={t.listenBtn} />
          {notices[0] && (
            <button
              onClick={() => onAnalyzeNotice(notices[0])}
              className="px-4 py-2 rounded-xl bg-civteal-600 hover:bg-civteal-700 text-white text-xs font-bold inline-flex items-center gap-1 transition"
            >
              <span>{t.analyzeBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Citizen Benefits */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.whoBenefits}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Sprout, title: t.bFarmerT, desc: t.bFarmerD },
            { icon: Home, title: t.bPropT, desc: t.bPropD },
            { icon: GraduationCap, title: t.bStudT, desc: t.bStudD },
            { icon: BookOpen, title: t.bIllitT, desc: t.bIllitD },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="rounded-2xl bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 p-5 space-y-2 shadow-sm"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-900/40 text-civteal-600 dark:text-civteal-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{b.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How Civora AI Works */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.howWorksTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.howSteps.map((st, idx) => (
            <div
              key={st.title}
              className="rounded-2xl bg-slate-100 dark:bg-civnavy-800/70 border border-slate-200 dark:border-slate-700 p-5 space-y-1.5"
            >
              <span className="text-xs font-bold text-civteal-600 dark:text-civteal-400">STEP 0{idx + 1}</span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">{st.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
