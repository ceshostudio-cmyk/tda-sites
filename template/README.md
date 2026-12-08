# TDA agent site template

A quiz-first real estate website. One config file per agent, live MLS listings through Repliers, and every quiz lead scored and added to a Google Sheet. This copy is filled with Joyce Lin Group's content as the example.

## What's in it

**Pages** (built from `site.config.mjs` on every deploy)
- **Home:** home-value quiz in the hero, three entry points (sell, buy, first home), live home search, selling plan, neighborhood guides, recently sold, reviews, about, market report signup, FAQ.
- **Sell** (`/sell/`): the selling plan, services, recent sales, seller FAQ, quiz.
- **Neighborhood guides** (`/neighborhoods/<name>/`): answer-first intro, market snapshot with live 6-month MLS figures, schools, HOA, amenities, homes for sale, Q&A with FAQ schema for AI answer engines.
- **Listing pages** (`/homes/<MLS #>`): rendered on the server with structured data.

**Quizzes** (built in-house, no quiz tool)
| Quiz | Questions | Result |
|---|---|---|
| Home value | ZIP, home type, timeline, reason | Recent-sales range for the ZIP from the MLS, timing advice |
| Neighborhood match | Budget, priority, area, timeline | Best and runner-up neighborhood with reasons |
| First-home readiness | Lender, down payment, credit, timeline | Ready / Almost / Not yet with a step list |

Each quiz asks for first name plus email or mobile before the result. Visitors can skip; skipped quizzes don't create a lead.

**Lead card** (one row per lead in the Sheet): score (HOT / WARM / NURTURE), type, contact, answers, a first-call opener written from their answers, and the next step.

## Files

```
site.config.mjs                  everything the site says (edit per agent)
build.mjs                        builds the pages into public/
public/assets/site.css, app.js   design and browser code
lib/                             MLS helpers, lead scoring, page layout
netlify/functions/
  listings.mjs   /api/listings   search, agent's sold homes
  market.mjs     /api/market     6-month sales snapshot by ZIP
  lead.mjs       /api/lead       scores leads, sends them to the Sheet
  home-page.mjs  /homes/:mls     listing pages
google-sheet/Code.gs             Apps Script that writes leads to the Sheet
```

## Launch a new agent

1. Copy this folder. Edit `site.config.mjs`: contact info, proof, plan, reviews, neighborhoods, colors. Only real, sourced facts; empty fields hide their section.
2. Replace `public/img/agent.jpg`.
3. Push to GitHub and import it into Netlify. Build settings come from `netlify.toml`.
4. Add the environment variables below, then redeploy.

## Connect the Google Sheet

1. Create a Google Sheet for the agent's leads.
2. **Extensions → Apps Script.** Replace the code with `google-sheet/Code.gs`.
3. Change `SECRET` to a long random string. Optional: set `NOTIFY_EMAIL` to get an email for every HOT lead.
4. Run `testLead` once from the editor and approve access. A "Leads" tab appears with a test row. Delete the row.
5. **Deploy → New deployment → Web app.** Execute as: Me. Who has access: Anyone. Copy the web app URL.
6. In Netlify add `SHEET_WEBHOOK_URL` (that URL) and `SHEET_SECRET` (the same secret). Redeploy.

If you change the script later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

**December 2026 update:** Code.gs now adds **Language** and **Assigned to** columns (older Sheets get the new headers automatically) and emails HOT leads to everyone in `agent.notifyEmails`. Paste the new Code.gs into each agent's Apps Script, keep their SECRET, then deploy a new version. Until then the old script keeps working; it just ignores the new fields.

## Environment variables

| Name | What it does | Required |
|---|---|---|
| `REPLIERS_API_KEY` | Live listings, market snapshot, listing pages | yes |
| `SHEET_WEBHOOK_URL` | Where leads go (the Apps Script URL, or any JSON webhook) | yes |
| `SHEET_SECRET` | Must match `SECRET` in Code.gs | yes |
| `TEAM_AGENTS` | Overrides `agent.mlsAgents` for "Recently sold" | no |
| `REPLIERS_BOARD_ID` | Only if the Repliers account covers more than one MLS | no |
| `INDEXABLE` | `true` lets search engines index the site. Leave unset until the agent approves it. | no |

Without the Sheet set, quizzes still show results, but the contact step says "We couldn't save that. Call or text…" so no lead disappears silently.

## Before launch

- [ ] Agent authorizes the CRMLS feed in Repliers.
- [ ] Confirm the MLS disclaimer in `lib/repliers.mjs` and sold-listing display against current CRMLS IDX rules.
- [ ] Check one real listing's beds and baths against CRMLS.
- [ ] Someone actually sends the monthly market report, or set `marketReport.enabled: false`.
- [ ] Set `bookingUrl` if the agent uses a scheduling link.
- [ ] Set `INDEXABLE=true`.

## Not built yet

- Auto-text within 5 minutes of a lead (needs an SMS service such as Twilio).
- Pushing leads straight into TDA (`SHEET_WEBHOOK_URL` can point at a TDA endpoint once one exists).
- Map view for search, and Chinese or Spanish versions.
