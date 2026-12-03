'use client';

import { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  ThumbsUp,
  Trash2,
  WifiOff,
  Globe,
  ShieldCheck,
} from 'lucide-react';

interface LocalComment {
  id: string;
  author: string;
  body: string;
  createdAt: number;
  likes: number;
}

const COMMENTS_STORAGE_KEY = 'qt_tool_comments_v1';

const GISCUS_REPO = process.env.NEXT_PUBLIC_GISCUS_REPO || '';
const GISCUS_REPO_ID = process.env.NEXT_PUBLIC_GISCUS_REPO_ID || '';
const GISCUS_CATEGORY = process.env.NEXT_PUBLIC_GISCUS_CATEGORY || 'General';
const GISCUS_CATEGORY_ID = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '';
const HAS_GISCUS = Boolean(GISCUS_REPO && GISCUS_REPO_ID && GISCUS_CATEGORY_ID);

function readAllComments(): Record<string, LocalComment[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, LocalComment[]>)
      : {};
  } catch {
    return {};
  }
}

function saveToolComments(slug: string, list: LocalComment[]) {
  if (typeof window === 'undefined') return;
  try {
    const all = readAllComments();
    if (list.length === 0) {
      delete all[slug];
    } else {
      all[slug] = list.slice(0, 50);
    }
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota limits
  }
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ToolComments({
  slug,
  toolName,
}: {
  slug: string;
  toolName: string;
}) {
  const [isOnline, setIsOnline] = useState(true);
  const [giscusOpen, setGiscusOpen] = useState(false);
  const giscusHostRef = useRef<HTMLDivElement | null>(null);

  // Local fallback notes / feedback state
  const [comments, setComments] = useState<LocalComment[]>([]);
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const all = readAllComments();
    setComments(all[slug] || []);
    setGiscusOpen(false);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [slug]);

  useEffect(() => {
    if (!HAS_GISCUS || !giscusOpen || !isOnline || !giscusHostRef.current) return;

    const container = giscusHostRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', GISCUS_REPO);
    script.setAttribute('data-repo-id', GISCUS_REPO_ID);
    script.setAttribute('data-category', GISCUS_CATEGORY);
    script.setAttribute('data-category-id', GISCUS_CATEGORY_ID);
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', 'transparent_dark');
    script.setAttribute('data-lang', 'en');
    container.appendChild(script);
  }, [slug, giscusOpen, isOnline]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBody = body.trim();
    if (!cleanBody) return;

    const next: LocalComment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: author.trim() || 'Anonymous',
      body: cleanBody,
      createdAt: Date.now(),
      likes: 0,
    };

    const updated = [next, ...comments];
    setComments(updated);
    saveToolComments(slug, updated);
    setBody('');
  };

  const handleLike = (id: string) => {
    const updated = comments.map((c) =>
      c.id === id ? { ...c, likes: c.likes + 1 } : c
    );
    setComments(updated);
    saveToolComments(slug, updated);
  };

  const handleDelete = (id: string) => {
    const updated = comments.filter((c) => c.id !== id);
    setComments(updated);
    saveToolComments(slug, updated);
  };

  return (
    <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Community Discussion &amp; Feedback
          </h2>
          {!HAS_GISCUS && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
              {comments.length} {comments.length === 1 ? 'Note' : 'Notes'}
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          {HAS_GISCUS ? (
            <>
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              Powered by GitHub Discussions (On-Demand)
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Saved Locally (Connect Giscus for Global Comments)
            </>
          )}
        </span>
      </div>

      {HAS_GISCUS ? (
        !isOnline ? (
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
            <WifiOff className="w-5 h-5 text-cyan-400 mx-auto" />
            <p className="text-xs text-slate-300 font-semibold">
              You are in Airplane Mode
            </p>
            <p className="text-[11px] text-slate-500">
              {toolName} keeps working offline. Community comments will load automatically once you reconnect.
            </p>
          </div>
        ) : !giscusOpen ? (
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-sm font-bold text-white">
                Have a tip, bug report, or feature idea for {toolName}?
              </div>
              <p className="text-xs text-slate-400">
                Comments are loaded on-demand so zero third-party scripts run while you use the tool.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGiscusOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shrink-0 transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Load Community Discussion
            </button>
          </div>
        ) : (
          <div ref={giscusHostRef} className="min-h-[200px]" />
        )
      ) : (
        <div className="space-y-5">
          <form onSubmit={handleAddComment} className="space-y-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={40}
                placeholder="Your name (optional)"
                className="bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <div className="sm:col-span-2 flex gap-2">
                <input
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={500}
                  placeholder={`Share tips, presets, or feedback for ${toolName}...`}
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!body.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-semibold text-white shrink-0 transition"
                >
                  <Send className="w-3.5 h-3.5" /> Post
                </button>
              </div>
            </div>
          </form>

          {comments.length === 0 ? (
            <div className="bg-slate-950/60 border border-dashed border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-500">
              No notes yet for {toolName}. Start the conversation above—or add your Giscus IDs in Vercel to enable live multi-user comments across all tools.
            </div>
          ) : (
            <div className="space-y-2.5">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{c.author}</span>
                      <span className="text-[11px] text-slate-500">
                        {formatDate(c.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLike(c.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-indigo-300 transition"
                      >
                        <ThumbsUp className="w-3 h-3" /> {c.likes}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition"
                        title="Delete comment"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {c.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}