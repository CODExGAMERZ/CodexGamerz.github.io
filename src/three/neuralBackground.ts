import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';
import type { QualityTier } from '../lib/perfTier';

// EXACT GLSL shaders preserved from NeuralBackground3D.jsx
const WAVE_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  varying float vElevation;
  varying float vDist;

  void main() {
    vec3 pos = position;

    float wave1 = sin(pos.x * 0.22 + uTime * 0.45) * cos(pos.z * 0.18 + uTime * 0.32) * 1.15;
    float wave2 = sin((pos.x + pos.z) * 0.12 - uTime * 0.28 + uScroll * 4.0) * 0.75;

    // Subtle cursor ripple
    vec2 pointerWorld = uPointer * vec2(18.0, 12.0);
    float dCursor = length(pos.xz - pointerWorld);
    float ripple = exp(-dCursor * 0.14) * sin(dCursor * 0.9 - uTime * 2.2) * 0.65;

    pos.y += wave1 + wave2 + ripple;
    vElevation = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDist = length(mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const WAVE_FRAGMENT_SHADER = `
  varying float vElevation;
  varying float vDist;

  void main() {
    float heightMix = smoothstep(-1.4, 1.6, vElevation);
    vec3 baseColor = vec3(0.18, 0.015, 0.03);
    vec3 crestColor = vec3(0.82, 0.08, 0.14);
    vec3 color = mix(baseColor, crestColor, heightMix);

    float distFade = smoothstep(54.0, 12.0, vDist);
    float alpha = (0.09 + heightMix * 0.22) * distFade;
    gl_FragColor = vec4(color, alpha);
  }
`;

const DUST_VERTEX_SHADER = `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.25 + aPhase) * 0.35;
    pos.x += cos(uTime * 0.2 + aPhase * 1.3) * 0.25;
    pos.z = mod(pos.z + uScroll * 12.0 + 30.0, 60.0) - 42.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = aScale * uPixelRatio * (42.0 / dist);
    vAlpha = smoothstep(48.0, 10.0, dist) * (0.22 + 0.18 * sin(uTime * 0.9 + aPhase));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DUST_FRAGMENT_SHADER = `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.05, d), 2.2);
    gl_FragColor = vec4(0.88, 0.18, 0.22, glow * vAlpha);
  }
`;

export interface NeuralBackgroundOptions {
  quality: QualityTier;
  reducedMotion: boolean;
  isPhone: boolean;
  onReady?: () => void;
}

export interface SceneHandle {
  dispose: () => void;
}

export function mount(container: HTMLElement, options: NeuralBackgroundOptions): SceneHandle {
  const { quality, reducedMotion, isPhone, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(container, {
      alpha: true,
      maxDpr: isPhone ? 1.15 : quality === 'high' ? 1.6 : 1.25,
    });
  } catch {
    return { dispose() {} };
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#050507', 0.024);

  const camera = new THREE.PerspectiveCamera(
    52,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    110
  );
  camera.position.set(0, 5.5, 19);

  // 1. Flowing 3D Obsidian/Crimson Wireframe Horizon Grid
  const segs = isPhone ? 32 : quality === 'high' ? 52 : 40;
  const terrainGeo = new THREE.PlaneGeometry(76, 56, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const terrainMat = new THREE.ShaderMaterial({
    vertexShader: WAVE_VERTEX_SHADER,
    fragmentShader: WAVE_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.position.set(0, -5.2, -10);
  scene.add(terrainMesh);

  // 2. Subtle Deep-Space Crimson Dust Motes
  const dustCount = isPhone ? 180 : quality === 'high' ? 520 : 260;
  const positions = new Float32Array(dustCount * 3);
  const scales = new Float32Array(dustCount);
  const phases = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 32 + 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 12;
    scales[i] = Math.random() * 1.4 + 0.6;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  dustGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const dustMat = new THREE.ShaderMaterial({
    vertexShader: DUST_VERTEX_SHADER,
    fragmentShader: DUST_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uScroll: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;
  let maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  let winW = window.innerWidth || 1;
  let winH = window.innerHeight || 1;

  const updateScrollBounds = () => {
    winW = window.innerWidth || 1;
    winH = window.innerHeight || 1;
    maxScroll = Math.max(document.documentElement.scrollHeight - winH, 1);
  };

  const onPointerMove = (e: MouseEvent) => {
    pointer.targetX = (e.clientX / winW - 0.5) * 2;
    pointer.targetY = -(e.clientY / winH - 0.5) * 2;
  };

  const onScroll = () => {
    scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  };

  if (!isPhone) {
    window.addEventListener('mousemove', onPointerMove, { passive: true });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateScrollBounds, { passive: true });
  onScroll();

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    updateScrollBounds();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  const startTime = performance.now();
  const minFrameMs = isPhone ? 1000 / 30 : 0; // Cap background at 30 fps on phones
  let lastRenderMs = -minFrameMs;
  let rafId: number | null = null;
  let disposed = false;
  let signaledReady = false;

  const renderFrame = (now: number) => {
    if (disposed) return;

    if (!reducedMotion && !document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }

    if (minFrameMs > 0 && signaledReady && now - lastRenderMs < minFrameMs) {
      return;
    }
    lastRenderMs = now;

    const elapsed = (now - startTime) * 0.001;
    terrainMat.uniforms.uTime.value = elapsed;
    dustMat.uniforms.uTime.value = elapsed;

    const nextScroll =
      terrainMat.uniforms.uScroll.value + (scrollProgress - terrainMat.uniforms.uScroll.value) * 0.06;
    terrainMat.uniforms.uScroll.value = nextScroll;
    dustMat.uniforms.uScroll.value = nextScroll;

    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;
    terrainMat.uniforms.uPointer.value.set(pointer.x, pointer.y);

    camera.position.x = pointer.x * 1.4;
    camera.position.y = 5.4 + pointer.y * 0.7 - nextScroll * 2.2;
    camera.lookAt(0, -1.5 - nextScroll * 1.5, -10);

    renderer.render(scene, camera);

    if (!signaledReady) {
      signaledReady = true;
      onReady?.();
    }
  };

  const onVisibilityChange = () => {
    if (!document.hidden && !reducedMotion && rafId === null && !disposed) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  renderFrame(performance.now());

  return {
    dispose() {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (!isPhone) {
        window.removeEventListener('mousemove', onPointerMove);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScrollBounds);
      resizeObserver.disconnect();
      disposeScene(scene, renderer);
    },
  };
}
