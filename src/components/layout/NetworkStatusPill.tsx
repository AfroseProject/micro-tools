'use client';

import { useState, useEffect } from 'react';
import { WifiOff, Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function NetworkStatusPill() {
  const [isOnline, setIsOnline] = useState(true);
  const [swReady, setSwReady] = useState(false);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => setSwReady(true))
        .catch(() => setSwReady(false));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    };
  }, []);

  const triggerInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallEvent(null);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {installEvent && (
        <button
          type="button"
          onClick={triggerInstall}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
          title="Install QuickTools as an offline desktop or mobile app"
        >
          <Download className="w-3.5 h-3.5" /> Install App
        </button>
      )}

      {!isOnline ? (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 text-cyan-300 text-xs font-mono"
          title="Your device is offline — QuickTools continues running locally"
        >
          <WifiOff className="w-3.5 h-3.5 animate-pulse" />
          <span>Airplane Mode • Active</span>
        </span>
      ) : (
        <span
          className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border bg-surface-subtle/80 text-muted-foreground text-[11px] font-mono"
          title={
            swReady
              ? 'Offline Service Worker active — visited tools work with Wi-Fi off'
              : 'All tools execute locally inside your browser'
          }
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span>{swReady ? 'Offline Ready' : '0 Bytes Uploaded'}</span>
        </span>
      )}
    </div>
  );
}