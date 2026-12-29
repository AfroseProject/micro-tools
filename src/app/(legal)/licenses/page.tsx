import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { ArrowLeft, Scale, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Open-Source Licenses & Attribution | QuickTools Vault',
  description:
    'Permissive open-source licenses (MIT, Apache-2.0, BSD-3-Clause, ISC) powering QuickTools Vault with zero GPL/AGPL copyleft dependencies.',
  alternates: { canonical: '/licenses' },
};

const PACKAGES = [
  { name: 'Next.js & React', version: '16.4.6 / 19.x', license: 'MIT', role: 'App Router framework, CSP security proxy, UI runtime' },
  { name: 'pdfjs-dist (Mozilla pdf.js)', version: '6.5.438', license: 'Apache-2.0', role: 'Hardened local PDF rendering & text extraction (isEvalSupported: false)' },
  { name: 'pdf-lib', version: '1.17.x', license: 'MIT', role: 'Client-side PDF merging, splitting, watermarks, invoices & metadata' },
  { name: '@pdfsmaller/pdf-encrypt & pdf-decrypt', version: 'Latest', license: 'MIT', role: 'Acrobat-compatible ISO 32000-2 AES-256 PDF password protection' },
  { name: 'bcryptjs', version: '3.0.x', license: 'BSD-3-Clause', role: 'Browser-local salted Bcrypt password hashing & verification' },
  { name: 'JSZip', version: '3.10.x', license: 'MIT (dual MIT / GPLv3 — used under MIT)', role: 'Client-side ZIP archiving for bulk exports & certificates' },
  { name: 'PapaParse', version: '5.7.x', license: 'MIT', role: 'Fast browser-local CSV parsing & serialization' },
  { name: 'marked', version: '18.2.x', license: 'MIT', role: 'Markdown parsing for live editor & PDF/HTML export' },
  { name: 'qrcode', version: '1.5.x', license: 'MIT', role: 'Local QR code & offline #qt= state QR generation' },
  { name: 'JsBarcode', version: '3.12.x', license: 'MIT', role: 'Local SVG barcode generation (CODE128, EAN-13, UPC)' },
  { name: 'diff', version: '9.0.x', license: 'BSD-3-Clause', role: 'Line-by-line text & code diff comparison' },
  { name: 'js-yaml', version: '5.5.x', license: 'MIT', role: 'YAML to JSON / JSON to YAML conversion' },
  { name: 'cronstrue', version: '3.44.x', license: 'MIT', role: 'Human-readable cron expression descriptions' },
  { name: 'Tailwind CSS & Lucide React', version: '4.3.x / 1.59.x', license: 'MIT / ISC', role: 'Styling system & vector UI icons' },
];

export default function LicensesPage() {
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
          <span className="text-xs font-mono text-muted-foreground">CycloneDX SBOM Verified</span>
        </div>

        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <Scale className="w-3.5 h-3.5" />
            Permissive Open-Source Stack • Zero Copyleft (GPL/AGPL) Code
          </div>
          <h1 className="text-3xl font-black text-foreground">Open-Source Licenses &amp; Attribution</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            QuickTools Vault is built exclusively on permissively licensed open-source packages
            (MIT, Apache-2.0, BSD-3-Clause, and ISC) to ensure clean commercial and enterprise
            procurement without GPL or AGPL copyleft conflicts.
          </p>
        </header>

        <section className="bg-surface-subtle border border-border rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-surface-subtle border-b border-border text-muted-foreground uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4 font-bold">Component</th>
                  <th className="py-3.5 px-4 font-bold">Version</th>
                  <th className="py-3.5 px-4 font-bold">License</th>
                  <th className="py-3.5 px-4 font-bold">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {PACKAGES.map((pkg) => (
                  <tr key={pkg.name} className="hover:bg-surface-hover/50 transition">
                    <td className="py-3.5 px-4 font-semibold text-foreground whitespace-nowrap">
                      {pkg.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-muted-foreground whitespace-nowrap">
                      {pkg.version}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/25 text-indigo-600 dark:text-indigo-400 font-mono text-[11px]">
                        {pkg.license}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground">{pkg.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <span>
            Full transitive dependency metadata is generated at build time via{' '}
            <code className="text-emerald-600 dark:text-emerald-400">npm run sbom</code> into{' '}
            <code className="text-emerald-600 dark:text-emerald-400">security/sbom.cyclonedx.json</code> (73 production
            components, 0 High/Critical CVEs via <code className="text-emerald-600 dark:text-emerald-400">npm run audit:cve</code>).
          </span>
        </div>
      </main>
    </div>
  );
}