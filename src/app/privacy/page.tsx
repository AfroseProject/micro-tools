import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { ArrowLeft, ShieldCheck, Lock, HardDrive, Radio } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy & Zero-Egress Architecture | QuickTools Vault',
  description:
    'How QuickTools Vault enforces 0 bytes uploaded across all 100 browser-local tools via strict Content-Security-Policy and automated Playwright HAR audits.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to QuickTools Vault
          </Link>
          <span className="text-xs font-mono text-slate-500">Effective: December 2026</span>
        </div>

        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            0 Bytes Uploaded • Browser-Enforced Zero Egress
          </div>
          <h1 className="text-3xl font-black text-white">Privacy &amp; Zero-Egress Policy</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            QuickTools Vault executes all 100 document, media, developer, cryptography, financial,
            and text tools exclusively inside your browser memory. No user files, form inputs,
            passwords, or calculation results are transmitted to our servers or any third party.
          </p>
        </header>

        <section className="grid sm:grid-cols-2 gap-4">
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Lock className="w-4 h-4 text-emerald-400" />
              Strict Browser CSP Enforcement
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every tool route ships with a per-request nonce Content-Security-Policy enforcing{' '}
              <code className="text-indigo-300">connect-src &apos;self&apos;</code>,{' '}
              <code className="text-indigo-300">object-src &apos;none&apos;</code>, and{' '}
              <code className="text-indigo-300">Referrer-Policy: no-referrer</code>, blocking
              third-party network calls at the browser layer.
            </p>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <HardDrive className="w-4 h-4 text-indigo-400" />
              Local-Only Browser Storage
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pinned favorites, recently used tools, and per-tool usage counters are saved solely in
              your browser&apos;s <code className="text-indigo-300">localStorage</code>. Clearing
              site data in your browser wipes these records permanently.
            </p>
          </div>
        </section>

        <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-white">1. Files &amp; Inputs Never Leave Your Device</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              PDFs, images, spreadsheets, JSON payloads, keys, and financial numbers are processed
              using local Web APIs (Canvas, Web Crypto, local Web Workers) and vendored libraries.
              When you close or refresh a tab, in-memory file buffers are discarded by the browser.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-white">2. URL Fragment Sharing (`#qt=`) &amp; Offline QR</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              When you click <strong>Share State</strong> or <strong>QR State</strong>, non-sensitive
              tool inputs are encoded strictly into the URL hash fragment (
              <code className="text-indigo-300">#qt=...</code>). Per the HTTP specification, URL
              fragments are never sent to web servers. Password inputs and local file uploads are
              automatically excluded from state encoding.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-white">3. Audio, Speech &amp; Zero-CDN Assets</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Text-to-Speech restricts playback exclusively to offline OS voices marked{' '}
              <code className="text-indigo-300">localService === true</code>. Speech-to-Text blocks
              cloud recognition and runs only when your browser supports on-device{' '}
              <code className="text-indigo-300">SpeechRecognition.processLocally = true</code>. PDF
              rendering uses a locally hosted worker (<code className="text-indigo-300">/vendor/pdfjs/</code>)
              with zero external CDN dependencies.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-white">4. Cookies, Trackers &amp; Hosting Logs</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Tool workspaces (<code className="text-indigo-300">/tools/*</code>) contain zero
              advertising scripts, zero third-party analytics beacons, zero social embeds, and zero
              tracking cookies. Standard edge/CDN infrastructure may record minimal HTTP request
              metadata (such as requested path and status code) strictly for availability and abuse
              prevention—never your document contents or tool inputs.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-start gap-2.5 text-xs text-slate-400">
            <Radio className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Verify It Yourself:</strong> Open DevTools → Network on any tool route, or
              disconnect from the internet (Airplane Mode) after visiting a tool once—your workflow
              continues running with zero outbound traffic.
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}