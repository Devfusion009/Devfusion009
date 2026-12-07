// Fetches everything the dynamic cards need from the GitHub GraphQL API.
// Works with the workflow's built-in GITHUB_TOKEN (public data only).
const API = 'https://api.github.com/graphql';
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function gql(token, query, variables = {}, { allowPartial = false } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          Authorization: `bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'profile-cards-generator',
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(30000),
      });
      if (res.status >= 500 || res.status === 429 || res.status === 403) {
        lastErr = new Error(`GitHub API HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
        await sleep(2500 * attempt);
        continue;
      }
      const json = await res.json();
      if (json.errors?.length) {
        const msg = json.errors.map((e) => e.message).join('; ');
        if (!allowPartial || !json.data) throw new Error(`GitHub GraphQL error: ${msg}`);
        console.warn(`warning: ${msg}`);
      }
      return json.data;
    } catch (err) {
      lastErr = err;
      if (String(err.message).startsWith('GitHub GraphQL error')) throw err;
      await sleep(2500 * attempt);
    }
  }
  throw lastErr;
}

const PROFILE_Q = `
query ($login: String!, $cursor: String) {
  user(login: $login) {
    login
    name
    createdAt
    followers { totalCount }
    pullRequests(first: 1) { totalCount }
    mergedPullRequests: pullRequests(first: 1, states: MERGED) { totalCount }
    issues(first: 1) { totalCount }
    repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) { totalCount }
    contributionsCollection { contributionYears }
    repositories(first: 100, after: $cursor, ownerAffiliations: [OWNER], isFork: false, privacy: PUBLIC) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        stargazerCount
        forkCount
        languages(first: 12, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
  }
}`;

const CONTRIB_FIELDS = `
  totalCommitContributions
  totalIssueContributions
  totalPullRequestContributions
  totalPullRequestReviewContributions
  totalRepositoryContributions
  restrictedContributionsCount
  contributionCalendar {
    totalContributions
    weeks { contributionDays { date contributionCount } }
  }`;

const REPO_FIELDS = `
  name
  nameWithOwner
  description
  url
  homepageUrl
  stargazerCount
  forkCount
  isArchived
  pushedAt
  primaryLanguage { name color }
  repositoryTopics(first: 6) { nodes { topic { name } } }`;

const isoDay = (d) => d.toISOString().slice(0, 10);

export async function fetchProfile({ token, login, projects }) {
  // 1. profile + repositories (paged)
  let cursor = null;
  let user = null;
  const repos = [];
  do {
    const data = await gql(token, PROFILE_Q, { login, cursor });
    if (!data?.user) throw new Error(`GitHub user "${login}" not found`);
    user = user || data.user;
    repos.push(...data.user.repositories.nodes);
    const pi = data.user.repositories.pageInfo;
    cursor = pi.hasNextPage ? pi.endCursor : null;
  } while (cursor && repos.length < 1000);

  // 2. contributions for every year since joining + the rolling last year
  const now = new Date();
  const years = [...new Set(user.contributionsCollection.contributionYears)].sort();
  const aliases = years.map((y) => {
    const from = `${y}-01-01T00:00:00Z`;
    const to = y === now.getUTCFullYear() ? now.toISOString() : `${y}-12-31T23:59:59Z`;
    return `y${y}: contributionsCollection(from: "${from}", to: "${to}") { ${CONTRIB_FIELDS} }`;
  });
  const contribQ = `query ($login: String!) { user(login: $login) { recent: contributionsCollection { ${CONTRIB_FIELDS} } ${aliases.join('\n')} } }`;
  const contrib = (await gql(token, contribQ, { login })).user;

  // 3. featured repositories (missing ones are skipped)
  const vars = {};
  const decl = [];
  const fields = [];
  projects.forEach((p, i) => {
    const [owner, name] = p.repo.includes('/') ? p.repo.split('/') : [login, p.repo];
    vars[`o${i}`] = owner;
    vars[`n${i}`] = name;
    decl.push(`$o${i}: String!`, `$n${i}: String!`);
    fields.push(`r${i}: repository(owner: $o${i}, name: $n${i}) { ${REPO_FIELDS} }`);
  });
  const repoData = projects.length
    ? await gql(token, `query (${decl.join(', ')}) { ${fields.join('\n')} }`, vars, { allowPartial: true })
    : {};

  return {
    fetchedAt: now.toISOString(),
    user: {
      login: user.login,
      name: user.name,
      createdAt: user.createdAt,
      followers: user.followers.totalCount,
      pullRequests: user.pullRequests.totalCount,
      mergedPullRequests: user.mergedPullRequests.totalCount,
      issues: user.issues.totalCount,
      contributedTo: user.repositoriesContributedTo.totalCount,
      publicRepos: user.repositories.totalCount,
    },
    repos: repos.map((r) => ({
      name: r.name,
      stars: r.stargazerCount,
      forks: r.forkCount,
      languages: r.languages.edges.map((e) => ({ name: e.node.name, color: e.node.color, size: e.size })),
    })),
    years: Object.fromEntries(years.map((y) => [y, summarise(contrib[`y${y}`])])),
    recent: summarise(contrib.recent),
    projects: projects.map((p, i) => {
      const r = repoData?.[`r${i}`];
      if (!r) return null;
      return {
        name: r.name,
        fullName: r.nameWithOwner,
        description: r.description,
        url: r.url,
        homepage: r.homepageUrl,
        stars: r.stargazerCount,
        forks: r.forkCount,
        archived: r.isArchived,
        pushedAt: r.pushedAt,
        language: r.primaryLanguage ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color } : null,
        topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
      };
    }),
  };
}

function summarise(c) {
  return {
    commits: c.totalCommitContributions,
    issues: c.totalIssueContributions,
    pullRequests: c.totalPullRequestContributions,
    reviews: c.totalPullRequestReviewContributions,
    repositories: c.totalRepositoryContributions,
    restricted: c.restrictedContributionsCount,
    total: c.contributionCalendar.totalContributions,
    days: c.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
  };
}

// ---------------------------------------------------------------------------
// Derived statistics
// ---------------------------------------------------------------------------
export function computeStats(data, cfg) {
  const years = Object.values(data.years);
  const total = years.reduce((s, y) => s + y.total, 0);
  const commits = years.reduce((s, y) => s + y.commits, 0);
  const restricted = years.reduce((s, y) => s + y.restricted, 0);

  // merged daily calendar (max guards against overlapping range edges)
  const daily = new Map();
  for (const y of [...years, data.recent]) {
    for (const [d, n] of y.days) daily.set(d, Math.max(daily.get(d) || 0, n));
  }
  const today = isoDay(new Date(data.fetchedAt));
  const dates = [...daily.keys()].filter((d) => d <= today).sort();

  let longest = { len: 0, start: null, end: null };
  let run = { len: 0, start: null };
  let prev = null;
  let best = { count: 0, date: null };
  for (const d of dates) {
    const n = daily.get(d);
    if (n > best.count) best = { count: n, date: d };
    const consecutive = prev && (Date.parse(d) - Date.parse(prev)) / 864e5 === 1;
    if (n > 0) {
      run = consecutive && run.len ? { len: run.len + 1, start: run.start } : { len: 1, start: d };
      if (run.len > longest.len) longest = { len: run.len, start: run.start, end: d };
    } else {
      run = { len: 0, start: null };
    }
    prev = d;
  }
  // current streak (today may still be in progress)
  let current = 0;
  let cursor = new Date(`${today}T00:00:00Z`);
  if (!daily.get(today)) cursor = new Date(cursor.getTime() - 864e5);
  while (daily.get(isoDay(cursor)) > 0) {
    current += 1;
    cursor = new Date(cursor.getTime() - 864e5);
  }

  // rolling year: weekly series, active days
  const recentDays = data.recent.days.filter(([d]) => d <= today).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const weeks = [];
  for (let i = 0; i < recentDays.length; i += 7) {
    const chunk = recentDays.slice(i, i + 7);
    weeks.push({ start: chunk[0][0], count: chunk.reduce((s, [, n]) => s + n, 0) });
  }
  const activeDays = recentDays.filter(([, n]) => n > 0).length;
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  for (const [d, n] of daily) weekdayTotals[new Date(`${d}T00:00:00Z`).getUTCDay()] += n;
  const busiestWeekday = weekdayTotals.indexOf(Math.max(...weekdayTotals));

  // languages: blend of bytes and repo count so notebooks/markup do not swamp everything
  const exclude = new Set((cfg.languages?.exclude || []).map((l) => l.toLowerCase()));
  const langs = new Map();
  for (const repo of data.repos) {
    for (const l of repo.languages) {
      if (exclude.has(l.name.toLowerCase())) continue;
      const cur = langs.get(l.name) || { name: l.name, color: l.color, size: 0, count: 0 };
      cur.size += l.size;
      cur.count += 1;
      langs.set(l.name, cur);
    }
  }
  const scored = [...langs.values()]
    .map((l) => ({ ...l, score: Math.sqrt(l.size) * Math.sqrt(l.count) }))
    .sort((a, b) => b.score - a.score);
  const scoreSum = scored.reduce((s, l) => s + l.score, 0) || 1;
  const max = cfg.languages?.max || 8;
  let top = scored.slice(0, max).map((l) => ({ name: l.name, color: l.color || '#8B949E', pct: (l.score / scoreSum) * 100 }));
  if (scored.length > max) {
    const rest = scored.slice(max - 1);
    top = top.slice(0, max - 1);
    top.push({ name: 'Other', color: '#64748B', pct: (rest.reduce((s, l) => s + l.score, 0) / scoreSum) * 100 });
  }

  return {
    since: data.user.createdAt.slice(0, 10),
    firstYear: Math.min(...Object.keys(data.years).map(Number)),
    total,
    commits,
    restricted,
    stars: data.repos.reduce((s, r) => s + r.stars, 0),
    forks: data.repos.reduce((s, r) => s + r.forks, 0),
    publicRepos: data.user.publicRepos,
    pullRequests: data.user.pullRequests,
    mergedPullRequests: data.user.mergedPullRequests,
    issues: data.user.issues,
    contributedTo: data.user.contributedTo,
    followers: data.user.followers,
    longest,
    current,
    best,
    lastYear: { total: data.recent.total, activeDays, weeks },
    busiestWeekday,
    languages: top,
  };
}
