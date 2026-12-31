<script lang="ts">
  import { onMount } from 'svelte';
  import { NAV_ITEMS, SITE } from '../data/site';
  import SvelteIcon from '../components/SvelteIcon.svelte';

  let open = $state(false);
  let menuBtn = $state<HTMLButtonElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);
  let originStyle = $state('transform-origin: calc(100% - 22px) -22px; top: 72px; right: 16px;');

  function syncOrigin() {
    if (!menuBtn || typeof window === 'undefined') return;
    const rect = menuBtn.getBoundingClientRect();
    const rightGap = Math.max(12, Math.round(window.innerWidth - rect.right));
    const topPos = Math.round(rect.bottom + 10);
    const originX = Math.round(rect.width / 2);
    const originY = -Math.round(rect.height / 2 + 10);
    originStyle = `top: ${topPos}px; right: ${rightGap}px; transform-origin: calc(100% - ${originX}px) ${originY}px;`;
  }

  function close() {
    open = false;
  }

  function toggle() {
    if (!open) syncOrigin();
    open = !open;
  }

  function handleMobileNav(id: string, e: MouseEvent) {
    close();
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 64);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.dispatchEvent(new CustomEvent('portfolio:reveal-section', { detail: { id } }));
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${id}`);
  }

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        open = false;
        menuBtn?.focus();
      }
    };

    const onClickOutside = (e: PointerEvent) => {
      if (!open) return;
      const target = e.target as Node;
      if (panelEl && !panelEl.contains(target) && menuBtn && !menuBtn.contains(target)) {
        open = false;
      }
    };

    const onResize = () => {
      if (open) syncOrigin();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('pointerdown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', onClickOutside);
    };
  });
</script>

<div class="relative lg:hidden">
  <button
    bind:this={menuBtn}
    type="button"
    onclick={toggle}
    class="btn btn-icon hamburger-btn"
    aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
    aria-expanded={open}
    aria-controls="mobile-nav-drawer"
  >
    <span class="hamburger-lines" data-open={open ? 'true' : 'false'} aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </span>
  </button>

  <div
    bind:this={panelEl}
    id="mobile-nav-drawer"
    class="origin-menu"
    style={originStyle}
    data-open={open ? 'true' : 'false'}
    aria-hidden={!open}
  >
    <div class="flex flex-col gap-1 p-3">
      {#each NAV_ITEMS as item (item.id)}
        <a
          href={`#${item.id}`}
          onclick={(e) => handleMobileNav(item.id, e)}
          tabindex={open ? 0 : -1}
          class="mobile-link"
        >
          {item.label}
        </a>
      {/each}

      <div class="h-px bg-white/8 my-2"></div>

      <a
        href={SITE.resumePath}
        download={SITE.resumeFilename}
        onclick={close}
        tabindex={open ? 0 : -1}
        class="btn btn-primary w-full justify-center"
      >
        <SvelteIcon name="mdi:file-download-outline" class="w-4 h-4" />
        <span>Download Resume</span>
      </a>
    </div>
  </div>
</div>

<style>
  .hamburger-lines {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 20px;
    height: 20px;
  }

  .hamburger-lines span {
    display: block;
    width: 18px;
    height: 2px;
    border-radius: 2px;
    background: #F5F5F7;
    transform-origin: center;
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .hamburger-lines[data-open='true'] span:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }

  .hamburger-lines[data-open='true'] span:nth-child(2) {
    opacity: 0;
    transform: scaleX(0);
  }

  .hamburger-lines[data-open='true'] span:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }

  .origin-menu {
    position: fixed;
    top: 72px;
    right: 16px;
    width: min(280px, calc(100vw - 32px));
    border-radius: 1rem;
    background: rgba(14, 14, 20, 0.98);
    border: 1px solid rgba(255, 92, 108, 0.25);
    box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.9), 0 0 24px rgba(255, 0, 51, 0.14);
    transform: scale(0.18) translate3d(0, -10px, 0);
    opacity: 0;
    pointer-events: none;
    visibility: hidden;
    z-index: 60;
    transition:
      transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
      visibility 0ms linear 320ms;
  }

  .origin-menu[data-open='true'] {
    transform: scale(1) translate3d(0, 0, 0);
    opacity: 1;
    pointer-events: auto;
    visibility: visible;
    transition:
      transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
      visibility 0ms linear 0ms;
  }

  .mobile-link {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 0.9rem;
    border-radius: var(--radius-btn);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #D4D4D8;
    text-decoration: none;
    transition: background-color 160ms ease, color 160ms ease;
  }

  .mobile-link:active {
    background: rgba(255, 92, 108, 0.14);
    color: #FFFFFF;
  }
</style>
