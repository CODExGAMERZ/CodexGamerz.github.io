import type { ProjectIconKey } from '../lib/projectIcons';

export interface TechCategory {
  title: string;
  icon: string;
  color: string;
  pills: readonly string[];
}

export interface InterestItem {
  icon: ProjectIconKey;
  title: string;
  desc: string;
  shape: string;
}

export const TECH_CATEGORIES: readonly TechCategory[] = [
  {
    title: 'Languages',
    icon: 'mdi:code-tags',
    color: '#FF5C6C',
    pills: ['Python', 'TypeScript', 'JavaScript (ES6+)', 'Java', 'C', 'Kotlin', 'Verilog', 'HTML5', 'CSS3'],
  },
  {
    title: 'AI / Deep Learning',
    icon: 'mdi:brain',
    color: '#FF0033',
    pills: [
      'PyTorch',
      'Transformers',
      'SFT / DPO / QLoRA',
      'FAISS',
      'Qdrant',
      'RRF',
      'LangGraph',
      'GGUF',
      'Ollama',
      'LM Studio',
      'Anthropic API',
      'Groq API',
      'NLP',
    ],
  },
  {
    title: 'Tools & Infra',
    icon: 'mdi:tools',
    color: '#FF8A4C',
    pills: [
      'Git',
      'Node.js',
      'MCP SDK',
      'React (Ink)',
      'WebAssembly',
      'Tree-sitter',
      'Electron',
      'Jetpack Compose',
      'Supabase',
      'Next.js',
      'React',
      'Tailwind CSS',
      'Vite',
      'FastAPI',
      'Flask',
      'SQLite',
      'WebSockets',
      'MinGW / GCC',
    ],
  },
];

export const TECH_LOGOS = [
  { icon: 'mdi:language-javascript', label: 'JavaScript', hover: 'hover-js' },
  { icon: 'mdi:language-python', label: 'Python', hover: 'hover-py' },
  { icon: 'mdi:language-typescript', label: 'TypeScript', hover: 'hover-ts' },
  { icon: 'mdi:language-html5', label: 'HTML5', hover: 'hover-html' },
  { icon: 'mdi:language-css3', label: 'CSS3', hover: 'hover-css' },
  { icon: 'mdi:nodejs', label: 'Node.js', hover: 'hover-node' },
  { icon: 'mdi:react', label: 'React', hover: 'hover-react' },
  { icon: 'mdi:git', label: 'Git', hover: 'hover-git' },
] as const;

export const MARQUEE_ITEMS = [
  { label: 'JavaScript', color: '#FF5C6C' },
  { label: 'Python', color: '#EAB308' },
  { label: 'TypeScript', color: '#60A5FA' },
  { label: 'HTML/CSS', color: '#FF8A4C' },
  { label: 'Node.js', color: '#4ADE80' },
  { label: 'React', color: '#22D3EE' },
  { label: 'Game Dev', color: '#C084FC' },
  { label: 'APIs', color: '#F472B6' },
] as const;

export const INTERESTS: readonly InterestItem[] = [
  {
    icon: 'cpu',
    title: 'AI & Machine Learning',
    desc: 'Neural networks, classification, and intelligent automation',
    shape: 'icosahedron',
  },
  {
    icon: 'brain',
    title: 'Deep Learning & Transformers',
    desc: 'Attention mechanisms, GPT architectures, and training from scratch',
    shape: 'torusKnot',
  },
  {
    icon: 'layers',
    title: 'Hybrid AI Systems',
    desc: 'Combining traditional ML, vector DBs, and LLMs for robust pipelines',
    shape: 'octahedron',
  },
  {
    icon: 'zap',
    title: 'Local AI & Inference Optimization',
    desc: 'Running models on consumer hardware with minimal latency',
    shape: 'dodecahedron',
  },
  {
    icon: 'compiler',
    title: 'Developer Tooling & Static Analysis',
    desc: 'Linting integrations, code assistants, and compiler toolchains',
    shape: 'box',
  },
  {
    icon: 'codescope',
    title: 'Performance-First Web Engineering',
    desc: 'Caching, resilient UIs, and zero-dependency architectures',
    shape: 'tetrahedron',
  },
];
