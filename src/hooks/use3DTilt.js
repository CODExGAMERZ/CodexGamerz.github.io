import { useEffect, useRef } from 'react';

export default function use3DTilt(maxRotation = 8, scale = 1.015, enabled = true) {
  const elementRef = useRef(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || !enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    let glare = el.querySelector('.card-glare');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'card-glare';
      glare.style.position = 'absolute';
      glare.style.inset = '0';
      glare.style.pointerEvents = 'none';
      glare.style.zIndex = '3';
      glare.style.opacity = '0';
      glare.style.borderRadius = 'inherit';
      glare.style.transition = 'opacity 0.25s ease';
      glare.style.background =
        'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 0, 51, 0.05) 35%, rgba(255, 255, 255, 0) 75%)';

      if (window.getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
      }
      el.appendChild(glare);
    }

    let rafId = null;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let targetScale = 1;
    let currentScale = 1;
    let glareX = 50;
    let glareY = 50;
    let active = false;

    const tick = () => {
      const lerp = 0.14;
      currentRotX += (targetRotX - currentRotX) * lerp;
      currentRotY += (targetRotY - currentRotY) * lerp;
      currentScale += (targetScale - currentScale) * lerp;

      el.style.transform = `perspective(1100px) rotateX(${currentRotX.toFixed(3)}deg) rotateY(${currentRotY.toFixed(3)}deg) scale3d(${currentScale.toFixed(4)}, ${currentScale.toFixed(4)}, 1)`;
      glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 0, 51, 0.06) 32%, rgba(255, 255, 255, 0) 72%)`;

      const settled =
        !active &&
        Math.abs(currentRotX) < 0.02 &&
        Math.abs(currentRotY) < 0.02 &&
        Math.abs(currentScale - 1) < 0.0005;

      if (settled) {
        el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const xVal = mouseX / rect.width - 0.5;
      const yVal = mouseY / rect.height - 0.5;

      targetRotY = xVal * maxRotation;
      targetRotX = -yVal * maxRotation;
      glareX = (mouseX / rect.width) * 100;
      glareY = (mouseY / rect.height) * 100;
      ensureLoop();
    };

    const handleMouseEnter = () => {
      active = true;
      targetScale = scale;
      glare.style.opacity = '1';
      ensureLoop();
    };

    const handleMouseLeave = () => {
      active = false;
      targetRotX = 0;
      targetRotY = 0;
      targetScale = 1;
      glare.style.opacity = '0';
      ensureLoop();
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
      el.style.transform = '';
      if (glare && el.contains(glare)) {
        el.removeChild(glare);
      }
    };
  }, [maxRotation, scale, enabled]);

  return elementRef;
}
