import {
  CpuIcon,
  BrainIcon,
  LayersIcon,
  ZapIcon,
  CompilerIcon,
  CodeScopeIcon,
} from '../components/Icons';

export const TECH_CATEGORIES = [
  {
    title: 'Languages',
    icon: 'mdi:code-tags',
    color: '#EF4444',
    pills: ['Python', 'TypeScript', 'JavaScript (ES6+)', 'Kotlin', 'C', 'HTML5', 'CSS3'],
  },
  {
    title: 'AI / Deep Learning',
    icon: 'mdi:brain',
    color: '#FF0033',
    pills: [
      'PyTorch',
      'TensorFlow / Keras',
      'FAISS',
      'LangGraph',
      'Sentence Transformers',
      'NLP',
      'Ollama',
      'LM Studio',
      'Anthropic API',
      'Groq API',
      'Tokenizers',
    ],
  },
  {
    title: 'Tools & Infra',
    icon: 'mdi:tools',
    color: '#B91C1C',
    pills: [
      'Git',
      'Node.js',
      'MCP SDK',
      'React (Ink)',
      'WebAssembly',
      'Tree-sitter',
      'Android',
      'Jetpack Compose',
      'Supabase',
      'React',
      'Vite',
      'GitHub Pages',
      'FastAPI',
      'Flask',
      'PyWebView',
      'WebSockets',
      'MinGW / GCC',
      'cppcheck',
      'flake8',
      'REST APIs',
    ],
  },
];

export const TECH_LOGOS = [
  { icon: 'mdi:language-javascript', label: 'JavaScript', hover: 'group-hover:text-yellow-400' },
  { icon: 'mdi:language-python', label: 'Python', hover: 'group-hover:text-blue-400' },
  { icon: 'mdi:language-typescript', label: 'TypeScript', hover: 'group-hover:text-blue-500' },
  { icon: 'mdi:language-html5', label: 'HTML5', hover: 'group-hover:text-orange-500' },
  { icon: 'mdi:language-css3', label: 'CSS3', hover: 'group-hover:text-blue-400' },
  { icon: 'mdi:nodejs', label: 'Node.js', hover: 'group-hover:text-green-500' },
  { icon: 'mdi:react', label: 'React', hover: 'group-hover:text-cyan-400' },
  { icon: 'mdi:git', label: 'Git', hover: 'group-hover:text-red-400' },
];

export const MARQUEE_ITEMS = [
  { label: 'JavaScript', color: 'bg-brand-red/60' },
  { label: 'Python', color: 'bg-yellow-500/60' },
  { label: 'TypeScript', color: 'bg-blue-500/60' },
  { label: 'HTML/CSS', color: 'bg-orange-500/60' },
  { label: 'Node.js', color: 'bg-green-500/60' },
  { label: 'React', color: 'bg-cyan-500/60' },
  { label: 'Game Dev', color: 'bg-purple-500/60' },
  { label: 'APIs', color: 'bg-pink-500/60' },
];

export const INTERESTS = [
  {
    icon: <CpuIcon />,
    title: 'AI & Machine Learning',
    desc: 'Neural networks, classification, and intelligent automation',
    shape: 'icosahedron',
  },
  {
    icon: <BrainIcon />,
    title: 'Deep Learning & Transformers',
    desc: 'Attention mechanisms, GPT architectures, and training from scratch',
    shape: 'torusKnot',
  },
  {
    icon: <LayersIcon />,
    title: 'Hybrid AI Systems',
    desc: 'Combining traditional ML, vector DBs, and LLMs for robust pipelines',
    shape: 'octahedron',
  },
  {
    icon: <ZapIcon />,
    title: 'Local AI & Inference Optimization',
    desc: 'Running models on consumer hardware with minimal latency',
    shape: 'dodecahedron',
  },
  {
    icon: <CompilerIcon />,
    title: 'Developer Tooling & Static Analysis',
    desc: 'Linting integrations, code assistants, and compiler toolchains',
    shape: 'box',
  },
  {
    icon: <CodeScopeIcon />,
    title: 'Performance-First Web Engineering',
    desc: 'Caching, resilient UIs, and zero-dependency architectures',
    shape: 'tetrahedron',
  },
];
