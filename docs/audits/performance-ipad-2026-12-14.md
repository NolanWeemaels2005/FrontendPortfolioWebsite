# iPad performance and unused-code audit — 14 December 2026

The desktop layout, project list, filters, navigation and carousel interaction are preserved. The changes reduce unnecessary initial downloads and the work performed during carousel scrolling.

## Measurements

Production builds served locally with Vite preview, Chrome headless, 834 × 1194 CSS pixels, DPR 2, touch enabled, a fresh browser context with cache disabled, 4× CPU throttling, 40 ms network latency and 750,000 bytes/s download/upload. Resources were sampled six seconds after DOMContentLoaded. The carousel was scrolled over 120 animation frames in 6 px increments. These are controlled local measurements, not measurements on a physical iPad or in Safari.

| Measurement | Before | After |
| --- | ---: | ---: |
| Portfolio resource bodies observed at initial load | 2,182,822 B | 483,458 B |
| Portfolio completed resource entries | 60 | 46 |
| About resource bodies observed at initial load | 1,820,255 B | 1,174,681 B |
| About LCP in this run | 2,428 ms | 1,900 ms |
| Carousel style-recalculation time over 120 frames | 109.1 ms | 29.1 ms |
| Carousel total main-thread task time over 120 frames | 417.4 ms | 370.4 ms |
| Carousel frame gaps above 25 ms | 1 | 0 |

The initial portfolio payload decreased by approximately 78%; carousel style-recalculation time decreased by approximately 73%. Performance timing varies between runs. Resource bytes use Resource Timing `encodedBodySize`, exclude the HTML document and can omit cross-origin resources without timing permission. This measures the initial load, not all downloads after scrolling or opening the menu. The portfolio LCP entry (588 → 620 ms) did not improve; it does not demonstrate a faster complete animated hero. No universal FPS or physical-device performance claim is made.

## Changes

- Menu preview image sources are assigned on menu intent/opening instead of downloading four hidden images during every page load. Images remain available after the first request.
- Hall of Fame covers request their existing responsive images within 300 px of the viewport, instead of relying on the browser's much larger native lazy-loading margin. Existing video visibility management, slides, links, posters and animations remain in place.
- The About carousel updates `transform` directly on the track and progress bar rather than changing inherited CSS variables on the section and its descendants. Geometry is cached and refreshed through resize/visibility observers; identical scroll positions do not trigger another write.
- The carousel scroll range uses the existing CSS small viewport height (`100svh`) instead of repeatedly rebuilding it from `innerHeight` when Safari's address bar changes height. The desktop vertical-to-horizontal interaction and mobile horizontal carousel/buttons remain unchanged.
- The entrance animation waits for an actual image source when covers are deferred.

## Unused-code cleanup

Checked the TypeScript import graph from `src/main.tsx`, including lazy imports, and searched source, generated class patterns and test references. All page modules were reachable. Deleted only confirmed inactive code:

- Unused Lenis dependency and its obsolete modal attribute. It was not imported into the production bundle, so dependency removal alone does not explain the loading improvement.
- The unused default Portfolio variant and its `useTilt` hook; the only caller uses the showcase layout.
- Unused Hero action/strip branches and the unused marquee click-callback branch.
- 25 obsolete CSS selector entries for removed hero actions, an old contact strip, an old blog hero and superseded service-row images/expanded states.

Dynamic project/loader/blog classes and shared styles were retained. Enabled TypeScript `noUnusedLocals` and `noUnusedParameters` for subsequent builds. The existing project-case test needed its browser mock to include `history.state`; no production detail-page behavior was changed.

## Validation

- Production build, TypeScript and SEO audit pass.
- Blog checks, project loading checks, 35 layout checks and 60 localized case renders pass.
- Before/after browser checks at widths 390, 834, 1194 and 1512 px found identical measured portfolio/story geometry and project links, no horizontal overflow and no page errors.
- Menu preview loading/open/close, visible Hall of Fame images, filter/reset, two-tap touch preview/navigation, carousel scroll distance, keyboard focus, resize to mobile, mobile carousel buttons and show more/less passed browser interaction checks.

Still to verify on the actual device: Safari scrolling with its expanding/collapsing browser toolbar and a cold visit over the user's network. No production deployment was performed.
