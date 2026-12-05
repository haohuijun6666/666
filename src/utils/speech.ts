import { SpeechAccent, SpeechRate } from '../types';

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

function pickBestVoice(accent: SpeechAccent): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase());
  if (exact) return exact;

  const prefix = accent.split('-')[0].toLowerCase();
  const region = accent.split('-')[1]?.toLowerCase() ?? '';
  const regionMatch = voices.find(
    (v) => v.lang.toLowerCase().startsWith(prefix) && v.lang.toLowerCase().includes(region)
  );
  if (regionMatch) return regionMatch;

  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  accent: SpeechAccent = 'en-US',
  rate: SpeechRate = 1.0,
  options?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported() || !text.trim()) {
    options?.onError?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = accent;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = pickBestVoice(accent);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onError?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onError?.();
  }
}
