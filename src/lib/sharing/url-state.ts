export const WORKSPACE_DOM_ID = 'qt-workspace';
const HASH_PREFIX = '#qt=';
const MAX_SERIALIZED_CHARS = 12000;

export interface SerializedControl {
  idx: number;
  key?: string;
  tag: 'INPUT' | 'TEXTAREA' | 'SELECT';
  type: string;
  val: string | boolean;
}

export interface SharedStatePayloadV1 {
  v: 1;
  slug: string;
  controls: SerializedControl[];
}

export type SharedStateRecord = Record<string, string | number | boolean | null>;

export interface SharedStatePayloadV2 {
  v: 2;
  slug: string;
  data: SharedStateRecord;
}

export type SharedStatePayload = SharedStatePayloadV1 | SharedStatePayloadV2;

export interface ToolStateAdapter {
  /** Return non-sensitive, JSON-serializable tool state fields (exclude passwords/files). */
  serialize: () => SharedStateRecord;
  /** Apply hydrated state fields declaratively into React state. Returns count of applied fields. */
  hydrate: (data: SharedStateRecord) => number | void;
}

const TOOL_STATE_ADAPTERS = new Map<string, ToolStateAdapter>();

export function registerToolStateAdapter(slug: string, adapter: ToolStateAdapter): () => void {
  TOOL_STATE_ADAPTERS.set(slug, adapter);
  return () => {
    if (TOOL_STATE_ADAPTERS.get(slug) === adapter) {
      TOOL_STATE_ADAPTERS.delete(slug);
    }
  };
}

export function unregisterToolStateAdapter(slug: string): void {
  TOOL_STATE_ADAPTERS.delete(slug);
}

export function hasToolStateAdapter(slug: string): boolean {
  return TOOL_STATE_ADAPTERS.has(slug);
}

export function getSharedFieldCount(payload: SharedStatePayload): number {
  return payload.v === 2 ? Object.keys(payload.data).length : payload.controls.length;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function getControlSemanticKey(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
): string | undefined {
  const raw =
    el.getAttribute('data-state-key') ||
    el.getAttribute('name') ||
    el.getAttribute('id') ||
    el.getAttribute('aria-label') ||
    '';
  const trimmed = raw.trim();
  return trimmed ? trimmed : undefined;
}

function getShareableControls(
  container: HTMLElement
): Array<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
  const nodes = Array.from(
    container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      'input, textarea, select'
    )
  );

  return nodes.filter((el) => {
    if (el.getAttribute('data-no-share') === 'true') return false;
    if (el.tagName === 'INPUT') {
      const input = el as HTMLInputElement;
      const t = input.type.toLowerCase();
      if (t === 'password' || t === 'file' || t === 'hidden' || t === 'submit' || t === 'button') {
        return false;
      }
      if (input.readOnly) return false;
    }
    if (el.tagName === 'TEXTAREA' && (el as HTMLTextAreaElement).readOnly) {
      return false;
    }
    return true;
  });
}

function finalizePayloadUrl(payload: SharedStatePayload): {
  url: string | null;
  error: string | null;
  fieldCount: number;
} {
  const fieldCount = getSharedFieldCount(payload);
  const json = JSON.stringify(payload);

  if (json.length > MAX_SERIALIZED_CHARS) {
    return {
      url: null,
      error: 'Content exceeds the 12 KB URL limit. Shorten the input to share via link.',
      fieldCount,
    };
  }

  const encoded = encodeBase64Url(json);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return {
    url: `${baseUrl}${HASH_PREFIX}${encoded}`,
    error: null,
    fieldCount,
  };
}

export function buildSharedStateUrl(slug: string): {
  url: string | null;
  error: string | null;
  fieldCount: number;
} {
  if (typeof window === 'undefined') {
    return { url: null, error: 'Browser context required.', fieldCount: 0 };
  }

  // Primary declarative path: registered per-tool adapter (v2)
  const adapter = TOOL_STATE_ADAPTERS.get(slug);
  if (adapter) {
    const rawData = adapter.serialize();
    const entries = Object.entries(rawData).filter(
      ([, v]) =>
        typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' || v === null
    );
    if (entries.length === 0) {
      return {
        url: null,
        error: 'No shareable text or settings fields found (files and passwords are excluded for privacy).',
        fieldCount: 0,
      };
    }
    const payload: SharedStatePayloadV2 = {
      v: 2,
      slug,
      data: Object.fromEntries(entries),
    };
    return finalizePayloadUrl(payload);
  }

  // Fallback path for tools without an explicit adapter (v1 + semantic key metadata)
  const container = document.getElementById(WORKSPACE_DOM_ID);
  if (!container) {
    return { url: null, error: 'Tool workspace is still loading.', fieldCount: 0 };
  }

  const elements = getShareableControls(container);
  if (elements.length === 0) {
    return {
      url: null,
      error: 'No shareable text or settings fields found (files and passwords are excluded for privacy).',
      fieldCount: 0,
    };
  }

  const controls: SerializedControl[] = elements.map((el, idx) => {
    const key = getControlSemanticKey(el);
    if (el.tagName === 'INPUT') {
      const input = el as HTMLInputElement;
      const type = input.type.toLowerCase();
      return {
        idx,
        ...(key ? { key } : {}),
        tag: 'INPUT',
        type,
        val: type === 'checkbox' || type === 'radio' ? input.checked : input.value,
      };
    }
    if (el.tagName === 'SELECT') {
      return {
        idx,
        ...(key ? { key } : {}),
        tag: 'SELECT',
        type: 'select',
        val: (el as HTMLSelectElement).value,
      };
    }
    return {
      idx,
      ...(key ? { key } : {}),
      tag: 'TEXTAREA',
      type: 'textarea',
      val: (el as HTMLTextAreaElement).value,
    };
  });

  const payload: SharedStatePayloadV1 = { v: 1, slug, controls };
  return finalizePayloadUrl(payload);
}

export function parseSharedStateFromHash(expectedSlug: string): SharedStatePayload | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith(HASH_PREFIX)) return null;

  try {
    const raw = decodeBase64Url(hash.slice(HASH_PREFIX.length));
    const parsed = JSON.parse(raw) as Partial<SharedStatePayload>;
    if (!parsed || parsed.slug !== expectedSlug) return null;

    if (
      parsed.v === 2 &&
      parsed.data &&
      typeof parsed.data === 'object' &&
      !Array.isArray(parsed.data)
    ) {
      return parsed as SharedStatePayloadV2;
    }

    if (parsed.v === 1 && Array.isArray(parsed.controls)) {
      return parsed as SharedStatePayloadV1;
    }

    return null;
  } catch {
    return null;
  }
}

function setControlValueStandardsCompliant(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string
) {
  const proto =
    el.tagName === 'TEXTAREA'
      ? HTMLTextAreaElement.prototype
      : el.tagName === 'SELECT'
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;

  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  if (descriptor?.set) {
    descriptor.set.call(el, value);
  } else {
    el.value = value;
  }
}

function dispatchInputChange(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
  includeChange: boolean
) {
  const inputEvent =
    typeof InputEvent !== 'undefined'
      ? new InputEvent('input', {
          bubbles: true,
          inputType: 'insertReplacementText',
          data: value,
        })
      : new Event('input', { bubbles: true });
  el.dispatchEvent(inputEvent);
  if (includeChange) {
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

export function applySharedStateToWorkspace(
  container: HTMLElement | null,
  payload: SharedStatePayload
): number {
  // Primary declarative path (v2)
  if (payload.v === 2) {
    const adapter = TOOL_STATE_ADAPTERS.get(payload.slug);
    if (!adapter) return 0;
    const count = adapter.hydrate(payload.data);
    return typeof count === 'number' ? count : Object.keys(payload.data).length;
  }

  // Backward-compatible v1 DOM fallback (prefers semantic key match, then positional idx; zero _valueTracker)
  if (!container) return 0;
  const elements = getShareableControls(container);
  if (elements.length === 0) return 0;

  const byKey = new Map<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>();
  for (const el of elements) {
    const key = getControlSemanticKey(el);
    if (key && !byKey.has(key)) {
      byKey.set(key, el);
    }
  }

  let applied = 0;

  for (const item of payload.controls) {
    const el = (item.key ? byKey.get(item.key) : undefined) ?? elements[item.idx];
    if (!el || el.tagName !== item.tag) continue;

    if (el.tagName === 'INPUT') {
      const input = el as HTMLInputElement;
      const type = input.type.toLowerCase();
      if ((type === 'checkbox' || type === 'radio') && typeof item.val === 'boolean') {
        if (input.checked !== item.val) {
          input.click();
          applied++;
        }
      } else if (typeof item.val === 'string' && input.value !== item.val) {
        setControlValueStandardsCompliant(input, item.val);
        dispatchInputChange(input, item.val, true);
        applied++;
      }
    } else if (el.tagName === 'TEXTAREA' && typeof item.val === 'string') {
      const textarea = el as HTMLTextAreaElement;
      if (textarea.value !== item.val) {
        setControlValueStandardsCompliant(textarea, item.val);
        dispatchInputChange(textarea, item.val, false);
        applied++;
      }
    } else if (el.tagName === 'SELECT' && typeof item.val === 'string') {
      if (el.value !== item.val) {
        setControlValueStandardsCompliant(el, item.val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        applied++;
      }
    }
  }

  return applied;
}
