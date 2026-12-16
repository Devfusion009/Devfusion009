// Cards that only depend on config.json: hero header, code "about" card,
// services, tech stack, buttons and the call-to-action banner.
import { C, Doc, esc, fit, glyph, icon, measure, mix, onDark, panel, r, resolveTech, wrap, chip, label } from './svg.mjs';

// Deterministic PRNG so decorations do not change between runs (no noisy diffs).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// HEADER (hero banner)
// ---------------------------------------------------------------------------
export function header(cfg) {
  const W = 840;
  const H = 300;
  const doc = new Doc(W, H, {
    title: `${cfg.name}: ${cfg.role}`,
    desc: `${cfg.role} specialising in ${cfg.specialties.join(', ')}. ${cfg.typing.join('. ')}.`,
  });
  const x0 = 44;

  doc.style(
    '.blob{transform-box:fill-box;transform-origin:center}' +
      '.b1{animation:d1 17s ease-in-out infinite alternate}' +
      '.b2{animation:d2 21s ease-in-out infinite alternate}' +
      '.b3{animation:d3 19s ease-in-out infinite alternate}' +
      '@keyframes d1{to{transform:translate(70px,26px) scale(1.12)}}' +
      '@keyframes d2{to{transform:translate(-90px,-24px) scale(1.18)}}' +
      '@keyframes d3{to{transform:translate(-40px,40px) scale(.9)}}' +
      '.pulse{transform-box:fill-box;transform-origin:center;animation:pl 2.2s ease-out infinite}' +
      '@keyframes pl{0%{transform:scale(1);opacity:.65}100%{transform:scale(3.2);opacity:0}}' +
      '.halo{animation:hl 3.6s ease-in-out infinite}' +
      '@keyframes hl{0%,100%{opacity:.25}50%{opacity:.85}}' +
      '.tw{animation:tw 4s ease-in-out infinite}' +
      '@keyframes tw{0%,100%{opacity:.15}50%{opacity:.9}}' +
      '.sweep{animation:sw 5.5s cubic-bezier(.6,0,.4,1) infinite}' +
      '@keyframes sw{0%{transform:translateX(-160px)}100%{transform:translateX(1000px)}}' +
      '.rise{animation:rs .9s cubic-bezier(.2,.7,.2,1) both}' +
      '@keyframes rs{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
  );

  doc.def(
    `<clipPath id="hc"><rect width="${W}" height="${H}" rx="18"/></clipPath>` +
      `<radialGradient id="ra"><stop offset="0" stop-color="${C.indigo}" stop-opacity=".55"/><stop offset="1" stop-color="${C.indigo}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="rb"><stop offset="0" stop-color="${C.violet}" stop-opacity=".45"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="rc"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".32"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>` +
      `<pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0v28" stroke="#94A3B8" stroke-opacity=".09"/></pattern>` +
      `<radialGradient id="gm" cx=".78" cy=".45" r=".55"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
      `<mask id="gmask"><rect width="${W}" height="${H}" fill="url(#gm)"/></mask>` +
      `<linearGradient id="name" x1="${x0}" y1="0" x2="${x0 + 470}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E0E7FF"/><stop offset="1" stop-color="${C.cyanL}"/></linearGradient>` +
      `<linearGradient id="edge" x1="600" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.indigoL}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>` +
      `<linearGradient id="line" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.indigo}" stop-opacity="0"/><stop offset=".25" stop-color="${C.indigo}"/><stop offset=".6" stop-color="${C.violet}"/><stop offset=".9" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="hb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigoL}" stop-opacity=".5"/><stop offset=".5" stop-color="#94A3B8" stop-opacity=".12"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".35"/></linearGradient>` +
      `<radialGradient id="node"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".55"/><stop offset="1" stop-color="${C.indigo}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="pk"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${C.cyanL}" stop-opacity=".9"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>`,
  );

  const parts = [];
  parts.push(`<g clip-path="url(#hc)">`);
  parts.push(`<rect width="${W}" height="${H}" fill="${C.bg0}"/>`);
  parts.push(`<ellipse class="blob b1" cx="170" cy="30" rx="330" ry="210" fill="url(#ra)"/>`);
  parts.push(`<ellipse class="blob b2" cx="720" cy="290" rx="360" ry="220" fill="url(#rb)"/>`);
  parts.push(`<ellipse class="blob b3" cx="560" cy="-10" rx="240" ry="170" fill="url(#rc)"/>`);
  parts.push(`<rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gmask)"/>`);

  // twinkling particles
  const rand = rng(7);
  const keepOut = [
    [30, 30, 330, 74], // availability pill
    [30, 76, 560, 182], // name + role
    [30, 188, 440, 222], // typing line
    [30, 232, 610, 274], // highlight chips
  ];
  let placed = 0;
  for (let tries = 0; placed < 24 && tries < 400; tries += 1) {
    const px = 16 + rand() * (W - 32);
    const py = 12 + rand() * (H - 24);
    const pr = 0.6 + rand() * 1.1;
    const delay = rand() * 4;
    const dur = 3 + rand() * 3;
    if (keepOut.some(([a, b, c, d]) => px > a && px < c && py > b && py < d)) continue;
    placed += 1;
    parts.push(`<circle class="tw" cx="${r(px)}" cy="${r(py)}" r="${r(pr)}" fill="#fff" style="animation-delay:${r(delay)}s;animation-duration:${r(dur)}s"/>`);
  }

  // neural network motif (AI / automation / cloud)
  const layers = [
    [610, [92, 150, 208]],
    [700, [64, 122, 180, 238]],
    [790, [112, 192]],
  ].map(([x, ys]) => ys.map((y) => [x, y]));
  const edges = [];
  for (let l = 0; l < layers.length - 1; l += 1) {
    for (const a of layers[l]) for (const b of layers[l + 1]) edges.push([a, b]);
  }
  parts.push(`<g stroke="url(#edge)" stroke-opacity=".26" stroke-width="1">`);
  for (const [a, b] of edges) parts.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`);
  parts.push('</g>');
  const routes = [
    [0, 1, 0, 3.4, 0],
    [1, 2, 1, 3.0, 0.8],
    [2, 3, 1, 3.8, 1.6],
    [0, 2, 0, 3.2, 2.2],
    [1, 0, 0, 3.6, 2.9],
    [2, 1, 1, 3.1, 0.4],
    [1, 3, 1, 3.5, 1.2],
  ];
  for (const [i, j, k, dur, begin] of routes) {
    const [a, b, c] = [layers[0][i], layers[1][j], layers[2][k]];
    const path = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`;
    parts.push(
      `<circle r="7" fill="url(#pk)" opacity="0">` +
        `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/>` +
        `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
        `</circle>`,
    );
  }
  let n = 0;
  for (const layer of layers) {
    for (const [x, y] of layer) {
      parts.push(`<circle class="halo" cx="${x}" cy="${y}" r="16" fill="url(#node)" style="animation-delay:${r((n * 0.45) % 3.6)}s"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="6" fill="${C.bg1}" stroke="url(#edge)" stroke-width="1.6"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="${C.cyanL}"/>`);
      n += 1;
    }
  }

  // availability pill
  let y = 40;
  if (cfg.availability) {
    const txt = cfg.availability.toUpperCase();
    const tw = measure(txt, 'inter-600', 10.5, 1.3);
    const pw = tw + 40;
    parts.push(`<g class="rise">`);
    parts.push(`<rect x="${x0}" y="${y}" width="${r(pw)}" height="26" rx="13" fill="${C.green}" fill-opacity=".09" stroke="${C.green}" stroke-opacity=".35"/>`);
    parts.push(`<circle class="pulse" cx="${x0 + 15}" cy="${y + 13}" r="3.6" fill="${C.green}"/>`);
    parts.push(`<circle cx="${x0 + 15}" cy="${y + 13}" r="3.6" fill="${C.green}"/>`);
    parts.push(doc.text(txt, { x: x0 + 27, y: y + 17, size: 10.5, font: 'inter-600', fill: '#A7F3D0', ls: 1.3 }));
    parts.push('</g>');
  }

  // name
  parts.push(`<g class="rise" style="animation-delay:.1s">`);
  parts.push(doc.text(cfg.name, { x: x0 - 2, y: 128, size: 56, font: 'grotesk-700', fill: 'url(#name)', ls: -1.4 }));
  parts.push('</g>');

  // role line: "Software Engineer · AI · Automation · Cloud"
  const sep = '  ·  ';
  let roleW = measure(cfg.role, 'inter-600', 17);
  const specs = [];
  for (const s of cfg.specialties) {
    const add = measure(sep + s, 'inter-500', 17);
    if (roleW + add > 520) break;
    roleW += add;
    specs.push(s);
  }
  const specTspans = specs
    .map((s) => `<tspan fill="${C.indigoL}">${esc(sep.replace(/ /g, ' '))}</tspan><tspan class="${doc.f('inter-500')}" fill="${C.sub}">${esc(s)}</tspan>`)
    .join('');
  parts.push(
    `<g class="rise" style="animation-delay:.2s"><text x="${x0}" y="165" class="${doc.f('inter-600')}" font-size="17" fill="${C.text}">${esc(cfg.role)}${specTspans}</text></g>`,
  );

  // typing terminal line
  parts.push(`<g class="rise" style="animation-delay:.3s">${typing(doc, cfg.typing, x0, 210)}</g>`);

  // highlight chips
  let cx = x0;
  const chipParts = [];
  cfg.highlights.forEach((h, i) => {
    const size = 12;
    const w = measure(h, 'inter-500', size) + 24;
    if (cx + w > x0 + 540) return;
    const first = i === 0;
    chipParts.push(
      `<rect x="${r(cx)}" y="240" width="${r(w)}" height="26" rx="13" fill="${first ? C.indigo : '#94A3B8'}" fill-opacity="${first ? 0.18 : 0.07}" stroke="${first ? C.indigoL : '#94A3B8'}" stroke-opacity="${first ? 0.55 : 0.2}"/>` +
        doc.text(h, { x: cx + 12, y: 257, size, font: 'inter-500', fill: first ? '#E0E7FF' : C.sub }),
    );
    cx += w + 8;
  });
  parts.push(`<g class="rise" style="animation-delay:.4s">${chipParts.join('')}</g>`);

  // bottom accent line with a travelling shine
  parts.push(`<rect y="${H - 2}" width="${W}" height="2" fill="url(#line)" opacity=".9"/>`);
  parts.push(`<rect class="sweep" y="${H - 2}" width="160" height="2" fill="url(#shine)"/>`);
  parts.push('</g>');
  parts.push(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" stroke="url(#hb)"/>`);
  return doc.render(parts.join('\n'));
}

/** Terminal-style typing animation (SMIL, discrete steps, monospace). */
function typing(doc, phrases, x, y) {
  const size = 15;
  const cw = measure('M', 'mono-400', size);
  const promptW = measure('> ', 'mono-700', size);
  const tx = x + promptW;
  const perChar = 0.055;
  const hold = 1.9;
  const delChar = 0.022;
  const gap = 0.35;
  // build a timeline of (time, width) per phrase
  let t = 0;
  const tracks = [];
  for (const p of phrases) {
    const len = [...p].length;
    const ev = [[t, 0]];
    for (let k = 1; k <= len; k += 1) ev.push([t + k * perChar, k * cw]);
    const tHold = t + len * perChar + hold;
    for (let k = 1; k <= len; k += 1) ev.push([tHold + k * delChar, (len - k) * cw]);
    t = tHold + len * delChar + gap;
    tracks.push(ev);
  }
  const T = t;
  const key = (ev) => {
    const times = [0];
    const vals = [0];
    for (const [tt, v] of ev) {
      const kt = r(tt / T, 5);
      if (kt <= times[times.length - 1]) {
        vals[vals.length - 1] = r(v);
        continue;
      }
      times.push(kt);
      vals.push(r(v));
    }
    return { times: times.join(';'), vals: vals.join(';') };
  };
  const parts = [];
  parts.push(doc.text('>', { x, y, size, font: 'mono-700', fill: C.cyan }));
  const cursorEv = [];
  phrases.forEach((p, i) => {
    const id = doc.id('tc');
    const { times, vals } = key(tracks[i]);
    const full = r([...p].length * cw + 2);
    doc.def(
      `<clipPath id="${id}"><rect x="${r(tx)}" y="${y - size}" height="${size + 8}" width="${i === 0 ? full : 0}">` +
        `<animate attributeName="width" dur="${r(T)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${times}" values="${vals}"/>` +
        `</rect></clipPath>`,
    );
    parts.push(`<g clip-path="url(#${id})">${doc.text(p, { x: tx, y, size, font: 'mono-400', fill: C.text })}</g>`);
    cursorEv.push(...tracks[i]);
  });
  const ck = key(cursorEv.sort((a, b) => a[0] - b[0]));
  const cursorVals = ck.vals
    .split(';')
    .map((v) => r(tx + Number(v) + 1))
    .join(';');
  const firstX = r(tx + [...phrases[0]].length * cw + 1);
  parts.push(
    `<rect x="${firstX}" y="${y - size + 2}" width="${r(cw * 0.62)}" height="${size + 2}" rx="1" fill="${C.cyan}">` +
      `<animate attributeName="x" dur="${r(T)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${ck.times}" values="${cursorVals}"/>` +
      `<animate attributeName="opacity" dur="1.05s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.55" values="1;0"/>` +
      `</rect>`,
  );
  return parts.join('');
}

// ---------------------------------------------------------------------------
// ABOUT: an editor window showing a tiny Python class built from config
// ---------------------------------------------------------------------------
const SYN = {
  kw: '#F472B6',
  cls: '#7DD3FC',
  fn: '#67E8F9',
  str: '#A7F3D0',
  doc: '#7F8BA6',
  attr: '#E8ECF5',
  self: '#FCA5A5',
  punc: '#8D99B3',
  const: '#FBBF24',
  param: '#FDBA74',
  type: '#C4B5FD',
};

function codeLines(about) {
  const L = [];
  const pad = Math.max(...Object.keys(about.fields).map((k) => k.length));
  L.push([['class ', 'kw'], [about.className, 'cls'], ['(', 'punc'], [about.baseClass, 'cls'], ['):', 'punc']]);
  L.push([['    """', 'doc'], [about.docstring, 'doc'], ['"""', 'doc']]);
  L.push([]);
  L.push([['    def ', 'kw'], ['__init__', 'fn'], ['(', 'punc'], ['self', 'self'], ['):', 'punc']]);
  for (const [k, v] of Object.entries(about.fields)) {
    const head = [['        ', 'punc'], ['self', 'self'], ['.', 'punc'], [k.padEnd(pad), 'attr'], [' = ', 'punc']];
    if (!Array.isArray(v)) {
      L.push([...head, [`"${v}"`, 'str']]);
      continue;
    }
    const startCol = 8 + 'self.'.length + pad + ' = '.length; // column of "["
    const maxCol = 74;
    let line = [...head, ['[', 'punc']];
    let col = startCol + 1;
    v.forEach((item, i) => {
      const tok = `"${item}"`;
      const tail = i === v.length - 1 ? ']' : ',';
      const need = tok.length + tail.length;
      if (i > 0 && col + 1 + need > maxCol) {
        L.push(line);
        line = [[' '.repeat(startCol + 1), 'punc']];
        col = startCol + 1;
      } else if (i > 0) {
        line.push([' ', 'punc']);
        col += 1;
      }
      line.push([tok, 'str'], [tail, 'punc']);
      col += need;
    });
    L.push(line);
  }
  L.push([]);
  L.push([['    def ', 'kw'], ['build', 'fn'], ['(', 'punc'], ['self', 'self'], [', ', 'punc'], ['idea', 'param'], [': ', 'punc'], ['str', 'type'], [') -> ', 'punc'], ['"Software"', 'str'], [':', 'punc']]);
  const ret = [['        return ', 'kw'], ['ship', 'fn'], ['(', 'punc'], ['idea', 'param']];
  for (const p of about.principles) ret.push([', ', 'punc'], [p, 'param'], ['=', 'punc'], ['True', 'const']);
  ret.push([')', 'punc']);
  L.push(ret);
  // trim trailing spaces tokens
  return L.map((line) => line.filter(([s]) => s.length));
}

export function about(cfg) {
  const W = 840;
  const lines = codeLines(cfg.about);
  const lh = 22;
  const top = 44;
  const codeTop = top + 30;
  const status = 28;
  const H = codeTop + lines.length * lh + 6 + status;
  const doc = new Doc(W, H, {
    title: `About ${cfg.name}`,
    desc: `${cfg.about.className}: ${cfg.about.docstring} Role: ${cfg.about.fields.role}. Experience: ${cfg.about.fields.experience}. Focus: ${[].concat(cfg.about.fields.focus).join(', ')}. Stack: ${[].concat(cfg.about.fields.stack).join(', ')}.`,
  });
  const size = 13.5;
  const cw = measure('M', 'mono-400', size);
  doc.style(
    '.ln{animation:ln .55s cubic-bezier(.2,.7,.2,1) both}' +
      '@keyframes ln{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}' +
      '.cur{animation:cb 1.05s steps(1) infinite}' +
      '@keyframes cb{0%{opacity:1}55%{opacity:0}}',
  );
  doc.def(
    `<clipPath id="win"><rect width="${W}" height="${H}" rx="14"/></clipPath>` +
      `<linearGradient id="sb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.indigo}"/><stop offset=".55" stop-color="${C.violet}"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>` +
      `<linearGradient id="tabl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.indigoL}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>`,
  );
  const p = [];
  p.push(panel(doc, { w: W, h: H, rx: 14, glow: C.violet, glowAt: [1, 0], glowOpacity: 0.16 }));
  p.push(`<g clip-path="url(#win)">`);
  // title bar
  p.push(`<rect width="${W}" height="${top}" fill="#0A0F1D"/>`);
  p.push(`<path d="M0 ${top}.5H${W}" stroke="${C.line}"/>`);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((c, i) => p.push(`<circle cx="${22 + i * 19}" cy="${top / 2}" r="6" fill="${c}"/>`));
  const tabX = 92;
  const tabLabel = `${cfg.about.className.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase()}.py`;
  const tabW = measure(tabLabel, 'inter-500', 12.5) + 66;
  p.push(`<rect x="${tabX}" y="8" width="${r(tabW)}" height="${top - 8 + 1}" rx="8" fill="${C.bg2}"/>`);
  p.push(`<rect x="${tabX}" y="${top - 6}" width="${r(tabW)}" height="7" fill="${C.bg2}"/>`);
  p.push(`<rect x="${tabX + 10}" y="8" width="${r(tabW - 20)}" height="2" rx="1" fill="url(#tabl)"/>`);
  p.push(icon(resolveTech('python'), tabX + 14, 19, 14, '#7DB8F0'));
  p.push(doc.text(tabLabel, { x: tabX + 35, y: 31, size: 12.5, font: 'inter-500', fill: C.text }));
  p.push(doc.text('×', { x: tabX + tabW - 16, y: 31, size: 13, font: 'inter-400', fill: C.muted, anchor: 'middle' }));
  p.push(doc.text(`~/profile/${tabLabel}`, { x: W - 22, y: 31, size: 11.5, font: 'mono-400', fill: C.muted, anchor: 'end' }));

  // gutter + code
  p.push(`<rect y="${top + 1}" width="${W}" height="${H - top - status - 1}" fill="${C.bg2}" opacity=".55"/>`);
  const gx = 46;
  const cx = 64;
  let lastLen = 0;
  lines.forEach((tokens, i) => {
    const y = codeTop + i * lh;
    p.push(doc.text(String(i + 1), { x: gx, y, size: 12, font: 'mono-400', fill: '#3A4660', anchor: 'end' }));
    if (!tokens.length) return;
    let col = 0;
    const spans = tokens
      .map(([s, k]) => {
        const out = `<tspan x="${r(cx + col * cw)}" fill="${SYN[k]}">${esc(s.replace(/ /g, ' '))}</tspan>`;
        col += [...s].length;
        return out;
      })
      .join('');
    lastLen = col;
    p.push(`<g class="ln" style="animation-delay:${r(0.15 + i * 0.09)}s"><text y="${y}" class="${doc.f('mono-400')}" font-size="${size}">${spans}</text></g>`);
  });
  // active line highlight + cursor on the last line
  const lastY = codeTop + (lines.length - 1) * lh;
  p.push(`<rect x="0" y="${lastY - 15}" width="${W}" height="${lh}" fill="${C.indigo}" opacity=".07"/>`);
  p.push(`<g class="ln" style="animation-delay:${r(0.15 + lines.length * 0.09)}s"><rect class="cur" x="${r(cx + lastLen * cw + 2)}" y="${lastY - 13}" width="2" height="17" fill="${C.cyan}"/></g>`);

  // minimap
  const mx = W - 74;
  p.push(`<rect x="${mx - 10}" y="${top + 10}" width="64" height="${lines.length * 5 + 16}" rx="4" fill="#94A3B8" opacity=".04"/>`);
  lines.forEach((tokens, i) => {
    let col = 0;
    for (const [s, k] of tokens) {
      const len = [...s].length;
      if (s.trim()) p.push(`<rect x="${r(mx + col * 0.62)}" y="${top + 18 + i * 5}" width="${r(Math.max(1, len * 0.62))}" height="2.2" rx="1" fill="${SYN[k]}" opacity=".55"/>`);
      col += len;
    }
  });

  // status bar
  const sy = H - status;
  p.push(`<rect y="${sy}" width="${W}" height="${status}" fill="url(#sb)"/>`);
  const left = [`${cfg.about.fields.role}`, `${cfg.about.fields.experience}`];
  let sx = 16;
  p.push(glyph('code', sx, sy + 7, 14, '#fff', 2.2));
  sx += 22;
  for (const item of left) {
    p.push(doc.text(item, { x: sx, y: sy + 18.5, size: 11.5, font: 'inter-600', fill: '#fff' }));
    sx += measure(item, 'inter-600', 11.5) + 18;
  }
  const right = [`Ln ${lines.length}, Col ${lastLen + 1}`, 'UTF-8', 'Python'];
  let rx = W - 16;
  for (const item of right) {
    p.push(doc.text(item, { x: rx, y: sy + 18.5, size: 11.5, font: 'inter-500', fill: '#fff', anchor: 'end', attrs: 'fill-opacity=".92"' }));
    rx -= measure(item, 'inter-500', 11.5) + 18;
  }
  p.push('</g>');
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// SERVICES: 2x2 grid of capability tiles
// ---------------------------------------------------------------------------
const TILE_COLORS = [
  [C.indigo, C.violet],
  [C.violet, C.pink],
  ['#0EA5E9', C.cyan],
  ['#10B981', C.cyan],
];

export function services(cfg) {
  const W = 840;
  const gap = 16;
  const tw = (W - gap) / 2;
  const th = 176;
  const rows = Math.ceil(cfg.services.length / 2);
  const H = rows * th + (rows - 1) * gap;
  const doc = new Doc(W, H, {
    title: 'What I build',
    desc: cfg.services.map((s) => `${s.title}: ${s.text}`).join(' '),
  });
  doc.style('.tile{animation:rs .7s cubic-bezier(.2,.7,.2,1) both}@keyframes rs{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}');
  doc.def(`<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>`);
  const p = [];
  cfg.services.forEach((s, i) => {
    const x = (i % 2) * (tw + gap);
    const y = Math.floor(i / 2) * (th + gap);
    const [c1, c2] = TILE_COLORS[i % TILE_COLORS.length];
    const gid = doc.id('ig');
    doc.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`);
    p.push(`<g class="tile" style="animation-delay:${r(i * 0.12)}s">`);
    p.push(panel(doc, { x, y, w: tw, h: th, rx: 16, glow: c1, glowAt: [0, 0], glowOpacity: 0.22 }));
    // icon badge with glow
    p.push(`<rect x="${x + 24}" y="${y + 26}" width="44" height="44" rx="12" fill="${c1}" opacity=".55" filter="url(#soft)"/>`);
    p.push(`<rect x="${x + 22}" y="${y + 22}" width="46" height="46" rx="13" fill="url(#${gid})"/>`);
    p.push(`<rect x="${x + 22.5}" y="${y + 22.5}" width="45" height="45" rx="12.5" stroke="#fff" stroke-opacity=".25"/>`);
    p.push(glyph(s.glyph, x + 33, y + 33, 24, '#fff', 1.9));
    p.push(doc.text(s.title, { x: x + 84, y: y + 43, size: 17, font: 'inter-600', fill: C.text }));
    p.push(doc.text(String(i + 1).padStart(2, '0'), { x: x + tw - 24, y: y + 42, size: 12, font: 'mono-400', fill: '#3A4660', anchor: 'end' }));
    p.push(`<rect x="${x + 84}" y="${y + 53}" width="28" height="2" rx="1" fill="url(#${gid})"/>`);
    const lines = wrap(s.text, 'inter-400', 13.5, tw - 46, 2);
    lines.forEach((ln, k) => p.push(doc.text(ln, { x: x + 22, y: y + 96 + k * 20, size: 13.5, font: 'inter-400', fill: C.sub })));
    let cx = x + 22;
    for (const t of s.tech) {
      const tech = resolveTech(t);
      const c = chip(doc, tech, cx, y + th - 46, { h: 26, size: 11.5, iconSize: 13, pad: 9 });
      if (cx + c.w > x + tw - 18) break;
      p.push(c.svg);
      cx += c.w + 7;
    }
    p.push('</g>');
  });
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// TECH STACK: categorised rows of brand chips
// ---------------------------------------------------------------------------
export function stack(cfg) {
  const W = 840;
  const chipH = 32;
  const lineH = 40;
  const padV = 14;
  const labelW = Math.max(...cfg.stack.map((g) => measure(g.label.toUpperCase(), 'inter-600', 11, 1.4)));
  const chipX = Math.max(160, Math.round(38 + labelW + 24));
  // lay out chips, wrapping onto extra lines inside each row
  const rows = cfg.stack.map((g) => {
    const lines = [[]];
    let cx = chipX;
    for (const item of g.items) {
      const tech = resolveTech(item);
      const w = chip({ text: () => '' , def() {}, id: () => '' }, tech, 0, 0, { h: chipH, size: 13, iconSize: 16, pad: 12 }).w;
      if (cx + w > W - 22 && lines[lines.length - 1].length) {
        lines.push([]);
        cx = chipX;
      }
      lines[lines.length - 1].push(tech);
      cx += w + 8;
    }
    return { g, lines, h: padV + lines.length * lineH - (lineH - chipH) + padV - 4 };
  });
  const H = rows.reduce((s, x) => s + x.h, 0) + 8;
  const doc = new Doc(W, H, {
    title: 'Tech stack',
    desc: cfg.stack.map((g) => `${g.label}: ${g.items.map((i) => resolveTech(i).title).join(', ')}`).join('. '),
  });
  doc.style('.row{animation:rs .6s cubic-bezier(.2,.7,.2,1) both}@keyframes rs{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}');
  const p = [panel(doc, { w: W, h: H, rx: 16, glow: C.cyan, glowAt: [1, 1], glowOpacity: 0.12 })];
  let y = 4;
  rows.forEach(({ g, lines, h }, i) => {
    if (i > 0) p.push(`<path d="M24 ${y}.5H${W - 24}" stroke="#94A3B8" stroke-opacity=".08"/>`);
    p.push(`<g class="row" style="animation-delay:${r(i * 0.1)}s">`);
    const mid = y + padV + chipH / 2;
    p.push(`<rect x="26" y="${mid - 6}" width="3" height="12" rx="1.5" fill="${[C.indigoL, C.violetL, C.cyan, C.green][i % 4]}"/>`);
    p.push(doc.text(g.label.toUpperCase(), { x: 38, y: mid + 4, size: 11, font: 'inter-600', fill: C.sub, ls: 1.4 }));
    lines.forEach((ln, li) => {
      let cx = chipX;
      const cy = y + padV + li * lineH;
      for (const tech of ln) {
        const c = chip(doc, tech, cx, cy, { h: chipH, size: 13, iconSize: 16, pad: 12, fill: 'rgba(148,163,184,0.06)' });
        p.push(c.svg);
        cx += c.w + 8;
      }
    });
    p.push('</g>');
    y += h;
  });
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// BUTTONS
// ---------------------------------------------------------------------------
export function button({ text, glyphName, primary = false, title }) {
  const h = 44;
  const size = 14;
  const font = 'inter-600';
  const tw = measure(text, font, size);
  // left: icon (46px incl. gap), right: 24px padding, plus the arrow on the primary button
  const w = Math.round(46 + tw + 24 + (primary ? 28 : 0));
  const doc = new Doc(w, h, { title: title || text, desc: title || text });
  doc.def(
    `<linearGradient id="bp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigo}"/><stop offset=".6" stop-color="${C.violet}"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>` +
      `<linearGradient id="bs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigoL}" stop-opacity=".55"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".25"/></linearGradient>` +
      `<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  );
  doc.style('.sh{animation:sh 3.2s ease-in-out infinite}@keyframes sh{0%{transform:translateX(-80px)}60%,100%{transform:translateX(' + (w + 80) + 'px)}}');
  const p = [];
  if (primary) {
    doc.def(`<clipPath id="bc"><rect width="${w}" height="${h}" rx="${h / 2}"/></clipPath><linearGradient id="shn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
    p.push(`<g clip-path="url(#bc)"><rect width="${w}" height="${h}" fill="url(#bp)"/><rect width="${w}" height="${h}" fill="url(#gl)"/><rect class="sh" width="60" height="${h}" fill="url(#shn)" transform="skewX(-20)"/></g>`);
    p.push(`<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${h / 2 - 0.5}" stroke="#fff" stroke-opacity=".28"/>`);
  } else {
    p.push(`<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${h / 2 - 0.5}" fill="${C.bg2}" stroke="url(#bs)"/>`);
  }
  p.push(glyph(glyphName, 20, (h - 18) / 2, 18, primary ? '#fff' : C.indigoL, 2));
  // textLength pins the label to its measured width, so a fallback font can never push it into the arrow
  p.push(doc.text(text, { x: 46, y: h / 2 + size * 0.36, size, font, fill: '#fff', attrs: `textLength="${r(tw)}" lengthAdjust="spacingAndGlyphs"` }));
  if (primary) p.push(glyph('arrowRight', 46 + tw + 14, (h - 16) / 2, 16, '#fff', 2.2));
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// CTA banner
// ---------------------------------------------------------------------------
export function cta(cfg) {
  const W = 840;
  const H = 236;
  const doc = new Doc(W, H, { title: cfg.cta.title, desc: `${cfg.cta.text} Email: ${cfg.contact.email}` });
  doc.style(
    '.orb{transform-origin:700px 118px;animation:spin 26s linear infinite}' +
      '.orb2{transform-origin:700px 118px;animation:spin 40s linear infinite reverse}' +
      '@keyframes spin{to{transform:rotate(360deg)}}' +
      '.glow{transform-box:fill-box;transform-origin:center;animation:gp 6s ease-in-out infinite alternate}' +
      '@keyframes gp{to{transform:scale(1.2) translate(-20px,10px)}}',
  );
  doc.def(
    `<clipPath id="cc"><rect width="${W}" height="${H}" rx="18"/></clipPath>` +
      `<radialGradient id="g1"><stop offset="0" stop-color="${C.violet}" stop-opacity=".5"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="g2"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".28"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="tt" x1="40" y1="0" x2="460" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E0E7FF"/><stop offset="1" stop-color="${C.violetL}"/></linearGradient>` +
      `<linearGradient id="ob" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigoL}" stop-opacity=".5"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".1"/></linearGradient>` +
      `<linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigoL}" stop-opacity=".55"/><stop offset=".5" stop-color="#94A3B8" stop-opacity=".12"/><stop offset="1" stop-color="${C.violet}" stop-opacity=".45"/></linearGradient>` +
      `<linearGradient id="ep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.indigo}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>` +
      `<pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#94A3B8" fill-opacity=".14"/></pattern>`,
  );
  const p = [`<g clip-path="url(#cc)">`, `<rect width="${W}" height="${H}" fill="${C.bg0}"/>`];
  p.push(`<ellipse class="glow" cx="720" cy="60" rx="300" ry="200" fill="url(#g1)"/>`);
  p.push(`<ellipse class="glow" cx="120" cy="240" rx="300" ry="160" fill="url(#g2)" style="animation-delay:-3s"/>`);
  p.push(`<rect x="560" width="${W - 560}" height="${H}" fill="url(#dots)"/>`);
  // orbit decoration
  p.push(`<g stroke="url(#ob)">`);
  [44, 74, 104].forEach((rr) => p.push(`<circle cx="700" cy="118" r="${rr}" stroke-dasharray="${rr === 74 ? '3 6' : 'none'}"/>`));
  p.push('</g>');
  p.push(`<g class="orb"><circle cx="744" cy="118" r="5" fill="${C.cyan}"/><circle cx="596" cy="118" r="3.5" fill="${C.violetL}"/></g>`);
  p.push(`<g class="orb2"><circle cx="700" cy="44" r="4" fill="${C.pink}"/><circle cx="700" cy="222" r="3" fill="${C.indigoL}"/></g>`);
  p.push(`<circle cx="700" cy="118" r="24" fill="url(#ep)"/>`);
  p.push(glyph('sparkle', 688, 106, 24, '#fff', 1.6));

  const x0 = 44;
  p.push(`<rect x="${x0}" y="40" width="3" height="12" rx="1.5" fill="${C.green}"/>`);
  p.push(doc.text('GET IN TOUCH', { x: x0 + 11, y: 50.5, size: 11, font: 'inter-600', fill: '#A7F3D0', ls: 1.6 }));
  p.push(doc.text(cfg.cta.title, { x: x0 - 1, y: 96, size: 34, font: 'grotesk-700', fill: 'url(#tt)', ls: -0.6 }));
  wrap(cfg.cta.text, 'inter-400', 15, 470, 2).forEach((ln, i) => p.push(doc.text(ln, { x: x0, y: 128 + i * 22, size: 15, font: 'inter-400', fill: C.sub })));
  // email pill
  const em = cfg.contact.email;
  const ew = measure(em, 'mono-400', 13.5) + 84;
  p.push(`<rect x="${x0}" y="170" width="${r(ew)}" height="40" rx="20" fill="url(#ep)"/>`);
  p.push(`<rect x="${x0 + 0.5}" y="170.5" width="${r(ew - 1)}" height="39" rx="19.5" stroke="#fff" stroke-opacity=".25"/>`);
  p.push(glyph('mail', x0 + 16, 181, 18, '#fff', 2));
  p.push(doc.text(em, { x: x0 + 42, y: 194.5, size: 13.5, font: 'mono-400', fill: '#fff' }));
  p.push(glyph('arrowRight', x0 + ew - 30, 182, 16, '#fff', 2.2));
  p.push('</g>');
  p.push(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" stroke="url(#cb)"/>`);
  return doc.render(p.join('\n'));
}
