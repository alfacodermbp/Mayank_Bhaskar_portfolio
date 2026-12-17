# Verification and remaining configuration

## Local production build

Next.js 16.5.2 completed the Webpack production build. ESLint and tsc --noEmit passed. All 22 checks passed in 59.8 seconds using Chrome and an isolated local server. The [timeline checks](timeline.md) include the scroll performance measurements. See [test output](tests.txt) and [build output](build.txt).

The suite covered all public routes, six projects, two articles, custom 404, browser back, project filtering, FieldProof screen selection, skill links, form validation, terminal, search, local assistant, theme, sound, motion, touch navigation, résumé download and unauthorised access. Local integration tests covered login, draft isolation, image publication, gallery preview, duplicate rejection, inbox deletion and sign-out. A separate temporary MongoDB 8.3.16 run passed authenticated create, update and delete operations, GridFS image access checks and contact persistence. No external mail was sent.

Widths tested in CSS pixels included 320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920 and 2560. Landscape checks used 844 × 390 and 667 × 375. The route suite checked overflow at 360 px. These were emulations. Physical devices, other browser engines, exhaustive keyboard and screen reader testing, live field INP and sustained frame rates remain unverified.

See the [guide performance comparison](guides/README.md) for the later animation audit and its measurement limits.

## Performance

Homepage audit before the secondary-page theme update. Local mobile Lighthouse 13.8.0 with the default mobile profile on the production homepage. The second measurement used the final contrast and responsive image changes. Scores vary with device and hosting.

| Metric | Initial | Optimised |
| --- | ---: | ---: |
| Performance | 93 | 100 |
| Accessibility | 96 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 2.8 s | 1.9 s |
| CLS | 0 | 0.007 |
| Total blocking time | 180 ms | 40 ms |
| Page weight | 422 KiB | 318 KiB |

[Initial report](lighthouse-initial.json) · [Optimised report](lighthouse.json) · [Desktop](desktop.png) · [Scroll](ribbons.png) · [Touch](mobile-touch.png) · [Light](light.png)

## Before launch

- Configure the production database and administrator secret. Without a database the production server keeps serving public seed entries and declines contact writes. The development inbox remains local.
- Configure Resend and Gemini if desired. Live email delivery and AI streaming were not tested. The assistant falls back to published content search. The public GitHub REST integration returned 24 repositories and eight stars at build time. The optional GraphQL calendar and LeetCode provider have not been tested.
- Review résumé and article drafts, project contributions, wording and research status. Add a professional photo, event media, certificate evidence, availability, and a corrected CampusPulse URL if available. Empty gallery routes use project material.
- Check the production domain and DNS before launch. The supplied .cv URL did not resolve in the initial browser check. No deployment, push or DNS action was performed.
- The original animated figure overlaps the two color fields. See motion.md for the scroll sequence and differences from the event reference.
