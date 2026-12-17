# Scroll study

The live homepage was checked against Innerve at 1366 × 768 and 390 × 844. The reference pins a viewport-sized canvas for about 3.2 viewport heights. No HTML video appeared in the section. The projected geometry suggests real-time rendering. The exact engine and easing are unknown. The 21 samples per viewport and reverse checks are in the ignored .reference-review folder.

| Progress | Reference motion | Portfolio adaptation |
| --- | --- | --- |
| 0–10% | Lower-left title, ruled top scale, a dark bridge with floating lit rooms | Projects introduction and selectable chapter marks |
| 10–35% | Distant outlined signs approach, foreground labels appear low, lanterns pass the camera | First two projects above a wood walkway |
| 35–45% | View tips downward into a lit shaft | Quarter-turn from the bridge to a vertical paper lantern tunnel |
| 45–80% | Perspective grids fill all four sides as the next signs appear | Four more destinations with readable holds |
| 80–100% | Sliding gold doors reveal a red field with ivory type | Depart the final project, open the doors to Technical expertise |

The camera and signs use the same reversible scroll position. Reading time is deliberately extended for six projects and clickable actions. The dragon replaces the guide bird. Decorative leaves and the guide outside the timeline may move independently of the camera. No reference media is shipped.

## Visual checks

Matched frames at 0%, 10%, 25%, 50%, 75%, 90% and 100% at both viewport sizes. The portfolio uses a brighter, more densely lit bridge and a closer camera. The signs carry project names in place of event dates and illustrations. At 90% the final sign is still leaving as the doors approach. The red reveal finishes with more of the surrounding lattice visible on phones. The pin lasts 6.8 viewport heights so each of the six projects has room for a case study link and repository link.

## Production preview

- [Sampled scroll recording](flight/timeline.mp4) covers the approach, all six projects, the transition to skills and a reverse pass. The MP4 uses 303 browser captures at 20 fps. Playback speed is illustrative.
- [Desktop bridge](flight/desktop-bridge.jpg) and [shaft](flight/desktop-shaft.jpg) at 1280 × 720.
- [Phone bridge](flight/phone-bridge.jpg) and [shaft](flight/phone-shaft.jpg) at 390 × 844.
- Chrome averaged 58.5 animation frame callbacks per second during a separate 5.2-second automated scroll at 1280 × 720. Median interval was 16.7 ms and the 95th percentile was 16.9 ms. This measures frame scheduling on the test machine. Actual GPU and phone performance will vary.
- Lighthouse 13.8 measured 98 performance, 100 accessibility, 100 best practices and 100 SEO on the local homepage. LCP was 1.8 s, CLS 0.007 and total blocking time 130 ms. This audit covers initial load before scrolling.
- Chrome opened each of the six GitHub links and six case studies with JavaScript requests delayed by 400 ms. Back returned to the original scroll offset each time. The CampusPulse demo URL displayed an unrelated project, so the timeline omits it.
- The WebGL scene uses procedural textures. Missing WebGL or a failed scene import switches to the linked list. The animated dragon and petals are illustrated on a separate transparent canvas. No new third-party media, dependencies or server configuration are required.

## Adding a destination

Publish a Project in Admin. On the next homepage load it gets a sign, numbered stop and case study link automatically. A repository name enables its GitHub button. Creating a repository alone does not publish a portfolio entry. Drafts stay hidden.

The first six projects keep their hand-written captions. For additional projects, summaries up to 80 characters appear directly. When GEMINI_API_KEY is configured, saving a published project with a longer summary sends only that summary to Gemini to select a short excerpt. The server accepts only text found verbatim in the summary. A timeout, absent key or invalid answer falls back to a shortened excerpt. Visitors never wait for AI to render the timeline.
