# Portfolio Redesign Plan (`codexgamerz.github.io`)

**Branch:** `redisign` (tracks `origin/redisign` at `7fbae0a`; `origin/main` untouched)  
**Output:** `docs/` (build output only — never edited by hand) + `public/.nojekyll`

## Live Task Tracker

### Step 1 — Measure & Plan
- [x] Create local `redesign` branch from `main` (`7fbae0a`)
- [x] Audit all 8 known problems against local source files (+ extra findings)
- [x] Measure gzipped JS/CSS/HTML sizes of current `docs/` build
- [x] Run baseline mobile Lighthouse audit (Perf **36**, A11y **82**, Best Practices **100**, SEO **92**, LCP **8.7 s**)
- [x] Capture baseline 390px and 1440px screenshots + runtime/Iconify/console audit via browser subagent
- [x] Write `PLAN.md` and pause for OK

### Git / Remote Branch (First Task — Done)
- [x] Create new branch on GitHub (`redisign`) tracking `origin/redisign` at `7fbae0a` (local branch renamed `redesign` → `redisign`; `origin/main` untouched; WIP not pushed — full summary in `update.md`)

### Step 2 — Speed & Migration (Done)
- [x] Scaffold Astro + TypeScript + Svelte 5 + Tailwind v4 (`outDir: './docs'`, `public/.nojekyll`, `public/robots.txt`)
- [x] Remove React, `react-dom`, `@vitejs/plugin-react`, `@iconify/react`
- [x] Bundle all 43 used `mdi:*` icons at build time via `@iconify-json/mdi` + port custom SVGs (`src/lib/projectIcons.ts`)
- [x] Port data files to TS (`site.ts`, `projects.ts`, `skills.ts`, `githubFallback.ts`) and fix skill filter matching (Problem 6)
- [x] Build shared GitHub data store (`githubData.ts`) with 30-min refresh & `localStorage` cache
- [x] Refactor all 5 Three.js scenes to pure TS `mount()` / `dispose()` modules (keep exact 3D character & GLSL shaders; replaced `THREE.Clock` with `performance.now()`; added `updateData()` for in-place `ContributionCity3D` updates; 30 fps mobile cap on `NeuralBackground3D`)
- [x] Build static HTML Astro sections (Hero, Marquee, About, Projects, Tech, Contribution, Activity, Interests, Contact, Footer with dynamic year & updated credits)

### Step 3 — Design & Interactions (Done)
- [x] Apply obsidian/crimson/ember palette, WCAG ≥ 4.5:1 text colors, gradients, and soft radial section transitions (no hard `h-px` dividers)
- [x] Implement unified button system (`primary`, `secondary`, `ghost`, `icon-only`), single corner radius, 44 px min touch targets, hover only on fine pointer, focus-visible & loading states
- [x] Fix layout/a11y details (`<main>`, heading order, mobile GitHub `aria-label`, non-truncating 2×2 pipeline diagrams, opaque scrolled navbar, `label-content-name-mismatch` fixes)
- [x] Remove "Open to opportunities" badge completely from Hero
- [x] Performance polish: defer mobile WebGL (`HeroCore3D` + `NeuralBackground3D`) until first interaction or post-load idle fallback + replace `MeshPhysicalMaterial` with `MeshStandardMaterial`
- [x] Implement Toggle squash, Tap pill glide, Magnetic buttons, Velocity tilt, Origin-aware mobile menu, Search expand, Skeleton handoff, Button to progress, Liquid heart (Hold to confirm skipped)

### Step 4 — Verify & Report (Done)
- [x] Run final `npm run build`, `npm run lint`, and `npm run check` (0 errors, 0 warnings, 0 hints)
- [x] Full button/animation/bug audit fixed (9 real issues resolved; see `update.md`) + Tools & Technologies centered with radial spotlight background & brighter 3D sphere with orbital meridian rings
- [x] Live headless Chrome CDP verification passed (0 console errors/warnings, 0 overflow at `360/390/768/1440px`, all buttons/animations/filters/3D re-mounts verified)
- [x] Re-run mobile Lighthouse audit (**Perf 36 → 77**, **A11y 82 → 100**, **BP 100**, **SEO 92 → 100**, **LCP 8.7 s → 1.7 s**, **Bootup 5.2 s → 0.5 s**, **Main-thread 16.9 s → 3.9 s**) — honest blocker documented in `update.md`
- [x] Mobile 3-section fixes applied (Tech Sphere dedicated HUD bar + portrait pullback/clamping, Contribution Graph paired controls + portrait skyline pullback, Activity timeline line centered at `left: 13px`)
- [x] Final build passed (`astro check`: 0 errors/0 warnings/0 hints, `eslint .`: 0 errors, `astro build`: 2.97 s)

### Step 5 — Final Push & PR (Approved — Executing Now)
- [ ] Push verified redesign updates to `origin/redisign`
- [ ] Create branch `old` on GitHub pointing to current `main` (`7fbae0a`)
- [ ] Open a Pull Request from `redisign` → `main` (making `redisign` the new `main` and preserving previous `main` as `old`)

---

## 1. Baseline Measurements (Current `main` / `7fbae0a` built in `docs/`)

Measured locally via `vite preview --outDir docs` on `http://127.0.0.1:4173` (no edits made).

### Lighthouse Mobile Scores & Core Web Vitals
| Metric | Baseline (Mobile) | Target |
| --- | ---: | ---: |
| **Performance** | **36 / 100** | **90+** |
| **Accessibility** | **82 / 100** | **100** |
| **Best Practices** | **100 / 100** | **100** |
| **SEO** | **92 / 100** | **100** |
| First Contentful Paint (FCP) | 5.0 s | < 1.8 s |
| **Largest Contentful Paint (LCP)** | **8.7 s** | **< 2.5 s** |
| Total Blocking Time (TBT) | 3,240 ms | < 200 ms |
| Cumulative Layout Shift (CLS) | 0.01 | < 0.05 |
| Speed Index | 3.6 s | < 3.4 s |
| Time to Interactive (TTI) | 14.1 s | < 3.8 s |
| Main-thread Work | 16.9 s (Script Eval 5.2 s, Style/Layout 3.3 s, Render 1.3 s, Other/WebGL 7.0 s) | < 2.0 s |
| JS Bootup Time | 5.2 s | < 1.0 s |
| Unused JS | 71 KiB (~450 ms est. savings) | Minimal |
| Total Network Weight | 387 KiB | Lower initial critical path |

### Baseline Bundle Sizes (`docs/`)
| Asset | Raw | Gzipped | Notes |
| --- | ---: | ---: | --- |
| `vendor-three-BIfbNMw3.js` | 535,898 B | **134,301 B** | Modulepreloaded on initial load |
| `vendor-react-CnQ8cts2.js` | 189,637 B | **58,969 B** | Removed after Astro + Svelte migration |
| `index-C2l_yPg-.js` | 121,238 B | **34,057 B** | Includes `@iconify/react` runtime + full SPA |
| `ContributionCity3D-O_Z-p-_G.js` | 5,681 B | **2,704 B** | Eagerly fetched on initial load |
| `TechConstellation3D-CZpQCmSR.js` | 5,649 B | **2,609 B** | Eagerly fetched on initial load |
| `HeroCore3D-BikhmFEa.js` | 4,908 B | **2,231 B** | Eagerly fetched on initial load |
| `NeuralBackground3D-7l_8FRCb.js` | 5,054 B | **2,124 B** | Eagerly fetched on initial load |
| `ContactBeacon3D-DF2LYeth.js` | 1,916 B | **1,018 B** | Eagerly fetched on initial load |
| `rolldown-runtime-Bh1tDfsg.js` | 567 B | **360 B** | Runtime helper |
| **Total JS** | **870,548 B** | **238,373 B** | **227.6 KiB gzipped preloaded immediately** |
| `index-B8r6YjfE.css` | 57,453 B | **10,417 B** | Includes Tailwind + custom CSS |
| `docs/index.html` | 1,881 B | **794 B** | Empty `<div id="root"></div>` shell |

### Baseline Screenshots
Captured via headless browser subagent (no horizontal scrollbar visually observed at either width):
- **390×844 Mobile Hero:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\40\media_0.png`
- **390×844 Mobile Neural Core + ID Card:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\54\media_0.png`
- **1440×900 Desktop Hero:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\71\media_0.png`
- **1440×900 Desktop Projects:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\80\media_0.png`
- **1440×900 Desktop Tech Stack:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\101\media_0.png`
- **1440×900 Desktop Contribution Graph:** `C:\Users\codex\.gemini\antigravity\brain\2a51ed0a-7776-4358-a378-9ead8c515cec\.system_generated\steps\87\media_0.png`

*(Note: `chrome_devtools/evaluate_script` was denied by user policy during Step 1, so numeric `scrollWidth` and exact `<canvas>` DOM counts will also be checked during Step 2 via Playwright/browser visual checks.)*

---

## 2. Audit of Known Problems (+ Extra Findings)

All 8 known problems were confirmed against local files at `7fbae0a`:

1. **All 5 WebGL scenes created on page load:** Confirmed — `App.jsx` renders all 5 lazy scenes immediately with no viewport mount gate; browser audit verified all 5 scene JS chunks loaded before scrolling. `docs/index.html` also `<link rel="modulepreload">`s `vendor-three` (134.3 KB gzip).
2. **`ContributionCity3D` destroyed and rebuilt every 60 s:** Confirmed — `useGitHubData.js` polls every `60000` ms and replaces `rawContributions`, producing a new `contributionGrid` reference that triggers `ContributionCity3D.jsx`'s `useEffect` teardown (`disposeScene`) and full rebuild. (Stats & events also poll every 5 min instead of 30 min.)
3. **Runtime Iconify API fetches:** Confirmed — `@iconify/react` made runtime requests to `api.iconify.design` (plus fallback mirrors `api.unisvg.com` / `api.simplesvg.com`). Only **41 unique `mdi:*` icons** are used across the entire site.
4. **Empty HTML until JS runs:** Confirmed — `docs/index.html` is just `<div id="root"></div>`.
5. **1,340-line `App.jsx`:** Confirmed — exact length is 1,340 lines; scroll, hover, search, and menu states re-render the whole tree.
6. **Skill filter mismatches:** Confirmed by script against `src/data/projects.jsx`:
   - `C` matches all **23** projects (naive `.includes('c')`).
   - `Git` → **0** matches (exists in `VoltC` `features` as `"Built-in Git panel"`, not searched).
   - `Anthropic API` & `Groq API` → **0** matches (both exist in `Homogenous` `features`: `"Groq/Llama, Anthropic XML"`).
   - `MinGW / GCC` → **0** matches (normalizes to `"mingw"`, while `"GCC"` exists in `VoltC` and `C-Code-Assistant`).
   - `Verilog`, `LM Studio`, `Next.js`, `WebSockets` → **0** occurrences anywhere in `PROJECTS` (real skills in Aryan's toolkit, e.g. `LM Studio` appears in `runtime.json`, just no showcase card yet).
7. **Hard-coded footer year:** Confirmed — `© 2026 Aryan (CODExGAMERZ).` and footer says `using React, Three.js & WebGL`.
8. **Contrast failures (< 4.5:1):** Confirmed mathematically and by Lighthouse (**18 failing elements**):
   - `#B91C1C` on `#050507` = **3.15:1** (`#0E0E14` = 2.97:1, `#16161F` = 2.78:1)
   - `neutral-500` (`#737373`) on `#050507` = **4.29:1** (`#0E0E14` = 4.06:1, `#16161F` = 3.79:1)
   - `neutral-600` (`#525252`) on `#050507` = **2.61:1**

### Additional Findings Discovered
- **Console warnings:** `THREE.Clock` is deprecated in Three.js `0.184.0` (3 warnings per load) → migrate to `THREE.Timer` (or `performance.now()`).
- **Accessibility audits:**
  - `target-size`: 19 failures (tiny/overlapping 3D Tech Constellation buttons; buttons under 44 px).
  - `heading-order`: `<h3>Aryan</h3>` in the hero ID card appears before any `<h2>` → change to `<p>` or `<h2>`.
  - `link-name`: mobile navbar GitHub link hides its text label with no `aria-label`.
  - `landmark-one-main`: missing `<main>` landmark.
- **SEO:** `robots.txt` missing (causes preview fallback returning HTML). Adding `public/robots.txt` fixes it.
- **Visual clipping:**
  - Pipeline diagram nodes in `ProjectArchitecturePreview` truncate with ellipses (`4-Format Pa...`, `AES-256 Vau...`, `11 Tools + M...`, `Cursor Conte...`) → use a 2×2 responsive grid or clean wrapping with no clipping.
  - Project carousel card nearly fills/clips the 520 px fixed height container → increase stage height gracefully.
  - Fixed navbar is slightly too translucent on scroll, letting text bleed through → darken scrolled surface to `#050507/92`.
- **Missing `.nojekyll`:** `public/.nojekyll` does not exist yet (GitHub Pages would drop Astro's `_astro/` folder).

---

## 3. Proposed Architecture (Astro + TypeScript + Svelte Islands + Three.js)

```text
astro.config.mjs            # output: 'static', outDir: './docs', @astrojs/svelte, Tailwind v4 Vite plugin
tsconfig.json
eslint.config.js            # ESLint flat config for .ts, .js, .svelte, .astro (or astro check + svelte-check)
public/
  .nojekyll                 # Required so GitHub Pages serves _astro/
  robots.txt
  avatar.png
  Aryan_Resume.pdf
  favicon.svg
src/
  styles/
    global.css              # Design tokens, surfaces, button system, soft radial glows, reduced-motion rules
  layouts/
    BaseLayout.astro        # HTML head, OG meta, fonts (non-blocking display=swap), static dark background
  data/
    site.ts                 # Contact links, social URLs, resume path, typing words, nav items (unchanged copy)
    projects.ts             # All 23 projects, categories, diagram specs, skill matching metadata (exact token aliases)
    skills.ts               # TECH_CATEGORIES, TECH_LOGOS, MARQUEE_ITEMS, INTERESTS (unchanged copy)
    githubFallback.ts       # Real fallback snapshot + default activities (ported verbatim)
  lib/
    icons.ts                # Build-time bundled SVG paths for all 41 used mdi:* icons (from @iconify-json/mdi)
    projectIcons.ts         # Ported custom SVG project & interest icons (from src/components/Icons.jsx)
    githubData.ts           # Shared GitHub fetcher + 30-min localStorage cache + Svelte writable store / event bus
    motion.ts               # Shared spring/easing helpers, reduced-motion query, fine-pointer query, tap-pill glide util
    perfTier.ts             # 3D/2D mode store (localStorage), WebGL probe, reduced-motion, coarse-pointer/tier check
  three/
    dispose.ts              # Shared WebGL probe, createRenderer, disposeScene (ported)
    neuralBackground.ts     # mount(container, opts) / update() / dispose() — EXACT GLSL shaders preserved, 30 fps mobile cap
    heroCore.ts             # mount(container, opts) / update() / dispose() — EXACT 3D avatar medallion character preserved
    contributionCity.ts     # mount(container, opts) / updateData(grid, max) / setPreset() / dispose() — in-place bar updates!
    techConstellation.ts    # mount(container, opts) / setCategory() / dispose() — clean 3D sphere + projected nodes
    contactBeacon.ts        # mount(container, opts) / dispose() — wireframe globe & signal rings
    mountWhenNear.ts        # IntersectionObserver lazy dynamic-import loader + offscreen pause helper
  components/
    Icon.astro              # Static inline SVG icon from src/lib/icons.ts (zero JS)
    ProjectIcon.astro       # Static inline SVG custom icon from src/lib/projectIcons.ts (zero JS)
    Navbar.astro            # Static shell + nav links + logo ("#" back-to-top) + Svelte/TS controls
    Hero.astro              # Static HTML hero (H1, role fallback, copy, stats, 2D/skeleton medallion) for instant LCP
    Marquee.astro           # Pure CSS infinite marquee (paused on reduced-motion)
    About.astro             # Static HTML copy + stat counters + InteractiveTerminal Svelte island
    Projects.astro          # Static section wrapper + ProjectExplorer Svelte island
    TechStack.astro         # Static section wrapper + TechStackExplorer Svelte island
    ContributionSection.astro # Static section wrapper + ContributionGraph Svelte island
    Activity.astro          # Static fallback timeline + ActivityFeed Svelte island (skeleton handoff)
    Interests.astro         # Pure static HTML cards + lightweight pointer-only 3D tilt CSS/JS enhancement
    Contact.astro           # Static HTML recruiter cards + copy email / resume progress controls
    Footer.astro            # Dynamic year (`new Date().getFullYear()`), updated credits (Astro, Svelte, Three.js & WebGL), LiquidHeart island
  islands/
    ModeToggle.svelte       # 3D/2D squash-and-stretch switch + global mode sync
    MobileMenu.svelte       # Origin-aware mobile drawer growing out of hamburger button + Esc/focus handling
    NavPill.svelte          # Scroll-spy active nav indicator with sliding pill glide (lightweight)
    HeroEnhancer.svelte     # Typing role rotator, live GitHub repo/follower/following count-up, HeroCore3D lazy cross-fade
    ResumeButton.svelte     # Download Resume button → progress fill → checkmark tick (< 800 ms, immediate download)
    InteractiveTerminal.svelte # 3-tab terminal (`profile`, `runtime`, `telemetry`) with sliding pill + tilt
    ProjectExplorer.svelte  # Compact expanding search + Esc collapse + category sliding pill + velocity-tilt 3D carousel + 2×2 diagrams
    TechStackExplorer.svelte # 3D Sphere / Categorized toggle (sliding pill) + 3D constellation or categorized grid + quick icon filter strip
    ContributionGraph.svelte # 3D City / 2D Grid + year pills (sliding pill) + skeleton handoff + in-place 3D city updates + 30-min refresh
    ActivityFeed.svelte     # Skeleton handoff + live GitHub events feed (shares 30-min cache)
    CopyEmailButton.svelte  # Copy email button + accessible toast notification
    LiquidHeart.svelte      # Footer heart filling with SVG liquid wave animation on tap (no fake counter)
    SceneHost.svelte        # Reusable skeleton-handoff wrapper that dynamically imports a Three.js scene near viewport
```

### Strategy for Lighthouse Mobile 90+
1. **Static HTML first byte:** Hero `<h1>`, subhead, description, CTAs, creator card, and all section prose ship directly in `docs/index.html` — LCP paints immediately with zero JS wait.
2. **Zero React runtime:** Saves ~59 KB gzip immediately.
3. **Zero runtime Iconify fetches:** All 41 icons bundled inline as SVGs (~9 KB raw total, zero external API calls).
4. **Deferred, non-preloaded Three.js:** No `<link rel="modulepreload">` for `three`. The hero shows the crisp Obsidian + Crimson ring + `avatar.png` skeleton immediately (matching the exact size of `HeroCore3D`), then lazily loads `heroCore.ts` and `neuralBackground.ts` via `requestIdleCallback` / post-load timer, cross-fading in cleanly with zero CLS.
5. **Near-viewport mounting & lifecycle:** `techConstellation.ts`, `contributionCity.ts`, and `contactBeacon.ts` are dynamically imported only when within `250px` of the viewport, pause `requestAnimationFrame` offscreen or on `document.hidden`, and cap `neuralBackground.ts` at **30 fps** and lower DPR/segments on phones (`pointer: coarse` / small viewport).
6. **Svelte `client:visible` islands:** Below-the-fold islands (`InteractiveTerminal`, `ProjectExplorer`, `TechStackExplorer`, `ContributionGraph`, `ActivityFeed`, `LiquidHeart`) only hydrate when scrolled near the viewport.
7. **Non-blocking fonts:** `preconnect` + `display=swap` and non-render-blocking stylesheet load (`media="print" onload="this.media='all'"` + `<noscript>` fallback) so Google Fonts never block FCP/LCP (or self-hosted subsetted WOFF2 if external fonts hurt Lighthouse — we'll verify during Step 2).
8. **30-minute GitHub refresh + `localStorage` cache:** Contributions, stats, and activity share a single cache (`TTL = 30 * 60 * 1000` ms) and never hammer GitHub APIs or trigger WebGL rebuilds.

---

## 4. Rewrite vs. Port Matrix

| Area | Action | Details |
| --- | --- | --- |
| Framework & build (`vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`) | **Rewrite** | Astro 5 + TypeScript + Svelte 5 + Tailwind CSS v4, building to `docs/` with `public/.nojekyll`. Remove React & `@iconify/react`. |
| UI & styling (`src/index.css`, `src/components/*`) | **Rewrite** | New obsidian/crimson/ember design tokens, soft radial section transitions (no hard `1px` dividers), unified button system, 44 px touch targets, Astro static sections + Svelte islands. |
| Icons (`@iconify/react`) | **Rewrite** | Bundle the 41 used `mdi:*` icons at build time via `@iconify-json/mdi` into `src/lib/icons.ts` + inline SVG components. |
| Custom SVG icons (`src/components/Icons.jsx`) | **Port** | Move exact SVG markup into `src/lib/projectIcons.ts` (framework-agnostic). |
| Project & skill data (`src/data/projects.jsx`, `src/data/skills.jsx`, `src/data/githubFallback.js`) | **Port + Fix** | Keep every project, copy, link, metric, diagram, and fallback verbatim in `.ts`. Fix Problem 6 search/filter matcher (word-boundary `C`, search `features`, alias `MinGW / GCC` → `gcc`, `Anthropic API` → `anthropic`, `Groq API` → `groq`, `Git` with `\bgit\b`). Do not invent projects for `Verilog`, `LM Studio`, `Next.js`, `WebSockets` — show a clear non-broken toolkit state (see Section 8). |
| GitHub polling (`src/hooks/useGitHubData.js`) | **Rewrite** | Framework-agnostic store (`src/lib/githubData.ts`) with 30-minute TTL, `localStorage` cache, single fetch fan-out, and diff/in-place updates. |
| 3D scenes (`src/three/*.jsx`) | **Port + Refactor** | Keep exact Three.js geometry, **exact avatar medallion 3D character**, and **exact GLSL shaders** (`WAVE_VERTEX_SHADER`, `WAVE_FRAGMENT_SHADER`, `DUST_VERTEX_SHADER`, `DUST_FRAGMENT_SHADER`). Convert each scene to pure TS `mount(container, options)` / `dispose()` module; replace `THREE.Clock` with `THREE.Timer`; add `updateData()` on `contributionCity.ts` for in-place voxel updates; add 30 fps mobile cap to `neuralBackground.ts`. |
| Architecture pipeline preview (`ProjectArchitecturePreview.jsx`) | **Port + Fix** | Upgrade layout to clean non-truncating 2×2 grid on narrow cards / spacious 4-step row on wide cards. |
| `use3DTilt.js` | **Port** | Convert to lightweight TS action/directive usable by Svelte & Astro cards (desktop fine-pointer only, respects reduced motion). |
| Static assets (`public/*`) | **Port + Add** | Keep `avatar.png`, `Aryan_Resume.pdf`, `favicon.svg`, `icons.svg`; add `public/.nojekyll` and `public/robots.txt`. Delete unused template files (`src/assets/react.svg`, `src/assets/vite.svg`, `src/assets/hero.png`) only if unreferenced. |

---

## 5. Design Tokens & Colour Contrast Verification

### Palette
| Token | Hex | Role |
| --- | --- | --- |
| `--bg` | `#050507` | Primary page background (Obsidian) |
| `--surface-1` | `#0E0E14` | Cards, terminal, graph container, elevated panels |
| `--surface-2` | `#16161F` | Nested surfaces, hover panels, inputs, pipeline nodes |
| `--fill-crimson` | `#B91C1C` | Active pills, switches, primary button gradient start, badges |
| `--fill-ember` | `#C2410C` | Primary button gradient end |
| `--text-crimson` | `#FF5C6C` | Small red text, eyebrow labels, inline links, metric tags |
| `--glow` | `#FF0033` | Headline gradient start, subtle radial blooms, 3D emissive glow |
| `--ember` | `#FF8A4C` | Headline gradient end, warm accent highlights |
| `--text-primary` | `#F5F5F7` | Primary headings & high-emphasis body copy |
| `--text-body` | `#D4D4D8` | Body prose |
| `--text-muted` | `#A3A3A3` | Minimum muted text floor (no `neutral-500`/`neutral-600` anywhere!) |

### Contrast Ratios (WCAG AA requires ≥ 4.5:1 for normal text)
| Foreground | vs `#050507` | vs `#0E0E14` | vs `#16161F` | Status |
| --- | ---: | ---: | ---: | --- |
| `#FF5C6C` (small red text) | 6.79:1 | 6.41:1 | 5.99:1 | Pass |
| `#FF8A4C` (ember accent) | 8.72:1 | 8.24:1 | 7.69:1 | Pass |
| `#A3A3A3` (muted text floor) | 8.07:1 | 7.63:1 | 7.12:1 | Pass |
| `#FFFFFF` on `#B91C1C` | 6.47:1 | — | — | Pass |
| `#FFFFFF` on `#C2410C` | 5.18:1 | — | — | Pass |
| ~~`#B91C1C` (old small text)~~ | ~~3.15:1~~ | ~~2.97:1~~ | ~~2.78:1~~ | Replaced |
| ~~`#737373` (old neutral-500)~~ | ~~4.29:1~~ | ~~4.06:1~~ | ~~3.79:1~~ | Replaced |
| ~~`#525252` (old neutral-600)~~ | ~~2.61:1~~ | ~~2.46:1~~ | ~~2.30:1~~ | Replaced |

### Gradients, Blending & Buttons
- **Headline words & glows:** `linear-gradient(95deg, #FF0033 0%, #FF8A4C 100%)` with `background-clip: text`.
- **Primary buttons:** `linear-gradient(135deg, #B91C1C 0%, #C2410C 100%)` with `#FFFFFF` text (both endpoints pass > 5.1:1).
- **Section blending:** Replace all hard `h-px` divider lines between Hero, About, Projects, Tech, Graph, Activity, Interests, and Contact with wide, gentle CSS `radial-gradient(...)` layers (`background: radial-gradient(...)`, zero heavy `filter: blur(120px)` layers that strain mobile compositors).
- **Button system:** Unified `--radius-btn: 0.75rem` (`12px`) across **all** button variants (except circular switches/carousel controls where a pill/circle is part of the control geometry):
  - **Primary** (crimson→ember gradient, white text)
  - **Secondary** (surface-2 fill, subtle border, high-contrast white text)
  - **Ghost** (transparent, subtle hover tint)
  - **Icon-only** (square `min-w-[44px] min-h-[44px]`, accessible `aria-label`)
  - Every button has explicit **hover** (`@media (hover: hover) and (pointer: fine)` only), **active/press** (`scale(0.97)`), **focus-visible** (crisp `2px solid #FF8A4C` outline + offset), and **loading** states, with **`min-height: 44px`** touch target (and `min-width: 44px` on icon buttons).

---

## 6. Motion Rules & Interactive Specifications

### Global Motion Rules
- **Feedback / micro-interactions:** `150–250 ms` (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Layout / transitions:** `300–450 ms`.
- **Properties:** Prefer `transform` and `opacity` (and `clip-path` / SVG transform where needed). **Zero `transition-all` anywhere.**
- **Reduced motion:** Full `@media (prefers-reduced-motion: reduce)` handling in CSS + runtime checks in TS/Three.js scenes (disables springs, magnetic pull, marquee, typing churn, liquid wave, continuous WebGL rotation; renders static frames).
- **Hover effects:** Gated behind `@media (hover: hover) and (pointer: fine)` in CSS and `matchMedia('(pointer: fine)')` in JS.

### Interaction Map (Every Requested Interaction)
| Interaction | Component / Location | Implementation |
| --- | --- | --- |
| **1. Toggle squash** | `ModeToggle.svelte` (Navbar `3D On / 2D` switch) | Pill track switch whose knob elongates (`scaleX(1.38) scaleY(0.84)`) mid-travel and squashes on arrival (`scaleX(0.86) scaleY(1.16)` → `1, 1`) in ~320 ms via spring keyframes / Web Animations. |
| **2. Tap pill glide** | Shared CSS/TS pill indicator in: (a) **Nav**, (b) **Category filters** (`ProjectExplorer`), (c) **3D Sphere / Categorized** (`TechStackExplorer`), (d) **3D City / 2D Grid** (`ContributionGraph`), (e) **Year buttons** (`ContributionGraph`), (f) **Terminal tabs** (`InteractiveTerminal`) | Single absolutely positioned highlight pill whose `transform: translateX(...) scaleX(...)` slides between the active button's `offsetLeft` & `offsetWidth` in `240 ms` (using `ResizeObserver` to stay aligned across breakpoints). |
| **3. Magnetic buttons** | Three **Hero CTA buttons** (`View Projects`, `Download Resume`, `GitHub Profile`) | Desktop fine-pointer only (`(hover: hover) and (pointer: fine)` and `!reducedMotion`). Pointer offset smoothly pulls button up to **8 px max** (`transform: translate3d(dx, dy, 0)`), springing back cleanly on leave. |
| **4. Velocity tilt** | Center project card in `ProjectExplorer.svelte` | Pointer drag tracks horizontal velocity `vx`; active card follows drag offset, tilts around Z/Y proportional to clamped drag speed (`±7°` / `±10°`), then springs back and snaps cleanly to prev/current/next card on release. Arrow keys remain supported. |
| **5. Origin-aware menu** | `MobileMenu.svelte` (Navbar hamburger drawer) | Drawer uses `transform-origin` anchored at the hamburger button's corner and animates `transform: scale(...)` + `opacity` from the button outward (`320 ms`), collapsing right back into it on close / `Esc` / link click. |
| **6. Search expand** | Project search bar in `ProjectExplorer.svelte` | Compact by default (`w-44` on desktop, fits comfortably beside category pills), widens smoothly on focus/value (`w-80` via flex/transform transition — responsive full-width on narrow phones); **`Esc`** clears focus and collapses (keeps query or clears cleanly if empty; second `Esc` clears query). |
| **7. Skeleton handoff** | `SceneHost.svelte`, `ContributionGraph.svelte`, `ActivityFeed.svelte` | Exact same-dimension obsidian shimmer skeletons (`aspect`/`min-h` locked to prevent CLS) cross-fade via `opacity` (`350 ms`) into the mounted 3D scene (`HeroCore3D`, `TechConstellation3D`, `ContributionCity3D`), 2D graph, and live activity feed. |
| **8. Button to progress** | `ResumeButton.svelte` (Hero + Contact `Download Resume`) | Download triggers **immediately** via native `<a download="Aryan_Resume.pdf">` (zero artificial delay). Button morphs in parallel through a horizontal progress fill (`0 → 100%` over `550 ms`) into a checkmark tick icon + `"Downloaded"` state (~`750 ms` total, under `800 ms`), then resets gently. |
| **9. Liquid heart** | `LiquidHeart.svelte` (Footer heart) | Interactive button wrapping an SVG heart clipped to a rising crimson→ember liquid wave path animated with CSS/SVG `transform` when tapped (toggle fill / replay wave). **No fake like counter.** |
| **10. Hold to confirm** | *Skipped* | Reviewed every action on the portfolio (3D/2D toggle, search, category/tech/year filters, tab switches, copy email, resume download, liquid heart). None are destructive or irreversible, so hold-to-confirm would add friction with no safety value. |

---

## 7. Verification Plan (Step 2 Completion)

1. `npm run build` (outputs to `docs/` with `docs/.nojekyll`) and `npm run lint` + `astro check` — zero errors, zero console errors/warnings.
2. Responsive & keyboard audit at **360 px, 390 px, 768 px, and 1440 px**: zero horizontal scroll, zero clipped text (including pipeline diagrams), all interactive controls reachable via Tab/Enter/Esc/Arrows, visible focus rings.
3. Verify all 6 previously failing skill buttons (`Git`, `Anthropic API`, `Groq API`, `MinGW / GCC`, `C`, plus clear non-broken behavior for the 4 toolkit-only skills), dynamic footer year, zero `api.iconify.design` requests, lazy 3D mounting, 30 fps mobile background cap, and in-place `ContributionCity3D` updates (no destroy/rebuild on refresh).
4. Re-run mobile Lighthouse against rebuilt `docs/`, capture new 390 px and 1440 px screenshots, compare **before vs. after** table honestly (calling out anything that blocks 90+ if not yet met).

---

## 8. Decisions Locked In

1. **Homogenous npm URL:** `https://www.npmjs.com/package/@codexgamerz/homogenous` — added as an external link on the `Homogenous (v4.3.1)` card.
2. **4 Toolkit-Only Skills (`Verilog`, `LM Studio`, `Next.js`, `WebSockets`):** Remain visible in Tech Stack; clicking shows *"Used in my toolkit — no showcase card listed yet"* + *"Show all builds"* button instead of a broken *"No projects found"* error.
3. **Approval:** Approved by user to proceed on local branch `redesign`.
