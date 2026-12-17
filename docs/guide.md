# Portfolio setup and administration

## Run on Windows

Use a current Node.js version compatible with Next 16. This build was checked with Node 26.13 and npm 11.20. In PowerShell, run the following commands in the project root.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Copy the example only on first setup. Open http://localhost:3000. In development, messages and edits go to the ignored .data directory when MongoDB is unset. Avoid using real contact details in development. To preview production locally, run npm.cmd run build and npm.cmd run start. LOCAL_STORE=1 explicitly enables the file store in a local production preview. Leave it off on servers.

## Content and navigation

- lib/content.ts supplies public seed entries, shared résumé sections and project evidence. lib/info.ts holds social destinations. app/[...path]/page.tsx handles public pages, case studies, article detail and invalid paths.
- Ctrl or Cmd + K searches published content. The menu opens the terminal, assistant, secondary-page theme and motion controls. Try help or orbit. Sound starts off. The homepage keeps a fixed cream and brown palette. Secondary pages default to the same palette, with an optional warm dark mode. Clear site storage to restore automatic preferences.
- /resume.pdf builds a selectable PDF on request. The sample in docs is a snapshot. Check pagination and glyphs after editing. The PDF uses Helvetica with a limited Latin character set.
- /admin uses a single operator secret, a signed one-hour HTTP-only cookie and server-side origin checks. Use a password manager to generate a long random ADMIN_SECRET of at least 32 characters. Never put it in browser code or commit it. Rotate it to invalidate all sessions. There is no registration endpoint.
- Select an existing entry or create a unique lowercase slug. An existing slug updates that record. Changing a slug creates another record. Preview checks text and the image. Saving with Published unchecked hides the entry. Deleting a seeded entry returns it to an unpublished seed draft. Static public seed content reappears during a database outage. Keep confidential data out of the seed.
- Project tags use comma plus space separators. Repo takes only the repository name under alfacodermbp. Use blank lines between the problem, decisions and limitations. Gallery and Certificate require an uploaded image. Category is the filter label. Knowledge is public searchable text. The first published Settings title controls the hero tagline. Availability appears above contact. Credentials and service settings remain environment-only.
- Inbox entries and aggregate route views are only visible after authentication. The inbox supports deletion. GridFS files that become unreferenced need manual retention management. Back up MongoDB before cleanup. The admin loads content before client-side filtering and pagination, suitable for a small personal portfolio.

## Replace images

To add the professional photo later, edit the Profile entry with slug about. Upload a JPEG, PNG or WebP below 4 MB and 24 megapixels, preview it and save as published. This replaces the illustration on About while keeping the anime hero. A Drive folder URL is not an image. Upload only approved photos and certificates. Uploaded images are re-encoded as WebP. There is no public Drive sync.

For the floating figure, replace public/adventurer.webp (686 × 1024) and public/adventurer-small.webp (402 × 600) with matching transparent front-facing illustrations. Preserve the aspect ratio and trim unnecessary margins around the body. The hero lives in components/Hero.tsx, components/Corner.tsx and app/poster.css. The About page uses the same adventurer until a photo is added.

## Integrations

See .env.example for names. Configure these as private server variables.

| Variable | Purpose |
| --- | --- |
| SITE_URL | Canonical origin, currently https://mayankbhaskar.cv without a trailing slash |
| MONGODB_URI | Database URI including database name. The account needs collection, index and GridFS access. Required for persistent production inbox, uploads, edits and analytics |
| ADMIN_SECRET | Random single-admin credential and signing secret |
| RESEND_API_KEY, RESEND_FROM | Optional notification provider and verified sender. Storage must succeed first. Notification failure leaves the message in the inbox |
| GEMINI_API_KEY, GEMINI_MODEL | Optional server-side streaming answers with public excerpts. Change the model to one enabled for your account. No key uses local search |
| GITHUB_TOKEN | Optional public-only identity for the contribution calendar. Repository counts, stars, primary languages and recent public projects use unauthenticated cached REST requests |
| LEETCODE_USERNAME, LEETCODE_ENDPOINT | Optional trusted HTTPS endpoint prefix. The server appends the encoded username and requires matching username and integer totalSolved |

The simulated terminal never invokes a shell. Contact and login limits use MongoDB TTL records when configured. Outside Vercel the rate-limit bucket is shared. Before scaling beyond a personal site, configure a trusted reverse proxy and per-client limits. Production CSP restricts scripts to self and inline Next.js bootstrap code. A nonce-based policy and stronger identity provider are follow-up hardening options.

## Verification

```powershell
npm.cmd run lint
node_modules/.bin/tsc.cmd --noEmit
npm.cmd run build
npm.cmd test
```

Playwright requires installed Chrome and a free loopback port 3014. The suite sets a fresh test secret, uses .research/test-data, disables external email and AI, and checks public GitHub output. A GitHub outage can fail the live data assertion. Run the server on port 3015 and use a second terminal for Lighthouse.

```powershell
npm.cmd run start -- -H 127.0.0.1 -p 3015
node scripts/measure.mjs
```

Optional MongoDB test on port 3016 downloads a temporary MongoDB binary and uses disposable data.

```powershell
npm.cmd install --prefix .research/mongo mongodb-memory-server-core --ignore-scripts
node scripts/verify-mongo.cjs
```

## Vercel and domain checklist

1. Review the draft biography, project descriptions, research status, blog posts and résumé. Supply approved gallery files and confirm availability. Keep .env.local, .data and .research out of deployments.
2. Import the project into Vercel using the Next.js preset. Use npm ci and npm run build. Set separate preview and production database credentials. Configure the database network access and a verified Resend sender. Keep LOCAL_STORE unset.
3. Test a preview over HTTPS. Check sign-in, publication, uploads and contact persistence. Confirm the configured AI model and that public data is the only content sent.
4. Add mayankbhaskar.cv under project domains. Apply only the DNS records shown by the hosting dashboard. Preserve mail and verification records. Set SITE_URL to the chosen canonical HTTPS origin. Configure the www redirect if desired and redeploy.
5. Confirm HTTPS, canonical URLs, sitemap.xml, robots.txt, opengraph-image and resume.pdf. Re-run Lighthouse on the deployed site and check real devices.

See [verification notes](verification.md), [motion notes](motion.md) and [evidence](evidence.md).
