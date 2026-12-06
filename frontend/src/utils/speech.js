
const LANG_LOCALE = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
};

// Check whether the browser supports speech recognition.
export function isVoiceRecognitionSupported() {
  return (
    typeof window !== 'undefined' &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

// Select the best available voice for the chosen language.
function getLanguageVoice(lang) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  const locale = LANG_LOCALE[lang] || LANG_LOCALE.en;
  const languageCode = lang || 'en';

  return (
    voices.find((voice) => voice.lang.toLowerCase() === locale.toLowerCase()) ||
    voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(`${languageCode}-`)
    ) ||
    voices.find((voice) => voice.lang.toLowerCase().includes('-in')) ||
    null
  );
}

// Speak a message in the selected language.
export function speakText(text, lang = 'en', slow = false, onEnd = null) {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    !text
  ) {
    if (onEnd) onEnd();
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = LANG_LOCALE[lang] || LANG_LOCALE.en;
  utterance.rate = slow ? 0.82 : 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voice = getLanguageVoice(lang);
  if (voice) utterance.voice = voice;

  utterance.onend = () => {
    if (onEnd) onEnd();
  };

  utterance.onerror = () => {
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);

  return true;
}

// Stop any currently speaking response.
export function stopSpeaking() {
  if (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window
  ) {
    window.speechSynthesis.cancel();
  }
}

// Stop an active microphone recording.
export function stopVoiceRecognition(recognition) {
  if (!recognition) return;

  try {
    recognition.stop();
  } catch {
    // Recording may already have stopped.
  }
}

// Start microphone speech recognition.
export function startVoiceRecognition(
  lang = 'en',
  onResult,
  onError,
  onEnd,
  onStart
) {
  if (typeof window === 'undefined') {
    if (onError) onError('Browser environment is unavailable.');
    return null;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (
      onError
    ) {
      onError(
        'Speech recognition is not supported. Please use Google Chrome or Microsoft Edge.'
      );
    }
    return null;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = LANG_LOCALE[lang] || LANG_LOCALE.en;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    const transcript =
      event.results?.[0]?.[0]?.transcript?.trim() || '';

    if (onResult) onResult(transcript);
  };

  recognition.onerror = (event) => {
    const errorMessages = {
      'not-allowed': 'Microphone permission denied. Please allow microphone access.',
      'no-speech': 'No speech detected. Please try speaking again.',
      'audio-capture': 'No microphone was detected.',
      network: 'Speech recognition network error. Please try again.',
      aborted: 'Voice recording was stopped.',
    };

    if (onError) {
      onError(
        errorMessages[event.error] ||
          `Microphone error: ${event.error || 'Unknown error'}`
      );
    }
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
    return recognition;
  } catch (error) {
    if (onError) {
      onError(error.message || 'Could not start microphone.');
    }
    return null;
  }
}
