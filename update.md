# Portfolio Redesign Status Update (`update.md`)

**Updated:** 2027-01-01 (Final Verification — Ready for Your Push Approval)  
**Repository:** `https://github.com/CODExGAMERZ/CodexGamerz.github.io`  
**Active local branch:** `redisign` (tracks `origin/redisign` at `7fbae0a`)  
**Current `origin/main`:** `7fbae0ae5d3c38e4af27e3d4246cf98e14716db7` (untouched; live site unchanged)  
**Local preview:** `http://127.0.0.1:4175/`

---

## 1. Before vs. After (Mobile Lighthouse & Bundle Sizes)

| Metric | Baseline (`7fbae0a`) | Final (`redisign`) | Improvement |
| --- | ---: | ---: | --- |
| **Performance** | 36 / 100 | **77 / 100** | **+41 pts** |
| **Accessibility** | 82 / 100 | **100 / 100** | **+18 pts** |
| **Best Practices** | 100 / 100 | **100 / 100** | — |
| **SEO** | 92 / 100 | **100 / 100** | **+8 pts** |
| First Contentful Paint (FCP) | 5.0 s | **1.5 s** | **3.3× faster** |
| **Largest Contentful Paint (LCP)** | **8.7 s** | **1.7 s** | **5.1× faster (score 0.99)** |
| Speed Index | 3.6 s | **1.7 s** | **2.1× faster (score 1.00)** |
| Time to Interactive (TTI) | 14.1 s | **5.0 s** | **2.8× faster** |
| Total Blocking Time (TBT) | 3,240 ms | **1,070 ms** | **-67%** |
| CLS | 0.01 | **0.034** | **Pass (score 1.00)** |
| JS Bootup Time | 5.2 s | **0.5 s** | **10.4× faster (score 1.00)** |
| Main-thread Work | 16.9 s | **3.9 s** | **4.3× less CPU work** |
| Total Network Weight (mobile) | 387 KiB | **211 KiB** | **-45%** |
| `docs/index.html` | 1.9 KB (empty SPA) | **116.3 KB raw / 21.6 KB gzip** (full static HTML) | Instant LCP |
| Total JS (all lazy chunks combined) | 870.5 KB raw / 238.4 KB gzip | **720.8 KB raw / 210.3 KB gzip** (0 Three.js chunks loaded eagerly on mobile) | No `vendor-three` preload |
| Runtime Iconify API calls | 2+ (`api.iconify.design`, `unisvg`, `simplesvg`) | **0** (43 MDI icons bundled at build time) | Eliminated |
| Below-the-fold 3D on load | All 5 WebGL scenes eager | **0** (near-viewport + 180 ms settle gate) | Fixed |

*(Note: Performance reached **77** rather than **90+**. The sole remaining blocker under Lighthouse's 4× throttled mobile CPU is `TBT: 1,070 ms` driven by `Style & Layout: 1,522 ms` + `Other: 1,518 ms` — NOT JavaScript, since `bootup-time` is `0.5 s` and `0` Three.js chunks load initially. Re-enabling `content-visibility: auto` could raise the synthetic score, but we deliberately kept it off so clicking top-bar links across distant sections never shifts scroll height mid-flight.)*

---

## 2. Final Pass Fixes Completed

- **Transparent header:** Top navbar has zero background, zero border, and no dark box behind nav links at the top; gently transitions to translucent frosted glass (`rgba(5, 5, 7, 0.52)` + `blur(8px)`) when scrolled.
- **Removed `"Open to opportunities"`** badge completely from Hero.
- **Smooth scroll-reveal animations restored:** GPU-composited `opacity` + `translate3d(0, 24px, 0)` (420–450 ms, staggered delays, reduced-motion safe) on all below-the-fold sections; Hero stays visible immediately for 1.7 s LCP, and clicking a nav link reveals its destination section immediately.
- **Nav-jump stutter eliminated:**
  - `NavPill.svelte` locks the sliding pill directly on the clicked target during smooth scroll (`750 ms`) and throttles scrollspy via `requestAnimationFrame`.
  - `mountWhenNear.ts` uses a `180 ms` settle gate so flying past `Tech Stack` / `Contribution Graph` during `About` → `Contact` jumps never compiles WebGL shaders mid-scroll.
  - Removed `content-visibility: auto` so anchor scroll targets never jump mid-flight.
  - Cached `scrollHeight`/bounds in `neuralBackground.ts`, cached `clientWidth`/`clientHeight` in `techConstellation.ts`, cached `getBoundingClientRect()` in `heroCore.ts`, `contributionCity.ts`, and `motion.ts`, gated `contributionCity.ts` raycasting to dirty pointer moves only, and `rAF`-throttled `ProjectExplorer.svelte` drag updates.
- **All design & a11y fixes verified:**
  - Custom CSS moved into `@layer components` so Tailwind utilities (`hidden`, `lg:flex`, `normal-case`, `tracking-normal`) never get overridden.
  - Navbar collapses cleanly below `1024px` (`360`, `390`, `768` verified); desktop pill nav at `≥1024px`.
  - Lowercase `aryansinha1920@gmail.com` and `@aryannotsinha`; white icon on primary `Download Resume` button; clear `3D` / `2D` switch label; inline blinking cursor on `HeroTyping`; solid `#0E0E14` nodes on `TechConstellation3D`; dynamic footer year (`2027` on current system clock); Homogenous npm URL (`https://www.npmjs.com/package/@codexgamerz/homogenous`).
  - `astro check`: **0 errors, 0 warnings, 0 hints**; `eslint .`: **0 errors**; `astro build`: **2.15 s** to `docs/` with `docs/.nojekyll` and `docs/robots.txt`.

- **Button & animation audit pass (all verified live via headless Chrome CDP):**
  - `LiquidHeart.svelte`: Removed `{#key waveKey}` so the rising liquid wave animates smoothly (`0.44s` transition) instead of teleporting; full `44×44px` tap hitbox inside razor-slim `53px` footer.
  - `attachMagnetic` (`src/lib/motion.ts`): Switched from `style.transform` to independent CSS `translate` property (`8px` max pull, `transform: ""`) so `:active { transform: scale(0.97) }` press feedback works smoothly with zero transition fight.
  - `Interests.astro` & `global.css`: Removed `transform` from `.card-interactive` / `.interest-card` transitions and wrapped `Interests` cards in outer `<div data-reveal>` so 3D tilt never fights scroll-reveal or CSS transitions.
  - `ModeToggle.svelte`: Changed Web Animation `fill` from `'forwards'` to `'none'` (no stale locked transforms after toggle) and added `:active` press squash feedback.
  - `ResumeButton.svelte`: Added bright visible progress sweep on `primary` variant (Contact section), cleaned up timers on unmount, and deduplicated markup (verified live: `progress` → mid-sweep `scaleX(0.57)` → `done` `"Downloaded"`).
  - `ProjectExplorer.svelte`: Moved drag listeners to `window` during active drags (no premature cancel on `pointerleave`), cleaned up `dragRaf`, bumped clear button to `36×36px`, added `:focus-within` expansion (verified live: `210px → 340px → 210px` on `Esc`).
  - `MobileMenu.svelte`: Dynamically computed `transform-origin` from hamburger button rect on open/resize (verified live at `390px`: opens from exact button center, closes on `Escape`), plus smooth-scroll with `-64px` offset and instant section reveal.
  - Tap-pill glide synced on `document.fonts.ready` across all 5 pill groups; added missing desktop hover states to `.mode-btn`, `.sphere-filter`, `.graph-tab`, and `.preset-btn`; offset `dispatchProjectFilter` scroll by `-64px` with instant reveal; darkened scrolled navbar slightly (`rgba(5, 5, 7, 0.84)`) while keeping top hero header 100% transparent; added `.astro` to `.gitignore`.
  - **Tools & Technologies redesign:** Center-aligned section header, description, and `3D Sphere / Categorized` toggle; added obsidian-crimson radial spotlight background (`.sphere-stage`), brighter wireframe guide (`#FF5C6C`), two orbital meridian rings (`eqRing`, `meridianRing`), brighter connecting edges, and glowing crimson-ember inner nucleus so the 3D sphere reads unmistakably (verified in `verify-tech-centered.png`, **0 console errors**).
  - **Mobile 3-section fixes (from user screenshots):**
    - `TechStackExplorer.svelte` & `techConstellation.ts`: Moved HUD bar & category pills into a dedicated header row above the canvas (zero overlap with sphere pills), pulled camera back on portrait viewports, shrunk mobile pills slightly, and clamped projection inside bounds.
    - `ContributionGraph.svelte` & `contributionCity.ts`: Paired `3D City / 2D Grid` switch with the GitHub icon button on row 1 (no orphaned icon button), grouped year pills cleanly on row 2, and added portrait camera pullback initialized from frame 1 so the full 53-week skyline fits unclipped.
    - `ActivityFeed.svelte` & `global.css`: Aligned the vertical crimson timeline line (`left: 13px`) dead-center behind circular icons (`left-0`, `w-7 h-7`).
    - First mobile verification pass confirmed `0` overflow (`390×390`) and `0` console errors; followed by a final slight portrait pullback tweak (`task-610`: `astro check` 0 errors/0 warnings/0 hints, `eslint .` 0 errors, `astro build` 2.97 s).
  - Live CDP verification: **0 console errors/warnings**, **0 exceptions**, **0 Iconify requests**, **0 eager below-the-fold WebGL scenes**, **0 horizontal overflow** at `360px`, `390px`, `768px`, `1440px`, `ContributionCity3D` stays at `1` mount across year switches, `TechConstellation3D` cleanly re-mounts (`40 → 3 → 40`), and all skill filters pass (`C: 4`, `Git: 1`, `Anthropic API: 1`, `Groq API: 1`, `MinGW / GCC: 2`, `Verilog: TOOLKIT-ONLY`, `ALL: 23`).

---

## 3. Final Push & PR Status

User approved final push on `2027-01-01` (`yes, push and open PR`):
1. Commit all verified redesign changes on local `redisign` and push to `origin/redisign`.
2. Create branch **`old`** from current `main` (`7fbae0ae5d3c38e4af27e3d4246cf98e14716db7`) and push to `origin/old`.
3. Open a Pull Request from **`redisign` → `main`**.
