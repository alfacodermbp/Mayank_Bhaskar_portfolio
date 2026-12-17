# Interactive guides

[Five-second 4K animation](flight-4k.mp4) · [3840 × 2160 screenshot](about-3840.png) · [Phone](mobile.png) · [Contact on mobile](contact-mobile.png)

[Desktop runner](new-about.png) · [Contact guide](new-contact.png) · [Ask Mayank AI](ask.png)

The desktop runner follows fine mouse pointers on guide pages. It moves away from text when the pointer stops and hides during typing, scrolling and reduced motion. The original character designs share a jointed SVG rig. Each route selects its own hair, clothes, colours, gesture, speed and target selectors in [the registry](../../lib/guides.ts). Case studies and articles use variants of their section guide. The homepage, privacy and admin screens have no guide. The existing hero illustration retains its original source dimensions. No GLB, clip footage or audio is bundled.

| Page | Guide | Targets |
| --- | --- | --- |
| [About](new-about.png) | Ren, mentor | Introduction and education |
| [Projects](new-projects.png) | Kite, scout | Work previews, case studies and repository links |
| [Skills](new-skills.png) | Nami, inventor | Selected filters and evidence |
| [Experience](Journey.jpg) | Rin, courier | Milestones and leadership |
| [Achievements](new-achievements.png) | Flint, champion | Awards and certificates |
| [Research](Research.jpg) | Iris, analyst | Research headings and links |
| [Gallery](Gallery.jpg) | Sol, explorer | Gallery controls or project previews |
| [Résumé](Resume.jpg) | Rei, captain | PDF download and section headings |
| [Contact](new-contact.png) | Pip, host | Email, social links and form |
| [Blog](Blog.jpg) | Jun, reader | Article links and headings |
| 404 | Moss, wanderer | Return home |

## Controls and rendering

Open the menu to turn the guide off, switch quality or reduce motion. Preferences stay in local storage. Automatic quality starts conservatively and uses CPU and memory hints, data saving, resolution and measured frame intervals to choose Lite, Balanced, High or Ultra. It can step down under load. The guides use no WebGL context. The existing timeline draws on demand, uses one WebGL context and has a readable fallback when WebGL is missing.

A stride advances with distance. Two-segment leg geometry bends the knees to place the feet. The controller blends reach, head tilt, blinking, turns, waves and idle movement. It checks visible content bounds, pauses during typing, hides for dialogs and skips guides when there is no safe space. It uses shared gestures, so a reader and a researcher can make similar movements. There is no 3D model loader or separate motion-capture library.

## Local lab comparison

Chrome, local production build, one run per configuration. The benchmark compared the previous build with the guide implementation before the final navigation, character, cursor and assistant changes. Numbers vary across runs. The desktop viewport was 1440 × 900. The other runs used Chrome CPU throttling and emulated viewports. They do not reproduce specific Android GPUs or actual user devices.

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| Desktop load event | 1,373 ms | 718 ms | 655 ms faster |
| Desktop LCP | 1,752 ms | 984 ms | 768 ms faster |
| Desktop CLS | 0.00256 | 0.00256 | Stable |
| Initial JS transferred | 167,688 B | 167,936 B | +248 B |
| Initial desktop transfer | 294,985 B | 295,102 B | +117 B |
| Desktop animation callbacks/s | 106.8 | 133.7 | +26.9 |
| 768 × 1024, 4× CPU slowdown | 22.6/s | 59.6/s | +37.0/s |
| 390 × 844, 6× CPU slowdown | 12.1/s | 33.0/s | +20.9/s |
| 6× mobile LCP | 940 ms | 976 ms | 36 ms slower |
| Desktop heap after scrolling | 11.63 MB | 10.46 MB | 1.17 MB lower |
| 6× mobile heap after scrolling | 8.90 MB | 11.07 MB | 2.17 MB higher |
| Additional guide code on About | 0 | ~7.2 KB | Shared lazy JS chunk |
| Additional character assets on home | 0 | 0 | Unchanged |
| WebGL contexts on guide pages / timeline | 0 / 1 | 0 / 1 | Unchanged |
| Lighthouse performance | 94 | 99 | +5 |
| Lighthouse accessibility / best practices / SEO | 100 / 96 / 100 | 100 / 100 / 100 | Best practices +4 |
| Lighthouse mobile LCP / CLS | 1.7 s / 0 | 1.7 s / 0 | Stable |
| Lighthouse total blocking time | 270 ms | 70 ms | 200 ms lower |

Rates count requestAnimationFrame callbacks over a 3.5-second automated timeline scroll. They are not measured display refresh or GPU throughput. The desktop trace showed 1,280 vs 964 layouts. The longest sampled menu interaction was 520 vs 336 ms on desktop, still above 200 ms. A field INP measurement needs real traffic. Lighthouse recorded an unavailable GitHub response in the baseline. The stats request now waits until the section approaches the viewport. The mobile trace still fetched both existing hero sizes.

Across 12 inner-page navigations, Chrome showed one guide and zero canvases per settled route. Garbage-collected JS heap grew from about 3.5 MiB on the first route to 6.5 MiB after navigation and cache warmup. This short run cannot rule out long-term leaks. Physical device battery, GPU utilisation, exact hydration time and field performance were not measured.

## Visual checks

- Desktop hero [before](before1440.png) and [after](final1440.png), with sampled [before](before1440.mp4) and [after](final1440.mp4) clips.
- Phone hero [before](before390.png) and [after](final390.png), with sampled [before](before390.mp4) and [after](final390.mp4) clips.
- [4K homepage](hero-3840.png). The hero uses the existing artwork. The About recording is a 3840 × 2160 browser capture sampled at 25 fps with a controlled clock. It does not measure real-time 4K performance.
- Phone checks used 320, 360, 390 and 430 CSS pixels. Wider checks used 768, 1024, 1366, 1440, 1536, 1920 and 3840. A separate slow connection run used 120 ms latency and 200 KB/s download throughput. Six project entries were readable with JavaScript disabled.

The final production build, lint and TypeScript checks passed. The regression suite passed all 22 tests in 59.8 seconds, including menu navigation, keyboard focus, 404 recovery, history and guide preferences. [Lab measurements](lab.json).
