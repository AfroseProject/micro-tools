'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBlob } from '@/lib/browser/download-blob';
import { Button } from '@/components/ui/Button';
import { FileDown, Copy, Check, ExternalLink, Loader2 } from 'lucide-react';

const REPO_URL = 'https://github.com/buildwithIntelligence/micro-tools';
const TRIAL_ISSUE_URL =
  `${REPO_URL}/issues/new?title=` +
  encodeURIComponent('Intranet Pilot / 14-Day Docker Trial Request') +
  '&body=' +
  encodeURIComponent(
    [
      '### Organization & Deployment',
      '- **Team size:** (e.g., 25-150 staff)',
      '- **Tier of interest:** [ ] Team Compliance Intranet ($950/yr flat, click-through)  [ ] Founding Enterprise Air-Gapped ($3,600/yr)',
      '- **Deployment environment:** (e.g., Internal Docker host / Kubernetes / Air-gapped VLAN)',
      '- **Priority workflows:** (e.g., PDF Redaction, Merge/Split, JSON/JWT, Crypto)',
      '- **Contact email / preferred channel:** ',
    ].join('\n')
  );

const FORWARD_EMAIL_TEXT = `Subject: Zero-Egress Self-Hosted Alternative to Cloud PDF & Utility Sites (QuickTools Vault)

Hi IT / InfoSec Team,

To avoid uploading sensitive documents to ad-supported cloud utility sites (Smallpdf, iLovePDF, online JSON/JWT formatters), could we evaluate self-hosting QuickTools Vault on our internal Docker host?

Key security highlights (verifiable from the open repo & CI):
- 100% browser-local execution: 0 external network requests verified across all 101 routes via Playwright HAR audit.
- Strict per-request CSP nonce header (connect-src 'self' blob: data:; frame-ancestors 'none').
- True destructive PDF redaction: rasterizes redacted pages to flat pixels and strips Info metadata (verified by automated canary extraction tests).
- Supply chain: 73 production SBOM components (CycloneDX), 0 High/Critical CVEs, 0 GPL/AGPL licenses.
- Hardened container: Node 24 Alpine standalone image, non-root UID 1001, read-only rootfs, cap_drop: ALL, air-gap compatible (runs behind an internal reverse proxy on a Docker --internal network with no internet gateway).

Repository & full IT Security Packet: ${REPO_URL}/blob/main/security/IT_SECURITY_PACKET.md
I have also attached the 1-page IT Security Brief PDF.

Thanks!`;

async function generateOnePageItBriefPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle('QuickTools Vault - 1-Page IT Security & Self-Hosting Brief');
  doc.setAuthor('QuickTools Vault');
  doc.setSubject('Zero-Egress Browser-Local Utility Suite for Regulated Intranets');

  const page = doc.addPage([612, 792]); // US Letter
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontMono = await doc.embedFont(StandardFonts.Courier);

  const navy = rgb(0.06, 0.09, 0.16);
  const indigo = rgb(0.31, 0.27, 0.9);
  const emerald = rgb(0.02, 0.47, 0.34);
  const slateDark = rgb(0.15, 0.2, 0.28);
  const slateMuted = rgb(0.38, 0.44, 0.52);
  const borderGray = rgb(0.85, 0.88, 0.92);
  const bgTint = rgb(0.96, 0.97, 0.99);

  // Header banner
  page.drawRectangle({ x: 0, y: 716, width: 612, height: 76, color: navy });
  page.drawText('QUICKTOOLS VAULT  |  IT SECURITY & SELF-HOSTING BRIEF', {
    x: 40,
    y: 756,
    size: 15,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    '100 Browser-Local PDF, Media, Dev, Crypto & Finance Utilities  |  Zero External Egress  |  Air-Gap Ready',
    {
      x: 40,
      y: 736,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.78, 0.84, 0.94),
    }
  );

  let y = 692;

  // Section 1: Executive Summary
  page.drawText('1. EXECUTIVE SUMMARY', { x: 40, y, size: 10.5, font: fontBold, color: indigo });
  y -= 15;
  const summaryLines = [
    'QuickTools Vault replaces shadow-IT cloud utility sites (Smallpdf, iLovePDF, online JSON/JWT decoders) with a single',
    'self-hosted intranet container. Every file, PDF, image, and cryptographic key is processed strictly inside the employee',
    'browser (Web Crypto, Canvas, pdf-lib, local pdfjs-dist worker). Zero files are uploaded; zero backend database exists.',
  ];
  for (const line of summaryLines) {
    page.drawText(line, { x: 40, y, size: 9, font: fontRegular, color: slateDark });
    y -= 13;
  }

  // Section 2: Verified Security & Compliance Controls
  y -= 10;
  page.drawText('2. VERIFIED SECURITY & COMPLIANCE EVIDENCE (CI-REPRODUCIBLE)', {
    x: 40,
    y,
    size: 10.5,
    font: fontBold,
    color: indigo,
  });
  y -= 12;

  const controls: Array<[string, string]> = [
    ['Zero External Egress (HAR Proof)', '0 external requests across 101/101 routes (Playwright HAR audit).'],
    ['Strict Per-Request CSP Nonce', "connect-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'."],
    ['Destructive PDF Redaction', '2.2x Canvas pixel-flattening + stripped Info metadata; canary unextractable.'],
    ['Supply Chain & Licensing', '73 production SBOM components (CycloneDX), 0 High/Critical CVEs, 0 GPL/AGPL.'],
    ['Hardened PDF & Speech Engines', 'Local /vendor/pdfjs worker (isEvalSupported: false); local-only TTS/STT.'],
    ['Container Hardening', 'Node 24 Alpine, non-root UID 1001, read-only rootfs, cap_drop: ALL.'],
  ];

  page.drawRectangle({
    x: 40,
    y: y - controls.length * 22 - 6,
    width: 532,
    height: controls.length * 22 + 6,
    color: bgTint,
    borderColor: borderGray,
    borderWidth: 0.75,
  });

  y -= 16;
  for (const [label, detail] of controls) {
    page.drawText('PASS', { x: 50, y, size: 8, font: fontBold, color: emerald });
    page.drawText(label, { x: 82, y, size: 8.8, font: fontBold, color: slateDark });
    page.drawText(detail, { x: 245, y, size: 8.4, font: fontRegular, color: slateDark });
    y -= 22;
  }

  // Section 3: 60-Second Intranet Deployment
  y -= 16;
  page.drawText('3. SELF-HOSTED & AIR-GAPPED DEPLOYMENT (DOCKER COMPOSE)', {
    x: 40,
    y,
    size: 10.5,
    font: fontBold,
    color: indigo,
  });
  y -= 14;

  const codeBoxH = 66;
  page.drawRectangle({
    x: 40,
    y: y - codeBoxH + 8,
    width: 532,
    height: codeBoxH,
    color: navy,
  });
  const codeLines = [
    'git clone https://github.com/buildwithIntelligence/micro-tools.git && cd micro-tools',
    'NEXT_PUBLIC_SITE_URL=https://tools.internal.corp docker compose up -d --build',
    '# Air-gapped VLANs: docker save -> sha256sum -> docker load -> docker compose up -d --no-build',
    '# Firewall: 0 outbound internet needed (Docker --internal network behind reverse proxy).',
  ];
  let cy = y - 6;
  for (const cl of codeLines) {
    page.drawText(cl, { x: 50, y: cy, size: 8, font: fontMono, color: rgb(0.75, 0.94, 0.85) });
    cy -= 14;
  }
  y -= codeBoxH + 10;

  // Section 4: Commercial Self-Hosted Licensing Tiers
  page.drawText('4. COMMERCIAL INTRANET EDITIONS (FLAT SITE LICENSING - NO PER-SEAT TRACKING)', {
    x: 40,
    y,
    size: 10.5,
    font: fontBold,
    color: indigo,
  });
  y -= 14;

  // Two side-by-side boxes
  const boxW = 258;
  const boxH = 112;
  page.drawRectangle({
    x: 40,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: bgTint,
    borderColor: borderGray,
    borderWidth: 0.75,
  });
  page.drawRectangle({
    x: 40 + boxW + 16,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: bgTint,
    borderColor: borderGray,
    borderWidth: 0.75,
  });

  // Left tier
  page.drawText('Team Compliance Intranet', { x: 52, y: y - 18, size: 10, font: fontBold, color: slateDark });
  page.drawText('$950 / year  (flat site license)', { x: 52, y: y - 33, size: 9.5, font: fontBold, color: indigo });
  const leftBullets = [
    '- Unlimited internal users, single intranet host',
    '- All 100 tools (PDF, Media, Dev, Crypto, Finance)',
    '- Monthly CVE-patched builds + CycloneDX SBOM',
    '- HAR zero-egress & destructive redaction proofs',
    '- Standard click-through license (no custom MSA)',
  ];
  let ly = y - 50;
  for (const b of leftBullets) {
    page.drawText(b, { x: 52, y: ly, size: 8.2, font: fontRegular, color: slateDark });
    ly -= 12.5;
  }

  // Right tier
  const rx = 40 + boxW + 28;
  page.drawText('Founding Enterprise Air-Gapped', { x: rx, y: y - 18, size: 10, font: fontBold, color: slateDark });
  page.drawText('$3,600 / year  (flat founding cap)', { x: rx, y: y - 33, size: 9.5, font: fontBold, color: indigo });
  const rightBullets = [
    '- Everything in Team Compliance Intranet',
    '- Checksum-verified offline .tar + .sha256 drops',
    '- Capped priority CVE & onboarding window',
    '- Multi-site & reverse-proxy/SSO header guidance',
    '- Custom SLAs/procurement quoted separately',
  ];
  let ry = y - 50;
  for (const b of rightBullets) {
    page.drawText(b, { x: rx, y: ry, size: 8.2, font: fontRegular, color: slateDark });
    ry -= 12.5;
  }

  // Footer
  page.drawLine({
    start: { x: 40, y: 54 },
    end: { x: 572, y: 54 },
    thickness: 0.75,
    color: borderGray,
  });
  page.drawText(
    `Full Audit Artifacts & Source: ${REPO_URL}`,
    { x: 40, y: 38, size: 8.3, font: fontBold, color: slateDark }
  );
  page.drawText(
    'Verify independently: npm run audit:cve  |  npm run sbom  |  npm test  |  npm run test:egress',
    { x: 40, y: 24, size: 8, font: fontMono, color: slateMuted }
  );

  return doc.save();
}

export default function IntranetActions() {
  const [downloading, setDownloading] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [briefStatus, setBriefStatus] = useState<string | null>(null);

  const handleDownloadBrief = async () => {
    setDownloading(true);
    setBriefStatus(null);
    try {
      const bytes = await generateOnePageItBriefPdf();
      downloadBlob(
        new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
        'QuickTools-Vault-IT-Security-Brief.pdf'
      );
      setBriefStatus('Downloaded 1-page IT Security Brief (generated 100% locally in your browser).');
    } catch {
      setBriefStatus('Could not generate the PDF brief. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(FORWARD_EMAIL_TEXT);
    if (ok) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } else {
      setBriefStatus('Clipboard unavailable — use the IT Security Packet link below.');
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="primary"
          onClick={handleDownloadBrief}
          disabled={downloading}
          className="h-10 px-4 text-xs sm:text-sm font-semibold"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <FileDown className="w-4 h-4" aria-hidden="true" />
          )}
          Download 1-Page &ldquo;Forward to IT&rdquo; PDF Brief
        </Button>

        <Button
          variant="outline"
          onClick={handleCopyEmail}
          className="h-10 px-4 text-xs sm:text-sm font-medium"
        >
          {copiedEmail ? (
            <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 text-zinc-400" aria-hidden="true" />
          )}
          {copiedEmail ? 'Email Copied for IT!' : 'Copy Forward-to-IT Email'}
        </Button>

        <a
          href={TRIAL_ISSUE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-100 text-xs sm:text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Request 14-Day Docker Trial
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Reserved status slot prevents vertical layout shift (CLS) on async download/copy feedback */}
      <div className="min-h-[20px]" role="status" aria-live="polite">
        {briefStatus && <p className="text-xs text-emerald-700 dark:text-emerald-400">{briefStatus}</p>}
      </div>
    </div>
  );
}
