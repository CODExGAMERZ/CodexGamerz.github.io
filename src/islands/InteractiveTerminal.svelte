<script lang="ts">
  import { onMount } from 'svelte';
  import { attachTilt, updateSlidingPill } from '../lib/motion';
  import { subscribeGitHubData } from '../lib/githubData';

  interface Props {
    portfolioStats: {
      totalBuilt: number;
      aiMlSystems: number;
      liveDemos: number;
    };
    initialRepos: number;
  }

  let { portfolioStats, initialRepos }: Props = $props();

  type TabId = 'profile' | 'runtime' | 'telemetry';
  const tabs: { id: TabId; label: string; filename: string }[] = [
    { id: 'profile', label: 'profile', filename: 'developer.js' },
    { id: 'runtime', label: 'runtime', filename: 'runtime.json' },
    { id: 'telemetry', label: 'telemetry', filename: 'telemetry.sh' },
  ];

  let activeTab = $state<TabId>('profile');
  let reposCount = $state(0);
  $effect(() => {
    if (reposCount === 0) reposCount = initialRepos;
  });

  let groupEl = $state<HTMLDivElement | null>(null);
  let pillEl = $state<HTMLSpanElement | null>(null);
  let tabRefs = $state<Record<string, HTMLButtonElement | null>>({});

  function syncPill(immediate = false) {
    updateSlidingPill(groupEl, tabRefs[activeTab] ?? null, pillEl, immediate);
  }

  onMount(() => {
    const unsub = subscribeGitHubData((data) => {
      reposCount = data.gitStats.repos;
    });

    const ro = new ResizeObserver(() => syncPill(true));
    if (groupEl) ro.observe(groupEl);
    requestAnimationFrame(() => syncPill(true));
    document.fonts?.ready.then(() => syncPill(true));

    return () => {
      unsub();
      ro.disconnect();
    };
  });

  $effect(() => {
    void activeTab;
    syncPill(false);
  });

  const activeFilename = $derived(tabs.find((t) => t.id === activeTab)?.filename ?? 'developer.js');
</script>

<div use:attachTilt={{ maxRotation: 4.5, scale: 1.008 }} class="surface-card card-interactive tilt-card overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#09090E] border-b border-white/8">
    <div class="flex items-center gap-2">
      <span class="w-3 h-3 rounded-full bg-red-500/85" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-full bg-amber-400/85" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-full bg-emerald-500/85" aria-hidden="true"></span>
      <span class="ml-2 text-[11px] font-mono text-[#A3A3A3]">{activeFilename}</span>
    </div>

    <div
      bind:this={groupEl}
      class="pill-group p-0.5 rounded-lg bg-[#16161F] border border-white/8"
      role="tablist"
      aria-label="Terminal views"
    >
      <span bind:this={pillEl} class="pill-indicator term-pill" aria-hidden="true"></span>
      {#each tabs as tab (tab.id)}
        <button
          bind:this={tabRefs[tab.id]}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onclick={() => (activeTab = tab.id)}
          class="term-tab"
          data-active={activeTab === tab.id ? 'true' : 'false'}
        >
          {tab.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="p-5 sm:p-6 font-mono text-xs sm:text-sm md:text-[15px] leading-relaxed break-words min-h-[268px]">
    {#if activeTab === 'profile'}
      <p class="text-emerald-400 m-0">$ cat profile.js</p>
      <p class="text-[#D4D4D8] mt-3 mb-0">const <span class="text-sky-300">developer</span> = &#123;</p>
      <p class="text-[#D4D4D8] ml-4 my-0">name: <span class="text-amber-300">&quot;Aryan&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">handle: <span class="text-amber-300">&quot;CODExGAMERZ&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">role: <span class="text-amber-300">&quot;AI Engineer &amp; Systems Developer&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">flagship: <span class="text-amber-300">&quot;Homogenous (Local AI Agent CLI)&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">location: <span class="text-amber-300">&quot;India&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">specialties: [<span class="text-amber-300">&quot;Agentic AI&quot;</span>, <span class="text-amber-300">&quot;Local-First LLMs&quot;</span>, <span class="text-amber-300">&quot;Zero-Trust Sandboxing&quot;</span>],</p>
      <p class="text-[#D4D4D8] ml-4 my-0">languages: [<span class="text-amber-300">&quot;TypeScript&quot;</span>, <span class="text-amber-300">&quot;Python&quot;</span>, <span class="text-amber-300">&quot;C&quot;</span>, <span class="text-amber-300">&quot;Kotlin&quot;</span>]</p>
      <p class="text-[#D4D4D8] my-0">&#125;;</p>
    {:else if activeTab === 'runtime'}
      <p class="text-emerald-400 m-0">$ cat runtime.json</p>
      <p class="text-[#D4D4D8] mt-3 mb-0">&#123;</p>
      <p class="text-[#D4D4D8] ml-4 my-0">&quot;focus&quot;: <span class="text-amber-300">&quot;Client-first AI &amp; low-latency tooling&quot;</span>,</p>
      <p class="text-[#D4D4D8] ml-4 my-0">&quot;inference&quot;: [<span class="text-amber-300">&quot;Ollama&quot;</span>, <span class="text-amber-300">&quot;GGUF&quot;</span>, <span class="text-amber-300">&quot;LM Studio&quot;</span>, <span class="text-amber-300">&quot;vLLM&quot;</span>],</p>
      <p class="text-[#D4D4D8] ml-4 my-0">&quot;retrieval&quot;: [<span class="text-amber-300">&quot;Qdrant&quot;</span>, <span class="text-amber-300">&quot;FAISS&quot;</span>, <span class="text-amber-300">&quot;LangGraph&quot;</span>],</p>
      <p class="text-[#D4D4D8] ml-4 my-0">&quot;security&quot;: <span class="text-amber-300">&quot;AES-256-GCM + OS Keychain&quot;</span></p>
      <p class="text-[#D4D4D8] my-0">&#125;</p>
    {:else}
      <p class="text-emerald-400 m-0">$ ./telemetry.sh --live</p>
      <p class="text-[#F5F5F7] mt-3 mb-0">[OK] Shipped Builds ....... <span class="text-[#FF5C6C] font-bold">{portfolioStats.totalBuilt}</span></p>
      <p class="text-[#F5F5F7] my-0">[OK] AI / ML Systems ...... <span class="text-[#FF5C6C] font-bold">{portfolioStats.aiMlSystems}</span></p>
      <p class="text-[#F5F5F7] my-0">[OK] Live Deployments ..... <span class="text-[#FF5C6C] font-bold">{portfolioStats.liveDemos}</span></p>
      <p class="text-[#F5F5F7] my-0">[OK] Public GitHub Repos .. <span class="text-[#FF5C6C] font-bold">{reposCount}</span></p>
      <p class="text-[#D4D4D8] mt-2 mb-0">status: <span class="text-emerald-400">ONLINE · READY TO BUILD</span></p>
    {/if}

    <p class="text-emerald-400 mt-3 mb-0">$ <span class="terminal-cursor" aria-hidden="true"></span></p>
  </div>
</div>

<style>
  .term-pill {
    border-radius: 0.45rem;
    background: linear-gradient(135deg, rgba(185, 28, 28, 0.55), rgba(194, 65, 12, 0.4));
    border: 1px solid rgba(255, 92, 108, 0.55);
  }

  .term-tab {
    position: relative;
    z-index: 1;
    min-height: 28px;
    padding: 0 0.6rem;
    border-radius: 0.45rem;
    background: transparent;
    border: none;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    color: #A3A3A3;
    cursor: pointer;
    transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .term-tab[data-active='true'] {
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .term-tab:hover {
      color: #FFFFFF;
    }
  }
</style>
