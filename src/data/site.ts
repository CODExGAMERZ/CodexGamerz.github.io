export const SITE = {
  name: 'Aryan',
  handle: 'CODExGAMERZ',
  title: 'Aryan (CODExGAMERZ) — AI Engineer & ML Developer Portfolio',
  url: 'https://codexgamerz.github.io',
  description:
    'Interactive 3D portfolio of Aryan (CODExGAMERZ) — AI Engineer & Systems Developer building local-first LLMs, agentic CLIs, custom Transformers, and offline developer tools with Astro, Svelte, TypeScript, and Three.js.',
  keywords:
    'Aryan, CODExGAMERZ, AI Engineer, ML Developer, Systems Developer, Portfolio, Local-First AI, Agentic AI, Python, TypeScript, PyTorch, TensorFlow, Deep Learning, Astro, Svelte, Three.js, WebGL',
  ogTitle: 'Aryan (CODExGAMERZ) — AI Engineer & Systems Developer Portfolio',
  ogDescription:
    'Local-first AI systems, coding agents, custom Transformers, and offline developer tools — presented in an interactive Astro, Svelte, and Three.js 3D portfolio.',
  ogImage: 'https://codexgamerz.github.io/avatar.png',
  ogImageAlt: 'Aryan (CODExGAMERZ) avatar',
  twitterHandle: '@CODExGAMERZ1',
  location: 'India',
  education: "B.Tech CSE '29",
  contactEmail: 'aryansinha1920@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/aryan-00b150242',
  linkedinHandle: 'aryan-00b150242',
  githubUrl: 'https://github.com/CODExGAMERZ',
  githubUsername: 'CODExGAMERZ',
  instagramUrl: 'https://www.instagram.com/aryannotsinha',
  instagramHandle: '@aryannotsinha',
  resumePath: '/Aryan_Resume.pdf',
  resumeFilename: 'Aryan_Resume.pdf',
  avatarPath: '/avatar.png',
} as const;

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'tech', label: 'Tech Stack' },
  { id: 'interests', label: 'Interests' },
  { id: 'contact', label: 'Contact' },
] as const;

export const TYPING_WORDS = [
  'AI Engineer & Systems Developer',
  'LLM & Agentic AI Builder',
  'Local-First ML Engineer',
] as const;

export const DEFAULT_GIT_STATS = {
  repos: 27,
  followers: 13,
  following: 6,
} as const;
