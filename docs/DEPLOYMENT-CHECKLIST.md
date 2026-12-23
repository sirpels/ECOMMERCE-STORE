# Deployment checklist and rollback plan

Applies to the Vercel project serving
<https://ecommerce-store-gamma-sable.vercel.app>, deployed from `main` of
<https://github.com/sirpels/ECOMMERCE-STORE>.

**Current production (as of 2026-12-23):** `main` at merge commit `e980478`
(PR #6), the earlier design. Vercel Production deployment `8332634946`, created
on 2026-12-06 at 21:06 UTC. **Previous production deployment:** commit `48517b9`,
created on 2026-11-15. Both come from the public GitHub Deployments API.

**Release candidate:** `feat/hcfd-redesign` at
`db263c12373964f6eb3683af533fe965bcde8eed`
([PR #7](https://github.com/sirpels/ECOMMERCE-STORE/pull/7), open draft). It is
deployed to a Vercel Preview
(<https://ecommerce-store-9s01kgy2o-sirpelz-s-projects.vercel.app>, deployment
`8788296716`, environment "Preview") and **has not been merged or deployed to
production**. `db263c1` changes only product-card link naming and its tests
since `e9aacb4`; some checks below were performed on the `e9aacb4` Preview
(<https://ecommerce-store-lrrqg8r7h-sirpelz-s-projects.vercel.app>, deployment
`8650905607`) and are labelled as such.

**Progress for this release: 18 of 33 checks ticked (2026-12-23).** Each ticked
item names its evidence. Unticked items are outstanding and explained under
[Outstanding items](#outstanding-items-for-this-release).

## 1. Before merging to `main`

- [x] Work is on a feature branch and opened as a pull request. Nothing is pushed
      directly to `main`. *(`feat/hcfd-redesign`, PR #7.)*
- [x] `npm ci` installs cleanly. `package.json` and the lockfile only change
      intentionally. *(`npm ci` succeeded in CI. The branch's `package.json`
      changes against `main` are the `test:coverage` script and
      `@vitest/coverage-v8`.)*
- [x] `npm test` passes (Vitest component and unit tests). *(CI on `db263c1`;
      locally 211/211.)*
- [x] `npm run test:existing` passes (server, tool and history safeguards).
      *(CI on `db263c1`; locally 36/36 and 11/11.)*
- [x] `npm run test:e2e` passes (Playwright, fixture Advisor, no Gemini key).
      *(CI on `db263c1`.)*
- [x] `npm run lint` and `npx tsc --noEmit` pass. *(CI on `db263c1` and locally.)*
- [x] `npm run build` passes locally. *(Locally, same application code as
      `db263c1`, and in CI.)*
- [x] `git diff --check` is clean. No `.env*` file with values, and no generated
      reports, are staged. *(Checked before each of the final commits.)*
- [x] GitHub Actions "Tests" is green on the pull request.
      *([Run 51312300869](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312300869);
      push run [51312293591](https://github.com/sirpels/ECOMMERCE-STORE/actions/runs/51312293591);
      both on `db263c1`, every step succeeded.)*
- [x] The Vercel **Preview** deployment for the pull request builds successfully.
      *(Deployment `8788296716` for `db263c1`, environment "Preview", status
      success; reachable without signing in.)*

## 2. Environment configuration (without reading secret values)

Check **names and scopes only** in Vercel → Project → Settings → Environment
Variables. Never copy, print or paste the values.

- [x] `GOOGLE_GENERATIVE_AI_API_KEY` exists for Production (and Preview if the
      Advisor is tested there). *(Preview: proven by a live Gemini answer.
      Production: confirmed by the project owner in Vercel; not independently
      inspected.)*
- [x] `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` exist for the same
      environments. *(Same evidence as above: working on Preview,
      owner-confirmed for Production.)*
- [ ] No secret uses a `NEXT_PUBLIC_` prefix. *(The code reads no
      `NEXT_PUBLIC_` secret; the Vercel variable list itself was not inspected.)*
- [ ] `ADVISOR_DEV_SCENARIO`, `ADVISOR_DEV_ROUTE_ERROR` and
      `FABRIC_GUIDANCE_TEST_FAILURE` are **not** set on Vercel. The code ignores
      them there anyway. *(No fixture label appeared on the Preview, but the
      variable list was not inspected.)*
- [x] GitHub Actions secrets for the CI Upstash probe are present. Check by name
      under Settings → Secrets. *(The "Probe Upstash REST connectivity" step
      succeeded on `db263c1`.)*

## 3. AI provider availability

- [ ] The Google AI Studio project behind the key is active, and its rate limit
      page shows quota for `gemini-3.5-flash-lite`. *(A live answer succeeded on
      the Preview, but the quota page was not checked.)*
- [ ] Model ID in `lib/ai/config.ts` is not on Google's deprecation list.
- [x] On the Preview URL, ask one benign question (for example, "Do you have a
      men's agbada?"). Expect a streamed answer plus a trusted catalogue card
      linking to `/products/mrw-02`. *(2026-12-18, `e9aacb4` Preview: HTTP 200
      event stream with cards for mrw-01, mrw-02 and mrw-03; all three links
      return 200. Not repeated on `db263c1`, which does not change the Advisor.)*

## 4. Rate limiting and failure behaviour

- [ ] `/api/chat` returns **429** with a friendly UI message after 10 requests in
      a minute from one IP. Only test this on Preview, never with a load tool.
      *(The 429 UI message was checked with a simulated response on the
      `e9aacb4` Preview; the real limit was not triggered.)*
- [x] With the provider unavailable, the UI shows a safe "unavailable" message
      and Retry, not a stack trace. Covered by fixtures `http503`, `quota` and
      `timeout` in development and by `npm run test:existing`. *(Also checked on
      the `e9aacb4` Preview with a simulated 500 whose body contained a fake key
      and stack trace; neither appeared.)*
- [ ] Stop during streaming keeps the partial answer, and the composer becomes
      usable again (Playwright). *(Covered by Vitest component tests; the
      Playwright spec checks that Stop appears but does not press it.)*
- [x] Malformed or forged history is rejected (`npm run test:existing`). *(CI on
      `db263c1`.)*

## 5. Accessibility and responsive checks

- [x] axe or WAVE: 0 violations on Home, Shop, a product page, Advisor and Lace.
      *(axe-core default rules, WCAG 2.0/2.1 A and AA tags, at 375 and 1440 px.
      `db263c1` Preview: Home, Shop, Men, Women, Bags, Fabrics, Lace and a
      product page. Advisor with results showing: `e9aacb4` Preview. axe's
      experimental Label in Name rule is not part of this check and still flags
      product-card, collection and Studio Tote links; see the submission,
      section 7.)*
- [x] Keyboard: the skip link appears on Tab, Enter moves focus to `main`, the
      Lace dialog closes on Escape and returns focus, and Advisor Send and Stop
      are reachable. *(Playwright E2E for the skip link and Lace dialog; Vitest
      component tests for keyboard Send and Stop.)*
- [ ] No horizontal overflow at 320, 375, 768 and 1440 px. *(0 overflow at 375
      and 1440 px on the `db263c1` Preview (8 routes) and the `e9aacb4` Preview
      (including the Advisor); 320 and 768 px were not re-checked.)*
- [ ] Lighthouse mobile on the Preview URL: accessibility 100, performance ≥ 85.
      Use the hosted workflow `.github/workflows/fe10-audit.yml` for comparable
      numbers. Laptop runs show a slow-CPU warning. *(The FE-10 workflow on
      `e9aacb4` audited the CI candidate build, not the Preview URL: performance
      89–93, accessibility 100 on five routes. Its deployed-URL step was skipped.
      The FE-10 run on `db263c1` also succeeded with that step skipped; its
      scores have not been inspected.)*

## 6. Promote and smoke-test production

After merging, Vercel deploys `main` automatically. None of these can be done
until PR #7 is approved and merged.

- [ ] The Vercel deployment shows **Ready** for the merge commit.
- [ ] HTTP 200 for `/`, `/shop`, `/fabrics`, `/products/mrw-01`, `/advisor`,
      `/lace`, `/bag-studio` and `/health`.
- [ ] `/api/health` returns `{"status":"ok",...}`.
- [ ] An unknown route returns 404.
- [ ] One Advisor question streams an answer (one request only).
- [ ] A WhatsApp link on a product page points to `wa.me/<number>?text=...`.
      Inspect it; do not send.
- [ ] No console errors on Home and Advisor.

## Outstanding items for this release

| Item | Why it is open | What closes it |
|---|---|---|
| Production promotion and smoke tests (section 6, 7 checks) | PR #7 is an unmerged draft | Approve and merge PR #7, then run section 6 against the production URL |
| `NEXT_PUBLIC_` and development variables on Vercel (2 checks) | The Vercel variable list was not inspected | The project owner checks variable **names** in Vercel settings |
| Google AI Studio quota and model deprecation (2 checks) | Not checked in the provider console | Check the quota page and Google's deprecation list |
| Live 429 test (1 check) | Only a simulated 429 was checked | Send 11 requests in a minute to the Preview, by hand |
| Stop in Playwright (1 check) | E2E does not press Stop | Add a Playwright step, or accept the component-test coverage |
| 320 and 768 px overflow (1 check) | Only 375 and 1440 px were checked on the Previews | Re-run the overflow check at 320 and 768 px |
| Lighthouse on a deployed URL (1 check) | The FE-10 run had no URL supplied | Run the FE-10 workflow manually with the Preview or production URL |
| Real-phone test of the mobile menu (not a numbered check) | Not yet done | Open the Preview on a phone and use the menu |

## 7. Rollback procedure

Use this when production is broken: 5xx errors, a blank page, or the Advisor
failing for everyone. **This procedure has not been exercised.**

1. **Instant rollback (preferred, about 1 minute):** Vercel dashboard → Project →
   Deployments → find the last known good **Production** deployment (currently
   commit `e980478`, the earlier design; before that, `48517b9`) → **⋯ → Instant
   Rollback** (or **Promote to Production**). CLI equivalent:
   `vercel rollback <deployment-url>`. No rebuild is needed, and environment
   variables are unchanged.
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

Manual only; there are no automated alerts.

- Vercel → Deployments → Runtime Logs: watch `/api/chat` for 5xx and 429 rates in
  the first hour.
- Google AI Studio usage page: request volume and errors.
- Upstash console: rate-limit key activity.
