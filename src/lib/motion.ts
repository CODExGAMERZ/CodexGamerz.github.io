export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isFinePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function isPhoneViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
}

/**
 * Svelte/DOM action to attach subtle desktop-only 3D perspective tilt.
 */
export function attachTilt(node: HTMLElement, { maxRotation = 6, scale = 1.012 } = {}) {
  if (!isFinePointer() || prefersReducedMotion()) return { destroy() {} };

  let rafId: number | null = null;
  let targetRotX = 0;
  let targetRotY = 0;
  let currentRotX = 0;
  let currentRotY = 0;
  let targetScale = 1;
  let currentScale = 1;
  let active = false;

  const tick = () => {
    const lerp = 0.14;
    currentRotX += (targetRotX - currentRotX) * lerp;
    currentRotY += (targetRotY - currentRotY) * lerp;
    currentScale += (targetScale - currentScale) * lerp;

    node.style.transform = `perspective(1100px) rotateX(${currentRotX.toFixed(3)}deg) rotateY(${currentRotY.toFixed(3)}deg) scale3d(${currentScale.toFixed(4)}, ${currentScale.toFixed(4)}, 1)`;

    const settled =
      !active &&
      Math.abs(currentRotX) < 0.02 &&
      Math.abs(currentRotY) < 0.02 &&
      Math.abs(currentScale - 1) < 0.0005;

    if (settled) {
      node.style.transform = '';
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  let cachedRect: DOMRect | null = null;

  const onMove = (e: PointerEvent) => {
    if (!cachedRect) cachedRect = node.getBoundingClientRect();
    if (!cachedRect.width || !cachedRect.height) return;
    const xVal = (e.clientX - cachedRect.left) / cachedRect.width - 0.5;
    const yVal = (e.clientY - cachedRect.top) / cachedRect.height - 0.5;
    targetRotY = xVal * maxRotation;
    targetRotX = -yVal * maxRotation;
    ensureLoop();
  };

  const onEnter = () => {
    active = true;
    cachedRect = node.getBoundingClientRect();
    targetScale = scale;
    ensureLoop();
  };

  const onLeave = () => {
    active = false;
    cachedRect = null;
    targetRotX = 0;
    targetRotY = 0;
    targetScale = 1;
    ensureLoop();
  };

  node.addEventListener('pointermove', onMove);
  node.addEventListener('pointerenter', onEnter);
  node.addEventListener('pointerleave', onLeave);

  return {
    destroy() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerenter', onEnter);
      node.removeEventListener('pointerleave', onLeave);
      node.style.transform = '';
    },
  };
}

/**
 * Svelte/DOM action for desktop-only magnetic buttons (max pull default 8px).
 * Uses the independent CSS `translate` property so `.btn:active { transform: scale(0.97) }` keeps working cleanly.
 */
export function attachMagnetic(node: HTMLElement, maxPull = 8) {
  if (maxPull <= 0 || !isFinePointer() || prefersReducedMotion()) return { destroy() {} };

  let rafId: number | null = null;
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let active = false;

  const tick = () => {
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    node.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;

    if (!active && Math.abs(cx) < 0.08 && Math.abs(cy) < 0.08) {
      node.style.translate = '';
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  let magRect: DOMRect | null = null;

  const onEnter = () => {
    magRect = node.getBoundingClientRect();
  };

  const onMove = (e: PointerEvent) => {
    if (!magRect) magRect = node.getBoundingClientRect();
    if (!magRect.width || !magRect.height) return;
    const relX = (e.clientX - (magRect.left + magRect.width / 2)) / (magRect.width / 2);
    const relY = (e.clientY - (magRect.top + magRect.height / 2)) / (magRect.height / 2);
    const clampedX = Math.max(-1, Math.min(1, relX));
    const clampedY = Math.max(-1, Math.min(1, relY));
    tx = clampedX * maxPull;
    ty = clampedY * maxPull;
    active = true;
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  const onLeave = () => {
    active = false;
    magRect = null;
    tx = 0;
    ty = 0;
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  node.addEventListener('pointerenter', onEnter);
  node.addEventListener('pointermove', onMove);
  node.addEventListener('pointerleave', onLeave);

  return {
    destroy() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      node.removeEventListener('pointerenter', onEnter);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      node.style.translate = '';
    },
  };
}

/**
 * Computes pill transform relative to container for tap-pill glide.
 */
export function updateSlidingPill(
  container: HTMLElement | null,
  activeEl: HTMLElement | null,
  pill: HTMLElement | null,
  immediate = false
): void {
  if (!container || !activeEl || !pill) return;
  const x = activeEl.offsetLeft;
  const y = activeEl.offsetTop;
  const w = activeEl.offsetWidth;
  const h = activeEl.offsetHeight;
  if (w === 0 || h === 0) return;

  if (immediate || prefersReducedMotion()) {
    pill.style.transition = 'none';
  } else {
    pill.style.transition = '';
  }

  pill.style.width = `${w}px`;
  pill.style.height = `${h}px`;
  pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  pill.style.opacity = '1';

  if (immediate && !prefersReducedMotion()) {
    // Force layout before re-enabling transitions on subsequent moves
    void pill.offsetWidth;
    pill.style.transition = '';
  }
}

/**
 * Shared cross-section event to filter Projects from Tech Stack without monolithic state.
 */
export const FILTER_PROJECTS_EVENT = 'portfolio:filter-projects';

export function dispatchProjectFilter(skillLabel: string): void {
  window.dispatchEvent(new CustomEvent(FILTER_PROJECTS_EVENT, { detail: { skillLabel } }));
  window.dispatchEvent(new CustomEvent('portfolio:reveal-section', { detail: { id: 'projects' } }));
  const el = document.getElementById('projects');
  if (el) {
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

/**
 * Shared toast notification event.
 */
export const TOAST_EVENT = 'portfolio:toast';

export function dispatchToast(message: string): void {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message } }));
}
