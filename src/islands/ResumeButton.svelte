<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '../data/site';
  import { attachMagnetic, prefersReducedMotion } from '../lib/motion';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  interface Props {
    variant?: 'primary' | 'secondary';
    label?: string;
    magnetic?: boolean;
    className?: string;
  }

  let {
    variant = 'secondary',
    label = 'Download Resume',
    magnetic = false,
    className = '',
  }: Props = $props();

  let phase = $state<'idle' | 'progress' | 'done'>('idle');
  let timers: number[] = [];

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  onMount(() => clearTimers);

  function handleClick() {
    // Do NOT preventDefault — native browser download starts immediately with zero delay
    if (prefersReducedMotion()) {
      clearTimers();
      phase = 'done';
      timers.push(
        window.setTimeout(() => {
          phase = 'idle';
        }, 1400)
      );
      return;
    }

    clearTimers();
    phase = 'progress';
    timers.push(
      window.setTimeout(() => {
        phase = 'done';
      }, 460)
    );
    timers.push(
      window.setTimeout(() => {
        phase = 'idle';
      }, 2200)
    );
  }
</script>

<a
  href={SITE.resumePath}
  download={SITE.resumeFilename}
  onclick={handleClick}
  use:attachMagnetic={magnetic ? 8 : 0}
  data-phase={phase}
  data-variant={variant}
  data-loading={phase === 'progress' ? 'true' : undefined}
  class={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-secondary'} resume-btn ${className}`}
>
  <span class="progress-fill" aria-hidden="true"></span>
  <span class="relative z-10 inline-flex items-center gap-2">
    {#if phase === 'done'}
      <SvelteIcon name="mdi:check" class="w-4 h-4 text-emerald-300" />
      <span>Downloaded</span>
    {:else if phase === 'progress'}
      <SvelteIcon name="mdi:file-download-outline" class="w-4 h-4 text-white" />
      <span>Starting…</span>
    {:else}
      <SvelteIcon name="mdi:file-download-outline" class={variant === 'primary' ? 'w-4 h-4 text-white' : 'w-4 h-4 text-[#FF5C6C]'} />
      <span>{label}</span>
    {/if}
  </span>
</a>

<style>
  .progress-fill {
    position: absolute;
    inset: 0;
    transform-origin: left center;
    transform: scaleX(0);
    background: linear-gradient(90deg, rgba(185, 28, 28, 0.9), rgba(194, 65, 12, 0.9));
    pointer-events: none;
    z-index: 0;
    transition: transform 0ms linear, opacity 180ms ease;
  }

  /* Make progress sweep clearly visible on top of primary crimson→ember gradient buttons */
  .resume-btn[data-variant='primary'] .progress-fill {
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.38));
  }

  .resume-btn[data-phase='progress'] .progress-fill {
    transform: scaleX(1);
    transition: transform 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
  }

  .resume-btn[data-phase='done'] {
    border-color: rgba(52, 211, 153, 0.65);
    background: rgba(6, 78, 59, 0.68);
    color: #ECFDF5;
  }

  .resume-btn[data-phase='done'] .progress-fill {
    transform: scaleX(0);
    opacity: 0;
  }
</style>
