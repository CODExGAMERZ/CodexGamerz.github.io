import {
  CodeScopeIcon,
  ScaffoldIcon,
  MindIcon,
  PrismIcon,
  SightIcon,
  ChatbotIcon,
  BrainIcon,
  AdvisorIcon,
  CompilerIcon,
  TerminalIcon,
  VoltIcon,
  CryptoIcon,
  StopwatchIcon,
  NotesIcon,
  MovieIcon,
  QrIcon,
  ShieldIcon,
  KeyCodeIcon,
  JarvisIcon,
  ReportIcon,
} from '../components/Icons';

export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'devtool', label: 'Developer Tools' },
  { id: 'web', label: 'Web Apps' },
  { id: 'cli', label: 'CLI & Utilities' },
];

export const PROJECTS = [
  {
    icon: <TerminalIcon />,
    title: 'Homogenous (v4.2.7)',
    category: 'cli',
    categories: ['cli', 'ai', 'devtool'],
    desc: 'Enterprise-grade, local-first agentic CLI coding assistant — unifying private offline LLMs and 11 multi-cloud inference engines with zero-leak AES-256-GCM security, 60 FPS terminal streaming, and Model Context Protocol (MCP v1.29) tools.',
    features: [
      '10 Autonomous Tools & Universal Parser: Executes workspace functions across all formats (Groq/Llama 3 inline, Anthropic XML, OpenAI/Ollama XML, and Markdown JSON) with plan-and-apply dual execution modes',
      'Enterprise Zero-Leak Security Vault: Machine-bound AES-256-GCM credential encryption (0600 permissions), OS Keychain sync, execFileDirect command isolation, and IPv4-mapped IPv6 SSRF defense',
      'Reactive 60 FPS Terminal TUI: AST-memoized live word streaming at 60 FPS eliminating redraw jitter, non-blocking cursor navigation, multi-phase Tab autocomplete, and multi-line clipboard pasting',
    ],
    tags: ['TypeScript 5', 'Node.js 20+', 'React (Ink 7)', 'CLI Agent', 'NVIDIA NIM', 'Ollama', 'LM Studio', 'Anthropic', 'Groq', 'DeepSeek', 'MCP SDK', 'AES-256-GCM'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/homogenous', id: 'link-homogenous' },
    ],
  },
  {
    icon: <CodeScopeIcon />,
    title: 'LogicScope',
    category: 'devtool',
    desc: 'A real-time DSA & OOP visualizer extension for VS Code that automatically generates control flows, UML diagrams, and recursion trees as you type.',
    features: [
      'Real-time visualization canvas rendering Mermaid.js flowcharts, UML class hierarchies, and recursion execution trees',
      'Offline-first, secure local parsing architecture powered by WebAssembly-based Tree-sitter compilers',
      'Configurable update modes (Auto/Manual/Snapshot) and Bring-Your-Own-Key (BYOK) AI explanation layer',
    ],
    tags: ['VS Code Extension', 'TypeScript', 'WebAssembly', 'Tree-sitter', 'Mermaid.js'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/LogicScope', id: 'link-logicscope' },
      { label: 'Live Demo', href: 'https://logicscope.vercel.app/', id: 'link-logicscope-demo', isDemo: true },
    ],
  },
  {
    icon: <BrainIcon />,
    title: 'B.Tech-AI-Tutor-7B',
    category: 'ai',
    desc: 'A fine-tuned, specialized LLM built on top of Qwen-2.5-7B-Instruct, designed as an academic study tutor for Computer Science & Engineering (AI & ML) students. Optimized for local GGUF running.',
    features: [
      'Specialized 5-layer training dataset comprising ~480K instruction-tuning samples and 15K custom preference alignment pairs',
      'Configured multi-phase pipeline executing supervised fine-tuning (SFT) and Direct Preference Optimization (DPO) via Unsloth',
      'Resource-optimized GGUF quantization allowing high-performance local inference on 4GB VRAM consumer laptops via Ollama',
    ],
    tags: ['PyTorch', 'Qwen-2.5', 'Unsloth', 'DPO / SFT', 'HuggingFace', 'GGUF', 'Ollama', 'Fine-Tuning'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/B.Tech-AI-Tutor-7B', id: 'link-btech-ai-tutor' },
    ],
  },
  {
    icon: <ReportIcon />,
    title: 'LinguistReport',
    category: 'devtool',
    desc: 'A unified NLP text analysis tool and Python suite that performs advanced comparative linguistic profiling and compiles publication-quality Microsoft Word (.docx) reports from structured Excel data.',
    features: [
      'Extracts detailed language metrics: stylometric richness (lexical diversity), readability indices (Flesch, Gunning Fog), VADER sentiment polarity, and affective emotions (NRCLex)',
      'Generates professional executive Word reports featuring KPI callout panels, custom styled tables, layout rules, and automated page number pagination',
      'Renders dynamic comparative matplotlib visualizations including side-by-side emotion graphs, readability grades, and horizontal variable distributions',
    ],
    tags: ['Python', 'NLP', 'Pandas', 'Matplotlib', 'python-docx', 'NLTK', 'Data Analysis'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/LinguistReport', id: 'link-linguist-report' },
    ],
  },
  {
    icon: <ScaffoldIcon />,
    title: 'scaffold-agent-skill',
    category: 'cli',
    desc: 'An interactive, multi-platform CLI scaffolding tool to generate AI agent skills, plugins, and production-ready server stubs from a single specification.',
    features: [
      'Generates fully structured code for Claude Code, OpenAI Custom GPTs, OpenClaw, and Google ADK (Gemini) simultaneously',
      'Built-in security guards: path traversal checks, safe string escaping, and casing converters to prevent syntax/compiler errors',
      'Comprehensive input validation, ID collision resolution, overwrite protection, and automated smoke test suites',
    ],
    tags: ['Node.js', 'CLI', 'Claude Code', 'OpenAI', 'Gemini', 'Security'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/create-agent-skill', id: 'link-scaffoldagentskill' },
    ],
  },
  {
    icon: <BrainIcon />,
    title: 'DataMind AI',
    category: 'ai',
    desc: 'A secure, client-first Android platform for AI research paper summaries, smart dataset profiling, automated EDA, and coding assistant tools.',
    features: [
      'Direct integration with the Google Generative AI SDK (Gemini API) featuring secure BYOG key storage and client-side privacy',
      'Comprehensive research summarization (EL12, MCQ generation), auto-EDA visualizations, and mock interview helpers',
      'Modern Jetpack Compose architecture with local SharedPreferences caching and Supabase integration for stats tracking',
    ],
    tags: ['Android', 'Kotlin', 'Jetpack Compose', 'Gemini API', 'Supabase', 'EDA', 'Material 3'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/DataMind-ai', id: 'link-datamindai' },
    ],
  },
  {
    icon: <ShieldIcon />,
    title: 'SentinelRAG',
    category: 'ai',
    desc: 'A high-performance, privacy-first local hybrid RAG engine that turns your local files and Obsidian Markdown Vaults into a private, highly-contextualized query engine.',
    features: [
      'Local ingestion pipeline parsing Wikilinks, structural headers, and metadata, backed by debounced real-time Watchdog watchers',
      'Hybrid retrieval fusing local Qdrant vector similarity with SQLite document-level eigenvector centrality via Reciprocal Rank Fusion (RRF)',
      'Hardware-adaptive LangGraph agent workflows orchestrating query planning, grounding verification, and cited synthesis via local Ollama inference',
    ],
    tags: ['Python', 'LangGraph', 'Qdrant', 'Ollama', 'CLI', 'SQLite', 'Local First'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/SentinelRAG', id: 'link-sentinelrag' },
    ],
  },
  {
    icon: <JarvisIcon />,
    title: 'JarvisRAG',
    category: 'ai',
    desc: 'A local-first Retrieval-Augmented Generation application featuring a FastAPI backend that ingests documents into a FAISS vector store and synthesizes grounded answers with Gemini.',
    features: [
      'Inline RAG Console (/command.html) displaying a listening core orb that toggles into a holographic terminal with MathJax LaTeX and Marked.js rendering',
      'Retrieval Stream Dashboard (/stream.html) to monitor real-time RAG operations, search the index, and analyze source chunks with cosine similarity telemetry',
      'Knowledge Base Manager (/knowledge.html) supporting drag-and-drop file ingestion, document raw content preview, and background database sync',
    ],
    tags: ['FastAPI', 'FAISS', 'Gemini API', 'Tailwind CSS', 'Python', 'Local Embeddings'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/JarvisRAG', id: 'link-jarvisrag' },
    ],
  },
  {
    icon: <PrismIcon />,
    title: 'DataPrism',
    category: 'devtool',
    desc: 'A local-first VS Code extension for instant dataset exploration, profiling, and data quality analysis for CSV and JSON files — 100% offline.',
    features: [
      'Tabbed interface: sortable preview grid, correlation heatmaps, data quality grading, and column-level statistical insights',
      'TypeScript math engine: descriptive statistics, IQR outlier profiling, type consistency audits, and a 0-100 cleanliness score',
      'Zero-configuration local parsing with UTF-8/Latin-1 CSV support and automatic nested JSON flattening',
    ],
    tags: ['VS Code Extension', 'TypeScript', 'React', 'Vite', 'EDA', 'Statistics'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/DataPrism', id: 'link-dataprism' },
      { label: 'Live Demo', href: 'https://dataprismext.vercel.app/', id: 'link-dataprism-demo', isDemo: true },
    ],
  },
  {
    icon: <SightIcon />,
    title: 'ModelSight',
    category: 'devtool',
    desc: 'A local-first VS Code extension serving as a real-time machine learning training monitor and interactive runtime error explainer.',
    features: [
      'Real-time telemetry plots for loss, accuracy, and system metrics (RAM/GPU)',
      'Instant offline error analysis decoding training crashes into checklists',
      'Zero-config integration for PyTorch, Keras, and Jupyter Notebooks',
    ],
    tags: ['VS Code Extension', 'Python', 'JavaScript', 'HTML5/CSS3', 'Telemetry'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Model-Sight', id: 'link-modelsight' },
      { label: 'Live Demo', href: 'https://modelsight.vercel.app/', id: 'link-modelsight-demo', isDemo: true },
    ],
  },
  {
    icon: <ChatbotIcon />,
    title: 'Hybrid AI Chatbot',
    category: 'ai',
    desc: 'A production-oriented AI assistant with semantic memory, self-learning pipeline, and custom LLM teacher fallback.',
    features: [
      'FAISS Semantic Memory → Local KB → Intent Classifier → LLM Fallback',
      'Self-improving loop: clusters inputs, generates, retrains locally',
      'Hybrid architecture minimizing external API costs',
    ],
    tags: ['Python', 'TensorFlow', 'FAISS', 'NLP', 'ML'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/chatbot-ai', id: 'link-chatbot' },
    ],
  },
  {
    icon: <MindIcon />,
    title: 'Code Autocomplete LLM',
    category: 'ai',
    desc: 'A GPT-style autoregressive Transformer trained from scratch for multilingual code autocompletion (Python, C, Java) with GPU support.',
    features: [
      'Expanded support for Python, C, and Java codebases (~38.7M training tokens)',
      'True GPT Decoder with causal self-attention, KV-cache, and GPU acceleration',
      'Google Colab / Kaggle integration and VS Code extension embedding architecture',
    ],
    tags: ['PyTorch', 'Transformers', 'GPU Acceleration', 'Multilingual', 'Deep Learning'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Code-AutoComplete-LLM', id: 'link-autocomplete' },
    ],
  },
  {
    icon: <AdvisorIcon />,
    title: 'llm-advisor.dev',
    category: 'web',
    desc: 'A precision advisor for running LLMs on local consumer rigs, workstations, servers, and Apple Silicon.',
    features: [
      'Dynamic VRAM breakdown: Weights vs. KV Cache vs. Overhead',
      'Multi-mode: Model→Specs, Specs→Model, Custom Model',
      'Apple Silicon unified memory with command guides',
    ],
    tags: ['JavaScript', 'ESM', 'Math Estimation', 'Web Design'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/llm-advisor', id: 'link-llmadvisor-repo' },
      { label: 'Live Demo', href: 'https://llm-advisor-ai.vercel.app/', id: 'link-llmadvisor-demo', isDemo: true },
    ],
  },
  {
    icon: <CompilerIcon />,
    title: 'C-Code-Assistant',
    category: 'devtool',
    desc: 'Fully local, AI-powered C programming IDE with code completions, linting, error fixing, and execution.',
    features: [
      'In-browser runners with GCC sub-process execution',
      'Live gutter-marker linting via cppcheck/gcc',
      'Quality-Retry Gate: LLM self-corrects if validations fail',
    ],
    tags: ['Python', 'Flask', 'JavaScript', 'Ollama', 'GCC'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/C-Code-Assistant', id: 'link-c-assistant' },
    ],
  },
  {
    icon: <TerminalIcon />,
    title: 'Python-Code-Assistant',
    category: 'devtool',
    desc: 'Fully local, AI-powered Python IDE with code completions, linting, error fixing, and execution.',
    features: [
      'In-browser Python sub-process execution',
      'Live gutter-marker linting via flake8/py_compile',
      'Same-Origin Flask proxy for Ollama traffic',
    ],
    tags: ['Python', 'Flask', 'JavaScript', 'Ollama', 'flake8'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Python-Code-Assistant', id: 'link-py-assistant' },
    ],
  },
  {
    icon: <KeyCodeIcon />,
    title: 'KeyCode',
    category: 'devtool',
    desc: 'A custom high-performance fork of VS Code (Code - OSS) built for Windows with an integrated local AI autocomplete extension.',
    features: [
      'Built-in KeyCode Ollama Autocomplete extension for zero-config offline inline completions',
      'Intelligent Fill-in-the-Middle (FIM) prompt generation supporting Qwen and DeepSeek models',
      'Custom status bar controls, quick-pick model selection, debounced requests, and local telemetry channels',
    ],
    tags: ['TypeScript', 'Node.js', 'Electron', 'VS Code Fork', 'Ollama', 'Local AI'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/KeyCode', id: 'link-keycode' },
    ],
  },
  {
    icon: <VoltIcon />,
    title: 'VoltC',
    category: 'devtool',
    desc: 'A native desktop C/C++ IDE for Ubuntu Linux built to optimize the local compile-and-debug lifecycle.',
    features: [
      'Main Product: Native Ubuntu desktop app built on FastAPI, Monaco Editor, and PyWebView shell',
      'VoltC v2: AI Debug Assistant, built-in Git panel, clangd LSP, persistent PTY terminal, and memory diagrams',
      'Zero-configuration local compilation gates and custom sub-process process management',
    ],
    tags: ['FastAPI', 'Monaco', 'Python', 'C/C++', 'Git', 'LSP', 'PyWebView'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/VoltC', id: 'link-voltc-repo' },
    ],
  },
  {
    icon: <VoltIcon />,
    title: 'VoltC Showcase Website',
    category: 'web',
    desc: 'A premium obsidian glassmorphic landing page featuring an interactive web simulator for the VoltC IDE.',
    features: [
      'Interactive online Monaco IDE simulator allowing users to write, compile, and run C code in-browser',
      'High-fidelity mockup animations, layout break-downs, and custom CSS neon glow effects',
      'Automated deployment workflows powered by GitHub Actions and Vercel hosting',
    ],
    tags: ['HTML5/CSS3', 'JavaScript', 'Monaco Editor', 'Vercel', 'Web Design'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/VoltC-Website', id: 'link-voltc-web-repo' },
      { label: 'Live Demo', href: 'https://volt-c.vercel.app/', id: 'link-voltc-web-demo', isDemo: true },
    ],
  },
  {
    icon: <CryptoIcon />,
    title: 'Kryptonix',
    category: 'web',
    desc: 'A premium dark-first obsidian glassmorphism crypto dashboard with dual-level caching and resilient fallbacks.',
    features: [
      'Live markets portal with exchange tracking & growth categories',
      'Double caching with 5-minute localStorage protection',
      'TradingView interactive charting widgets',
    ],
    tags: ['JavaScript', 'Chart.js', 'TradingView', 'REST APIs'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/crypto-website', id: 'link-kryptonix-repo' },
      { label: 'Live Demo', href: 'https://kryptonix-tv.vercel.app/', id: 'link-kryptonix-demo', isDemo: true },
    ],
  },
  {
    icon: <StopwatchIcon />,
    title: 'FocusFlow',
    category: 'web',
    desc: 'A lightweight task stopwatch and analytics app optimized for fluid micro-animations and zero state loss.',
    features: [
      'Per-task independent concurrent stopwatches',
      'Focus analytics with today\'s time & all-time records',
      'Safe tick persistence via instant localStorage writes',
    ],
    tags: ['JavaScript', 'Performance', 'UI Engineering', 'LocalStorage'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/focusflow', id: 'link-focusflow-repo' },
      { label: 'Live Demo', href: 'https://focusflow-tv.vercel.app/', id: 'link-focusflow-demo', isDemo: true },
    ],
  },
  {
    icon: <NotesIcon />,
    title: 'WebNotes',
    category: 'web',
    desc: 'A premium, interactive web client for organizing, reading, and studying programming guides and notes.',
    features: [
      '3-card rotating carousel with scale/opacity effects',
      'Markdown import with auto-theme from 24 language configs',
      'Print-ready PDF export with custom CSS stylesheets',
    ],
    tags: ['JavaScript', 'Marked.js', 'Highlight.js', 'Html2pdf'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/WebNotes', id: 'link-webnotes-repo' },
      { label: 'Live Demo', href: 'https://webynotes.netlify.app/', id: 'link-webnotes-demo', isDemo: true },
    ],
  },
  {
    icon: <MovieIcon />,
    title: 'CineFinder',
    category: 'web',
    desc: 'A modern glassmorphic movie discovery engine with film statistics, cast lineups, ratings, and box office data.',
    features: [
      'OMDb API key checker wizard with UI helpers',
      'Skeleton loaders preserving layout dimensions',
      'Responsive flex/CSS grid layout',
    ],
    tags: ['JavaScript', 'OMDb API', 'Glassmorphism', 'HTML5'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/Movie', id: 'link-cinefinder' },
    ],
  },
  {
    icon: <QrIcon />,
    title: 'QR Code Generator CLI',
    category: 'cli',
    desc: 'An interactive CLI utility to customize, generate, and preview QR codes with wizard setup and automation flags.',
    features: [
      'Showcase Site: Landing page featuring a mockup and interactive online IDE simulator for users',
      'High-fidelity ASCII QR preview in terminal',
      'Silent generation with automation script flags',
    ],
    tags: ['Python', 'qrcode', 'Pillow', 'CLI Design'],
    links: [
      { label: 'Source Code', href: 'https://github.com/CODExGAMERZ/QrCODE-GENRATOR', id: 'link-qr' },
    ],
  },
];
