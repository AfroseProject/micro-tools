import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { downloadBlob } from '@/lib/browser/download-blob';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { sanitizeWinAnsi, parsePageRange } from '@/lib/pdf/pdf-helpers';
import {
  formatCompactCount,
  formatRelativeTime,
  recordToolEvent,
  getToolKpi,
  getAllToolKpis,
  EMPTY_KPI,
} from '@/lib/analytics/tool-analytics';
import {
  detectMagicText,
  detectMagicFile,
  getFavorites,
  toggleFavorite,
  getRecents,
  recordRecent,
  saveMagicPayload,
  readMagicPayload,
  clearMagicPayload,
} from '@/lib/preferences/tool-preferences';
import {
  WORKSPACE_DOM_ID,
  buildSharedStateUrl,
  parseSharedStateFromHash,
  applySharedStateToWorkspace,
  registerToolStateAdapter,
  unregisterToolStateAdapter,
  hasToolStateAdapter,
  getSharedFieldCount,
  type SharedStatePayload,
  type SharedStateRecord,
} from '@/lib/sharing/url-state';
import { extractWorkspaceCardData } from '@/lib/sharing/share-card';
import { sanitizePreviewHtml } from '@/lib/security/sanitize-html';
import { createObjectUrlManager } from '@/hooks/useObjectUrl';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

function encodeBase64Url(text: string): string {
  return Buffer.from(text, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

describe('src/lib/pdf/pdf-helpers.ts', () => {
  it('sanitizeWinAnsi normalizes typography, replaces rupee symbol, and strips unsupported chars', () => {
    const input = '“Hello” ‘World’ — ₹500 🚀\nLine\t2';
    const output = sanitizeWinAnsi(input);
    assert.equal(output, '"Hello" \'World\' - INR 500 \nLine\t2');
  });

  it('parsePageRange handles single pages, ranges, reversed ranges, bounds, and deduplication', () => {
    assert.deepEqual(parsePageRange('1, 3-5, 4, 8-6', 10), [0, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(parsePageRange('0, 1-100, abc', 3), [0, 1, 2]);
    assert.deepEqual(parsePageRange('', 5), []);
  });
});

describe('src/lib/analytics/tool-analytics.ts', () => {
  const originalWindow = globalThis.window;
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    const ls = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true });
    Object.defineProperty(globalThis, 'window', {
      value: { dispatchEvent: () => true },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', {
      value: originalLocalStorage,
      configurable: true,
    });
  });

  it('formatCompactCount formats small, K, and M counts accurately', () => {
    assert.equal(formatCompactCount(0), '0');
    assert.equal(formatCompactCount(999), '999');
    assert.equal(formatCompactCount(1_500), '1.5K');
    assert.equal(formatCompactCount(2_500_000), '2.5M');
  });

  it('formatRelativeTime formats null, recent, minutes, hours, and days', () => {
    const now = Date.now();
    assert.equal(formatRelativeTime(null), 'Just opened');
    assert.equal(formatRelativeTime(now - 10_000), 'Just now');
    assert.equal(formatRelativeTime(now - 5 * 60_000), '5m ago');
    assert.equal(formatRelativeTime(now - 3 * 3600_000), '3h ago');
    assert.equal(formatRelativeTime(now - 2 * 86400_000), '2d ago');
  });

  it('records and retrieves per-tool KPI events in localStorage', () => {
    assert.deepEqual(getToolKpi('pdf-merger'), EMPTY_KPI);

    recordToolEvent('pdf-merger', 'views');
    recordToolEvent('pdf-merger', 'uses');
    recordToolEvent('pdf-merger', 'shares');

    const kpi = getToolKpi('pdf-merger');
    assert.equal(kpi.views, 1);
    assert.equal(kpi.uses, 1);
    assert.equal(kpi.clicks, 0);
    assert.equal(kpi.shares, 1);
    assert.ok(typeof kpi.lastUsedAt === 'number');
    assert.ok('pdf-merger' in getAllToolKpis());
  });
});

describe('src/lib/preferences/tool-preferences.ts', () => {
  const originalWindow = globalThis.window;
  const originalLocalStorage = globalThis.localStorage;
  const originalSessionStorage = globalThis.sessionStorage;

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
    });
    Object.defineProperty(globalThis, 'sessionStorage', {
      value: new MemoryStorage(),
      configurable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: { dispatchEvent: () => true },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
    Object.defineProperty(globalThis, 'localStorage', {
      value: originalLocalStorage,
      configurable: true,
    });
    Object.defineProperty(globalThis, 'sessionStorage', {
      value: originalSessionStorage,
      configurable: true,
    });
  });

  it('detectMagicText routes structured inputs to expected tools', () => {
    assert.equal(detectMagicText('ab'), null);
    assert.equal(
      detectMagicText('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc')?.slug,
      'jwt-decoder'
    );
    assert.equal(
      detectMagicText('data:image/png;base64,iVBORw0KGgo=')?.slug,
      'base64-image-converter'
    );
    assert.equal(detectMagicText('<svg><rect /></svg>')?.slug, 'svg-optimizer-cleaner');
    assert.equal(detectMagicText('curl -X GET https://example.com')?.slug, 'curl-converter');
    assert.equal(detectMagicText('{"ok": true}')?.slug, 'json-formatter-validator');
    assert.equal(detectMagicText('*/5 * * * *')?.slug, 'crontab-generator');
    assert.equal(detectMagicText('SELECT * FROM users')?.slug, 'sql-query-formatter');
    assert.equal(detectMagicText('192.168.1.0/24')?.slug, 'ip-subnet-cidr-calculator');
    assert.equal(detectMagicText('https://example.com/docs')?.slug, 'qr-code-generator');
    assert.equal(
      detectMagicText('Contact a@example.com or b@example.org')?.slug,
      'email-extractor'
    );
    assert.equal(detectMagicText('name: vault\nmode: local')?.slug, 'yaml-json-converter');
    assert.equal(
      detectMagicText('550e8400-e29b-41d4-a716-446655440000')?.slug,
      'uuid-ulid-generator'
    );
    assert.equal(detectMagicText('#4f46e5')?.slug, 'color-palette-generator');
    assert.equal(detectMagicText('name,role\nAlice,Admin')?.slug, 'json-csv-converter');
    assert.equal(detectMagicText('# Heading\nSome content')?.slug, 'markdown-live-editor');
    // Short catalog search terms must NOT trigger Word & Character Counter
    assert.equal(detectMagicText('pdf'), null);
    assert.equal(detectMagicText('resize'), null);
    assert.equal(detectMagicText('hash'), null);
    assert.equal(detectMagicText('invoice'), null);
    assert.equal(detectMagicText('Just a normal sentence here.'), null);
    // Multi-line or >60 char pasted prose routes to Word & Character Counter
    assert.equal(
      detectMagicText(
        'This is a much longer pasted paragraph with over sixty characters of plain prose text.'
      )?.slug,
      'word-character-counter'
    );
    assert.equal(
      detectMagicText('First line of notes\nSecond line of notes')?.slug,
      'word-character-counter'
    );
  });

  it('detectMagicFile routes file types to expected tools', () => {
    const fakeFile = (name: string, type: string) => ({ name, type }) as File;
    assert.equal(detectMagicFile(fakeFile('doc.pdf', 'application/pdf')).slug, 'pdf-merger');
    assert.equal(
      detectMagicFile(fakeFile('logo.svg', 'image/svg+xml')).slug,
      'svg-to-png-pdf-exporter'
    );
    assert.equal(
      detectMagicFile(fakeFile('photo.webp', 'image/webp')).slug,
      'webp-to-png-jpg-converter'
    );
    assert.equal(
      detectMagicFile(fakeFile('photo.png', 'image/png')).slug,
      'jpg-png-to-webp-converter'
    );
    assert.equal(detectMagicFile(fakeFile('data.csv', 'text/csv')).slug, 'json-csv-converter');
    assert.equal(
      detectMagicFile(fakeFile('archive.bin', 'application/octet-stream')).slug,
      'sha-hash-generator'
    );
  });

  it('manages favorites, capped recents (max 8), and magic payload handoff', () => {
    assert.deepEqual(getFavorites(), []);
    toggleFavorite('pdf-merger');
    toggleFavorite('jwt-decoder');
    assert.deepEqual(getFavorites(), ['jwt-decoder', 'pdf-merger']);
    toggleFavorite('pdf-merger');
    assert.deepEqual(getFavorites(), ['jwt-decoder']);

    for (let i = 1; i <= 10; i++) {
      recordRecent(`tool-${i}`);
    }
    const recents = getRecents();
    assert.equal(recents.length, 8);
    assert.equal(recents[0], 'tool-10');

    saveMagicPayload('json-formatter-validator', '{"a":1}');
    assert.equal(readMagicPayload('jwt-decoder'), null);
    assert.equal(readMagicPayload('json-formatter-validator'), '{"a":1}');
    clearMagicPayload();
    assert.equal(readMagicPayload('json-formatter-validator'), null);
  });
});

describe('src/lib/sharing/url-state.ts & share-card.ts', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', { value: originalWindow, configurable: true });
  });

  it('handles SSR guards cleanly when window is undefined', () => {
    Object.defineProperty(globalThis, 'window', { value: undefined, configurable: true });
    assert.equal(WORKSPACE_DOM_ID, 'qt-workspace');
    assert.equal(buildSharedStateUrl('pdf-merger').url, null);
    assert.equal(parseSharedStateFromHash('pdf-merger'), null);
    assert.deepEqual(extractWorkspaceCardData(), { metrics: [], swatches: [], snippet: '' });
  });

  it('parses valid #qt= Base64URL payloads and rejects mismatched/corrupted hashes', () => {
    const payload: SharedStatePayload = {
      v: 1,
      slug: 'json-formatter-validator',
      controls: [{ idx: 0, tag: 'TEXTAREA', type: 'textarea', val: '{"hello":"🌍"}' }],
    };
    const hash = `#qt=${encodeBase64Url(JSON.stringify(payload))}`;

    Object.defineProperty(globalThis, 'window', {
      value: { location: { hash } },
      configurable: true,
    });

    assert.deepEqual(parseSharedStateFromHash('json-formatter-validator'), payload);
    assert.equal(parseSharedStateFromHash('different-slug'), null);

    Object.defineProperty(globalThis, 'window', {
      value: { location: { hash: '#qt=!!!not-valid-base64!!!' } },
      configurable: true,
    });
    assert.equal(parseSharedStateFromHash('json-formatter-validator'), null);
  });

  it('round-trips declarative v2 adapter state without DOM or _valueTracker coupling', () => {
    const slug = 'compound-interest-calculator';
    let hydrated: SharedStateRecord | null = null;

    const cleanup = registerToolStateAdapter(slug, {
      serialize: () => ({ principal: 25000, rate: 7.5, monthly: true, note: 'Retirement 🚀' }),
      hydrate: (data) => {
        hydrated = data;
        return Object.keys(data).length;
      },
    });

    try {
      assert.equal(hasToolStateAdapter(slug), true);
      Object.defineProperty(globalThis, 'window', {
        value: { location: { origin: 'https://vault.local', pathname: `/tools/${slug}`, hash: '' } },
        configurable: true,
      });

      const built = buildSharedStateUrl(slug);
      assert.equal(built.error, null);
      assert.equal(built.fieldCount, 4);
      assert.ok(built.url && built.url.startsWith(`https://vault.local/tools/${slug}#qt=`));

      const hash = built.url.slice(built.url.indexOf('#qt='));
      Object.defineProperty(globalThis, 'window', {
        value: { location: { hash } },
        configurable: true,
      });

      const parsed = parseSharedStateFromHash(slug);
      assert.ok(parsed && parsed.v === 2);
      assert.equal(getSharedFieldCount(parsed), 4);

      const applied = applySharedStateToWorkspace(null, parsed);
      assert.equal(applied, 4);
      assert.deepEqual(hydrated, {
        principal: 25000,
        rate: 7.5,
        monthly: true,
        note: 'Retirement 🚀',
      });
    } finally {
      cleanup();
      assert.equal(hasToolStateAdapter(slug), false);
    }
  });

  it('enforces the 12 KB URL limit and handles empty/unregister adapter edge cases', () => {
    const slug = 'markdown-live-editor';
    registerToolStateAdapter(slug, {
      serialize: () => ({ body: 'x'.repeat(13000) }),
      hydrate: () => 0,
    });

    Object.defineProperty(globalThis, 'window', {
      value: { location: { origin: 'https://vault.local', pathname: `/tools/${slug}`, hash: '' } },
      configurable: true,
    });

    const tooLarge = buildSharedStateUrl(slug);
    assert.equal(tooLarge.url, null);
    assert.match(tooLarge.error || '', /12 KB/i);

    unregisterToolStateAdapter(slug);
    assert.equal(hasToolStateAdapter(slug), false);
  });
});

describe('src/lib/security/sanitize-html.ts', () => {
  it('strips scripts, dangerous tags, unquoted event handlers, and javascript: URIs while preserving safe Markdown HTML', () => {
    const hostile = [
      '<h1>Title</h1>',
      '<p>Hello <strong>World</strong></p>',
      '<script>alert(1)</script>',
      '<img src="x" onerror=alert(1)>',
      '<svg onload=alert(2)><circle /></svg>',
      '<iframe srcdoc="<script>alert(3)</script>"></iframe>',
      '<a href="javascript:alert(4)">Click</a>',
      '<a href="https://example.com/docs">Safe Link</a>',
    ].join('');

    const clean = sanitizePreviewHtml(hostile);
    assert.ok(clean.includes('<h1>Title</h1>'));
    assert.ok(clean.includes('<strong>World</strong>'));
    assert.ok(clean.includes('https://example.com/docs'));
    assert.doesNotMatch(clean, /<script|<svg|<iframe/i);
    assert.doesNotMatch(clean, /onerror|onload|srcdoc/i);
    assert.doesNotMatch(clean, /javascript:/i);
  });
});

describe('src/hooks/useObjectUrl.ts', () => {
  it('revokes previous blob URL on replacement, reset, and dispose', () => {
    let seq = 0;
    const revoked: string[] = [];
    const manager = createObjectUrlManager({
      createObjectURL: () => `blob:test-${++seq}`,
      revokeObjectURL: (u) => {
        revoked.push(u);
      },
    });

    const first = manager.setFromBlob(new Blob(['a']));
    assert.equal(first, 'blob:test-1');
    assert.equal(manager.getCurrent(), 'blob:test-1');
    assert.deepEqual(revoked, []);

    const second = manager.setFromBlob(new Blob(['b']));
    assert.equal(second, 'blob:test-2');
    assert.deepEqual(revoked, ['blob:test-1']);

    assert.equal(manager.setFromBlob(null), null);
    assert.equal(manager.getCurrent(), null);
    assert.deepEqual(revoked, ['blob:test-1', 'blob:test-2']);

    const third = manager.setFromBlob(new Blob(['c']));
    assert.equal(third, 'blob:test-3');
    manager.dispose();
    assert.equal(manager.getCurrent(), null);
    assert.deepEqual(revoked, ['blob:test-1', 'blob:test-2', 'blob:test-3']);
  });
});

describe('src/lib/browser/download-blob.ts', () => {
  it('triggers anchor download and defers URL.revokeObjectURL by revokeDelayMs', async () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const origDocument = globalThis.document;

    let clicked = false;
    const fakeAnchor = {
      href: '',
      download: '',
      click() {
        clicked = true;
      },
    };
    const revoked: string[] = [];

    URL.createObjectURL = () => 'blob:dl-test-1';
    URL.revokeObjectURL = (u: string) => {
      revoked.push(u);
    };
    (globalThis as unknown as { document: { createElement: (tag: string) => typeof fakeAnchor } }).document = {
      createElement: () => fakeAnchor,
    };

    try {
      downloadBlob(new Blob(['hello'], { type: 'text/plain' }), 'sample.txt', 25);
      assert.equal(fakeAnchor.href, 'blob:dl-test-1');
      assert.equal(fakeAnchor.download, 'sample.txt');
      assert.equal(clicked, true);
      assert.deepEqual(revoked, []);

      await new Promise((resolve) => setTimeout(resolve, 60));
      assert.deepEqual(revoked, ['blob:dl-test-1']);
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
      if (origDocument === undefined) {
        delete (globalThis as { document?: Document }).document;
      } else {
        globalThis.document = origDocument;
      }
    }
  });
});

describe('src/lib/browser/copy-to-clipboard.ts', () => {
  it('falls back to document.execCommand copy when navigator.clipboard is unavailable', async () => {
    const origWindow = globalThis.window;
    const origDocument = globalThis.document;
    const origNavigator = globalThis.navigator;

    let appendedValue = '';
    let execCalled = false;
    let removed = false;

    const fakeTextarea = {
      value: '',
      style: {} as Record<string, string>,
      parentNode: {
        removeChild: () => {
          removed = true;
        },
      },
      setAttribute: () => {},
      focus: () => {},
      select: () => {},
      setSelectionRange: () => {},
    };

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: {
        body: {
          appendChild: (el: typeof fakeTextarea) => {
            appendedValue = el.value;
          },
        },
        activeElement: null,
        createElement: () => fakeTextarea,
        execCommand: (cmd: string) => {
          execCalled = cmd === 'copy';
          return execCalled;
        },
      },
      configurable: true,
    });

    try {
      const ok = await copyToClipboard('http://10.0.0.5:3000/tools/pdf-merger');
      assert.equal(ok, true);
      assert.equal(execCalled, true);
      assert.equal(removed, true);
      assert.equal(appendedValue, 'http://10.0.0.5:3000/tools/pdf-merger');
    } finally {
      Object.defineProperty(globalThis, 'window', { value: origWindow, configurable: true });
      Object.defineProperty(globalThis, 'document', { value: origDocument, configurable: true });
      Object.defineProperty(globalThis, 'navigator', { value: origNavigator, configurable: true });
    }
  });
});
