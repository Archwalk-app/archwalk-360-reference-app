# SEO Growth — Phase 1 review

Date: 2026-11-29. Local implementation only; no deployment, merge, push, production configuration, GA Admin changes or migrations. Billing, backend APIs, schemas and panorama rendering are unchanged.

## Metadata before and after

| Surface | Before | After |
| --- | --- | --- |
| Demo metadata base | `https://archwalk-360-reference-app.vercel.app` | `https://demo.archwalk.app` |
| Demo `/viewer` canonical | Absent | `https://demo.archwalk.app/viewer` |
| Demo Open Graph URL | Absent | `https://demo.archwalk.app/viewer` |
| Demo OG / Twitter image origin | Resolved against Vercel metadata base | `https://demo.archwalk.app/museum/great-drawing-room.webp` |
| Demo `/` | Temporary redirect | HTTP 308 to `/viewer` |
| Demo sitemap / robots | Absent | Sitemap lists `/viewer` and self-canonical `/viewer/credits`; robots permits public crawling and references production sitemap |
| Product title | ArchWalk 360 \| Create, Publish & Share 360 Experiences | 360 Virtual Tour Software – Create, Host & Embed \| ArchWalk |
| Product description | Create 360 experiences with panoramas and floor-plan navigation. Preview, publish and share a hosted Viewer, or embed ArchWalk in your own application. | Create interactive 360 virtual tours from your panoramas. Connect rooms, add floor-plan navigation, and publish or embed experiences on your website. |
| Guide canonical / publication | `/blog/how-to-create-a-360-virtual-tour`, 2026-10-31 | Unchanged; substantive edit dated 2026-11-29 |

Demo editor, plugin, login and API routes carry `X-Robots-Tag: noindex, nofollow`, including redirects and error responses. All non-production hostnames receive the same protection. Preview environment builds remain noindex even if accessed with a production Host. Authentication/proxy logic, iframe policies, viewer media, licensing and credits content are preserved. Credits remain accessible and independently canonical.

## Marketing and editorial work

The existing `/360` component uses virtual-tour terminology in its heading and introduction, with contextual links to the existing guide, Capture, pricing and developer documentation. Capture and the blog index link directly to the existing guide in server-rendered HTML. Existing navigation/footer links still provide a crawl path to `/blog`.

The guide retains its slug, original publication date, SEO title, canonical and four images. It now explains using existing photos, accepted JPG/PNG/WebP files, prepared spherical/equirectangular imagery, typical 2:1 aspect ratio, and the existing 2048×1024-or-higher recommendation. These claims were verified against `lib/panorama-compatibility.ts`, the Creator's capture hint and image validation. Resolution/aspect recommendations are guidance, not invented hard upload limits. Added early live-demo link, Creator upload/navigation steps, explicit reposition behavior, separate return links, draft/published snapshots, hosted sharing and embedding guidance.

Read-only live check on 2026-11-29: `https://archwalk.app/blog` returned HTTP 200, `index, follow`, canonical `https://archwalk.app/blog`, no noindex response header and crawlable guide links. Google “unknown” status therefore is not explained by an indexability block in that response. Search Console recrawl/discovery and Google's chosen canonical cannot be certified before the approved deployment and later recrawl. No Search Console writes were performed.

## Attribution

Both applications share a mirrored, closed vocabulary for source/medium/campaign and an exact allowlist of normalized external HTTPS origins. Raw referrer URLs, referrer paths, query strings, tokens, arbitrary campaign values and personal information never enter application analytics fields. Duplicate or unapproved values reject the campaign. Attribution is read once, after consent, on eligible public documents and configured with GA's `campaign_source`, `campaign_medium`, `campaign_name` fields. No new cookie/storage, linker decoration or private-route collection is added.

Existing sanitized manual page views, document-lifetime private navigation latch, shared consent, parent-domain GA cookies and demo/lead events remain intact. See `docs/ga4.md` (main) or `docs/analytics.md` (demo) for exact approved campaign values/origins and campaign-link examples. Unknown campaigns/referrals intentionally remain unattributed; historical Direct sessions cannot be corrected retroactively.

## Verification commands

Main focused suite:

```sh
pnpm exec tsx --test tests/analytics-runtime.test.ts tests/marketing-analytics.test.ts tests/blog.test.tsx tests/marketing-routing.test.tsx tests/marketing-capture.test.tsx tests/archwalk-360-embed.test.ts
```

Demo suite: `pnpm test`. Both: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`.

Use `NEXT_DIST_DIR=.next-seo-phase1` for isolated production builds. Set the same `NEXT_PUBLIC_GA_MEASUREMENT_ID` in both test builds. Main requires a valid-format test Clerk publishable key; use `NEXT_PUBLIC_API_BASE=https://api.archwalk.app` for the intercepted lead browser fixture. No production secrets are required by the tests.

Run production servers on 3030 (main) and 3031 (demo), then `node tests/seo-production.mjs` in each repository. Override local HTTP base with `SEO_TEST_URL` if needed. This checks actual response status, canonical uniqueness, JSON-LD parsing, sitemap entries, robots, private/preview noindex, crawlable contextual links and linked assets. It sends explicit Host headers without following private redirects.

`node tests/demo-analytics.browser.mjs` (main) / `node tests/analytics.browser.mjs` (demo) tests both servers with intercepted Google collection and a fixture viewer, including the real Google serializer, shared client/session IDs, approved campaigns and sanitized referral origin. The fixture simulates the required GA stream settings; it does not change live GA Admin. `pnpm exec playwright test tests/e2e/listing-media.spec.ts --project=listing-chromium` (demo) checks keyboard/gallery and desktop/mobile immersive behavior.

## Required release work and limits

Owner review must precede deployment. Production builds must use the production hostname/env and the existing same GA stream ID. Publish both reviewed branches through the existing release process. No hosting or authentication configuration change is required by this patch.

Before rollout, the GA owner must disable Enhanced Measurement automatic page/history views and other automatic collection as described in the analytics guide. `send_page_view:false` cannot disable history-generated views from stream settings. Verify an approved campaign and organic referral in Realtime/DebugView and check marketing→demo continuity. See [Google pageview documentation](https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites) and [configuration reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/config).

After deployment, inspect `/viewer` and `/blog` in Search Console and request recrawl if appropriate. Google's indexing/canonical choices and GA reporting lag remain external limitations. Do not expect instant ranking or attribution changes.

Manual testing required:

- On desktop and a physical phone, review `/360`, Capture, blog index and the guide for heading wrapping, readable contextual links and intact images.
- On the demo, switch photos/tour, move between rooms, open credits, and enter/exit fullscreen; confirm keyboard and touch controls and photo licensing remain usable.
- Confirm editor/plugin still require authentication and the public iframe viewer remains read-only.
- After approved release/GA settings, accept consent, follow a tagged marketing link into demo, verify one page view per pathname and shared session, then withdraw consent from either site.


## Final verification results

Final dependency setup: `pnpm install --frozen-lockfile` in both applications, using the already-pinned Next.js 16.4.6. No package manifest or lockfile changes. Initial stale installs emitted a security advisory; final builds on the pinned version passed. Main build used a test Clerk publishable key and public API test URL only in local process environment. Sentry reported no auth token and did not create a release.

| Check | Main | Demo |
| --- | --- | --- |
| Focused unit/component suite | 79 passed, 0 failed | Complete suite: 39 passed, 0 failed |
| Lint | 0 errors, 142 warnings in existing application files | 0 errors, 0 warnings |
| `tsc --noEmit` | Passed | Passed |
| Production build, Next.js 16.4.6 | Passed; CSS verified for 4 public routes | Passed |
| Production SEO response assertions | 158 passed; 21 sitemap pages and 23 linked pages/assets | 32 passed; 2 sitemap pages and 3 linked pages/assets |
| Gallery/keyboard/desktop/mobile immersive browser suite | — | 3 passed, 0 failed |
| Existing authentication/CSRF/logout browser suite | — | 2 passed, 0 failed |
| Cross-application production analytics browser harness | Passed: real Google campaign serialization, origin-only referral, shared client/session IDs, manual dedupe, demo bridge/lifecycle, fullscreen, remounts, withdrawal and private/preview gates; collection intercepted | Same paired run |
| Focused production analytics/lead browser harness | Passed, collection intercepted; includes failed/successful lead submissions, consent sizes/focus, private navigation, frame and preview gates | — |

Product hero screenshots were inspected at 1440px and 390px; no horizontal overflow was observed. Owner manual review remains required as listed above.

Attribution is read from the current eligible URL at consent time; it is not stored before consent. Campaigns can be lost if a visitor navigates away from a tagged URL before accepting. Unknown campaign/referral values intentionally remain unattributed. Client-side tests cannot certify actual GA dashboard ingestion or future Google indexing.


## Changed files

### ArchWalk

- `app/blog/page.tsx`
- `app/privacy/page.tsx`
- `components/marketing/archwalk-360-product-page.tsx`
- `components/marketing/capture-page.tsx`
- `content/blog/how-to-create-a-360-virtual-tour.md`
- `docs/demo-analytics-implementation.md`
- `docs/ga4.md`
- `docs/seo-growth-phase-1.md`
- `lib/analytics-attribution.ts`
- `lib/analytics-runtime.ts`
- `lib/marketing.ts`
- `lib/seo.ts`
- `tests/analytics-runtime.test.ts`
- `tests/blog.test.tsx`
- `tests/demo-analytics.browser.mjs`
- `tests/e2e/marketing-public-architecture.spec.ts`
- `tests/marketing-routing.test.tsx`
- `tests/seo-production.mjs`

### archwalk-360-reference-app

- `.gitignore`
- `docs/analytics.md`
- `docs/demo-analytics-implementation.md`
- `docs/seo-growth-phase-1.md`
- `next.config.ts`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/app/viewer/credits/page.tsx`
- `src/app/viewer/page.tsx`
- `src/lib/analytics-attribution.ts`
- `src/lib/analytics-runtime.ts`
- `src/lib/archwalk/analytics-runtime.test.ts`
- `tests/analytics.browser.mjs`
- `tests/seo-production.mjs`
