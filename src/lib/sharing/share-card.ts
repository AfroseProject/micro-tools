import { WORKSPACE_DOM_ID } from '@/lib/sharing/url-state';

export interface ShareCardMetric {
  label: string;
  value: string;
}

export interface ExtractedCardData {
  metrics: ShareCardMetric[];
  swatches: string[];
  snippet: string;
}

export interface ShareCardRenderOptions {
  toolName: string;
  category: string;
  tech: string;
  headline: string;
  note: string;
  metrics: ShareCardMetric[];
  swatches: string[];
  snippet: string;
  siteHost: string;
}

export function extractWorkspaceCardData(): ExtractedCardData {
  if (typeof window === 'undefined') {
    return { metrics: [], swatches: [], snippet: '' };
  }

  const container = document.getElementById(WORKSPACE_DOM_ID);
  if (!container) {
    return { metrics: [], swatches: [], snippet: '' };
  }

  // 1. Extract hex color swatches (e.g., Color Palette / Mesh Gradient)
  const textContent = container.innerText || '';
  const rawHexes = textContent.match(/#[0-9a-fA-F]{6}\b/g) || [];
  const swatches = Array.from(new Set(rawHexes.map((h) => h.toUpperCase()))).slice(0, 8);

  // 2. Extract structured stat/metric cards (explicit data-share-metric first, then rounded card fallback)
  const metrics: ShareCardMetric[] = [];
  const seenLabels = new Set<string>();
  const explicitCards = Array.from(
    container.querySelectorAll<HTMLElement>('[data-share-metric="true"]')
  );
  const fallbackCards = Array.from(
    container.querySelectorAll<HTMLElement>('div.rounded-xl, div.rounded-2xl')
  );
  const cardCandidates = Array.from(new Set([...explicitCards, ...fallbackCards]));

  for (const el of cardCandidates) {
    if (metrics.length >= 4) break;
    if (el.querySelector('textarea, input, table, canvas, svg')) continue;
    const children = Array.from(el.children) as HTMLElement[];
    if (children.length !== 2) continue;

    const first = (children[0].innerText || '').trim();
    const second = (children[1].innerText || '').trim();
    if (!first || !second || first.length > 36 || second.length > 40) continue;

    // Detect whether value is first (e.g. Word Counter Metric) or second (e.g. Financial Stat)
    const firstLooksNumeric = /^[$€£₹+\-]?\d[\d,.\s%a-zA-Z/]*$/.test(first);
    const label = firstLooksNumeric ? second : first;
    const value = firstLooksNumeric ? first : second;

    if (!seenLabels.has(label) && value !== '—') {
      seenLabels.add(label);
      metrics.push({ label, value });
    }
  }

  // 3. Extract a clean output snippet if present (readOnly textarea or code/pre block)
  let snippet = '';
  const readOnlyOut = container.querySelector<HTMLTextAreaElement>('textarea[readonly]');
  if (readOnlyOut && readOnlyOut.value.trim()) {
    snippet = readOnlyOut.value.trim().slice(0, 180);
  } else {
    const codeBlock = container.querySelector<HTMLElement>('pre, code');
    if (codeBlock && codeBlock.innerText.trim().length >= 8) {
      snippet = codeBlock.innerText.trim().slice(0, 180);
    }
  }

  return { metrics, swatches, snippet };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function renderShareCardCanvas(
  canvas: HTMLCanvasElement,
  opts: ShareCardRenderOptions
) {
  const W = 1200;
  const H = 630;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background deep navy gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#020617');
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient radial glows
  const glow1 = ctx.createRadialGradient(180, 110, 20, 180, 110, 420);
  glow1.addColorStop(0, 'rgba(99, 102, 241, 0.24)');
  glow1.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(1040, 520, 20, 1040, 520, 380);
  glow2.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  glow2.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Outer card frame
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 30);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.stroke();

  // Top Header: Brand + Privacy Pill
  drawRoundedRect(ctx, 76, 76, 42, 42, 10);
  ctx.fillStyle = '#4f46e5';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('>_', 85, 105);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('QuickTools', 132, 106);

  // Category tag
  ctx.fillStyle = '#818cf8';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(opts.category.toUpperCase(), 300, 104);

  // Right Privacy Badge
  drawRoundedRect(ctx, W - 360, 76, 284, 42, 21);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.font = '700 16px monospace';
  ctx.fillText('0 BYTES UPLOADED', W - 318, 103);

  // Main Headline
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 44px system-ui, -apple-system, sans-serif';
  const titleLines = wrapLines(ctx, opts.headline || opts.toolName, W - 152, 2);
  let cursorY = 188;
  for (const line of titleLines) {
    ctx.fillText(line, 76, cursorY);
    cursorY += 54;
  }

  // Optional custom note
  if (opts.note.trim()) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    const noteLines = wrapLines(ctx, opts.note, W - 152, 2);
    for (const line of noteLines) {
      ctx.fillText(line, 76, cursorY + 4);
      cursorY += 32;
    }
  }

  // Dynamic Result Showcase Area
  const boxTop = Math.max(cursorY + 24, 290);

  if (opts.swatches.length >= 3) {
    const count = Math.min(opts.swatches.length, 6);
    const gap = 16;
    const totalW = W - 152;
    const tileW = (totalW - gap * (count - 1)) / count;

    for (let i = 0; i < count; i++) {
      const sx = 76 + i * (tileW + gap);
      drawRoundedRect(ctx, sx, boxTop, tileW, 140, 18);
      ctx.fillStyle = opts.swatches[i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawRoundedRect(ctx, sx + 10, boxTop + 98, tileW - 20, 30, 8);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 15px monospace';
      ctx.fillText(opts.swatches[i], sx + 22, boxTop + 118);
    }
  } else if (opts.metrics.length > 0) {
    const count = Math.min(opts.metrics.length, 4);
    const gap = 18;
    const totalW = W - 152;
    const tileW = (totalW - gap * (count - 1)) / count;

    for (let i = 0; i < count; i++) {
      const m = opts.metrics[i];
      const mx = 76 + i * (tileW + gap);
      drawRoundedRect(ctx, mx, boxTop, tileW, 138, 20);
      ctx.fillStyle = i === 0 ? 'rgba(79, 70, 229, 0.22)' : 'rgba(2, 6, 23, 0.65)';
      ctx.fill();
      ctx.strokeStyle = i === 0 ? 'rgba(129, 140, 248, 0.55)' : 'rgba(51, 65, 85, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.fillText(m.label.slice(0, 22), mx + 22, boxTop + 44);

      ctx.fillStyle = i === 0 ? '#c7d2fe' : '#ffffff';
      ctx.font = '800 30px monospace';
      ctx.fillText(m.value.slice(0, 14), mx + 22, boxTop + 98);
    }
  } else if (opts.snippet) {
    drawRoundedRect(ctx, 76, boxTop, W - 152, 138, 20);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = '600 20px monospace';
    const codeLines = wrapLines(ctx, opts.snippet, W - 200, 3);
    codeLines.forEach((line, idx) => {
      ctx.fillText(line, 102, boxTop + 46 + idx * 32);
    });
  } else {
    drawRoundedRect(ctx, 76, boxTop, W - 152, 128, 20);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.6)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Runs 100% locally via ${opts.tech}`, 106, boxTop + 56);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('No sign-up • No file upload • Works in Airplane Mode', 106, boxTop + 92);
  }

  // Footer Watermark Strip
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(76, H - 112);
  ctx.lineTo(W - 76, H - 112);
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 18px monospace';
  ctx.fillText(`${opts.siteHost} • 100% Browser-Local Micro-Tools`, 76, H - 72);

  ctx.fillStyle = '#818cf8';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Engine: ${opts.tech}`, W - 76, H - 72);
  ctx.textAlign = 'left';
}