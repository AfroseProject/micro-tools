export const WORKSPACE_DOM_ID = 'qt-workspace';
const HASH_PREFIX = '#qt=';
const MAX_SERIALIZED_CHARS = 12000;

export interface SerializedControl {
  idx: number;
  tag: 'INPUT' | 'TEXTAREA' | 'SELECT';
  type: string;
  val: string | boolean;
}

export interface SharedStatePayload {
  v: 1;
  slug: string;
  controls: SerializedControl[];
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

export function buildSharedStateUrl(slug: string): {
  url: string | null;
  error: string | null;
  fieldCount: number;
} {
  if (typeof window === 'undefined') {
    return { url: null, error: 'Browser context required.', fieldCount: 0 };
  }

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
    if (el.tagName === 'INPUT') {
      const input = el as HTMLInputElement;
      const type = input.type.toLowerCase();
      return {
        idx,
        tag: 'INPUT',
        type,
        val: type === 'checkbox' || type === 'radio' ? input.checked : input.value,
      };
    }
    if (el.tagName === 'SELECT') {
      return {
        idx,
        tag: 'SELECT',
        type: 'select',
        val: (el as HTMLSelectElement).value,
      };
    }
    return {
      idx,
      tag: 'TEXTAREA',
      type: 'textarea',
      val: (el as HTMLTextAreaElement).value,
    };
  });

  const payload: SharedStatePayload = { v: 1, slug, controls };
  const json = JSON.stringify(payload);

  if (json.length > MAX_SERIALIZED_CHARS) {
    return {
      url: null,
      error: 'Content exceeds the 12 KB URL limit. Shorten the input to share via link.',
      fieldCount: controls.length,
    };
  }

  const encoded = encodeBase64Url(json);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return {
    url: `${baseUrl}${HASH_PREFIX}${encoded}`,
    error: null,
    fieldCount: controls.length,
  };
}

export function parseSharedStateFromHash(expectedSlug: string): SharedStatePayload | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith(HASH_PREFIX)) return null;

  try {
    const raw = decodeBase64Url(hash.slice(HASH_PREFIX.length));
    const parsed = JSON.parse(raw) as SharedStatePayload;
    if (
      parsed &&
      parsed.v === 1 &&
      parsed.slug === expectedSlug &&
      Array.isArray(parsed.controls)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

interface ReactTrackedElement {
  _valueTracker?: {
    getValue: () => string;
    setValue: (val: string) => void;
  };
}

function setNativeValue(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string
) {
  const prevValue = el.value;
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

  // Force React's internal value tracker to recognize the change
  const tracker = (el as unknown as ReactTrackedElement)._valueTracker;
  if (tracker) {
    tracker.setValue(prevValue);
  }
}

export function applySharedStateToWorkspace(
  container: HTMLElement,
  payload: SharedStatePayload
): number {
  const elements = getShareableControls(container);
  if (elements.length === 0) return 0;

  let applied = 0;

  for (const item of payload.controls) {
    const el = elements[item.idx];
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
        setNativeValue(input, item.val);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        applied++;
      }
    } else if (el.tagName === 'TEXTAREA' && typeof item.val === 'string') {
      if (el.value !== item.val) {
        setNativeValue(el, item.val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        applied++;
      }
    } else if (el.tagName === 'SELECT' && typeof item.val === 'string') {
      if (el.value !== item.val) {
        setNativeValue(el, item.val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        applied++;
      }
    }
  }

  return applied;
}