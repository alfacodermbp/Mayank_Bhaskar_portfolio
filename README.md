<div align="center">

# Mayank Bhaskar Pathak

**Tech Curious Guy** · AI & ML engineering student · Software developer · Bhilai, India

[Résumé](docs/Mayank-Bhaskar-Pathak.pdf) · [LinkedIn](https://www.linkedin.com/in/mayank-bhashkar-pathak-7280323a4/) · [GitHub](https://github.com/alfacodermbp) · [Email](mailto:mayankbhaskar020@gmail.com)

![Mayank’s portfolio with a floating anime traveler and a gold-to-crimson wordmark](docs/desktop.png)

![Next.js 16](https://img.shields.io/badge/Next.js-16-291914?style=flat-square&logo=nextdotjs) ![React 19](https://img.shields.io/badge/React-19-B10C2B?style=flat-square&logo=react&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3165F3?style=flat-square&logo=typescript&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-GridFS-291914?style=flat-square&logo=mongodb) ![GSAP](https://img.shields.io/badge/GSAP-animation-FBC233?style=flat-square&logoColor=black)

[3D flythrough](#the-project-flight) · [Projects](#selected-projects) · [Run locally](#run-locally) · [Setup guide](docs/guide.md) · [Test results](docs/verification.md)

</div>

I’m studying Computer Science and Engineering with a focus on AI and machine learning at Rungta International Skills University, class of 2029. I’m also a Google Student Ambassador (2026) and a PW Student Ambassador.

I like building software around questions I can test. Can a warehouse team finish an inspection offline? Can someone trace a spoken answer back to its evidence? This portfolio lets you explore those questions through real project screens, an interactive calculator and step-by-step walkthroughs.

## The project flight

A red and gold dragon leads the way across a lantern-lit bridge, down a glowing shaft and through a pair of sliding doors. Scroll to fly forward, stop to read a project or scroll back to retrace the route.

<table>
<tr>
<td width="77%"><img src="docs/flight/desktop-bridge.jpg" alt="FieldProof AI suspended above the lantern bridge" width="100%"></td>
<td width="23%"><img src="docs/flight/phone-shaft.jpg" alt="The dragon flying above Jan Shield AI on a phone" width="100%"></td>
</tr>
</table>

**[Watch the 15-second flight](docs/flight/timeline.mp4)** · [See the sliding doors](docs/flight/desktop-doors.jpg) · [Motion and performance notes](docs/timeline.md)

- Pick a numbered marker to jump to a project. Open its case study and use Back to return to the same spot.
- Three.js renders the rooms as you scroll. The camera, project signs, dragon and falling petals share a single scroll position during the flight.
- Reduced motion and browsers without WebGL get a readable list with the same project links.

### Add a project to the flight

In **Admin**, create a **Project**, fill in its details and publish it. The next homepage load adds a numbered stop, a sign and a case study link. Enter a repository name to include a GitHub button. Drafts stay hidden.

New projects use the summary as their caption. If Gemini is configured, publishing a summary longer than 80 characters sends that summary to Gemini to select a short, verbatim excerpt. The server checks the excerpt against the original text and falls back to a shortened summary if needed. No AI request runs during scrolling.

## Selected projects

| Project and source | What to explore | Built with |
| --- | --- | --- |
| [FieldProof AI](https://github.com/alfacodermbp/FieldProof-AI) | Follow a shipment from barcode scan to discrepancy report, even without connectivity. | Kotlin, Jetpack Compose, Room |
| [CampusPulse AI](https://github.com/alfacodermbp/CampusPulse-AI) | Change attendance, marks or assignment completion and see how each affects an illustrative risk score. | Next.js, TypeScript, Recharts, Gemini |
| [RAGInGoa](https://github.com/alfacodermbp/RagGoaHackthone) | Trace a voice query through transcription, hybrid retrieval and answer verification. | Python, FastAPI, FAISS |
| [Health AI](https://github.com/alfacodermbp/HEALTH-AI-Healthcare-Platform) | Explore a healthcare directory and a keyword-based matching prototype. | Next.js, Node.js |
| [Jan Shield AI](https://github.com/alfacodermbp/jan-shield-ai-civic-intelligence-platform) | Follow a civic complaint from a resident’s report to authority review. | Python, SQLite, JavaScript |
| [Don’t Drink and Drive](https://github.com/alfacodermbp/donot_drink_and_drive) | See how the ride booking interface connects to account and trip services. | React, Vite, Node.js, MongoDB |

[Project evidence and limitations](docs/evidence.md)

## Inside the portfolio

<table>
<tr>
<td width="27%"><img src="docs/mobile-touch.png" alt="Phone layout with the traveler above the project link" width="100%"></td>
<td width="73%"><img src="docs/ribbons.png" alt="Crossed ribbons passing behind the character on scroll" width="100%"><br><br>
<strong>Try it in the browser</strong>
<ul>
<li>Scroll to bring the red and gold ribbons behind the character.</li>
<li>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> to find a project or skill.</li>
<li>Open <strong>Ask Mayank AI</strong> and ask which project uses MongoDB.</li>
<li>Open the terminal and type <code>help</code>. For a surprise, try <code>orbit</code>.</li>
</ul>
</td>
</tr>
</table>

The hero combines a custom SVG wordmark, a floating illustration and animated line art. The same palette and movement carry through the project pages. Reduced motion is supported, and sound starts muted. [Read the motion notes](docs/motion.md).

## Run locally

Use Node.js and npm. The project was tested with Node 26.13 and npm 11.20.

```sh
git clone https://github.com/alfacodermbp/Mayank_Bhaskar_portfolio.git
cd Mayank_Bhaskar_portfolio
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The portfolio runs without API keys. Development uses a local inbox, and the assistant searches published portfolio content.

For optional integrations, copy [`.env.example`](.env.example) to `.env.local`. Keep credentials outside Git. The [setup guide](docs/guide.md) covers MongoDB, GridFS media, admin access, Resend, Gemini, GitHub activity and deployment.

## How it works

| Area | Implementation |
| --- | --- |
| [Pages and routes](app) | Next.js App Router with server-rendered case studies, articles, SEO metadata and a downloadable PDF résumé |
| [Interface](components) | React, CSS, SVG and GSAP for page transitions, responsive navigation and interactive project demos |
| [Project timeline](components/ProjectTimeline.tsx) | [Three.js environment](components/TimelineEnvironment.ts), [Canvas dragon and petals](components/Weather.ts), [scroll timing](lib/flight.ts) and [optional captions](lib/caption.ts) |
| [Portfolio content](lib/content.ts) | Shared project, education and experience records used across the website and résumé |
| [Storage](lib/store.ts) | MongoDB for edits, submissions and page counts, with seed content available during outages |
| [Assistant](app/api/ask/route.ts) | Public content retrieval with optional Gemini streaming and local search fallback |
| [Administration](app/admin) | Protected editing, draft previews, image uploads and contact inbox |

## Quality checks

```sh
npm run lint
npx tsc --noEmit
npm run build
npm test
```

The [Playwright suite](tests) uses installed Chrome and defaults to port 3014. [All 15 checks passed](docs/tests.txt), including reverse scrolling, browser history, motion preferences, WebGL fallback, publishing a seventh project and simulated Gemini failures. The [verification notes](docs/verification.md) include device widths, local Lighthouse measurements and integration limits.

---

**Mayank Bhaskar Pathak** · [Get in touch](mailto:mayankbhaskar020@gmail.com) · [View résumé](docs/Mayank-Bhaskar-Pathak.pdf)
