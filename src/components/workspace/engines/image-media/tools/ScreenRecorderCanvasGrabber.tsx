'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Square, Video } from 'lucide-react';
import { downloadBlob, useObjectUrl } from '../shared';

export default function ScreenRecorderCanvasGrabber() {
  const [isRec, setIsRec] = useState(false);
  const [recWithMic, setRecWithMic] = useState(false);
  const { url: recBlobUrl, setFromBlob: setRecBlob } = useObjectUrl();
  const [error, setError] = useState<string | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    setError(null);
    setRecBlob(null);
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      const tracks = [...displayStream.getTracks()];
      if (recWithMic) {
        try {
          const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
          tracks.push(...mic.getAudioTracks());
        } catch {
          // Continue without mic if denied
        }
      }
      const combined = new MediaStream(tracks);
      streamRef.current = combined;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = combined;
        videoPreviewRef.current.play().catch(() => {});
      }

      const recorder = new MediaRecorder(combined, { mimeType: 'video/webm' });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecBlob(blob);
        combined.getTracks().forEach((t) => t.stop());
        setIsRec(false);
      };
      mediaRecRef.current = recorder;
      recorder.start();
      setIsRec(true);
    } catch {
      setError('Screen capture was cancelled or denied by browser permissions.');
    }
  };

  const stopRecording = () => {
    mediaRecRef.current?.stop();
  };

  const grabStillFrame = () => {
    const vid = videoPreviewRef.current;
    if (!vid || vid.videoWidth === 0) return;
    const c = document.createElement('canvas');
    c.width = vid.videoWidth;
    c.height = vid.videoHeight;
    c.getContext('2d')?.drawImage(vid, 0, 0);
    c.toBlob((b) => b && downloadBlob(b, 'screen-grab.png'), 'image/png');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-muted-foreground">
          <input
            type="checkbox"
            checked={recWithMic}
            onChange={(e) => setRecWithMic(e.target.checked)}
            disabled={isRec}
            className="accent-indigo-500"
          />
          Include Microphone Audio
        </label>
        {!isRec ? (
          <button
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white"
          >
            <Video className="w-4 h-4" /> Start Screen Recording
          </button>
        ) : (
          <>
            <button
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 font-semibold text-white"
            >
              <Square className="w-3.5 h-3.5" /> Stop Recording
            </button>
            <button
              onClick={grabStillFrame}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-hover border border-border-strong font-semibold text-foreground"
            >
              <Camera className="w-4 h-4" /> Grab Screenshot PNG
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <video
        ref={videoPreviewRef}
        muted
        autoPlay
        playsInline
        className={`w-full max-h-72 rounded-2xl border border-border bg-surface-subtle ${
          isRec ? 'block' : 'hidden'
        }`}
      />

      {recBlobUrl && (
        <div className="space-y-3">
          <video src={recBlobUrl} controls className="w-full max-h-80 rounded-2xl border border-border" />
          <a
            href={recBlobUrl}
            download="screen-recording.webm"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Recording (.webm)
          </a>
        </div>
      )}
    </div>
  );
}
