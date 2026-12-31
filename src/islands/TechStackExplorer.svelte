<script lang="ts">
  import { onMount } from 'svelte';
  import { TECH_CATEGORIES, TECH_LOGOS } from '../data/skills';
  import { subscribePerfState, type PerfState } from '../lib/perfTier';
  import { dispatchProjectFilter, updateSlidingPill } from '../lib/motion';
  import { mountWhenNear } from '../three/mountWhenNear';
  import type { ConstellationNode, TechConstellationHandle } from '../three/techConstellation';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  let perf = $state<PerfState | null>(null);
  let techView = $state<'3d' | 'list'>('3d');
  let activeCatFilter = $state<string>('All');
  let hoveredNode = $state<ConstellationNode | null>(null);
  let sceneReady = $state(false);
  let nodes = $state<ConstellationNode[]>([]);

  let modeGroupEl = $state<HTMLDivElement | null>(null);
  let modePillEl = $state<HTMLSpanElement | null>(null);
  let modeRefs = $state<Record<string, HTMLButtonElement | null>>({});

  let sphereWrapEl = $state<HTMLDivElement | null>(null);
  let canvasHostEl = $state<HTMLDivElement | null>(null);
  let labelRefs = $state<(HTMLButtonElement | null)[]>([]);

  let constellationMod: typeof import('../three/techConstellation') | null = null;
  let sceneHandle: TechConstellationHandle | null = null;
  let cancelMount: (() => void) | null = null;
  let disposed = false;

  const showSphere = $derived(Boolean(perf?.is3DEnabled) && techView === '3d');

  function syncModePill(immediate = false) {
    updateSlidingPill(modeGroupEl, modeRefs[techView] ?? null, modePillEl, immediate);
  }

  function destroyScene() {
    cancelMount?.();
    cancelMount = null;
    sceneHandle?.dispose();
    sceneHandle = null;
    sceneReady = false;
  }

  function startLazyScene() {
    if (!showSphere || !sphereWrapEl || !canvasHostEl || !perf?.is3DEnabled) return;
    destroyScene();
    const host = canvasHostEl;
    const wrap = sphereWrapEl;

    cancelMount = mountWhenNear(wrap, {
      rootMargin: '260px 0px',
      onEnter: () => {
        void import('../three/techConstellation').then((mod) => {
          if (disposed || !showSphere || !perf?.is3DEnabled) return;
          constellationMod = mod;
          const initial = mod.buildConstellationNodes(TECH_CATEGORIES, activeCatFilter);
          nodes = initial;
          requestAnimationFrame(() => {
            if (disposed || !showSphere || !perf?.is3DEnabled) return;
            const canvasBox = host.parentElement ?? wrap;
            sceneHandle = mod.mount(host, canvasBox, initial, {
              categories: TECH_CATEGORIES,
              initialCategory: activeCatFilter,
              quality: perf.quality,
              reducedMotion: perf.reducedMotion,
              getLabelElements: () => labelRefs,
              isPaused: () => hoveredNode !== null,
              onReady: () => {
                sceneReady = true;
              },
            });
          });
        });
      },
    });
  }

  function handleCategoryChange(catTitle: string) {
    activeCatFilter = catTitle;
    if (constellationMod && sceneHandle) {
      const next = constellationMod.buildConstellationNodes(TECH_CATEGORIES, catTitle);
      nodes = next;
      labelRefs.length = next.length;
      hoveredNode = null;
      requestAnimationFrame(() => {
        sceneHandle?.setCategory(next);
      });
    }
  }

  onMount(() => {
    const unsub = subscribePerfState((next) => {
      perf = next;
      if (!next.is3DEnabled) destroyScene();
    });

    const ro = new ResizeObserver(() => syncModePill(true));
    if (modeGroupEl) ro.observe(modeGroupEl);
    requestAnimationFrame(() => syncModePill(true));
    document.fonts?.ready.then(() => syncModePill(true));

    return () => {
      disposed = true;
      unsub();
      destroyScene();
      ro.disconnect();
    };
  });

  $effect(() => {
    void techView;
    void perf?.is3DEnabled;
    void sphereWrapEl;
    void canvasHostEl;
    syncModePill(false);
    if (showSphere && sphereWrapEl && canvasHostEl && !sceneHandle) {
      startLazyScene();
    } else if (!showSphere) {
      destroyScene();
    }
  });
</script>

<div class="flex flex-col items-center text-center gap-6 mb-10 max-w-[1360px] mx-auto">
  <div class="max-w-xl mx-auto">
    <div class="text-xs font-mono tracking-widest text-[#FF5C6C] uppercase mb-3">// Tech Stack</div>
    <h2 class="text-3xl md:text-5xl font-bold tracking-tight uppercase text-[#F5F5F7] leading-tight">
      Tools &amp; <span class="gradient-text">Technologies</span>
    </h2>
    <p class="text-base text-[#A3A3A3] max-w-md mt-3 mx-auto">
      Click any skill to filter matching builds in Projects.
    </p>
  </div>

  {#if perf?.is3DEnabled}
    <div
      bind:this={modeGroupEl}
      class="pill-group gap-1 p-1 rounded-xl border border-white/10 bg-[#0E0E14]"
      role="tablist"
      aria-label="Tech stack view mode"
    >
      <span bind:this={modePillEl} class="pill-indicator mode-pill" aria-hidden="true"></span>
      <button
        bind:this={modeRefs['3d']}
        type="button"
        role="tab"
        aria-selected={techView === '3d'}
        onclick={() => (techView = '3d')}
        class="mode-btn"
        data-active={techView === '3d' ? 'true' : 'false'}
      >
        <SvelteIcon name="mdi:orbit" class="w-4 h-4" />
        <span>3D Sphere</span>
      </button>
      <button
        bind:this={modeRefs['list']}
        type="button"
        role="tab"
        aria-selected={techView === 'list'}
        onclick={() => (techView = 'list')}
        class="mode-btn"
        data-active={techView === 'list' ? 'true' : 'false'}
      >
        <SvelteIcon name="mdi:view-grid-outline" class="w-4 h-4" />
        <span>Categorized</span>
      </button>
    </div>
  {/if}
</div>

<div class="max-w-[1360px] mx-auto">
  {#if showSphere}
    <div
      bind:this={sphereWrapEl}
      class="sphere-stage relative w-full h-[460px] sm:h-[580px] rounded-2xl border border-white/[0.08] overflow-hidden flex flex-col"
    >
      <!-- Dedicated Top HUD Bar (never overlaps the 3D sphere pills!) -->
      <div class="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 border-b border-white/[0.06] bg-[#0B0B12]/92">
        <div class="flex items-center justify-center sm:justify-start gap-2 min-w-0">
          <span class="w-1.5 h-1.5 rounded-full bg-[#FF5C6C] flex-shrink-0" aria-hidden="true"></span>
          <span class="text-[11px] font-mono uppercase tracking-wider text-[#D4D4D8] truncate">
            {hoveredNode
              ? `${hoveredNode.category} · Filter "${hoveredNode.label}"`
              : 'Drag to spin · Click to filter'}
          </span>
        </div>

        <div class="flex flex-wrap items-center justify-center sm:justify-end gap-1 p-1 rounded-xl bg-[#12121C] border border-white/[0.08]">
          {#each ['All', ...TECH_CATEGORIES.map((c) => c.title)] as catTitle (catTitle)}
            <button
              type="button"
              onclick={() => handleCategoryChange(catTitle)}
              class={`sphere-filter ${activeCatFilter === catTitle ? 'sphere-filter--active' : ''}`}
            >
              {catTitle}
            </button>
          {/each}
        </div>
      </div>

      <!-- 3D Sphere Viewport -->
      <div class="relative flex-1 min-h-0 cursor-grab active:cursor-grabbing overflow-hidden" style="touch-action: pan-y;">
        <!-- Skeleton handoff -->
        <div
          class="absolute inset-0 skeleton-surface flex items-center justify-center transition-opacity duration-400"
          style={`opacity: ${sceneReady ? 0 : 1}; pointer-events: none;`}
          aria-hidden={sceneReady}
        >
          <div class="w-40 h-40 rounded-full border border-[#FF5C6C]/25 animate-spin-slow"></div>
        </div>

        <div
          bind:this={canvasHostEl}
          class="absolute inset-0 pointer-events-none transition-opacity duration-400"
          style={`opacity: ${sceneReady ? 1 : 0};`}
        ></div>

        <!-- Projected Interactive Skill Nodes -->
        <div
          class="absolute inset-0 overflow-hidden transition-opacity duration-400"
          style={`opacity: ${sceneReady ? 1 : 0};`}
        >
          {#each nodes as node, idx (node.id)}
            {@const isHovered = hoveredNode?.id === node.id}
            <button
              bind:this={labelRefs[idx]}
              type="button"
              onpointerenter={() => (hoveredNode = node)}
              onpointerleave={() => (hoveredNode = null)}
              onfocus={() => (hoveredNode = node)}
              onblur={() => (hoveredNode = null)}
              onclick={() => dispatchProjectFilter(node.label)}
              class={`sphere-node ${isHovered ? 'sphere-node--active' : ''}`}
            >
              {node.label}
            </button>
          {/each}
        </div>
      </div>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each TECH_CATEGORIES as cat (cat.title)}
        <div class="p-6 md:p-7 surface-card card-interactive min-h-[220px]">
          <div class="flex items-center gap-3.5 mb-5">
            <div class="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center bg-[#B91C1C]/20 text-[#FF5C6C] flex-shrink-0">
              <SvelteIcon name={cat.icon} class="w-5 h-5" />
            </div>
            <h3 class="text-base font-bold text-[#F5F5F7] uppercase font-mono tracking-wider">
              {cat.title}
            </h3>
          </div>
          <div class="flex flex-wrap gap-2">
            {#each cat.pills as pill (pill)}
              <button
                type="button"
                onclick={() => dispatchProjectFilter(pill)}
                class="btn btn-secondary min-h-[44px] text-xs font-mono normal-case tracking-normal px-3.5"
              >
                {pill}
              </button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<!-- Quick Tech Logo Filter Strip -->
<div class="mt-10 grid grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4 max-w-4xl mx-auto">
  {#each TECH_LOGOS as logo (logo.label)}
    <button
      type="button"
      title={`Filter ${logo.label} projects`}
      aria-label={`Filter ${logo.label} projects`}
      onclick={() => dispatchProjectFilter(logo.label)}
      class={`aspect-square min-h-[56px] surface-card card-interactive flex items-center justify-center text-[#A3A3A3] cursor-pointer ${logo.hover}`}
    >
      <SvelteIcon name={logo.icon} class="w-8 h-8 sm:w-9 sm:h-9" />
    </button>
  {/each}
</div>

<style>
  .mode-pill {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
  }

  .mode-btn {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 44px;
    padding: 0 0.9rem;
    border-radius: var(--radius-btn);
    background: transparent;
    border: none;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    color: #A3A3A3;
    cursor: pointer;
    transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .mode-btn[data-active='true'] {
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .mode-btn:hover {
      color: #FFFFFF;
    }
    .sphere-filter:hover {
      color: #FFFFFF;
      border-color: rgba(255, 92, 108, 0.45);
    }
  }

  .sphere-stage {
    background:
      radial-gradient(ellipse 52% 48% at 50% 54%, rgba(255, 0, 51, 0.16) 0%, rgba(185, 28, 28, 0.085) 38%, rgba(10, 10, 16, 0.88) 72%, rgba(6, 6, 10, 0.94) 100%),
      radial-gradient(circle at 28% 24%, rgba(255, 138, 76, 0.07) 0%, transparent 50%);
    box-shadow: inset 0 0 80px rgba(0, 0, 0, 0.65), 0 24px 60px -28px rgba(0, 0, 0, 0.9);
  }

  .sphere-node {
    position: absolute;
    top: 0;
    left: 0;
    min-height: 28px;
    padding: 0.25rem 0.65rem;
    border-radius: 0.5rem;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: #101018;
    font-family: var(--font-mono);
    font-size: 11px;
    color: #F5F5F7;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.72);
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
  }

  .sphere-node--active {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
    border-color: rgba(255, 138, 76, 0.85) !important;
    color: #FFFFFF !important;
    z-index: 60 !important;
  }

  .sphere-filter {
    min-height: 28px;
    padding: 0 0.55rem;
    border-radius: 0.5rem;
    border: 1px solid transparent;
    background: transparent;
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #A3A3A3;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
  }

  .sphere-filter--active {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
    border-color: rgba(255, 138, 76, 0.55);
    color: #FFFFFF;
  }
</style>
