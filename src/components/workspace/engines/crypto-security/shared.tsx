'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBlob } from '@/lib/browser/download-blob';

// --- Cryptographic Helpers ---

export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.trim());
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function formatPem(b64: string, label: string): string {
  const lines = b64.match(/.{1,64}/g) || [];
  return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----`;
}

export function randomInt(max: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(arr);
    val = arr[0];
  } while (val >= limit);
  return val % max;
}

export async function digestBuffer(
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512',
  bytes: Uint8Array
): Promise<Uint8Array> {
  const hashBuf = await crypto.subtle.digest(algorithm, toArrayBuffer(bytes));
  return new Uint8Array(hashBuf);
}

// Pure-TypeScript RFC 1321 MD5 implementation (SubtleCrypto does not support MD5)
const MD5_SHIFTS = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
];

const MD5_K = Array.from(
  { length: 64 },
  (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0
);

export function md5Bytes(data: Uint8Array): string {
  const origLen = data.length;
  const paddedLen = (((origLen + 8) >> 6) + 1) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(data);
  padded[origLen] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, (origLen << 3) >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(origLen / 0x20000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const M = new Uint32Array(16);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let j = 0; j < 16; j++) {
      M[j] = view.getUint32(offset + j * 4, true);
    }

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F: number;
      let g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }

      F = (F + A + MD5_K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      const rot = ((F << MD5_SHIFTS[i]) | (F >>> (32 - MD5_SHIFTS[i]))) >>> 0;
      B = (B + rot) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return bytesToHex(out);
}

export const DICEWARE_WORDS = [
  'amber', 'anchor', 'apple', 'arctic', 'arrow', 'aspen', 'atlas', 'autumn',
  'badge', 'bamboo', 'beacon', 'bison', 'blaze', 'blossom', 'boulder', 'breeze',
  'bridge', 'bronze', 'brook', 'cabin', 'cactus', 'canyon', 'carbon', 'cascade',
  'cedar', 'cinder', 'cipher', 'citadel', 'clover', 'cobalt', 'comet', 'compass',
  'copper', 'coral', 'crater', 'crimson', 'crystal', 'cypress', 'dagger', 'dawn',
  'delta', 'desert', 'diamond', 'dolphin', 'dragon', 'drift', 'dune', 'eagle',
  'echo', 'eclipse', 'elder', 'ember', 'emerald', 'engine', 'equinox', 'falcon',
  'feather', 'fern', 'fjord', 'flame', 'flint', 'forest', 'forge', 'fossil',
  'frost', 'galaxy', 'garnet', 'geyser', 'glacier', 'granite', 'griffin', 'grove',
  'harbor', 'harvest', 'hawk', 'hazel', 'helium', 'horizon', 'hunter', 'indigo',
  'island', 'ivory', 'jade', 'jaguar', 'jasper', 'juniper', 'kayak', 'kernel',
  'kestrel', 'kinetic', 'lagoon', 'lantern', 'laurel', 'legend', 'lemon', 'leopard',
  'lichen', 'lightning', 'linden', 'lotus', 'lunar', 'lynx', 'magnet', 'mango',
  'maple', 'marble', 'meadow', 'mercury', 'meteor', 'mineral', 'mirage', 'monarch',
  'monsoon', 'mosaic', 'mountain', 'nebula', 'nectar', 'nickel', 'nimbus', 'nomad',
  'north', 'nova', 'oasis', 'obsidian', 'ocean', 'olive', 'onyx', 'opal',
  'orbit', 'orchid', 'osprey', 'otter', 'paladin', 'panther', 'papaya', 'pebble',
  'pelican', 'pepper', 'phantom', 'phoenix', 'pine', 'pioneer', 'planet', 'plasma',
  'pluto', 'polar', 'poplar', 'prairie', 'prism', 'pulse', 'puma', 'python',
  'quartz', 'quasar', 'quiver', 'radar', 'rain', 'ranger', 'raven', 'redwood',
  'reef', 'relic', 'ridge', 'river', 'rocket', 'ruby', 'saffron', 'salmon',
  'sapphire', 'saturn', 'scarlet', 'sequoia', 'shadow', 'shield', 'sierra', 'signal',
  'silver', 'skylark', 'slate', 'solar', 'solstice', 'sonar', 'spark', 'sparrow',
  'spruce', 'starlight', 'steel', 'stone', 'storm', 'summit', 'sunrise', 'swift',
  'tango', 'tempest', 'thistle', 'thunder', 'tiger', 'timber', 'titanium', 'topaz',
  'torch', 'torrent', 'trail', 'trident', 'tundra', 'turbine', 'twilight', 'umber',
  'valley', 'vanguard', 'vector', 'velvet', 'vertex', 'viper', 'vivid', 'volcano',
  'vortex', 'voyager', 'walnut', 'warden', 'wave', 'whisper', 'wildfire', 'willow',
  'wind', 'winter', 'wolf', 'zenith', 'zephyr', 'zircon',
];

export function formatCrackTime(seconds: number): string {
  if (seconds < 1) return 'Instant (< 1 second)';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  const mins = seconds / 60;
  if (mins < 60) return `${Math.round(mins)} minutes`;
  const hours = mins / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  const days = hours / 24;
  if (days < 365) return `${Math.round(days)} days`;
  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years)} years`;
  if (years < 1e6) return `${(years / 1e3).toFixed(1)} thousand years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  return 'Centuries+ (> 1 trillion years)';
}

export function downloadText(content: string, filename: string) {
  downloadBlob(new Blob([content], { type: 'text/plain;charset=utf-8' }), filename);
}

export function useCopyState() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyValue = async (val: string, key = 'main') => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (!ok) return;
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };
  return { copiedKey, copyValue };
}

// --- Shared UI Primitives ---

export function ToggleCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2.5 bg-surface-subtle border border-border hover:border-border-strong rounded-lg px-3.5 py-2.5 cursor-pointer select-none transition">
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

export function HashRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="bg-surface-subtle border border-border/90 rounded-xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <CopyBtn copied={copied} onClick={onCopy} />
      </div>
      <code className="block text-xs font-mono text-emerald-600 dark:text-emerald-400 break-all">{value || '—'}</code>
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