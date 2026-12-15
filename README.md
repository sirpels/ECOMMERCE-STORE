# HCF — Home of Classic Fashion Design (AI-enhanced storefront)

A Next.js storefront for **Home of Classic Fashion Design (HCFD)**, a Nigerian
fashion and fabric business. Customers browse a demonstration catalogue of
ready-to-wear pieces, bags and fabrics, ask a catalogue-grounded **Fabric & Style
Advisor** (Google Gemini) for guidance, and continue real enquiries on WhatsApp.

Built as the FlyRank Frontend AI Engineering capstone (Week 8, "Ship It — Your
First Production AI Product").

| | |
|---|---|
| **Live application (earlier design)** | <https://ecommerce-store-gamma-sable.vercel.app> |
| **Repository** | <https://github.com/sirpels/ECOMMERCE-STORE> |
| **Week 8 submission** | [docs/WEEK-08-SUBMISSION.md](docs/WEEK-08-SUBMISSION.md) |
| **Deployment checklist and rollback plan** | [docs/DEPLOYMENT-CHECKLIST.md](docs/DEPLOYMENT-CHECKLIST.md) |
| **FE-10 audit history (November 2026)** | [AUDIT.md](AUDIT.md) |

## Status: production vs redesign

| | Source | Status |
|---|---|---|
| **Production** | `main` at merge commit `e980478` (PR #6) | Deployed to Vercel on 2026-12-06. Still serves the **earlier design** ("Atelier Placeholder" header, placeholder `/men`, `/women` and `/shoes`). Re-checked on 2026-12-15: `/` and `/api/health` returned HTTP 200. |
| **HCF redesign** | Branch `feat/hcfd-redesign` | **Not deployed and not merged.** As of 2026-12-15 the redesign, its new tests and these documents are uncommitted working-tree changes, verified locally only. |

Until the redesign is committed and merged, cloning `main` gives the earlier
design.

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

**Redesign only (not deployed)**

- HCF editorial identity: typography, colour tokens, header and footer, and a
  homepage with a hero (decorative WebGL backdrop over a photograph), spotlight,
  selected pieces and an Advisor band. Scroll-reveal animation that never hides
  content above the fold, without JavaScript, or under reduced motion.
- `/men`, `/women` and `/bags` become filtered catalogue pages; `/shoes` is an
  honest "not in the catalogue yet" page.
- Product pages gain a breadcrumb, colour chips, a sticky gallery on desktop and
  related pieces. The Advisor's text, roles and logic are unchanged.
- Three performance changes from a Lighthouse audit: the hero image is fetched at
  high priority, the scroll reveal no longer forces layout on mount, and the hero
  shader no longer reads the canvas size on every frame.

## Technology

| Layer | Choice |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack), React 19.2.8, TypeScript 5.9 |
| Styling | Tailwind CSS 4 |
| AI | Vercel AI SDK `ai` 7.0.143 + `@ai-sdk/google` 4.0.99, model `gemini-3.5-flash-lite` |
| Validation | Zod (tool inputs and outputs, chat history) |
| Rate limiting | Upstash Redis + `@upstash/ratelimit` |
| 3D | three.js / React Three Fiber (Bag Studio only); raw WebGL for the redesign hero |
| Testing | Vitest 5 + React Testing Library (jsdom), Node test runner, Playwright |
| CI | GitHub Actions: unit, component, server and E2E tests, lint, build and type check; separate Lighthouse workflow |
| Hosting | Vercel |

## Local setup

Requirements: Node.js 22 or later (developed on Node 26), npm and Git.

```bash
git clone https://github.com/sirpels/ECOMMERCE-STORE.git
cd ECOMMERCE-STORE
npm ci
cp .env.example .env.local     # PowerShell: Copy-Item .env.example .env.local
npm run dev                    # http://localhost:3000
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
| Catalogue data and search | `lib/catalogue/data.ts`, `lib/catalogue/types.ts`, `lib/catalogue/search.ts` |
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
  from model text.

**Safeguards and limits:**

| Risk | Safeguard |
|---|---|
| Abuse and cost | Upstash sliding window, 10 requests per minute per IP → HTTP 429 with a friendly message |
| Oversized input | 64 KB body; 2,000 characters per customer message; 24 messages and 16,000 characters per conversation; `maxOutputTokens` 512 |
| Forged history or tool output | History is validated, and catalogue and fabric results are recomputed from source data; unknown tools, forged IDs and malformed parts are rejected |
| Hallucinated products | Cards come from canonical data; model product text is suppressed beside cards |
| Provider failure, quota or timeout | 45-second timeout and no automatic retries. Before streaming, a missing key, missing client IP or limiter failure returns 503 `unavailable`; malformed requests return 400, 413 or 415. During streaming, provider errors, quota and timeouts become safe in-chat messages with Retry. Provider errors are not logged. |
| Page-level crash | `app/advisor/error.tsx` shows a safe alert and a retry button, never the internal error |
| Secrets | `import "server-only"`; no `NEXT_PUBLIC_` keys; development fixtures disabled in production and on Vercel |

**Known AI defect:** catalogue search requires every query word to match exactly,
so "agbada wedding" finds nothing although `mrw-02 Premium Agbada Set` exists. The
safeguards behave correctly (nothing is invented), but recall is poor. The fix
changes grounding logic and has not been made.

## Testing

| Command | What it runs |
|---|---|
| `npm test` | Vitest component and unit tests (`tests/component/`, jsdom) |
| `npm run test:coverage` | The same tests with V8 coverage of `app/**` (excluding `app/api/**`) |
| `npm run test:existing` | Node test runner: Advisor server, history, tool and fabric-guidance safeguards, plus UI checks |
| `npm run test:e2e` | Playwright (Chromium). Starts `next dev` on port 3101 with the `recovery` fixture and no Gemini key. Needs the Upstash variables, `npx playwright install chromium`, and no other `next dev` running in the same folder. |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | TypeScript |
| `npm run build` | Production build |

**Latest local results on the redesign (2026-12-15):** 14 test files, **103/103
tests passing**; coverage **52.99% lines (460/868), 52.16% statements (519/995)**,
63.18% branches, 58.56% functions; ESLint and TypeScript pass; production build
succeeds with 27 static pages. E2E tests have **not** been run against the
redesign. Details and history: [docs/WEEK-08-SUBMISSION.md](docs/WEEK-08-SUBMISSION.md#6-testing-evidence).

## Known limitations

- **The redesign is not deployed**, and as of 2026-12-15 it is uncommitted.
  Production still shows the earlier design.
- **Lighthouse mobile performance is below the 85 target** for both production
  and the local redesign. Total Blocking Time is the main cost.
- **58 of 60 catalogue image paths have no file**, so accessible colour swatches
  are shown and the missing images return 404s (which also lowers Lighthouse Best
  Practices). Real product photography is needed.
- **Accessibility is not claimed as WCAG 2.1 AA conformant.** Product-card links
  use an `aria-label` that replaces their visible text (WCAG 2.5.3 Label in Name),
  open in production and the redesign. Production product pages also fail colour
  contrast (4.46:1); the redesign fixes this but isn't deployed. The redesign's
  last automated sweep predates its latest changes.
- **No E2E run on the redesign.** The CI E2E pass applies to production code.
- Catalogue search recall is poor for multi-word queries (see AI integration).
- mrw-01 is listed as Navy/Olive, but its two photographs show a wine colourway;
  waiting for the owner to confirm.
- The hero shader and 3D bag viewer need WebGL and are not covered by the jsdom
  component tests.
- Physical-device testing is limited to manual checks on one desktop and one phone.
  Screen-reader testing was Windows Narrator against a local fixture.
- No checkout, payments, stock, authentication or admin; the catalogue and prices
  are demonstrations.

## Future improvements

1. Commit the redesign, deploy it to a Vercel preview, complete the deployment
   checklist, run E2E and a hosted Lighthouse audit, then promote it.
2. Reduce homepage main-thread work (for example, start the WebGL hero later or
   not at all on low-power phones) to reach the 85 performance target.
3. Replace swatch fallbacks with real HCFD photography.
4. Fix Label in Name by making the product name the link text.
5. Improve catalogue search recall, then add a small golden set of Advisor
   questions run against live Gemini before each release.

## AI-assisted development

AI coding assistants were used throughout as pair programmers. Every change was
reviewed against the repository, tests and stated requirements, and evidence is
labelled by source (fixture or live Gemini; local, hosted or production).
