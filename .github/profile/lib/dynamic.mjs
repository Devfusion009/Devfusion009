// Cards rendered from live GitHub data: stats, languages, activity chart,
// featured project cards and a framed contribution snake.
import { C, Doc, fit, fmt, glyph, label, measure, onDark, panel, r, wrap } from './svg.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
};
const monthYear = (iso) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const LANG_ALIAS = { 'Jupyter Notebook': 'Jupyter', 'Vim Script': 'Vim', 'Dockerfile': 'Docker' };

const FADE = '.fade{animation:fd .7s cubic-bezier(.2,.7,.2,1) both}@keyframes fd{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}';

// ---------------------------------------------------------------------------
// GitHub stats: metric list + contribution ring
// ---------------------------------------------------------------------------
export function statsCard(st, cfg) {
  const W = 415;
  const H = 220;
  const all = {
    stars: ['star', 'Stars earned', st.stars, C.amber],
    commits: ['commit', 'Total commits', st.commits, C.indigoL],
    prs: ['pr', 'Pull requests', st.pullRequests, C.violetL],
    issues: ['issue', 'Issues opened', st.issues, C.pink],
    repos: ['repo', 'Public repositories', st.publicRepos, C.cyan],
    contributedTo: ['people', 'Contributed to', st.contributedTo, C.green],
    forks: ['fork', 'Forks', st.forks, C.cyanL],
    followers: ['users', 'Followers', st.followers, C.violetL],
  };
  const order = cfg.stats?.rows || ['stars', 'commits', 'prs', 'issues', 'repos', 'contributedTo', 'forks'];
  const rows = order
    .map((k) => all[k])
    .filter(Boolean)
    .filter((row) => !(cfg.stats?.hideZero !== false && !row[2]))
    .slice(0, 6);
  const doc = new Doc(W, H, {
    title: 'GitHub stats',
    desc: `${rows.map(([, l, v]) => `${l}: ${v}`).join(', ')}. ${st.total} total contributions since ${monthYear(st.since)}.`,
  });
  doc.style(
    FADE +
      '.arc{animation:arc 1.8s cubic-bezier(.3,.7,.2,1) .2s both}@keyframes arc{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}',
  );
  doc.def(
    `<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigo}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>` +
      `<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`,
  );
  const p = [panel(doc, { w: W, h: H, glow: C.indigo })];
  p.push(label(doc, 'GitHub stats', 24, 36));
  const y0 = 68;
  const step = rows.length > 5 ? 26 : 30;
  rows.forEach(([g, l, v, color], i) => {
    const y = y0 + i * step;
    p.push(`<g class="fade" style="animation-delay:${r(0.08 * i)}s">`);
    p.push(glyph(g, 24, y - 12.5, 16, color, 1.9));
    p.push(doc.text(l, { x: 50, y, size: 13, font: 'inter-500', fill: C.sub }));
    p.push(doc.text(fmt(v), { x: 252, y, size: 13.5, font: 'inter-700', fill: C.text, anchor: 'end' }));
    p.push('</g>');
  });
  // ring
  const cx = 334;
  const cy = 120;
  const rad = 50;
  p.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" stroke="#94A3B8" stroke-opacity=".12" stroke-width="8"/>`);
  p.push(`<circle class="arc" cx="${cx}" cy="${cy}" r="${rad}" stroke="url(#ring)" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 ${cx} ${cy})" filter="url(#blur)" opacity=".55"/>`);
  p.push(`<circle class="arc" cx="${cx}" cy="${cy}" r="${rad}" stroke="url(#ring)" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 ${cx} ${cy})"/>`);
  const totalTxt = fmt(st.total);
  const size = totalTxt.length > 5 ? 22 : 26;
  p.push(`<g class="fade" style="animation-delay:.5s">`);
  p.push(doc.text(totalTxt, { x: cx, y: cy + 4, size, font: 'grotesk-700', fill: C.text, anchor: 'middle' }));
  p.push(doc.text('contributions', { x: cx, y: cy + 22, size: 10.5, font: 'inter-500', fill: C.muted, anchor: 'middle' }));
  p.push(doc.text(`since ${monthYear(st.since)}`, { x: cx, y: cy + rad + 30, size: 11, font: 'inter-500', fill: C.sub, anchor: 'middle' }));
  p.push('</g>');
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// Top languages: segmented bar + legend
// ---------------------------------------------------------------------------
export function languagesCard(st) {
  const W = 415;
  const H = 220;
  const langs = st.languages;
  const doc = new Doc(W, H, {
    title: 'Most used languages',
    desc: langs.map((l) => `${LANG_ALIAS[l.name] || l.name} ${l.pct.toFixed(1)}%`).join(', '),
  });
  doc.style(FADE);
  const bx = 24;
  const bw = W - 48;
  const by = 58;
  doc.def(
    `<clipPath id="bar"><rect x="${bx}" y="${by}" width="${bw}" height="10" rx="5">` +
      `<animate attributeName="width" from="0" to="${bw}" dur="1.3s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 .7 .2 1"/>` +
      `</rect></clipPath>`,
  );
  const p = [panel(doc, { w: W, h: H, glow: C.violet, glowAt: [1, 0] })];
  p.push(label(doc, 'Top languages', 24, 36, C.violetL));
  p.push(`<rect x="${bx}" y="${by}" width="${bw}" height="10" rx="5" fill="#94A3B8" fill-opacity=".1"/>`);
  if (langs.length) {
    const gap = 2;
    const usable = bw - gap * (langs.length - 1);
    let x = bx;
    p.push(`<g clip-path="url(#bar)">`);
    langs.forEach((l, i) => {
      const w = Math.max(3, (l.pct / 100) * usable);
      const last = i === langs.length - 1;
      p.push(`<rect x="${r(x)}" y="${by}" width="${r(last ? bx + bw - x : w)}" height="10" fill="${onDark(l.color)}"/>`);
      x += w + gap;
    });
    p.push('</g>');
  } else {
    p.push(doc.text('No language data yet', { x: bx, y: 110, size: 13, font: 'inter-500', fill: C.muted }));
  }
  const colGap = 18;
  const colW = (bw - colGap) / 2;
  langs.slice(0, 8).forEach((l, i) => {
    const col = Math.floor(i / 4);
    const row = i % 4;
    const x = bx + col * (colW + colGap);
    const y = 102 + row * 28;
    p.push(`<g class="fade" style="animation-delay:${r(0.2 + i * 0.06)}s">`);
    p.push(`<circle cx="${x + 5}" cy="${y - 4.5}" r="5" fill="${onDark(l.color)}"/>`);
    p.push(doc.text(fit(LANG_ALIAS[l.name] || l.name, 'inter-500', 13, colW - 62), { x: x + 18, y, size: 13, font: 'inter-500', fill: C.text }));
    p.push(doc.text(`${l.pct.toFixed(1)}%`, { x: x + colW, y, size: 11.5, font: 'mono-400', fill: C.muted, anchor: 'end' }));
    p.push('</g>');
  });
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// Contribution activity: KPI strip + smooth weekly area chart
// ---------------------------------------------------------------------------
function monotonePath(pts) {
  // Fritsch-Carlson monotone cubic interpolation -> SVG path (no overshoot)
  const n = pts.length;
  if (n < 2) return pts.length ? `M${r(pts[0][0])} ${r(pts[0][1])}` : '';
  const dx = [];
  const m = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i += 1) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i += 1) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += `C${r(x0 + h)} ${r(y0 + t[i] * h)} ${r(x1 - h)} ${r(y1 - t[i + 1] * h)} ${r(x1)} ${r(y1)}`;
  }
  return d;
}

function niceMax(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const k of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * p >= v) return k * p;
  return 10 * p;
}

export function activityCard(st) {
  const W = 840;
  const H = 304;
  const weeks = st.lastYear.weeks.length
    ? st.lastYear.weeks
    : Array.from({ length: 52 }, (_, i) => ({ start: new Date(Date.now() - (51 - i) * 7 * 864e5).toISOString().slice(0, 10), count: 0 }));
  const doc = new Doc(W, H, {
    title: 'Contribution activity, last 12 months',
    desc: `${st.lastYear.total} contributions in the last 12 months. Longest streak ${st.longest.len} days. Best day ${st.best.count} contributions.`,
  });
  doc.style(
    FADE +
      '.draw{animation:dr 2.4s cubic-bezier(.35,.6,.2,1) .3s both}@keyframes dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}' +
      '.area{animation:ar 1.4s ease-out 1s both}@keyframes ar{from{opacity:0}to{opacity:1}}' +
      '.ping{transform-box:fill-box;transform-origin:center;animation:pg 2.2s ease-out infinite}@keyframes pg{0%{transform:scale(1);opacity:.7}100%{transform:scale(3.4);opacity:0}}',
  );
  doc.def(
    `<linearGradient id="ln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.indigo}"/><stop offset=".55" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>` +
      `<linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.violet}" stop-opacity=".38"/><stop offset=".6" stop-color="${C.indigo}" stop-opacity=".1"/><stop offset="1" stop-color="${C.indigo}" stop-opacity="0"/></linearGradient>` +
      `<filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>`,
  );
  const p = [panel(doc, { w: W, h: H, glow: C.violet, glowAt: [0.5, 0], glowOpacity: 0.14 })];
  p.push(label(doc, 'Contribution activity', 26, 38, C.cyan));
  p.push(doc.text('Last 12 months', { x: W - 26, y: 38, size: 12, font: 'inter-500', fill: C.muted, anchor: 'end' }));

  // KPIs
  const streakKpi =
    st.current >= 3
      ? ['flame', `${st.current} days`, 'current streak', C.pink]
      : ['calendar', fmt(st.lastYear.activeDays), 'active days', C.pink];
  const kpis = [
    ['pulse', fmt(st.lastYear.total), 'contributions', C.indigoL],
    ['trophy', `${st.longest.len} ${st.longest.len === 1 ? 'day' : 'days'}`, 'longest streak', C.amber],
    ['bolt', fmt(st.best.count), st.best.date ? `best day · ${day(st.best.date)}` : 'best day', C.cyan],
    streakKpi,
  ];
  const kw = (W - 52) / kpis.length;
  kpis.forEach(([g, value, caption, color], i) => {
    const x = 26 + i * kw;
    if (i > 0) p.push(`<path d="M${r(x - 10)}.5 62V110" stroke="#94A3B8" stroke-opacity=".1"/>`);
    p.push(`<g class="fade" style="animation-delay:${r(0.1 * i)}s">`);
    p.push(`<rect x="${r(x)}" y="66" width="34" height="34" rx="10" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-opacity=".3"/>`);
    p.push(glyph(g, x + 8, 74, 18, color, 1.9));
    p.push(doc.text(value, { x: x + 46, y: 86, size: 22, font: 'grotesk-700', fill: C.text }));
    p.push(doc.text(fit(caption, 'inter-500', 11.5, kw - 56), { x: x + 46, y: 103, size: 11.5, font: 'inter-500', fill: C.muted }));
    p.push('</g>');
  });

  // chart
  const x0 = 60;
  const x1 = W - 28;
  const yTop = 140;
  const yBot = 262;
  const counts = weeks.map((w) => w.count);
  const maxV = niceMax(Math.max(1, ...counts));
  const n = Math.max(weeks.length, 2);
  const px = (i) => x0 + (i * (x1 - x0)) / (n - 1);
  const py = (v) => yBot - (v / maxV) * (yBot - yTop);
  [0, 0.5, 1].forEach((f) => {
    const y = r(py(maxV * f));
    p.push(`<path d="M${x0} ${y}H${x1}" stroke="#94A3B8" stroke-opacity="${f === 0 ? 0.18 : 0.08}" stroke-dasharray="${f === 0 ? 'none' : '3 5'}"/>`);
    p.push(doc.text(fmt(Math.round(maxV * f)), { x: x0 - 12, y: y + 3.5, size: 10, font: 'mono-400', fill: '#4A5672', anchor: 'end' }));
  });
  const pts = weeks.map((w, i) => [px(i), py(w.count)]);
  if (pts.length === 1) pts.push([px(1), pts[0][1]]);
  const line = monotonePath(pts);
  const area = `${line}L${r(pts[pts.length - 1][0])} ${yBot}L${r(pts[0][0])} ${yBot}Z`;
  p.push(`<path class="area" d="${area}" fill="url(#fill)"/>`);
  p.push(`<path class="draw" d="${line}" stroke="url(#ln)" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" filter="url(#glow)" opacity=".5"/>`);
  p.push(`<path class="draw" d="${line}" stroke="url(#ln)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/>`);

  // month labels
  let lastLabelX = -Infinity;
  let prevMonth = null;
  weeks.forEach((w, i) => {
    const mth = Number(w.start.slice(5, 7)) - 1;
    if (mth !== prevMonth) {
      const x = px(i);
      if (prevMonth !== null && x - lastLabelX > 44 && x < x1 - 10) {
        p.push(doc.text(MONTHS[mth], { x, y: yBot + 22, size: 10.5, font: 'inter-500', fill: C.muted, anchor: 'middle' }));
        lastLabelX = x;
      }
      prevMonth = mth;
    }
  });

  // peak marker + live end point
  const peak = counts.indexOf(Math.max(...counts));
  if (peak >= 0 && counts[peak] > 0) {
    const [qx, qy] = pts[peak];
    const txt = `${fmt(counts[peak])} in a week`;
    const tw = measure(txt, 'inter-600', 11) + 18;
    const bx = Math.min(Math.max(qx - tw / 2, x0), x1 - tw);
    const by = Math.max(qy - 34, 114);
    p.push(`<g class="fade" style="animation-delay:2.2s">`);
    p.push(`<path d="M${r(qx)} ${r(by + 22)}V${r(qy - 6)}" stroke="${C.violetL}" stroke-opacity=".5" stroke-dasharray="2 3"/>`);
    p.push(`<rect x="${r(bx)}" y="${r(by)}" width="${r(tw)}" height="22" rx="11" fill="${C.bg2}" stroke="${C.violetL}" stroke-opacity=".45"/>`);
    p.push(doc.text(txt, { x: bx + tw / 2, y: by + 15, size: 11, font: 'inter-600', fill: C.text, anchor: 'middle' }));
    p.push(`<circle cx="${r(qx)}" cy="${r(qy)}" r="4" fill="${C.bg1}" stroke="${C.violetL}" stroke-width="2"/>`);
    p.push('</g>');
  }
  const [ex, ey] = pts[pts.length - 1];
  p.push(`<g class="fade" style="animation-delay:2.4s"><circle class="ping" cx="${r(ex)}" cy="${r(ey)}" r="4" fill="${C.cyan}"/><circle cx="${r(ex)}" cy="${r(ey)}" r="4" fill="${C.cyan}" stroke="${C.bg1}" stroke-width="2"/></g>`);
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// Featured project card
// ---------------------------------------------------------------------------
export function projectCard(repo, override = {}) {
  const W = 415;
  const H = 176;
  const name = override.title || repo.name;
  const description = override.description || repo.description || 'No description provided yet.';
  const langColor = repo.language ? onDark(repo.language.color || '#8B949E') : C.indigoL;
  const doc = new Doc(W, H, {
    title: `${name}: ${repo.language?.name || 'project'}`,
    desc: `${description} ${repo.stars} stars, ${repo.forks} forks.`,
  });
  doc.style(FADE);
  doc.def(
    `<clipPath id="pc"><rect width="${W}" height="${H}" rx="16"/></clipPath>` +
      `<linearGradient id="acc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${langColor}"/><stop offset=".6" stop-color="${C.violet}" stop-opacity=".6"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>`,
  );
  const p = [panel(doc, { w: W, h: H, glow: langColor, glowOpacity: 0.16 })];
  p.push(`<g clip-path="url(#pc)"><rect width="${W}" height="2.5" fill="url(#acc)"/></g>`);
  p.push(glyph('repo', 22, 23, 17, C.indigoL, 1.8));
  let nameMax = W - 48 - 46;
  if (repo.archived) nameMax -= 64;
  const shown = fit(name, 'inter-600', 15.5, nameMax);
  p.push(doc.text(shown, { x: 47, y: 37, size: 15.5, font: 'inter-600', fill: C.text }));
  if (repo.archived) {
    const ax = 47 + measure(shown, 'inter-600', 15.5) + 8;
    p.push(`<rect x="${r(ax)}" y="24" width="58" height="18" rx="9" stroke="${C.amber}" stroke-opacity=".5"/>`);
    p.push(doc.text('Archived', { x: ax + 29, y: 36.5, size: 10, font: 'inter-600', fill: C.amber, anchor: 'middle' }));
  }
  p.push(`<rect x="${W - 46}" y="18" width="26" height="26" rx="8" fill="#94A3B8" fill-opacity=".08"/>`);
  p.push(glyph('arrowUpRight', W - 40, 24, 14, C.sub, 2.2));

  const topics = repo.topics || [];
  const lines = wrap(description, 'inter-400', 13, W - 44, topics.length ? 2 : 3);
  p.push(`<g class="fade" style="animation-delay:.1s">`);
  lines.forEach((ln, i) => p.push(doc.text(ln, { x: 22, y: 68 + i * 19.5, size: 13, font: 'inter-400', fill: C.sub })));
  p.push('</g>');

  if (topics.length) {
    let tx = 22;
    const ty = 102; // fixed row so topics line up across neighbouring cards
    for (const t of topics.slice(0, 4)) {
      const w = measure(t, 'inter-500', 10.5) + 16;
      if (tx + w > W - 22) break;
      p.push(`<rect x="${r(tx)}" y="${r(ty)}" width="${r(w)}" height="20" rx="10" fill="${C.indigo}" fill-opacity=".14"/>`);
      p.push(doc.text(t, { x: tx + 8, y: ty + 13.8, size: 10.5, font: 'inter-500', fill: C.indigoL }));
      tx += w + 6;
    }
  }

  // footer
  const fy = H - 21;
  p.push(`<path d="M22 ${fy - 25}.5H${W - 22}" stroke="#94A3B8" stroke-opacity=".08"/>`);
  let fx = 22;
  if (repo.language) {
    p.push(`<circle cx="${fx + 5.5}" cy="${fy - 4.5}" r="5.5" fill="${langColor}"/>`);
    p.push(doc.text(repo.language.name, { x: fx + 17, y: fy, size: 12.5, font: 'inter-500', fill: C.sub }));
    fx += 17 + measure(repo.language.name, 'inter-500', 12.5) + 18;
  }
  p.push(glyph('star', fx, fy - 12.5, 15, C.amber, 1.9));
  p.push(doc.text(fmt(repo.stars), { x: fx + 20, y: fy, size: 12.5, font: 'inter-600', fill: C.sub }));
  fx += 20 + measure(fmt(repo.stars), 'inter-600', 12.5) + 16;
  p.push(glyph('fork', fx, fy - 12.5, 15, C.sub, 1.9));
  p.push(doc.text(fmt(repo.forks), { x: fx + 20, y: fy, size: 12.5, font: 'inter-600', fill: C.sub }));
  if (repo.homepage) {
    const lw = measure('Live demo', 'inter-600', 11) + 30;
    p.push(`<rect x="${r(W - 22 - lw)}" y="${fy - 16}" width="${r(lw)}" height="22" rx="11" fill="${C.green}" fill-opacity=".1" stroke="${C.green}" stroke-opacity=".35"/>`);
    p.push(`<circle cx="${r(W - 22 - lw + 12)}" cy="${fy - 5}" r="3" fill="${C.green}"/>`);
    p.push(doc.text('Live demo', { x: W - 22 - lw + 21, y: fy - 1, size: 11, font: 'inter-600', fill: '#A7F3D0' }));
  }
  return doc.render(p.join('\n'));
}

// ---------------------------------------------------------------------------
// Frame the Platane/snk contribution snake in a matching card
// ---------------------------------------------------------------------------
export function snakeCard(snakeSvg) {
  const m = snakeSvg.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/);
  if (!m) return null;
  const vb = m[1].match(/viewBox="([^"]+)"/)?.[1];
  if (!vb) return null;
  const [, , vw, vh] = vb.split(/[\s,]+/).map(Number);
  const W = 840;
  const innerW = W - 40;
  const innerH = r((innerW * vh) / vw, 1);
  const H = Math.round(innerH + 62);
  const doc = new Doc(W, H, { title: 'Contribution graph', desc: 'A snake eating the contribution graph of the last year.' });
  const body = [
    panel(doc, { w: W, h: H, glow: C.green, glowAt: [0, 1], glowOpacity: 0.12 }),
    label(doc, 'Contribution graph', 24, 34, C.green),
    `<svg x="20" y="44" width="${innerW}" height="${innerH}" viewBox="${vb}">${m[2].replace(/<desc>[\s\S]*?<\/desc>/, '')}</svg>`,
  ];
  return doc.render(body.join('\n'));
}

