# ⚡ Aryan (CODExGAMERZ) — Interactive 3D Portfolio

An interactive, obsidian-and-crimson **3D developer portfolio** built with **React 19, Three.js (WebGL), Tailwind CSS v4, and Vite 8**, featuring real-time GPU shader scenes, 3D data visualizations, and adaptive performance controls.

🔗 **Live:** [codexgamerz.github.io](https://codexgamerz.github.io)

---

## ✨ 3D Experience & Features

| Feature | Description |
|---|---|
| 🌌 **3D Horizon Wave Backdrop** | Custom GLSL wireframe terrain wave and deep-space ember motes reacting smoothly to scroll progress and pointer movement (`NeuralBackground3D`) |
| 🔮 **Interactive 3D Neural Core** | Drag-to-orbit faceted obsidian/crimson polyhedral core with gyroscopic rings and orbiting data nodes paired with an expanded 3D-tilted Creator ID Card (`HeroCore3D`) |
| 🎠 **3D Spatial Project Stage** | Curved 3D perspective carousel for all 23 builds with category filtering, instant search, drag/swipe, keyboard arrow navigation, and side-card selection (`ProjectStage3D`) |
| 🕸️ **3D Skill Constellation** | Fibonacci-sphere 3D node graph of languages, AI/DL frameworks, and infra tools — drag to spin and click any node to filter matching projects (`TechConstellation3D`) |
| 🏙️ **3D Contribution Voxel City** | Single-draw-call `InstancedMesh` 3D skyline of GitHub contributions with camera presets (`Isometric`, `Skyline`, `Top View`), raycast pillar inspection HUD, year switching, and a `3D City` / `2D Grid` toggle (`ContributionCity3D`) |
| 💻 **3D Interactive Terminal** | Tabbed (`profile`, `runtime`, `telemetry`) obsidian terminal with rAF-damped 3D tilt and dynamic live counters (`InteractiveTerminal`) |
| 📡 **3D Contact Beacon** | Pulsing wireframe globe and orbital signal rings framing the contact section (`ContactBeacon3D`) |
| ⚡ **Adaptive 3D / 2D Mode** | Navbar `3D On` / `2D` toggle persisted in `localStorage`, automatic `IntersectionObserver` loop pausing off-screen, device tier scaling, and full `prefers-reduced-motion` support |
| 📅 **Live GitHub Sync** | Auto-polling GitHub profile stats, recent public events timeline, and date-aligned contribution calendar with resilient multi-source fallbacks (`useGitHubData`) |

---

## 📂 Structure

```
CodexGamerz.github.io/
├── docs/                              ← Production-built assets (HTML, CSS, JS, PDF) served on GitHub Pages
├── public/                            ← Static public assets (avatar.png, Aryan_Resume.pdf, SVG maps)
├── src/
│   ├── components/
│   │   ├── Cards.jsx                  ← Multi-layer 3D tilt cards (ProjectCard, InterestCard)
│   │   ├── Icons.jsx                  ← Custom SVG icon components
│   │   ├── InteractiveTerminal.jsx    ← 3D-tilted tabbed developer terminal
│   │   ├── ProjectArchitecturePreview.jsx ← Embedded pipeline architecture diagrams for flagship builds
│   │   └── ProjectStage3D.jsx         ← 3D curved perspective project carousel
│   ├── data/
│   │   ├── githubFallback.js          ← Offline snapshot & fallback activity/contribution data
│   │   ├── projects.jsx               ← 23 project entries, benchmark metrics & category definitions
│   │   └── skills.jsx                 ← Tech stack categories, logos, marquee items, interests
│   ├── hooks/
│   │   ├── use3DTilt.js               ← rAF-damped 3D perspective tilt & dynamic glare hook
│   │   ├── useGitHubData.js           ← Live GitHub stats, events, and contributions polling
│   │   └── useIntersectionObserver.js ← Scroll-reveal observer with reduced-motion support
│   ├── three/
│   │   ├── ContactBeacon3D.jsx        ← Wireframe signal globe for the Contact section
│   │   ├── ContributionCity3D.jsx     ← InstancedMesh 3D contribution bar skyline + raycaster
│   │   ├── HeroCore3D.jsx             ← Interactive drag-to-orbit 3D Neural Core
│   │   ├── NeuralBackground3D.jsx     ← GLSL 3D horizon wave & ember dust shader backdrop
│   │   ├── TechConstellation3D.jsx    ← Projected 3D skill sphere & interactive node graph
│   │   ├── dispose.js                 ← WebGL capability detection, renderer setup & GPU disposal
│   │   └── usePerformanceTier.js      ← Device tiering, reduced-motion, and 3D/2D mode state
│   ├── App.jsx                        ← Application layout, lazy-loaded 3D scenes & section wiring
│   ├── index.css                      ← Tailwind CSS v4 @theme tokens, 3D depth layers & keyframes
│   └── main.jsx                       ← React DOM entry point
├── index.html                         ← Entry template & Google Fonts (Outfit, Inter, JetBrains Mono)
├── package.json                       ← Scripts and dependencies
├── vite.config.js                     ← Vite 8 config (builds to docs/ with vendor-three chunking)
└── README.md                          ← You are here
```

---

## 🚀 Sections

1. **Hero** — Headline (`AI Engineer & Systems Developer`), one-click **Download Resume (PDF)** & GitHub CTAs, live GitHub counters, frameless drag-to-orbit **3D Neural Core**, and expanded **Creator ID Card**
2. **About** — Interactive tabbed **3D Terminal** (`developer.js`, `runtime.json`, `telemetry.sh`) + dynamically computed build/AI/demo counters
3. **Projects & Builds** — Interactive **3D Spatial Stage** carousel defaulting to **Flagship (Top 6)** builds with live benchmark metrics and embedded pipeline architecture diagrams (expandable to all 23 builds via search/category filters)
4. **Tech Stack** — Toggleable **3D Skill Constellation** sphere (with category filter HUD) or **Categorized** view, plus quick-filter tech icons
5. **Contribution Graph** — Toggleable **3D Voxel Cityscape** and **2D Calendar Grid** with live hover inspection HUD and year selector
6. **Activity Timeline** — Live vertical timeline of recent public GitHub commits, stars, forks, and repo creations
7. **Research Interests** — Multi-layer 3D tilt cards highlighting core AI/ML and systems focus areas
8. **Contact** — 3D wireframe signal beacon backdrop, Email (`aryansinha1920@gmail.com`), LinkedIn, GitHub, one-click email copy, Resume download, and signature quote

---

## 🛠️ Tech Used

- **React 19** — Component architecture, hooks, `React.lazy` + `Suspense` code-splitting
- **Three.js (`^0.184.0`)** — Custom GLSL shaders, `InstancedMesh` rendering, `Raycaster` picking, and lifecycle/GPU resource management
- **Tailwind CSS v4** — `@theme` design tokens, glassmorphism, and responsive layout utilities
- **Vite 8** — Fast dev server with HMR and chunked production builds targeting `docs/`
- **Iconify (`@iconify/react`)** — Vector iconography alongside custom SVG icons

---

## 🧑‍💻 Local Development

```bash
npm install
npm run dev      # Start local Vite dev server
npm run lint     # Run ESLint
npm run build    # Build production bundle into docs/
```

---

## 📋 Projects Showcased

| # | Project | Type | Links |
|---|---------|------|-------|
| 1 | **Homogenous (v4.2.7)** — Enterprise-grade, local-first agentic CLI coding assistant uniting offline LLMs & 11 cloud inference engines with zero-leak AES-256-GCM security, 10 autonomous tools, 60 FPS streaming, and MCP v1.29 SDK | CLI / AI | [Repo](https://github.com/CODExGAMERZ/homogenous) |
| 2 | **LogicScope** — VS Code extension rendering real-time DSA recursion trees, Mermaid.js flowcharts, and UML class hierarchies | Dev Tool | [Repo](https://github.com/CODExGAMERZ/LogicScope) · [Demo](https://logicscope.vercel.app/) |
| 3 | **B.Tech-AI-Tutor-7B** — Fine-tuned academic study tutor built on top of Qwen-2.5-7B-Instruct, optimized for Colab training & local GGUF running | AI / ML | [Repo](https://github.com/CODExGAMERZ/B.Tech-AI-Tutor-7B) |
| 4 | **LinguistReport** — Advanced NLP linguistic text profiler and publication-quality Word (.docx) report generator | Dev Tool | [Repo](https://github.com/CODExGAMERZ/LinguistReport) |
| 5 | **scaffold-agent-skill** — Interactive CLI scaffolding utility to generate AI agent skills, plugins, and server stubs for Claude, OpenAI, and Gemini | Dev Tool / CLI | [Repo](https://github.com/CODExGAMERZ/create-agent-skill) |
| 6 | **DataMind AI** — Client-first Android app for research paper summarization and gamified stats sync using Jetpack Compose and Supabase | AI / ML | [Repo](https://github.com/CODExGAMERZ/DataMind-ai) |
| 7 | **SentinelRAG** — Local-first hybrid RAG CLI and Python engine indexing local Markdown/PDF files with LangGraph orchestration and Qdrant | AI / ML | [Repo](https://github.com/CODExGAMERZ/SentinelRAG) |
| 8 | **JarvisRAG** — Local-first RAG application with FastAPI backend, FAISS vector store, local embeddings, and a browser dashboard | AI / ML | [Repo](https://github.com/CODExGAMERZ/JarvisRAG) |
| 9 | **DataPrism** — Offline VS Code extension for dataset exploration & quality profiling | Dev Tool | [Repo](https://github.com/CODExGAMERZ/DataPrism) · [Demo](https://dataprismext.vercel.app/) |
| 10 | **ModelSight** — Local-first ML training monitor & VS Code dashboard | Dev Tool | [Repo](https://github.com/CODExGAMERZ/Model-Sight) · [Demo](https://modelsight.vercel.app/) |
| 11 | **Hybrid AI Chatbot** — Semantic memory + self-learning pipeline | AI / ML | [Repo](https://github.com/CODExGAMERZ/chatbot-ai) |
| 12 | **Code Autocomplete LLM** — Multilingual GPT decoder (Python/C/Java) with GPU support | AI / ML | [Repo](https://github.com/CODExGAMERZ/Code-AutoComplete-LLM) |
| 13 | **llm-advisor.dev** — LLM hardware compatibility calculator | Web App | [Repo](https://github.com/CODExGAMERZ/llm-advisor) · [Demo](https://llm-advisor-ai.vercel.app/) |
| 14 | **C-Code-Assistant** — Local AI-powered C programming IDE | Dev Tool | [Repo](https://github.com/CODExGAMERZ/C-Code-Assistant) |
| 15 | **Python-Code-Assistant** — Local AI-powered Python IDE | Dev Tool | [Repo](https://github.com/CODExGAMERZ/Python-Code-Assistant) |
| 16 | **KeyCode** — Custom VS Code fork built for Windows with local Ollama autocomplete | Dev Tool | [Repo](https://github.com/CODExGAMERZ/KeyCode) |
| 17 | **VoltC** — Native desktop C/C++ IDE built for Ubuntu Linux | Dev Tool | [Repo](https://github.com/CODExGAMERZ/VoltC) |
| 18 | **VoltC Showcase Website** — Obsidian glassmorphism landing page with in-browser IDE simulator | Web App | [Repo](https://github.com/CODExGAMERZ/VoltC-Website) · [Demo](https://volt-c.vercel.app/) |
| 19 | **Kryptonix** — Glassmorphism crypto dashboard | Web App | [Repo](https://github.com/CODExGAMERZ/crypto-website) · [Demo](https://kryptonix-tv.vercel.app/) |
| 20 | **FocusFlow** — Task stopwatch & analytics | Web App | [Repo](https://github.com/CODExGAMERZ/focusflow) · [Demo](https://focusflow-tv.vercel.app/) |
| 21 | **WebNotes** — Programming knowledge hub | Web App | [Repo](https://github.com/CODExGAMERZ/WebNotes) · [Demo](https://webynotes.netlify.app/) |
| 22 | **CineFinder** — Movie discovery engine | Web App | [Repo](https://github.com/CODExGAMERZ/Movie) |
| 23 | **QR Code Generator CLI** — CLI with wizard & preview | CLI | [Repo](https://github.com/CODExGAMERZ/QrCODE-GENRATOR) |

---

## 🔗 Connect

- **Email:** [aryansinha1920@gmail.com](mailto:aryansinha1920@gmail.com)
- **LinkedIn:** [linkedin.com/in/aryan-00b150242](https://www.linkedin.com/in/aryan-00b150242)
- **GitHub:** [github.com/CODExGAMERZ](https://github.com/CODExGAMERZ)
- **Instagram:** [instagram.com/aryannotsinha](https://www.instagram.com/aryannotsinha)

---

> *"I enjoy building systems that are efficient, understandable, and genuinely useful — whether it's a custom-trained LLM, a developer tool, or a responsive caching client."*
