# HCF — Home of Classic Fashion Design (AI-enhanced storefront)

A Next.js storefront for **Home of Classic Fashion Design (HCFD)**, a Nigerian
fashion and fabric business. Customers browse a demonstration catalogue of
ready-to-wear pieces, bags and fabrics, ask a catalogue-grounded **Fabric & Style
Advisor** (Google Gemini) for guidance, and continue real enquiries on WhatsApp.

Built as the FlyRank Frontend AI Engineering capstone (Week 8, "Ship It — Your
First Production AI Product").

| | |
|---|---|
| **Production (earlier design, still live)** | <https://ecommerce-store-gamma-sable.vercel.app> |
| **HCF redesign — latest verified Vercel Preview** | <https://ecommerce-store-9s01kgy2o-sirpelz-s-projects.vercel.app> (commit `db263c1`) |
| **Repository** | <https://github.com/sirpels/ECOMMERCE-STORE> |
| **Pull request** | [PR #7: `feat/hcfd-redesign` → `main`](https://github.com/sirpels/ECOMMERCE-STORE/pull/7) (open draft, not merged) |
| **Week 8 submission** | [docs/WEEK-08-SUBMISSION.md](docs/WEEK-08-SUBMISSION.md) |
| **Deployment checklist and rollback plan** | [docs/DEPLOYMENT-CHECKLIST.md](docs/DEPLOYMENT-CHECKLIST.md) |
| **FE-10 audit history (November 2026)** | [AUDIT.md](AUDIT.md) |

## Status: production vs redesign (as of 2026-12-23)

| | Source | Status |
|---|---|---|
| **Production** | `main` at merge commit `e980478` (PR #6), deployed 2026-12-06 | Live. Still serves the **earlier design** ("Atelier Placeholder" header). On 2026-12-23, `/` returned HTTP 200 and the GitHub Deployments API still listed `e980478` as the latest Production deployment. |
| **HCF redesign** | Branch `feat/hcfd-redesign`, latest commit `db263c1` | Committed and pushed. CI tests pass. Verified on a **Vercel Preview** deployment. **Not merged and not deployed to production.** |

Cloning `main` gives the earlier design. Check out `feat/hcfd-redesign` for the
redesign.

## The problem and who it is for

HCFD sells mostly through conversation. Customers ask which cloth suits an
occasion, whether a style exists, and what it costs, and the owner answers the
same questions on WhatsApp all day. The site answers three questions without
pretending to be a full shop:

1. *What does HCFD make?* A browsable, searchable catalogue.
2. *Which cloth or piece suits my occasion?* An AI Advisor grounded in the real
   catalogue and a curated fabric reference, which says so when nothing matches.
3. *How do I order?* A prefilled WhatsApp enquiry that names the product and its ID.

**Audience:** occasion-wear shoppers in Nigeria and the diaspora; first-time buyers
of traditional fabrics (lace, aso oke, George, Ankara) who don't know the
vocabulary yet; and the owner, who gets better-qualified enquiries.

There is deliberately **no checkout, payment, stock or order processing**.
Finished-piece prices are labelled illustrative; fabric prices are confirmed on
WhatsApp.

## Features

**In production and in the redesign**

- **Catalogue:** `/shop`, `/fabrics` and one dynamic detail route,
  `/products/[id]`, for 40 demonstration records (10 each of men's ready-to-wear,
  women's ready-to-wear, women's bags and fabrics). Search, category filter, empty
  states and a 404 for unknown IDs.
- **WhatsApp enquiries:** prefilled `wa.me` links that name the product and ID.
  Nothing is sent automatically.
- **Fabric & Style Advisor** (`/advisor`): streaming chat with two bounded server
  tools, trusted product cards, Stop and Retry, and screen-reader announcements.
- **Lace** (`/lace`): a real photograph with an accessible zoom dialog.
- **Bag Studio** (`/bag-studio`): an illustrative tote with an optional 3D viewer
  and a static fallback (reduced motion, data saver, low-power devices, no WebGL).
- **Health:** `/health` page and `/api/health` JSON endpoint.
- **Accessibility:** skip link, visible focus, polite live region for streamed
  answers, keyboard-operable dialog with focus return.

**Redesign only (on the Preview, not in production)**

- HCF editorial identity: typography, colour tokens, header and footer, and a
  homepage with a hero (decorative WebGL backdrop over a photograph), spotlight,
  selected pieces and an Advisor band. Scroll-reveal animation that never hides
  content above the fold, without JavaScript, or under reduced motion.
- `/men`, `/women` and `/bags` are filtered catalogue pages; `/shoes` is an honest
  "not in the catalogue yet" page.
- Product pages have a breadcrumb, colour chips, a sticky gallery on desktop and
  related pieces.
- **Hero animation:** runs for at most 5 seconds of on-screen time, then holds its
  final frame. On software-rendered WebGL (for example GPU-less CI runners) the
  static hero photograph is shown instead.
- **Missing photographs:** only 2 of the 60 catalogue image paths have a file.
  An allowlist (`lib/catalogue/available-images.ts`) lets the page show the
  accessible colour swatch immediately for the other 58, so missing photos are
  never requested.
- **Accessibility fixes from audits:** keyboard focus management (Advisor
  composer, catalogue search, Bag Studio, mobile menu, reveal on focus); text
  contrast on the hero caption and swatch cards; link names that include their
  visible heading and action text for the Studio Tote and Advisor match cards;
  product-card links named by their visible heading followed by their visible
  "View details" cue.
- **Performance fixes from Lighthouse:** high-priority hero image, no forced
  layout in the scroll reveal or hero shader, static hero on software WebGL, and no
  unnecessary Inter Latin Extended font download.

## Technology

| Layer | Choice |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack), React 19.2.8, TypeScript 5 |
| Styling | Tailwind CSS 4 |
| AI | Vercel AI SDK `ai` 7 + `@ai-sdk/google` 4, model `gemini-3.5-flash-lite` |
| Validation | Zod (tool inputs and outputs, chat history) |
| Rate limiting | Upstash Redis + `@upstash/ratelimit` |
| 3D | three.js / React Three Fiber (Bag Studio only); raw WebGL for the redesign hero |
| Testing | Vitest 5 + React Testing Library (jsdom), Node test runner, Playwright |
| CI | GitHub Actions: `Tests` (unit, component, server and E2E tests, lint, build and type check) and `FE-10 hosted Lighthouse comparison` |
| Hosting | Vercel |

## Local setup

Requirements: Node.js 22 or later (CI uses Node 22), npm and Git.

```bash
git clone https://github.com/sirpels/ECOMMERCE-STORE.git
cd ECOMMERCE-STORE
git checkout feat/hcfd-redesign   # the redesign; main is the earlier design
npm ci
cp .env.example .env.local        # PowerShell: Copy-Item .env.example .env.local
npm run dev                       # http://localhost:3000
```

The catalogue, product, Lace and Bag Studio pages work with **no environment
variables**. Without the variables below, the Advisor page loads but every
question returns its safe "unavailable" message.

| Variable | Needed for |
|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Live Gemini answers. Create a key in Google AI Studio. |
| `UPSTASH_REDIS_REST_URL` | Rate limiting on `/api/chat` (must be an `https://` URL). Create a free Upstash Redis database. |
| `UPSTASH_REDIS_REST_TOKEN` | Rate limiting on `/api/chat` |

All three are server-only: never commit values and never add a `NEXT_PUBLIC_`
prefix. `NEXT_PUBLIC_APP_URL` and `PRIVATE_API_KEY` also appear in `.env.example`
but are not read by the application; leave them empty.

**Trying the Advisor without a Gemini key:** set
`ADVISOR_DEV_SCENARIO` to a local fixture such as `catalogue-match`,
`catalogue-no-match`, `recovery`, `http503`, `quota` or `timeout` (full list in
`lib/ai/dev-scenarios.ts`). Fixtures run only under `npm run dev` and never on
Vercel, and their output is labelled "Local test fixture". **The Upstash variables
are still required**, because the rate limiter runs before the fixture.
`ADVISOR_DEV_ROUTE_ERROR=once` simulates a route crash, and
`FABRIC_GUIDANCE_TEST_FAILURE=1` simulates a fabric-tool failure.

## Architecture

```text
Browser
  ├─ Server-rendered pages (catalogue, product detail, collections, lace, health)
  │     └─ lib/catalogue/*  ← single source of catalogue data and search
  ├─ Client islands: catalogue filter/search, image fallback, header menu, scroll
  │  reveal, hero shader, Advisor chat, lace zoom dialog, Bag Studio
  └─ Advisor chat (useChat) ──POST /api/chat──►  app/api/chat/route.ts
                                                   1. JSON and 64 KB body checks
                                                   2. Upstash rate limit (10/min per IP)
                                                   3. history validation (Zod + canonical re-check)
                                                   4. streamText → Gemini, with tools from lib/ai/tools.ts
                                                        ├─ findCatalogueProducts → lib/catalogue search
                                                        └─ findFabricGuidance   → curated fabric reference
                                                   5. UI message stream → trusted cards rendered
                                                      from canonical catalogue data
WhatsApp: lib/whatsapp.ts builds wa.me links (no server involvement)
```

| Area | Key files |
|---|---|
| Layout and navigation | `app/layout.tsx`, `app/components/site-header.tsx`, `app/components/site-footer.tsx` |
| Catalogue data and search | `lib/catalogue/data.ts`, `lib/catalogue/types.ts`, `lib/catalogue/search.ts`, `lib/catalogue/available-images.ts` |
| Listings and details | `app/components/catalogue-listing.tsx`, `product-card.tsx`, `product-detail.tsx`, `catalogue-image.tsx`, `app/products/[id]/page.tsx` |
| Redesign frames | `app/components/collection-page.tsx`, `catalogue-colours.ts`, `reveal.tsx`, `app/home-hero-shader.tsx` |
| Advisor UI | `app/advisor/advisor-chat.tsx`, `catalogue-match-result.tsx`, `fabric-guidance-result.tsx`, `error.tsx` |
| Advisor API | `app/api/chat/route.ts` |
| Model, system prompt and limits | `lib/ai/config.ts` |
| Tools and step budget | `lib/ai/tools.ts`, `lib/ai/catalogue-search.ts`, `lib/ai/fabric-guidance.ts`, `lib/ai/fabric-reference.ts` |
| History validation and errors | `lib/ai/chat-history.ts`, `lib/ai/client-history.ts`, `lib/ai/errors.ts`, `lib/ai/stream-errors.ts` |
| Rate limiting | `lib/rate-limit.ts` |
| WhatsApp | `lib/whatsapp.ts` |

Pages are server components by default; client components are used only where
the browser is needed.

## AI integration

**Why AI helps here.** Customers ask open questions ("What should I wear to an
owambe in the heat?") that filters can't answer, and the owner answers them
repeatedly by hand. The Advisor turns those questions into real catalogue matches
or a fabric-category recommendation, and points the customer to product pages and
the WhatsApp enquiry.

**Model and provider:** Google Gemini `gemini-3.5-flash-lite`, called directly
through the AI SDK Google provider (no AI Gateway). The key is used only on the
server.

**System prompt:** `advisorConfig.system` in `lib/ai/config.ts`. What it tells the
model, and why:

| Instruction (paraphrased; exact text in the file) | Why |
|---|---|
| Recommend a catalogue product only when it appears in the tool's validated results; never invent names, IDs, image paths or URLs | The model cannot know HCFD's inventory; invented products would mislead customers |
| Never invent or imply prices, stock, availability or material composition; fabric prices are confirmed on WhatsApp | Prices are demonstration data; the business confirms real prices |
| If nothing matches, say so, and label anything further as general fashion inspiration | Keeps inspiration visibly separate from inventory |
| Ask about occasion, climate and priority before using the fabric tool; ask instead of guessing | The fabric tool accepts only fixed values for these |
| Plain short paragraphs, no Markdown | The chat UI renders plain text |
| If a tool fails, say it couldn't be loaded, without internal details; don't retry | Avoids leaking internals and runaway tool calls |

**Tools and control flow** (`lib/ai/tools.ts`):

- `findCatalogueProducts` runs the deterministic catalogue search (up to three
  results, stable order).
- `findFabricGuidance` returns category-level guidance from a fixed reference,
  with strict enums for occasion, climate and priority.
- One tool execution per request, at most two model steps, and tools are disabled
  on the second step, so the model can explain a result but can't loop.
- Matched products are shown as **trusted cards built from `getProduct()`**, not
  from model text. Each card links to its product page with the accessible name
  "View catalogue details for {product}".

**Safeguards and limits:**

| Risk | Safeguard |
|---|---|
| Abuse and cost | Upstash sliding window, 10 requests per minute per IP → HTTP 429 with a friendly message |
| Oversized input | 64 KB body; 2,000 characters per customer message; 24 messages and 16,000 characters per conversation; `maxOutputTokens` 512 |
| Forged history or tool output | History is validated, and catalogue and fabric results are recomputed from source data; unknown tools, forged IDs and malformed parts are rejected |
| Hallucinated products | Cards come from canonical data; model product text is suppressed beside cards |
| Provider failure, quota or timeout | 45-second timeout and no automatic retries. Before streaming, a missing key, missing client IP or limiter failure returns 503 `unavailable`; malformed requests return 400, 413 or 415 with only a code such as `ADVISOR_ERROR:validation`. During streaming, provider errors, quota and timeouts become safe in-chat messages with Retry. Provider errors are not logged. |
| Page-level crash | `app/advisor/error.tsx` shows a safe alert and a retry button, never the internal error |
| Secrets | `import "server-only"`; no `NEXT_PUBLIC_` keys; development fixtures disabled in production and on Vercel |

**Known AI defect:** catalogue search requires every query word to match exactly,
so "agbada wedding" finds nothing although `mrw-02 Premium Agbada Set` exists
("agbada" alone does find it). The safeguards behave correctly (nothing is
invented), but recall is poor. The fix changes grounding logic and has not been
made.

## Testing

| Command | What it runs |
|---|---|
| `npm test` | Vitest component and unit tests (`tests/component/`, jsdom) |
| `npm run test:coverage` | The same tests with V8 coverage of `app/**` (excluding `app/api/**`) |
| `npm run test:existing` | Node test runner: Advisor server, history, tool and fabric-guidance safeguards, plus UI checks |
| `npm run test:e2e` | Playwright (Chromium, `tests/e2e/`). Starts `next dev` on port 3101 with the `recovery` fixture and no Gemini key. Covers the skip link, Lace dialog focus return, Bag Studio layout, and an Advisor answer with a Fabric Match result and polite announcements. Needs the Upstash variables, `npx playwright install chromium`, and no other `next dev` running in the same folder. |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | TypeScript |
| `npm run build` | Production build |

**CI on the latest commit `db263c1` (2026-12-23):** both `Tests` workflow runs
passed, and every step succeeded: `npm test`, `npm run test:existing`, the Upstash
connectivity check, `npm run test:e2e`, `npm run lint`, `npm run build` and
`npx tsc --noEmit`
([push run 51312293591](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312293591),
[pull request run 51312300869](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312300869)).
The number of E2E tests executed was not captured.

**Local results (same application code as `db263c1`, run before it was
committed):** 21 test files, **211/211 Vitest tests passing**; `test:existing`
36/36 server tests and 11/11 UI checks; coverage **lines 78.89% (770/976)**,
statements 76.63% (856/1117), branches 76.45% (669/875), functions 74.72%
(201/269); ESLint and TypeScript pass; the production build succeeds with 27
static pages. Details:
[docs/WEEK-08-SUBMISSION.md](docs/WEEK-08-SUBMISSION.md#6-testing-evidence).

**Lighthouse (CI build, not a live deployment):** the FE-10 workflow on the
earlier commit `e9aacb4` gave median mobile performance of 89–93 and
accessibility 100 on Home, Shop, Product, Lace and Advisor. These scores belong
to `e9aacb4`, not `db263c1`: the FE-10 run on `db263c1` succeeded, but its scores
have not been inspected. See
[section 7 of the submission](docs/WEEK-08-SUBMISSION.md#7-performance-and-accessibility)
for scores and qualifications.

## Known limitations

- **The redesign is not in production.** It is verified on Vercel Previews only;
  PR #7 is an unmerged draft. Production still serves the earlier design.
- **Lighthouse scores come from a CI build**, not from the Preview or production.
  On GPU-less CI runners the homepage shows its static hero image rather than the
  WebGL animation.
- **58 of 60 catalogue image paths have no file.** Accessible colour swatches are
  shown instead. Real product photography is needed. The mrw-01 photographs show a
  wine colourway while its data says Navy/Olive, pending the owner's confirmation.
- **WCAG 2.1 AA conformance is not claimed.** axe-core's default WCAG 2.0/2.1 A
  and AA rules and Lighthouse report no issues on the checked pages, but that is
  not a full conformance audit. axe's **experimental** Label in Name rule
  (`label-content-name-mismatch`, off by default) flags links whose name does not
  contain all of their visible text, such as a card's category, description and
  price. Product-card links are now named by their visible heading followed by
  their visible "View details" cue (for example "Classic Senator Set View
  details"). On the `db263c1` Preview (2026-12-23; Home, Shop, Men, Women, Bags,
  Fabrics, Lace and a product page at 375 and 1440 px), every card had that name
  and default axe rules found 0 violations, but the experimental rule **still
  flags** every product-card link, the five homepage collection links and the
  Studio Tote link. Whether these flags affect speech-input users has not been tested with
  speech-recognition software.
  Production still has the colour-contrast failure on product pages (4.46:1) that
  the redesign fixes.
- **Real-phone testing of the redesign's mobile menu has not been done**; mobile
  checks used a 375 px browser viewport.
- Catalogue search recall is poor for multi-word queries (see AI integration).
- The hero shader and 3D bag viewer need WebGL and are not covered by the jsdom
  component tests.
- Monitoring is manual (Vercel logs, Google AI Studio, Upstash console); there are
  no automated alerts.
- No checkout, payments, stock, authentication or admin; the catalogue and prices
  are demonstrations.

## Future improvements

1. Complete the outstanding checklist items, merge PR #7, promote it to
   production and smoke-test it, then run a Lighthouse audit of the deployed URL.
2. Replace swatch fallbacks with real HCFD photography.
3. Improve catalogue search recall, then add a small golden set of Advisor
   questions run against live Gemini before each release.
4. Add automated alerts for `/api/chat` errors and rate-limit spikes.

## AI-assisted development

AI coding assistants were used throughout as pair programmers. Every change was
reviewed against the repository, tests and stated requirements, and evidence is
labelled by source (fixture or live Gemini; local, CI, Preview or production).
