# Deployment checklist and rollback plan

Applies to the Vercel project serving
<https://ecommerce-store-gamma-sable.vercel.app>, deployed from `main` of
<https://github.com/sirpels/ECOMMERCE-STORE>.

**Current production (as of 2026-12-10):** `main` at merge commit `e980478`
(PR #6). Vercel Production deployment created on 2026-12-06 at 21:06 UTC.
**Previous production deployment:** commit `48517b9`, created on 2026-11-15.
Both come from the public GitHub Deployments API.

The `feat/hcfd-redesign` branch has **not** been through this checklist and is
not deployed.

## 1. Before merging to `main`

- [ ] Work is on a feature branch and opened as a pull request. Nothing is pushed
      directly to `main`.
- [ ] `npm ci` installs cleanly. `package.json` and the lockfile only change
      intentionally.
- [ ] `npm test` passes (Vitest component and unit tests).
- [ ] `npm run test:existing` passes (server, tool and history safeguards).
- [ ] `npm run test:e2e` passes (Playwright, fixture Advisor, no Gemini key).
- [ ] `npm run lint` and `npx tsc --noEmit` pass.
- [ ] `npm run build` passes locally.
- [ ] `git diff --check` is clean. No `.env*` file with values, and no generated
      reports, are staged.
- [ ] GitHub Actions "Tests" is green on the pull request.
- [ ] The Vercel **Preview** deployment for the pull request builds successfully.

## 2. Environment configuration (without reading secret values)

Check **names and scopes only** in Vercel → Project → Settings → Environment
Variables. Never copy, print or paste the values.

- [ ] `GOOGLE_GENERATIVE_AI_API_KEY` exists for Production (and Preview if the
      Advisor is tested there).
- [ ] `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` exist for the same
      environments.
- [ ] No secret uses a `NEXT_PUBLIC_` prefix.
- [ ] `ADVISOR_DEV_SCENARIO`, `ADVISOR_DEV_ROUTE_ERROR` and
      `FABRIC_GUIDANCE_TEST_FAILURE` are **not** set on Vercel. The code ignores
      them there anyway.
- [ ] GitHub Actions secrets for the CI Upstash probe are present. Check by name
      under Settings → Secrets.

## 3. AI provider availability

- [ ] The Google AI Studio project behind the key is active, and its rate limit
      page shows quota for `gemini-3.5-flash-lite`.
- [ ] Model ID in `lib/ai/config.ts` is not on Google's deprecation list.
- [ ] On the Preview URL, ask one benign question (for example, "Do you have a
      men's agbada?"). Expect a streamed answer plus a trusted catalogue card
      linking to `/products/mrw-02`.

## 4. Rate limiting and failure behaviour

- [ ] `/api/chat` returns **429** with a friendly UI message after 10 requests in
      a minute from one IP. Only test this on Preview, never with a load tool.
- [ ] With the provider unavailable, the UI shows a safe "unavailable" message
      and Retry, not a stack trace. Covered by fixtures `http503`, `quota` and
      `timeout` in development and by `npm run test:existing`.
- [ ] Stop during streaming keeps the partial answer, and the composer becomes
      usable again (Playwright).
- [ ] Malformed or forged history is rejected (`npm run test:existing`).

## 5. Accessibility and responsive checks

- [ ] axe or WAVE: 0 violations on Home, Shop, a product page, Advisor and Lace.
- [ ] Keyboard: the skip link appears on Tab, Enter moves focus to `main`, the
      Lace dialog closes on Escape and returns focus, and Advisor Send and Stop
      are reachable.
- [ ] No horizontal overflow at 320, 375, 768 and 1440 px.
- [ ] Lighthouse mobile on the Preview URL: accessibility 100, performance ≥ 85.
      Use the hosted workflow `.github/workflows/fe10-audit.yml` for comparable
      numbers. Laptop runs show a slow-CPU warning.

## 6. Promote and smoke-test production

After merging, Vercel deploys `main` automatically. Then check:

- [ ] The Vercel deployment shows **Ready** for the merge commit.
- [ ] HTTP 200 for `/`, `/shop`, `/fabrics`, `/products/mrw-01`, `/advisor`,
      `/lace`, `/bag-studio` and `/health`.
- [ ] `/api/health` returns `{"status":"ok",...}`.
- [ ] An unknown route returns 404.
- [ ] One Advisor question streams an answer (one request only).
- [ ] A WhatsApp link on a product page points to `wa.me/<number>?text=...`.
      Inspect it; do not send.
- [ ] No console errors on Home and Advisor.

## 7. Rollback procedure

Use this when production is broken: 5xx errors, a blank page, or the Advisor
failing for everyone.

1. **Instant rollback (preferred, about 1 minute):** Vercel dashboard → Project →
   Deployments → find the last known good **Production** deployment (currently
   commit `e980478`; before that, `48517b9`) → **⋯ → Instant Rollback** (or
   **Promote to Production**). CLI equivalent: `vercel rollback <deployment-url>`.
   No rebuild is needed, and environment variables are unchanged.
2. **Verify:** repeat the smoke tests in section 6.
3. **Fix forward in Git:** open a pull request that reverts the bad merge with
   `git revert -m 1 <merge-sha>`. Never rewrite `main` history or force-push. Once
   it is merged, Vercel redeploys `main`, and the instant rollback is superseded.
4. **If the problem is the AI provider, not the code:** the Advisor already
   degrades to a safe "unavailable" message. Check quota and billing in Google AI
   Studio and the Upstash status. Rolling back the code will not fix an
   exhausted quota.
5. Record what happened, the time and the deployment IDs in the pull request or
   an issue.

## 8. Monitoring after release

- Vercel → Deployments → Runtime Logs: watch `/api/chat` for 5xx and 429 rates in
  the first hour.
- Google AI Studio usage page: request volume and errors.
- Upstash console: rate-limit key activity.
