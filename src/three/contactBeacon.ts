import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';
import type { QualityTier } from '../lib/perfTier';
import type { SceneHandle } from './neuralBackground';

export interface ContactBeaconOptions {
  quality: QualityTier;
  reducedMotion: boolean;
  onReady?: () => void;
}

export function mount(container: HTMLElement, options: ContactBeaconOptions): SceneHandle {
  const { quality, reducedMotion, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(container, {
      alpha: true,
      maxDpr: quality === 'high' ? 1.6 : 1.25,
    });
  } catch {
    return { dispose() {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    40
  );
  camera.position.set(0, 0, 7.5);

  const group = new THREE.Group();
  scene.add(group);

  // Wireframe latitude/longitude sphere
  const globeGeo = new THREE.SphereGeometry(2.35, 22, 16);
  const globeWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(globeGeo),
    new THREE.LineBasicMaterial({
      color: '#b91c1c',
      transparent: true,
      opacity: 0.16,
    })
  );
  globeGeo.dispose();
  group.add(globeWire);

  // Two subtle pulsing signal rings
  const ringGeo1 = new THREE.TorusGeometry(2.85, 0.012, 10, 80);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: '#ff0033',
    transparent: true,
    opacity: 0.28,
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(1.1, 0.4, 0);
  group.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(3.2, 0.01, 10, 80);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: '#ff8a4c',
    transparent: true,
    opacity: 0.2,
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-0.85, 0.7, 0.2);
  group.add(ring2);

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (reducedMotion && !disposed) renderer.render(scene, camera);
  });
  resizeObserver.observe(container);

  const startTime = performance.now();
  let rafId: number | null = null;
  let isVisible = true;
  let disposed = false;
  let signaledReady = false;

  const animate = (now: number) => {
    if (disposed) return;
    const t = (now - startTime) * 0.001;
    globeWire.rotation.y = t * 0.14;
    globeWire.rotation.x = Math.sin(t * 0.25) * 0.12;
    ring1.rotation.z = t * 0.22;
    ring2.rotation.z = -t * 0.16;

    renderer.render(scene, camera);

    if (!signaledReady) {
      signaledReady = true;
      onReady?.();
    }

    if (!reducedMotion && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  };

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible && !reducedMotion && !document.hidden && rafId === null && !disposed) {
        rafId = requestAnimationFrame(animate);
      }
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(container);

  const onVisibility = () => {
    if (!document.hidden && isVisible && !reducedMotion && rafId === null && !disposed) {
      rafId = requestAnimationFrame(animate);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  animate(performance.now());

  return {
    dispose() {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      disposeScene(scene, renderer);
    },
  };
}
