#!/usr/bin/env node
// Renders every profile card into ./assets from .github/profile/config.json.
//
//   node .github/profile/generate.mjs                 # static + live cards (needs GITHUB_TOKEN)
//   node .github/profile/generate.mjs --static        # only cards that need no API
//   node .github/profile/generate.mjs --data f.json   # live cards from a saved API snapshot
//   node .github/profile/generate.mjs --snake s.svg   # frame a Platane/snk snake in a card
//
// Options: --out <dir> (default ./assets), --save-data <file>, --no-readme.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prefetchIcons } from './lib/svg.mjs';
import * as S from './lib/static.mjs';
import * as D from './lib/dynamic.mjs';
import { computeStats, fetchProfile } from './lib/github.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const flag = (name) => argv.includes(name);

const OUT = opt('--out') ? resolve(opt('--out')) : join(ROOT, 'assets');
mkdirSync(OUT, { recursive: true });
const cfg = JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8'));

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function write(name, svg) {
  if (!svg) return;
  const file = join(OUT, name);
  const prev = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (prev === svg) return;
  writeFileSync(file, svg);
  console.log(`  wrote ${relative(process.cwd(), file)} (${(svg.length / 1024).toFixed(1)} KB)`);
}

async function main() {
  const snake = opt('--snake');
  if (snake) {
    const svg = D.snakeCard(readFileSync(snake, 'utf8'));
    if (svg) write('snake.svg', svg);
    else {
      console.warn('Could not parse snake SVG; copying it unchanged.');
      write('snake.svg', readFileSync(snake, 'utf8'));
    }
    return;
  }

  const techSpecs = [...cfg.services.flatMap((s) => s.tech), ...cfg.stack.flatMap((g) => g.items)];
  await prefetchIcons(techSpecs);

  console.log('Static cards');
  write('header.svg', S.header(cfg));
  write('about.svg', S.about(cfg));
  write('services.svg', S.services(cfg));
  write('stack.svg', S.stack(cfg));
  write('cta.svg', S.cta(cfg));
  write('btn-work.svg', S.button({ text: "Let's work together", glyphName: 'sparkle', primary: true, title: `Email ${cfg.name}` }));
  write('btn-linkedin.svg', S.button({ text: 'LinkedIn', glyphName: 'users', title: `${cfg.name} on LinkedIn` }));
  write('btn-email.svg', S.button({ text: 'Email', glyphName: 'mail', title: `Email ${cfg.name}` }));
  if (flag('--static')) return;

  let data;
  if (opt('--data')) {
    data = JSON.parse(readFileSync(opt('--data'), 'utf8'));
  } else {
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (!token) {
      console.warn('No GITHUB_TOKEN set: skipping live cards (stats, languages, activity, projects).');
      return;
    }
    const login = process.env.GITHUB_USER || cfg.github;
    console.log(`Fetching GitHub data for ${login}…`);
    data = await fetchProfile({ token, login, projects: cfg.projects });
    if (opt('--save-data')) writeFileSync(opt('--save-data'), JSON.stringify(data, null, 1));
  }

  const st = computeStats(data, cfg);
  console.log(
    `  ${st.total} contributions since ${st.since}, ${st.commits} commits, ${st.stars} stars, ` +
      `${st.publicRepos} public repos, longest streak ${st.longest.len}d`,
  );
  console.log('Live cards');
  write('stats.svg', D.statsCard(st, cfg));
  write('languages.svg', D.languagesCard(st));
  write('activity.svg', D.activityCard(st));

  const shown = [];
  cfg.projects.forEach((p, i) => {
    const repo = data.projects[i];
    if (!repo) {
      console.warn(`  ! repository "${p.repo}" not found or not public; skipped`);
      return;
    }
    const file = `project-${slug(repo.name)}.svg`;
    write(file, D.projectCard(repo, p));
    shown.push({ repo, file, title: p.title || repo.name, description: p.description || repo.description });
  });

  if (!flag('--no-readme')) updateReadme(shown);
}

/** Rewrites the block between <!-- projects:start --> and <!-- projects:end --> in README.md. */
function updateReadme(shown) {
  const readme = join(ROOT, 'README.md');
  if (!existsSync(readme) || !shown.length) return;
  const src = readFileSync(readme, 'utf8');
  const start = '<!-- projects:start -->';
  const end = '<!-- projects:end -->';
  const a = src.indexOf(start);
  const b = src.indexOf(end);
  if (a < 0 || b < a) return;
  const rel = relative(ROOT, OUT).split('\\').join('/');
  const cards = shown
    .map(({ repo, file, title, description }) => {
      const alt = attr(description ? `${title}: ${description}` : title);
      return `  <a href="${attr(repo.url)}"><img src="./${rel}/${file}" width="49%" alt="${alt}" /></a>`;
    })
    .join('\n');
  const block = `${start}\n<div align="center">\n${cards}\n</div>\n${end}`;
  const next = src.slice(0, a) + block + src.slice(b + end.length);
  if (next !== src) {
    writeFileSync(readme, next);
    console.log('  updated README.md project block');
  }
}

main().catch((err) => {
  console.error(err.stack || String(err));
  process.exit(1);
});
