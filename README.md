# Aryan (CODExGAMERZ) — Interactive 3D Portfolio

An obsidian-and-crimson **3D developer portfolio** built with **Astro 7, Svelte 5 islands, TypeScript, Tailwind CSS v4, and modular Three.js**. Static HTML renders immediately for content and SEO while interactive sections hydrate lazily and GPU scenes mount only when near the viewport.

**Live:** [codexgamerz.github.io](https://codexgamerz.github.io)

---

## Features

| Feature | Description |
|---|---|
| **3D Horizon Wave Backdrop** | Custom GLSL wireframe terrain wave and deep-space ember motes reacting smoothly to scroll progress and pointer movement, capped at 30 fps on phones (`src/three/neuralBackground.ts`) |
| **Interactive 3D Neural Core** | Drag-to-orbit faceted obsidian/crimson polyhedral core with gyroscopic rings and orbiting data nodes paired with the 3D-tilted Creator ID Card (`src/three/heroCore.ts`) |
| **3D Spatial Project Stage** | Curved 3D perspective carousel for all 23 builds with category filters, expanding search (Esc collapses), velocity-tilt drag & snap, keyboard arrow navigation, and side-card selection (`src/islands/ProjectExplorer.svelte`) |
| **3D Skill Constellation** | Fibonacci-sphere 3D node graph of languages, AI/DL frameworks, and infra tools with a radial spotlight stage, orbital rings, category filter HUD, and click-to-filter navigation (`src/three/techConstellation.ts`) |
| **3D Contribution Voxel City** | Single-draw-call `InstancedMesh` 3D skyline of GitHub contributions updated **in place** without rebuilding the scene, camera presets (`Isometric`, `Skyline`, `Top View`), raycast pillar inspection, year switching, and a `3D City` / `2D Grid` toggle (`src/three/contributionCity.ts`) |
| **Interactive Terminal** | Tabbed (`profile`, `runtime`, `telemetry`) obsidian terminal with rAF-damped 3D tilt and dynamic live counters (`src/islands/InteractiveTerminal.svelte`) |
| **3D Contact Beacon** | Pulsing wireframe globe and orbital signal rings framing the contact section (`src/three/contactBeacon.ts`) |
| **Adaptive 3D / 2D Toggle** | Navbar squash-animated switch persisted in `localStorage`, automatic WebGL fallback, off-screen `IntersectionObserver` pausing, device tier scaling, and `prefers-reduced-motion` support |
| **Zero-Runtime Icon Bundling** | Material Design Icons from `@iconify-json/mdi` and custom project SVGs bundled at build time (`src/lib/icons.ts`, `src/lib/projectIcons.ts`) — zero runtime Iconify API fetches |
| **Live GitHub Sync** | Shared store with a 30-minute refresh TTL and `localStorage` caching for GitHub stats, activity events, and contributions with offline snapshot fallbacks (`src/lib/githubData.ts`) |
| **Micro-Interactions** | Tap-pill glide highlights across nav/tabs/filters, desktop-only magnetic Hero CTAs (8 px max pull), origin-aware mobile menu, skeleton-to-scene cross-fade, resume download progress fill, and a liquid-wave footer heart |

---

## Structure

```text
CodexGamerz.github.io/
├── docs/                              # Generated static build served by GitHub Pages (do not edit manually)
├── public/                            # Static assets copied verbatim to docs/
│   ├── .nojekyll                      # Prevents GitHub Pages from ignoring docs/_astro/
│   ├── Aryan_Resume.pdf               # Downloadable resume PDF
│   ├── avatar.png                     # Avatar & favicon image
│   └── robots.txt                     # Crawler directives
├── src/
│   ├── components/                    # Static Astro section & icon components
│   │   ├── About.astro
│   │   ├── Activity.astro
│   │   ├── Contact.astro
│   │   ├── ContributionSection.astro
│   │   ├── Footer.astro
│   │   ├── Hero.astro
│   │   ├── Icon.astro
│   │   ├── Interests.astro
│   │   ├── Marquee.astro
│   │   ├── Navbar.astro
│   │   ├── ProjectIcon.astro
│   │   ├── Projects.astro
│   │   ├── SvelteIcon.svelte
│   │   ├── SvelteProjectIcon.svelte
│   │   └── TechStack.astro
│   ├── data/                          # Typed content, projects, skills, and offline GitHub snapshot
│   │   ├── githubFallback.ts
│   │   ├── projects.ts
│   │   ├── site.ts
│   │   └── skills.ts
│   ├── islands/                       # Lazily hydrated Svelte 5 interactive islands
│   │   ├── ActivityFeed.svelte
│   │   ├── ContactBeaconHost.svelte
│   │   ├── ContributionGraph.svelte
│   │   ├── CopyEmailButton.svelte
│   │   ├── HeroBackdrop.svelte
│   │   ├── HeroCoreHost.svelte
│   │   ├── HeroStats.svelte
│   │   ├── HeroTyping.svelte
│   │   ├── InteractiveTerminal.svelte
│   │   ├── LiquidHeart.svelte
│   │   ├── MobileMenu.svelte
│   │   ├── ModeToggle.svelte
│   │   ├── NavPill.svelte
│   │   ├── ProjectExplorer.svelte
│   │   ├── ResumeButton.svelte
│   │   ├── TechStackExplorer.svelte
│   │   └── Toast.svelte
│   ├── layouts/
│   │   └── BaseLayout.astro           # HTML shell, non-blocking Google Fonts, scroll-reveal observer
│   ├── lib/                           # Shared stores, icons, and motion utilities
│   │   ├── githubData.ts
│   │   ├── icons.ts
│   │   ├── motion.ts
│   │   ├── perfTier.ts
│   │   └── projectIcons.ts
│   ├── pages/
│   │   └── index.astro                # Main landing page wiring all sections and islands
│   ├── styles/
│   │   └── global.css                 # Tailwind CSS v4 @theme tokens, buttons, and keyframes
│   └── three/                         # Modular Three.js scenes with mount() / dispose()
│       ├── contactBeacon.ts
│       ├── contributionCity.ts
│       ├── dispose.ts
│       ├── heroCore.ts
│       ├── mountWhenNear.ts
│       ├── neuralBackground.ts
│       └── techConstellation.ts
├── astro.config.mjs                   # Astro static config outputting to docs/ (_astro/)
├── eslint.config.js                   # ESLint flat config (JS, TS, Svelte)
├── package.json                       # Scripts and dependencies
├── REQUIREMENTS.md                    # Node, dependency, browser, API, and hosting requirements
├── svelte.config.js                   # Svelte preprocessor config
├── tsconfig.json                      # Strict TypeScript config
└── README.md                          # You are here
```

---

## Sections

1. **Hero** — Static-first headline, typing subtitle, magnetic CTAs (**View Projects**, **Download Resume**, **GitHub Profile**), live GitHub counters, drag-to-orbit **3D Neural Core**, and Creator ID Card
2. **About** — Tabbed interactive terminal (`developer.js`, `runtime.json`, `telemetry.sh`) paired with computed portfolio stats
3. **Projects & Builds** — 3D spatial carousel defaulting to **Flagship (Top 6)** with benchmarks and embedded pipeline diagrams, expandable to all **23** builds via category tabs or search
4. **Tech Stack** — Toggleable **3D Skill Constellation** sphere (with category filter HUD) or **Categorized** grid, plus quick-filter logo strip
5. **Contribution Graph** — Toggleable **3D Voxel City** (`Isometric`, `Skyline`, `Top View`) and **2D Calendar Grid** with year tabs and live hover inspection
6. **Latest Activity** — Timeline of recent public GitHub commits, stars, forks, and repository updates
7. **Research Interests** — 3D-tilted cards covering core AI/ML and systems areas
8. **Contact** — Wireframe signal beacon backdrop, Email, LinkedIn, GitHub, one-click email copy, Resume download, Instagram link, and signature quote

---

## Tech Stack

- **Astro 7 (`^7.5.7`)** — Static HTML generation with partial island hydration (`client:idle`, `client:visible`)
- **Svelte 5 (`^5.64.0`)** — Lightweight reactive islands for interactive UI
- **TypeScript (`^6.0.3`)** — Strict typed data modules, stores, and scene lifecycles
- **Three.js (`^0.184.0`)** — GLSL shaders, `InstancedMesh`, `Raycaster`, lazy near-viewport mounting, and full GPU disposal
- **Tailwind CSS v4 (`^4.3.1`)** — `@theme` obsidian-and-crimson tokens and responsive layout utilities
- **Bundled Icons (`@iconify-json/mdi`)** — Inlined SVGs compiled at build time alongside custom project icons

---

## Local Development

See [REQUIREMENTS.md](./REQUIREMENTS.md) for Node.js, package, browser, and hosting requirements.

```bash
npm install
npm run dev      # Start local Astro dev server
npm run check    # Run Astro, TypeScript, and Svelte checks
npm run lint     # Run ESLint
npm run build    # Build production static bundle into docs/
npm run preview  # Preview the production build locally
```

---

## Projects Showcased

| # | Project | Type | Links |
|---|---------|------|-------|
| 1 | **Homogenous (v4.3.1)** — Local-first agentic CLI coding assistant running across 2 local and 8 cloud inference engines with MCP, 4 function-call parsers, 11 workspace tools, and AES-256-GCM security | CLI | [Repo](https://github.com/CODExGAMERZ/homogenous) · [npm](https://www.npmjs.com/package/@codexgamerz/homogenous) |
| 2 | **Code Autocomplete LLM** — Decoder-only GPT-style autoregressive Transformer (33.6M params) trained from scratch on 402M tokens of Python, C, and Java with KV-cached inference and an 8K BPE tokenizer | AI / ML | [Repo](https://github.com/CODExGAMERZ/Code-AutoComplete-LLM) |
| 3 | **SentinelRAG** — Privacy-first local hybrid RAG CLI & engine fusing Qdrant vector similarity with SQLite eigenvector graph-centrality ranking (RRF) and LangGraph | AI / ML | [Repo](https://github.com/CODExGAMERZ/SentinelRAG) |
| 4 | **LogicScope** — Offline VS Code extension converting Python and JavaScript into live Mermaid.js flowcharts, UML class hierarchies, and recursion trees via Tree-sitter WASM | Dev Tool | [Repo](https://github.com/CODExGAMERZ/LogicScope) · [Demo](https://logicscope.vercel.app/) |
| 5 | **B.Tech-AI-Tutor-7B** — Fine-tuned Qwen-2.5-7B-Instruct study tutor trained across 19 public datasets with MinHash deduplication, 3-phase SFT + DPO, and Q3–Q5 GGUF export | AI / ML | [Repo](https://github.com/CODExGAMERZ/B.Tech-AI-Tutor-7B) |
| 6 | **KeyCode** — Custom Windows fork of VS Code (`Code - OSS`) with Fill-in-the-Middle (FIM) Ollama autocomplete, 300 ms debounce, and request cancellation | Dev Tool | [Repo](https://github.com/CODExGAMERZ/KeyCode) |
| 7 | **JarvisRAG** — Local-first RAG platform with FastAPI, SHA-256 incremental indexing, top-4 FAISS chunk retrieval, 13 REST endpoints, and a 4-page UI | AI / ML | [Repo](https://github.com/CODExGAMERZ/JarvisRAG) |
| 8 | **VoltC** — Native Ubuntu desktop C/C++ IDE built with FastAPI, Monaco Editor, and PyWebView with plain-English GCC errors, PTY terminal, and stack visualizer | Dev Tool | [Repo](https://github.com/CODExGAMERZ/VoltC) |
| 9 | **LinguistReport** — NLP linguistic profiling suite extracting stylometric, readability, and sentiment metrics from Excel datasets into Word (`.docx`) reports | Dev Tool | [Repo](https://github.com/CODExGAMERZ/LinguistReport) |
| 10 | **DataMind AI** — Client-first Android app built with Jetpack Compose for research paper summaries, dataset EDA profiling, and interview prep | AI / ML | [Repo](https://github.com/CODExGAMERZ/DataMind-ai) |
| 11 | **scaffold-agent-skill** — Multi-platform CLI scaffolding utility generating AI agent skills, plugins, and server stubs for Claude Code, OpenAI Custom GPTs, OpenClaw, and Google ADK | CLI | [Repo](https://github.com/CODExGAMERZ/create-agent-skill) |
| 12 | **DataPrism** — Offline VS Code extension for CSV/JSON exploration, correlation heatmaps, IQR outlier detection, and data cleanliness grading | Dev Tool | [Repo](https://github.com/CODExGAMERZ/DataPrism) · [Demo](https://dataprismext.vercel.app/) |
| 13 | **ModelSight** — Local-first VS Code extension for real-time ML training telemetry and offline runtime crash explanations | Dev Tool | [Repo](https://github.com/CODExGAMERZ/Model-Sight) · [Demo](https://modelsight.vercel.app/) |
| 14 | **Hybrid AI Chatbot** — Conversational assistant combining FAISS semantic memory, local KB intent routing, and self-learning LLM fallback | AI / ML | [Repo](https://github.com/CODExGAMERZ/chatbot-ai) |
| 15 | **llm-advisor.dev** — Hardware & VRAM estimator for running local LLMs across consumer GPUs, multi-GPU servers, and Apple Silicon | Web App | [Repo](https://github.com/CODExGAMERZ/llm-advisor) · [Demo](https://llm-advisor-ai.vercel.app/) |
| 16 | **C-Code-Assistant** — Offline Ollama-powered C assistant with completion, static debugging, and sandboxed GCC compile-and-run | Dev Tool | [Repo](https://github.com/CODExGAMERZ/C-Code-Assistant) |
| 17 | **Python-Code-Assistant** — Local AI-powered Python IDE integrating Ollama completions, `flake8`/`py_compile` gutter linting, and execution | Dev Tool | [Repo](https://github.com/CODExGAMERZ/Python-Code-Assistant) |
| 18 | **VoltC Showcase Website** — Obsidian glassmorphic product site featuring an in-browser Monaco C IDE simulator | Web App | [Repo](https://github.com/CODExGAMERZ/VoltC-Website) · [Demo](https://volt-c.vercel.app/) |
| 19 | **Kryptonix** — Dark-first crypto analytics dashboard with TradingView charts, dual-layer 5-minute `localStorage` caching, and fallbacks | Web App | [Repo](https://github.com/CODExGAMERZ/crypto-website) · [Demo](https://kryptonix-tv.vercel.app/) |
| 20 | **FocusFlow** — Lightweight concurrent task stopwatch and productivity tracker with instant `localStorage` persistence | Web App | [Repo](https://github.com/CODExGAMERZ/focusflow) · [Demo](https://focusflow-tv.vercel.app/) |
| 21 | **WebNotes** — Interactive markdown study hub with syntax highlighting across 24 languages and print-to-PDF export | Web App | [Repo](https://github.com/CODExGAMERZ/WebNotes) · [Demo](https://webynotes.netlify.app/) |
| 22 | **CineFinder** — Glassmorphic movie discovery client powered by OMDb with cast lineups, ratings, and skeleton loaders | Web App | [Repo](https://github.com/CODExGAMERZ/Movie) |
| 23 | **QR Code Generator CLI** — Interactive Python CLI utility to customize, generate, and preview ASCII QR codes in the terminal | CLI | [Repo](https://github.com/CODExGAMERZ/QrCODE-GENRATOR) |

---

## Connect

- **Email:** [aryansinha1920@gmail.com](mailto:aryansinha1920@gmail.com)
- **LinkedIn:** [linkedin.com/in/aryan-00b150242](https://www.linkedin.com/in/aryan-00b150242)
- **GitHub:** [github.com/CODExGAMERZ](https://github.com/CODExGAMERZ)
- **Instagram:** [instagram.com/aryannotsinha](https://www.instagram.com/aryannotsinha)

---

> *"I enjoy building systems that are efficient, understandable, and genuinely useful — whether it's a custom-trained LLM, a developer tool, or a responsive caching client."*
