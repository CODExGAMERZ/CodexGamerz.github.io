<script lang="ts">
  import { onMount } from 'svelte';
  import { DEFAULT_ACTIVITIES, type ActivityItem } from '../data/githubFallback';
  import { subscribeGitHubData } from '../lib/githubData';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  let activities = $state<ActivityItem[]>(DEFAULT_ACTIVITIES);
  let loading = $state(false);
  let hydrated = $state(false);

  onMount(() => {
    hydrated = true;
    return subscribeGitHubData((data) => {
      activities = data.activities;
      loading = data.activitiesLoading && !data.synced;
    });
  });
</script>

<div class="relative min-h-[460px]">
  <div class="activity-line" aria-hidden="true"></div>

  <!-- Skeleton handoff layer shown only during initial uncached fetch -->
  {#if loading && hydrated}
    <div class="space-y-6" aria-busy="true" aria-label="Loading recent GitHub activity">
      {#each [1, 2, 3, 4, 5, 6] as i (i)}
        <div class="relative pl-12 flex items-start gap-4">
          <div class="absolute left-0 top-1 w-7 h-7 rounded-full skeleton-surface border border-white/10"></div>
          <div class="flex-1 space-y-2">
            <div class="h-3 w-20 rounded skeleton-surface"></div>
            <div class="h-5 w-3/4 rounded skeleton-surface"></div>
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div class="space-y-0 transition-opacity duration-350" style="opacity: 1;">
      {#each activities as act, idx (`${act.repo}-${idx}`)}
        <div class="relative pl-12 pb-9 flex items-start gap-4 group">
          <div class="absolute left-0 top-1 w-7 h-7 rounded-full border border-white/15 bg-[#0E0E14] flex items-center justify-center z-10">
            <SvelteIcon name={act.icon} style={`color: ${act.color};`} class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <span class="text-xs font-mono text-[#A3A3A3] block mb-1.5">{act.time}</span>
            <p class="text-sm md:text-base text-[#D4D4D8] leading-relaxed break-words">
              <span>{act.title} </span>
              <a
                href={act.url || `https://github.com/${act.repo.includes('/') ? act.repo : `CODExGAMERZ/${act.repo}`}`}
                target="_blank"
                rel="noopener noreferrer"
                class="text-[#FF5C6C] hover:underline font-bold"
              >
                {act.repo}
              </a>
              {#if act.branch}
                <span class="font-mono text-[#A3A3A3] text-xs"> [{act.branch}]</span>
              {/if}
            </p>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
