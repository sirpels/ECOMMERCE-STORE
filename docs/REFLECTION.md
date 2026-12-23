# Reflection — HCFD AI-enhanced storefront (Week 8)

**What was hardest, and why.** Keeping the AI honest about a catalogue it doesn't
own. A fashion Advisor that cheerfully invents a "royal blue lace gown, ₦45,000,
in stock" would be worse than no Advisor. A good prompt wasn't enough. The fix
was structural:

- the model can only *ask* the catalogue through a bounded tool;
- product cards are rendered from canonical data, not from model text;
- chat history coming back from the browser is re-validated, so a forged tool
  result can't smuggle in a fake product;
- the UI labels anything else as "general inspiration".

The second hardest thing was evidence. The same production homepage scored 99 in
GitHub-hosted Lighthouse (2026-11-05) and 47–69 on my laptop (2026-12-10). The
redesign scores 89–93 in the CI build, but the CI runner has no GPU, so its
homepage shows the static hero instead of the animation. I had to learn to report
every number *with its environment* — laptop, CI build, Preview or production —
instead of picking the nicest one.

**What I would do differently.**

- Get real product photography in week one. 58 of 60 catalogue images are still
  missing, and the redesign is built around colour-swatch fallbacks.
- Set up Preview deployments and coverage tooling at the start.
- Run every test command before each commit. One of my
  commits broke CI because I added an import alias that the Node-based UI test
  loader can't resolve, and I hadn't run `npm run test:existing`.
- Write a small "golden set" of Advisor questions earlier. The live check on
  2026-12-10 showed that "Do you have a men's agbada for a wedding?" returned
  *no catalogue match*, even though a Premium Agbada Set exists, because the
  search requires every query word to match exactly. The safeguards worked —
  nothing was invented — but recall was poor, and no fixture test would have
  caught it.

**One surprising lesson.** Infrastructure can affect test results. The
`/api/chat` rate limiter runs before the development fixture, so the "no API key"
Playwright suite still needed real Upstash credentials in CI. A security control
placed correctly for production made the test environment depend on an external
service.

**Trade-offs I made.**

- **Honesty over features:** no checkout, illustrative prices, fabric prices only
  via WhatsApp, and colour swatches instead of stock photos, so every photograph
  shown is the real product.
- **Not promoted to production yet:** the redesign is verified on a Preview, but
  PR #7 stays a draft until the remaining checklist items are done. Production
  stays on the last verified build, with a documented (but untested) rollback.

**What I learned about shipping an AI-enhanced frontend.** The model call is
the smallest part. Most of the work and bugs sit around it: request
limits, validating history and tool output, streaming states, live-region
announcements, and failure messages that don't leak internals. Treating the
model as an untrusted collaborator, with the UI owning the facts, is what makes
the AI feature shippable.
