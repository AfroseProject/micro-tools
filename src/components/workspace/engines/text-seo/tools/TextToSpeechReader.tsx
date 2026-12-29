'use client';

import { useState, useEffect } from 'react';
import { Volume2, Square, ShieldCheck, AlertTriangle } from 'lucide-react';

// #92 Text to Speech (TTS) — Local-Only OS Voices (TC-QT-04)
export default function TextToSpeechReader() {
  const [text, setText] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [localVoices, setLocalVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const refreshVoices = () => {
      const strictlyLocal = window.speechSynthesis
        .getVoices()
        .filter((v) => v.localService === true);
      setLocalVoices(strictlyLocal);
      if (strictlyLocal.length > 0) {
        setSelectedVoiceUri((prev) =>
          strictlyLocal.some((v) => v.voiceURI === prev) ? prev : strictlyLocal[0].voiceURI
        );
      } else {
        setSelectedVoiceUri('');
      }
    };

    refreshVoices();
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', refreshVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = () => {
    if (
      !text.trim() ||
      localVoices.length === 0 ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    const chosen =
      localVoices.find((v) => v.voiceURI === selectedVoiceUri) || localVoices[0];
    if (!chosen || chosen.localService !== true) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = chosen;
    utter.lang = chosen.lang;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 text-xs text-emerald-200">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          <strong>Zero-Egress Voice Filter Active:</strong> Only OS voices marked{' '}
          <code>localService === true</code> are loaded. Cloud and remote browser voices are
          blocked.
        </span>
      </div>

      {localVoices.length === 0 ? (
        <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            No offline OS voices (<code>localService === true</code>) were detected in this
            browser. To uphold our zero-upload guarantee, remote cloud voices are disabled.
            Install an offline speech voice in Windows/macOS settings to enable local playback.
          </span>
        </div>
      ) : (
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">
            Verified Local OS Voice ({localVoices.length} available offline)
          </label>
          <select
            value={selectedVoiceUri}
            onChange={(e) => setSelectedVoiceUri(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
          >
            {localVoices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}) — Local
              </option>
            ))}
          </select>
        </div>
      )}

      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type text to read aloud using a verified on-device OS voice..."
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm text-foreground focus:outline-none"
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Speed: {rate.toFixed(1)}x</label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Pitch: {pitch.toFixed(1)}</label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSpeak}
          disabled={localVoices.length === 0 || !text.trim()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition"
        >
          <Volume2 className="w-4 h-4" /> {speaking ? 'Restart Speech' : 'Read Aloud (Local)'}
        </button>
        <button
          type="button"
          onClick={handleStop}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-muted-foreground transition"
        >
          <Square className="w-3.5 h-3.5" /> Stop
        </button>
      </div>
    </div>
  );
}
