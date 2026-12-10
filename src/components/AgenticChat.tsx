'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TOOLS, type MicroTool } from '@/config/tools';
import { recordToolEvent } from '@/lib/toolAnalytics';
import {
  Bot,
  Send,
  X,
  Sparkles,
  ArrowRight,
  RotateCcw,
  MessageSquare,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'agent' | 'user';
  text: string;
  workflow?: boolean;
  tools?: MicroTool[];
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'at', 'is', 'are', 'and', 'or',
  'with', 'my', 'me', 'i', 'need', 'want', 'how', 'can', 'do', 'tool', 'tools',
  'please', 'help', 'using', 'use', 'from', 'into', 'make', 'get', 'find', 'best',
]);

// Domain intent expansion so natural language maps accurately across 100 -> 300 tools
const SYNONYMS: Record<string, string[]> = {
  combine: ['merge', 'merger', 'join', 'sprite'],
  join: ['merge', 'merger'],
  split: ['splitter', 'extract', 'separate', 'pages'],
  shrink: ['compress', 'compressor', 'minify', 'webp', 'optimize'],
  smaller: ['compress', 'compressor', 'minify', 'webp'],
  reduce: ['compress', 'compressor', 'minify', 'optimize'],
  photo: ['image', 'jpg', 'png', 'webp', 'exif', 'watermark'],
  picture: ['image', 'jpg', 'png', 'webp', 'meme', 'crop'],
  screenshot: ['blur', 'censor', 'redact', 'image', 'screen'],
  hide: ['redact', 'redactor', 'blur', 'censor', 'encrypt'],
  blackout: ['redactor', 'redact', 'censor', 'blur'],
  gps: ['exif', 'metadata', 'remover'],
  location: ['exif', 'metadata'],
  cutout: ['background', 'remover'],
  transparent: ['background', 'remover', 'png'],
  bill: ['invoice', 'invoices', 'receipt'],
  receipt: ['invoices', 'invoice'],
  award: ['certificates', 'certificate', 'bulk'],
  diploma: ['certificates', 'certificate'],
  record: ['screen', 'recorder', 'dictation', 'speech'],
  voice: ['speech', 'tts', 'dictation', 'audio'],
  speak: ['speech', 'tts', 'reader'],
  read: ['tts', 'speech', 'extract', 'reader', 'scanner'],
  scan: ['qr', 'reader', 'scanner'],
  secret: ['aes', 'encryptor', 'password', 'bcrypt', 'rsa', 'hmac'],
  lock: ['password', 'protector', 'aes', 'encryptor'],
  secure: ['password', 'aes', 'bcrypt', 'rsa', 'sha', 'strength'],
  crack: ['strength', 'meter', 'audit'],
  token: ['jwt', 'decoder', 'hmac'],
  api: ['curl', 'json', 'jwt', 'graphql', 'xml', 'yaml'],
  query: ['sql', 'graphql', 'regex'],
  schedule: ['crontab', 'cron'],
  compare: ['diff', 'checker'],
  difference: ['diff', 'checker'],
  network: ['ip', 'subnet', 'cidr'],
  linux: ['chmod', 'permissions', 'htpasswd', 'nginx', 'htaccess'],
  server: ['nginx', 'htaccess', 'htpasswd'],
  money: ['compound', 'roi', 'salary', 'tax', 'mortgage', 'runway', 'dividend'],
  emi: ['mortgage', 'loan'],
  startup: ['runway', 'burn', 'saas', 'ltv', 'cac', 'break-even'],
  profit: ['roi', 'break-even', 'crypto', 'dca', 'affiliate'],
  gst: ['vat', 'sales', 'tax'],
  fee: ['paypal', 'stripe', 'fee'],
  seo: ['meta', 'opengraph', 'robots', 'sitemap', 'slug', 'word'],
  social: ['opengraph', 'meta', 'meme', 'resizer'],
  url: ['slug', 'permalink', 'url', 'sitemap', 'qr'],
  link: ['url', 'domain', 'slug', 'qr'],
  clean: ['duplicate', 'remover', 'optimizer', 'exif'],
  sort: ['duplicate', 'sorter'],
  design: ['glassmorphism', 'neumorphism', 'mesh', 'gradient', 'shadow', 'flexbox', 'palette'],
  color: ['palette', 'mesh', 'gradient'],
  shop: ['barcode', 'qr', 'invoice', 'vat'],
};

interface IndexedTool {
  tool: MicroTool;
  nameTokens: Set<string>;
  bodyTokens: Set<string>;
  haystack: string;
}

let cachedIndex: IndexedTool[] | null = null;
let cachedLength = 0;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function getToolIndex(): IndexedTool[] {
  if (cachedIndex && cachedLength === TOOLS.length) return cachedIndex;
  cachedLength = TOOLS.length;
  cachedIndex = TOOLS.map((tool) => {
    const nameTokens = new Set(tokenize(`${tool.name} ${tool.slug}`));
    const bodyTokens = new Set(tokenize(`${tool.category} ${tool.description} ${tool.tech}`));
    const haystack = `${tool.name} ${tool.description} ${tool.category} ${tool.tech} ${tool.slug}`.toLowerCase();
    return { tool, nameTokens, bodyTokens, haystack };
  });
  return cachedIndex;
}

function expandTokens(rawTokens: string[]): { primary: string[]; expanded: string[] } {
  const expanded = new Set<string>();
  for (const tok of rawTokens) {
    expanded.add(tok);
    if (SYNONYMS[tok]) {
      SYNONYMS[tok].forEach((s) => expanded.add(s));
    }
    // Simple singular stem (e.g., pdfs -> pdf, images -> image)
    if (tok.endsWith('s') && tok.length > 3) {
      const stem = tok.slice(0, -1);
      expanded.add(stem);
      if (SYNONYMS[stem]) SYNONYMS[stem].forEach((s) => expanded.add(s));
    }
  }
  return { primary: rawTokens, expanded: Array.from(expanded) };
}

function rankToolsForClause(clause: string, limit: number): Array<{ tool: MicroTool; score: number }> {
  const index = getToolIndex();
  const rawTokens = tokenize(clause);
  if (rawTokens.length === 0) return [];

  const { primary, expanded } = expandTokens(rawTokens);
  const lowerClause = clause.toLowerCase().trim();

  const scored: Array<{ tool: MicroTool; score: number }> = [];

  for (const entry of index) {
    let score = 0;
    if (entry.tool.name.toLowerCase().includes(lowerClause) && lowerClause.length >= 3) {
      score += 18;
    }

    for (const tok of primary) {
      if (entry.nameTokens.has(tok)) score += 9;
      else if (entry.bodyTokens.has(tok)) score += 5;
      else if (entry.haystack.includes(tok) && tok.length >= 3) score += 3;
    }

    for (const syn of expanded) {
      if (primary.includes(syn)) continue;
      if (entry.nameTokens.has(syn)) score += 4.5;
      else if (entry.bodyTokens.has(syn)) score += 2.5;
    }

    if (score > 0) {
      scored.push({ tool: entry.tool, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

function runAgenticSearch(prompt: string): { text: string; tools: MicroTool[]; workflow: boolean } {
  const cleaned = prompt.trim();
  // Detect multi-step workflow connectors ("and then", "then", "also", "plus", "after that")
  const clauses = cleaned
    .split(/\b(?:and then|then|after that|plus|also)\b|,|\band\b/i)
    .map((c) => c.trim())
    .filter((c) => tokenize(c).length >= 2);

  if (clauses.length >= 2) {
    const pipeline: MicroTool[] = [];
    const seen = new Set<string>();
    for (const clause of clauses.slice(0, 4)) {
      const top = rankToolsForClause(clause, 2).find((item) => !seen.has(item.tool.slug));
      if (top && top.score >= 5) {
        seen.add(top.tool.slug);
        pipeline.push(top.tool);
      }
    }
    if (pipeline.length >= 2) {
      return {
        workflow: true,
        tools: pipeline,
        text: `I detected a ${pipeline.length}-step task. Run these browser-local tools in sequence:`,
      };
    }
  }

  const matches = rankToolsForClause(cleaned, 4);
  if (matches.length === 0) {
    return {
      workflow: false,
      tools: [],
      text: `I couldn't find an exact match across our ${TOOLS.length} tools. Try describing the file type or action—like "merge PDF", "decode JWT", "compress PNG", "calculate GST", or "generate QR code".`,
    };
  }

  return {
    workflow: false,
    tools: matches.map((m) => m.tool),
    text:
      matches.length === 1
        ? 'Here is the exact tool for your task:'
        : `I found ${matches.length} matching tools from our ${TOOLS.length}-tool catalog:`,
  };
}

const STARTER_PROMPTS = [
  'Strip GPS from photos & convert to WEBP',
  'Merge contracts and add page numbers',
  'Decode a JWT & format JSON payload',
  'Create a QR code and shop barcode',
];

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'agent',
  text: `Tell me what you're trying to do in plain English. I'll scan all ${TOOLS.length} local tools instantly and pick the exact tool—or multi-step workflow—for you.`,
};

let chatMsgSeq = 0;
function nextChatId(prefix: 'u' | 'a'): string {
  chatMsgSeq += 1;
  return `${prefix}-${chatMsgSeq}`;
}

export default function AgenticChat({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const submitPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: nextChatId('u'),
      role: 'user',
      text: trimmed,
    };

    const result = runAgenticSearch(trimmed);
    const agentMsg: ChatMessage = {
      id: nextChatId('a'),
      role: 'agent',
      text: result.text,
      tools: result.tools,
      workflow: result.workflow,
    };

    setMessages((prev) => [...prev, userMsg, agentMsg]);
    setInput('');
  };

  const launchTool = (slug: string) => {
    recordToolEvent(slug, 'clicks');
    onOpenChange(false);
    router.push(`/tools/${slug}`);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-2xl shadow-indigo-950/80 border border-indigo-400/40 transition hover:scale-[1.02]"
        >
          <Bot className="w-4 h-4" />
          <span>Workflow Finder</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {/* Local Command & Workflow Finder Drawer */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[420px] max-h-[82vh] bg-slate-900 border border-slate-700/90 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  Instant Local Command &amp; Workflow Finder
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                    Local
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  &lt;5 ms client-side fuzzy index • {TOOLS.length} tools indexed
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([WELCOME_MSG])}
                title="Reset chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                title="Close chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.tools && msg.tools.length > 0 && (
                  <div className="w-full space-y-2">
                    {msg.tools.map((tool, idx) => (
                      <button
                        key={tool.slug}
                        type="button"
                        onClick={() => launchTool(tool.slug)}
                        className="w-full text-left group bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/60 rounded-2xl p-3 flex items-center justify-between gap-3 transition"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            {msg.workflow && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold">
                                Step {idx + 1}
                              </span>
                            )}
                            <span className="text-xs font-bold text-white group-hover:text-indigo-300 truncate">
                              {tool.name}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {tool.description}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {tool.category} • {tool.tech}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-indigo-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="space-y-2 pt-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Try asking:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => submitPrompt(q)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-indigo-600/20 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-200 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPrompt(input);
            }}
            className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4 text-slate-500 ml-1 shrink-0" />
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your task (e.g., redact PDF, compress PNG)..."
              className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none py-1.5"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}