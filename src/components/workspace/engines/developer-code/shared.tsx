'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// --- Pure Developer Helpers ---

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function generateUlid(): string {
  let now = Date.now();
  let timePart = '';
  for (let i = 0; i < 10; i++) {
    timePart = CROCKFORD[now % 32] + timePart;
    now = Math.floor(now / 32);
  }
  const randBytes = new Uint8Array(16);
  crypto.getRandomValues(randBytes);
  let randPart = '';
  for (let i = 0; i < 16; i++) {
    randPart += CROCKFORD[randBytes[i] & 31];
  }
  return timePart + randPart;
}

export function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function base64ToUtf8(b64: string): string {
  const binary = atob(b64.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function formatSqlQuery(raw: string): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  const clauses = [
    'SELECT',
    'FROM',
    'WHERE',
    'INNER JOIN',
    'LEFT JOIN',
    'RIGHT JOIN',
    'FULL JOIN',
    'CROSS JOIN',
    'JOIN',
    'ON',
    'GROUP BY',
    'ORDER BY',
    'HAVING',
    'LIMIT',
    'OFFSET',
    'UNION ALL',
    'UNION',
    'INSERT INTO',
    'VALUES',
    'UPDATE',
    'SET',
    'DELETE FROM',
  ];
  let out = normalized;
  clauses.forEach((kw) => {
    const re = new RegExp(`\\b${kw}\\b`, 'gi');
    out = out.replace(re, `\n${kw}`);
  });
  out = out.replace(/\b(AND|OR)\b/gi, '\n  $1');
  out = out.replace(/,\s*/g, ',\n  ');
  return out.trim();
}

export function formatCodeSimple(
  code: string,
  lang: 'html' | 'css' | 'js',
  minify: boolean
): string {
  if (minify) {
    if (lang === 'html') {
      return code
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/>\s+</g, '><')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{};:,])\s*/g, '$1')
      .trim();
  }

  if (lang === 'html') {
    const tokens = code.replace(/>\s*</g, '>\n<').split('\n');
    let indent = 0;
    return tokens
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return '';
        if (/^<\//.test(trimmed)) indent = Math.max(0, indent - 1);
        const pad = '  '.repeat(indent);
        if (
          /^<[^/!?][^>]*[^/]>$/.test(trimmed) &&
          !/^<(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)\b/i.test(trimmed) &&
          !trimmed.includes('</')
        ) {
          indent += 1;
        }
        return pad + trimmed;
      })
      .filter(Boolean)
      .join('\n');
  }

  const expanded = code
    .replace(/\s+/g, ' ')
    .replace(/\{/g, ' {\n')
    .replace(/\}/g, '\n}\n')
    .replace(/;/g, ';\n');

  let level = 0;
  return expanded
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('}')) level = Math.max(0, level - 1);
      const pad = '  '.repeat(level);
      if (trimmed.endsWith('{')) level += 1;
      return pad + trimmed;
    })
    .filter(Boolean)
    .join('\n');
}

export function parseCurlCommand(cmd: string, target: 'fetch' | 'axios' | 'python'): string {
  const cleaned = cmd.replace(/\\\r?\n/g, ' ').trim();
  const urlMatch = cleaned.match(/https?:\/\/[^\s'"]+/);
  const url = urlMatch ? urlMatch[0] : 'https://api.example.com/v1/resource';

  const methodMatch = cleaned.match(/(?:-X|--request)\s+['"]?([A-Z]+)['"]?/i);
  const dataMatch = cleaned.match(/(?:-d|--data|--data-raw|--data-binary)\s+(['"])([\s\S]*?)\1/);
  const method = methodMatch ? methodMatch[1].toUpperCase() : dataMatch ? 'POST' : 'GET';

  const headers: Record<string, string> = {};
  const headerRe = /(?:-H|--header)\s+(['"])([^'"]+)\1/g;
  let m: RegExpExecArray | null;
  while ((m = headerRe.exec(cleaned)) !== null) {
    const idx = m[2].indexOf(':');
    if (idx > 0) {
      headers[m[2].slice(0, idx).trim()] = m[2].slice(idx + 1).trim();
    }
  }

  const body = dataMatch ? dataMatch[2] : null;
  const headerEntries = Object.keys(headers).length > 0;

  if (target === 'fetch') {
    const opts: string[] = [`  method: '${method}',`];
    if (headerEntries) {
      opts.push(`  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')},`);
    }
    if (body) {
      opts.push(`  body: ${JSON.stringify(body)},`);
    }
    return `const response = await fetch('${url}', {\n${opts.join('\n')}\n});\nconst data = await response.json();\nconsole.log(data);`;
  }

  if (target === 'axios') {
    const opts: string[] = [`  method: '${method}',`, `  url: '${url}',`];
    if (headerEntries) {
      opts.push(`  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')},`);
    }
    if (body) {
      opts.push(`  data: ${body.trim().startsWith('{') ? body : JSON.stringify(body)},`);
    }
    return `import axios from 'axios';\n\nconst { data } = await axios({\n${opts.join('\n')}\n});\nconsole.log(data);`;
  }

  const pyLines = [`import requests`, ``, `url = "${url}"`];
  if (headerEntries) {
    pyLines.push(`headers = ${JSON.stringify(headers, null, 2)}`);
  }
  if (body) {
    pyLines.push(`payload = ${JSON.stringify(body)}`);
  }
  const args = [
    `url`,
    headerEntries ? `headers=headers` : null,
    body ? `data=payload` : null,
  ]
    .filter(Boolean)
    .join(', ');
  pyLines.push(`response = requests.${method.toLowerCase()}(${args})`);
  pyLines.push(`print(response.json())`);
  return pyLines.join('\n');
}

export function jsonToTsInterfaces(value: unknown, rootName = 'Root'): string {
  const interfaces: string[] = [];

  const capitalize = (s: string) =>
    s
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr: string) => chr.toUpperCase())
      .replace(/^[a-z]/, (c) => c.toUpperCase()) || 'Item';

  const inferType = (val: unknown, name: string): string => {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const itemTypes = Array.from(new Set(val.map((v) => inferType(v, `${name}Item`))));
      return itemTypes.length === 1 ? `${itemTypes[0]}[]` : `(${itemTypes.join(' | ')})[]`;
    }
    if (typeof val === 'object') {
      const ifaceName = capitalize(name);
      const entries = Object.entries(val as Record<string, unknown>);
      const props = entries.map(([k, v]) => {
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${safeKey}: ${inferType(v, k)};`;
      });
      interfaces.push(`export interface ${ifaceName} {\n${props.join('\n')}\n}`);
      return ifaceName;
    }
    return typeof val;
  };

  if (Array.isArray(value)) {
    const typeRef = inferType(value, rootName);
    interfaces.push(`export type ${rootName}List = ${typeRef};`);
  } else if (typeof value === 'object' && value !== null) {
    inferType(value, rootName);
  } else {
    return `export type ${rootName} = ${typeof value};`;
  }

  return interfaces.reverse().join('\n\n');
}

export function prettifyGraphql(raw: string): string {
  const spaced = raw
    .replace(/\s+/g, ' ')
    .replace(/\{/g, ' {\n')
    .replace(/\}/g, '\n}\n')
    .replace(/,\s*/g, ', ');

  let level = 0;
  return spaced
    .split('\n')
    .map((l) => {
      const t = l.trim();
      if (!t) return '';
      if (t.startsWith('}')) level = Math.max(0, level - 1);
      const pad = '  '.repeat(level);
      if (t.endsWith('{')) level += 1;
      return pad + t;
    })
    .filter(Boolean)
    .join('\n');
}

export function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    num = ((num << 8) | n) >>> 0;
  }
  return num;
}

export function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

export function xmlNodeToJson(node: Element): unknown {
  const obj: Record<string, unknown> = {};
  if (node.attributes.length > 0) {
    const attrs: Record<string, string> = {};
    for (let i = 0; i < node.attributes.length; i++) {
      const a = node.attributes[i];
      attrs[a.name] = a.value;
    }
    obj['@attributes'] = attrs;
  }

  const children = Array.from(node.children);
  if (children.length === 0) {
    const text = (node.textContent || '').trim();
    if (Object.keys(obj).length === 0) return text;
    if (text) obj['#text'] = text;
    return obj;
  }

  for (const child of children) {
    const key = child.nodeName;
    const val = xmlNodeToJson(child);
    if (key in obj) {
      const existing = obj[key];
      obj[key] = Array.isArray(existing) ? [...existing, val] : [existing, val];
    } else {
      obj[key] = val;
    }
  }
  return obj;
}

import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
export { sanitizePreviewHtml } from '@/lib/security/sanitize-html';

// --- Shared UI Primitives ---

export function useCopyFlag() {
  const [copied, setCopied] = useState(false);
  const copyText = async (val: string) => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return { copied, copyText };
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5 bg-surface-subtle border border-border hover:border-border-strong rounded-lg px-3.5 py-2.5 cursor-pointer transition">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-indigo-500"
      />
      <span className="text-xs sm:text-sm text-foreground">{label}</span>
    </label>
  );
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-subtle border border-border rounded-xl p-4">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="text-base font-semibold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-1 break-all">
        {value}
      </div>
    </div>
  );
}

export function RangeRow({
  label,
  val,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  val: number;
  min: number;
  max: number;
  unit: string;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
        <span>{label}</span>
        <span className="font-mono tabular-nums text-foreground">
          {val}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={val}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-500 cursor-pointer"
      />
    </div>
  );
}

export function CopyBtn({ copied, onClick }: { copied: boolean; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}