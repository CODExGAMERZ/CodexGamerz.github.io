import { Icon } from '@iconify/react';
import use3DTilt from '../hooks/use3DTilt';

export function ProjectCard({ project, tiltEnabled = true }) {
  const cardRef = use3DTilt(7, 1.015, tiltEnabled);

  return (
    <div
      ref={cardRef}
      className="card-glow relative rounded-xl border border-white/10 bg-[#0A0A0D]/90 p-6 md:p-8 flex flex-col justify-between tilt-card group hover:border-brand-red/40 min-h-[360px]"
    >
      <div className="tilt-layer-1">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg border border-white/10 flex items-center justify-center bg-brand-maroon/30 text-brand-red group-hover:border-brand-red group-hover:text-white transition-all duration-300 flex-shrink-0 tilt-layer-2">
              {project.icon || <Icon icon="mdi:folder-code-outline" className="text-2xl" />}
            </div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight text-white group-hover:text-brand-red transition-colors">
              {project.title}
            </h3>
          </div>
          <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 bg-white/5 px-2.5 py-1 rounded border border-white/5 flex-shrink-0">
            {project.category}
          </span>
        </div>

        <p className="text-sm text-neutral-300 leading-relaxed font-light mb-5">
          {project.desc}
        </p>

        {project.features && (
          <ul className="text-xs md:text-sm text-neutral-400 space-y-1.5 mb-6 list-disc pl-5 font-light">
            {project.features.map((feat, i) => (
              <li key={i}>{feat}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="tilt-layer-1">
        <div className="flex flex-wrap gap-2 mb-5">
          {project.tags.map((tag, i) => (
            <span
              key={i}
              className="text-xs font-mono text-neutral-400 bg-white/[0.02] border border-white/5 px-2 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-white/5 tilt-layer-2">
          {project.links.map((link, i) => (
            <a
              key={i}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold tracking-wider uppercase flex items-center gap-2 transition-colors text-neutral-400 hover:text-white"
            >
              <Icon icon={link.isDemo ? 'mdi:open-in-new' : 'mdi:github'} className="text-base" />
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function InterestCard({ interest, tiltEnabled = true }) {
  const cardRef = use3DTilt(7, 1.015, tiltEnabled);

  return (
    <div
      ref={cardRef}
      className="card-glow relative rounded-xl border border-white/10 bg-[#0A0A0D]/90 p-6 md:p-8 flex flex-col justify-between tilt-card group hover:border-brand-red/40 min-h-[160px]"
    >
      <div className="flex items-start gap-4 md:gap-5 tilt-layer-1">
        <div className="w-12 h-12 rounded-lg border border-white/10 flex items-center justify-center bg-brand-maroon/30 text-brand-red group-hover:border-brand-red group-hover:text-white transition-all duration-300 flex-shrink-0 tilt-layer-2">
          {interest.icon}
        </div>
        <div>
          <h3 className="text-base md:text-lg font-bold text-white group-hover:text-brand-red transition-colors mb-2">
            {interest.title}
          </h3>
          <p className="text-xs md:text-sm text-neutral-400 leading-relaxed font-light">
            {interest.desc}
          </p>
        </div>
      </div>
    </div>
  );
}
