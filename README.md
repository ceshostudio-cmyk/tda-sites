# TDA agent sites

One template, one folder per agent. Every agent site on Netlify builds from this repo.

```
template/            shared code: build.mjs, lib/, functions, CSS/JS, netlify.toml
agents/<name>/       one agent: site.config.mjs and img/
```

- **Change one agent** (copy, reviews, photos, `sections`): edit `agents/<name>/`. Only that site redeploys.
- **Change every site** (new page, bug fix, new module): edit `template/`. Every site redeploys, so batch template changes.

## Netlify settings (per site)

| Setting | Value |
|---|---|
| Repository | this repo |
| Base directory | `template` |
| Build command | `node prepare.mjs && node build.mjs` |
| Publish directory | `template/public` |
| Functions directory | `template/netlify/functions` |
| Site name | `<agent folder>-site`, e.g. `joyce-lin-site` (or set env `AGENT` to the folder name) |

Plus the usual variables: `REPLIERS_API_KEY`, `REPLIERS_SANDBOX`, `SHEET_WEBHOOK_URL`, `SHEET_SECRET`, optional `TEAM_AGENTS`, `REPLIERS_BOARD_ID`, `INDEXABLE`. `netlify.toml` in `template/` also skips a deploy when neither the template nor that agent's folder changed.

## Add an agent

1. Copy an existing folder in `agents/`, rename it, replace `site.config.mjs` and `img/`.
2. Test: `cd template && AGENT=<name> node prepare.mjs && node build.mjs`
3. Push, then create a Netlify site from this repo with the settings above.

## Ownership

Each site runs under the agent's own brand and domain. The agent owns their domain, content and leads; célabs owns the template and code.

Template details (quizzes, Sheet setup, launch checklist): `template/README.md`.
