<script lang="ts">
  import { onMount } from 'svelte';
  import { DEFAULT_GIT_STATS } from '../data/site';
  import { subscribeGitHubData } from '../lib/githubData';

  let stats = $state({ ...DEFAULT_GIT_STATS });

  onMount(() => {
    return subscribeGitHubData((data) => {
      stats = { ...data.gitStats };
    });
  });
</script>

<div class="flex flex-wrap items-center gap-x-8 gap-y-5 sm:gap-12 justify-center lg:justify-start">
  <div>
    <div class="text-3xl md:text-5xl font-black tracking-tighter text-[#F5F5F7] tabular-nums">
      {stats.repos}
    </div>
    <div class="text-xs font-mono tracking-wider text-[#A3A3A3] uppercase mt-1">
      Repositories
    </div>
  </div>
  <div class="hidden sm:block w-px h-12 bg-white/10" aria-hidden="true"></div>
  <div>
    <div class="text-3xl md:text-5xl font-black tracking-tighter text-[#F5F5F7] tabular-nums">
      {stats.followers}
    </div>
    <div class="text-xs font-mono tracking-wider text-[#A3A3A3] uppercase mt-1">
      Followers
    </div>
  </div>
  <div class="hidden sm:block w-px h-12 bg-white/10" aria-hidden="true"></div>
  <div>
    <div class="text-3xl md:text-5xl font-black tracking-tighter text-[#F5F5F7] tabular-nums">
      {stats.following}
    </div>
    <div class="text-xs font-mono tracking-wider text-[#A3A3A3] uppercase mt-1">
      Following
    </div>
  </div>
</div>
