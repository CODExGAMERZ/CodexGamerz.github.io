import type { ProjectIconKey } from '../lib/projectIcons';

export type ProjectCategoryId = 'flagship' | 'all' | 'ai' | 'devtool' | 'web' | 'cli';

export interface ProjectLink {
  label: string;
  href: string;
  id: string;
  isDemo?: boolean;
  icon?: 'github' | 'demo' | 'npm';
}

export interface ProjectDiagram {
  caption: string;
  nodes: readonly { label: string; sub: string }[];
}

export interface Project {
  icon: ProjectIconKey;
  title: string;
  category: Exclude<ProjectCategoryId, 'flagship' | 'all'>;
  categories?: readonly ProjectCategoryId[];
  metrics?: readonly string[];
  diagram?: keyof typeof ARCHITECTURE_DIAGRAMS;
  desc: string;
  features: readonly string[];
  tags: readonly string[];
  links: readonly ProjectLink[];
}

export const PROJECT_CATEGORIES: readonly { id: ProjectCategoryId; label: string }[] = [
  { id: 'flagship', label: 'Flagship (Top 6)' },
  { id: 'all', label: 'All Builds (23)' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'devtool', label: 'Developer Tools' },
  { id: 'web', label: 'Web Apps' },
  { id: 'cli', label: 'CLI & Utilities' },
];

export const ARCHITECTURE_DIAGRAMS: Record<string, ProjectDiagram> = {
  homogenous: {
    caption: 'Agentic CLI Pipeline · 4 Parsers · 11 Tools',
    nodes: [
      { label: 'Ink TUI', sub: '60 FPS' },
      { label: '4-Format Parser', sub: 'XML / JSON' },
      { label: 'AES-256 Vault', sub: '11 Tools + MCP' },
      { label: '10 Providers', sub: 'Local & Cloud' },
    ],
  },
  autocomplete: {
    caption: '33.6M Decoder-Only Transformer Architecture',
    nodes: [
      { label: '402M Tokens', sub: 'Py / C / Java' },
      { label: '8K BPE', sub: 'Custom Vocab' },
      { label: '8-Layer GPT', sub: 'KV-Cached' },
      { label: 'IDE Inline', sub: 'Low Latency' },
    ],
  },
  sentinelrag: {
    caption: 'Local Hybrid Retrieval + LangGraph Loop',
    nodes: [
      { label: '500ms Watcher', sub: 'Obsidian MD' },
      { label: 'Qdrant + SQLite', sub: 'Vector + Graph' },
      { label: 'RRF Fusion', sub: 'Ranked Context' },
      { label: 'LangGraph', sub: 'Local Ollama' },
    ],
  },
  logicscope: {
    caption: 'Offline AST-to-Diagram Engine (WASM)',
    nodes: [
      { label: 'Live Editor', sub: 'Py / JS' },
      { label: 'Tree-sitter', sub: 'WASM Parser' },
      { label: 'AST Analyzer', sub: 'Call & Class' },
      { label: '3 Live Views', sub: 'Flow / UML / Tree' },
    ],
  },
  aitutor: {
    caption: '5-Layer Alignment & 4GB Quantization',
    nodes: [
      { label: '19 Datasets', sub: 'MinHash Dedup' },
      { label: 'Unsloth SFT', sub: '480K Samples' },
      { label: '3-Phase DPO', sub: '15K Pairs' },
      { label: 'GGUF Q3–Q5', sub: '4 GB VRAM' },
    ],
  },
  keycode: {
    caption: 'Zero-Cloud Fill-in-the-Middle IDE Loop',
    nodes: [
      { label: 'Code-OSS', sub: 'Cursor Context' },
      { label: '300ms Gate', sub: 'Cancel Stale' },
      { label: 'FIM Builder', sub: 'Qwen / DeepSeek' },
      { label: 'Local Ollama', sub: 'Ghost Text' },
    ],
  },
  jarvisrag: {
    caption: 'SHA-256 Incremental FAISS Pipeline',
    nodes: [
      { label: 'SHA-256 Sync', sub: 'Skip Unchanged' },
      { label: 'FAISS Index', sub: 'Top-4 Chunks' },
      { label: '13 Endpoints', sub: 'FastAPI' },
      { label: '4-Page UI', sub: 'MathJax + Cite' },
    ],
  },
  voltc: {
    caption: 'Integrated Native C/C++ Compile-Debug Loop',
    nodes: [
      { label: 'Monaco + LSP', sub: 'clangd' },
      { label: 'GCC Runner', sub: 'Plain-English' },
      { label: 'PTY Terminal', sub: 'FastAPI' },
      { label: 'Stack View', sub: 'Live Memory' },
    ],
  },
};

export const PROJECTS: readonly Project[] = [
  {
    icon: 'terminal',
    title: 'Homogenous (v4.3.1)',
    category: 'cli',
    categories: ['flagship', 'cli', 'ai', 'devtool'],
    metrics: ['2,200+ npm downloads', '10 Providers', '130+ Tests'],
    diagram: 'homogenous',
    desc: 'Open-source, local-first agentic CLI coding assistant shipped to npm — running across 2 local and 8 cloud inference engines with MCP, 4 function-call parsers, 11 workspace tools, and zero-leak AES-256-GCM security.',
    features: [
      'Agent loop parses 4 function-call formats (Groq/Llama, Anthropic XML, OpenAI/Ollama, Markdown JSON) across 11 workspace tools and sub-agents in a token budget',
      'Enterprise security: machine-bound AES-256-GCM encryption, symlink containment, execFileDirect isolation, and SSRF defense backed by 130+ test cases',
      'Reactive 60 FPS Ink TUI with AST-memoized streaming, multi-phase Tab autocomplete, and non-blocking navigation',
    ],
    tags: ['TypeScript 5', 'Node.js 20+', 'React (Ink)', 'MCP SDK', 'Ollama', 'AES-256-GCM'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/homogenous', id: 'link-homogenous', icon: 'github' },
      {
        label: 'npm Package',
        href: 'https://www.npmjs.com/package/@codexgamerz/homogenous',
        id: 'link-homogenous-npm',
        isDemo: true,
        icon: 'npm',
      },
    ],
  },
  {
    icon: 'mind',
    title: 'Code Autocomplete LLM',
    category: 'ai',
    categories: ['flagship', 'ai'],
    metrics: ['33.6M Params', '402M Tokens', '8K BPE'],
    diagram: 'autocomplete',
    desc: 'A decoder-only GPT-style autoregressive Transformer trained from scratch on 402M tokens of Python, C, and Java codebases with KV-cached inference and a custom 8K BPE tokenizer in PyTorch.',
    features: [
      'Trained a 33.6M-parameter 8-layer Transformer from scratch across 402M cleaned Python, C, and Java tokens',
      'Custom 8K BPE tokenizer, causal self-attention, KV-cached inference, and GPU-accelerated training pipeline',
      'Built for low-latency local IDE integration and Colab/Kaggle reproducibility',
    ],
    tags: ['PyTorch', 'Transformers', 'BPE Tokenizer', 'KV-Cache', 'Deep Learning'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Code-AutoComplete-LLM', id: 'link-autocomplete', icon: 'github' },
    ],
  },
  {
    icon: 'shield',
    title: 'SentinelRAG',
    category: 'ai',
    categories: ['flagship', 'ai', 'cli'],
    metrics: ['500 ms Sync', 'RRF Hybrid', '20+ Tests'],
    diagram: 'sentinelrag',
    desc: 'Privacy-first local hybrid RAG CLI & engine turning local files and Obsidian vaults into a real-time query engine with Qdrant vector + SQLite graph-centrality ranking fusion (RRF).',
    features: [
      'Eliminated manual re-indexing with a 500 ms debounced Watchdog watcher syncing edits, renames, and deletions',
      'Fuses Qdrant vector similarity with SQLite eigenvector graph-centrality via Reciprocal Rank Fusion (RRF)',
      'Adapts LangGraph agent workflows across 3 hardware tiers with grounded local Ollama synthesis and 20+ tests',
    ],
    tags: ['Python', 'LangGraph', 'Qdrant', 'Ollama', 'RRF', 'SQLite'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/SentinelRAG', id: 'link-sentinelrag', icon: 'github' },
    ],
  },
  {
    icon: 'codescope',
    title: 'LogicScope',
    category: 'devtool',
    categories: ['flagship', 'devtool'],
    metrics: ['2 Languages', '3 Live Views', '100% Offline'],
    diagram: 'logicscope',
    desc: 'Real-time DSA & OOP visualizer VS Code extension converting Python and JavaScript into 3 live visualizations (flowcharts, UML class hierarchies, and recursion trees) offline via Tree-sitter WASM.',
    features: [
      'Converts Python & JavaScript source into Mermaid.js flowcharts, UML class hierarchies, and recursion trees as you type',
      '100% offline local AST parsing powered by WebAssembly Tree-sitter compilers',
      'Configurable Auto/Manual/Snapshot update modes and optional BYOK AI explanations',
    ],
    tags: ['VS Code Extension', 'TypeScript', 'WebAssembly', 'Tree-sitter', 'Mermaid.js'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/LogicScope', id: 'link-logicscope', icon: 'github' },
      { label: 'Live Demo', href: 'https://logicscope.vercel.app/', id: 'link-logicscope-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'brain',
    title: 'B.Tech-AI-Tutor-7B',
    category: 'ai',
    categories: ['flagship', 'ai'],
    metrics: ['19 Datasets', 'SFT + DPO', '4 GB VRAM'],
    diagram: 'aitutor',
    desc: 'Fine-tuned Qwen-2.5-7B-Instruct academic study tutor for CS & AI/ML students, assembled from 19 public datasets with MinHash deduplication, 3-phase SFT + DPO, and Q3–Q5 GGUF export.',
    features: [
      'Assembled a 5-layer training pipeline across 19 public datasets (~480K SFT + 15K DPO pairs) with MinHash deduplication',
      'Executed 3-phase Supervised Fine-Tuning (SFT) and Direct Preference Optimization (DPO) in Unsloth',
      'Exported Q3–Q5 GGUF quantizations targeting smooth local inference on 4 GB VRAM consumer laptops',
    ],
    tags: ['PyTorch', 'Qwen-2.5', 'Unsloth', 'SFT / DPO', 'GGUF', 'Ollama'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/B.Tech-AI-Tutor-7B', id: 'link-btech-ai-tutor', icon: 'github' },
    ],
  },
  {
    icon: 'keycode',
    title: 'KeyCode',
    category: 'devtool',
    categories: ['flagship', 'devtool', 'ai'],
    metrics: ['300 ms FIM', 'Code-OSS Fork', 'Local Ollama'],
    diagram: 'keycode',
    desc: 'Custom high-performance Windows fork of VS Code (Code - OSS) engineered into a private, on-device AI IDE with Fill-in-the-Middle (FIM) Ollama autocomplete, 300 ms debounce, and request cancellation.',
    features: [
      'Built-in Ollama Autocomplete extension delivering zero-config offline inline completions',
      'Intelligent Fill-in-the-Middle (FIM) prompt builder tuned for Qwen and DeepSeek coder models',
      '300 ms debounced pipeline with in-flight request cancellation and status-bar model switcher',
    ],
    tags: ['TypeScript', 'Electron', 'VS Code Fork', 'Ollama', 'FIM', 'Local AI'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/KeyCode', id: 'link-keycode', icon: 'github' },
    ],
  },
  {
    icon: 'jarvis',
    title: 'JarvisRAG',
    category: 'ai',
    categories: ['ai'],
    metrics: ['13 Endpoints', 'Top-4 FAISS', 'SHA-256 Sync'],
    diagram: 'jarvisrag',
    desc: 'Local-first Retrieval-Augmented Generation platform with a FastAPI backend, SHA-256 incremental indexing to skip unchanged files, top-4 FAISS chunk retrieval, 13 REST endpoints, and a 4-page UI.',
    features: [
      'Eliminated redundant re-embedding of unchanged documents using SHA-256 content checks',
      'Serves grounded answers from the top 4 FAISS chunks across 13 REST endpoints and a 4-page console UI',
      'Includes MathJax LaTeX rendering, cosine similarity telemetry, and drag-and-drop ingestion',
    ],
    tags: ['FastAPI', 'FAISS', 'Gemini API', 'Python', 'Tailwind CSS'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/JarvisRAG', id: 'link-jarvisrag', icon: 'github' },
    ],
  },
  {
    icon: 'volt',
    title: 'VoltC',
    category: 'devtool',
    categories: ['devtool'],
    metrics: ['3 Core Tools', 'clangd LSP', 'FastAPI + Monaco'],
    diagram: 'voltc',
    desc: 'Native Ubuntu desktop C/C++ IDE built with FastAPI, Monaco Editor, and PyWebView — translating GCC errors into plain English inline alongside a persistent PTY terminal and stack visualizer.',
    features: [
      '3 integrated tools: plain-English GCC error rewriter, live persistent PTY terminal, and stack memory visualizer',
      'Built-in Git panel, clangd LSP diagnostics, and AI Debug Assistant in VoltC v2',
      'Zero-configuration local compilation gates and sub-process management',
    ],
    tags: ['FastAPI', 'Monaco', 'Python', 'C/C++', 'clangd LSP', 'PyWebView'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/VoltC', id: 'link-voltc-repo', icon: 'github' },
    ],
  },
  {
    icon: 'report',
    title: 'LinguistReport',
    category: 'devtool',
    desc: 'Unified NLP linguistic profiling suite in Python that extracts stylometric, readability, and sentiment metrics from Excel datasets and compiles executive Microsoft Word (.docx) reports.',
    features: [
      'Computes lexical diversity, Flesch/Gunning Fog readability, VADER sentiment, and NRCLex emotion profiles',
      'Automates styled Word (.docx) report generation with KPI callouts, tables, and pagination',
      'Generates comparative Matplotlib emotion and readability charts embedded directly into reports',
    ],
    tags: ['Python', 'NLP', 'Pandas', 'Matplotlib', 'python-docx', 'NLTK'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/LinguistReport', id: 'link-linguist-report', icon: 'github' },
    ],
  },
  {
    icon: 'brain',
    title: 'DataMind AI',
    category: 'ai',
    desc: 'Client-first Android platform built with Jetpack Compose for AI research paper summaries, automated dataset EDA profiling, and interactive coding/interview preparation.',
    features: [
      'Direct Gemini SDK integration with private BYOG key storage on-device',
      'Automated research paper summarization (ELI12, MCQs) and dataset EDA visualizations',
      'Material 3 Jetpack Compose UI with SharedPreferences caching and Supabase telemetry sync',
    ],
    tags: ['Android', 'Kotlin', 'Jetpack Compose', 'Gemini API', 'Supabase'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/DataMind-ai', id: 'link-datamindai', icon: 'github' },
    ],
  },
  {
    icon: 'scaffold',
    title: 'scaffold-agent-skill',
    category: 'cli',
    desc: 'Multi-platform CLI scaffolding utility generating AI agent skills, plugins, and server stubs simultaneously for Claude Code, OpenAI Custom GPTs, OpenClaw, and Google ADK.',
    features: [
      'Emits structured manifests and stubs for 4 agent ecosystems from a single interactive specification',
      'Built-in path-traversal guards, safe escaping, ID collision resolution, and overwrite protection',
      'Includes automated smoke test suites for generated agent templates',
    ],
    tags: ['Node.js', 'CLI', 'Claude Code', 'OpenAI', 'Gemini', 'Security'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/create-agent-skill', id: 'link-scaffoldagentskill', icon: 'github' },
    ],
  },
  {
    icon: 'prism',
    title: 'DataPrism',
    category: 'devtool',
    desc: '100% offline VS Code extension for instant CSV/JSON dataset exploration, correlation heatmaps, IQR outlier detection, and automated data cleanliness grading.',
    features: [
      'Sortable grid preview, correlation heatmaps, and a 0–100 cleanliness audit score',
      'TypeScript math engine for descriptive statistics, IQR outliers, and type consistency checks',
      'Zero-config UTF-8/Latin-1 CSV parsing and automatic nested JSON flattening',
    ],
    tags: ['VS Code Extension', 'TypeScript', 'React', 'Vite', 'EDA'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/DataPrism', id: 'link-dataprism', icon: 'github' },
      { label: 'Live Demo', href: 'https://dataprismext.vercel.app/', id: 'link-dataprism-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'sight',
    title: 'ModelSight',
    category: 'devtool',
    desc: 'Local-first VS Code extension acting as a real-time ML training telemetry monitor and offline runtime crash explainer for PyTorch, Keras, and Jupyter workflows.',
    features: [
      'Live loss, accuracy, and RAM/GPU telemetry charts inside VS Code',
      'Offline stack-trace decoder turning common training crashes into actionable fix checklists',
      'Zero-config drop-in support for PyTorch, Keras, and Jupyter Notebooks',
    ],
    tags: ['VS Code Extension', 'Python', 'JavaScript', 'Telemetry'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Model-Sight', id: 'link-modelsight', icon: 'github' },
      { label: 'Live Demo', href: 'https://modelsight.vercel.app/', id: 'link-modelsight-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'chatbot',
    title: 'Hybrid AI Chatbot',
    category: 'ai',
    desc: 'Production-oriented conversational assistant combining FAISS semantic memory, local KB intent routing, and self-learning LLM teacher fallback to minimize external API cost.',
    features: [
      'Tiered pipeline: FAISS Semantic Memory → Local KB → Intent Classifier → LLM Fallback',
      'Self-improving feedback loop clustering unanswered queries for local retraining',
      'Hybrid edge/cloud design reducing external inference calls',
    ],
    tags: ['Python', 'TensorFlow', 'FAISS', 'NLP', 'ML'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/chatbot-ai', id: 'link-chatbot', icon: 'github' },
    ],
  },
  {
    icon: 'advisor',
    title: 'llm-advisor.dev',
    category: 'web',
    desc: 'Precision hardware & VRAM estimator for running local LLMs across consumer GPUs, multi-GPU servers, and Apple Silicon unified memory rigs.',
    features: [
      'Dynamic memory breakdown across Model Weights, KV Cache, and runtime overhead',
      'Supports Model→Specs, Specs→Model, and custom parameter configurations',
      'Includes ready-to-run Ollama / llama.cpp command guides',
    ],
    tags: ['JavaScript', 'ESM', 'VRAM Estimation', 'Web Design'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/llm-advisor', id: 'link-llmadvisor-repo', icon: 'github' },
      { label: 'Live Demo', href: 'https://llm-advisor-ai.vercel.app/', id: 'link-llmadvisor-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'compiler',
    title: 'C-Code-Assistant',
    category: 'devtool',
    desc: 'Offline Ollama-powered C programming assistant with 3 integrated workflows: code completion, static debugging, and sandboxed GCC compile-and-run.',
    features: [
      'In-browser runner backed by local GCC sub-process execution',
      'Live gutter linting via cppcheck and gcc diagnostics',
      'Quality-Retry Gate where the local LLM self-corrects failing builds',
    ],
    tags: ['Python', 'Flask', 'JavaScript', 'Ollama', 'GCC'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/C-Code-Assistant', id: 'link-c-assistant', icon: 'github' },
    ],
  },
  {
    icon: 'terminal',
    title: 'Python-Code-Assistant',
    category: 'devtool',
    desc: 'Local AI-powered Python IDE integrating Ollama completions, flake8/py_compile gutter linting, automated error fixing, and in-browser execution.',
    features: [
      'In-browser Python sub-process runner with live output streaming',
      'Gutter-marker static analysis powered by flake8 and py_compile',
      'Same-origin Flask proxy routing traffic privately to local Ollama',
    ],
    tags: ['Python', 'Flask', 'JavaScript', 'Ollama', 'flake8'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Python-Code-Assistant', id: 'link-py-assistant', icon: 'github' },
    ],
  },
  {
    icon: 'volt',
    title: 'VoltC Showcase Website',
    category: 'web',
    desc: 'Obsidian glassmorphic product site featuring an interactive in-browser Monaco C IDE simulator for the VoltC desktop workbench.',
    features: [
      'Interactive online Monaco IDE simulator to write, compile, and test C code in-browser',
      'High-fidelity UI mockups and custom CSS lighting accents',
      'Automated CI/CD deployment on Vercel via GitHub Actions',
    ],
    tags: ['HTML5/CSS3', 'JavaScript', 'Monaco Editor', 'Vercel'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/VoltC-Website', id: 'link-voltc-web-repo', icon: 'github' },
      { label: 'Live Demo', href: 'https://volt-c.vercel.app/', id: 'link-voltc-web-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'crypto',
    title: 'Kryptonix',
    category: 'web',
    desc: 'Dark-first crypto analytics dashboard with live market feeds, TradingView charts, dual-layer 5-minute localStorage caching, and resilient API fallbacks.',
    features: [
      'Live markets portal with exchange tracking and sector filters',
      'Double caching layer with 5-minute localStorage rate-limit protection',
      'Interactive TradingView and Chart.js market visualizations',
    ],
    tags: ['JavaScript', 'Chart.js', 'TradingView', 'REST APIs'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/crypto-website', id: 'link-kryptonix-repo', icon: 'github' },
      { label: 'Live Demo', href: 'https://kryptonix-tv.vercel.app/', id: 'link-kryptonix-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'stopwatch',
    title: 'FocusFlow',
    category: 'web',
    desc: 'Lightweight concurrent task stopwatch and productivity tracker engineered for zero state loss and fluid micro-interactions.',
    features: [
      'Independent per-task concurrent stopwatches',
      'Daily and all-time focus analytics summaries',
      'Zero-loss persistence via instant localStorage tick writes',
    ],
    tags: ['JavaScript', 'Performance', 'UI Engineering', 'LocalStorage'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/focusflow', id: 'link-focusflow-repo', icon: 'github' },
      { label: 'Live Demo', href: 'https://focusflow-tv.vercel.app/', id: 'link-focusflow-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'notes',
    title: 'WebNotes',
    category: 'web',
    desc: 'Interactive markdown study hub for organizing programming notes with auto-syntax highlighting across 24 languages and print-to-PDF export.',
    features: [
      '3-card rotating study carousel with smooth scale/opacity transitions',
      'Markdown importer with automatic Highlight.js theming for 24 languages',
      'Clean print-ready PDF export via custom stylesheets',
    ],
    tags: ['JavaScript', 'Marked.js', 'Highlight.js', 'Html2pdf'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/WebNotes', id: 'link-webnotes-repo', icon: 'github' },
      { label: 'Live Demo', href: 'https://webynotes.netlify.app/', id: 'link-webnotes-demo', isDemo: true, icon: 'demo' },
    ],
  },
  {
    icon: 'movie',
    title: 'CineFinder',
    category: 'web',
    desc: 'Glassmorphic movie discovery client displaying cast lineups, ratings, and box-office statistics via OMDb.',
    features: [
      'Guided OMDb API key setup and validation helper',
      'Dimension-preserving skeleton loaders during fetches',
      'Responsive CSS Grid layout across desktop and mobile',
    ],
    tags: ['JavaScript', 'OMDb API', 'Glassmorphism', 'HTML5'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Movie', id: 'link-cinefinder', icon: 'github' },
    ],
  },
  {
    icon: 'qr',
    title: 'QR Code Generator CLI',
    category: 'cli',
    desc: 'Interactive Python CLI utility to customize, generate, and preview QR codes in the terminal with automation script flags.',
    features: [
      'High-fidelity ASCII QR preview directly inside the terminal',
      'Interactive setup wizard plus silent batch-automation flags',
      'Companion showcase site with live simulator',
    ],
    tags: ['Python', 'qrcode', 'Pillow', 'CLI Design'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/QrCODE-GENRATOR', id: 'link-qr', icon: 'github' },
    ],
  },
];

export const TOOLKIT_ONLY_SKILLS = new Set(['verilog', 'lm studio', 'next.js', 'websockets']);

const SKILL_MATCH_RULES: Record<string, RegExp> = {
  c: /\bc(\/c\+\+)?\b/i,
  java: /\bjava\b/i,
  git: /\bgit\b/i,
  'anthropic api': /\banthropic\b/i,
  'groq api': /\bgroq\b/i,
  'mingw / gcc': /\b(mingw|gcc)\b/i,
  'mingw': /\b(mingw|gcc)\b/i,
  'sft / dpo / qlora': /\b(sft|dpo|qlora)\b/i,
  'react (ink)': /\bink\b/i,
  'javascript (es6+)': /\bjavascript\b/i,
  rrf: /\brrf\b/i,
  html5: /\bhtml5?\b/i,
  css3: /\bcss3?\b/i,
  'node.js': /node\.?js/i,
  'mcp sdk': /\bmcp\b/i,
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getProjectSearchText(project: Project): string {
  return [project.title, project.desc, ...project.features, ...project.tags].join(' ');
}

export function isToolkitOnlySkill(query: string): boolean {
  return TOOLKIT_ONLY_SKILLS.has(query.trim().toLowerCase());
}

export function projectMatchesQuery(project: Project, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const haystack = getProjectSearchText(project);
  const explicitRule = SKILL_MATCH_RULES[q];
  if (explicitRule) {
    return explicitRule.test(haystack);
  }

  // Short tokens (<= 2 chars) always require word boundaries to avoid false substring hits
  if (q.length <= 2) {
    return new RegExp(`\\b${escapeRegExp(q)}\\b`, 'i').test(haystack);
  }

  return haystack.toLowerCase().includes(q);
}

export function computePortfolioStats() {
  const liveDemosCount = PROJECTS.filter((p) => p.links.some((l) => l.isDemo)).length;
  const aiMlSystemsCount = PROJECTS.filter(
    (p) =>
      p.category === 'ai' ||
      p.tags.some((t) => {
        const lowerT = t.toLowerCase();
        return (
          ['ai', 'ml', 'nlp'].some((k) => lowerT === k) ||
          ['learning', 'transformer', 'ollama', 'gemini', 'claude', 'openai', 'agent', 'assistant'].some((k) =>
            lowerT.includes(k)
          )
        );
      }) ||
      /\b(ai|ml|nlp|llm|llms|agent|agents|assistant|assistants|rag|transformer|transformers|deep learning|machine learning)\b/i.test(
        p.desc
      )
  ).length;

  return {
    totalBuilt: PROJECTS.length,
    aiMlSystems: aiMlSystemsCount,
    liveDemos: liveDemosCount,
  };
}
