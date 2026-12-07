import { useState } from 'react';
import use3DTilt from '../hooks/use3DTilt';

export default function InteractiveTerminal({ portfolioStats, gitStats, tiltEnabled = true }) {
  const terminalRef = use3DTilt(5, 1.01, tiltEnabled);
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div
      ref={terminalRef}
      className="rounded-xl border border-white/10 bg-[#0A0A0C]/95 overflow-hidden shadow-2xl shadow-black/70 tilt-card card-glow"
    >
      <div className="flex items-center justify-between px-4 py-3 bg-[#08080A] border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
          <span className="ml-2 text-[11px] font-mono text-neutral-500">
            {activeTab === 'profile' ? 'developer.js' : activeTab === 'runtime' ? 'runtime.json' : 'telemetry.sh'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[
            { id: 'profile', label: 'profile' },
            { id: 'runtime', label: 'runtime' },
            { id: 'telemetry', label: 'telemetry' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-0.5 text-[10px] font-mono rounded transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-brand-red/25 text-brand-red border border-brand-red/40'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 font-mono text-xs sm:text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap tilt-layer-1 min-h-[290px]">
        {activeTab === 'profile' && (
          <>
            <p className="text-green-400">$ cat profile.js</p>
            <p className="text-neutral-400 mt-3">
              const <span className="text-blue-400">developer</span> = &#123;
            </p>
            <p className="text-neutral-400 ml-4">
              name: <span className="text-yellow-300">&quot;Aryan&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              handle: <span className="text-yellow-300">&quot;CODExGAMERZ&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              role: <span className="text-yellow-300">&quot;AI Engineer &amp; Systems Developer&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              flagship: <span className="text-yellow-300">&quot;Homogenous (Local AI Agent CLI)&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              location: <span className="text-yellow-300">&quot;India&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              specialties: [<span className="text-yellow-300">&quot;Agentic AI&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;Local-First LLMs&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;Zero-Trust Sandboxing&quot;</span>],
            </p>
            <p className="text-neutral-400 ml-4">
              languages: [<span className="text-yellow-300">&quot;TypeScript&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;Python&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;C&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;Kotlin&quot;</span>]
            </p>
            <p className="text-neutral-400">&#125;;</p>
          </>
        )}

        {activeTab === 'runtime' && (
          <>
            <p className="text-green-400">$ cat runtime.json</p>
            <p className="text-neutral-400 mt-3">&#123;</p>
            <p className="text-neutral-400 ml-4">
              &quot;focus&quot;: <span className="text-yellow-300">&quot;Client-first AI &amp; low-latency tooling&quot;</span>,
            </p>
            <p className="text-neutral-400 ml-4">
              &quot;inference&quot;: [<span className="text-yellow-300">&quot;Ollama&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;GGUF&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;LM Studio&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;vLLM&quot;</span>],
            </p>
            <p className="text-neutral-400 ml-4">
              &quot;retrieval&quot;: [<span className="text-yellow-300">&quot;Qdrant&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;FAISS&quot;</span>,{' '}
              <span className="text-yellow-300">&quot;LangGraph&quot;</span>],
            </p>
            <p className="text-neutral-400 ml-4">
              &quot;security&quot;: <span className="text-yellow-300">&quot;AES-256-GCM + OS Keychain&quot;</span>
            </p>
            <p className="text-neutral-400">&#125;</p>
          </>
        )}

        {activeTab === 'telemetry' && (
          <>
            <p className="text-green-400">$ ./telemetry.sh --live</p>
            <p className="text-neutral-300 mt-3">
              [OK] Shipped Builds ....... <span className="text-brand-red font-bold">{portfolioStats.totalBuilt}</span>
            </p>
            <p className="text-neutral-300">
              [OK] AI / ML Systems ...... <span className="text-brand-red font-bold">{portfolioStats.aiMlSystems}</span>
            </p>
            <p className="text-neutral-300">
              [OK] Live Deployments ..... <span className="text-brand-red font-bold">{portfolioStats.liveDemos}</span>
            </p>
            <p className="text-neutral-300">
              [OK] Public GitHub Repos .. <span className="text-brand-red font-bold">{gitStats.repos}</span>
            </p>
            <p className="text-neutral-400 mt-2">
              status: <span className="text-emerald-400">ONLINE · READY TO BUILD</span>
            </p>
          </>
        )}

        <p className="text-green-400 mt-3">
          $ <span className="terminal-cursor h-4 w-1.5" />
        </p>
      </div>
    </div>
  );
}
