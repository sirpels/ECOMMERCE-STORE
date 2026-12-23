# Week 8 capstone submission — HCF AI-enhanced storefront

FlyRank Frontend AI Engineering, Week 8: "Ship It — Your First Production AI
Product". Status as of **2026-12-23**, latest application commit
**`db263c12373964f6eb3683af533fe965bcde8eed`** (`db263c1`) on
`feat/hcfd-redesign`.

> **Legend:** ✅ met, with evidence · ⚠️ partly met or caveated · ❌ not met.
> The rubric summary is in [section 11](#11-rubric-summary).

## 1. Project brief

Home of Classic Fashion Design (HCFD) is a Nigerian fashion and fabric business
that sells mostly through WhatsApp, where the owner answers the same questions
every day: which cloth suits an occasion, whether a style exists, and what it
costs. This project gives occasion-wear shoppers in Nigeria and the diaspora, and
first-time buyers of traditional fabrics, a searchable catalogue, a Gemini-powered
Fabric & Style Advisor that recommends only real catalogue items and says plainly
when nothing matches, and a prefilled WhatsApp enquiry instead of a fake checkout;
the owner receives better-qualified enquiries in return. I chose it because it is a
real business problem in which AI has a narrow, checkable job — answering repeated
questions from a known catalogue — so the project had to show grounding, safety and
honest failure states rather than open-ended chat.

## 2. Live application ⚠️

**The HCF redesign is not in production.** It is deployed to a Vercel Preview
and verified there; production still serves the earlier design.

| | Production (live) | HCF redesign (this submission's work) |
|---|---|---|
| **URL** | <https://ecommerce-store-gamma-sable.vercel.app> | Vercel Preview: <https://ecommerce-store-9s01kgy2o-sirpelz-s-projects.vercel.app> |
| **Source** | `main` at merge commit `e980478` (PR #6), deployed 2026-12-06 | `feat/hcfd-redesign` at `db263c1`; [PR #7](https://github.com/sirpels/ECOMMERCE-STORE/pull/7) is an open draft, not merged |
| **Design** | Earlier design ("Atelier Placeholder" header; placeholder `/men`, `/women`, `/shoes`) | HCF editorial redesign |
| **Status** | Working. 2026-12-23: `/` HTTP 200, earlier design still served; the GitHub Deployments API still lists `e980478` as the latest Production deployment. | Preview verified on 2026-12-23 (below). Not promoted to production. |

### Preview verification (2026-12-23, commit `db263c1`)

**Deployment identity:** the GitHub Deployments API shows deployment
`8788296716` (environment "Preview", not production, created by `vercel[bot]`)
for commit `db263c12373964f6eb3683af533fe965bcde8eed`, with status success and
the Preview URL above. Without signing in, `/`, `/shop` and `/products/mrw-01`
returned HTTP 200 with no redirect to a Vercel login. Vercel's own project
settings were not inspected.

**Pages:** Home, Shop, Men, Women, Bags, Fabrics, Lace and a product page
(mrw-01) at 1440 px and 375 px, in Playwright Chromium with axe-core:

| Check | Result (16 page loads) |
|---|---|
| HTTP status | 200 |
| Horizontal overflow | 0 |
| Broken images (after scrolling each page) | 0 |
| Console errors | 0 |
| Failed network requests | 0 |
| axe default rules (WCAG 2.0 and 2.1, A and AA tags) | 0 violations |
| Product-card link names | Every card named by its heading followed by "View details" (for example "Classic Senator Set View details"); names unique on every page |
| Product links | All 40 distinct product links returned 200, and each card's heading matched the destination page's heading |

axe's experimental Label in Name rule still flags links on these pages; see
[section 7](#7-performance-and-accessibility).

**Not repeated on `db263c1`:** the live Gemini request and error-handling checks
below were performed on the `e9aacb4` Preview. `db263c1` changes only
product-card link naming and its tests, not the Advisor. Console errors were
recorded during page load and scrolling, not during interactions.

### Earlier Preview verification (2026-12-18, commit `e9aacb4`)

Preview URL: <https://ecommerce-store-lrrqg8r7h-sirpelz-s-projects.vercel.app>.

**Deployment identity:** the GitHub Deployments API shows deployment
`8650905607` (environment "Preview", created by `vercel[bot]`) for commit
`e9aacb432f42fb6df5a4c8179f4d7ff0a6f60750`, with status success and the Preview
URL above. Vercel's own build details were not accessible.

**Pages:** Home, Shop, Product (mrw-01), Lace and Advisor at 375 px and 1440 px,
in Playwright Chromium with axe-core:

| Check | Result |
|---|---|
| HTTP status | 200 on all 10 page loads |
| Horizontal overflow | 0 |
| Broken images | 0 |
| Console errors | 0 |
| Failed network requests | 0 |
| axe default rules (WCAG 2.0 and 2.1, A and AA tags) | 0 violations |

**Live AI check (one genuine Gemini request through the Preview UI):** "Do you
have a men's agbada?" returned HTTP 200 with a `text/event-stream` response and
rendered three trusted catalogue matches (Classic Senator Set, Premium Agbada Set,
Modern Kaftan). No fixture label or error message appeared; fixtures are disabled
on Vercel. Each match link shows "View catalogue details", its accessible name is
"View catalogue details for {product}", and all three destination pages returned
200. With the results showing, axe's default WCAG A/AA rules still found 0
violations and there was no
overflow at 1440 px or 375 px.

**Error handling:** in the browser, simulated 429, 500 and network-failure
responses produced safe alerts ("Too many requests…", "The advisor is temporarily
unavailable…", "The connection was interrupted…") with Retry; a fake API key and
stack trace in the simulated 500 body did not appear on the page. Against the
Preview server, invalid requests returned 415, 400 or 413 with only
`ADVISOR_ERROR:validation`, and GET returned 405. No secrets or environment
values were exposed.

**Limitations of this verification:** Playwright could not capture the streamed
response body, so the Gemini response time was not measured; real-phone testing
of the mobile menu has not been done; the raw output of this check is not in the
repository.

**Earlier evidence still relevant:**

- On the Previews of `0a82010` and `90eb52b` (same hero code), a hardware-GPU
  browser recorded the last hero frame 6–7 s after navigation (about 5 s of
  animation after start-up) and 0 frames after 8 s, with the final frame still
  shown. The same Previews passed checks of the mobile
  menu, search and filters, the Lace dialog and the Bag Studio viewer.
- **Production live AI check (2026-12-10, 390 px):** "Do you have a men's agbada
  for a wedding?" returned HTTP 200 and a complete streamed answer in 4.7 s with no
  console errors
  ([JSON](evidence/2026-12-10/production-axe-keyboard-advisor.json),
  [screenshot](evidence/2026-12-10/production-advisor-live-390.png)). It reported
  **no catalogue match**, because of the search-recall defect in
  [section 9](#9-known-limitations).

## 3. Repository ✅

<https://github.com/sirpels/ECOMMERCE-STORE> · [README](../README.md) ·
[Deployment checklist and rollback](DEPLOYMENT-CHECKLIST.md) ·
[FE-10 audit history](../AUDIT.md)

The redesign and its tests are committed and pushed on `feat/hcfd-redesign`
([PR #7](https://github.com/sirpels/ECOMMERCE-STORE/pull/7)). Commits since `main`:

| Commit | Change |
|---|---|
| `4aa6daf` | Redesign storefront as Home of Classic Fashion Design |
| `89fe794` | Avoid unreliable apt dependencies in Playwright CI |
| `60d413f` | Show the static hero image on software-rendered WebGL |
| `24f593f` | Avoid an unnecessary Inter Latin Extended font download |
| `8b5794c` | Improve keyboard accessibility across the storefront |
| `0c2589f` | Improve hero and swatch text contrast |
| `0a82010` | Stop missing photo requests, cap hero motion at 5 s, fix link names |
| `90eb52b` | Use a relative import so the Node UI tests can load the image component |
| `e9aacb4` | Include the visible label in Advisor match links |
| `db263c1` | Name product cards by their heading and visible "View details" cue |

## 4. AI integration ✅

| Aspect | Implementation |
|---|---|
| Why AI | Turns open questions ("what should I wear to an owambe in the heat?") into real catalogue matches or a fabric-category recommendation, replacing guidance the owner repeats by hand |
| Model | Google Gemini **`gemini-3.5-flash-lite`**, called directly with the Vercel AI SDK (`ai` 7, `@ai-sdk/google` 4), server-side only |
| System prompt | `advisorConfig.system` in [`lib/ai/config.ts`](../lib/ai/config.ts). It limits the Advisor to fashion and fabric guidance; allows product recommendations only from validated tool results; forbids inventing products, prices, stock, availability or composition; requires a plain "no match" and labelled "general fashion inspiration"; asks for missing preferences instead of guessing; and hides internal errors. The reasoning for each rule is in the [README](../README.md#ai-integration). |
| Tools | `findCatalogueProducts` (deterministic catalogue search, up to 3 results) and `findFabricGuidance` (curated reference with strict enums), in [`lib/ai/tools.ts`](../lib/ai/tools.ts) |
| Control | One tool execution per request; at most 2 model steps; tools disabled on step 2; `maxOutputTokens` 512; 45 s timeout; no automatic retries |
| Grounding | Product cards are rendered from canonical data (`getProduct()`), not model text |
| Input safety | 64 KB body; 2,000 characters per customer message; 24 messages and 16,000 characters per conversation; history validated with Zod and tool results recomputed from source data |
| Abuse and cost | Upstash sliding window, 10 requests per minute per IP → 429 with a friendly message |
| Failure handling | Before streaming: 503 `unavailable` (missing key, missing client IP, limiter failure) or 400/413/415 (malformed request). During streaming: safe in-chat messages for provider errors, quota and timeout, with Retry; Stop keeps the partial answer. Page crash: `app/advisor/error.tsx`. Provider errors are not logged. |
| Accessible output | Polite live region announces new text in sentence-sized batches, cancelled on Stop or error; focus returns to the composer when a reply ends |

## 5. Architecture ✅

```text
Next.js 16 App Router (Vercel)
  Server components: catalogue, product detail, collections, lace, health
  Client islands:    filter/search, image fallback, header menu, scroll reveal,
                     hero shader, Advisor chat, lace dialog, Bag Studio
  lib/catalogue/*    single source of catalogue data + deterministic search
                     + allowlist of catalogue photos that exist
  /api/chat          size checks → Upstash rate limit → history validation → streamText(Gemini, tools)
  lib/whatsapp.ts    validated wa.me links (no server involvement)
```

Full file map: [README](../README.md#architecture).

## 6. Testing evidence

### CI on `db263c1` ✅

Both `Tests` workflow runs passed on 2026-12-23:
[push run 51312293591](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312293591)
and
[pull request run 51312300869](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312300869).
In both, every step succeeded:

| Step | Result |
|---|---|
| `npm test` | ✅ |
| `npm run test:existing` | ✅ |
| Upstash REST connectivity check | ✅ |
| `npm run test:e2e` (Playwright) | ✅ |
| `npm run lint` | ✅ |
| `npm run build` | ✅ |
| `npx tsc --noEmit` | ✅ |

The number of E2E tests executed was not captured (job logs were not
downloaded). The E2E specs cover the skip link, Lace dialog focus return, Bag
Studio layout, and an Advisor answer streamed from the `recovery` fixture with a
real Fabric Match tool result and polite announcements.

### Local results ✅

Run on Windows 11 with Node 26.13.1, on the same application code as
`db263c1`, before it was committed:

| Check | Command | Result |
|---|---|---|
| Component and unit tests | `npm test` | ✅ **21 files, 211/211 passed** |
| Coverage | `npm run test:coverage` | ✅ **Lines 78.89% (770/976)**, statements 76.63% (856/1117), branches 76.45% (669/875), functions 74.72% (201/269) |
| Server, tool and history safeguards | `npm run test:existing` | ✅ 36/36, plus 11/11 UI checks |
| Lint | `npm run lint` | ✅ passed |
| Types | `npx tsc --noEmit` | ✅ passed |
| Production build | `npm run build` | ✅ succeeded, 27 static pages generated |

**Coverage scope:** `.ts`/`.tsx` files under `app/`, excluding the API routes in
`app/api/**`; untested files count as 0%. Server logic in `lib/` is tested by
`npm run test:existing` and is not part of this figure. No coverage threshold was
lowered.

**One unexplained local timeout:** during review, one local run of the
product-card Label in Name test exceeded Vitest's default 5-second timeout. The
error was not captured. 15 later local runs passed (about 0.9–2.5 s), and CI
passed. No timeout was raised; the most likely cause is load on the test
machine, but this is not proven.

**Regression tests added for the final fixes** include: the catalogue image
allowlist matches the files in `public/images/catalogue` and no missing photo is
requested (`catalogue-images.test.tsx`); swatch and caption text contrast
(`swatch-contrast.test.tsx`); the hero stops after 5 s of on-screen time and holds
its frame (`home-hero-shader.test.tsx`); and Label in Name for product cards, the
Studio Tote card and Advisor match cards (`label-in-name.test.tsx`; for
`db263c1` it checks all 30 shop cards' names, label ids and uniqueness). The
tests for the `0a82010` and `e9aacb4` fixes were checked to fail when the fix is
reverted.

**Still needs real-browser or device testing:** the WebGL hero and 3D bag viewer
are not covered by jsdom; the redesign's mobile menu has not been tested on a real
phone.

## 7. Performance and accessibility

### Lighthouse ✅ the 85 target is met in the CI candidate build of `e9aacb4`

**These scores belong to `e9aacb4`, not to the latest commit `db263c1`.** The
FE-10 workflow on `db263c1`
([run 51312300839](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312300839))
also succeeded and uploaded its report artifact, but its scores have not been
inspected, so no Lighthouse score is claimed for `db263c1`.

**FE-10 workflow on `e9aacb4`**
([run 50201504795](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/50201504795)).
The uploaded artifact `fe10-hosted-lighthouse` was inspected and its SHA-256
digest verified
(`4f791debf911e88459ef13b8b2ec365ad63686f09a0d5c16a4f239b82059360c`). It holds
five mobile Lighthouse runs per route, and its candidate source revision is
`e9aacb4`.

| Route | Performance (median of 5) | Accessibility |
|---|---:|---:|
| Home | 89 | 100 |
| Shop | 93 | 100 |
| Product (mrw-01) | 91 | 100 |
| Lace | 89 | 100 |
| Advisor | 90 | 100 |

All five routes meet the performance target of 85, and accessibility scored 100
in every run.

**Qualifications:**

- These scores come from a **production build served inside the CI runner**
  (`next start` on `127.0.0.1`). The workflow's deployed-URL audit step was
  skipped because no URL was supplied, so this is **not** a Lighthouse audit of
  the Vercel Preview or of production.
- The CI runner has no GPU, so the homepage shows its static hero image there
  rather than the WebGL animation.
- GitHub keeps this artifact for 14 days.

**Production baseline, 2026-12-10** (earlier design; Lighthouse 13.5.0, mobile,
developer laptop; 6 of 9 runs had Lighthouse's slow-CPU warning).
[Raw summary](evidence/2026-12-10/lighthouse-production-mobile.json).

| Page | Performance (each run) | Accessibility | Best practices | LCP | TBT |
|---|---|---|---|---|---|
| Home | 62, 47, 69 | 100 | 100 | 2.8–5.8 s | 1.5–3.9 s |
| Shop | 73, 70 | 100 | 96¹ | 2.2–2.4 s | 1.3–2.7 s |
| Product (mrw-01) | 77, 74 | **96**² | 100 | 2.4–2.5 s | 0.8–1.2 s |
| Advisor | 72, 73 | 100 | 100 | 2.5 s | 1.3 s |

¹ Console errors from missing catalogue images. ² Colour contrast, below.

These production numbers come from a different environment (a laptop) and are
not directly comparable with the CI scores above. The FE-10 hosted audit of
2026-11-05 (Home 99, Lace 96, Advisor 94) measured an **earlier production
build**, before the catalogue and Advisor tools were added
([AUDIT.md](../AUDIT.md#deployed-production-after-audit--2026-11-05)).

### Concrete improvements made from audit findings

1. **Deployed (FE-10, November 2026):** WAVE flagged the Home hero's long
   alternative text; it was shortened from 105 to 75 characters, and a later WAVE
   scan reported no alert. The same audit added the skip link and the polite live
   region for streamed answers
   ([AUDIT.md](../AUDIT.md#approved-changes-and-tradeoffs)).
2. **Redesign, from Lighthouse:** an LCP image loaded at low priority, forced
   reflows and long main-thread tasks led to a high-priority hero image, a scroll
   reveal and hero shader that no longer force layout, a static hero on
   software-rendered WebGL, and removal of an unnecessary font file of about 83 KiB.
3. **Redesign, from the accessibility review:** keyboard focus fixes (`8b5794c`);
   hero caption and swatch text contrast (`0c2589f`); hero motion capped at 5 s;
   missing photos no longer requested; product-card links named by their visible
   product heading (`0a82010`), then by that heading followed by the visible
   "View details" cue (`db263c1`); and link names that include their visible heading and action text for
   the Studio Tote card (`0a82010`) and Advisor match cards (`e9aacb4`). The
   production product-page contrast failure below is fixed in the redesign.

### Accessibility ⚠️ WCAG 2.1 AA conformance is not claimed

- **Redesign Preview, 2026-12-23 (`db263c1`):** axe-core with WCAG 2.0 and 2.1 A
  and AA rules found 0 violations on Home, Shop, Men, Women, Bags, Fabrics, Lace
  and a product page at 375 px and 1440 px (section 2).
- **Redesign Preview, 2026-12-18 (`e9aacb4`):** the same rules found 0
  violations on Home, Shop, Product, Lace and Advisor at 375 px and 1440 px,
  including the Advisor with live results showing. CI Lighthouse accessibility
  was 100 on all five routes for `e9aacb4`.
- **Keyboard:** CI E2E covers the skip link and Lace dialog focus return; component
  tests cover keyboard Send and Stop in the Advisor; checks on the earlier
  Previews of `0a82010` and `90eb52b` covered mobile menu focus, search Clear focus
  and Bag Studio viewer focus.
- **Experimental axe Label in Name rule:** axe's `label-content-name-mismatch`
  rule (WCAG 2.5.3) is experimental and off by default, so the results above do
  not include it. Run separately on the `db263c1` Preview (2026-12-23; the eight
  routes in section 2 at 375 px and 1440 px), it **still flags**:
  - every product-card link on every route checked (90 links at each width:
    Home 4, Shop 30, Men 10, Women 20, Bags 10, Fabrics 10, Lace 2, product
    page 4), although each is now named by its visible heading followed by its
    visible "View details" cue;
  - the five homepage collection links (`/women`, `/men`, `/fabrics`, `/lace`,
    `/bags`);
  - the Studio Tote link (`/bag-studio`) on `/bags`.

  The rule expects every piece of visible text inside a link (such as category,
  description and price) to be in its name. The Advisor match cards were not
  checked with this rule, and the effect on speech-input users has not been
  tested with speech-recognition software. On the earlier `e9aacb4` Preview, where
  card names were the heading only, the rule flagged the same card and
  collection links on the routes checked there.
- **Not claimed:** automated tools do not establish WCAG 2.1 AA conformance.
  Screen-reader testing was Windows Narrator against a local fixture, and
  real-phone testing of the mobile menu is outstanding (see section 9).
- **Production (earlier design), 2026-12-10:** 16 of 20 axe scans had 0
  violations; the other 4 were one serious `color-contrast` violation (4.46:1
  against 4.5:1) on `/products/mrw-01` and `/products/fab-02` at both widths.
  [Evidence](evidence/2026-12-10/production-axe-keyboard-advisor.json).
- **Earlier evidence:** WAVE 0 errors on production Home, Lace and Advisor
  (2026-11-05); Windows Narrator check of streaming announcements
  ([AUDIT.md](../AUDIT.md)).

## 8. Deployment and operations

| Item | Status |
|---|---|
| Deployment checklist | ⚠️ **Partly completed: 18 of 33 checks ticked** in [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md). The pre-merge, Preview and automated checks are done; production promotion and smoke tests, a live 429 test, 320 and 768 px checks, a Lighthouse audit of a deployed URL and some Vercel and Google AI Studio settings checks are outstanding. |
| Environment variables | ⚠️ The Preview has working Gemini and Upstash configuration (live answer on the `e9aacb4` Preview, 2026-12-18). The project owner confirmed that Production variables match Preview; this was not independently inspected. |
| Rollback plan | ✅ Documented, **not exercised**: Vercel Instant Rollback to the previous good production deployment (`e980478`), smoke-test, then a `git revert -m 1` pull request. No force-pushes. |
| Monitoring | ⚠️ Manual only: Vercel runtime logs for `/api/chat` 5xx and 429 rates, Google AI Studio usage, Upstash console. No automated alerts. |
| Failure-safe states | ✅ Advisor 503/429/validation responses with safe UI messages (checked on the `e9aacb4` Preview), in-stream error messages with Retry, 45 s timeout, Advisor error page; missing images show swatches without being requested; Bag Studio falls back to a static preview; the hero shader falls back to the photograph; reduced motion disables the animations. These are covered by component and server tests except the hero shader's WebGL fallback in a real browser. |

## 9. Known limitations

- **The redesign is not in production.** It is verified on a Vercel Preview; PR #7
  is an unmerged draft, and production shows the earlier design.
- **Lighthouse scores are from the CI candidate build of `e9aacb4`**, not from
  `db263c1`, the Preview or production; the Home score there uses the static
  hero.
- **58 of 60 catalogue image paths have no file**, so swatches are shown. The
  mrw-01 photographs (wine) contradict its data (Navy/Olive), pending the owner's
  confirmation.
- **Accessibility:** conformance is not claimed. On the `db263c1` Preview, axe's
  experimental Label in Name rule still flags every product-card link, the five
  homepage collection links and the Studio Tote link (section 7). The production contrast
  failure remains until the redesign is deployed.
- **Real-phone menu test outstanding** for the redesign.
- **Catalogue search recall (defect, not fixed):** `searchCatalogue` requires every
  query word to match exactly. "agbada wedding" and "lace gown wedding" find
  nothing; "agbada" finds the men's pieces
  ([probe](evidence/2026-12-10/search-probe.cjs)). The fix changes AI grounding
  logic and needs approval.
- Screen-reader testing used a local fixture only.
- No checkout, payment, stock, authentication or admin, by design.

## 10. Reflection

The full reflection is in [REFLECTION.md](REFLECTION.md). In short:

**Hardest part: keeping the AI honest about a catalogue it doesn't own.** A good
prompt wasn't enough. The model can only ask the catalogue through a bounded tool;
product cards come from canonical data, not model text; chat history from the
browser is re-validated so a forged tool result can't add a fake product; and
anything else is labelled "general inspiration". The live check then showed the
weak point was not the model but my search: "Do you have a men's agbada for a
wedding?" found nothing because every word had to match exactly.

**What I would do differently:** get real product photography in week one, save
raw evidence for every measurement, set up a Preview deployment from the start,
and run every test command before each commit. One commit failed CI because I had
not run `npm run test:existing` locally after adding an import alias that its
loader can't resolve.

**Most surprising lesson:** infrastructure can affect test results. The
`/api/chat` rate limiter runs before the development fixture, so the "no API key"
Playwright suite still needed real Upstash credentials in CI. The measuring
environment shaped scores too: the same homepage scored very differently on a
laptop and in CI, so every number in this document is labelled with where it
came from.

## 11. Rubric summary

| Requirement | Status | Evidence or remaining action |
|---|---|---|
| Project brief (one paragraph) | ✅ | Section 1 |
| Working live URL | ⚠️ | Production works but serves the earlier design; the redesign is verified on the public `db263c1` Vercel Preview, not in production |
| WCAG 2.1 AA | ⚠️ | Not claimed. axe default A/AA rules 0 violations on the checked Preview pages and Lighthouse accessibility 100 (`e9aacb4` CI build); axe's experimental Label in Name rule still flags card, collection and Studio Tote links; real-phone and fuller manual testing outstanding |
| Repository and complete README | ✅ | Redesign and tests committed on `feat/hcfd-redesign`; README covers setup, architecture, AI integration and prompt, and limitations |
| AI integration and prompt | ✅ | Section 4; live Gemini check on the `e9aacb4` Preview; search-recall defect disclosed |
| Tests with coverage | ✅ | 211/211; lines 78.89%, statements 76.63% (local, `db263c1` code); CI green on `db263c1` |
| E2E for a critical flow | ✅ | Playwright passed in CI on `db263c1` (fixture Advisor flow, skip link, Lace dialog) |
| Lighthouse ≥ 85 | ✅ | CI candidate build of `e9aacb4`: performance 89–93, accessibility 100. Not measured for `db263c1`; not a deployed-URL audit |
| Accessibility audit evidence | ✅ | Preview axe results for `db263c1` and `e9aacb4` (section 2); production evidence in `docs/evidence/` |
| One concrete improvement from an audit | ✅ | Section 7 |
| Completed deployment checklist | ⚠️ | 18 of 33 checks ticked; production steps outstanding |
| Failure-safe and error states | ✅ | Section 8; checked on the `e9aacb4` Preview |
| Rollback plan or monitoring | ✅ | Rollback documented (not exercised); monitoring manual |
| Reflection (one page) | ✅ | [REFLECTION.md](REFLECTION.md) |
