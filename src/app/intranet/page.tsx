import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
  ShieldCheck,
  Lock,
  Container,
  FileCheck2,
  CheckCircle2,
  ArrowLeft,
  Terminal,
  Building2,
  ArrowUpRight,
} from 'lucide-react';
import IntranetActions from '@/components/intranet/IntranetActions';

// Dynamic rendering ensures Next.js stamps per-request CSP nonces from src/proxy.ts onto hydration scripts.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Self-Hosted Intranet Edition — QuickTools Vault',
  description:
    'Deploy 100 zero-egress browser-local PDF, media, crypto, developer, and finance tools on your internal Docker host with a verified IT Security Packet.',
};

const TELEMETRY_STRIP = [
  { value: '0', label: 'External Requests', artifact: '101/101 HAR routes' },
  { value: '0', label: 'High / Critical CVEs', artifact: 'npm audit --omit=dev' },
  { value: '73', label: 'Permissive Deps', artifact: '0 GPL / AGPL (SBOM)' },
  { value: '2.2x', label: 'Pixel Redaction', artifact: 'Canary unextractable' },
];

const PROOF_ITEMS = [
  {
    icon: ShieldCheck,
    badge: 'HAR Verified',
    title: '0 External Requests (101/101 Routes)',
    detail:
      'Verified by automated Playwright HAR egress audits across the home route and all 100 tools. Enforced at runtime by strict per-request CSP nonces (connect-src self, frame-src none).',
    artifact: 'security/zero-egress-report.json',
  },
  {
    icon: FileCheck2,
    badge: 'Canary Verified',
    title: 'Destructive PDF Redaction Proof',
    detail:
      'Redacted pages are rasterized at 2.2x into flat pixels inside a brand-new PDF with Info metadata stripped. Automated canary tests confirm hidden SSNs are unextractable via pdfjs-dist and raw bytes.',
    artifact: 'tests/e2e/flagship-functional.spec.ts',
  },
  {
    icon: Lock,
    badge: 'CycloneDX SBOM',
    title: '73-Component SBOM · 0 High/Crit CVEs',
    detail:
      'Production dependency graph contains 0 High/Critical CVEs and 0 GPL/AGPL licenses. Security teams can re-audit locally in seconds via npm run audit:cve and npm run sbom.',
    artifact: 'security/sbom.cyclonedx.json',
  },
  {
    icon: Container,
    badge: 'Air-Gap Ready',
    title: 'Hardened Node 24 Docker Container',
    detail:
      'Multi-stage Node 24 Alpine standalone image running as non-root UID 1001, read-only root filesystem, cap_drop: ALL, no-new-privileges, and zero outbound internet gateway required.',
    artifact: 'Dockerfile · docker-compose.yml',
  },
];

export default function IntranetPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="max-w-5xl mx-auto px-5 sm:px-6 py-10 sm:py-12 space-y-12">
        {/* Hero: Trust & Authority */}
        <section className="space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to all 100 tools
          </Link>

          <div className="space-y-4">
            <Badge variant="success" className="px-3 py-1 text-xs">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              Self-Hosted Docker Intranet Edition · Zero Cloud Uploads
            </Badge>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.15]">
              Give Your Team 100 Browser-Local Tools Without InfoSec Friction
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
              Replace ad-supported cloud utility sites (Smallpdf, iLovePDF, online JSON/JWT
              decoders) with one hardened Docker container on your own intranet. Every PDF
              redaction, image conversion, and cryptographic operation runs strictly inside the
              employee&apos;s browser—backed by CI-reproducible zero-egress and redaction proofs
              your IT lead can verify in minutes.
            </p>
          </div>

          <IntranetActions />

          {/* Quantitative Verification Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {TELEMETRY_STRIP.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-border bg-surface p-4 space-y-1"
              >
                <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {metric.value}
                </div>
                <div className="text-xs font-semibold text-foreground">{metric.label}</div>
                <div className="text-[11px] font-mono text-muted-foreground">{metric.artifact}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Verified Security Proof Grid */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Built to Pass InfoSec Review on Day One
            </h2>
            <p className="text-xs text-muted-foreground">
              Every security claim maps directly to an inspectable file or automated test in the
              repository—no black-box marketing badges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROOF_ITEMS.map(({ icon: Icon, badge, title, detail, artifact }) => (
              <Card key={title} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <Badge variant="success" className="font-mono text-[10px]">
                      {badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-sm text-foreground">{title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">{detail}</p>
                  <div className="pt-2 border-t border-border/70 text-[11px] font-mono text-muted-foreground truncate">
                    {artifact}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Two Commercial Tiers */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Simple Flat Site Licensing — Zero Per-Seat Counting
            </h2>
            <p className="text-xs text-muted-foreground">
              Designed for 20–150+ person law firms, CPA practices, healthcare groups, and regulated
              engineering teams replacing expensive per-seat PDF suites.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tier 1 */}
            <Card className="border-indigo-500/40 bg-surface p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-foreground">Team Compliance Intranet</h3>
                  <Badge variant="accent">Most Popular</Badge>
                </div>
                <div className="pb-4 border-b border-border/80">
                  <span className="text-3xl font-bold font-mono tabular-nums text-foreground">
                    $950
                  </span>
                  <span className="text-xs text-muted-foreground"> / year · flat site license</span>
                </div>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Unlimited internal users on a single intranet host (no seat tracking or
                      license server phone-home)
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      All 100 tools in one clean UI for Legal, HR, Accounting, &amp; Engineering
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Verified IT Security Packet: CycloneDX SBOM, Playwright HAR proof, and
                      destructive PDF redaction proof
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>CVE-patched Node 24 Docker builds + 14-day self-hosted evaluation</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Standard click-through license only (no custom MSA or custom vendor security
                      questionnaires)
                    </span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Tier 2 */}
            <Card className="bg-surface p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-foreground">
                    Founding Enterprise Air-Gapped
                  </h3>
                  <Badge variant="warning">Time-Limited Founding Rate</Badge>
                </div>
                <div className="pb-4 border-b border-border/80">
                  <span className="text-3xl font-bold font-mono tabular-nums text-foreground">
                    $3,600
                  </span>
                  <span className="text-xs text-muted-foreground"> / year · flat founding cap</span>
                </div>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Everything in Team Compliance Intranet across multiple internal sites</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Checksum-verified offline <code className="text-foreground">.tar</code> +{' '}
                      <code className="text-foreground">.sha256</code> bundles for fully disconnected
                      VLANs
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Capped priority CVE turnaround &amp; onboarding window (custom SLAs /
                      procurement quoted separately)
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Dedicated guidance for reverse-proxy TLS and internal SSO gateways</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>
        </section>

        {/* 60-Second Self-Host Quick Start */}
        <section className="rounded-xl border border-border/90 bg-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Terminal className="w-4 h-4 text-indigo-400" aria-hidden="true" />
              <h2>60-Second Docker Compose Quick Start</h2>
            </div>
            <Badge variant="outline" className="font-mono text-[10px]">
              Docker --internal compatible
            </Badge>
          </div>

          <pre className="rounded-lg bg-surface-subtle border border-border p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400 overflow-x-auto leading-relaxed">
{`git clone https://github.com/buildwithIntelligence/micro-tools.git
cd micro-tools
NEXT_PUBLIC_SITE_URL=https://tools.internal.corp docker compose up -d --build`}
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
            <span>
              Need the full CSP header spec, SBOM, and air-gapped transfer commands?
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://github.com/buildwithIntelligence/micro-tools/blob/main/security/IT_SECURITY_PACKET.md"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium transition"
              >
                IT Security Packet
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/tools/pdf-redactor"
                className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 font-medium transition"
              >
                Test Destructive PDF Redactor Live
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}