import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { ArrowLeft, AlertTriangle, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms of Use & Disclaimers | QuickTools Vault',
  description:
    'Terms of use, no-warranty notice, financial calculation disclaimers, and cryptographic guidance for QuickTools Vault.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to QuickTools Vault
          </Link>
          <span className="text-xs font-mono text-muted-foreground">Effective: December 2026</span>
        </div>

        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            Public Edition Terms &amp; Technical Disclaimers
          </div>
          <h1 className="text-3xl font-black text-foreground">Terms of Use &amp; Disclaimers</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            By using the QuickTools Vault public web application, you agree to the operational
            boundaries and disclaimers below.
          </p>
        </header>

        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>Important Notice:</strong> QuickTools Vault is provided strictly on an{' '}
            <strong>&quot;as-is&quot;</strong> and <strong>&quot;as-available&quot;</strong> basis.
            Always keep original backups of critical files before modifying, encrypting, or
            redacting documents.
          </span>
        </div>

        <section className="bg-surface-subtle border border-border rounded-3xl p-6 space-y-6 text-sm text-muted-foreground leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-foreground">1. Free Public Use</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              The public edition of QuickTools Vault is free for personal and commercial
              browser-local tasks. Automated scraping, denial-of-service abuse, or framing the
              application inside third-party wrappers is prohibited (and blocked by{' '}
              <code className="text-indigo-600 dark:text-indigo-400">frame-ancestors &apos;none&apos;</code>).
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-foreground">2. Financial &amp; Tax Calculator Disclaimer</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              All calculators in the Financial &amp; Calculators category (#071–#085)—including
              compound interest, mortgage amortization, salary tax, VAT/GST, SaaS runway, ROI, and
              LTV/CAC tools—produce simplified mathematical estimates for informational purposes
              only. They do not constitute financial, investment, accounting, or tax advice. Verify
              figures with a qualified advisor before making financial commitments.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-foreground">3. Document Redaction, Encryption &amp; Password Recovery</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Because QuickTools Vault never uploads files or passwords to any server,{' '}
              <strong>lost passwords cannot be recovered</strong>. Standard PDF Password Protect
              outputs ISO 32000-2 AES-256 PDFs compatible with Adobe Acrobat and modern viewers,
              whereas <code className="text-indigo-600 dark:text-indigo-400">.qtvault</code> files use AES-256-GCM and
              must be decrypted locally using QuickTools Vault. For legal or regulatory redaction,
              always inspect exported PDFs visually and confirm underlying text meets your
              organization&apos;s compliance standard before distribution.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-foreground">4. Legacy Cryptographic Checksums</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              MD5 and SHA-1 outputs (#063) are provided strictly for legacy file-integrity
              compatibility. Both algorithms are cryptographically broken and must never be used for
              password hashing, digital signatures, or security-sensitive authentication.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-foreground">5. Limitation of Liability</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              To the maximum extent permitted by applicable law, the authors and operators of
              QuickTools Vault disclaim all express or implied warranties and shall not be liable
              for any indirect, incidental, consequential, or data-loss damages arising from the use
              or inability to use any browser-local tool.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}