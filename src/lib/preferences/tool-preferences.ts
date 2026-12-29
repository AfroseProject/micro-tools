export const PREFS_UPDATED_EVENT = 'qt:prefs-updated';
const FAVORITES_KEY = 'qt_favorite_tools_v1';
const RECENTS_KEY = 'qt_recent_tools_v1';
const MAGIC_PAYLOAD_KEY = 'qt_magic_payload_v1';
const MAX_RECENTS = 8;

export interface MagicMatch {
  slug: string;
  label: string;
  reason: string;
}

function safeParseList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function notifyPrefsChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PREFS_UPDATED_EVENT));
  }
}

export function getFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  return safeParseList(localStorage.getItem(FAVORITES_KEY));
}

export function toggleFavorite(slug: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = getFavorites();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  notifyPrefsChanged();
  return next;
}

export function getRecents(): string[] {
  if (typeof window === 'undefined') return [];
  return safeParseList(localStorage.getItem(RECENTS_KEY));
}

export function recordRecent(slug: string): string[] {
  if (typeof window === 'undefined') return [];
  const current = getRecents().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, MAX_RECENTS);
  localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
  notifyPrefsChanged();
  return next;
}

export function saveMagicPayload(slug: string, payload: string) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      MAGIC_PAYLOAD_KEY,
      JSON.stringify({ slug, payload: payload.slice(0, 50000), ts: Date.now() })
    );
  } catch {
    // Ignore storage quota issues for very large pastes
  }
}

export function readMagicPayload(slug: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(MAGIC_PAYLOAD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { slug?: string; payload?: string; ts?: number };
    if (parsed.slug !== slug || !parsed.payload) return null;
    if (parsed.ts && Date.now() - parsed.ts > 5 * 60 * 1000) {
      sessionStorage.removeItem(MAGIC_PAYLOAD_KEY);
      return null;
    }
    return parsed.payload;
  } catch {
    return null;
  }
}

export function clearMagicPayload() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(MAGIC_PAYLOAD_KEY);
  }
}

export function detectMagicText(raw: string): MagicMatch | null {
  const input = raw.trim();
  if (input.length < 3) return null;

  // JWT Token
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(input)) {
    return {
      slug: 'jwt-decoder',
      label: 'JWT Decoder',
      reason: 'Detected JSON Web Token (JWT)',
    };
  }

  // Base64 Image Data URI
  if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/i.test(input)) {
    return {
      slug: 'base64-image-converter',
      label: 'Base64 to Image Converter',
      reason: 'Detected Base64 image data URI',
    };
  }

  // SVG Markup
  if (/^<svg[\s>]/i.test(input) && input.includes('</svg>')) {
    return {
      slug: 'svg-optimizer-cleaner',
      label: 'SVG Optimizer & Cleaner',
      reason: 'Detected SVG vector markup',
    };
  }

  // cURL Command
  if (/^curl\s+/i.test(input)) {
    return {
      slug: 'curl-converter',
      label: 'cURL Converter',
      reason: 'Detected cURL HTTP command',
    };
  }

  // JSON Object or Array
  if (
    (input.startsWith('{') && input.endsWith('}')) ||
    (input.startsWith('[') && input.endsWith(']'))
  ) {
    try {
      JSON.parse(input);
      return {
        slug: 'json-formatter-validator',
        label: 'JSON Formatter & Validator',
        reason: 'Detected valid JSON payload',
      };
    } catch {
      return {
        slug: 'json-formatter-validator',
        label: 'JSON Formatter & Validator',
        reason: 'Detected JSON-like syntax to validate',
      };
    }
  }

  // Bcrypt Hash
  if (/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(input)) {
    return {
      slug: 'bcrypt-generator-verifier',
      label: 'Bcrypt Hash Verifier',
      reason: 'Detected bcrypt password hash',
    };
  }

  // Crontab Expression (5 space-separated fields)
  if (
    /^(\*|(\*\/\d+)|(\d+(-\d+)?(,\d+(-\d+)?)*))(\s+(\*|(\*\/\d+)|(\d+(-\d+)?(,\d+(-\d+)?)*))){4}$/.test(
      input
    )
  ) {
    return {
      slug: 'crontab-generator',
      label: 'Crontab Humanizer',
      reason: 'Detected 5-field cron schedule',
    };
  }

  // SQL Query (require whitespace after keyword so short search terms like "select" or "create" do not trigger)
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH)\s+\S+/i.test(input)) {
    return {
      slug: 'sql-query-formatter',
      label: 'SQL Query Formatter',
      reason: 'Detected SQL statement',
    };
  }

  // XML / HTML Document
  if (/^<\?xml\b/i.test(input) || (/^<[a-zA-Z][\w-]*[^>]*>[\s\S]*<\/[a-zA-Z][\w-]*>$/.test(input))) {
    return {
      slug: 'xml-to-json-converter',
      label: 'XML to JSON Converter',
      reason: 'Detected XML/HTML markup',
    };
  }

  // IPv4 / CIDR
  if (/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(input)) {
    return {
      slug: 'ip-subnet-cidr-calculator',
      label: 'IP Subnet & CIDR Calculator',
      reason: 'Detected IPv4 / CIDR address',
    };
  }

  // UUID
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input)) {
    return {
      slug: 'uuid-ulid-generator',
      label: 'UUID / ULID Generator',
      reason: 'Detected UUID identifier',
    };
  }

  // Hex / RGB Color
  if (
    /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(input) ||
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(input)
  ) {
    return {
      slug: 'color-palette-generator',
      label: 'Color Palette Generator',
      reason: 'Detected Hex / RGB color value',
    };
  }

  // Single URL -> QR Code or URL Encoder
  if (/^https?:\/\/\S+$/i.test(input)) {
    return {
      slug: 'qr-code-generator',
      label: 'QR Code Generator',
      reason: 'Detected URL — turn into a QR code or inspect',
    };
  }

  // Bulk text containing multiple emails
  if ((input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).length >= 2) {
    return {
      slug: 'email-extractor',
      label: 'Email Address Extractor',
      reason: 'Detected multiple email addresses',
    };
  }

  // Raw Base64 payload (long single token, multiple of 4, with base64 punctuation or mixed case+digits)
  if (
    input.length >= 24 &&
    input.length % 4 === 0 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(input) &&
    (/[+/=]/.test(input) || (/[A-Z]/.test(input) && /[a-z]/.test(input) && /\d/.test(input)))
  ) {
    return {
      slug: 'base64-encoder-decoder',
      label: 'Base64 Encoder / Decoder',
      reason: 'Detected Base64-encoded string',
    };
  }

  // Multi-line CSV / TSV dataset
  if (input.includes('\n')) {
    const lines = input
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length >= 2) {
      const firstTabs = (lines[0].match(/\t/g) || []).length;
      const secondTabs = (lines[1].match(/\t/g) || []).length;
      const firstCommas = (lines[0].match(/,/g) || []).length;
      const secondCommas = (lines[1].match(/,/g) || []).length;
      if ((firstTabs >= 1 && firstTabs === secondTabs) || (firstCommas >= 1 && firstCommas === secondCommas)) {
        return {
          slug: 'json-csv-converter',
          label: 'CSV to JSON Converter',
          reason: 'Detected tabular CSV/TSV data',
        };
      }
    }
  }

  // YAML-like multi-line key: value
  if (input.includes('\n') && /^[a-zA-Z0-9_-]+:\s+.+/m.test(input) && !input.includes('{')) {
    return {
      slug: 'yaml-json-converter',
      label: 'YAML / JSON Converter',
      reason: 'Detected YAML configuration',
    };
  }

  // Markdown syntax (headings, fenced code blocks, or markdown links)
  if (/^#{1,6}\s+\S+/m.test(input) || /```[\s\S]*```/.test(input) || /\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(input)) {
    return {
      slug: 'markdown-live-editor',
      label: 'Markdown Live Editor',
      reason: 'Detected Markdown syntax',
    };
  }

  // Plain text fallback only for multi-line or long (>60 chars) pasted prose — never short search keywords
  if (input.includes('\n') || input.length > 60) {
    return {
      slug: 'word-character-counter',
      label: 'Word & Character Counter',
      reason: 'Analyze word count, reading time & density',
    };
  }

  return null;
}

export function detectMagicFile(file: File): MagicMatch {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (type === 'application/pdf' || name.endsWith('.pdf')) {
    return {
      slug: 'pdf-merger',
      label: 'PDF Merger (or Split / Redact)',
      reason: `Detected PDF file (${file.name})`,
    };
  }
  if (type === 'image/svg+xml' || name.endsWith('.svg')) {
    return {
      slug: 'svg-to-png-pdf-exporter',
      label: 'SVG to PNG/PDF Exporter',
      reason: `Detected SVG graphic (${file.name})`,
    };
  }
  if (type === 'image/webp' || name.endsWith('.webp')) {
    return {
      slug: 'webp-to-png-jpg-converter',
      label: 'WEBP to PNG/JPG Converter',
      reason: `Detected WEBP image (${file.name})`,
    };
  }
  if (type.startsWith('image/')) {
    return {
      slug: 'jpg-png-to-webp-converter',
      label: 'JPG/PNG to WEBP Converter',
      reason: `Detected image file (${file.name})`,
    };
  }
  if (name.endsWith('.csv') || type === 'text/csv') {
    return {
      slug: 'json-csv-converter',
      label: 'CSV to JSON Converter',
      reason: `Detected CSV dataset (${file.name})`,
    };
  }
  return {
    slug: 'sha-hash-generator',
    label: 'SHA-256 / SHA-512 File Hasher',
    reason: `Detected file (${file.name}) — compute local checksum`,
  };
}