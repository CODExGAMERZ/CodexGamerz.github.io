<script lang="ts">
  import { onMount } from 'svelte';
  import { TOAST_EVENT } from '../lib/motion';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  let visible = $state(false);
  let message = $state('');
  let timer: number | null = null;

  onMount(() => {
    const onToast = (e: Event) => {
      const custom = e as CustomEvent<{ message: string }>;
      message = custom.detail?.message ?? '';
      visible = true;
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        visible = false;
      }, 2500);
    };

    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      if (timer !== null) window.clearTimeout(timer);
    };
  });
</script>

{#if visible}
  <div
    role="status"
    aria-live="polite"
    class="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl bg-[#0E0E14] border border-[#FF5C6C]/45 shadow-2xl flex items-center gap-3 pointer-events-none"
  >
    <SvelteIcon name="mdi:check-circle" class="w-5 h-5 text-[#FF5C6C]" />
    <span class="text-sm font-medium text-[#F5F5F7]">{message}</span>
  </div>
{/if}
