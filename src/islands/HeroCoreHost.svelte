<script lang="ts">
  import { onMount } from 'svelte';
  import { SITE } from '../data/site';
  import { subscribePerfState, type PerfState } from '../lib/perfTier';
  import { mountWhenNear } from '../three/mountWhenNear';
  import type { SceneHandle } from '../three/neuralBackground';

  let containerEl = $state<HTMLDivElement | null>(null);
  let perf = $state<PerfState | null>(null);
  let sceneReady = $state(false);
  let sceneHandle: SceneHandle | null = null;

  onMount(() => {
    let cancelMount: (() => void) | null = null;
    let disposed = false;

    const destroyScene = () => {
      cancelMount?.();
      cancelMount = null;
      sceneHandle?.dispose();
      sceneHandle = null;
      sceneReady = false;
    };

    const unsub = subscribePerfState((next) => {
      const prev = perf;
      perf = next;

      if (!next.is3DEnabled) {
        destroyScene();
        return;
      }

      if (
        prev &&
        prev.is3DEnabled &&
        prev.quality === next.quality &&
        prev.reducedMotion === next.reducedMotion &&
        sceneHandle
      ) {
        return;
      }

      destroyScene();
      if (!containerEl) return;

      cancelMount = mountWhenNear(containerEl, {
        waitForInteraction: next.isPhone,
        fallbackDelayMs: 0,
        idle: !next.isPhone,
        delayMs: 200,
        onEnter: () => {
          void import('../three/heroCore').then((mod) => {
            if (disposed || !containerEl || !perf?.is3DEnabled) return;
            sceneHandle = mod.mount(containerEl, {
              quality: perf.quality,
              reducedMotion: perf.reducedMotion,
              onReady: () => {
                sceneReady = true;
              },
            });
          });
        },
      });
    });

    return () => {
      disposed = true;
      unsub();
      destroyScene();
    };
  });
</script>

<div class="relative w-full h-[340px] sm:h-[400px] flex items-center justify-center">
  <div class="absolute inset-4 core-glow pointer-events-none" aria-hidden="true"></div>

  <!-- Skeleton / Instant 2D Medallion Fallback (exact same bounds — zero CLS, instant LCP) -->
  <div
    class="absolute inset-0 flex items-center justify-center transition-opacity duration-400"
    style={`opacity: ${sceneReady ? 0 : 1}; pointer-events: ${sceneReady ? 'none' : 'auto'};`}
    aria-hidden={sceneReady}
  >
    <div class="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
      <div class="absolute inset-0 rounded-full border border-[#FF5C6C]/30 animate-spin-slow"></div>
      <div class="absolute inset-4 rounded-full border border-[#FF8A4C]/20 animate-spin-slow-rev"></div>
      <div class="relative w-32 h-32 rounded-full border-2 border-[#FF0033]/80 overflow-hidden bg-white shadow-[0_0_32px_rgba(255,0,51,0.4)] pulse-ring">
        <img
          src={SITE.avatarPath}
          alt={`${SITE.name} (${SITE.handle})`}
          width="128"
          height="128"
          class="w-full h-full object-cover"
          decoding="async"
        />
      </div>
    </div>
  </div>

  <!-- Live 3D Avatar Character Core -->
  <div
    bind:this={containerEl}
    class="relative w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-400"
    style={`touch-action: pan-y; opacity: ${sceneReady ? 1 : 0};`}
    title="Drag to rotate 3D Neural Core"
  ></div>

  {#if sceneReady}
    <div class="absolute bottom-1 left-1/2 -translate-x-1/2 pointer-events-none">
      <span class="text-[11px] font-mono uppercase tracking-widest text-[#A3A3A3]">
        Drag to orbit
      </span>
    </div>
  {/if}
</div>
