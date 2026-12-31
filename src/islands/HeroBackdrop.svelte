<script lang="ts">
  import { onMount } from 'svelte';
  import { subscribePerfState, type PerfState } from '../lib/perfTier';
  import { mountWhenNear } from '../three/mountWhenNear';
  import type { SceneHandle } from '../three/neuralBackground';

  let containerEl = $state<HTMLDivElement | null>(null);
  let fallbackCanvas = $state<HTMLCanvasElement | null>(null);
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
        prev.isPhone === next.isPhone &&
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
        delayMs: 400,
        onEnter: () => {
          void import('../three/neuralBackground').then((mod) => {
            if (disposed || !containerEl || !perf?.is3DEnabled) return;
            sceneHandle = mod.mount(containerEl, {
              quality: perf.quality,
              reducedMotion: perf.reducedMotion,
              isPhone: perf.isPhone,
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

  // Lightweight 2D canvas fallback when user selects 2D mode
  $effect(() => {
    if (!perf || perf.is3DEnabled || !fallbackCanvas || perf.reducedMotion) return;
    const canvas = fallbackCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(36, Math.floor((canvas.width * canvas.height) / 42000));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.4 + 0.6,
      a: Math.random() * 0.28 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 92, 108, ${p.a})`;
        ctx.fill();
      }
      if (!document.hidden) rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  });
</script>

<div class="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
  <div
    bind:this={containerEl}
    class="w-full h-full transition-opacity duration-500"
    style={`opacity: ${sceneReady ? 1 : 0};`}
  ></div>
  {#if perf && !perf.is3DEnabled}
    <canvas bind:this={fallbackCanvas} class="absolute inset-0 w-full h-full"></canvas>
  {/if}
</div>
