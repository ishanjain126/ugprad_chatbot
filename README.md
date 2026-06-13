# upGrad — Compass AI Advisor

An upGrad-style program-discovery site with **Compass**, an AI counsellor (Claude Sonnet) that
asks a few adaptive questions and recommends best-fit programs with match scores, "why this score"
and "why ranked lower" reasoning, resume upload, a slot-picker booking flow that **persists** your
counselling sessions, and an offline fallback engine for when the AI is unreachable.

The Claude API key is kept **server-side** in a Netlify function (`netlify/functions/compass.js`),
so it never reaches the browser or the repo.

---

## Deploy to Netlify (about 5 minutes)

### What you need
- A free **Netlify** account: https://netlify.com
- An **Anthropic API key**: https://console.anthropic.com
  - The API is pay-as-you-go (no free tier). Buy a small amount of **prepaid credits** (e.g. $5)
    and keep **auto-reload OFF** so a public link can never overspend. A full Compass conversation
    is well under a cent, so $5 lasts hundreds of chats.

### Option A - deploy via GitHub (recommended; permanent link, auto-redeploys on push)
1. Push this folder to a new GitHub repo. **Do NOT commit your key** - `.gitignore` already
   excludes `.env`. The key goes in Netlify, never in the repo.
2. On netlify.com: **Add new site -> Import an existing project** -> pick your repo.
3. Build settings auto-detect from `netlify.toml` (build `npm run build`, publish `dist`,
   functions `netlify/functions`). Leave as-is.
4. After import: Site configuration -> **Environment variables** -> add:
   - Key: `ANTHROPIC_API_KEY`   Value: your Anthropic key
5. **Deploys -> Trigger deploy -> Deploy site** (or just push) so the key takes effect.
6. Your live `*.netlify.app` URL is the shareable link.

### Option B - deploy from your computer (no Git)
1. `npm i -g netlify-cli`
2. `netlify deploy --build` (follow prompts to create the site)
3. Set the key: `netlify env:set ANTHROPIC_API_KEY sk-ant-...`
4. `netlify deploy --build --prod` -> prints your live URL.

> The frontend calls `/api/compass`; `netlify.toml` redirects that to the function. No code edit needed.

---

## Run locally
```bash
npm install
netlify dev          # runs the app + the function together (needs netlify-cli)
# set the key first:  netlify env:set ANTHROPIC_API_KEY sk-ant-...   (or a .env file)
```

---

## Features
- **Adaptive questioning** - 0 questions if a resume/clear message is given, more only when a
  duration trade-off needs breaking.
- **Scored recommendations** - one best match + up to two alternatives, each with match %,
  a "why this score" breakdown, and a "why ranked lower" note.
- **Time/timeline reasoning** - a shorter program can outscore a longer one for the same goal.
- **Resume upload** - Claude extracts education + experience from a PDF/image.
- **Slot-picker booking** - pick a day + time; the booking is saved.
- **My sessions (persistent)** - header button (with an upcoming-count badge) + Compass can open
  it on request ("show my booked calls"). Bookings survive chat reset AND page refresh via
  localStorage, split into Upcoming / Past with the course shown.
- **Offline fallback** - if the AI is unreachable, a deterministic rule engine still recommends,
  so the funnel never dies.

## Notes / production TODOs
- Bookings persist in **localStorage** (per browser/device). In production this is a server-side
  record per user, syncing across devices.
- Analytics events are console.log'ged; in production they flow to a warehouse / product analytics.
- The catalogue is a static array; at scale it comes from a course service with a retrieval step
  feeding only eligible candidates into the prompt.
- Figures (fees, learner counts, outcomes) are indicative, modelled on upGrad's public lines.
