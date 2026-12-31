<script lang="ts">
  import { onMount } from 'svelte';
  import { subscribePerfState, toggleRenderMode, type PerfState } from '../lib/perfTier';
  import { prefersReducedMotion } from '../lib/motion';

  let perf = $state<PerfState>({
    mode: '3d',
    webglSupported: true,
    is3DEnabled: true,
    quality: 'high',
    reducedMotion: false,
    isPhone: false,
  });
  let knobEl = $state<HTMLSpanElement | null>(null);

  onMount(() => {
    return subscribePerfState((next) => {
      perf = next;
    });
  });

  function playSquash(turningOn: boolean) {
    if (!knobEl || prefersReducedMotion()) return;
    knobEl.getAnimations().forEach((a) => a.cancel());

    const startX = turningOn ? 0 : 28;
    const midX = 14;
    const endX = turningOn ? 28 : 0;

    knobEl.animate(
      [
        { transform: `translate3d(${startX}px, 0, 0) scale(1, 1)` },
        { transform: `translate3d(${midX}px, 0, 0) scale(1.42, 0.78)`, offset: 0.42 },
        { transform: `translate3d(${endX}px, 0, 0) scale(0.84, 1.18)`, offset: 0.78 },
        { transform: `translate3d(${endX}px, 0, 0) scale(1, 1)` },
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'none',
      }
    );
  }

  function handleToggle() {
    const next = toggleRenderMode();
    playSquash(next === '3d');
  }
</script>

{#if perf.webglSupported}
  <button
    type="button"
    role="switch"
    aria-checked={perf.is3DEnabled}
    aria-label={perf.is3DEnabled ? '3D mode enabled. Switch to lightweight 2D mode' : '2D mode enabled. Switch to interactive 3D mode'}
    title={perf.is3DEnabled ? 'Switch to lightweight 2D mode' : 'Enable interactive 3D mode'}
    onclick={handleToggle}
    class="toggle-switch"
    data-on={perf.is3DEnabled ? 'true' : 'false'}
  >
    <span class="toggle-track" aria-hidden="true">
      <span class="toggle-label toggle-label--on">3D</span>
      <span class="toggle-label toggle-label--off">2D</span>
      <span
        bind:this={knobEl}
        class="toggle-knob"
        style={`transform: translate3d(${perf.is3DEnabled ? 28 : 0}px, 0, 0);`}
      ></span>
    </span>
    <span class="sr-only">{perf.is3DEnabled ? '3D On' : '2D'}</span>
  </button>
{/if}

<style>
  .toggle-switch {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 2px;
    background: transparent;
    border: none;
    cursor: pointer;
    border-radius: var(--radius-btn);
  }

  .toggle-switch:active .toggle-track {
    transform: scale(0.95);
  }

  .toggle-track {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    width: 60px;
    height: 32px;
    padding: 0 7px;
    border-radius: 9999px;
    background: #16161F;
    border: 1px solid rgba(255, 255, 255, 0.14);
    transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .toggle-switch[data-on='true'] .toggle-track {
    background: linear-gradient(135deg, rgba(185, 28, 28, 0.55), rgba(194, 65, 12, 0.45));
    border-color: rgba(255, 92, 108, 0.65);
    box-shadow: 0 0 14px rgba(255, 0, 51, 0.25);
  }

  .toggle-label {
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #F5F5F7;
    z-index: 1;
    user-select: none;
    transition: opacity 180ms ease;
  }

  .toggle-switch[data-on='true'] .toggle-label--off {
    opacity: 0;
  }

  .toggle-switch[data-on='false'] .toggle-label--on {
    opacity: 0;
  }

  .toggle-knob {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 24px;
    height: 24px;
    border-radius: 9999px;
    background: #F5F5F7;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
    will-change: transform;
    z-index: 2;
  }

  .toggle-switch[data-on='true'] .toggle-knob {
    background: linear-gradient(135deg, #FFFFFF 0%, #FFD6C9 100%);
    box-shadow: 0 0 10px rgba(255, 138, 76, 0.55), 0 2px 6px rgba(0, 0, 0, 0.55);
  }

  @media (hover: hover) and (pointer: fine) {
    .toggle-switch:hover .toggle-track {
      border-color: rgba(255, 138, 76, 0.65);
    }
  }
</style>
