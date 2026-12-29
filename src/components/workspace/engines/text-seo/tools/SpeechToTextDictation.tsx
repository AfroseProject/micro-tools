'use client';

import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, ShieldCheck, AlertTriangle } from 'lucide-react';
import { CopyBtn, useCopyFlag } from '../shared';

interface SpeechRecognitionResultItem {
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultItem;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  processLocally?: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

// #93 Speech to Text Dictation — Strict On-Device Only (TC-QT-03)
export default function SpeechToTextDictation() {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const [supportsLocalStt, setSupportsLocalStt] = useState<boolean | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const { copied, copyText } = useCopyFlag();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSupportsLocalStt(false);
      return;
    }
    try {
      const probe = new SpeechRec();
      setSupportsLocalStt('processLocally' in probe);
    } catch {
      setSupportsLocalStt(false);
    }

    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec || !supportsLocalStt) {
      setSttError(
        'Blocked by Zero-Egress Policy: this browser does not support on-device SpeechRecognition.processLocally = true. Cloud audio recognition is permanently disabled.'
      );
      return;
    }

    setSttError(null);
    const rec = new SpeechRec();
    rec.processLocally = true;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      let transcript = '';
      for (let i = 0; i < e.results.length; i++) {
        transcript += `${e.results[i][0].transcript} `;
      }
      setText(transcript.trim());
    };
    rec.onerror = (e) => {
      setSttError(
        `On-device recognition error (${e.error}). Ensure your browser offline speech pack is installed.`
      );
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 text-xs text-emerald-200">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          <strong>Zero-Egress Dictation Guard:</strong> Cloud-backed Web Speech API is disabled.
          Dictation runs exclusively when the browser supports local on-device{' '}
          <code>SpeechRecognition.processLocally = true</code>.
        </span>
      </div>

      {supportsLocalStt === false && (
        <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs p-4 rounded-2xl">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>On-Device Speech Unavailable in This Browser:</strong> Standard Web Speech
            recognition streams microphone audio to external vendor servers, so it is blocked
            here to keep your <code>0 Bytes Uploaded</code> guarantee intact. Use Chrome/Edge
            139+ with an offline language pack installed, or type/paste notes manually below.
          </span>
        </div>
      )}

      {sttError && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs p-3 rounded-xl">
          {sttError}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={toggleListening}
          disabled={!supportsLocalStt}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition disabled:opacity-50 ${
            listening ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-600 hover:bg-indigo-500'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          {listening ? 'Stop On-Device Dictation' : 'Start On-Device Dictation'}
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(text)} />
      </div>
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="On-device transcript (or manual notes) will appear here..."
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm text-foreground focus:outline-none"
      />
    </div>
  );
}
