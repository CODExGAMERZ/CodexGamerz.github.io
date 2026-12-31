<script lang="ts">
  import { onMount } from 'svelte';
  import {
    PROJECTS,
    PROJECT_CATEGORIES,
    ARCHITECTURE_DIAGRAMS,
    isToolkitOnlySkill,
    projectMatchesQuery,
    type ProjectCategoryId,
  } from '../data/projects';
  import { FILTER_PROJECTS_EVENT, prefersReducedMotion, updateSlidingPill } from '../lib/motion';
  import SvelteIcon from '../components/SvelteIcon.svelte';
  import SvelteProjectIcon from '../components/SvelteProjectIcon.svelte';

  let searchQuery = $state('');
  let searchFocused = $state(false);
  let selectedCategory = $state<ProjectCategoryId>('flagship');
  let activeIndex = $state(0);

  let searchInputEl = $state<HTMLInputElement | null>(null);
  let catGroupEl = $state<HTMLDivElement | null>(null);
  let catPillEl = $state<HTMLSpanElement | null>(null);
  let catRefs = $state<Record<string, HTMLButtonElement | null>>({});

  // Velocity-tilt drag state for center card
  let isDragging = $state(false);
  let dragOffsetX = $state(0);
  let dragTiltDeg = $state(0);
  let startX = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocityX = 0;
  let activePointerId: number | null = null;
  let dragRaf: number | null = null;
  let pendingOffset = 0;
  let pendingTilt = 0;

  const isExpanded = $derived(searchFocused || searchQuery.trim().length > 0);
  const toolkitOnlyHit = $derived(isToolkitOnlySkill(searchQuery));

  const filteredProjects = $derived(
    PROJECTS.filter((project) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        project.category === selectedCategory ||
        (Array.isArray(project.categories) && project.categories.includes(selectedCategory));
      const matchesSearch = projectMatchesQuery(project, searchQuery);
      return matchesCategory && matchesSearch;
    })
  );

  const safeIndex = $derived(
    filteredProjects.length > 0 ? Math.min(activeIndex, filteredProjects.length - 1) : 0
  );

  function syncCatPill(immediate = false) {
    updateSlidingPill(catGroupEl, catRefs[selectedCategory] ?? null, catPillEl, immediate);
  }

  function resetAll() {
    searchQuery = '';
    selectedCategory = 'all';
    activeIndex = 0;
  }

  function selectCategory(id: ProjectCategoryId) {
    selectedCategory = id;
    activeIndex = 0;
  }

  function handlePrev() {
    if (filteredProjects.length === 0) return;
    activeIndex = (safeIndex - 1 + filteredProjects.length) % filteredProjects.length;
  }

  function handleNext() {
    if (filteredProjects.length === 0) return;
    activeIndex = (safeIndex + 1) % filteredProjects.length;
  }

  function getRelativeOffset(index: number): number {
    const total = filteredProjects.length;
    if (total === 0) return 0;
    let diff = index - safeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  }

  function onStagePointerDown(e: PointerEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input')) return;
    if (filteredProjects.length <= 1) return;
    isDragging = true;
    activePointerId = e.pointerId;
    startX = e.clientX;
    lastX = e.clientX;
    lastTime = performance.now();
    velocityX = 0;
    pendingOffset = 0;
    pendingTilt = 0;
    dragOffsetX = 0;
    dragTiltDeg = 0;

    window.addEventListener('pointermove', onStagePointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
  }

  function onStagePointerMove(e: PointerEvent) {
    if (!isDragging || e.pointerId !== activePointerId) return;
    const now = performance.now();
    const dt = Math.max(now - lastTime, 8);
    const dx = e.clientX - lastX;
    velocityX = dx / dt; // px / ms
    lastX = e.clientX;
    lastTime = now;

    pendingOffset = Math.max(-220, Math.min(220, e.clientX - startX));
    if (!prefersReducedMotion()) {
      const clampedVel = Math.max(-1.6, Math.min(1.6, velocityX));
      pendingTilt = clampedVel * 7.5 + pendingOffset * 0.025;
    } else {
      pendingTilt = 0;
    }

    if (dragRaf === null) {
      dragRaf = requestAnimationFrame(() => {
        dragRaf = null;
        if (!isDragging) return;
        dragOffsetX = pendingOffset;
        dragTiltDeg = pendingTilt;
      });
    }
  }

  function detachDragListeners() {
    window.removeEventListener('pointermove', onStagePointerMove);
    window.removeEventListener('pointerup', finishDrag);
    window.removeEventListener('pointercancel', finishDrag);
  }

  function finishDrag() {
    if (!isDragging) return;
    detachDragListeners();
    if (dragRaf !== null) {
      cancelAnimationFrame(dragRaf);
      dragRaf = null;
    }
    const moved = pendingOffset;
    const vel = velocityX;
    isDragging = false;
    activePointerId = null;
    pendingOffset = 0;
    pendingTilt = 0;
    dragOffsetX = 0;
    dragTiltDeg = 0;

    if (moved < -52 || vel < -0.45) {
      handleNext();
    } else if (moved > 52 || vel > 0.45) {
      handlePrev();
    }
  }

  function onSearchKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      searchFocused = false;
      searchInputEl?.blur();
    }
  }

  function onSearchInput(e: Event) {
    const next = (e.currentTarget as HTMLInputElement).value;
    searchQuery = next;
    activeIndex = 0;
    if (next.trim() && selectedCategory === 'flagship') {
      selectedCategory = 'all';
    }
  }

  onMount(() => {
    const onExternalFilter = (e: Event) => {
      const custom = e as CustomEvent<{ skillLabel: string }>;
      const raw = custom.detail?.skillLabel ?? '';
      const normalized = raw.includes('/') && raw.toLowerCase().includes('mingw')
        ? 'MinGW / GCC'
        : raw.includes('/') && raw.toLowerCase().includes('sft')
          ? 'SFT / DPO / QLoRA'
          : raw.replace(/\s*\(.*?\)/g, '').trim();
      selectedCategory = 'all';
      searchQuery = raw.toLowerCase() === 'react (ink)' ? 'React (Ink)' : normalized;
      activeIndex = 0;
    };

    const onStageKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      const section = document.getElementById('projects');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener(FILTER_PROJECTS_EVENT, onExternalFilter);
    window.addEventListener('keydown', onStageKey);

    const ro = new ResizeObserver(() => syncCatPill(true));
    if (catGroupEl) ro.observe(catGroupEl);
    requestAnimationFrame(() => syncCatPill(true));
    document.fonts?.ready.then(() => syncCatPill(true));

    return () => {
      if (dragRaf !== null) cancelAnimationFrame(dragRaf);
      detachDragListeners();
      window.removeEventListener(FILTER_PROJECTS_EVENT, onExternalFilter);
      window.removeEventListener('keydown', onStageKey);
      ro.disconnect();
    };
  });

  $effect(() => {
    void selectedCategory;
    syncCatPill(false);
  });
</script>

<!-- Search (expanding on focus, Esc collapses) + Category Filter Pills (tap-pill glide) -->
<div class="flex flex-col lg:flex-row items-center justify-between gap-4 mb-6 max-w-[1360px] mx-auto">
  <div
    class="search-shell"
    data-expanded={isExpanded ? 'true' : 'false'}
  >
    <SvelteIcon name="mdi:magnify" class="w-5 h-5 text-[#A3A3A3] flex-shrink-0" />
    <input
      bind:this={searchInputEl}
      id="search-projects"
      name="search-projects"
      type="text"
      placeholder="Search builds…"
      aria-label="Search projects by name, tags, features, or description"
      value={searchQuery}
      oninput={onSearchInput}
      onfocus={() => (searchFocused = true)}
      onblur={() => (searchFocused = false)}
      onkeydown={onSearchKeyDown}
      class="bg-transparent border-none outline-none w-full min-w-0 text-[#F5F5F7] placeholder-[#A3A3A3] text-sm"
    />
    {#if searchQuery}
      <button
        type="button"
        onclick={() => {
          searchQuery = '';
          activeIndex = 0;
          searchInputEl?.focus();
        }}
        class="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-[#A3A3A3] hover:text-white cursor-pointer bg-transparent border-none"
        aria-label="Clear search"
      >
        <SvelteIcon name="mdi:close" class="w-4 h-4" />
      </button>
    {/if}
  </div>

  <div
    bind:this={catGroupEl}
    class="pill-group flex-wrap justify-center gap-1 p-1.5 rounded-2xl bg-[#0E0E14]/90 border border-white/8"
    role="tablist"
    aria-label="Project categories"
  >
    <span bind:this={catPillEl} class="pill-indicator cat-pill" aria-hidden="true"></span>
    {#each PROJECT_CATEGORIES as cat (cat.id)}
      <button
        bind:this={catRefs[cat.id]}
        type="button"
        role="tab"
        aria-selected={selectedCategory === cat.id}
        onclick={() => selectCategory(cat.id)}
        class="cat-btn"
        data-active={selectedCategory === cat.id ? 'true' : 'false'}
      >
        {cat.label}
      </button>
    {/each}
  </div>
</div>

<!-- 3D Velocity-Tilt Projects Stage -->
{#if filteredProjects.length > 0}
  <div
    class="relative max-w-[1360px] mx-auto select-none cursor-grab active:cursor-grabbing"
    style="touch-action: pan-y;"
    role="region"
    aria-roledescription="carousel"
    aria-label="Featured projects"
    onpointerdown={onStagePointerDown}
  >
    <div class="relative h-[585px] sm:h-[555px] flex items-center justify-center overflow-x-clip overflow-y-visible" style="perspective: 1450px;">
      {#each filteredProjects as project, idx (project.title)}
        {@const offset = getRelativeOffset(idx)}
        {@const absOffset = Math.abs(offset)}
        {#if absOffset <= 2}
          {@const isCenter = offset === 0}
          {@const translateX = offset * 370 + (isCenter ? dragOffsetX : dragOffsetX * 0.25)}
          {@const translateZ = -absOffset * 190}
          {@const rotateY = offset * -22 + (isCenter ? dragTiltDeg * 0.55 : 0)}
          {@const rotateZ = isCenter ? dragTiltDeg : 0}
          {@const scale = isCenter ? 1 : Math.max(0.76, 1 - absOffset * 0.12)}
          {@const opacity = isCenter ? 1 : Math.max(0.28, 1 - absOffset * 0.36)}
          {@const diagram = project.diagram ? ARCHITECTURE_DIAGRAMS[project.diagram] : null}

          <article
            onclick={() => !isCenter && (activeIndex = idx)}
            onkeydown={(e) => !isCenter && (e.key === 'Enter' || e.key === ' ') && (activeIndex = idx)}
            style={`transform: translate3d(${translateX.toFixed(1)}px, 0, ${translateZ}px) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale}); opacity: ${opacity}; z-index: ${30 - absOffset * 10}; transition: ${isDragging ? 'opacity 200ms ease' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease'};`}
            class={`project-card ${isCenter ? 'project-card--center' : 'project-card--side'}`}
            aria-hidden={!isCenter}
          >
            <div>
              <div class="flex flex-wrap items-center justify-between mb-3.5 gap-2.5">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center bg-[#B91C1C]/20 text-[#FF5C6C] flex-shrink-0">
                    <SvelteProjectIcon name={project.icon} class="w-6 h-6" />
                  </div>
                  <h3 class="text-base sm:text-lg md:text-xl font-bold tracking-tight text-[#F5F5F7] leading-snug">
                    {project.title}
                  </h3>
                </div>
                <span class="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3] bg-[#16161F] px-2.5 py-1 rounded-lg border border-white/8 flex-shrink-0">
                  {project.category}
                </span>
              </div>

              {#if project.metrics && project.metrics.length > 0}
                <div class="flex flex-wrap gap-1.5 mb-3.5">
                  {#each project.metrics as metric (metric)}
                    <span class="text-[11px] font-mono font-semibold text-[#FF5C6C] bg-[#B91C1C]/15 border border-[#FF5C6C]/30 px-2.5 py-0.5 rounded-lg">
                      {metric}
                    </span>
                  {/each}
                </div>
              {/if}

              <p class="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed font-normal mb-4">
                {project.desc}
              </p>

              {#if diagram}
                <div class="mb-4 rounded-xl border border-white/8 bg-[#09090E] p-3">
                  <div class="flex items-center justify-between gap-2 mb-2.5">
                    <span class="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3]">
                      {diagram.caption}
                    </span>
                    <span class="inline-flex items-center gap-1.5 text-[10px] font-mono text-[#FF5C6C] uppercase flex-shrink-0">
                      <span class="w-1.5 h-1.5 rounded-full bg-[#FF0033]"></span>
                      Pipeline
                    </span>
                  </div>

                  <!-- Clean 2x2 grid so node labels never truncate with ellipses -->
                  <div class="grid grid-cols-2 gap-2">
                    {#each diagram.nodes as node, nIdx (node.label)}
                      <div class="rounded-lg border border-white/10 bg-[#16161F] px-2.5 py-2 flex items-start gap-2">
                        <span class="text-[10px] font-mono font-bold text-[#FF8A4C] mt-0.5 flex-shrink-0">
                          0{nIdx + 1}
                        </span>
                        <div class="min-w-0">
                          <div class="text-[11px] font-mono font-semibold text-[#F5F5F7] leading-tight">
                            {node.label}
                          </div>
                          <div class="text-[10px] font-mono text-[#A3A3A3] leading-tight mt-0.5">
                            {node.sub}
                          </div>
                        </div>
                      </div>
                    {/each}
                  </div>
                </div>
              {:else if project.features.length > 0}
                <ul class="text-xs text-[#D4D4D8] space-y-1.5 mb-4 list-disc pl-5">
                  {#each project.features.slice(0, 3) as feat (feat)}
                    <li>{feat}</li>
                  {/each}
                </ul>
              {/if}
            </div>

            <div>
              <div class="flex flex-wrap gap-1.5 mb-4">
                {#each project.tags.slice(0, 6) as tag (tag)}
                  <span class="text-[11px] font-mono text-[#D4D4D8] bg-[#16161F] border border-white/8 px-2 py-0.5 rounded-lg">
                    {tag}
                  </span>
                {/each}
                {#if project.tags.length > 6}
                  <span class="text-[11px] font-mono text-[#A3A3A3] px-1.5 py-0.5">
                    +{project.tags.length - 6}
                  </span>
                {/if}
              </div>

              <div class="flex flex-wrap items-center gap-3 pt-3.5 border-t border-white/8">
                {#each project.links as link (link.id)}
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabindex={isCenter ? 0 : -1}
                    class={link.icon === 'npm' ? 'btn btn-primary text-[11px] px-4' : 'btn btn-ghost text-[11px] px-4'}
                  >
                    <SvelteIcon
                      name={link.icon === 'npm' ? 'mdi:package-variant-closed' : link.isDemo ? 'mdi:open-in-new' : 'mdi:github'}
                      class="w-4 h-4"
                    />
                    <span>{link.label}</span>
                  </a>
                {/each}
              </div>
            </div>
          </article>
        {/if}
      {/each}
    </div>

    <!-- Prev / Counter / Next + Quick-jump buttons -->
    <div class="flex flex-col items-center gap-3 mt-4">
      <div class="flex items-center justify-center gap-4">
        <button
          type="button"
          onclick={handlePrev}
          aria-label="Previous project"
          class="btn btn-icon rounded-full"
        >
          <SvelteIcon name="mdi:chevron-left" class="w-5 h-5" />
        </button>

        <div class="text-xs font-mono text-[#A3A3A3] px-4 py-2 rounded-xl border border-white/10 bg-[#0E0E14] tabular-nums">
          <span class="text-[#F5F5F7] font-bold">{safeIndex + 1}</span> / {filteredProjects.length}
        </div>

        <button
          type="button"
          onclick={handleNext}
          aria-label="Next project"
          class="btn btn-icon rounded-full"
        >
          <SvelteIcon name="mdi:chevron-right" class="w-5 h-5" />
        </button>
      </div>

      {#if filteredProjects.length <= 10}
        <div class="flex flex-wrap items-center justify-center gap-2 max-w-2xl">
          {#each filteredProjects as p, i (p.title)}
            <button
              type="button"
              onclick={() => (activeIndex = i)}
              class={`quick-jump ${i === safeIndex ? 'quick-jump--active' : ''}`}
            >
              {p.title.replace(/\s*\(.*?\)/g, '')}
            </button>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{:else if toolkitOnlyHit}
  <div class="text-center py-16 px-6 surface-card max-w-lg mx-auto">
    <SvelteIcon name="mdi:tools" class="w-11 h-11 text-[#FF8A4C] mb-4 mx-auto" />
    <h3 class="text-lg font-bold text-[#F5F5F7]">{searchQuery}</h3>
    <p class="text-sm text-[#D4D4D8] mt-2 leading-relaxed">
      Used in my toolkit — no showcase card listed yet.
    </p>
    <button type="button" onclick={resetAll} class="btn btn-primary mt-6">
      Show all builds
    </button>
  </div>
{:else}
  <div class="text-center py-16 px-6 surface-card max-w-lg mx-auto">
    <SvelteIcon name="mdi:alert-circle-outline" class="w-11 h-11 text-[#FF5C6C] mb-4 mx-auto" />
    <h3 class="text-lg font-bold text-[#F5F5F7]">No matching builds</h3>
    <p class="text-sm text-[#A3A3A3] mt-2">
      Try another keyword or clear your filters to browse all {PROJECTS.length} builds.
    </p>
    <button type="button" onclick={resetAll} class="btn btn-secondary mt-6">
      Reset filters
    </button>
  </div>
{/if}

<style>
  .search-shell {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 44px;
    width: 100%;
    padding: 0 0.9rem;
    border-radius: var(--radius-btn);
    background: #0E0E14;
    border: 1px solid rgba(255, 255, 255, 0.12);
    transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 180ms ease;
  }

  .search-shell[data-expanded='true'],
  .search-shell:focus-within {
    border-color: rgba(255, 92, 108, 0.65);
    box-shadow: 0 0 0 3px rgba(255, 0, 51, 0.14);
  }

  @media (min-width: 640px) {
    .search-shell {
      width: 210px;
    }
    .search-shell[data-expanded='true'],
    .search-shell:focus-within {
      width: 340px;
    }
  }

  .cat-pill {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
    box-shadow: 0 6px 20px -6px rgba(255, 0, 51, 0.55);
  }

  .cat-btn {
    position: relative;
    z-index: 1;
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
    white-space: nowrap;
    transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .cat-btn[data-active='true'] {
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .cat-btn:hover {
      color: #FFFFFF;
    }
  }

  .project-card {
    position: absolute;
    width: min(90vw, 490px);
    min-height: 465px;
    padding: 1.35rem 1.45rem;
    border-radius: 1.125rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: rgba(14, 14, 20, 0.96);
    border: 1px solid rgba(255, 255, 255, 0.1);
    will-change: transform, opacity;
  }

  .project-card--center {
    border-color: rgba(255, 92, 108, 0.58);
    box-shadow: 0 28px 70px -18px rgba(0, 0, 0, 0.9), 0 0 38px rgba(255, 0, 51, 0.22);
  }

  .project-card--side {
    cursor: pointer;
  }

  .quick-jump {
    min-height: 36px;
    padding: 0.35rem 0.75rem;
    border-radius: var(--radius-btn);
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: #0E0E14;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: #A3A3A3;
    cursor: pointer;
    transition: color 160ms ease, border-color 160ms ease, background-color 160ms ease;
  }

  .quick-jump--active {
    background: rgba(185, 28, 28, 0.28);
    border-color: rgba(255, 92, 108, 0.65);
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .quick-jump:hover {
      color: #FFFFFF;
      border-color: rgba(255, 92, 108, 0.45);
    }
  }
</style>
