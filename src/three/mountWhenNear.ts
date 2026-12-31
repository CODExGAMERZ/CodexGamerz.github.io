export interface MountWhenNearOptions {
  rootMargin?: string;
  idle?: boolean;
  delayMs?: number;
  /** On phones/low-power viewports, wait for first interaction OR idle fallback so WebGL never blocks load/scroll */
  waitForInteraction?: boolean;
  fallbackDelayMs?: number;
  onEnter: () => void;
}

/**
 * Fires `onEnter` once when `el` approaches the viewport (or after idle/interaction for above-the-fold scenes).
 */
export function mountWhenNear(el: HTMLElement, options: MountWhenNearOptions): () => void {
  const {
    rootMargin = '280px 0px',
    idle = false,
    delayMs = 0,
    waitForInteraction = false,
    fallbackDelayMs = 4500,
    onEnter,
  } = options;
  let fired = false;
  let timerId: number | null = null;
  let idleId: number | null = null;
  let observer: IntersectionObserver | null = null;
  let detachInteraction: (() => void) | null = null;

  const fire = () => {
    if (fired) return;
    fired = true;
    cleanup();
    onEnter();
  };

  const cleanup = () => {
    observer?.disconnect();
    observer = null;
    detachInteraction?.();
    detachInteraction = null;
    if (timerId !== null) {
      globalThis.clearTimeout(timerId);
      timerId = null;
    }
    if (idleId !== null && 'cancelIdleCallback' in window) {
      window.cancelIdleCallback(idleId);
      idleId = null;
    }
  };

  if (waitForInteraction) {
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'touchstart', 'scroll', 'keydown'];
    const onInteract = () => fire();
    events.forEach((evt) => window.addEventListener(evt, onInteract, { once: true, passive: true }));
    detachInteraction = () => {
      events.forEach((evt) => window.removeEventListener(evt, onInteract));
    };

    if (fallbackDelayMs > 0) {
      const scheduleFallback = () => {
        timerId = globalThis.setTimeout(() => {
          if (typeof window.requestIdleCallback === 'function') {
            idleId = window.requestIdleCallback(fire, { timeout: 1500 });
          } else {
            fire();
          }
        }, fallbackDelayMs) as unknown as number;
      };

      if (document.readyState === 'complete') {
        scheduleFallback();
      } else {
        const onLoad = () => scheduleFallback();
        window.addEventListener('load', onLoad, { once: true });
        const prevDetach = detachInteraction;
        detachInteraction = () => {
          prevDetach?.();
          window.removeEventListener('load', onLoad);
        };
      }
    }

    return cleanup;
  }

  if (idle) {
    const start = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(fire, { timeout: 1200 });
      } else {
        timerId = globalThis.setTimeout(fire, 180) as unknown as number;
      }
    };
    if (delayMs > 0) {
      timerId = globalThis.setTimeout(start, delayMs) as unknown as number;
    } else {
      start();
    }
    return cleanup;
  }

  if (typeof IntersectionObserver === 'undefined') {
    fire();
    return cleanup;
  }

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        // Brief settle window so flying past a section during nav jumps doesn't compile WebGL mid-scroll
        if (timerId === null) {
          timerId = globalThis.setTimeout(() => {
            timerId = null;
            fire();
          }, 180) as unknown as number;
        }
      } else if (timerId !== null) {
        globalThis.clearTimeout(timerId);
        timerId = null;
      }
    },
    { rootMargin, threshold: 0.01 }
  );
  observer.observe(el);

  return cleanup;
}
