# FlyRank AI Commerce Experience

FlyRank AI Commerce Experience is a Next.js portfolio application for
**Home of Classic Fashion Design (HCFD)**. It combines a customer-facing
demonstration catalogue, WhatsApp enquiry journeys, and an AI-assisted Fabric &
Style Advisor.

The application is a portfolio prototype, not a live commerce system. Catalogue
records, image concepts, and prices are demonstration data unless they are
clearly labelled otherwise. The project does not process payments or orders,
verify stock or availability, or establish confirmed business prices.

## 1. Project overview

The project is built with the Next.js App Router, React, and TypeScript. Its
main product experience is:

- Browse finished fashion and fabric concepts.
- Filter and search a shared catalogue.
- Open product details from a single dynamic route.
- Continue product and tailoring enquiries through WhatsApp.
- Ask the existing Fabric & Style Advisor for fabric or fashion guidance.
- Keep catalogue recommendations separate from general AI fashion inspiration.

The current UI header and footer still use temporary **"Atelier Placeholder"**
branding. The HCFD visual identity is a planned follow-up and is not presented
as implemented in the current UI.

## 2. HCFD storefront concept and prototype status

Home of Classic Fashion Design is represented as a catalogue and enquiry-led
storefront. The customer-facing catalogue was prioritized over an owner
dashboard because the project requirements focused on product discovery,
demonstration details, WhatsApp contact, and an accessible AI Advisor.
Admin pages exist only as placeholders.

The prototype intentionally does not include:

- Checkout or payment processing
- Real order processing
- Live inventory or stock updates
- Customer authentication
- Confirmed business prices
- Verified product availability or material composition

Customers can browse catalogue concepts and create a prefilled WhatsApp enquiry,
but no payment or purchase is completed in the application.

## 3. Implemented features

### Customer catalogue

- `/shop` lists all finished fashion: men's ready-to-wear, women's
  ready-to-wear, and women's bags.
- `/fabrics` lists fabric concepts only.
- `/products/[id]` provides one dynamic detail route for both finished fashion
  and fabric products.
- Unknown product IDs return Next.js's not-found response.
- Listings support search, category filtering, useful empty states, and
  responsive card layouts.
- Product details use catalogue fields such as descriptions, colours, sizes,
  material concepts, design inspiration, and style notes.

### WhatsApp enquiries

- Finished-fashion details provide an "Enquire on WhatsApp" action.
- Fabric details provide a "Check Current Price on WhatsApp" action.
- Enquiry text identifies the selected product name and catalogue ID.
- Links open a prefilled `wa.me` message in a new tab; the application sends
  no message automatically.

### AI Advisor

- `/advisor` keeps the existing conversational Fabric & Style Advisor.
- A bounded server-side tool searches the catalogue.
- A separate bounded tool provides curated, category-level fabric guidance.
- The UI renders trusted catalogue cards for successful matches.
- General inspiration, no-match explanations, lookup errors, streaming, Stop,
  retry, and accessible announcements are handled by the existing chat UI.

### Other existing experiences

- `/lace` provides a real photographed lace preview with an accessible zoom
  lightbox.
- `/bag-studio` provides an interactive illustrated tote concept with a static,
  accessible fallback.
- `/button-lab` contains an isolated Smart Send Button demonstration.
- `/health` reports the status of the local health API.

## 4. Catalogue scope and product/pricing decisions

The catalogue is a single source of data in `lib/catalogue/data.ts`. It contains
**40 demonstration records: 10 for each of four categories**:

| Category | Catalogue IDs | Browsing experience |
|---|---|---|
| Men's ready-to-wear | `mrw-*` | Model and fabric images, sizes, colours, material concepts |
| Women's ready-to-wear | `wrw-*` | Model and fabric images, sizes, colours, material concepts |
| Women's bags | `wb-*` | Product image, colours, material concept |
| Fabrics | `fab-*` | Fabric detail image, colours, and description |

Finished fashion and fabrics share one catalogue architecture and common product
lookup/search helpers. They are separate product types because they have
different fields and actions:

- Finished fashion has illustrative prices and an enquiry action.
- Fabrics deliberately have no price field and a current-price enquiry action.

Ready-to-wear and bag prices are fixed in the demonstration catalogue with
`illustrative: true`. The UI clearly describes them as illustrative sample
prices, not confirmed business prices. Fabric prices are not displayed because
current fabric pricing is not represented by the catalogue and must be confirmed
through WhatsApp.

These rules avoid pretending that local demonstration prices or stock-like data
are real commercial information. The catalogue also clearly marks its records as
demonstration content, and the UI warns that material composition, availability,
images, and business prices are not verified.

Only two catalogue image assets are currently present:

- `mrw-01-model.webp`
- `mrw-01-fabric.webp`

Missing catalogue images use an accessible visual fallback with no broken-image
icon. The catalogue's expected image paths remain canonical data and are not
replaced with unrelated images.

## 5. WhatsApp enquiry journey

The WhatsApp implementation is deliberately simple:

1. The customer opens a finished-fashion or fabric detail page.
2. The UI builds a product-specific prefilled message.
3. `lib/whatsapp.ts` validates a shared international-digits-only business
   number and constructs the `wa.me` URL.
4. The customer chooses whether to send the message in WhatsApp.

This approach provides a realistic enquiry journey without claiming to offer
checkout, payment, or order processing. The number is not described as verified
by this repository.

## 6. AI Advisor architecture and safeguards

The existing Advisor at `/advisor` is extended rather than replaced by a second
chatbot. Reuse preserves its streaming UI, Stop and retry behaviour, accessible
announcements, scrolling, rate limiting, history validation, and error handling.

### Catalogue grounding

`lib/ai/catalogue-search.ts` uses the existing deterministic
`searchCatalogue` function. The lookup:

- Normalizes text and search tokens.
- Matches explicit category aliases such as "men", "women", "handbags", and
  "fabric".
- Uses optional category boundaries supplied in the strict tool input.
- Searches names, descriptions, aliases, related terms, category, material
  concepts, colours, sizes, and other available fields.
- Returns up to three canonical summaries in stable catalogue order.

The men/women categories are explicit rather than inferred by broad text
similarity. Tests verify that a "men" search does not return women's ready-to-wear
or bag records, and that "women" does not return men's records.

### Tool and message safeguards

The server exposes two bounded tools:

- `findCatalogueProducts` — searches canonical catalogue records.
- `findFabricGuidance` — returns curated, category-level fabric guidance.

One request-scoped execution budget is shared across both tools. A maximum of
two model steps is retained, and tools are disabled on the follow-up step. The
model may therefore explain a lookup, but it cannot perform an additional tool
execution in that turn.

The server validates incoming chat history and recomputes successful catalogue
and fabric outputs against canonical source data. Forged IDs, changed catalogue
summaries, unknown tools, unsupported parts, duplicate IDs, and malformed
historical results are rejected or replaced with a safe result/error.

### Four catalogue outcomes

The client distinguishes:

1. **Pending lookup** — shows catalogue lookup progress and suppresses
   unrestricted model text.
2. **Trusted matches** — renders canonical product cards from `getProduct()`,
   derives `/products/[id]` links from canonical IDs, and suppresses
   unrestricted product recommendations beside the cards.
3. **No match** — states that no suitable catalogue product was found and labels
   remaining fashion text as general fashion inspiration, not store inventory.
4. **Lookup error** — shows a safe catalogue error and suppresses replacement
   model recommendations. The lookup card does not provide a separate retry
   button.

The model prompt also instructs Gemini not to invent catalogue names,
descriptions, IDs, image paths, URLs, prices, stock, availability, or confirmed
material facts. This is a defence-in-depth design: the UI and server history
still validate results, and trusted cards are produced from canonical catalogue
data. It does not guarantee that every unrestricted general response is factually
perfect.

## 7. Application routes

### Implemented catalogue and storefront routes

| Route | Status |
|---|---|
| `/` | Implemented editorial homepage |
| `/shop` | Implemented finished-fashion catalogue |
| `/fabrics` | Implemented fabric-only catalogue |
| `/products/[id]` | Implemented dynamic detail route for all catalogue product types |
| `/advisor` | Implemented AI Advisor |
| `/lace` | Implemented lace photograph and zoom experience |
| `/bag-studio` | Implemented illustrative 3D tote concept |
| `/bags` | Implemented link/concept page for the tote concept |
| `/button-lab` | Implemented isolated UI component demonstration |
| `/health` | Implemented live health endpoint page |

### Placeholder routes

The following routes remain explicitly labeled placeholders:

| Route | Current status |
|---|---|
| `/men` | Men's collection placeholder |
| `/women` | Women's collection placeholder |
| `/shoes` | Shoes placeholder |
| `/cart` | Shopping cart placeholder |
| `/order`, `/orders` | Order placeholder pages |
| `/login`, `/account` | Authentication/account placeholders |
| `/admin`, `/admin/products`, `/admin/products/new` | Product management placeholders |
| `/admin/products/[id]/edit` | Edit-product placeholder |
| `/admin/inventory` | Inventory placeholder |
| `/admin/orders` | Order management placeholder |

The implemented catalogue browsing is available through `/shop`, `/fabrics`,
and `/products/[id]`, rather than through these placeholders.

## 8. Technology stack

- Next.js 16.4.6 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Google Gemini provider through the AI SDK
- Zod for runtime contracts
- Upstash Redis and Ratelimit for `/api/chat`
- Vitest and React Testing Library
- Playwright
- ESLint

Pages and shared layout components are server components by default. Catalogue
filtering, image fallback, and the Advisor conversation are client components
where browser interaction is required.

## 9. Environment variables and local setup

No environment secret is needed for catalogue browsing or the static/local
storefront pages. The AI Advisor requires all three server-only variables:

| Variable | Purpose | Required |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google Gemini provider authentication | Yes for live Gemini |
| `UPSTASH_REDIS_REST_URL` | HTTPS Redis REST endpoint for chat rate limiting | Yes for `/api/chat` |
| `UPSTASH_REDIS_REST_TOKEN` | Redis REST authentication token | Yes for `/api/chat` |

Create `.env.local` locally and add the following server-only variables
yourself for a live Advisor:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Do not prefix these variables with `NEXT_PUBLIC_`. `.env.example` does not
currently contain these three required entries, so it does not provide a complete
local environment template.

Optional development-only fixture variables confirmed by the source:

| Variable | Purpose |
|---|---|
| `ADVISOR_DEV_SCENARIO` | Select a deterministic local Advisor scenario |
| `ADVISOR_DEV_ROUTE_ERROR` | Force a local route-rendering recovery scenario |
| `FABRIC_GUIDANCE_TEST_FAILURE` | Exercise the existing development fabric-tool failure path |

Development fixtures are ignored in production and must not be used as evidence
of live Gemini availability.

Local setup:

```powershell
npm ci
npm run dev
```

Open `http://localhost:3000`.

## 10. Available npm scripts

```text
npm run dev             Start the Next.js development server
npm run build           Create a production build
npm start               Start a built application
npm run lint            Run ESLint
npm test                Run Vitest once
npm run test:e2e        Run the Playwright suite
npm run test:existing   Run existing server/UI Node tests
npm run test:fabric-guidance  Run focused fabric-guidance Node tests
npx tsc --noEmit        Run a standalone TypeScript check
```

The scripts and commands above are defined in or compatible with `package.json`;
`npm start` requires a previously created production build.

## 11. Testing and verification

The local verification in the current integration work passed:

- `npm test`: 5 test files, 66 tests passed
- `npx tsc --noEmit`: passed
- `npm run lint`: passed
- `npm run build`: passed
- `npm run test:e2e`: 3 Playwright tests passed
- `git diff --check`: passed

These are distinct from the older historical milestone counts retained in this
repository.

Tests cover catalogue records, search/category distinction, WhatsApp URLs,
storefront listings and details, missing-image fallback, Advisor rendering,
history validation, tool safeguards, and fixture streaming.

The GitHub Actions workflow runs component tests, existing server/UI tests,
Playwright, lint, build, and TypeScript on pushes and pull requests. The
Playwright configuration starts an Advisor fixture server on port 3101 without
a Gemini key.

There is an outstanding source-level CI fixture/rate-limit concern: the `/api/chat`
route currently evaluates the Upstash rate limiter before its development fixture
branch. This README does not claim that CI E2E behavior is independently
verified beyond the Playwright setup. This limitation requires further
verification and has not been corrected or approved for implementation.

## 12. Architecture map

| Area | Important files |
|---|---|
| Shared layout and navigation | `app/layout.tsx`, `app/components/site-header.tsx`, `app/components/site-footer.tsx` |
| Catalogue listings | `app/shop/page.tsx`, `app/fabrics/page.tsx`, `app/components/catalogue-listing.tsx` |
| Product cards and details | `app/components/product-card.tsx`, `app/components/product-detail.tsx` |
| Dynamic product route | `app/products/[id]/page.tsx` |
| Catalogue data and types | `lib/catalogue/data.ts`, `lib/catalogue/types.ts`, `lib/catalogue/search.ts` |
| Image fallback | `app/components/catalogue-image.tsx` |
| WhatsApp URLs | `lib/whatsapp.ts` |
| Advisor UI | `app/advisor/page.tsx`, `app/advisor/advisor-chat.tsx` |
| Trusted Advisor cards | `app/advisor/catalogue-match-result.tsx`, `app/advisor/fabric-guidance-result.tsx` |
| Advisor API | `app/api/chat/route.ts` |
| Model and system prompt | `lib/ai/config.ts` |
| Tool execution and step budget | `lib/ai/tools.ts` |
| Catalogue lookup tool | `lib/ai/catalogue-search.ts`, `lib/ai/catalogue-recommendations.ts` |
| Fabric guidance reference | `lib/ai/fabric-guidance.ts`, `lib/ai/fabric-reference.ts` |
| Chat history validation | `lib/ai/chat-history.ts`, `lib/ai/client-history.ts` |
| Rate limiting | `lib/rate-limit.ts` |
| Component and fixture tests | `tests/component/`, `scripts/`, `tests/e2e/` |

## 13. Known limitations and future work

- The temporary "Atelier Placeholder" identity still appears in the UI; HCFD
  branding and associated metadata need a later implementation pass.
- The catalogue is demonstration data rather than verified inventory.
- Only `mrw-01` has two real catalogue image assets. Other image paths currently
  need the accessible missing-image fallback.
- `/shop` and `/fabrics` provide no checkout or payment journey.
- Placeholder account, cart, order, and admin routes are not functional features.
- `/men`, `/women`, `/lace`, `/bags`, `/shoes`, and `/bag-studio` may contain
  concept or showcase experiences distinct from the canonical catalogue.
- Live Gemini quality, rate limits, real WhatsApp number behaviour, and physical
  mobile/browser behaviour require deployment and manual verification.
- The CI fixture/rate-limit ordering concern described above should be resolved
  before relying on the workflow for reproducible E2E coverage.
- Historical Safari, Narrator, physical-device, and provider-quota checks should
  not be inferred from automated deterministic tests.

## 14. Historical evidence

The repository contains dated FE-10 accessibility and performance evidence. These
folders should be read as historical artifacts, not as current implementation
claims:

- [FE-10 production evidence](./FE10-Evidence-Production-20261105/README.md)
- [FE-10 local production-build profile](./FE10-Local-Profile-20261102/README.md)
- [FE-10 hosted matched Lighthouse evidence](./FE10-Evidence-After-20261103/hosted-41663732214/README.md)

Earlier FE-06 through FE-AA2 sections tracked individual implementation phases.
Useful historical decisions include the accessibility and streaming work for the
Advisor, the isolated Smart Send Button, and the fashion/lace/Bag Studio
experiences. Live-provider, production, physical-device, and real WhatsApp
findings remain subject to the limitations noted in those evidence files.

## 15. AI-assisted development workflow

The implementation used AI tools as a development assistant, not as an automatic
source of approval or truth. Changes were directed and reviewed against the
repository, source files, tests, and explicit Phase requirements.

The project distinguishes:

- Deterministic catalogue and tool results
- UI-visible, canonical catalogue cards
- General model-generated fashion inspiration
- Local development fixtures
- Live Gemini responses

Tests and source validation are used to verify code behavior; they do not replace
live provider, deployment, business-number, stock, or physical-device checks.
