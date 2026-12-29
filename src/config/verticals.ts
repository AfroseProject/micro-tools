import type { IndustryVertical } from '@/config/tools/types';

export type VerticalIconName =
  | 'GraduationCap'
  | 'HeartPulse'
  | 'Briefcase'
  | 'Scale'
  | 'Code2'
  | 'Landmark';

export interface VerticalMeta {
  slug: IndustryVertical;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  complianceBadge: string;
  iconName: VerticalIconName;
  cardBg: string;
  cardBorder: string;
  iconBox: string;
  iconColor: string;
  pillClass: string;
  activeTabClass: string;
  cardHoverBorder: string;
}

export const VERTICALS: VerticalMeta[] = [
  {
    slug: 'education',
    name: 'Education & Academia',
    shortName: 'Education',
    tagline: 'Bulk certificates, study PDF packets, word counters, local TTS, and classroom QR tools.',
    description:
      'Browser-local document, writing, audio accessibility, and study utilities built for schools, universities, and educators with zero student data uploaded to third-party servers.',
    complianceBadge: 'FERPA-Friendly · 0 Student Files Uploaded · 100% Browser-Local',
    iconName: 'GraduationCap',
    cardBg: 'bg-sky-50/70 dark:bg-sky-950/20',
    cardBorder:
      'border-sky-200/80 dark:border-sky-500/25 hover:border-sky-400 dark:hover:border-sky-400/60',
    iconBox: 'bg-sky-100 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30',
    iconColor: 'text-sky-600 dark:text-sky-400',
    pillClass:
      'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25',
    activeTabClass: 'bg-sky-600 text-white border-sky-600',
    cardHoverBorder: 'hover:border-sky-300 dark:hover:border-sky-500/50',
  },
  {
    slug: 'hospital',
    name: 'Hospital & Healthcare',
    shortName: 'Hospital',
    tagline:
      'Pixel-flattened PDF redaction, AES-256 PDF locking, EXIF/GPS stripping, and patient-safe barcodes.',
    description:
      'Zero-egress clinical administration utilities for medical records, PHI redaction, encrypted PDFs, offline dictation, and barcode labels—engineered so patient data never leaves the local browser.',
    complianceBadge: 'HIPAA & DPDP Ready · 0 Patient PHI Uploaded · Strict CSP Zero-Egress',
    iconName: 'HeartPulse',
    cardBg: 'bg-rose-50/70 dark:bg-rose-950/20',
    cardBorder:
      'border-rose-200/80 dark:border-rose-500/25 hover:border-rose-400 dark:hover:border-rose-400/60',
    iconBox: 'bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30',
    iconColor: 'text-rose-600 dark:text-rose-400',
    pillClass:
      'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25',
    activeTabClass: 'bg-rose-600 text-white border-rose-600',
    cardHoverBorder: 'hover:border-rose-300 dark:hover:border-rose-500/50',
  },
  {
    slug: 'business',
    name: 'Business & Operations',
    shortName: 'Business',
    tagline:
      'Invoices, break-even & runway calculators, watermarks, CSV-to-PDF reports, and SEO utilities.',
    description:
      'Everyday operational, marketing, document, and unit-economics utilities for teams that want fast browser-local speed without exposing internal decks, pricing, or lists to cloud converters.',
    complianceBadge: 'Confidential Ops · 0 Bytes Uploaded · Works Offline in Airplane Mode',
    iconName: 'Briefcase',
    cardBg: 'bg-amber-50/70 dark:bg-amber-950/20',
    cardBorder:
      'border-amber-200/80 dark:border-amber-500/25 hover:border-amber-400 dark:hover:border-amber-400/60',
    iconBox: 'bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    pillClass:
      'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25',
    activeTabClass: 'bg-amber-600 text-white border-amber-600',
    cardHoverBorder: 'hover:border-amber-300 dark:hover:border-amber-500/50',
  },
  {
    slug: 'legal',
    name: 'Legal & Compliance',
    shortName: 'Legal',
    tagline:
      'Permanent NDA/contract redaction, AES-256 PDF locking, SHA-256 integrity hashes, and text diff.',
    description:
      'Privilege-safe legal document, evidence-verification, and redaction tools verified by automated Playwright HAR zero-egress audits and canary redaction extraction tests.',
    complianceBadge: 'Privilege-Safe · Destructive 2.2x Pixel Redaction · 0 External Requests',
    iconName: 'Scale',
    cardBg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
    cardBorder:
      'border-emerald-200/80 dark:border-emerald-500/25 hover:border-emerald-400 dark:hover:border-emerald-400/60',
    iconBox: 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    pillClass:
      'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
    cardHoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
  },
  {
    slug: 'developer',
    name: 'Developer & Engineering',
    shortName: 'Developer',
    tagline:
      'JSON/YAML/SQL/JWT formatters, Regex & Cron testers, Base64, crypto keys, SVG & CSS builders.',
    description:
      'High-speed browser-local developer, API, security, and graphics tools so production JWTs, SQL queries, RSA keys, and config payloads never touch third-party web services.',
    complianceBadge: 'Secrets Stay Local · 0 API Tokens or Payloads Sent to Cloud',
    iconName: 'Code2',
    cardBg: 'bg-indigo-50/70 dark:bg-indigo-950/20',
    cardBorder:
      'border-indigo-200/80 dark:border-indigo-500/25 hover:border-indigo-400 dark:hover:border-indigo-400/60',
    iconBox: 'bg-indigo-100 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    pillClass:
      'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/25',
    activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
    cardHoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-500/50',
  },
  {
    slug: 'finance',
    name: 'Finance & Accounting',
    shortName: 'Finance',
    tagline:
      'Loan/EMI amortization, ROI, compound interest, VAT/GST, SaaS metrics, and PDF invoices.',
    description:
      'Private client-side financial modeling, tax estimation, fee analysis, and encrypted statement/invoice tools built for accountants, CFOs, and analysts.',
    complianceBadge: 'Audit-Ready Privacy · 0 Client Ledger or Tax Figures Uploaded',
    iconName: 'Landmark',
    cardBg: 'bg-violet-50/70 dark:bg-violet-950/20',
    cardBorder:
      'border-violet-200/80 dark:border-violet-500/25 hover:border-violet-400 dark:hover:border-violet-400/60',
    iconBox: 'bg-violet-100 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30',
    iconColor: 'text-violet-600 dark:text-violet-400',
    pillClass:
      'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-500/25',
    activeTabClass: 'bg-violet-600 text-white border-violet-600',
    cardHoverBorder: 'hover:border-violet-300 dark:hover:border-violet-500/50',
  },
];

export const VERTICAL_MAP: Record<IndustryVertical, VerticalMeta> = VERTICALS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<IndustryVertical, VerticalMeta>
);

export function isIndustryVertical(value: string): value is IndustryVertical {
  return Object.prototype.hasOwnProperty.call(VERTICAL_MAP, value);
}

export function getVerticalMeta(slug: string): VerticalMeta | undefined {
  return isIndustryVertical(slug) ? VERTICAL_MAP[slug] : undefined;
}
