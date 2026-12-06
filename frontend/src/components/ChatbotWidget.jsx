
import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
  Square,
} from 'lucide-react';

import { api } from '../utils/api';
import {
  startVoiceRecognition,
  stopVoiceRecognition,
  stopSpeaking,
} from '../utils/speech';

const LANGUAGE_TEXT = {
  en: {
    greeting:
      'Hello! I am Civora Sahayak. You can speak to me or ask me about government notices, deadlines and applications.',
    listening: 'Listening... Please speak now.',
    processing: 'Please wait. I am finding the answer.',
    micError: 'I could not hear you. Please try again.',
    placeholder: 'Type your question here...',
    mic: 'Speak',
    stopMic: 'Stop listening',
    stopSpeech: 'Stop speaking',
    replay: 'Listen again',
    speakingOn: 'Voice replies ON',
    speakingOff: 'Voice replies OFF',
    thinking: 'Finding your answer...',
  },
  kn: {
    greeting:
      'ನಮಸ್ಕಾರ! ನಾನು ಸಿವೋರಾ ಸಹಾಯಕ. ಸರ್ಕಾರಿ ಅಧಿಸೂಚನೆಗಳು, ಕೊನೆಯ ದಿನಾಂಕಗಳು ಮತ್ತು ಅರ್ಜಿಗಳ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಬಹುದು. ನೀವು ಮಾತನಾಡಿಯೂ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು.',
    listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ... ಈಗ ಮಾತನಾಡಿ.',
    processing: 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ. ಉತ್ತರ ಹುಡುಕುತ್ತಿದ್ದೇನೆ.',
    micError: 'ನಿಮ್ಮ ಮಾತು ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.',
    placeholder: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...',
    mic: 'ಮಾತನಾಡಿ',
    stopMic: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಿ',
    stopSpeech: 'ಮಾತು ನಿಲ್ಲಿಸಿ',
    replay: 'ಮತ್ತೆ ಕೇಳಿ',
    speakingOn: 'ಧ್ವನಿ ಉತ್ತರ ON',
    speakingOff: 'ಧ್ವನಿ ಉತ್ತರ OFF',
    thinking: 'ನಿಮ್ಮ ಉತ್ತರ ಹುಡುಕುತ್ತಿದ್ದೇನೆ...',
  },
  hi: {
    greeting:
      'नमस्ते! मैं सिवोरा सहायक हूँ। आप सरकारी सूचनाओं, अंतिम तारीखों और आवेदनों के बारे में मुझसे पूछ सकते हैं। आप बोलकर भी सवाल पूछ सकते हैं।',
    listening: 'सुन रहा हूँ... अब बोलिए।',
    processing: 'कृपया प्रतीक्षा करें। मैं जवाब ढूँढ रहा हूँ।',
    micError: 'आपकी आवाज़ सुनाई नहीं दी। कृपया फिर से कोशिश करें।',
    placeholder: 'अपना सवाल यहाँ लिखें...',
    mic: 'बोलें',
    stopMic: 'सुनना बंद करें',
    stopSpeech: 'बोलना बंद करें',
    replay: 'फिर से सुनें',
    speakingOn: 'आवाज़ में जवाब ON',
    speakingOff: 'आवाज़ में जवाब OFF',
    thinking: 'आपका जवाब ढूँढ रहा हूँ...',
  },
};

export default function ChatbotWidget({
  open,
  onToggle,
  lang,
  t,
  selectedNoticeId,
  onSpeak,
  onNavigate,
  triggerVoiceSignal,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  const language = LANGUAGE_TEXT[lang] || LANGUAGE_TEXT.en;

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: 'bot',
          text: language.greeting,
        },
      ]);
    }
  }, [open, lang, messages.length]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, statusMessage]);

  // Stop microphone and speech when the chatbot closes.
  useEffect(() => {
    if (!open) {
      stopVoiceRecognition(recognitionRef.current);
      recognitionRef.current = null;
      stopSpeaking();
      setListening(false);
      setStatusMessage('');
    }

    return () => {
      stopVoiceRecognition(recognitionRef.current);
      recognitionRef.current = null;
      stopSpeaking();
    };
  }, [open]);

  useEffect(() => {
    if (triggerVoiceSignal > 0 && open) {
      handleMic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerVoiceSignal]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();

    if (!trimmed || loading) return;

    stopSpeaking();
    setInput('');
    setStatusMessage('');

    setMessages((previous) => [
      ...previous,
      { role: 'user', text: trimmed },
    ]);

    setLoading(true);

    try {
      const response = await api.chat(
        trimmed,
        lang,
        selectedNoticeId
      );

      const reply =
        response.reply || language.micError;

      setMessages((previous) => [
        ...previous,
        {
          role: 'bot',
          text: reply,
          action: response.suggested_action,
        },
      ]);

      if (autoSpeak) {
        onSpeak(response.spoken_summary || reply);
      }
    } catch (error) {
      const fallback = {
        en: 'I could not connect to the server. Please try again.',
        kn: 'ಸರ್ವರ್ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
        hi: 'सर्वर से जुड़ नहीं पाया। कृपया फिर से कोशिश करें।',
      };

      setMessages((previous) => [
        ...previous,
        {
          role: 'bot',
          text: fallback[lang] || fallback.en,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMic = () => {
    if (listening) {
      stopVoiceRecognition(recognitionRef.current);
      recognitionRef.current = null;
      setListening(false);
      setStatusMessage('');
      return;
    }

    stopSpeaking();
    setStatusMessage(language.listening);

    const recognition = startVoiceRecognition(
      lang,

      // Speech converted into text.
      (transcript) => {
        recognitionRef.current = null;
        setListening(false);
        setStatusMessage('');

        if (transcript) {
          setInput(transcript);
          sendMessage(transcript);
        } else {
          setStatusMessage(language.micError);
        }
      },

      // Microphone error.
      (error) => {
        recognitionRef.current = null;
        setListening(false);
        setStatusMessage(error || language.micError);
      },

      // Recording ended.
      () => {
        recognitionRef.current = null;
        setListening(false);
      },

      // Recording started.
      () => {
        setListening(true);
        setStatusMessage(language.listening);
      }
    );

    recognitionRef.current = recognition;

    if (!recognition) {
      setListening(false);
      setStatusMessage(language.micError);
    }
  };

  const handleReplay = (text) => {
    stopSpeaking();
    onSpeak(text);
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
  };

  return (
    <>
      <button
        onClick={onToggle}
        aria-label={t.assistantBtn}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-5 py-3 rounded-full shadow-xl bg-gradient-to-r from-civnavy-800 to-civteal-600 text-white font-semibold text-sm hover:scale-105 transition"
      >
        <Mic className="w-5 h-5" />
        <span>{t.assistantBtn}</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[92vw] max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-civnavy-800 flex flex-col overflow-hidden max-h-[80vh]">

          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-civnavy-800 to-civteal-600 text-white flex items-center justify-between">
            <div>
              <div className="font-bold text-sm">
                {t.assistantTitle}
              </div>
              <div className="text-xs text-teal-100">
                {t.assistantSub}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoSpeak((value) => !value)}
                className="p-2 rounded-lg bg-white/15 hover:bg-white/25"
                title={autoSpeak ? language.speakingOn : language.speakingOff}
                aria-label="Toggle voice replies"
              >
                {autoSpeak ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </button>

              <button
                onClick={handleStopSpeaking}
                className="p-2 rounded-lg bg-white/15 hover:bg-white/25"
                title={language.stopSpeech}
                aria-label={language.stopSpeech}
              >
                <Square className="w-4 h-4" />
              </button>

              <button
                onClick={onToggle}
                className="p-2 rounded-lg hover:bg-white/20"
                aria-label="Close chatbot"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Suggested questions */}
          <div className="p-2.5 bg-slate-50 dark:bg-civnavy-900 border-b border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5">
            {[t.qRoad, t.qDeadline, t.qObjection]
              .filter(Boolean)
              .map((question) => (
                <button
                  key={question}
                  onClick={() => sendMessage(question)}
                  disabled={loading}
                  className="px-3 py-2 rounded-full text-xs font-medium bg-white dark:bg-civnavy-800 border border-slate-200 dark:border-slate-700 hover:border-civteal-500 transition"
                >
                  {question}
                </button>
              ))}
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[220px]">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-civteal-600 text-white'
                      : 'bg-slate-100 dark:bg-civnavy-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-wrap">
                    {message.text}
                  </p>

                  {message.role === 'bot' && (
                    <div className="flex flex-wrap items-center gap-3 mt-3">

                      <button
                        onClick={() => handleReplay(message.text)}
                        className="text-xs font-bold text-civteal-600 dark:text-civteal-400 hover:underline inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-4 h-4" />
                        {language.replay}
                      </button>

                      {message.action &&
                        [
                          'explorer',
                          'analyzer',
                          'deadlines',
                          'objection',
                        ].includes(message.action) && (
                          <button
                            onClick={() => onNavigate(message.action)}
                            className="text-xs font-bold text-civnavy-700 dark:text-teal-300 hover:underline"
                          >
                            Open →
                          </button>
                        )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="text-sm text-slate-500 dark:text-slate-400 italic">
                {language.thinking}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Voice status */}
          {(listening || statusMessage) && (
            <div
              role="status"
              aria-live="polite"
              className={`px-4 py-3 text-center text-sm font-semibold border-t ${
                listening
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-teal-50 text-teal-800 border-teal-200'
              }`}
            >
              {listening && (
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
                  {language.listening}
                </span>
              )}

              {!listening && statusMessage}
            </div>
          )}

          {/* Input area */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700">

            <div className="flex items-center gap-2">

              <button
                onClick={handleMic}
                disabled={loading}
                className={`min-w-[58px] h-14 shrink-0 rounded-2xl flex flex-col items-center justify-center text-white transition ${
                  listening
                    ? 'bg-rose-600 animate-pulse'
                    : 'bg-civteal-600 hover:bg-civteal-700'
                } disabled:opacity-50`}
                aria-label={listening ? language.stopMic : language.mic}
                title={listening ? language.stopMic : language.mic}
              >
                {listening ? (
                  <MicOff className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}

                <span className="text-[10px] font-bold mt-1">
                  {listening ? 'STOP' : language.mic}
                </span>
              </button>

              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) =>
                  event.key === 'Enter' && sendMessage()
                }
                placeholder={language.placeholder}
                aria-label={language.placeholder}
                className="min-w-0 flex-1 px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-civteal-500"
              />

              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="w-12 h-12 shrink-0 rounded-xl bg-civnavy-800 hover:bg-civnavy-700 text-white flex items-center justify-center disabled:opacity-40"
                aria-label={t.sendBtn}
              >
                <Send className="w-5 h-5" />
              </button>

            </div>

            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-2">
              {lang === 'kn'
                ? 'ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿ ಮಾತನಾಡಿ'
                : lang === 'hi'
                  ? 'माइक दबाकर बोलें'
                  : 'Tap the microphone and speak your question'}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
