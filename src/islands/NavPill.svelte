<script lang="ts">
  import { onMount } from 'svelte';
  import { NAV_ITEMS } from '../data/site';
  import { updateSlidingPill } from '../lib/motion';

  let activeId = $state<string>('');
  let groupEl = $state<HTMLDivElement | null>(null);
  let pillEl = $state<HTMLSpanElement | null>(null);
  let linkRefs = $state<Record<string, HTMLAnchorElement | null>>({});
  let lockTimer: number | null = null;
  let scrollLocked = false;

  function syncPill(immediate = false) {
    if (!activeId) {
      if (pillEl) pillEl.style.opacity = '0';
      return;
    }
    const activeEl = linkRefs[activeId] ?? null;
    updateSlidingPill(groupEl, activeEl, pillEl, immediate);
  }

  function handleNavClick(id: string, e: MouseEvent) {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();

    activeId = id;
    scrollLocked = true;
    if (lockTimer !== null) window.clearTimeout(lockTimer);

    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 64);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.dispatchEvent(new CustomEvent('portfolio:reveal-section', { detail: { id } }));
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${id}`);

    // Keep the pill locked on the destination so it doesn't stutter across intermediate tabs
    lockTimer = window.setTimeout(() => {
      scrollLocked = false;
      lockTimer = null;
    }, reduced ? 0 : 750);
  }

  onMount(() => {
    const navEl = document.querySelector('.site-nav');
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (navEl) {
          navEl.classList.toggle('is-scrolled', window.scrollY > 48);
        }
        if (scrollLocked) return;

        const probeY = 240;
        let current = '';
        for (const item of NAV_ITEMS) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= probeY) {
            current = item.id;
          }
        }
        if (current !== activeId) {
          activeId = current;
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const ro = new ResizeObserver(() => syncPill(true));
    if (groupEl) ro.observe(groupEl);

    requestAnimationFrame(() => syncPill(true));
    document.fonts?.ready.then(() => syncPill(true));

    return () => {
      if (lockTimer !== null) window.clearTimeout(lockTimer);
      window.removeEventListener('scroll', handleScroll);
      ro.disconnect();
    };
  });

  $effect(() => {
    // Re-position pill whenever activeId updates
    void activeId;
    syncPill(false);
  });
</script>

<div bind:this={groupEl} class="pill-group hidden lg:flex items-center gap-1 p-1 rounded-xl bg-transparent border border-transparent">
  <span bind:this={pillEl} class="pill-indicator nav-pill" aria-hidden="true"></span>
  {#each NAV_ITEMS as item (item.id)}
    <a
      bind:this={linkRefs[item.id]}
      href={`#${item.id}`}
      onclick={(e) => handleNavClick(item.id, e)}
      class="nav-link"
      data-active={activeId === item.id ? 'true' : 'false'}
    >
      {item.label}
    </a>
  {/each}
</div>

<style>
  .nav-pill {
    background: linear-gradient(135deg, rgba(185, 28, 28, 0.38), rgba(194, 65, 12, 0.28));
    border: 1px solid rgba(255, 92, 108, 0.45);
  }

  .nav-link {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    padding: 0 0.9rem;
    border-radius: var(--radius-btn);
    font-family: var(--font-sans);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
    color: #A3A3A3;
    text-decoration: none;
    transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .nav-link[data-active='true'] {
    color: #FFFFFF;
  }

  @media (hover: hover) and (pointer: fine) {
    .nav-link:hover {
      color: #FFFFFF;
    }
  }
</style>
