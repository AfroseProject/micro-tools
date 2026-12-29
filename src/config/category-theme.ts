import type { ToolCategory } from '@/config/tools/types';

export interface CategoryColorTheme {
  // Category identifiers
  category: ToolCategory;
  shortLabel: string;
  tagline: string;
  featuredSlug: string;
  featuredLabel: string;

  // Light mode tokens
  light: {
    showcaseBg: string;
    showcaseBorder: string;
    iconBox: string;
    iconColor: string;
    pillClass: string;
    cardHoverBorder: string;
    activeTabClass: string;
    primary: string;
    primaryHover: string;
    primaryForeground: string;
    subtleBg: string;
    subtleBorder: string;
    subtleText: string;
  };

  // Dark mode tokens
  dark: {
    showcaseBg: string;
    showcaseBorder: string;
    iconBox: string;
    iconColor: string;
    pillClass: string;
    cardHoverBorder: string;
    activeTabClass: string;
    primary: string;
    primaryHover: string;
    primaryForeground: string;
    subtleBg: string;
    subtleBorder: string;
    subtleText: string;
  };

  // Shared semantic tokens (used in tool workspaces)
  semantic: {
    accent: string;
    accentHover: string;
    accentForeground: string;
    ring: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    focusRing: string;
  };
}

export const CATEGORY_THEMES: Record<ToolCategory, CategoryColorTheme> = {
  'PDF & Document Processing': {
    category: 'PDF & Document Processing',
    shortLabel: 'PDF & Docs',
    tagline: 'Merge, split, compress, protect, and permanently redact sensitive PDFs locally.',
    featuredSlug: 'pdf-redactor',
    featuredLabel: 'PDF Redactor',
    light: {
      showcaseBg: 'bg-rose-50/70',
      showcaseBorder: 'border-rose-200/80 hover:border-rose-400',
      iconBox: 'bg-rose-100 border-rose-200',
      iconColor: 'text-rose-600',
      pillClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
      cardHoverBorder: 'hover:border-rose-300',
      activeTabClass: 'bg-rose-600 text-white border-rose-600',
      primary: '#e11d48', // rose-600
      primaryHover: '#be123c', // rose-700
      primaryForeground: '#ffffff',
      subtleBg: '#fff1f2', // rose-50
      subtleBorder: '#fecdd3', // rose-200
      subtleText: '#9f1239', // rose-800
    },
    dark: {
      showcaseBg: 'bg-rose-950/20',
      showcaseBorder: 'border-rose-500/25 hover:border-rose-400/60',
      iconBox: 'bg-rose-500/15 border-rose-500/30',
      iconColor: 'text-rose-400',
      pillClass: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
      cardHoverBorder: 'hover:border-rose-500/50',
      activeTabClass: 'bg-rose-600 text-white border-rose-600',
      primary: '#fb7185', // rose-400
      primaryHover: '#fda4af', // rose-300
      primaryForeground: '#0f172a',
      subtleBg: '#4c0519', // rose-950
      subtleBorder: '#7f1d1d', // rose-900
      subtleText: '#fda4af', // rose-300
    },
    semantic: {
      accent: '#e11d48',
      accentHover: '#be123c',
      accentForeground: '#ffffff',
      ring: '#fb7185',
      badgeBg: '#fff1f2',
      badgeText: '#9f1239',
      badgeBorder: '#fecdd3',
      focusRing: '#fb7185',
    },
  },

  'Image, Media & Graphics': {
    category: 'Image, Media & Graphics',
    shortLabel: 'Image & Media',
    tagline: 'Convert WEBP/PNG/JPG, strip EXIF, remove backgrounds, and optimize SVGs.',
    featuredSlug: 'jpg-png-to-webp-converter',
    featuredLabel: 'JPG to WEBP',
    light: {
      showcaseBg: 'bg-amber-50/70',
      showcaseBorder: 'border-amber-200/80 hover:border-amber-400',
      iconBox: 'bg-amber-100 border-amber-200',
      iconColor: 'text-amber-600',
      pillClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      cardHoverBorder: 'hover:border-amber-300',
      activeTabClass: 'bg-amber-600 text-white border-amber-600',
      primary: '#d97706', // amber-600
      primaryHover: '#b45309', // amber-700
      primaryForeground: '#ffffff',
      subtleBg: '#fffbeb', // amber-50
      subtleBorder: '#fde68a', // amber-200
      subtleText: '#92400e', // amber-800
    },
    dark: {
      showcaseBg: 'bg-amber-950/20',
      showcaseBorder: 'border-amber-500/25 hover:border-amber-400/60',
      iconBox: 'bg-amber-500/15 border-amber-500/30',
      iconColor: 'text-amber-400',
      pillClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
      cardHoverBorder: 'hover:border-amber-500/50',
      activeTabClass: 'bg-amber-600 text-white border-amber-600',
      primary: '#fbbf24', // amber-400
      primaryHover: '#fcd34d', // amber-300
      primaryForeground: '#0f172a',
      subtleBg: '#451a03', // amber-950
      subtleBorder: '#78350f', // amber-900
      subtleText: '#fcd34d', // amber-300
    },
    semantic: {
      accent: '#d97706',
      accentHover: '#b45309',
      accentForeground: '#ffffff',
      ring: '#fbbf24',
      badgeBg: '#fffbeb',
      badgeText: '#92400e',
      badgeBorder: '#fde68a',
      focusRing: '#fbbf24',
    },
  },

  'Developer, API & Code': {
    category: 'Developer, API & Code',
    shortLabel: 'Developer',
    tagline: 'Format JSON/SQL, decode JWTs, test regex, diff code, and convert cURL.',
    featuredSlug: 'json-formatter-validator',
    featuredLabel: 'JSON Formatter',
    light: {
      showcaseBg: 'bg-indigo-50/70',
      showcaseBorder: 'border-indigo-200/80 hover:border-indigo-400',
      iconBox: 'bg-indigo-100 border-indigo-200',
      iconColor: 'text-indigo-600',
      pillClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      cardHoverBorder: 'hover:border-indigo-300',
      activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
      primary: '#4f46e5', // indigo-600
      primaryHover: '#4338ca', // indigo-700
      primaryForeground: '#ffffff',
      subtleBg: '#eef2ff', // indigo-50
      subtleBorder: '#c7d2fe', // indigo-200
      subtleText: '#3730a3', // indigo-800
    },
    dark: {
      showcaseBg: 'bg-indigo-950/20',
      showcaseBorder: 'border-indigo-500/25 hover:border-indigo-400/60',
      iconBox: 'bg-indigo-500/15 border-indigo-500/30',
      iconColor: 'text-indigo-400',
      pillClass: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
      cardHoverBorder: 'hover:border-indigo-500/50',
      activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
      primary: '#818cf8', // indigo-400
      primaryHover: '#a5b4fc', // indigo-300
      primaryForeground: '#0f172a',
      subtleBg: '#1e1b4b', // indigo-950
      subtleBorder: '#312e81', // indigo-900
      subtleText: '#c7d2fe', // indigo-200
    },
    semantic: {
      accent: '#4f46e5',
      accentHover: '#4338ca',
      accentForeground: '#ffffff',
      ring: '#818cf8',
      badgeBg: '#eef2ff',
      badgeText: '#3730a3',
      badgeBorder: '#c7d2fe',
      focusRing: '#818cf8',
    },
  },

  'Cryptography & Security': {
    category: 'Cryptography & Security',
    shortLabel: 'Crypto & Security',
    tagline: 'Encrypt with AES-256-GCM, generate RSA keys, hash SHA-256, and check passwords.',
    featuredSlug: 'aes-encryptor-decryptor',
    featuredLabel: 'AES-256 Encryptor',
    light: {
      showcaseBg: 'bg-emerald-50/70',
      showcaseBorder: 'border-emerald-200/80 hover:border-emerald-400',
      iconBox: 'bg-emerald-100 border-emerald-200',
      iconColor: 'text-emerald-600',
      pillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      cardHoverBorder: 'hover:border-emerald-300',
      activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
      primary: '#059669', // emerald-600
      primaryHover: '#047857', // emerald-700
      primaryForeground: '#ffffff',
      subtleBg: '#ecfdf5', // emerald-50
      subtleBorder: '#a7f3d0', // emerald-200
      subtleText: '#065f46', // emerald-800
    },
    dark: {
      showcaseBg: 'bg-emerald-950/20',
      showcaseBorder: 'border-emerald-500/25 hover:border-emerald-400/60',
      iconBox: 'bg-emerald-500/15 border-emerald-500/30',
      iconColor: 'text-emerald-400',
      pillClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
      cardHoverBorder: 'hover:border-emerald-500/50',
      activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
      primary: '#34d399', // emerald-400
      primaryHover: '#6ee7b7', // emerald-300
      primaryForeground: '#0f172a',
      subtleBg: '#022c22', // emerald-950
      subtleBorder: '#064e3b', // emerald-900
      subtleText: '#6ee7b7', // emerald-300
    },
    semantic: {
      accent: '#059669',
      accentHover: '#047857',
      accentForeground: '#ffffff',
      ring: '#34d399',
      badgeBg: '#ecfdf5',
      badgeText: '#065f46',
      badgeBorder: '#a7f3d0',
      focusRing: '#34d399',
    },
  },

  'Financial & Calculators': {
    category: 'Financial & Calculators',
    shortLabel: 'Financial',
    tagline: 'Model compound interest, mortgages, SaaS runway, ROI, and tax estimates.',
    featuredSlug: 'compound-interest-calculator',
    featuredLabel: 'Compound Interest',
    light: {
      showcaseBg: 'bg-violet-50/70',
      showcaseBorder: 'border-violet-200/80 hover:border-violet-400',
      iconBox: 'bg-violet-100 border-violet-200',
      iconColor: 'text-violet-600',
      pillClass: 'bg-violet-50 text-violet-700 border-violet-200/80',
      cardHoverBorder: 'hover:border-violet-300',
      activeTabClass: 'bg-violet-600 text-white border-violet-600',
      primary: '#7c3aed', // violet-600
      primaryHover: '#6d28d9', // violet-700
      primaryForeground: '#ffffff',
      subtleBg: '#f5f3ff', // violet-50
      subtleBorder: '#ddd6fe', // violet-200
      subtleText: '#5b21b6', // violet-800
    },
    dark: {
      showcaseBg: 'bg-violet-950/20',
      showcaseBorder: 'border-violet-500/25 hover:border-violet-400/60',
      iconBox: 'bg-violet-500/15 border-violet-500/30',
      iconColor: 'text-violet-400',
      pillClass: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
      cardHoverBorder: 'hover:border-violet-500/50',
      activeTabClass: 'bg-violet-600 text-white border-violet-600',
      primary: '#a78bfa', // violet-400
      primaryHover: '#c4b5fd', // violet-300
      primaryForeground: '#0f172a',
      subtleBg: '#2e1065', // violet-950
      subtleBorder: '#4c1d95', // violet-900
      subtleText: '#ddd6fe', // violet-200
    },
    semantic: {
      accent: '#7c3aed',
      accentHover: '#6d28d9',
      accentForeground: '#ffffff',
      ring: '#a78bfa',
      badgeBg: '#f5f3ff',
      badgeText: '#5b21b6',
      badgeBorder: '#ddd6fe',
      focusRing: '#a78bfa',
    },
  },

  'Text, Writing & SEO': {
    category: 'Text, Writing & SEO',
    shortLabel: 'Text & SEO',
    tagline: 'Generate offline QR codes, preview OpenGraph tags, count words, and build sitemaps.',
    featuredSlug: 'qr-code-generator',
    featuredLabel: 'QR Generator',
    light: {
      showcaseBg: 'bg-sky-50/70',
      showcaseBorder: 'border-sky-200/80 hover:border-sky-400',
      iconBox: 'bg-sky-100 border-sky-200',
      iconColor: 'text-sky-600',
      pillClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
      cardHoverBorder: 'hover:border-sky-300',
      activeTabClass: 'bg-sky-600 text-white border-sky-600',
      primary: '#0284c7', // sky-600
      primaryHover: '#0369a1', // sky-700
      primaryForeground: '#ffffff',
      subtleBg: '#f0f9ff', // sky-50
      subtleBorder: '#bae6fd', // sky-200
      subtleText: '#075985', // sky-800
    },
    dark: {
      showcaseBg: 'bg-sky-950/20',
      showcaseBorder: 'border-sky-500/25 hover:border-sky-400/60',
      iconBox: 'bg-sky-500/15 border-sky-500/30',
      iconColor: 'text-sky-400',
      pillClass: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
      cardHoverBorder: 'hover:border-sky-500/50',
      activeTabClass: 'bg-sky-600 text-white border-sky-600',
      primary: '#38bdf8', // sky-400
      primaryHover: '#7dd3fc', // sky-300
      primaryForeground: '#0f172a',
      subtleBg: '#082f49', // sky-950
      subtleBorder: '#0c4a6e', // sky-900
      subtleText: '#7dd3fc', // sky-300
    },
    semantic: {
      accent: '#0284c7',
      accentHover: '#0369a1',
      accentForeground: '#ffffff',
      ring: '#38bdf8',
      badgeBg: '#f0f9ff',
      badgeText: '#075985',
      badgeBorder: '#bae6fd',
      focusRing: '#38bdf8',
    },
  },
};

export const SHOWCASE_ORDER: ToolCategory[] = [
  'PDF & Document Processing',
  'Image, Media & Graphics',
  'Developer, API & Code',
  'Cryptography & Security',
  'Financial & Calculators',
  'Text, Writing & SEO',
];

export const TRUST_STATS = [
  { value: '100', label: 'Local Tools', sub: '6 everyday categories' },
  { value: '0 Bytes', label: 'Uploaded', sub: 'Strict CSP zero-egress' },
  { value: '0', label: 'Ads or Sign-Ups', sub: 'Instant, clutter-free' },
  { value: '100%', label: 'Air-Gap Ready', sub: 'Self-hostable Docker' },
];

export const POPULAR_ITEMS: Array<{ slug: string; label: string }> = [
  { slug: 'pdf-redactor', label: 'PDF Redactor' },
  { slug: 'pdf-merger', label: 'PDF Merger' },
  { slug: 'json-formatter-validator', label: 'JSON Formatter' },
  { slug: 'jwt-decoder', label: 'JWT Decoder' },
  { slug: 'jpg-png-to-webp-converter', label: 'JPG to WEBP' },
  { slug: 'qr-code-generator', label: 'QR Generator' },
];

export function getCategoryTheme(category: ToolCategory): CategoryColorTheme {
  return CATEGORY_THEMES[category];
}

export function getCategoryIcon(category: ToolCategory) {
  switch (category) {
    case 'PDF & Document Processing':
      return 'FileText';
    case 'Image, Media & Graphics':
      return 'Image';
    case 'Developer, API & Code':
      return 'Code2';
    case 'Cryptography & Security':
      return 'Lock';
    case 'Financial & Calculators':
      return 'Calculator';
    case 'Text, Writing & SEO':
      return 'Type';
  }
}