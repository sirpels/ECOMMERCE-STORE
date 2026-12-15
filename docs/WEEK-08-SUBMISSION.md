# Week 8 capstone submission — HCF AI-enhanced storefront

FlyRank Frontend AI Engineering, Week 8: "Ship It — Your First Production AI
Product". Status as of **2026-12-15**.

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

| | Production (live) | HCF redesign (this submission's UI work) |
|---|---|---|
| **Where** | <https://ecommerce-store-gamma-sable.vercel.app> | Local build only |
| **Source** | `main` at merge commit `e980478` (PR #6), deployed to Vercel on 2026-12-06 | Branch `feat/hcfd-redesign`; **uncommitted** as of 2026-12-15 |
| **Design** | Earlier design ("Atelier Placeholder" header; placeholder `/men`, `/women`, `/shoes`) | HCF editorial redesign |
| **Status** | Working. 2026-12-10: HTTP 200 for 12 routes, `/api/health` `{"status":"ok"}`, unknown route 404. Re-checked 2026-12-15: `/` and `/api/health` HTTP 200, earlier design still served. | **Not deployed.** Builds and runs locally; manually checked on desktop and a phone. |

**Live AI check (production, 2026-12-10, one request, 390 px):** "Do you have a
men's agbada for a wedding?" returned HTTP 200 and a complete streamed answer in
4.7 s with no console errors
([JSON](evidence/2026-12-10/production-axe-keyboard-advisor.json),
[screenshot](evidence/2026-12-10/production-advisor-live-390.png)). The Advisor
reported **no catalogue match**, because of the search-recall defect in
[section 9](#9-known-limitations).

## 3. Repository ⚠️

<https://github.com/sirpels/ECOMMERCE-STORE> · [README](../README.md) ·
[Deployment checklist and rollback](DEPLOYMENT-CHECKLIST.md) ·
[FE-10 audit history](../AUDIT.md)

As of 2026-12-15 the redesign, the three new test files and these documents are
uncommitted on `feat/hcfd-redesign`. They must be committed and pushed before the
repository shows them.

## 4. AI integration ✅

| Aspect | Implementation |
|---|---|
| Why AI | Turns open questions ("what should I wear to an owambe in the heat?") into real catalogue matches or a fabric-category recommendation, replacing guidance the owner repeats by hand |
| Model | Google Gemini **`gemini-3.5-flash-lite`**, called directly with the Vercel AI SDK (`ai` 7.0.143, `@ai-sdk/google` 4.0.99), server-side only |
| System prompt | `advisorConfig.system` in [`lib/ai/config.ts`](../lib/ai/config.ts). It limits the Advisor to fashion and fabric guidance; allows product recommendations only from validated tool results; forbids inventing products, prices, stock, availability or composition; requires a plain "no match" and labelled "general fashion inspiration"; asks for missing preferences instead of guessing; and hides internal errors. The reasoning for each rule is in the [README](../README.md#ai-integration). |
| Tools | `findCatalogueProducts` (deterministic catalogue search, up to 3 results) and `findFabricGuidance` (curated reference with strict enums), in [`lib/ai/tools.ts`](../lib/ai/tools.ts) |
| Control | One tool execution per request; at most 2 model steps; tools disabled on step 2; `maxOutputTokens` 512; 45 s timeout; no automatic retries |
| Grounding | Product cards are rendered from canonical data (`getProduct()`), not model text |
| Input safety | 64 KB body; 2,000 characters per customer message; 24 messages and 16,000 characters per conversation; history validated with Zod and tool results recomputed from source data |
| Abuse and cost | Upstash sliding window, 10 requests per minute per IP → 429 with a friendly message |
| Failure handling | Before streaming: 503 `unavailable` (missing key, missing client IP, limiter failure) or 400/413/415 (malformed request). During streaming: safe in-chat messages for provider errors, quota and timeout, with Retry; Stop keeps the partial answer. Page crash: `app/advisor/error.tsx`. Provider errors are not logged. |
| Accessible output | Polite live region announces new text in sentence-sized batches, cancelled on Stop or error |

## 5. Architecture ✅

```text
Next.js 16 App Router (Vercel)
  Server components: catalogue, product detail, collections, lace, health
  Client islands:    filter/search, image fallback, header menu, scroll reveal,
                     hero shader, Advisor chat, lace dialog, Bag Studio
  lib/catalogue/*    single source of catalogue data + deterministic search
  /api/chat          size checks → Upstash rate limit → history validation → streamText(Gemini, tools)
  lib/whatsapp.ts    validated wa.me links (no server involvement)
```

Full file map: [README](../README.md#architecture).

## 6. Testing evidence

Run locally on the redesign (branch `feat/hcfd-redesign`, uncommitted), Windows 11,
Node 26.13.1, unless another date is given.

| Check | Command | Result |
|---|---|---|
| Component and unit tests | `npm test` (Vitest 5.0.5) | ✅ **14 files, 103/103 passed** (2026-12-15) |
| Coverage | `npm run test:coverage` | ✅ **Lines 52.99% (460/868)**, **statements 52.16% (519/995)**, branches 63.18% (508/804), functions 58.56% (147/251) (2026-12-15) |
| Lint | `npm run lint` | ✅ passed (2026-12-15) |
| Types | `npx tsc --noEmit` | ✅ passed (2026-12-15) |
| Production build | `npm run build` | ✅ succeeded, 27 static pages generated (2026-12-15) |
| Server, tool and history safeguards | `npm run test:existing` | ✅ 36/36 plus 11/11 UI checks on 2026-12-10; **not re-run since** |
| End-to-end | `npm run test:e2e` (Playwright) | ⚠️ **Not run against the redesign.** CI E2E passed on `main` `e980478` (production code only; GitHub Actions run 47701750817). |

**Coverage scope:** all 47 `.ts`/`.tsx` files under `app/`, excluding the API
routes in `app/api/**`; untested files count as 0%. Server logic in `lib/` is
tested by `npm run test:existing` and is not part of this figure.

**Coverage history:** lines were 50.52% on 2026-12-10. The performance changes in
[section 7](#7-performance-and-accessibility) added code that jsdom cannot reach, which
lowered lines to 49.88% (statements 48.94%). Three new test files raised them to
the figures above without changing any application code or threshold:

- [`reveal.test.tsx`](../tests/component/reveal.test.tsx) (10 tests): content
  stays visible without IntersectionObserver or under reduced motion; content
  above the fold is never hidden; content below the fold is hidden, then revealed
  once and no longer observed; the 92% fold-line fallback; cleanup on unmount; and
  **no layout measurement on mount** (guards the performance change).
- [`advisor-error.test.tsx`](../tests/component/advisor-error.test.tsx) (4 tests):
  safe alert text; the internal `error.message` and `digest` never appear in text
  or attributes; Retry calls `retry` once; homepage link.
- [`bag-studio-fallbacks.test.tsx`](../tests/component/bag-studio-fallbacks.test.tsx)
  (5 tests): static preview for data saver, 2 GB of memory, 2 CPU cores, no WebGL,
  and a `getContext` error, with the CPU count set explicitly in every test.

**Still needs browser testing:** the WebGL hero shader (0/182 lines), the 3D bag
viewer, the native dialog and menu focus behaviour, and the real scroll animation.

## 7. Performance and accessibility

### Lighthouse ❌ the 85 target is not met

**Production, 2026-12-10** (Lighthouse 13.5.0, mobile, developer laptop; 6 of 9
runs had Lighthouse's slow-CPU warning).
[Raw summary](evidence/2026-12-10/lighthouse-production-mobile.json).

| Page | Performance (each run) | Accessibility | Best practices | LCP | TBT |
|---|---|---|---|---|---|
| Home | 62, 47, 69 | 100 | 100 | 2.8–5.8 s | 1.5–3.9 s |
| Shop | 73, 70 | 100 | 96¹ | 2.2–2.4 s | 1.3–2.7 s |
| Product (mrw-01) | 77, 74 | **96**² | 100 | 2.4–2.5 s | 0.8–1.2 s |
| Advisor | 72, 73 | 100 | 100 | 2.5 s | 1.3 s |

¹ Console errors from missing catalogue images. ² Colour contrast, below.

**Redesign (local):** all local Lighthouse runs scored below 85. An informal
alternating comparison gave a median performance score of 74 before the three
performance changes and 81 after them, but the raw reports were not saved, so
this is **not submitted as evidence**. No hosted (GitHub Actions) Lighthouse
result is presented for the current production build or the redesign.

The FE-10 hosted audit of 2026-11-05 (Home 99, Lace 96, Advisor 94) measured an
**earlier production build**, before the catalogue and Advisor tools were added,
and does not describe either current version
([AUDIT.md](../AUDIT.md#deployed-production-after-audit--2026-11-05)).

### Concrete improvements made from audit findings

1. **Deployed (FE-10, November 2026):** WAVE flagged the Home hero's long
   alternative text; it was shortened from 105 to 75 characters, and a later WAVE
   scan reported no alert. The same audit added the skip link and the polite live
   region for streamed answers
   ([AUDIT.md](../AUDIT.md#approved-changes-and-tradeoffs)).
2. **Redesign, local, not deployed:** a Lighthouse mobile audit flagged an LCP
   image loaded at low priority, forced reflows and long main-thread tasks. Three
   changes followed: the hero image is requested with `fetchPriority="high"`; the
   scroll reveal takes its starting position from the IntersectionObserver instead
   of measuring layout on mount; and the hero shader resizes only from its
   ResizeObserver instead of reading the canvas size every frame. They were
   manually checked on desktop and a phone, and `reveal.test.tsx` guards the second
   one. The performance target is still not met.
3. **Redesign, not deployed:** the product-page contrast failure below was fixed by
   rebuilding that panel.

### Accessibility ⚠️ WCAG 2.1 AA conformance is not claimed

- **Production, 2026-12-10** (axe-core, WCAG 2.0/2.1 A and AA rules; 10 routes at
  375 and 1440 px): 16 of 20 scans had 0 violations. The other 4 were one serious
  `color-contrast` violation (4.46:1 against 4.5:1) on `/products/mrw-01` and
  `/products/fab-02` at both widths. Every page had one `h1`, no skipped heading
  levels, a `lang` attribute, a `main` landmark and no horizontal overflow.
  [Evidence](evidence/2026-12-10/production-axe-keyboard-advisor.json).
- **Redesign, 2026-12-10:** 0 axe violations across **64 scans** (16 routes × 320,
  375, 768 and 1440 px). This sweep **predates** the header and Advisor fixes
  (2026-12-12/13) and the performance changes (2026-12-15), and its raw output is
  not in this repository. Manual keyboard-focus checks passed.
- **Open issue, production and redesign — Label in Name (WCAG 2.5.3):** product
  card links use `aria-label="View {name} details"`
  ([`product-card.tsx`](../app/components/product-card.tsx)), which replaces the
  card's visible text. Lighthouse flags it; axe's default rules do not test it.
  Proposed fix: make the product name the link text.
- **Earlier evidence:** WAVE 0 errors on production Home, Lace and Advisor
  (2026-11-05); keyboard journey on production Home (skip link and 3 px focus
  outlines, 2026-12-10); Windows Narrator check of streaming announcements against a
  local fixture ([AUDIT.md](../AUDIT.md)).

## 8. Deployment and operations

| Item | Status |
|---|---|
| Deployment checklist | ❌ **Not completed.** [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) defines 33 checks; none is ticked for any release, and the redesign has not been through it. For the current production deployment, the recorded checks are the passing CI "Tests" run on `e980478` and the smoke tests in section 2. |
| Rollback plan | ✅ Documented, **not exercised**: Vercel Instant Rollback to the previous good production deployment (`e980478`; before it, `48517b9`), smoke-test, then a `git revert -m 1` pull request. No force-pushes. |
| Monitoring | ⚠️ Manual only: Vercel runtime logs for `/api/chat` 5xx and 429 rates, Google AI Studio usage, Upstash console. No automated alerts. |
| Failure-safe states | ✅ Advisor 503/429/validation responses with safe UI messages, in-stream error messages with Retry, 45 s timeout, Advisor error page; missing images fall back to swatches; Bag Studio falls back to a static preview; the hero shader falls back to the photograph; reduced motion disables the animations. The Advisor, image, Bag Studio and reveal fallbacks are covered by component and server tests; the hero shader's fallback is not covered by automated tests. |

## 9. Known limitations

- **The redesign is not deployed** and is uncommitted; production shows the
  earlier design.
- **Lighthouse performance is below 85** in production and in the local redesign.
- **58 of 60 catalogue image paths have no file**, so swatches are shown and the
  requests return 404s (which also lowers Best Practices). The mrw-01 photographs
  (wine) contradict its data (Navy/Olive), pending the owner's confirmation.
- **Accessibility:** Label in Name is open; the production contrast failure remains
  until the redesign is deployed; the redesign's sweep predates its latest changes.
- **No E2E run on the redesign.**
- **Catalogue search recall (defect, not fixed):** `searchCatalogue` requires every
  query word to match exactly. "agbada wedding" and "lace gown wedding" find
  nothing; "agbada" finds all 10 men's pieces
  ([probe](evidence/2026-12-10/search-probe.cjs)). The fix changes AI grounding
  logic and needs approval.
- Physical-device testing is limited to one desktop and one phone; screen-reader
  testing used a local fixture only.
- No checkout, payment, stock, authentication or admin, by design.

## 10. Reflection

**Hardest part: keeping the AI honest about a catalogue it doesn't own.** A good
prompt wasn't enough. The model can only ask the catalogue through a bounded tool;
product cards come from canonical data, not model text; chat history from the
browser is re-validated so a forged tool result can't add a fake product; and
anything else is labelled "general inspiration". The live check then showed the
weak point was not the model but my search: "Do you have a men's agbada for a
wedding?" found nothing because every word had to match exactly. The safeguards
worked — nothing was invented — but recall was poor, and no fixture test would
have caught it.

**What I would do differently.**

- Get real product photography in week one. With 58 of 60 images missing, the
  redesign was built around colour swatches, which made the visual work hard to
  judge.
- Save raw evidence for every measurement. My first Lighthouse comparisons were
  inconsistent; alternating old and new builds gave a clearer picture, but because
  those reports weren't saved, I can't submit them.
- Set up a preview deployment for the redesign from the start, so it could go
  through the deployment checklist instead of staying local.

**Most surprising lesson: a performance fix broke a quality gate.** Removing
forced layouts from the scroll reveal and the hero shader made the page do less
work, but the new code ran only in real browsers, so line coverage dropped from
50.52% to 49.88%. Lowering the threshold would have hidden that. Instead, test
doubles for IntersectionObserver, device hints and WebGL let me test the real
behaviour, including a check that the reveal never measures layout on mount. That
raised coverage to 52.99%. Infrastructure taught the same lesson earlier: the
`/api/chat` rate limiter runs before the development fixture, so even the "no API
key" E2E suite needed real Upstash credentials in CI.

## 11. Rubric summary

| Requirement | Status | Evidence or remaining action |
|---|---|---|
| Project brief (one paragraph) | ✅ | Section 1 |
| Working live URL | ⚠️ | Works, but serves the earlier design; the redesign is not deployed |
| WCAG 2.1 AA | ⚠️ | Not claimed: Label in Name open; production contrast failure; redesign sweep predates its latest changes |
| Repository and complete README | ⚠️ | README updated; redesign, tests and docs must be committed and pushed |
| AI integration and prompt | ✅ | Section 4; search-recall defect disclosed |
| Tests with coverage | ✅ | 103/103; lines 52.99%, statements 52.16% (local, 2026-12-15) |
| E2E for a critical flow | ⚠️ | Production code only (CI); not run on the redesign. The rubric accepts unit tests with coverage instead. |
| Lighthouse ≥ 85 | ❌ | Not met in production or the local redesign |
| Accessibility audit evidence | ⚠️ | Production evidence attached; the redesign sweep's raw output isn't in the repository |
| One concrete improvement from an audit | ✅ | Deployed FE-10 alt-text fix; local redesign performance changes |
| Completed deployment checklist | ❌ | 0 of 33 checks ticked |
| Failure-safe and error states | ✅ | Section 8 |
| Rollback plan or monitoring | ✅ | Rollback documented (not exercised); monitoring manual |
| Reflection (one page) | ✅ | Section 10 |
