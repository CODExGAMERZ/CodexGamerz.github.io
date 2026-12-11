import { useState, useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import ProjectArchitecturePreview from './ProjectArchitecturePreview';

export default function ProjectStage3D({ projects }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const dragStartX = useRef(null);

  const safeIndex = projects.length > 0 ? Math.min(activeIndex, projects.length - 1) : 0;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % Math.max(projects.length, 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + projects.length) % Math.max(projects.length, 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projects.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % projects.length);
  };

  const onPointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    dragStartX.current = e.clientX;
  };

  const onPointerUp = (e) => {
    if (dragStartX.current === null) return;
    const diff = dragStartX.current - e.clientX;
    dragStartX.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
  };

  const getRelativeOffset = (index) => {
    let diff = index - safeIndex;
    const total = projects.length;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div
      className="relative max-w-[1360px] mx-auto select-none cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragStartX.current = null;
      }}
    >
      {/* 3D Curved Stage */}
      <div
        className="relative h-[560px] sm:h-[520px] flex items-center justify-center overflow-hidden"
        style={{ perspective: '1450px' }}
      >
        {projects.map((project, idx) => {
          const offset = getRelativeOffset(idx);
          const absOffset = Math.abs(offset);
          if (absOffset > 2) return null;

          const isCenter = offset === 0;
          const translateX = offset * 350;
          const translateZ = -absOffset * 185;
          const rotateY = offset * -24;
          const scale = isCenter ? 1 : Math.max(0.76, 1 - absOffset * 0.12);
          const opacity = isCenter ? 1 : Math.max(0.28, 1 - absOffset * 0.36);

          return (
            <div
              key={project.title}
              onClick={() => !isCenter && setActiveIndex(idx)}
              style={{
                transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex: 30 - absOffset * 10,
                transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
              }}
              className={`absolute w-[90vw] max-w-[470px] min-h-[450px] rounded-2xl border p-6 md:p-7 flex flex-col justify-between bg-[#0A0A0D]/95 backdrop-blur-md ${
                isCenter
                  ? 'border-brand-red/60 shadow-[0_25px_70px_-15px_rgba(185,28,28,0.4)]'
                  : 'border-white/10 cursor-pointer hover:border-brand-red/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3.5 gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-lg border border-white/10 flex items-center justify-center bg-brand-maroon/35 text-brand-red flex-shrink-0">
                      {project.icon}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold tracking-tight text-white truncate">
                      {project.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 bg-white/5 px-2.5 py-1 rounded border border-white/5 flex-shrink-0">
                    {project.category}
                  </span>
                </div>

                {/* Live Benchmark / Metric Chips */}
                {project.metrics && project.metrics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3.5">
                    {project.metrics.map((metric) => (
                      <span
                        key={metric}
                        className="text-[10px] font-mono font-semibold text-brand-red bg-brand-maroon/25 border border-brand-red/35 px-2 py-0.5 rounded"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light mb-3.5">
                  {project.desc}
                </p>

                {/* Embedded Architecture Diagram for Visual/Systems Builds */}
                {project.diagram ? (
                  <ProjectArchitecturePreview diagramKey={project.diagram} />
                ) : (
                  project.features && (
                    <ul className="text-xs text-neutral-400 space-y-1.5 mb-4 list-disc pl-5 font-light">
                      {project.features.slice(0, 3).map((feat, i) => (
                        <li key={i} className="line-clamp-2">
                          {feat}
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.tags.slice(0, 6).map((tag, i) => (
                    <span
                      key={i}
                      className="text-[11px] font-mono text-neutral-300 bg-white/[0.03] border border-white/10 px-2 py-0.5 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                  {project.tags.length > 6 && (
                    <span className="text-[11px] font-mono text-neutral-500 px-1.5 py-0.5">
                      +{project.tags.length - 6}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 pt-3.5 border-t border-white/10">
                  {project.links.map((link, i) => (
                    <a
                      key={i}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold tracking-wider uppercase flex items-center gap-2 text-neutral-300 hover:text-brand-red transition-colors"
                    >
                      <Icon icon={link.isDemo ? 'mdi:open-in-new' : 'mdi:github'} className="text-base" />
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick-Jump Dots + Prev/Next Controls */}
      <div className="flex flex-col items-center gap-3 mt-3">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous project"
            className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.03] hover:border-brand-red hover:bg-brand-maroon/25 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <Icon icon="mdi:chevron-left" className="text-xl" />
          </button>

          <div className="text-xs font-mono text-neutral-400 px-3.5 py-1.5 rounded-full border border-white/10 bg-black/50">
            <span className="text-white font-bold">{safeIndex + 1}</span> / {projects.length}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next project"
            className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.03] hover:border-brand-red hover:bg-brand-maroon/25 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <Icon icon="mdi:chevron-right" className="text-xl" />
          </button>
        </div>

        {projects.length <= 10 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-2xl">
            {projects.map((p, i) => (
              <button
                key={p.title}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-mono border transition-all cursor-pointer ${
                  i === safeIndex
                    ? 'bg-brand-maroon/40 border-brand-red text-white'
                    : 'bg-white/[0.02] border-white/10 text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {p.title.replace(/\s*\(.*?\)/g, '')}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
