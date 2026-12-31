<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '../data/site';
  import { dispatchToast } from '../lib/motion';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  let feedback = $state('Click to copy');
  let resetTimer: number | null = null;

  onMount(() => () => {
    if (resetTimer !== null) window.clearTimeout(resetTimer);
  });

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SITE.contactEmail);
      feedback = 'Copied!';
      dispatchToast('Email copied to clipboard!');
    } catch {
      feedback = 'Failed to copy';
    }
    if (resetTimer !== null) window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      feedback = 'Click to copy';
    }, 2400);
  }
</script>

<button
  type="button"
  onclick={handleCopy}
  class="btn btn-secondary normal-case tracking-normal font-mono text-sm px-5 py-3"
>
  <SvelteIcon name="mdi:content-copy" class="w-4 h-4 text-[#FF5C6C]" />
  <span class="sr-only">Copy email address </span>
  <span class="text-[#F5F5F7] break-all">{SITE.contactEmail}</span>
  <span class="text-xs text-[#A3A3A3] ml-1" aria-live="polite">{feedback}</span>
</button>
