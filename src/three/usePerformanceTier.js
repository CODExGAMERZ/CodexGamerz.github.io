import { useState, useEffect, useCallback } from 'react';
import { isWebGLSupported } from './dispose';

const STORAGE_KEY = 'codexgamerz_3d_mode';

function getInitialMode() {
  if (typeof window === 'undefined') return '3d';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === '3d' || saved === '2d') return saved;
  } catch {
    // ignore storage errors
  }
  return '3d';
}

export default function usePerformanceTier() {
  const [mode, setModeState] = useState(getInitialMode);
  const [webglSupported] = useState(() => isWebGLSupported());
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isBalancedDevice, setIsBalancedDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 8;
    return coarse || cores <= 4 || mem <= 4;
  });

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');

    const onMotionChange = (e) => setReducedMotion(e.matches);
    const onCoarseChange = (e) => {
      const cores = navigator.hardwareConcurrency || 4;
      setIsBalancedDevice(e.matches || cores <= 4);
    };

    mqMotion.addEventListener('change', onMotionChange);
    mqCoarse.addEventListener('change', onCoarseChange);
    return () => {
      mqMotion.removeEventListener('change', onMotionChange);
      mqCoarse.removeEventListener('change', onCoarseChange);
    };
  }, []);

  const setMode = useCallback((nextMode) => {
    setModeState(nextMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next = prev === '3d' ? '2d' : '3d';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const is3DEnabled = webglSupported && mode === '3d';
  const quality = isBalancedDevice ? 'balanced' : 'high';

  return {
    is3DEnabled,
    quality,
    reducedMotion,
    webglSupported,
    mode,
    setMode,
    toggleMode,
  };
}
