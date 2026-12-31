import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';
import { SITE } from '../data/site';
import type { QualityTier } from '../lib/perfTier';
import type { SceneHandle } from './neuralBackground';

export interface HeroCoreOptions {
  quality: QualityTier;
  reducedMotion: boolean;
  onReady?: () => void;
}

/**
 * Exact 3D character medallion preserved from HeroCore3D.jsx.
 */
export function mount(container: HTMLElement, options: HeroCoreOptions): SceneHandle {
  const { quality, reducedMotion, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(container, {
      alpha: true,
      maxDpr: quality === 'high' ? 1.75 : 1.25,
    });
  } catch {
    return { dispose() {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    40,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    50
  );
  camera.position.set(0, 0, 8.0);

  scene.add(new THREE.AmbientLight('#ffffff', 0.4));

  const keyLight = new THREE.PointLight('#ff0033', 20, 20);
  keyLight.position.set(3.4, 2.8, 4.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight('#991b1b', 10, 16);
  rimLight.position.set(-3.8, -2.5, 2.2);
  scene.add(rimLight);

  const topLight = new THREE.DirectionalLight('#fecdd3', 0.9);
  topLight.position.set(0, 5, 4);
  scene.add(topLight);

  const root = new THREE.Group();
  scene.add(root);

  // 1. Inner Avatar Nucleus Core (Double-sided medallion + glowing crimson bezel)
  const textureLoader = new THREE.TextureLoader();
  const avatarTex = textureLoader.load(SITE.avatarPath, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    if (reducedMotion && !disposed) renderer.render(scene, camera);
  });
  avatarTex.colorSpace = THREE.SRGBColorSpace;

  const innerCore = new THREE.Group();

  const bezelGeo = new THREE.TorusGeometry(0.86, 0.055, 20, 64);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: '#1b0205',
    emissive: '#ff0033',
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.85,
  });
  innerCore.add(new THREE.Mesh(bezelGeo, bezelMat));

  const bodyGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.07, 64);
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#120204',
    emissive: '#7f1d1d',
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.8,
  });
  innerCore.add(new THREE.Mesh(bodyGeo, bodyMat));

  const faceGeo = new THREE.CircleGeometry(0.84, 64);
  const faceMat = new THREE.MeshStandardMaterial({
    map: avatarTex,
    emissiveMap: avatarTex,
    emissive: new THREE.Color('#fff5f6'),
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.05,
  });
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.038;
  innerCore.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.z = -0.038;
  backFace.rotation.y = Math.PI;
  innerCore.add(backFace);

  root.add(innerCore);

  // 2. Sculpted Obsidian Polyhedral Shell + Edge Lattice
  const shellGeo = new THREE.IcosahedronGeometry(1.42, 1);
  const shellMat = new THREE.MeshStandardMaterial({
    color: '#090204',
    metalness: 0.65,
    roughness: 0.2,
    transparent: true,
    opacity: 0.16,
    flatShading: true,
  });
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  root.add(shellMesh);

  const tempEdgeSrc = new THREE.IcosahedronGeometry(1.48, 1);
  const wireGeo = new THREE.EdgesGeometry(tempEdgeSrc);
  tempEdgeSrc.dispose();
  const wireMat = new THREE.LineBasicMaterial({
    color: '#ef4444',
    transparent: true,
    opacity: 0.65,
  });
  const wireCage = new THREE.LineSegments(wireGeo, wireMat);
  root.add(wireCage);

  // 3. Precision Gyroscopic Rings + Orbiting Ember Nodes
  const ringSpecs = [
    { radius: 1.98, tube: 0.016, tilt: [0.68, 0.24, 0.12] as const, color: '#ef4444', speed: 0.52 },
    { radius: 2.28, tube: 0.013, tilt: [-0.74, 0.48, 0.3] as const, color: '#ff0033', speed: -0.38 },
    { radius: 2.56, tube: 0.01, tilt: [0.16, -0.86, -0.4] as const, color: '#7f1d1d', speed: 0.26 },
  ];

  const ringGroups = ringSpecs.map((spec, idx) => {
    const grp = new THREE.Group();
    grp.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);

    const torusGeo = new THREE.TorusGeometry(spec.radius, spec.tube, 14, 100);
    const torusMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    grp.add(new THREE.Mesh(torusGeo, torusMat));

    const satGeo = new THREE.OctahedronGeometry(idx === 1 ? 0.09 : 0.07, 0);
    const satMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: idx === 1 ? '#ff4d6d' : '#ff0033',
      emissiveIntensity: 1.8,
      roughness: 0.12,
    });
    const sat = new THREE.Mesh(satGeo, satMat);
    sat.position.set(spec.radius, 0, 0);
    grp.add(sat);

    grp.userData.speed = spec.speed;
    root.add(grp);
    return grp;
  });

  // 4. Subtle Orbiting Spark Halo
  const haloCount = quality === 'high' ? 110 : 55;
  const haloPos = new Float32Array(haloCount * 3);
  for (let i = 0; i < haloCount; i++) {
    const r = 1.8 + Math.random() * 1.15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    haloPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    haloPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    haloPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  const haloMat = new THREE.PointsMaterial({
    color: '#ff4d6d',
    size: 0.036,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  });
  const haloPoints = new THREE.Points(haloGeo, haloMat);
  root.add(haloPoints);

  // Interactive Drag-to-Orbit + Hover Parallax
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let dragRotX = 0;
  let dragRotY = 0;
  let targetHoverX = 0;
  let targetHoverY = 0;
  let isVisible = true;
  let disposed = false;
  let signaledReady = false;

  let cachedRect: DOMRect | null = null;

  const onPointerEnter = () => {
    cachedRect = container.getBoundingClientRect();
  };

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    cachedRect = container.getBoundingClientRect();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (cachedRect && cachedRect.width && cachedRect.height) {
      targetHoverX = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 0.7;
      targetHoverY = ((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 0.5;
    }
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragRotY += dx * 0.009;
    dragRotX = Math.max(-1.1, Math.min(1.1, dragRotX + dy * 0.009));
    if (reducedMotion && !disposed) {
      root.rotation.y = dragRotY + targetHoverX;
      root.rotation.x = dragRotX + targetHoverY;
      renderer.render(scene, camera);
    }
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  const onPointerLeave = () => {
    isDragging = false;
    cachedRect = null;
    targetHoverX = 0;
    targetHoverY = 0;
  };

  container.addEventListener('pointerenter', onPointerEnter);
  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointerleave', onPointerLeave);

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

  const animate = (now: number) => {
    if (disposed) return;
    const t = (now - startTime) * 0.001;

    if (!isDragging && !reducedMotion) {
      dragRotY += 0.003;
      dragRotX *= 0.985;
    }

    root.rotation.y += (dragRotY + targetHoverX - root.rotation.y) * 0.08;
    root.rotation.x += (dragRotX + targetHoverY - root.rotation.x) * 0.08;

    innerCore.rotation.y = Math.sin(t * 0.55) * 0.28;
    innerCore.rotation.x = Math.sin(t * 0.4) * 0.12;
    innerCore.scale.setScalar(1 + Math.sin(t * 2.1) * 0.035);
    bezelMat.emissiveIntensity = 1.25 + Math.sin(t * 2.3) * 0.35;

    shellMesh.rotation.y = t * 0.18;
    wireCage.rotation.y = t * 0.18;
    wireCage.rotation.z = Math.sin(t * 0.32) * 0.14;

    haloPoints.rotation.y = -t * 0.12;
    haloPoints.rotation.z = t * 0.07;

    ringGroups.forEach((grp) => {
      grp.rotation.z += (grp.userData.speed as number) * 0.012;
    });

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
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposeScene(scene, renderer);
    },
  };
}
