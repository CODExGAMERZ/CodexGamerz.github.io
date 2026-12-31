# Requirements

System, dependency, browser, external service, and hosting requirements for **codexgamerz.github.io**.

## 1. Local Development & Build Environment

| Tool | Required | Tested Version | Notes |
|---|---|---|---|
| **Node.js** | `>=22.23.4` | `v24.16.0` | Required by `astro` (`^7.5.7`) and `@astrojs/svelte` (`^9.1.7`) engine fields |
| **npm** | `>=9.6.5` | `11.16.0` | Project ships `package-lock.json` (`pnpm >=7.1.0` is also supported by Astro) |

> **Tip:** Set `ASTRO_TELEMETRY_DISABLED=1` in CI or restricted environments where Astro cannot write telemetry configuration files.

## 2. Package Dependencies

### Runtime Dependency

| Package | Version | Purpose |
|---|---|---|
| `three` | `^0.184.0` | WebGL rendering, custom GLSL shaders, `InstancedMesh` contribution skyline, and `Raycaster` picking (split into `vendor-three` chunk) |

### Development Dependencies

| Package | Version | Purpose |
|---|---|---|
| `astro` | `^7.5.7` | Static site generator compiling HTML + hydrated islands to `docs/` |
| `@astrojs/svelte` | `^9.1.7` | Astro integration for Svelte 5 islands |
| `@astrojs/check` | `^0.9.12` | TypeScript and Astro template diagnostics |
| `svelte` | `^5.64.0` | Interactive UI islands |
| `svelte-check` | `^4.8.2` | Type checking for `.svelte` components |
| `typescript` | `^6.0.3` | Strict TypeScript compilation (`ES2022`, `astro/tsconfigs/strict`) |
| `tailwindcss` | `^4.3.1` | Utility-first styling and `@theme` design tokens |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind CSS v4 Vite integration |
| `vite` | `^8.0.12` | Bundler and dev/preview server used by Astro |
| `@iconify-json/mdi` | `^1.2.3` | Source dataset for build-time bundled Material Design Icons (`src/lib/icons.ts`) |
| `@types/three` | `^0.188.0` | TypeScript type definitions for Three.js |
| `eslint` | `^10.3.0` | JavaScript, TypeScript, and Svelte linting |
| `@eslint/js` | `^10.0.1` | Core ESLint recommended rules |
| `typescript-eslint` | `^8.79.0` | TypeScript ESLint parser and recommended rules |
| `eslint-plugin-svelte` | `^3.26.0` | Flat ESLint rules for Svelte 5 |
| `globals` | `^17.6.0` | Browser and Node.js global definitions for ESLint |

Install dependencies cleanly from the lockfile:

```bash
npm install
```

## 3. Browser Runtime Requirements

- **JavaScript:** ES2022-compatible browser (`vite.build.target: 'es2022'`).
- **WebGL:** WebGL2 or WebGL for the 3D scenes (`neuralBackground`, `heroCore`, `techConstellation`, `contributionCity`, `contactBeacon`). When WebGL is unavailable or turned off via the `3D / 2D` switch, the site falls back to 2D mode automatically.
- **Web APIs:** `IntersectionObserver`, `ResizeObserver`, `localStorage` (optional — gracefully ignored if blocked), and `prefers-reduced-motion`.
- **CSS features:** CSS custom properties, `backdrop-filter`, and the independent `translate` property (used by desktop magnetic CTAs).

## 4. External Runtime Services

All external requests happen client-side with offline fallbacks; none are required at build time:

| Service | Usage | Fallback |
|---|---|---|
| `https://github-contributions-api.jogruber.de/v4/CODExGAMERZ` | Contribution calendar data (cached up to 30 minutes in `localStorage`) | GitHub public events endpoint, then static `src/data/githubFallback.ts` snapshot |
| `https://api.github.com/users/CODExGAMERZ` | Public repository, follower, and following counters | Default values in `src/data/site.ts` (`DEFAULT_GIT_STATS`) |
| `https://api.github.com/users/CODExGAMERZ/events/public?per_page=30` | Recent public activity timeline (supplemented by `/repos?sort=pushed&per_page=8`) | `DEFAULT_ACTIVITIES` snapshot in `src/data/githubFallback.ts` |
| Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) | `Inter`, `Outfit`, and `JetBrains Mono` loaded non-blocking with `display=swap` | System sans/mono fallback stack |

No API keys, secrets, or `.env` files are required to build or run this project.

## 5. Static Hosting Requirements (GitHub Pages)

- Build output directory: `docs/` (configured in `astro.config.mjs` with `output: 'static'` and `build.assets: '_astro'`).
- **`public/.nojekyll`** must remain present so GitHub Pages copies it to `docs/.nojekyll` and serves the `docs/_astro/` asset folder instead of dropping underscore-prefixed paths.
- **`public/robots.txt`** is copied to `docs/robots.txt`.
- Never edit files inside `docs/` by hand — regenerate them with `npm run build`.

## 6. Available Commands

```bash
npm run dev      # Start local Astro dev server
npm run check    # Run astro check across Astro, TypeScript, and Svelte files
npm run lint     # Run ESLint across JS, TS, and Svelte files
npm run build    # Build production static site into docs/
npm run preview  # Preview the built site locally
```
