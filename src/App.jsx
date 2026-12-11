import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Icon } from '@iconify/react';
import use3DTilt from './hooks/use3DTilt';
import useIntersectionObserver from './hooks/useIntersectionObserver';
import useGitHubData from './hooks/useGitHubData';
import usePerformanceTier from './three/usePerformanceTier';
import { PROJECTS, PROJECT_CATEGORIES } from './data/projects';
import { TECH_CATEGORIES, TECH_LOGOS, MARQUEE_ITEMS, INTERESTS } from './data/skills';
import { InterestCard } from './components/Cards';
import InteractiveTerminal from './components/InteractiveTerminal';
import ProjectStage3D from './components/ProjectStage3D';

const NeuralBackground3D = lazy(() => import('./three/NeuralBackground3D'));
const HeroCore3D = lazy(() => import('./three/HeroCore3D'));
const ContributionCity3D = lazy(() => import('./three/ContributionCity3D'));
const TechConstellation3D = lazy(() => import('./three/TechConstellation3D'));
const ContactBeacon3D = lazy(() => import('./three/ContactBeacon3D'));

const CONTACT_EMAIL = 'aryansinha1920@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/aryan-00b150242';
const GITHUB_URL = 'https://github.com/CODExGAMERZ';
const INSTAGRAM_URL = 'https://www.instagram.com/aryannotsinha';
const RESUME_PATH = '/Aryan_Resume.pdf';

function FallbackParticles2D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    let animationFrameId;
    const particles = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const particleCount = Math.min(48, Math.floor((canvas.width * canvas.height) / 34000));
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: Math.random() * 1.4 + 0.6,
        alpha: Math.random() * 0.3 + 0.1,
      });
    }

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(185, 28, 28, ${p.alpha})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(drawParticles);
    };

    drawParticles();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

function TypingText({ words }) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;
    const currentWord = words[currentWordIndex];
    const typingSpeed = isDeleting ? 35 : 90;

    if (!isDeleting && displayText === currentWord) {
      timer = setTimeout(() => setIsDeleting(true), 2500);
    } else if (isDeleting && displayText === '') {
      timer = setTimeout(() => {
        setIsDeleting(false);
        setCurrentWordIndex((prev) => (prev + 1) % words.length);
      }, 100);
    } else {
      timer = setTimeout(() => {
        setDisplayText((prev) =>
          isDeleting ? prev.slice(0, -1) : currentWord.slice(0, prev.length + 1)
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentWordIndex, words]);

  return <span>{displayText}</span>;
}

function CountUp({ to }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(to, 10);
    if (isNaN(end) || end <= 0) return undefined;

    const duration = 1200;
    const incrementTime = Math.max(Math.floor(duration / end), 15);

    const timer = setInterval(() => {
      start += Math.ceil(end / (duration / incrementTime));
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [to]);

  return <span>{count}</span>;
}

function ExpandedCreatorCard({ tiltEnabled }) {
  const cardRef = use3DTilt(5, 1.01, tiltEnabled);

  return (
    <div
      ref={cardRef}
      className="relative z-20 mt-3 w-full max-w-[520px] rounded-2xl border border-white/10 bg-[#0A0A0D]/80 backdrop-blur-md px-5 sm:px-6 py-4 shadow-2xl tilt-card card-glow"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 tilt-layer-1">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full border-2 border-brand-red/60 overflow-hidden relative flex-shrink-0 bg-white pulse-ring tilt-layer-2">
            <img
              src="/avatar.png"
              alt="Aryan (CODExGAMERZ)"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://github.com/CODExGAMERZ.png';
              }}
            />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">Aryan</h3>
              <span className="text-[11px] font-mono text-brand-red bg-brand-maroon/30 border border-brand-red/30 px-2 py-0.5 rounded">
                @CODExGAMERZ
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-neutral-400 mt-1.5">
              <span className="inline-flex items-center gap-1">
                <Icon icon="mdi:map-marker-outline" className="text-brand-red text-sm" />
                India
              </span>
              <span className="text-neutral-600">·</span>
              <span className="inline-flex items-center gap-1">
                <Icon icon="mdi:school-outline" className="text-brand-red text-sm" />
                B.Tech CSE &apos;29
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 tilt-layer-2">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            className="w-9 h-9 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center hover:border-brand-red hover:bg-brand-maroon/30 transition-all text-neutral-300 hover:text-white"
          >
            <Icon icon="mdi:github" className="text-lg" />
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            title="LinkedIn"
            className="w-9 h-9 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center hover:border-brand-red hover:bg-brand-maroon/30 transition-all text-neutral-300 hover:text-white"
          >
            <Icon icon="mdi:linkedin" className="text-lg" />
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label="Email Aryan"
            title={CONTACT_EMAIL}
            className="w-9 h-9 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center hover:border-brand-red hover:bg-brand-maroon/30 transition-all text-neutral-300 hover:text-white"
          >
            <Icon icon="mdi:email-outline" className="text-lg" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { is3DEnabled, quality, reducedMotion, webglSupported, toggleMode } = usePerformanceTier();

  // Navigation & view states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('about');
  const [isScrolled, setIsScrolled] = useState(false);

  // Projects search & filter (defaults to Flagship Top 6)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('flagship');

  // Tech stack view toggle (single source of truth without duplicate tag clouds)
  const [techView, setTechView] = useState('3d');

  // Contribution view (3D Voxel City vs 2D Grid) & hovered day HUD
  const [contribView, setContribView] = useState('3d');
  const [hoveredDay, setHoveredDay] = useState(null);

  // Toast / clipboard state (conditionally rendered only when triggered)
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('Click to copy');

  const {
    contributionGrid,
    totalContributions,
    dateRangeText,
    maxDayCount,
    selectedYear,
    setSelectedYear,
    availableYears,
    contribLoading,
    activities,
    gitStats,
  } = useGitHubData();

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        project.category === selectedCategory ||
        (Array.isArray(project.categories) && project.categories.includes(selectedCategory));
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.desc.toLowerCase().includes(q) ||
        project.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  // Re-run reveal observer whenever dynamic view toggles mount new `.reveal` elements
  useIntersectionObserver([selectedCategory, is3DEnabled, techView]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
      const sections = ['about', 'projects', 'tech', 'interests', 'contact'];
      let currentSection = '';
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180 && rect.bottom >= 180) {
            currentSection = sectionId;
            break;
          }
        }
      }
      if (currentSection) setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard
      .writeText(CONTACT_EMAIL)
      .then(() => {
        setCopyFeedback('Copied!');
        setToastMsg('Email copied to clipboard!');
        setToastVisible(true);
        setTimeout(() => {
          setCopyFeedback('Click to copy');
          setToastVisible(false);
        }, 2500);
      })
      .catch(() => {
        setCopyFeedback('Failed to copy');
      });
  };

  const handleSelectTechNode = (techLabel) => {
    const normalized = techLabel.replace(/\s*\(.*?\)/g, '').split('/')[0].trim();
    setSelectedCategory('all');
    setSearchQuery(normalized);
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const portfolioStats = useMemo(() => {
    const liveDemosCount = PROJECTS.filter((p) => p.links?.some((l) => l.isDemo)).length;
    const aiMlSystemsCount = PROJECTS.filter(
      (p) =>
        p.category === 'ai' ||
        p.tags?.some((t) => {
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
  }, []);

  const typingWords = useMemo(
    () => ['AI Engineer & Systems Developer', 'LLM & Agentic AI Builder', 'Local-First ML Engineer'],
    []
  );

  const hoveredDayText = useMemo(() => {
    if (!hoveredDay) return null;
    if (!hoveredDay.date) return `Level ${hoveredDay.level} activity`;
    const formattedDate = new Date(`${hoveredDay.date}T00:00:00Z`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const countLabel = hoveredDay.count > 0 ? hoveredDay.count : 'No';
    const plural = hoveredDay.count === 1 ? '' : 's';
    return `${countLabel} contribution${plural} on ${formattedDate}`;
  }, [hoveredDay]);

  const showTechSphere = is3DEnabled && techView === '3d';

  return (
    <div className="font-inter relative min-h-screen text-white">
      {/* Global 3D Horizon Wave Backdrop or Lightweight 2D Fallback */}
      {is3DEnabled ? (
        <Suspense fallback={<FallbackParticles2D />}>
          <NeuralBackground3D quality={quality} reducedMotion={reducedMotion} />
        </Suspense>
      ) : (
        <FallbackParticles2D />
      )}

      {/* Navigation */}
      <nav
        className={`navbar fixed top-0 left-0 right-0 z-50 nav-glass border-b border-white/5 transition-all duration-300 ${
          isScrolled ? 'py-2.5 bg-brand-dark/95' : 'py-4'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-9 h-9 rounded-full border border-white/20 group-hover:border-brand-red overflow-hidden flex items-center justify-center transition-all duration-300 bg-white">
              <img src="/avatar.png" alt="Aryan Icon" className="w-full h-full object-cover" />
            </div>
            <span className="text-base font-bold tracking-tight uppercase text-white">Aryan.</span>
          </a>

          <div className="hidden md:flex items-center gap-9">
            {[
              { id: 'about', label: 'About' },
              { id: 'projects', label: 'Projects' },
              { id: 'tech', label: 'Tech Stack' },
              { id: 'interests', label: 'Interests' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`text-xs font-semibold tracking-widest uppercase transition-colors ${
                  activeSection === item.id ? 'text-brand-red' : 'text-neutral-400 hover:text-brand-red'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {webglSupported && (
              <button
                type="button"
                onClick={toggleMode}
                title={is3DEnabled ? 'Switch to lightweight 2D mode' : 'Enable interactive 3D mode'}
                className={`px-3 py-2 rounded text-[11px] font-mono uppercase tracking-wider border transition-all flex items-center gap-1.5 cursor-pointer ${
                  is3DEnabled
                    ? 'border-brand-red/50 bg-brand-maroon/30 text-white shadow-[0_0_14px_rgba(185,28,28,0.3)]'
                    : 'border-white/15 bg-white/[0.03] text-neutral-400 hover:text-white'
                }`}
              >
                <Icon icon={is3DEnabled ? 'mdi:cube-outline' : 'mdi:layers-outline'} className="text-sm text-brand-red" />
                <span>{is3DEnabled ? '3D On' : '2D'}</span>
              </button>
            )}

            <a
              href={RESUME_PATH}
              download="Aryan_Resume.pdf"
              className="hidden sm:flex px-4 py-2 rounded border border-white/15 bg-white/[0.03] hover:border-brand-red/50 text-xs font-mono uppercase tracking-wider text-neutral-200 hover:text-white transition-all items-center gap-1.5"
            >
              <Icon icon="mdi:file-download-outline" className="text-sm text-brand-red" />
              <span>Resume</span>
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 sm:px-5 py-2 bg-white text-black text-xs font-bold tracking-tight uppercase rounded hover:scale-105 transition-transform duration-150 flex items-center gap-2"
            >
              <Icon icon="mdi:github" className="text-base" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-lg border border-white/5 bg-white/[0.02]"
              aria-label="Toggle Navigation Menu"
            >
              <span
                className={`w-5 h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? 'rotate-45 translate-y-[4.5px]' : ''
                }`}
              />
              <span
                className={`w-5 h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? 'opacity-0 scale-0' : ''
                }`}
              />
              <span
                className={`w-5 h-[1.5px] bg-white transition-all duration-300 ${
                  mobileMenuOpen ? '-rotate-45 -translate-y-[4.5px]' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-500 ease-in-out ${
            mobileMenuOpen ? 'max-h-96 opacity-100 border-t border-white/5' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-6 py-6 flex flex-col gap-5 bg-brand-dark/95">
            {['about', 'projects', 'tech', 'interests', 'contact'].map((sec) => (
              <a
                key={sec}
                href={`#${sec}`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium tracking-widest uppercase text-neutral-300 hover:text-brand-red transition-colors"
              >
                {sec === 'tech' ? 'Tech Stack' : sec}
              </a>
            ))}
            <a
              href={RESUME_PATH}
              download="Aryan_Resume.pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-mono tracking-widest uppercase text-brand-red flex items-center gap-2"
            >
              <Icon icon="mdi:file-download-outline" className="text-base" />
              Download Resume (PDF)
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-24 pb-24 md:pb-20 overflow-hidden">
        <div className="absolute inset-0 dot-pattern opacity-25 pointer-events-none" />
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-red/5 rounded-full blur-[150px] animate-pulse-slow pointer-events-none" />
        <div
          className="absolute bottom-1/4 -right-32 w-96 h-96 bg-brand-maroon/40 rounded-full blur-[120px] animate-pulse-slow pointer-events-none"
          style={{ animationDelay: '2s' }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 w-full py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 xl:gap-20">
            {/* Left Column: Text, Recruiter CTAs & Live Stats */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 bg-white/[0.02] mb-8 reveal">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-mono tracking-wider text-neutral-300 font-semibold">
                  Open to opportunities
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl md:text-8xl xl:text-9xl font-black tracking-tight sm:tracking-tighter leading-[0.95] mb-6 reveal">
                Hey, I&apos;m{' '}
                <span className="gradient-text inline-block ml-1.5 sm:ml-2">Aryan</span>
              </h1>

              <div className="min-h-[2.5rem] mb-7 reveal">
                <span className="text-lg md:text-2xl font-semibold text-neutral-300 font-mono">
                  <TypingText words={typingWords} />
                </span>
                <span className="terminal-cursor h-6 w-2" />
              </div>

              <p className="text-base md:text-lg text-neutral-300 font-light leading-relaxed max-w-xl mb-10 mx-auto lg:mx-0 reveal">
                I build <strong>AI systems, developer tools, and performance-focused software</strong> designed for
                real-world usage — not just prototypes. From custom-trained LLMs to compiler-integrated IDEs.
              </p>

              {/* CTA Buttons including One-Click Resume Download */}
              <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start reveal">
                <a
                  href="#projects"
                  className="px-7 py-3.5 bg-brand-maroon text-white text-xs font-bold tracking-wider uppercase rounded hover:scale-105 transition-all duration-150 flex items-center gap-2.5 border border-brand-red/30 hover:border-brand-red/60 hover:shadow-[0_0_30px_rgba(185,28,28,0.4)] cursor-pointer"
                >
                  View Projects
                  <Icon icon="mdi:arrow-right" className="text-sm" />
                </a>
                <a
                  href={RESUME_PATH}
                  download="Aryan_Resume.pdf"
                  className="px-7 py-3.5 bg-white text-black text-xs font-bold tracking-wider uppercase rounded hover:scale-105 transition-all duration-150 flex items-center gap-2 cursor-pointer"
                >
                  <Icon icon="mdi:file-download-outline" className="text-base text-brand-red" />
                  Download Resume
                </a>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-3.5 bg-transparent text-white text-xs font-bold tracking-wider uppercase rounded border border-white/15 hover:border-white/35 hover:scale-105 transition-all duration-150 flex items-center gap-2.5 cursor-pointer"
                >
                  <Icon icon="mdi:github" className="text-sm" />
                  GitHub Profile
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-5 sm:gap-12 mt-12 pb-2 justify-center lg:justify-start reveal">
                <div>
                  <div className="text-3xl md:text-5xl font-black tracking-tighter text-white">
                    <CountUp to={gitStats.repos} />
                  </div>
                  <div className="text-xs font-mono tracking-wider text-neutral-400 uppercase mt-1">
                    Repositories
                  </div>
                </div>
                <div className="hidden sm:block w-px h-12 bg-white/10" />
                <div>
                  <div className="text-3xl md:text-5xl font-black tracking-tighter text-white">
                    <CountUp to={gitStats.followers} />
                  </div>
                  <div className="text-xs font-mono tracking-wider text-neutral-400 uppercase mt-1">
                    Followers
                  </div>
                </div>
                <div className="hidden sm:block w-px h-12 bg-white/10" />
                <div>
                  <div className="text-3xl md:text-5xl font-black tracking-tighter text-white">
                    <CountUp to={gitStats.following} />
                  </div>
                  <div className="text-xs font-mono tracking-wider text-neutral-400 uppercase mt-1">
                    Following
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Unclipped 3D Neural Core + Expanded Horizontal ID Card */}
            <div className="reveal w-full max-w-xl lg:w-[520px] lg:max-w-none flex flex-col items-center">
              <div className="relative w-full flex flex-col items-center">
                <div className="absolute inset-10 bg-brand-red/15 rounded-full blur-[90px] animate-pulse-slow pointer-events-none" />

                {is3DEnabled ? (
                  <div className="relative w-full h-[360px] sm:h-[420px]">
                    <Suspense fallback={<div className="w-full h-full" />}>
                      <HeroCore3D quality={quality} reducedMotion={reducedMotion} />
                    </Suspense>
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 pointer-events-none">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                        Drag to orbit
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-52 h-52 my-6 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-brand-red/25 animate-spin-slow" />
                    <div
                      className="absolute inset-4 rounded-full border border-white/10 animate-spin-slow"
                      style={{ animationDirection: 'reverse', animationDuration: '12s' }}
                    />
                    <div className="relative w-32 h-32 rounded-full border-2 border-brand-red/70 overflow-hidden bg-white shadow-[0_0_35px_rgba(185,28,28,0.45)] pulse-ring">
                      <img
                        src="/avatar.png"
                        alt="Aryan (CODExGAMERZ)"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://github.com/CODExGAMERZ.png';
                        }}
                      />
                    </div>
                  </div>
                )}

                <ExpandedCreatorCard tiltEnabled={!reducedMotion} />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator (hidden on mobile to prevent stat overlap) */}
        <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-2 reveal pointer-events-none">
          <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border border-white/15 flex items-start justify-center p-1">
            <div className="w-1 h-2 bg-brand-red rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Marquee Tech Strip */}
      <div className="relative py-5 border-y border-white/5 overflow-hidden bg-[#030303]/90 z-10">
        <div className="flex animate-marquee whitespace-nowrap">
          {[1, 2].map((loop) => (
            <React.Fragment key={loop}>
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${loop}-${item.label}`}
                  className="mx-10 text-xs font-mono tracking-widest text-neutral-500 uppercase flex items-center gap-2.5"
                >
                  <span className={`w-2 h-2 rounded-full ${item.color}`} />
                  {item.label}
                </span>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* About Section */}
      <section id="about" className="relative py-24 md:py-32 z-10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="reveal flex flex-col lg:flex-row gap-16 xl:gap-24 items-center">
            <div className="flex-1 w-full">
              <InteractiveTerminal
                portfolioStats={portfolioStats}
                gitStats={gitStats}
                tiltEnabled={!reducedMotion}
              />
            </div>

            <div className="flex-1">
              <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">// About Me</div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase mb-6 text-white leading-tight">
                Crafting Intelligent <br />
                <span className="gradient-text">Systems</span>
              </h2>
              <p className="text-base md:text-lg text-neutral-300 font-light leading-relaxed mb-6">
                I specialize in building{' '}
                <strong className="text-white font-semibold">
                  performance-first developer tooling, local-first machine learning pipelines, and hybrid AI systems
                </strong>{' '}
                optimized for low-latency execution, hardware efficiency, and absolute data privacy.
              </p>
              <p className="text-base md:text-lg text-neutral-300 font-light leading-relaxed mb-8">
                My work focuses on shifting complex computational workloads directly back to client hardware through
                optimized architectures, lightweight compilers, and custom local runtimes.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-lg border border-white/10 bg-[#0A0A0D]/80 hover:border-brand-red/40 transition-all duration-300 text-center">
                  <div className="text-3xl md:text-4xl font-black text-brand-red">
                    <CountUp to={portfolioStats.totalBuilt} />+
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-2 uppercase tracking-wider font-mono">
                    Projects Built
                  </div>
                </div>
                <div className="p-5 rounded-lg border border-white/10 bg-[#0A0A0D]/80 hover:border-brand-red/40 transition-all duration-300 text-center">
                  <div className="text-3xl md:text-4xl font-black text-brand-red">
                    <CountUp to={portfolioStats.aiMlSystems} />+
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-2 uppercase tracking-wider font-mono">
                    AI / ML Systems
                  </div>
                </div>
                <div className="p-5 rounded-lg border border-white/10 bg-[#0A0A0D]/80 hover:border-brand-red/40 transition-all duration-300 text-center">
                  <div className="text-3xl md:text-4xl font-black text-brand-red">
                    <CountUp to={portfolioStats.liveDemos} />+
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-2 uppercase tracking-wider font-mono">
                    Live Demos
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="projects" className="relative py-24 md:py-32 z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="reveal text-center mb-14">
            <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">
              // Featured Work
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase text-white leading-tight">
              Projects &amp; <span className="gradient-text">Builds</span>
            </h2>
            <p className="text-base text-neutral-400 max-w-xl mx-auto mt-3 font-light">
              Flagship AI systems, custom-trained Transformers, and offline developer tools with benchmarks and pipeline diagrams.
            </p>
          </div>

          {/* Search and Category Filters */}
          <div className="reveal flex flex-col lg:flex-row items-center justify-between gap-5 mb-12 max-w-[1360px] mx-auto">
            <div className="relative w-full lg:w-80 flex items-center bg-white/[0.02] border border-white/10 rounded-lg px-4 py-3 text-sm text-neutral-300 focus-within:border-brand-red/60 focus-within:text-white transition-all duration-300">
              <Icon icon="mdi:magnify" className="text-xl mr-3 text-neutral-500" />
              <input
                id="search-projects"
                name="search-projects"
                type="text"
                placeholder="Search by name, tags, description..."
                aria-label="Search projects"
                value={searchQuery}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearchQuery(next);
                  if (next.trim() && selectedCategory === 'flagship') {
                    setSelectedCategory('all');
                  }
                }}
                className="bg-transparent border-none outline-none w-full text-white placeholder-neutral-500 text-sm pr-6"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 hover:text-white transition-colors cursor-pointer"
                  aria-label="Clear Search"
                >
                  <Icon icon="mdi:close" className="text-base" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full border text-xs font-mono transition-all duration-300 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-brand-red border-brand-red text-white shadow-[0_0_16px_rgba(185,28,28,0.4)]'
                      : 'bg-transparent border-white/10 text-neutral-400 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Projects Stage */}
          {filteredProjects.length > 0 ? (
            <ProjectStage3D key={`${selectedCategory}-${searchQuery}`} projects={filteredProjects} />
          ) : (
            <div className="text-center py-20 border border-white/5 bg-white/[0.01] rounded-xl max-w-md mx-auto">
              <Icon icon="mdi:alert-circle-outline" className="text-5xl text-neutral-600 mb-4 mx-auto" />
              <h3 className="text-base font-bold text-neutral-400">No projects found</h3>
              <p className="text-sm text-neutral-600 mt-2">No builds match your search parameters.</p>
            </div>
          )}

          <div className="reveal text-center mt-14">
            <a
              href={`${GITHUB_URL}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-white/10 rounded text-xs font-bold tracking-wider uppercase hover:border-brand-red/40 hover:bg-brand-maroon/20 transition-all duration-300 text-white cursor-pointer"
            >
              View All Repositories
              <Icon icon="mdi:arrow-right" className="text-sm" />
            </a>
          </div>
        </div>
      </section>

      {/* Tech Stack Section (Single-Source View: 3D Constellation OR Categorized Grid) */}
      <section id="tech" className="relative py-24 md:py-32 z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 max-w-[1360px] mx-auto">
            <div className="text-center md:text-left">
              <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">// Tech Stack</div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase text-white leading-tight">
                Tools &amp; <span className="gradient-text">Technologies</span>
              </h2>
              <p className="text-base text-neutral-400 max-w-md mt-3 font-light">
                Click any skill to filter matching builds in Projects.
              </p>
            </div>

            {is3DEnabled && (
              <div className="flex items-center self-center md:self-auto gap-1 p-1 rounded-lg border border-white/10 bg-[#0A0A0D]">
                <button
                  type="button"
                  onClick={() => setTechView('3d')}
                  className={`px-3 py-1.5 rounded text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                    techView === '3d' ? 'bg-brand-red text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon icon="mdi:orbit" className="text-sm" />
                  3D Sphere
                </button>
                <button
                  type="button"
                  onClick={() => setTechView('list')}
                  className={`px-3 py-1.5 rounded text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                    techView === 'list' ? 'bg-brand-red text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon icon="mdi:view-grid-outline" className="text-sm" />
                  Categorized
                </button>
              </div>
            )}
          </div>

          {/* Render either the 3D Constellation OR the Categorized Matrix (never duplicate all 38 pills) */}
          <div className="max-w-[1360px] mx-auto">
            {showTechSphere ? (
              <Suspense fallback={<div className="h-[420px] rounded-2xl bg-black/40 animate-pulse" />}>
                <TechConstellation3D
                  categories={TECH_CATEGORIES}
                  onSelectTech={handleSelectTechNode}
                  quality={quality}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TECH_CATEGORIES.map((cat) => (
                  <div
                    key={cat.title}
                    className="p-6 md:p-8 rounded-xl border border-white/10 bg-[#0A0A0D]/80 hover:border-brand-red/35 transition-all duration-300 min-h-[220px]"
                  >
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center bg-brand-maroon/25 text-brand-red flex-shrink-0">
                        <Icon icon={cat.icon} className="text-lg" />
                      </div>
                      <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider">
                        {cat.title}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {cat.pills.map((pill) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => handleSelectTechNode(pill)}
                          className="px-3 py-1.5 bg-white/[0.02] border border-white/10 text-xs md:text-sm text-neutral-300 font-medium rounded-md hover:border-brand-red hover:text-white transition-all duration-150 cursor-pointer"
                        >
                          {pill}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Tech Logo Filter Strip */}
          <div className="reveal mt-12 grid grid-cols-4 md:grid-cols-8 gap-4 max-w-4xl mx-auto">
            {TECH_LOGOS.map((logo) => (
              <button
                key={logo.label}
                type="button"
                title={`Filter ${logo.label} projects`}
                onClick={() => handleSelectTechNode(logo.label)}
                className="aspect-square rounded-xl border border-white/10 bg-[#0A0A0D]/80 flex items-center justify-center hover:border-brand-red/40 hover:bg-brand-maroon/15 hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <Icon
                  icon={logo.icon}
                  className={`text-3xl sm:text-4xl text-neutral-500 ${logo.hover} transition-colors duration-300`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Contribution Graph Section */}
      <section className="relative py-24 md:py-32 overflow-hidden z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-maroon/10 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
          <div className="reveal text-center mb-12">
            <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">
              // Consistency
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase text-white leading-tight">
              Contribution <span className="gradient-text">Graph</span>
            </h2>
            <p className="text-sm text-neutral-400 mt-3 font-light">
              Interactive 3D voxel skyline &amp; calendar of coding consistency
            </p>
          </div>

          <div className="reveal rounded-xl border border-white/10 bg-[#0A0A0D]/90 p-6 md:p-8 max-w-4xl mx-auto shadow-2xl relative">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/10">
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>
                    {totalContributions > 0 ? `${totalContributions} contributions` : 'GitHub Contributions'}
                  </span>
                  <span className="text-xs font-mono text-neutral-400 font-normal">
                    ({selectedYear === 'last' ? 'Last 12 Months' : selectedYear})
                  </span>
                </div>
                {dateRangeText && <p className="text-xs font-mono text-neutral-500 mt-0.5">{dateRangeText}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {is3DEnabled && (
                  <div className="flex items-center gap-1 mr-2 p-0.5 rounded-md border border-white/10 bg-black/50">
                    <button
                      type="button"
                      onClick={() => setContribView('3d')}
                      className={`px-2 py-1 text-[10px] font-mono uppercase rounded transition-colors cursor-pointer ${
                        contribView === '3d' ? 'bg-brand-red text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      3D City
                    </button>
                    <button
                      type="button"
                      onClick={() => setContribView('2d')}
                      className={`px-2 py-1 text-[10px] font-mono uppercase rounded transition-colors cursor-pointer ${
                        contribView === '2d' ? 'bg-brand-red text-white' : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      2D Grid
                    </button>
                  </div>
                )}

                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all duration-200 cursor-pointer ${
                      selectedYear === yr
                        ? 'bg-brand-red text-white font-medium shadow-[0_0_10px_rgba(185,28,28,0.5)]'
                        : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {yr === 'last' ? 'Last 12 Mo' : yr}
                  </button>
                ))}

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 p-1.5 rounded-md bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="View Profile on GitHub"
                >
                  <Icon icon="mdi:github" className="w-4 h-4" />
                </a>
              </div>
            </div>

            {is3DEnabled && contribView === '3d' ? (
              <Suspense fallback={<div className="h-[340px] rounded-lg bg-black/40 animate-pulse" />}>
                <ContributionCity3D
                  contributionGrid={contributionGrid}
                  maxDayCount={maxDayCount}
                  onHoverDay={setHoveredDay}
                  quality={quality}
                  reducedMotion={reducedMotion}
                />
              </Suspense>
            ) : (
              <div className="overflow-x-auto pb-2 relative">
                <div className="flex gap-[3px] mb-2 text-[10px] font-mono text-neutral-500 pl-8 relative h-4 select-none">
                  {contributionGrid.map((week, wIdx) => {
                    const dayWithDate = week.find((d) => d && d.date);
                    if (!dayWithDate) return <div key={wIdx} className="w-[12px] flex-shrink-0" />;

                    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    const [, mMonth] = dayWithDate.date.split('-').map(Number);
                    const monthVal = mMonth - 1;

                    let isNewMonth = wIdx === 0;
                    if (!isNewMonth) {
                      const prevWeek = contributionGrid[wIdx - 1];
                      const prevDayWithDate = prevWeek.find((d) => d && d.date);
                      if (prevDayWithDate) {
                        const [, pMonth] = prevDayWithDate.date.split('-').map(Number);
                        if (pMonth - 1 !== monthVal) isNewMonth = true;
                      }
                    }

                    return (
                      <div key={wIdx} className="w-[12px] relative flex-shrink-0">
                        {isNewMonth && (
                          <span className="absolute left-0 top-0 whitespace-nowrap">{monthNames[monthVal]}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-[3px] relative">
                  <div className="flex flex-col text-[9px] font-mono text-neutral-500 pr-2 w-6 relative select-none h-[102px]">
                    <span className="absolute top-[15px] left-0">Mon</span>
                    <span className="absolute top-[45px] left-0">Wed</span>
                    <span className="absolute top-[75px] left-0">Fri</span>
                  </div>

                  <div className="flex gap-[3px]">
                    {contributionGrid.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-[3px]">
                        {week.map((day, dIdx) => {
                          if (day.isPlaceholder) {
                            return <div key={dIdx} className="contrib-cell opacity-0 pointer-events-none" />;
                          }

                          let colorClass = 'bg-white/[0.04] border border-white/[0.02]';
                          if (day.level === 1) colorClass = 'bg-[#7f1d1d]';
                          else if (day.level === 2) colorClass = 'bg-[#b91c1c]';
                          else if (day.level === 3) colorClass = 'bg-[#ef4444]';
                          else if (day.level === 4) colorClass = 'bg-[#ff0033] shadow-[0_0_8px_rgba(255,0,51,0.6)]';

                          const tooltipText = day.date
                            ? `${day.count > 0 ? day.count : 'No'} contribution${day.count === 1 ? '' : 's'} on ${new Date(
                                `${day.date}T00:00:00Z`
                              ).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                timeZone: 'UTC',
                              })}`
                            : `Level ${day.level} activity`;

                          return (
                            <div
                              key={dIdx}
                              className={`contrib-cell ${colorClass} cursor-pointer relative`}
                              onMouseEnter={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(null)}
                              title={tooltipText}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pt-3 border-t border-white/5 text-[11px] font-mono text-neutral-400">
              <div className="flex items-center gap-3">
                {contribLoading ? (
                  <span className="text-amber-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    Syncing GitHub activity...
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Live Data Synced
                  </span>
                )}
                {hoveredDayText && (
                  <span className="text-white bg-brand-maroon/40 border border-brand-red/40 px-2.5 py-0.5 rounded">
                    {hoveredDayText}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-[10px] text-neutral-500">
                <span>Less</span>
                <div className="w-3 h-3 rounded-[2px] bg-white/[0.04] border border-white/[0.02]" />
                <div className="w-3 h-3 rounded-[2px] bg-[#7f1d1d]" />
                <div className="w-3 h-3 rounded-[2px] bg-[#b91c1c]" />
                <div className="w-3 h-3 rounded-[2px] bg-[#ef4444]" />
                <div className="w-3 h-3 rounded-[2px] bg-[#ff0033] shadow-[0_0_4px_rgba(255,0,51,0.8)]" />
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Timeline */}
      <section id="activity" className="relative py-24 md:py-32 z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="reveal flex flex-col lg:flex-row gap-16 xl:gap-24 max-w-[1360px] mx-auto">
            <div className="lg:w-1/3">
              <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">
                // Recent Activity
              </div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase text-white leading-tight">
                Latest <br />
                <span className="gradient-text">Activity</span>
              </h2>
              <p className="text-base text-neutral-400 font-light leading-relaxed mt-5">
                Stay updated with latest commits, repo stars, and open source creations.
              </p>
            </div>

            <div className="flex-1 space-y-0 relative pl-4">
              <div className="activity-line" />
              {activities.map((act, idx) => (
                <div key={idx} className="relative pl-12 pb-10 flex items-start gap-5 group">
                  <div className="absolute left-[7px] top-1.5 w-7 h-7 rounded-full border border-white/15 bg-[#050505] flex items-center justify-center z-10 group-hover:border-brand-red group-hover:scale-110 transition-all duration-300">
                    <Icon icon={act.icon} style={{ color: act.color }} className="text-sm" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-neutral-500 block mb-2">{act.time}</span>
                    <p className="text-sm md:text-base text-neutral-300 font-light leading-relaxed">
                      <span className="text-neutral-400">{act.title} </span>
                      <a
                        href={act.url || `https://github.com/${act.repo.includes('/') ? act.repo : `CODExGAMERZ/${act.repo}`}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-red hover:underline font-bold"
                      >
                        {act.repo}
                      </a>
                      {act.branch && <span className="font-mono text-neutral-600 text-xs"> [{act.branch}]</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interests Section */}
      <section id="interests" className="relative py-24 md:py-32 z-10">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="reveal text-center mb-16">
            <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">// Research</div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight uppercase text-white leading-tight">
              Research <span className="gradient-text">Interests</span>
            </h2>
            <p className="text-base text-neutral-400 max-w-md mx-auto mt-3 font-light">
              Topics I&apos;m passionate about exploring and building with.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-[1360px] mx-auto">
            {INTERESTS.map((interest) => (
              <InterestCard
                interest={interest}
                key={interest.title}
                tiltEnabled={!reducedMotion}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section (Recruiter-Ready: Email, LinkedIn, GitHub + Resume) */}
      <section id="contact" className="relative py-24 md:py-32 z-10 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none" />

        {is3DEnabled ? (
          <Suspense fallback={null}>
            <ContactBeacon3D quality={quality} reducedMotion={reducedMotion} />
          </Suspense>
        ) : (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-red/5 rounded-full blur-[150px] pointer-events-none" />
        )}

        <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
          <div className="reveal max-w-3xl mx-auto text-center">
            <div className="text-[10px] font-mono tracking-widest text-brand-red uppercase mb-3">// Get In Touch</div>
            <h2 className="text-3xl md:text-6xl font-black tracking-tighter uppercase mb-6 text-white leading-tight">
              Let&apos;s <span className="gradient-text">Connect</span>
            </h2>
            <p className="text-base md:text-lg text-neutral-300 font-light leading-relaxed mb-12">
              Seeking AI Engineer / ML Engineer roles and systems collaborations. Reach out directly below.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto mb-10">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="p-6 rounded-xl border border-white/10 bg-[#0A0A0D]/80 backdrop-blur-sm hover:border-brand-red/50 hover:bg-brand-maroon/15 hover:-translate-y-1 transition-all duration-300 group flex flex-col items-center justify-center min-h-[145px]"
              >
                <Icon icon="mdi:email-outline" className="text-4xl text-brand-red group-hover:text-white transition-colors mb-3" />
                <div className="text-sm font-bold tracking-wider text-white uppercase font-mono">Email</div>
                <div className="text-[11px] font-mono text-neutral-400 mt-1 truncate max-w-full">{CONTACT_EMAIL}</div>
              </a>

              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="p-6 rounded-xl border border-white/10 bg-[#0A0A0D]/80 backdrop-blur-sm hover:border-brand-red/50 hover:bg-brand-maroon/15 hover:-translate-y-1 transition-all duration-300 group flex flex-col items-center justify-center min-h-[145px]"
              >
                <Icon icon="mdi:linkedin" className="text-4xl text-neutral-300 group-hover:text-sky-400 transition-colors mb-3" />
                <div className="text-sm font-bold tracking-wider text-white uppercase font-mono">LinkedIn</div>
                <div className="text-[11px] font-mono text-neutral-400 mt-1">aryan-00b150242</div>
              </a>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="p-6 rounded-xl border border-white/10 bg-[#0A0A0D]/80 backdrop-blur-sm hover:border-brand-red/50 hover:bg-brand-maroon/15 hover:-translate-y-1 transition-all duration-300 group flex flex-col items-center justify-center min-h-[145px]"
              >
                <Icon icon="mdi:github" className="text-4xl text-neutral-300 group-hover:text-white transition-colors mb-3" />
                <div className="text-sm font-bold tracking-wider text-white uppercase font-mono">GitHub</div>
                <div className="text-[11px] font-mono text-neutral-400 mt-1">@CODExGAMERZ</div>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-3 px-5 py-3 rounded-xl border border-white/10 bg-[#0A0A0D]/90 cursor-pointer hover:border-brand-red/40 transition-all duration-300"
              >
                <Icon icon="mdi:content-copy" className="text-brand-red text-base" />
                <span className="text-sm font-mono text-neutral-200">{CONTACT_EMAIL}</span>
                <span className="text-xs text-neutral-500 font-mono">{copyFeedback}</span>
              </button>

              <a
                href={RESUME_PATH}
                download="Aryan_Resume.pdf"
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl border border-brand-red/40 bg-brand-maroon/25 hover:bg-brand-maroon/40 text-xs font-mono uppercase tracking-wider text-white transition-all"
              >
                <Icon icon="mdi:file-download-outline" className="text-base text-brand-red" />
                Download Resume
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-[#0A0A0D]/80 hover:border-pink-500/40 text-xs font-mono text-neutral-400 hover:text-white transition-all"
              >
                <Icon icon="mdi:instagram" className="text-base text-pink-400" />
                @aryannotsinha
              </a>
            </div>

            <blockquote className="border-l-2 border-brand-red pl-5 italic text-neutral-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed text-left bg-black/35 py-3 pr-4 rounded-r-lg">
              &quot;I enjoy building systems that are efficient, understandable, and genuinely useful — whether
              it&apos;s a custom-trained LLM, a developer tool, or a responsive caching client.&quot;
            </blockquote>
          </div>
        </div>
      </section>

      {/* Footer (Cleaned Up, Zero Duplication) */}
      <footer className="relative py-10 border-t border-white/5 bg-brand-dark z-10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full border border-white/15 overflow-hidden flex items-center justify-center bg-white">
                <img src="/avatar.png" alt="Aryan" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs md:text-sm font-mono text-neutral-500">
                &copy; 2026 Aryan (CODExGAMERZ).
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
              <span>Built with</span>
              <Icon icon="mdi:heart" className="text-brand-red text-sm animate-pulse" />
              <span>using React, Three.js &amp; WebGL</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Notification (Conditionally mounted only when visible) */}
      {toastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-6 py-4 rounded-lg bg-[#0A0A0D] border border-brand-red/30 shadow-2xl shadow-black/50 flex items-center gap-3.5 pointer-events-none"
        >
          <Icon icon="mdi:check-circle" className="text-brand-red text-lg" />
          <span className="text-sm font-medium text-white">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
