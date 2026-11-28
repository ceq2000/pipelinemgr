# PipelineMgr

**A lightweight B2B sales pipeline manager, built for a startup to replace spreadsheet deal tracking.**

**Live demo: [pipelinemgr-ptbq.vercel.app](https://pipelinemgr-ptbq.vercel.app/)** (no login; fictional data, edits stay in your browser)

![PipelineMgr overview](docs/overview.png)

> This repository is a white-labeled case study. The client's name, branding and data have been removed, and every company, person and figure in the app is fictional.

## The problem

A small B2B sales team was running its pipeline out of spreadsheets. Target accounts lived in one tab, deals in another, and call notes in people's inboxes. That caused the usual problems:

- No single view of which accounts were worth pursuing, or why.
- Deal stages and next steps went stale, so follow-ups slipped.
- Nobody could answer "what's our weighted pipeline this quarter?" without rebuilding a sheet.
- Bilingual selling (English and Spanish) made it harder to keep notes and owners straight.

## What I built

A focused internal CRM, scoped to exactly what the team used every day:

| Area | What it does |
| --- | --- |
| **Overview** | Open pipeline, weighted forecast (amount × stage probability), closed-won total, overdue next steps, pipeline by stage, and latest activity. |
| **Accounts** | Prioritized target list with ICP score, tier (A/B/C), outreach wave, buying-signal evidence, target roles and a suggested angle. |
| **Opportunities** | Deals by stage with amount, contact, next step and date, target close date, competitors, champion, economic buyer and language. |
| **Activities** | Calls, emails, meetings and LinkedIn touches logged against an account or a deal, with outcome. |

Every list can be filtered and sorted, and every record opens in an edit form. The stage model (Prospecting → Discovery → Demo / Pilot → Proposal → Negotiation → Closed Won / Lost) carries a win probability that drives the forecast.

| Opportunities | Accounts |
| --- | --- |
| ![Opportunities](docs/opportunities.png) | ![Accounts](docs/accounts.png) |

### How it fits into a bigger automation picture

PipelineMgr is the system of record. It was designed to sit next to AI-assisted account research, which is why each account carries an ICP score, buying-signal evidence and a suggested angle. The same data model plugs straight into automations such as:

- inbound lead triage (see [n8n-ai-automations](https://github.com/ceq2000/n8n-ai-automations)),
- enrichment and scoring of new accounts,
- daily "overdue next steps" digests to Slack or email.

## The result

- One shared place for accounts, deals and activity instead of several spreadsheets.
- A weighted forecast the team can read at a glance, without rebuilding a sheet.
- Overdue next steps surface automatically, so follow-ups don't slip.
- Scoped to the team's real workflow rather than a generic CRM, so there was nothing extra to learn.

## Tech

- React 19, TypeScript, Vite
- TanStack Router
- Tailwind CSS v4
- Vitest + Testing Library

The demo keeps data in the browser (localStorage) so it runs with no backend. In production, the store module (`src/lib/store.ts`) is swapped for a database such as Supabase/Postgres with authentication.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Use **Reset demo data** in the sidebar to restore the sample records.

## Want one for your team?

I can build a version tailored to your team: your stages, your fields, your data sources, and the automations around it (lead routing, enrichment, AI scoring, reminders).

- Portfolio and contact: [ceq2000.github.io](https://ceq2000.github.io/)
- Hire me on Upwork: [upwork.com/freelancers/~017a0024bb2f05f1a2](https://www.upwork.com/freelancers/~017a0024bb2f05f1a2)

## License

MIT
