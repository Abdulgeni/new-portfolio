<div align="center">

<img src="docs/readme/banner.svg" alt="Abdulgeni Abdulaziz, Full Stack AI Engineer. A dotted globe turns slowly with a pin on Addis Ababa while tags for RAG, agents, MCP, SaaS, mobile and security orbit it." width="100%">

<img src="docs/readme/typing.svg" alt="I build RAG systems, LLM agents, MCP servers, full-stack SaaS, mobile apps and security tooling." width="640">

<br>

[![Live site](https://img.shields.io/badge/LIVE_SITE-abdulgeni--abdulaziz.me-E0B25A?style=for-the-badge&labelColor=0A1020)](https://abdulgeni-abdulaziz.me)

![Next.js](https://img.shields.io/badge/Next.js_16-0A1020?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-0A1020?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_strict-0A1020?style=flat-square&logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-0A1020?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Vercel](https://img.shields.io/badge/Vercel-0A1020?style=flat-square&logo=vercel&logoColor=white)
![Node](https://img.shields.io/badge/Node-%E2%89%A520.9-0A1020?style=flat-square&logo=nodedotjs&logoColor=5FA04E)

**[Work](https://abdulgeni-abdulaziz.me/work)** &nbsp;&#183;&nbsp; **[Ask the AI](https://abdulgeni-abdulaziz.me/ask)** &nbsp;&#183;&nbsp; **[Resume](https://abdulgeni-abdulaziz.me/resume)** &nbsp;&#183;&nbsp; **[Contact](https://abdulgeni-abdulaziz.me/contact)**

</div>

<img src="docs/readme/divider.svg" alt="" width="100%">

## The idea

**Designed and built by Abdulgeni Abdulaziz** in Addis Ababa.

This is the source of my portfolio. I wanted a site that does more than list projects: one you can *feel* the engineering in. It turns a dotted globe above Addis Ababa, answers questions about my work through an AI assistant, changes its whole palette while you read, and still scores on the boring things that matter: tested code, strict types, honest numbers and fast pages.

Everything on the site comes from one validated data file, so what you read in the browser, in the search results and in the AI's answers is the same set of facts.

<img src="docs/readme/stats.svg" alt="50 public repositories, 10 live deployments, 24 projects showcased, 5 built-in languages, 260 automated tests." width="100%">

<sub>Counts as of 2026-12-03. The site reads the public repository count live from GitHub (refreshed hourly) and falls back to a confirmed number if GitHub is unreachable. The live deployment count is confirmed by me, and it includes sites built from private repositories.</sub>

<img src="docs/readme/divider.svg" alt="" width="100%">

## Highlights

<table>
<tr>
<td width="50%" valign="top">

### &#127757; An interface with a pulse

- **A 3D dotted globe** in the hero, drawn on a canvas from hand-built coastlines. A pin pulses on Addis Ababa, routes fly out to the world, and tags for what I build orbit it. Drag it and it eases back.
- **A living backdrop**: drifting stars that link up near your cursor, a sweeping beam, and the odd comet.
- **24 hand-drawn animated covers**, one per project, each telling that project's story in a few moving shapes.
- **A command palette** on <kbd>Ctrl</kbd>/<kbd>&#8984;</kbd> + <kbd>K</kbd> (or <kbd>/</kbd>): jump to any page or project, switch theme, change language, send an email.
- **Count-up stats, a tilting hero, a cursor ring**, and a couple of surprises I will not spoil.

</td>
<td width="50%" valign="top">

### &#127912; Five palettes, day and night

- **Obsidian Gold, Emerald Reserve, Sapphire Night, Amethyst Court, Copper Rose**, each with a night and a day version.
- The whole site drifts from palette to palette on its own, with a pause button, and every canvas, icon and animation follows the active colors.
- Every text and background pair is checked against **WCAG AA** by the test suite.
- **Reduced motion is respected**: the globe, the backdrop and the CSS animations all hold still.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### &#129302; An assistant that knows the work

- **/ask** answers questions about my projects, experience and services with Google Gemini, grounded in the site's own data.
- Built to stay safe in public: input is cleaned and capped, each visitor is rate limited, and a **site-wide daily ceiling** means the bill can never run away.
- Without its keys it simply says it is not configured. It never breaks the page.

</td>
<td width="50%" valign="top">

### &#128272; Careful by default

- **Contact form** through Resend with a honeypot, size limits, same-origin checks and rate limits. Bots get a normal-looking success and nothing is sent.
- **Security headers** on every response: nosniff, frame denial, referrer policy, permissions policy and HSTS.
- A **sanitize layer** keeps internal notes and hidden contact details out of everything the site can show.
- No secrets in the repository. Real values live in `.env.local` and in Vercel.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### &#127760; Built for more than one language

- **Five locales are built:** English, Arabic (right to left), Turkish, Amharic and Afaan Oromo, with fonts chosen for each script.
- English is the only public language for now. The others switch on with `NEXT_PUBLIC_LOCALES=all` once the translations are reviewed.
- If I edit an English sentence, the other languages **fall back to English** instead of showing a translation of the old words.

</td>
<td width="50%" valign="top">

### &#128270; Found, shared, installed

- Per-page titles, descriptions and canonical links, a sitemap and `robots.txt`.
- **Structured data** (Person and WebSite) that states only facts already public on the site.
- **A share image for the site and one for each project.**
- A web manifest and a gradient app icon.

</td>
</tr>
</table>

<img src="docs/readme/divider.svg" alt="" width="100%">

## How it fits together

```mermaid
flowchart LR
  V(["Visitor"]) --> P["proxy.ts<br/>language routing"]
  P --> A["App Router pages<br/>static, refreshed hourly"]
  A --> D[("src/data/me.json<br/>validated with zod")]
  D --> S["sanitize layer<br/>public facts only"]
  A --> G["GitHub API<br/>live repository count"]
  V --> Q["/api/ask"]
  V --> C["/api/contact"]
  Q --> L{{"rate limits<br/>Upstash, or memory"}}
  C --> L
  L --> M["Google Gemini"]
  L --> R["Resend"]
```

| Layer | What it does |
| --- | --- |
| **Content** | One file, `src/data/me.json`, checked by a zod schema at build time and cleaned by `src/lib/sanitize.ts` before any page sees it. |
| **Pages** | App Router pages under `app/[lang]`. The home page refreshes hourly so the GitHub numbers stay current. Project case studies are generated from the data. |
| **Language** | `proxy.ts` serves English at the root and keeps `/en/...` from duplicating it. Other languages live under their own prefix. |
| **Theme** | Palettes are plain data in `src/theme`. They become CSS variables, so canvases, SVGs and Tailwind classes all read the same colors. |
| **APIs** | `/api/ask` and `/api/contact` share one limiter that uses Upstash Redis when its keys exist and falls back to memory when they do not. |

## Tech stack

| | |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Turbopack), React 19 |
| **Language** | TypeScript in strict mode |
| **Styling** | Tailwind CSS v4 with CSS variables for every color |
| **Validation** | zod 4 for the content file and API inputs |
| **Graphics** | Canvas 2D for the globe and backdrop, hand-written SVG for covers and icons. No 3D or animation library. |
| **Fonts** | Fraunces, Manrope and Geist Mono through `next/font`, plus Amiri and Noto for Arabic and Ethiopic script |
| **AI and email** | Google Gemini for the assistant, Resend for the contact form |
| **Rate limiting** | Upstash Redis over REST, with an in-memory fallback |
| **Testing** | `node:test` run through `tsx`, 260+ tests |
| **Hosting** | Vercel |

## Project structure

```text
.
|-- app/
|   |-- [lang]/              pages: home, work (+ case studies), experience, about,
|   |                        credentials, services, ask, resume, contact, 404, error
|   |-- api/                 ask and contact route handlers
|   |-- globals.css          design tokens, animations, cursor and icon rules
|   |-- icon.svg             the favicon
|   |-- manifest.ts          web app manifest
|   |-- robots.ts - sitemap.ts
|-- src/
|   |-- components/          UI: hero globe, backdrop, command palette, project covers, ...
|   |-- data/me.json         the single source of truth for all content
|   |-- i18n/                locales, messages, glossaries, routing
|   |-- lib/                 data loading, SEO, rate limiting, handlers, globe math, tests
|   `-- theme/               the five palettes and the theme engine
|-- docs/readme/             the animated graphics used by this README
|-- scripts/test.mjs         finds and runs every *.test.ts file
`-- proxy.ts                 language routing
```

## Getting started

You need **Node 20.9 or newer**.

```bash
git clone <repository-url>
cd abdulgeni-portfolio
npm install
cp .env.example .env.local     # then fill in the values you want to use
npm run dev
```

Open <http://localhost:3000>. The site runs without any keys: the assistant and the contact form report that they are not configured, and everything else works.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check with no output |
| `npm test` | Run every test |
| `npm run verify` | Typecheck, test and build in one go |

### Environment variables

Real values go in `.env.local` and in Vercel. Never commit them.

| Variable | Needed for | If it is missing |
| --- | --- | --- |
| `GEMINI_API_KEY` and `GEMINI_MODEL` | The /ask assistant | The assistant says it is not configured |
| `GEMINI_FALLBACK_MODEL` | A second model to try when the main one is busy | Only the main model is used |
| `ASK_DAILY_CAP` | Site-wide daily limit on questions | Defaults to 300 |
| `RESEND_API_KEY` | The contact form | The form says it is not configured |
| `CONTACT_FROM_EMAIL` | The sender shown on contact emails | Uses `Portfolio Inquiry <onboarding@resend.dev>` |
| `GITHUB_TOKEN` | A higher GitHub rate limit for the live repository count | Works without it, with a lower limit |
| `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` | Rate limits shared across servers | Falls back to per-server memory |
| `NEXT_PUBLIC_LOCALES` | Set to `all` to show every language | English only |

## Editing the content

Everything lives in **`src/data/me.json`**: projects, experience, skills, links, counts and SEO text. It is validated by `src/lib/schema.ts`, so a typo fails the build instead of reaching visitors.

**To update the site, follow [docs/UPDATING.md](docs/UPDATING.md).** `npm run content:check` says what needs translating, and `npm run content:counts -- --repos N --live N` updates the numbers for you.

- **Counts.** `verifiedCounts` holds the numbers shown on the home page. Sentences use `{{publicRepos}}` and `{{liveDeployments}}` so a number is written once.
- **Translations.** Translated data text is keyed by the exact English sentence in `src/i18n/glossary/`. When you change an English sentence, change the same key in each glossary. Until you do, that language shows the English text, never a stale translation.
- **Project covers.** Each project maps to an animated scene in `src/lib/cover.ts`. New projects fall back to a scene for their category.
- **Optional files.** Add `public/images/portrait.jpg` for the About portrait and `public/cv/abdulgeni-abdulaziz-cv.pdf` for the CV download. The site picks them up on its own and shows a monogram or hides the link until they exist.

## Deploying to Vercel

1. Import the repository into Vercel. The framework is detected automatically.
2. Add the environment variables above under **Project Settings &#8594; Environment Variables**.
3. Deploy.
4. If you use a custom domain, update `links.portfolio` in `src/data/me.json`. It sets the canonical address, the sitemap and every share image.

**After the first deploy, check:**

- [ ] The home page loads and the globe turns
- [ ] `/sitemap.xml`, `/robots.txt` and `/manifest.webmanifest` respond
- [ ] A project page shows its share image (paste a link into a chat or a social card validator)
- [ ] The contact form delivers a test message
- [ ] The /ask assistant answers a question
- [ ] The GitHub numbers on the home page show the live caption

## Testing

```bash
npm test
```

The suite covers the pieces that must not quietly break: content validation, sanitizing, rate limiting, the API handlers, SEO output, the glossary, the command palette search, the theme engine and its contrast checks, and the globe's geometry. Components themselves are checked by eye, in a browser.

## The palettes

<img src="docs/readme/palettes.svg" alt="The five palettes: Obsidian Gold, Emerald Reserve, Sapphire Night, Amethyst Court and Copper Rose." width="100%">

## License

&#169; 2026 Abdulgeni Abdulaziz. All rights reserved. No open-source license is applied to this code, so please ask before reusing it. See [LICENSE](LICENSE).

<br>

<img src="docs/readme/footer.svg" alt="Thanks for stopping by. Built in Addis Ababa." width="100%">
