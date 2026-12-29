const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'HR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'PRE',
  'CODE',
  'STRONG',
  'B',
  'EM',
  'I',
  'DEL',
  'S',
  'U',
  'SUB',
  'SUP',
  'A',
  'IMG',
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'TH',
  'TD',
  'SPAN',
  'DIV',
]);

const DROP_WITH_CONTENT_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'SVG',
  'MATH',
  'FORM',
  'NOSCRIPT',
  'TEMPLATE',
  'TEXTAREA',
  'TITLE',
  'BASE',
  'META',
  'LINK',
]);

const ALLOWED_ATTRS_BY_TAG: Record<string, Set<string>> = {
  A: new Set(['href', 'title', 'rel', 'target']),
  IMG: new Set(['src', 'alt', 'title', 'width', 'height']),
  TH: new Set(['colspan', 'rowspan', 'align']),
  TD: new Set(['colspan', 'rowspan', 'align']),
};

function isSafeUrl(url: string, allowDataImage: boolean): boolean {
  const normalized = url.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
  if (!normalized) return false;
  if (
    normalized.startsWith('#') ||
    normalized.startsWith('/') ||
    normalized.startsWith('./') ||
    normalized.startsWith('../')
  ) {
    return true;
  }
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('mailto:')
  ) {
    return true;
  }
  if (allowDataImage && /^data:image\/(png|jpeg|jpg|gif|webp);base64,/i.test(normalized)) {
    return true;
  }
  // Allow relative paths without a scheme (e.g. "docs/guide.html")
  if (!/^[a-z][a-z0-9+.-]*:/i.test(normalized)) {
    return true;
  }
  return false;
}

function sanitizeWithRegexFallback(html: string): string {
  return html
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|noscript|template)[\s\S]*?>[\s\S]*?<\/\1>/gi,
      ''
    )
    .replace(/<(script|style|iframe|object|embed|svg|math|form|base|meta|link)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:srcdoc|formaction|xlink:href)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s+(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*'|[^\s>]*(?:javascript|vbscript):[^\s>]*)/gi,
      ''
    );
}

/**
 * Sanitizes HTML rendered from Markdown for safe DOM preview and HTML export.
 * Uses an allowlist DOMParser walk in browsers and a strict multi-pass fallback in SSR/Node.
 */
export function sanitizePreviewHtml(html: string): string {
  if (!html) return '';

  if (typeof DOMParser === 'undefined') {
    return sanitizeWithRegexFallback(html);
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');

  const cleanNode = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 8) {
        // Remove HTML comments
        node.removeChild(child);
        continue;
      }
      if (child.nodeType !== 1) continue;

      const el = child as Element;
      const tag = el.tagName.toUpperCase();

      if (DROP_WITH_CONTENT_TAGS.has(tag)) {
        node.removeChild(el);
        continue;
      }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap unknown/disallowed tags while preserving sanitized text/children
        cleanNode(el);
        while (el.firstChild) {
          node.insertBefore(el.firstChild, el);
        }
        node.removeChild(el);
        continue;
      }

      const allowedAttrs = ALLOWED_ATTRS_BY_TAG[tag] ?? new Set<string>();
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        if (!allowedAttrs.has(name)) {
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === 'href' && !isSafeUrl(attr.value, false)) {
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === 'src' && !isSafeUrl(attr.value, true)) {
          el.removeAttribute(attr.name);
          continue;
        }
      }

      if (tag === 'A' && el.hasAttribute('href')) {
        el.setAttribute('rel', 'noopener noreferrer');
      }

      cleanNode(el);
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}
