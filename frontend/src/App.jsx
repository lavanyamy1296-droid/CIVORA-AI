
import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatbotWidget from './components/ChatbotWidget';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ExplorerPage from './pages/ExplorerPage';
import AnalyzerPage from './pages/AnalyzerPage';
import DeadlinesPage from './pages/DeadlinesPage';
import ObjectionPage from './pages/ObjectionPage';

import { TRANSLATIONS } from './i18n/translations';
import { api } from './utils/api';
import { speakText, stopSpeaking } from './utils/speech';

export default function App() {
  const [page, setPage] = useState('login');
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState('light');
  const [easyMode, setEasyMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Authentication
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [notices, setNotices] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [selectedNoticeId, setSelectedNoticeId] = useState('demo-land-nh275');
  const [analysis, setAnalysis] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');

  const [chatOpen, setChatOpen] = useState(false);
  const [voiceSignal, setVoiceSignal] = useState(0);
  const [toast, setToast] = useState('');

  const [draftForm, setDraftForm] = useState({
    citizen_name: 'Ramesh Gowda',
    address: 'H.No. 14, Kallalli Village, Ramanagara Taluk, Karnataka 562159',
    notice_reference_number: 'LAQ/NH-275/CR-18/2026-27',
    property_or_survey_number: 'Sy. No. 42/1B (0.45 Acres)',
    reason_for_objection:
      'Improper classification of irrigated mulberry and coconut land as dry land; proposed alignment runs close to dwelling.',
    supporting_details:
      'Enclosed RTC / Pahani extract and borewell electricity bills showing continuous irrigated cultivation.',
    issuing_authority: 'Special Land Acquisition Officer (SLAO), NHAI & Ramanagara District',
  });

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const notifyToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  // Check whether an existing session is still valid.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const currentUser = await api.getMe();
        setUser(currentUser);
      } catch {
        api.logout();
      }
    };

    restoreSession();
  }, []);

  // Load notifications and deadlines.
  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [notList, dlList] = await Promise.all([
          api.getNotifications(),
          api.getDeadlines(),
        ]);

        setNotices(notList);
        setDeadlines(dlList);

        if (notList.length > 0) {
          const first = notList[0];

          setSelectedNoticeId(first.id);

          setAnalysis({
            notice_title: first.title?.en,
            issuing_authority: first.issuing_authority,
            notice_category: first.category,
            publication_date: first.publication_date,
            important_names_and_references: first.reference_number,
            survey_or_property_numbers: first.survey_or_property_no,
            simple_english: first.simple?.en,
            kannada_explanation: first.simple?.kn,
            hindi_explanation: first.simple?.hi,
            who_may_be_affected: first.affected?.en,
            required_actions: first.actions?.en || [],
            applicable_deadlines: `${first.deadline_date} (${first.days_remaining} days remaining)`,
            official_legal_references: first.legal_basis,
            extracted_text_preview: first.raw_excerpt,
            ai_provider_mode: 'demo-sample-record',
            uncertainty_note: 'Loaded from verified DEMO DATA sample notice.',
            _source_notice: first,
          });
        }
      } catch {
        notifyToast('Start FastAPI backend on port 8000 to load notifications.');
      }
    };

    loadInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // LOGIN
  const handleLogin = async (payload) => {
    setAuthLoading(true);
    setAuthError('');

    try {
      await api.login(payload);

      const currentUser = await api.getMe();

      setUser(currentUser);
      setPage('dashboard');

      notifyToast(`Welcome, ${currentUser.name}!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      api.logout();
      setAuthError(err.message || 'Login failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  // REGISTER
  const handleRegister = async (payload) => {
    setAuthLoading(true);
    setAuthError('');

    try {
      await api.register(payload);

      await api.login({
        mobile_number: payload.mobile_number,
        password: payload.password,
      });

      const currentUser = await api.getMe();

      setUser(currentUser);
      setPage('dashboard');

      notifyToast(`Welcome to CIVORA, ${currentUser.name}!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      api.logout();
      setAuthError(err.message || 'Registration failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    api.logout();
    setUser(null);
    setAuthError('');
    setPage('login');
    notifyToast('You have been logged out.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSpeak = (text, explicitLang = null) => {
    setIsSpeaking(true);
    speakText(text, explicitLang || lang, easyMode, () => setIsSpeaking(false));
  };

  const handleStopSpeech = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleToggleSave = async (id) => {
    try {
      const updated = await api.toggleSaveNotification(id);

      setNotices((prev) =>
        prev.map((n) => (n.id === id ? updated : n))
      );

      notifyToast(updated.is_saved ? 'Saved to Citizen Dashboard' : 'Removed from Saved');
    } catch (err) {
      notifyToast(err.message);
    }
  };

  const handleAnalyzeNotice = (notice) => {
    setSelectedNoticeId(notice.id);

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
      extracted_text_preview: notice.raw_excerpt,
      ai_provider_mode: 'demo-sample-record',
      uncertainty_note: 'Loaded from verified DEMO DATA sample notice.',
      _source_notice: notice,
    });

    setPage('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveDeadlineFromAnalysis = async (an) => {
    try {
      const dateMatch = (an.applicable_deadlines || '').match(/\d{4}-\d{2}-\d{2}/);
      const deadlineDate = dateMatch ? dateMatch[0] : '2026-12-31';

      const saved = await api.saveDeadline({
        notification_id: an._source_notice?.id || `custom-${Date.now()}`,
        title: an.notice_title || 'Uploaded Notice Deadline',
        deadline_date: deadlineDate,
        legal_basis: an.official_legal_references || 'As stated in uploaded notice',
        reminder_channel: 'Voice + SMS (7 days before)',
      });

      setDeadlines((prev) => {
        const exists = prev.some((x) => x.id === saved.id);
        return exists
          ? prev.map((x) => (x.id === saved.id ? saved : x))
          : [...prev, saved];
      });

      notifyToast('Deadline saved to Deadline Tracker.');
    } catch (err) {
      notifyToast(err.message);
    }
  };

  const handleUpdateDeadline = async (id, patch) => {
    try {
      const updated = await api.updateDeadline(id, patch);

      setDeadlines((prev) =>
        prev.map((d) => (d.id === id ? updated : d))
      );

      notifyToast('Reminder setting updated.');
    } catch (err) {
      notifyToast(err.message);
    }
  };

  const handleStartObjection = (an) => {
    setDraftForm((prev) => ({
      ...prev,
      notice_reference_number:
        an.important_names_and_references || prev.notice_reference_number,
      property_or_survey_number:
        an.survey_or_property_numbers &&
        an.survey_or_property_numbers !== 'Not found in document'
          ? an.survey_or_property_numbers
          : prev.property_or_survey_number,
      issuing_authority: an.issuing_authority || prev.issuing_authority,
    }));

    setPage('objection');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-civnavy-900 text-slate-900 dark:text-slate-100 transition-colors">

      <Navbar
        page={page}
        onNavigate={(p) => {
          setPage(p);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLogin={() => setPage('login')}
        user={user}
        onLogout={handleLogout}
        lang={lang}
        onChangeLang={(l) => {
          setLang(l);
          handleStopSpeech();
        }}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        easyMode={easyMode}
        onToggleEasyMode={() => {
          const next = !easyMode;
          setEasyMode(next);

          if (next) {
            handleSpeak(TRANSLATIONS[lang].easyStripText, lang);
          }
        }}
        isSpeaking={isSpeaking}
        onStopSpeech={handleStopSpeech}
        onSpeakGuide={() => handleSpeak(`${t.heroTitle}. ${t.heroSub}`)}
        onOpenVoiceChat={() => {
          setChatOpen(true);
          setVoiceSignal((s) => s + 1);
        }}
        t={t}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">

        {page === 'login' && (
          <LoginPage
            onLogin={handleLogin}
            onRegister={handleRegister}
            loading={authLoading}
            error={authError}
            onBack={() => setPage('landing')}
          />
        )}

        {page === 'landing' && (
          <LandingPage
            t={t}
            lang={lang}
            easyMode={easyMode}
            notices={notices}
            onNavigate={setPage}
            onSpeak={handleSpeak}
            onAnalyzeNotice={handleAnalyzeNotice}
          />
        )}

        {page === 'dashboard' && (
          <DashboardPage
            t={t}
            lang={lang}
            notices={notices}
            deadlines={deadlines}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectCategory={setCategoryFilter}
            onNavigate={setPage}
            onAnalyzeNotice={handleAnalyzeNotice}
            onSpeak={handleSpeak}
          />
        )}

        {page === 'explorer' && (
          <ExplorerPage
            t={t}
            lang={lang}
            notices={notices}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            stateFilter={stateFilter}
            setStateFilter={setStateFilter}
            districtFilter={districtFilter}
            setDistrictFilter={setDistrictFilter}
            onSpeak={handleSpeak}
            onAnalyzeNotice={handleAnalyzeNotice}
            onToggleSave={handleToggleSave}
          />
        )}

        {page === 'analyzer' && (
          <AnalyzerPage
            t={t}
            lang={lang}
            notices={notices}
            analysis={analysis}
            setAnalysis={setAnalysis}
            onSpeak={handleSpeak}
            onSaveDeadline={handleSaveDeadlineFromAnalysis}
            onStartObjection={handleStartObjection}
            notifyToast={notifyToast}
          />
        )}

        {page === 'deadlines' && (
          <DeadlinesPage
            t={t}
            deadlines={deadlines}
            onUpdateDeadline={handleUpdateDeadline}
            onSpeak={handleSpeak}
            onNavigateToObjection={(dl) => {
              setDraftForm((prev) => ({
                ...prev,
                notice_reference_number: dl.notification_id,
              }));
              setPage('objection');
            }}
          />
        )}

        {page === 'objection' && (
          <ObjectionPage
            t={t}
            lang={lang}
            draftForm={draftForm}
            setDraftForm={setDraftForm}
            notifyToast={notifyToast}
          />
        )}

      </main>

      <Footer t={t} />

      <ChatbotWidget
        open={chatOpen}
        onToggle={() => setChatOpen((o) => !o)}
        lang={lang}
        t={t}
        selectedNoticeId={selectedNoticeId}
        onSpeak={handleSpeak}
        onNavigate={(p) => setPage(p)}
        triggerVoiceSignal={voiceSignal}
      />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-white bg-civnavy-800 border border-civteal-500/40">
          {toast}
        </div>
      )}

    </div>
  );
}
