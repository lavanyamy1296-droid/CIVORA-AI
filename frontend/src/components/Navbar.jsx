import React from 'react';
import { Moon, ShieldCheck, Square, Sun, Volume2 } from 'lucide-react';

export default function Navbar({
  page,
  onNavigate,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  easyMode,
  onToggleEasyMode,
  isSpeaking,
  onStopSpeech,
  onSpeakGuide,
  onOpenVoiceChat,
  t,
}) {
  const navKeys = ['landing', 'dashboard', 'explorer', 'analyzer', 'deadlines', 'objection'];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-civnavy-800/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-3 text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-civnavy-800 to-civteal-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight flex items-center gap-1.5 text-slate-900 dark:text-white">
              <span>CIVORA AI</span>
              <span className="text-xs px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400 font-semibold">
                DEEMED SERVED
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.taglineShort}</div>
          </div>
        </button>

        <nav className="flex flex-wrap items-center gap-1" aria-label="Main navigation">
          {navKeys.map((key) => {
            const active = page === key;
            return (
              <button
                key={key}
                onClick={() => onNavigate(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-900/50 text-civteal-700 dark:text-civteal-400'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-civnavy-700'
                }`}
              >
                {t.nav[key]}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          {isSpeaking && (
            <button
              onClick={onStopSpeech}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{t.stopVoice}</span>
            </button>
          )}

          {/* Language Switcher: English / Kannada / Hindi */}
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700">
            {[
              { code: 'en', label: 'EN' },
              { code: 'kn', label: 'ಕನ್ನಡ' },
              { code: 'hi', label: 'हिन्दी' },
            ].map((item) => (
              <button
                key={item.code}
                onClick={() => onChangeLang(item.code)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  lang === item.code
                    ? 'bg-civteal-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Easy / Voice-First Mode for low-literacy citizens */}
          <button
            onClick={onToggleEasyMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              easyMode
                ? 'bg-civteal-600 border-civteal-600 text-white'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-civteal-500'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{easyMode ? t.easyOn : t.easyOff}</span>
          </button>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-civnavy-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-civteal-500 transition"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{theme === 'light' ? t.themeDark : t.themeLight}</span>
          </button>
        </div>
      </div>

      {easyMode && (
        <div className="border-t border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-teal-900 dark:text-teal-200">
            <div className="flex items-center gap-2 font-semibold">
              <Volume2 className="w-4 h-4 text-civteal-600 dark:text-civteal-400" />
              <span>{t.easyStripText}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={onSpeakGuide}
                className="px-3 py-1 rounded-lg bg-civteal-700 hover:bg-civteal-600 text-white font-semibold transition"
              >
                ▶ {t.hearThisPage}
              </button>
              <button
                onClick={onOpenVoiceChat}
                className="px-3 py-1 rounded-lg bg-civnavy-800 hover:bg-civnavy-700 text-white font-semibold transition"
              >
                🎙 {t.askByVoice}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
