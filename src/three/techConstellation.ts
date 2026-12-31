import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';
import type { TechCategory } from '../data/skills';
import type { QualityTier } from '../lib/perfTier';
import type { SceneHandle } from './neuralBackground';

export interface ConstellationNode {
  id: string;
  label: string;
  category: string;
  color: string;
  catIdx: number;
  position: THREE.Vector3;
}

export interface TechConstellationOptions {
  categories: readonly TechCategory[];
  initialCategory?: string;
  quality: QualityTier;
  reducedMotion: boolean;
  getLabelElements: () => (HTMLElement | null)[];
  isPaused: () => boolean;
  onReady?: () => void;
}

export interface TechConstellationHandle extends SceneHandle {
  setCategory: (nodes: ConstellationNode[]) => void;
}

export function buildConstellationNodes(
  categories: readonly TechCategory[],
  activeCatFilter: string
): ConstellationNode[] {
  const items: Omit<ConstellationNode, 'position'>[] = [];
  categories.forEach((cat, catIdx) => {
    if (activeCatFilter !== 'All' && cat.title !== activeCatFilter) return;
    cat.pills.forEach((pill) => {
      items.push({
        id: `${catIdx}-${pill}`,
        label: pill,
        category: cat.title,
        color: cat.color || '#FF5C6C',
        catIdx,
      });
    });
  });

  const total = items.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return items.map((item, i) => {
    const y = 1 - (i / Math.max(total - 1, 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const radius = 3.05 + (item.catIdx % 2) * 0.25;
    return {
      ...item,
      position: new THREE.Vector3(
        Math.cos(theta) * radiusAtY * radius * 1.24,
        y * radius * 0.86,
        Math.sin(theta) * radiusAtY * radius * 1.05
      ),
    };
  });
}

export function mount(
  canvasHost: HTMLElement,
  interactionContainer: HTMLElement,
  initialNodes: ConstellationNode[],
  options: TechConstellationOptions
): TechConstellationHandle {
  const { quality, reducedMotion, getLabelElements, isPaused, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(canvasHost, {
      alpha: true,
      maxDpr: quality === 'high' ? 2 : 1.4,
    });
  } catch {
    return {
      setCategory() {},
      dispose() {},
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    (interactionContainer.clientWidth || 1) / (interactionContainer.clientHeight || 1),
    0.1,
    50
  );
  camera.position.set(0, 0, 8.9);

  scene.add(new THREE.AmbientLight('#ffffff', 0.65));
  const coreLight = new THREE.PointLight('#ff0033', 20, 22);
  scene.add(coreLight);
  const emberLight = new THREE.PointLight('#ff8a4c', 10, 18);
  emberLight.position.set(3.2, 2.5, 4.0);
  scene.add(emberLight);

  const sphereGroup = new THREE.Group();
  sphereGroup.position.y = -0.12;
  scene.add(sphereGroup);

  const guideGeo = new THREE.IcosahedronGeometry(2.35, 1);
  const guideWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(guideGeo),
    new THREE.LineBasicMaterial({ color: '#ff5c6c', transparent: true, opacity: 0.36 })
  );
  sphereGroup.add(guideWire);
  guideGeo.dispose();

  // Subtle orbital meridian rings so the 3D spherical volume reads unmistakably
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: '#ff0033',
    transparent: true,
    opacity: 0.24,
  });
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.014, 10, 96), ringMat1);
  eqRing.rotation.x = Math.PI / 2;
  sphereGroup.add(eqRing);

  const ringMat2 = new THREE.MeshBasicMaterial({
    color: '#ff8a4c',
    transparent: true,
    opacity: 0.2,
  });
  const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.012, 10, 96), ringMat2);
  meridianRing.rotation.set(0.5, 0.6, 0.2);
  sphereGroup.add(meridianRing);

  const nucleus = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshStandardMaterial({
      color: '#4a0612',
      emissive: '#ff0033',
      emissiveIntensity: 1.9,
      wireframe: true,
    })
  );
  sphereGroup.add(nucleus);

  const innerCoreGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshBasicMaterial({
      color: '#ff5c6c',
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    })
  );
  sphereGroup.add(innerCoreGlow);

  const dynamicGroup = new THREE.Group();
  sphereGroup.add(dynamicGroup);

  const nodeGeo = new THREE.SphereGeometry(0.028, 8, 8);
  let activeNodes = initialNodes;

  const rebuildDynamicGeometry = (nodes: ConstellationNode[]) => {
    activeNodes = nodes;
    while (dynamicGroup.children.length > 0) {
      const child = dynamicGroup.children.pop() as THREE.Mesh | THREE.LineSegments;
      if (child.geometry && child.geometry !== nodeGeo) child.geometry.dispose();
      if (child.material) {
        (child.material as THREE.Material).dispose();
      }
    }

    const edgePoints: number[] = [];
    nodes.forEach((node, idx) => {
      // Subtle anchor dot — small enough never to bleed over crisp opaque pills
      const mat = new THREE.MeshBasicMaterial({ color: node.color, transparent: true, opacity: 0.45 });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.copy(node.position);
      dynamicGroup.add(mesh);

      for (let j = idx + 1; j < nodes.length; j++) {
        const other = nodes[j];
        const d = node.position.distanceTo(other.position);
        if (d < 2.2 || (node.catIdx === other.catIdx && d < 2.85)) {
          edgePoints.push(
            node.position.x,
            node.position.y,
            node.position.z,
            other.position.x,
            other.position.y,
            other.position.z
          );
        }
      }
    });

    const edgesGeo = new THREE.BufferGeometry();
    edgesGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePoints, 3));
    const edgesMat = new THREE.LineBasicMaterial({
      color: '#ff5c6c',
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });
    dynamicGroup.add(new THREE.LineSegments(edgesGeo, edgesMat));
  };

  rebuildDynamicGeometry(initialNodes);

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0;
  let velY = 0.0028;
  let isVisible = true;
  let disposed = false;
  let signaledReady = false;
  let rafId: number | null = null;

  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = dx * 0.008;
    velX = dy * 0.006;
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  interactionContainer.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);

  let containerW = interactionContainer.clientWidth || 1;
  let containerH = interactionContainer.clientHeight || 1;

  const updateCameraFraming = () => {
    const aspect = containerW / Math.max(containerH, 1);
    // Pull camera back on narrow portrait containers so the entire sphere & pills stay nicely framed
    const zDist = aspect < 1.15 ? Math.min(22, 11.4 * (1.32 / Math.max(aspect, 0.55))) : 8.9;
    camera.position.set(0, 0, zDist);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    sphereGroup.scale.setScalar(aspect < 0.95 ? 0.78 : 1);
    sphereGroup.position.y = 0;
  };
  updateCameraFraming();

  const resizeObserver = new ResizeObserver(() => {
    containerW = interactionContainer.clientWidth || 1;
    containerH = interactionContainer.clientHeight || 1;
    updateCameraFraming();
    renderer.setSize(containerW, containerH, false);
    if (reducedMotion && !disposed) projectAndRender();
  });
  resizeObserver.observe(interactionContainer);

  const projVec = new THREE.Vector3();

  const projectAndRender = () => {
    const w = containerW;
    const h = containerH;

    sphereGroup.updateMatrixWorld();
    const labelEls = getLabelElements();

    for (let idx = 0; idx < activeNodes.length; idx++) {
      const node = activeNodes[idx];
      const el = labelEls[idx];
      if (!el) continue;

      projVec.copy(node.position).applyMatrix4(sphereGroup.matrixWorld).project(camera);
      const screenX = (projVec.x * 0.5 + 0.5) * w;
      const screenY = (-projVec.y * 0.5 + 0.5) * h;

      const depthNorm = THREE.MathUtils.clamp(1 - (projVec.z - 0.74) / 0.22, 0, 1);
      const compactMobile = containerW < 480;
      const scale = (compactMobile ? 0.68 : 0.8) + depthNorm * (compactMobile ? 0.18 : 0.24);
      const clampedX = Math.max(48, Math.min(w - 48, screenX));
      const clampedY = Math.max(22, Math.min(h - 22, screenY));

      // Keep container opacity 1 (solid opaque pill!) so rear labels & dots NEVER bleed through text
      el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.opacity = '1';
      el.style.color = depthNorm > 0.55 ? '#F5F5F7' : depthNorm > 0.28 ? '#C2C2CC' : '#8E8E9E';
      el.style.borderColor =
        depthNorm > 0.55
          ? 'rgba(255, 92, 108, 0.34)'
          : 'rgba(255, 255, 255, 0.1)';
      el.style.zIndex = String(Math.round(depthNorm * 40) + 10);
    }

    renderer.render(scene, camera);
  };

  const animate = () => {
    if (disposed) return;

    if (!reducedMotion && !isPaused()) {
      sphereGroup.rotation.y += velY;
      sphereGroup.rotation.x = Math.max(-0.85, Math.min(0.85, sphereGroup.rotation.x + velX));
      if (!isDragging) {
        velY += (0.0024 - velY) * 0.04;
        velX *= 0.92;
      }
    }

    nucleus.rotation.y -= 0.01;
    nucleus.rotation.x += 0.006;
    meridianRing.rotation.z += 0.003;
    eqRing.rotation.z -= 0.002;

    projectAndRender();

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
  intersectionObserver.observe(interactionContainer);

  const onVisibility = () => {
    if (!document.hidden && isVisible && !reducedMotion && rafId === null && !disposed) {
      rafId = requestAnimationFrame(animate);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  animate();

  return {
    setCategory(nodes: ConstellationNode[]) {
      if (disposed) return;
      rebuildDynamicGeometry(nodes);
      // Wait 1 microtask so Svelte renders updated button refs, then project
      requestAnimationFrame(() => {
        if (!disposed) projectAndRender();
      });
    },
    dispose() {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      interactionContainer.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      nodeGeo.dispose();
      disposeScene(scene, renderer);
    },
  };
}
