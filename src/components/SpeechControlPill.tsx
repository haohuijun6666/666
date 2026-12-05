import React from 'react';
import { Volume2 } from 'lucide-react';
import { SpeechAccent, SpeechRate } from '../types';

interface SpeechControlPillProps {
  accent: SpeechAccent;
  rate: SpeechRate;
  onChangeAccent: (accent: SpeechAccent) => void;
  onChangeRate: (rate: SpeechRate) => void;
}

const RATES: SpeechRate[] = [0.75, 1.0, 1.25];

export const SpeechControlPill: React.FC<SpeechControlPillProps> = ({
  accent,
  rate,
  onChangeAccent,
  onChangeRate
}) => {
  const cycleRate = () => {
    const idx = RATES.indexOf(rate);
    const next = RATES[(idx + 1) % RATES.length];
    onChangeRate(next);
  };

  const toggleAccent = () => {
    onChangeAccent(accent === 'en-US' ? 'en-GB' : 'en-US');
  };

  return (
    <div className="flex items-center gap-1.5 rounded-full bg-slate-100 p-1 text-xs font-medium text-slate-700">
      <button
        type="button"
        onClick={toggleAccent}
        className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-sm transition active:scale-95"
        aria-label="切换美音或英音"
      >
        <Volume2 className="h-3.5 w-3.5 text-indigo-600" />
        <span>{accent === 'en-US' ? '美音' : '英音'}</span>
      </button>
      <button
        type="button"
        onClick={cycleRate}
        className="rounded-full px-2 py-1 text-slate-600 transition hover:bg-white/70 active:scale-95"
        aria-label="切换朗读语速"
      >
        {rate === 1 ? '1.0x' : `${rate}x`}
      </button>
    </div>
  );
};
