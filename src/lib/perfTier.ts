export type RenderMode = '3d' | '2d';
export type QualityTier = 'high' | 'balanced';

export interface PerfState {
  mode: RenderMode;
  webglSupported: boolean;
  is3DEnabled: boolean;
  quality: QualityTier;
  reducedMotion: boolean;
  isPhone: boolean;
}

const STORAGE_KEY = 'codexgamerz_3d_mode';

let cachedWebGL: boolean | null = null;
const listeners = new Set<(state: PerfState) => void>();
let initialized = false;
let state: PerfState = {
  mode: '3d',
  webglSupported: true,
  is3DEnabled: true,
  quality: 'high',
  reducedMotion: false,
  isPhone: false,
};

export function probeWebGL(): boolean {
  if (cachedWebGL !== null) return cachedWebGL;
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    cachedWebGL = Boolean(gl);
    if (gl && typeof gl.getExtension === 'function') {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    }
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

function readInitialMode(): RenderMode {
  if (typeof window === 'undefined') return '3d';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === '3d' || saved === '2d') return saved;
  } catch {
    // ignore storage errors
  }
  return '3d';
}

function computeDerived(partial?: Partial<PerfState>): PerfState {
  const next = { ...state, ...partial };
  next.is3DEnabled = next.webglSupported && next.mode === '3d';
  return next;
}

function emit(): void {
  listeners.forEach((fn) => fn(state));
}

function init(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqCoarse = window.matchMedia('(pointer: coarse)');
  const mqPhone = window.matchMedia('(max-width: 767px)');
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;
  const webglSupported = probeWebGL();
  const isPhone = mqCoarse.matches || mqPhone.matches;
  const isBalanced = isPhone || cores <= 4 || mem <= 4;

  state = computeDerived({
    mode: readInitialMode(),
    webglSupported,
    reducedMotion: mqMotion.matches,
    isPhone,
    quality: isBalanced ? 'balanced' : 'high',
  });

  mqMotion.addEventListener('change', (e) => {
    state = computeDerived({ reducedMotion: e.matches });
    emit();
  });

  const onDeviceChange = () => {
    const nextPhone = mqCoarse.matches || mqPhone.matches;
    const nextBalanced = nextPhone || cores <= 4 || mem <= 4;
    state = computeDerived({ isPhone: nextPhone, quality: nextBalanced ? 'balanced' : 'high' });
    emit();
  };
  mqCoarse.addEventListener('change', onDeviceChange);
  mqPhone.addEventListener('change', onDeviceChange);
}

export function getPerfState(): PerfState {
  init();
  return state;
}

export function subscribePerfState(fn: (s: PerfState) => void): () => void {
  init();
  listeners.add(fn);
  fn(state);
  return () => {
    listeners.delete(fn);
  };
}

export function setRenderMode(mode: RenderMode): void {
  init();
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
  state = computeDerived({ mode });
  emit();
}

export function toggleRenderMode(): RenderMode {
  init();
  const next: RenderMode = state.mode === '3d' ? '2d' : '3d';
  setRenderMode(next);
  return next;
}
