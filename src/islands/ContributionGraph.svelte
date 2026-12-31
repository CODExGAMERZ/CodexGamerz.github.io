<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '../data/site';
  import { realGitHubSnapshot, type ContributionDay } from '../data/githubFallback';
  import { buildContributionGrid, subscribeGitHubData } from '../lib/githubData';
  import { subscribePerfState, type PerfState } from '../lib/perfTier';
  import { updateSlidingPill } from '../lib/motion';
  import { mountWhenNear } from '../three/mountWhenNear';
  import type { CameraPresetKey, ContributionCityHandle } from '../three/contributionCity';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  const PRESETS: { key: CameraPresetKey; label: string }[] = [
    { key: 'iso', label: 'Isometric' },
    { key: 'low', label: 'Skyline' },
    { key: 'top', label: 'Top View' },
  ];
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  let perf = $state<PerfState | null>(null);
  let contribView = $state<'3d' | '2d'>('3d');
  let selectedYear = $state('last');
  let availableYears = $state<string[]>(['last', '2026', '2025']);
  let rawContributions = $state<ContributionDay[]>(realGitHubSnapshot);
  let contribLoading = $state(false);
  let synced = $state(false);
  let hoveredDay = $state<ContributionDay | null>(null);
  let activePreset = $state<CameraPresetKey>('iso');
  let sceneReady = $state(false);
  let mountCount = $state(0);

  let cityHostEl = $state<HTMLDivElement | null>(null);
  let viewGroupEl = $state<HTMLDivElement | null>(null);
  let viewPillEl = $state<HTMLSpanElement | null>(null);
  let viewRefs = $state<Record<string, HTMLButtonElement | null>>({});

  let yearGroupEl = $state<HTMLDivElement | null>(null);
  let yearPillEl = $state<HTMLSpanElement | null>(null);
  let yearRefs = $state<Record<string, HTMLButtonElement | null>>({});

  let hydrated = $state(false);
  let cityHandle: ContributionCityHandle | null = null;
  let cancelMount: (() => void) | null = null;
  let disposed = false;

  const showCity = $derived(Boolean(perf?.is3DEnabled) && contribView === '3d');
  const computed = $derived(buildContributionGrid(rawContributions, selectedYear));

  const hoveredDayText = $derived.by(() => {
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
  });

  function syncViewPill(immediate = false) {
    updateSlidingPill(viewGroupEl, viewRefs[contribView] ?? null, viewPillEl, immediate);
  }

  function syncYearPill(immediate = false) {
    updateSlidingPill(yearGroupEl, yearRefs[selectedYear] ?? null, yearPillEl, immediate);
  }

  function destroyCity() {
    cancelMount?.();
    cancelMount = null;
    cityHandle?.dispose();
    cityHandle = null;
    sceneReady = false;
  }

  function startLazyCity() {
    if (!showCity || !cityHostEl || !perf?.is3DEnabled || cityHandle || cancelMount) return;
    const host = cityHostEl;
    cancelMount = mountWhenNear(host, {
      rootMargin: '260px 0px',
      onEnter: () => {
        cancelMount = null;
        void import('../three/contributionCity').then((mod) => {
          if (disposed || !showCity || !perf?.is3DEnabled || cityHandle) return;
          mountCount += 1;
          activePreset = 'iso';
          cityHandle = mod.mount(host, {
            contributionGrid: computed.contributionGrid,
            maxDayCount: computed.maxDayCount,
            quality: perf.quality,
            reducedMotion: perf.reducedMotion,
            onHoverDay: (day) => (hoveredDay = day),
            onReady: () => {
              sceneReady = true;
            },
          });
        });
      },
    });
  }

  function selectPreset(key: CameraPresetKey) {
    activePreset = key;
    cityHandle?.setPreset(key);
  }

  onMount(() => {
    hydrated = true;
    const unsubPerf = subscribePerfState((next) => {
      perf = next;
      if (!next.is3DEnabled) destroyCity();
    });

    const unsubGit = subscribeGitHubData((data) => {
      rawContributions = data.rawContributions;
      availableYears = data.availableYears;
      contribLoading = data.contribLoading;
      synced = data.synced;
    });

    const ro = new ResizeObserver(() => {
      syncViewPill(true);
      syncYearPill(true);
    });
    if (viewGroupEl) ro.observe(viewGroupEl);
    if (yearGroupEl) ro.observe(yearGroupEl);
    requestAnimationFrame(() => {
      syncViewPill(true);
      syncYearPill(true);
    });
    document.fonts?.ready.then(() => {
      syncViewPill(true);
      syncYearPill(true);
    });

    return () => {
      disposed = true;
      unsubPerf();
      unsubGit();
      destroyCity();
      ro.disconnect();
    };
  });

  // Update bars IN PLACE whenever grid data or selectedYear changes (never rebuild scene!)
  $effect(() => {
    const grid = computed.contributionGrid;
    const maxCount = computed.maxDayCount;
    if (cityHandle) {
      cityHandle.updateData(grid, maxCount);
    }
  });

  $effect(() => {
    void hydrated;
    void contribView;
    void perf?.is3DEnabled;
    void cityHostEl;
    syncViewPill(false);
    if (showCity && cityHostEl && !cityHandle) {
      startLazyCity();
    } else if (!showCity) {
      destroyCity();
    }
  });

  $effect(() => {
    void selectedYear;
    void availableYears;
    syncYearPill(false);
  });
</script>

<div class="surface-card p-5 sm:p-8 max-w-4xl mx-auto">
  <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/8">
    <div>
      <div class="text-sm font-semibold text-[#F5F5F7] flex flex-wrap items-center gap-2">
        <span>
          {computed.totalContributions > 0 ? `${computed.totalContributions} contributions` : 'GitHub Contributions'}
        </span>
        <span class="text-xs font-mono text-[#A3A3A3] font-normal">
          ({selectedYear === 'last' ? 'Last 12 Months' : selectedYear})
        </span>
      </div>
      {#if computed.dateRangeText}
        <p class="text-xs font-mono text-[#A3A3A3] mt-0.5">{computed.dateRangeText}</p>
      {/if}
    </div>

    <div class="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 w-full sm:w-auto">
      <div class="flex items-center justify-between sm:justify-start gap-2">
        {#if perf?.is3DEnabled}
          <div
            bind:this={viewGroupEl}
            class="pill-group gap-0.5 p-1 rounded-xl border border-white/10 bg-[#050507]"
            role="tablist"
            aria-label="Contribution graph view mode"
          >
            <span bind:this={viewPillEl} class="pill-indicator graph-pill" aria-hidden="true"></span>
            <button
              bind:this={viewRefs['3d']}
              type="button"
              role="tab"
              aria-selected={contribView === '3d'}
              onclick={() => (contribView = '3d')}
              class="graph-tab"
              data-active={contribView === '3d' ? 'true' : 'false'}
            >
              3D City
            </button>
            <button
              bind:this={viewRefs['2d']}
              type="button"
              role="tab"
              aria-selected={contribView === '2d'}
              onclick={() => (contribView = '2d')}
              class="graph-tab"
              data-active={contribView === '2d' ? 'true' : 'false'}
            >
              2D Grid
            </button>
          </div>
        {/if}

        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-icon sm:hidden flex-shrink-0"
          aria-label="View profile on GitHub"
          title="View profile on GitHub"
        >
          <SvelteIcon name="mdi:github" class="w-4 h-4" />
        </a>
      </div>

      <div
        bind:this={yearGroupEl}
        class="pill-group flex-wrap justify-center sm:justify-start gap-0.5 p-1 rounded-xl border border-white/10 bg-[#16161F]"
        role="tablist"
        aria-label="Contribution year filter"
      >
        <span bind:this={yearPillEl} class="pill-indicator graph-pill" aria-hidden="true"></span>
        {#each availableYears as yr (yr)}
          <button
            bind:this={yearRefs[yr]}
            type="button"
            role="tab"
            aria-selected={selectedYear === yr}
            onclick={() => (selectedYear = yr)}
            class="graph-tab"
            data-active={selectedYear === yr ? 'true' : 'false'}
          >
            {yr === 'last' ? 'Last 12 Mo' : yr}
          </button>
        {/each}
      </div>

      <a
        href={SITE.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="hidden sm:inline-flex btn btn-icon flex-shrink-0"
        aria-label="View profile on GitHub"
        title="View profile on GitHub"
      >
        <SvelteIcon name="mdi:github" class="w-4 h-4" />
      </a>
    </div>
  </div>

  {#if showCity || !hydrated}
    <div
      class="relative w-full h-[320px] sm:h-[360px] rounded-xl border border-white/8 bg-[#050507] overflow-hidden"
      data-city-mounts={mountCount}
    >
      <!-- Skeleton handoff -->
      <div
        class="absolute inset-0 skeleton-surface flex items-center justify-center transition-opacity duration-350"
        style={`opacity: ${sceneReady ? 0 : 1}; pointer-events: none;`}
        aria-hidden={sceneReady}
      >
        <span class="text-xs font-mono text-[#A3A3A3]">Preparing interactive contribution skyline…</span>
      </div>

      {#if hydrated}
        <div
          bind:this={cityHostEl}
          class="w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-350"
          style={`touch-action: pan-y; opacity: ${sceneReady ? 1 : 0};`}
        ></div>

        <div class="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {#each PRESETS as p (p.key)}
            <button
              type="button"
              onclick={() => selectPreset(p.key)}
              class={`preset-btn ${activePreset === p.key ? 'preset-btn--active' : ''}`}
            >
              {p.label}
            </button>
          {/each}
        </div>

        <div class="absolute bottom-2.5 right-3 text-[11px] font-mono text-[#A3A3A3] pointer-events-none bg-[#050507]/75 px-2 py-0.5 rounded">
          Drag to orbit · Hover pillars
        </div>
      {/if}
    </div>
  {:else}
    <div class="overflow-x-auto pb-2 relative min-h-[156px]">
      <div class="flex gap-[3px] mb-2 text-[10px] font-mono text-[#A3A3A3] pl-8 relative h-4 select-none">
        {#each computed.contributionGrid as week, wIdx (wIdx)}
          {@const dayWithDate = week.find((d) => d && d.date)}
          {#if dayWithDate}
            {@const mVal = Number(dayWithDate.date.split('-')[1]) - 1}
            {@const prevWeek = wIdx > 0 ? computed.contributionGrid[wIdx - 1] : null}
            {@const prevDay = prevWeek ? prevWeek.find((d) => d && d.date) : null}
            {@const isNewMonth = wIdx === 0 || (prevDay && Number(prevDay.date.split('-')[1]) - 1 !== mVal)}
            <div class="w-[12px] relative flex-shrink-0">
              {#if isNewMonth}
                <span class="absolute left-0 top-0 whitespace-nowrap">{MONTH_NAMES[mVal]}</span>
              {/if}
            </div>
          {:else}
            <div class="w-[12px] flex-shrink-0"></div>
          {/if}
        {/each}
      </div>

      <div class="flex gap-[3px] relative">
        <div class="flex flex-col text-[10px] font-mono text-[#A3A3A3] pr-2 w-6 relative select-none h-[102px]">
          <span class="absolute top-[15px] left-0">Mon</span>
          <span class="absolute top-[45px] left-0">Wed</span>
          <span class="absolute top-[75px] left-0">Fri</span>
        </div>

        <div class="flex gap-[3px]">
          {#each computed.contributionGrid as week, wIdx (wIdx)}
            <div class="flex flex-col gap-[3px]">
              {#each week as day, dIdx (dIdx)}
                {#if day.isPlaceholder}
                  <div class="contrib-cell opacity-0 pointer-events-none"></div>
                {:else}
                  {@const levelClass =
                    day.level === 4
                      ? 'bg-[#FF0033]'
                      : day.level === 3
                        ? 'bg-[#EF4444]'
                        : day.level === 2
                          ? 'bg-[#B91C1C]'
                          : day.level === 1
                            ? 'bg-[#7F1D1D]'
                            : 'bg-white/[0.06]'}
                  <div
                    role="img"
                    aria-label={day.date ? `${day.count} contributions on ${day.date}` : `Level ${day.level} activity`}
                    class={`contrib-cell ${levelClass} cursor-pointer relative`}
                    onpointerenter={() => (hoveredDay = day)}
                    onpointerleave={() => (hoveredDay = null)}
                    title={day.date ? `${day.count} contributions on ${day.date}` : `Level ${day.level} activity`}
                  ></div>
                {/if}
              {/each}
            </div>
          {/each}
        </div>
      </div>
    </div>
  {/if}

  <div class="flex flex-wrap items-center justify-between gap-4 mt-5 pt-3 border-t border-white/8 text-xs font-mono text-[#A3A3A3]">
    <div class="flex flex-wrap items-center gap-3">
      {#if contribLoading}
        <span class="text-amber-300 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-amber-300" aria-hidden="true"></span>
          Syncing GitHub activity…
        </span>
      {:else if synced}
        <span class="text-emerald-400 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true"></span>
          Live Data Synced
        </span>
      {:else}
        <span class="text-[#A3A3A3] flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-[#FF8A4C]" aria-hidden="true"></span>
          Snapshot Ready
        </span>
      {/if}

      {#if hoveredDayText}
        <span class="text-[#F5F5F7] bg-[#B91C1C]/25 border border-[#FF5C6C]/45 px-2.5 py-0.5 rounded-lg">
          {hoveredDayText}
        </span>
      {/if}
    </div>

    <div class="flex items-center gap-2 text-[11px] text-[#A3A3A3]">
      <span>Less</span>
      <span class="w-3 h-3 rounded-[2px] bg-white/[0.06]" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-[2px] bg-[#7F1D1D]" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-[2px] bg-[#B91C1C]" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-[2px] bg-[#EF4444]" aria-hidden="true"></span>
      <span class="w-3 h-3 rounded-[2px] bg-[#FF0033]" aria-hidden="true"></span>
      <span>More</span>
    </div>
  </div>
</div>

<style>
  .graph-pill {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
  }

  .graph-tab {
    position: relative;
    z-index: 1;
    min-height: 38px;
    padding: 0 0.7rem;
    border-radius: var(--radius-btn);
    background: transparent;
    border: none;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: #A3A3A3;
    cursor: pointer;
    white-space: nowrap;
    transition: color 160ms ease;
  }

  .graph-tab[data-active='true'] {
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .graph-tab:hover {
      color: #FFFFFF;
    }
    .preset-btn:hover {
      color: #FFFFFF;
      border-color: rgba(255, 92, 108, 0.5);
    }
  }

  .preset-btn {
    min-height: 34px;
    padding: 0 0.65rem;
    border-radius: var(--radius-btn);
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(5, 5, 7, 0.8);
    font-family: var(--font-mono);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #D4D4D8;
    cursor: pointer;
  }

  .preset-btn--active {
    background: linear-gradient(135deg, #B91C1C 0%, #C2410C 100%);
    border-color: rgba(255, 138, 76, 0.6);
    color: #FFFFFF;
  }
</style>
