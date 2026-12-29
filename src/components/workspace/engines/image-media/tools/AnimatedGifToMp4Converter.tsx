'use client';

import { useEffect, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { loadImageElement } from '../shared';

export default function AnimatedGifToMp4Converter() {
  const [frames, setFrames] = useState<File[]>([]);
  const [frameDurationMs, setFrameDurationMs] = useState(500);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [recordingFrames, setRecordingFrames] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const exportVideo = async () => {
    if (frames.length === 0) return;
    if (typeof MediaRecorder === 'undefined') {
      setError('MediaRecorder API is not supported in this browser.');
      return;
    }
    setRecordingFrames(true);
    setError(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    const frameUrls = frames.map((f) => URL.createObjectURL(f));
    try {
      const loadedImgs = await Promise.all(frameUrls.map((u) => loadImageElement(u)));
      const c = document.createElement('canvas');
      c.width = loadedImgs[0].naturalWidth;
      c.height = loadedImgs[0].naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const mime = MediaRecorder.isTypeSupported('video/mp4')
        ? 'video/mp4'
        : 'video/webm;codecs=vp9';
      const stream = c.captureStream(30);
      const rec = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported(mime) ? mime : 'video/webm',
      });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const finished = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: rec.mimeType || 'video/webm' }));
      });

      rec.start();
      for (const img of loadedImgs) {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        await new Promise((r) => setTimeout(r, frameDurationMs));
      }
      rec.stop();
      const blob = await finished;
      setVideoUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to encode video clip.');
    } finally {
      frameUrls.forEach((u) => URL.revokeObjectURL(u));
      setRecordingFrames(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-8 cursor-pointer bg-surface-subtle/60 text-center">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">
          Upload GIF or Multiple Image Frames ({frames.length} selected)
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFrames(Array.from(e.target.files || []))}
          className="hidden"
        />
      </label>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2 text-muted-foreground">
          Frame Hold: {frameDurationMs} ms
          <input
            type="range"
            min={100}
            max={2000}
            step={100}
            value={frameDurationMs}
            onChange={(e) => setFrameDurationMs(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
        <button
          onClick={exportVideo}
          disabled={recordingFrames || frames.length === 0}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          {recordingFrames ? 'Encoding Video...' : 'Render Video Clip'}
        </button>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      {videoUrl && (
        <div className="space-y-3">
          <video src={videoUrl} controls className="w-full max-h-72 rounded-2xl border border-border" />
          <a
            href={videoUrl}
            download="animation-clip.webm"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Video Clip
          </a>
        </div>
      )}
    </div>
  );
}
