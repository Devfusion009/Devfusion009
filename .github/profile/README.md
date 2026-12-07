# Profile card generator

Every image on the profile README is an SVG produced by `generate.mjs`. It has no npm dependencies and runs on Node 18 or later.
The images are committed to `assets/`, so nothing on the profile depends on a third-party stats service that can go down or hit rate limits.

| Card | Source |
| --- | --- |
| `header.svg`, `about.svg`, `services.svg`, `stack.svg`, `cta.svg`, `btn-*.svg` | `config.json` only |
| `stats.svg`, `languages.svg`, `activity.svg`, `project-*.svg` | Live GitHub GraphQL data, using the workflow's built-in `GITHUB_TOKEN` |
| `snake.svg` | [Platane/snk](https://github.com/Platane/snk), framed in a matching card |

## Changing content

1. Edit `config.json`: name, typing lines, services, tech stack, featured `projects`, contact details.
2. Push to `main`. The **Refresh profile cards** workflow re-renders every card and commits the result.
   It also runs daily, and you can start it by hand from the Actions tab (**Run workflow**).

Tech items use [Simple Icons](https://simpleicons.org) slugs, such as `python`, `docker` or `kubernetes`.
Add `:Label` to rename one, as in `ultralytics:YOLO`. Icons that are not in `icons.json` are downloaded during the workflow run and drawn in the accent colour.
`playwright` and `vscode` use generic glyphs.

## Running it locally

```bash
node .github/profile/generate.mjs --static
```

```bash
GITHUB_TOKEN=<token> node .github/profile/generate.mjs
```

The first command renders only the cards that need no API. The second renders everything.

## Credits

- Fonts: [Inter](https://rsms.me/inter/), [Space Grotesk](https://github.com/floriankarsten/space-grotesk) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), all under the SIL Open Font License (see `fonts/`).
  They are subset to Latin characters and embedded into each SVG.
- Brand icons: [Simple Icons](https://simpleicons.org) (CC0).
