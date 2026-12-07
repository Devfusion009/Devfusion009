// Small SVG toolkit: documents with embedded (subset) fonts, text measuring,
// wrapping, colour helpers and brand icons. No dependencies.
import { readFileSync } from 'node:fs';

const here = (p) => new URL(p, import.meta.url);
const METRICS = JSON.parse(readFileSync(here('../fonts/metrics.json'), 'utf8'));
const ICONS = JSON.parse(readFileSync(here('../icons.json'), 'utf8')).icons;

// ---------------------------------------------------------------------------
// Palette (one design system for every card)
// ---------------------------------------------------------------------------
export const C = {
  bg0: '#060A15',
  bg1: '#0A1020',
  bg2: '#0E1629',
  card: '#0C1322',
  line: '#1B2539',
  text: '#E8ECF5',
  sub: '#A4AEC4',
  muted: '#6F7B97',
  faint: '#2A3550',
  indigo: '#6366F1',
  indigoL: '#A5B4FC',
  violet: '#8B5CF6',
  violetL: '#C4B5FD',
  cyan: '#22D3EE',
  cyanL: '#A5F3FC',
  pink: '#F472B6',
  green: '#34D399',
  amber: '#FBBF24',
};

const FAMILY = {
  inter: ["'PF Inter'", "'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif"],
  grotesk: ["'PF Grotesk'", "'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif"],
  mono: ["'PF Mono'", "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace"],
};

const fontCache = new Map();
function fontBase64(key) {
  if (!fontCache.has(key)) {
    fontCache.set(key, readFileSync(here(`../fonts/${key}.woff2`)).toString('base64'));
  }
  return fontCache.get(key);
}

// ---------------------------------------------------------------------------
// Escaping & formatting
// ---------------------------------------------------------------------------
export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const r = (n, d = 2) => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export function fmt(n) {
  if (n == null || Number.isNaN(n)) return '0';
  if (n >= 1e6) return `${r(n / 1e6, 1)}M`;
  if (n >= 1e4) return `${r(n / 1e3, 1)}k`;
  return n.toLocaleString('en-US');
}

// ---------------------------------------------------------------------------
// Text metrics (advance widths from the embedded fonts; kerning ignored)
// ---------------------------------------------------------------------------
export function measure(text, key, size, letterSpacing = 0) {
  const m = METRICS[key];
  if (!m) throw new Error(`Unknown font ${key}`);
  let w = 0;
  let n = 0;
  for (const ch of String(text)) {
    w += m.widths[ch.codePointAt(0)] ?? m.avg * 1.1;
    n += 1;
  }
  return w * size + letterSpacing * n;
}

/** Word-wrap `text` into at most `maxLines` lines no wider than `maxW`. */
export function wrap(text, key, size, maxW, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (measure(test, key, size) <= maxW) {
      cur = test;
      continue;
    }
    if (cur) lines.push(cur);
    cur = word;
    while (measure(cur, key, size) > maxW && cur.length > 1) {
      // hard-break very long tokens
      let cut = cur.length - 1;
      while (cut > 1 && measure(cur.slice(0, cut), key, size) > maxW) cut -= 1;
      lines.push(cur.slice(0, cut));
      cur = cur.slice(cut);
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length && measure(`${last}…`, key, size) > maxW) last = last.slice(0, -1).trimEnd();
    kept[maxLines - 1] = `${last.replace(/[\s,.;:–—-]+$/, '')}…`;
    return kept;
  }
  return lines;
}

/** Truncate a single line with an ellipsis so it fits `maxW`. */
export function fit(text, key, size, maxW) {
  let t = String(text);
  if (measure(t, key, size) <= maxW) return t;
  while (t.length && measure(`${t}…`, key, size) > maxW) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
}
const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

export function mix(a, b, t) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return toHex(x.map((c, i) => c + (y[i] - c) * t));
}

function luminance(hex) {
  const [R, G, B] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Brand colour made readable on the dark card background. */
export function onDark(hex, bg = C.bg2) {
  let c = hex.startsWith('#') ? hex : `#${hex}`;
  let i = 0;
  while (contrast(c, bg) < 3.2 && i < 10) {
    c = mix(c, '#FFFFFF', 0.18);
    i += 1;
  }
  return c;
}

// ---------------------------------------------------------------------------
// Icons: Simple Icons brand marks (vendored, CC0) + a few generic line glyphs
// ---------------------------------------------------------------------------
const EXTRA_ICONS = {
  playwright: { title: 'Playwright', hex: '2EAD33', glyph: 'play' },
  vscode: { title: 'VS Code', hex: '3E9FEA', glyph: 'code' },
};
const fetched = new Map();

/** Resolve "slug" or "slug:Custom label" into { title, hex, path|glyph }. */
export function resolveTech(spec) {
  const [slug, label] = String(spec).split(':');
  const key = slug.trim().toLowerCase();
  const base = ICONS[key] || EXTRA_ICONS[key] || fetched.get(key) || null;
  return {
    slug: key,
    title: label?.trim() || base?.title || slug,
    hex: base?.hex ? `#${base.hex}` : C.indigoL,
    path: base?.path || null,
    glyph: base?.glyph || (base ? null : 'dot'),
  };
}

/** Try to fetch icons that are not vendored (CI has network; local dev may not). */
export async function prefetchIcons(specs) {
  const missing = [...new Set(specs.map((s) => String(s).split(':')[0].trim().toLowerCase()))].filter(
    (k) => !ICONS[k] && !EXTRA_ICONS[k] && !fetched.has(k),
  );
  await Promise.all(
    missing.map(async (slug) => {
      try {
        const ctrl = AbortSignal.timeout(6000);
        const res = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@16/icons/${slug}.svg`, { signal: ctrl });
        if (!res.ok) return;
        const svg = await res.text();
        const path = svg.match(/<path d="([^"]+)"/)?.[1];
        const title = svg.match(/<title>([^<]+)<\/title>/)?.[1];
        if (path) fetched.set(slug, { title: title || slug, hex: 'A5B4FC', path });
      } catch {
        /* offline: falls back to a neutral glyph */
      }
    }),
  );
}

/** Generic 24x24 line glyphs (stroke based). */
export const GLYPHS = {
  play: '<circle cx="12" cy="12" r="9.5"/><path d="M10 8.2v7.6l6-3.8z" fill="currentColor" stroke="none"/>',
  code: '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
  dot: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 3.2 2.65 5.5 6.05.85-4.4 4.2 1.08 5.98L12 16.9l-5.38 2.83 1.08-5.98-4.4-4.2 6.05-.85z"/>',
  fork: '<circle cx="6.5" cy="5" r="2.2"/><circle cx="17.5" cy="5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6.5 7.2v1.3a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V7.2M12 11.5v5.3"/>',
  commit: '<circle cx="12" cy="12" r="3.6"/><path d="M2.5 12h5.9M15.6 12h5.9"/>',
  pr: '<circle cx="6" cy="5.5" r="2.2"/><circle cx="6" cy="18.5" r="2.2"/><circle cx="18" cy="18.5" r="2.2"/><path d="M6 7.7v8.6M18 16.3V9.5a3 3 0 0 0-3-3h-4.5"/><path d="m12.7 4.2-2.3 2.3 2.3 2.3"/>',
  issue: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  repo: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 3v6l1.75-1.2L12.5 9V3"/>',
  people: '<circle cx="9" cy="8" r="3.3"/><path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0"/><path d="M15.5 4.9a3.3 3.3 0 0 1 0 6.2M17.6 14a6.2 6.2 0 0 1 3.6 5.5"/>',
  users: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
  flame: '<path d="M12 21.5c-3.9 0-7-2.8-7-6.6 0-3.1 2-5.1 3.6-6.8.3 1.7 1.2 2.9 2.4 3.4C11 8.4 12.3 5 15.2 2.5c-.3 3 1 4.8 2.5 6.6 1.3 1.6 2.3 3.3 2.3 5.6 0 4-3.6 6.8-8 6.8z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  trophy: '<path d="M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5v1.5A3 3 0 0 0 7.6 10.5M16.5 6h3v1.5a3 3 0 0 1-3.1 3"/><path d="M12 14v3.5M8.5 20.5h7M9.5 17.5h5"/>',
  bolt: '<path d="M13.2 2.5 4.8 13.4h6.1l-1.1 8.1 8.4-10.9h-6.1z"/>',
  pulse: '<path d="M2.5 12.5h4l2.5-6 4 12 2.6-6h5.9"/>',
  arrowUpRight: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
  arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.8 6.5 8.2 6.3 8.2-6.3"/>',
  vision: '<path d="M3.5 8V5.8A2.3 2.3 0 0 1 5.8 3.5H8M16 3.5h2.2a2.3 2.3 0 0 1 2.3 2.3V8M20.5 16v2.2a2.3 2.3 0 0 1-2.3 2.3H16M8 20.5H5.8a2.3 2.3 0 0 1-2.3-2.3V16"/><path d="M6.5 12s2-3.6 5.5-3.6 5.5 3.6 5.5 3.6-2 3.6-5.5 3.6S6.5 12 6.5 12z"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  automation: '<path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.55 1.55M7.55 16.45 6 18M18 18l-1.55-1.55M7.55 7.55 6 6"/><circle cx="12" cy="12" r="3.6"/>',
  api: '<rect x="3.5" y="4" width="17" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2"/><path d="M7.5 7.25h.01M7.5 16.75h.01M11 7.25h5.5M11 16.75h5.5"/>',
  cloud: '<path d="M7 18.5h10.2a4.3 4.3 0 0 0 .5-8.57A6 6 0 0 0 6.2 9.6 4.5 4.5 0 0 0 7 18.5z"/>',
  sparkle: '<path d="M12 3c.6 3.9 2.1 5.4 6 6-3.9.6-5.4 2.1-6 6-.6-3.9-2.1-5.4-6-6 3.9-.6 5.4-2.1 6-6zM18.5 15.5c.3 1.7.9 2.3 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.2 2.2-.8 2.5-2.5z"/>',
};

/** Place a 24x24 icon (brand path or line glyph) at x,y with size s. */
export function icon(tech, x, y, s, color, strokeWidth = 1.8) {
  const k = s / 24;
  const t = `translate(${r(x)} ${r(y)}) scale(${r(k, 4)})`;
  if (tech.path) return `<path transform="${t}" d="${tech.path}" fill="${color}"/>`;
  return glyph(tech.glyph || 'dot', x, y, s, color, strokeWidth);
}

/** Line glyph; `strokeWidth` is in the glyph's own 24-unit space, so it scales with `s`. */
export function glyph(name, x, y, s, color, strokeWidth = 1.8) {
  const k = s / 24;
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${r(k, 4)})" fill="none" stroke="${color}" color="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[name] || GLYPHS.dot}</g>`;
}

// ---------------------------------------------------------------------------
// Document builder
// ---------------------------------------------------------------------------
export class Doc {
  constructor(width, height, { title = '', desc = '' } = {}) {
    this.w = width;
    this.h = height;
    this.title = title;
    this.desc = desc;
    this.fonts = new Set();
    this.css = [];
    this.defs = [];
    this.ids = 0;
  }

  /** CSS class for a font face, e.g. f('inter-600'). Registers it for embedding. */
  f(key) {
    if (!METRICS[key]) throw new Error(`Unknown font ${key}`);
    this.fonts.add(key);
    return `f-${key}`;
  }

  id(prefix = 'g') {
    this.ids += 1;
    return `${prefix}${this.ids}`;
  }

  def(markup) {
    this.defs.push(markup);
    return this;
  }

  style(css) {
    this.css.push(css);
    return this;
  }

  /** Text element. opts: x, y, size, font, fill, anchor, ls, cls, extra attrs. */
  text(str, { x, y, size, font, fill = C.text, anchor, ls, cls = '', attrs = '' }) {
    const classes = [this.f(font), cls].filter(Boolean).join(' ');
    const a = [
      `x="${r(x)}"`,
      `y="${r(y)}"`,
      `class="${classes}"`,
      `font-size="${size}"`,
      `fill="${fill}"`,
      anchor ? `text-anchor="${anchor}"` : '',
      ls ? `letter-spacing="${ls}"` : '',
      attrs,
    ]
      .filter(Boolean)
      .join(' ');
    return `<text ${a}>${esc(str)}</text>`;
  }

  render(body) {
    const faces = [...this.fonts]
      .sort()
      .map((key) => {
        const [fam, weight] = key.split('-');
        return `@font-face{font-family:${FAMILY[fam][0]};font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${fontBase64(key)}) format('woff2')}`;
      })
      .join('');
    const classes = [...this.fonts]
      .sort()
      .map((key) => {
        const [fam, weight] = key.split('-');
        return `.f-${key}{font-family:${FAMILY[fam][0]},${FAMILY[fam][1]};font-weight:${weight}}`;
      })
      .join('');
    const reduce = '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';
    const titleId = 'title';
    const descId = 'desc';
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" fill="none" role="img" aria-labelledby="${titleId} ${descId}">`,
      `<title id="${titleId}">${esc(this.title)}</title>`,
      `<desc id="${descId}">${esc(this.desc)}</desc>`,
      `<style>${faces}${classes}${this.css.join('')}${reduce}</style>`,
      this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '',
      body,
      '</svg>',
    ]
      .filter(Boolean)
      .join('\n');
  }
}

// ---------------------------------------------------------------------------
// Shared card chrome
// ---------------------------------------------------------------------------
/** Dark rounded panel with a soft gradient border and corner glow. */
export function panel(doc, { x = 0, y = 0, w, h, rx = 16, glow = C.indigo, glowAt = [0.08, 0], glowOpacity = 0.2 }) {
  const bg = doc.id('bg');
  const bd = doc.id('bd');
  const gl = doc.id('gl');
  doc.def(
    `<linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg1}"/></linearGradient>` +
      `<linearGradient id="${bd}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigoL}" stop-opacity=".42"/><stop offset=".45" stop-color="#94A3B8" stop-opacity=".12"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".22"/></linearGradient>` +
      `<radialGradient id="${gl}" cx="${glowAt[0]}" cy="${glowAt[1]}" r="0.9"><stop offset="0" stop-color="${glow}" stop-opacity="${glowOpacity}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>`,
  );
  return (
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="url(#${bg})"/>` +
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="url(#${gl})"/>` +
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rx}" stroke="url(#${bd})"/>`
  );
}

/** Small uppercase section label with an accent bar, e.g. "GITHUB STATS". */
export function label(doc, str, x, y, color = C.indigoL) {
  return (
    `<rect x="${x}" y="${y - 9}" width="3" height="11" rx="1.5" fill="${color}"/>` +
    doc.text(str.toUpperCase(), { x: x + 11, y, size: 11, font: 'inter-600', fill: C.sub, ls: 1.6 })
  );
}

/** Pill-shaped chip with optional icon. Returns { svg, w }. */
export function chip(doc, tech, x, y, { h = 26, size = 12, font = 'inter-500', fill = 'rgba(148,163,184,0.07)', stroke = 'rgba(148,163,184,0.16)', textColor = C.text, iconSize = 14, pad = 10 } = {}) {
  const hasIcon = Boolean(tech.path || tech.glyph);
  const label = tech.title;
  const tw = measure(label, font, size);
  const w = pad * 2 + tw + (hasIcon ? iconSize + 7 : 0);
  let svg = `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}"/>`;
  let tx = x + pad;
  if (hasIcon) {
    svg += icon(tech, tx, y + (h - iconSize) / 2, iconSize, onDark(tech.hex), 2);
    tx += iconSize + 7;
  }
  svg += doc.text(label, { x: tx, y: y + h / 2 + size * 0.36, size, font, fill: textColor });
  return { svg, w };
}
