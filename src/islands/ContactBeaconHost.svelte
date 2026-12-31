<script lang="ts">
  import { onMount } from 'svelte';
  import { subscribePerfState, type PerfState } from '../lib/perfTier';
  import { mountWhenNear } from '../three/mountWhenNear';
  import type { SceneHandle } from '../three/neuralBackground';

  let containerEl = $state<HTMLDivElement | null>(null);
  let perf = $state<PerfState | null>(null);
  let sceneReady = $state(false);
  let sceneHandle: SceneHandle | null = null;
  let cancelMount: (() => void) | null = null;

  onMount(() => {
    let disposed = false;

    const destroy = () => {
      cancelMount?.();
      cancelMount = null;
      sceneHandle?.dispose();
      sceneHandle = null;
      sceneReady = false;
    };

    const unsub = subscribePerfState((next) => {
      perf = next;
      if (!next.is3DEnabled) {
        destroy();
        return;
      }
      if (!containerEl || sceneHandle || cancelMount) return;
      const el = containerEl;
      cancelMount = mountWhenNear(el, {
        rootMargin: '260px 0px',
        onEnter: () => {
          cancelMount = null;
          void import('../three/contactBeacon').then((mod) => {
            if (disposed || !perf?.is3DEnabled || sceneHandle) return;
            sceneHandle = mod.mount(el, {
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
      destroy();
    };
  });
</script>

<div
  bind:this={containerEl}
  aria-hidden="true"
  class="absolute inset-0 pointer-events-none transition-opacity duration-500"
  style={`opacity: ${sceneReady ? 0.85 : 0};`}
></div>
