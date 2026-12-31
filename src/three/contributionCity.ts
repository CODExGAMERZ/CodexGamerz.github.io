import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';
import type { ContributionDay, ContributionGrid } from '../data/githubFallback';
import type { QualityTier } from '../lib/perfTier';
import type { SceneHandle } from './neuralBackground';

export type CameraPresetKey = 'iso' | 'low' | 'top';

export const CAMERA_PRESETS: Record<CameraPresetKey, { yaw: number; pitch: number; dist: number; label: string }> = {
  iso: { yaw: -0.45, pitch: 0.62, dist: 15.5, label: 'Isometric' },
  low: { yaw: 0.18, pitch: 0.34, dist: 14.5, label: 'Skyline' },
  top: { yaw: 0.0, pitch: 1.25, dist: 16.0, label: 'Top View' },
};

const LEVEL_COLORS = [
  new THREE.Color('#191922'),
  new THREE.Color('#7f1d1d'),
  new THREE.Color('#b91c1c'),
  new THREE.Color('#ef4444'),
  new THREE.Color('#ff0033'),
];

const MAX_BARS = 400; // Covers any 53–54 week calendar year without rebuilding GPU buffers

export interface ContributionCityOptions {
  contributionGrid: ContributionGrid;
  maxDayCount: number;
  quality: QualityTier;
  reducedMotion: boolean;
  onHoverDay?: (day: ContributionDay | null) => void;
  onReady?: () => void;
}

export interface ContributionCityHandle extends SceneHandle {
  updateData: (grid: ContributionGrid, maxDayCount: number) => void;
  setPreset: (preset: CameraPresetKey) => void;
}

interface FlatCell {
  wIdx: number;
  dIdx: number;
  day: ContributionDay;
}

export function mount(container: HTMLElement, options: ContributionCityOptions): ContributionCityHandle {
  const { quality, reducedMotion, onHoverDay, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(container, {
      alpha: true,
      maxDpr: quality === 'high' ? 2 : 1.4,
    });
  } catch {
    return {
      updateData() {},
      setPreset() {},
      dispose() {},
    };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    40,
    (container.clientWidth || 1) / (container.clientHeight || 1),
    0.1,
    80
  );

  // Lighting
  scene.add(new THREE.AmbientLight('#ffffff', 0.65));

  const keyLight = new THREE.DirectionalLight('#ffccd5', 1.8);
  keyLight.position.set(8, 16, 10);
  scene.add(keyLight);

  const crimsonLight = new THREE.PointLight('#ff0033', 14, 30);
  crimsonLight.position.set(-6, 5, 6);
  scene.add(crimsonLight);

  const rimLight = new THREE.DirectionalLight('#ff8a4c', 0.55);
  rimLight.position.set(-10, 4, -8);
  scene.add(rimLight);

  const cellSpacingX = 0.27;
  const cellSpacingZ = 0.34;

  // Base plate & border (scaled in place when week count changes)
  const plateGeo = new THREE.BoxGeometry(1, 0.14, 7 * cellSpacingZ + 0.9);
  const plateMat = new THREE.MeshStandardMaterial({
    color: '#0e0e14',
    metalness: 0.7,
    roughness: 0.35,
  });
  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.y = -0.08;
  scene.add(plateMesh);

  const borderGeo = new THREE.EdgesGeometry(plateGeo);
  const borderEdges = new THREE.LineSegments(
    borderGeo,
    new THREE.LineBasicMaterial({ color: '#b91c1c', transparent: true, opacity: 0.4 })
  );
  borderEdges.position.copy(plateMesh.position);
  scene.add(borderEdges);

  // Pre-allocated InstancedMesh — updated in place, NEVER torn down on data refresh!
  const barGeo = new THREE.BoxGeometry(0.21, 1, 0.25);
  barGeo.translate(0, 0.5, 0);
  const barMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.28,
    metalness: 0.55,
  });

  const instancedBars = new THREE.InstancedMesh(barGeo, barMat, MAX_BARS);
  instancedBars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  instancedBars.count = 0;
  scene.add(instancedBars);

  const cursorGeo = new THREE.BoxGeometry(0.25, 0.04, 0.29);
  const cursorMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.85,
  });
  const cursorHighlight = new THREE.Mesh(cursorGeo, cursorMat);
  cursorHighlight.visible = false;
  scene.add(cursorHighlight);

  const targetHeights = new Float32Array(MAX_BARS);
  const currentHeights = new Float32Array(MAX_BARS);
  const baseColors: THREE.Color[] = [];
  const dummy = new THREE.Object3D();

  let cells: FlatCell[] = [];
  let offsetX = 0;
  let offsetZ = (6 * cellSpacingZ) / 2;
  let hoveredIndex = -1;

  let presetTarget = { ...CAMERA_PRESETS.iso };
  let yaw = presetTarget.yaw;
  let pitch = presetTarget.pitch;
  let dist = presetTarget.dist;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let isVisible = true;
  let disposed = false;
  let signaledReady = false;
  let rafId: number | null = null;
  let pointerDirty = false;
  let cachedRect: DOMRect | null = null;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);

  const ensureLoop = () => {
    if (!disposed && rafId === null && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(animate);
    }
  };

  const applyDataInPlace = (grid: ContributionGrid, maxDayCount: number, snapInitial = false) => {
    const weeks = grid.length || 53;
    const plateWidth = weeks * cellSpacingX + 0.9;
    plateMesh.scale.x = plateWidth;
    borderEdges.scale.x = plateWidth;

    offsetX = ((weeks - 1) * cellSpacingX) / 2;
    offsetZ = (6 * cellSpacingZ) / 2;

    const nextCells: FlatCell[] = [];
    grid.forEach((week, wIdx) => {
      week.forEach((day, dIdx) => {
        if (!day.isPlaceholder && nextCells.length < MAX_BARS) {
          nextCells.push({ wIdx, dIdx, day });
        }
      });
    });

    cells = nextCells;
    instancedBars.count = cells.length;
    baseColors.length = 0;

    const safeMax = Math.max(maxDayCount, 1);

    for (let i = 0; i < cells.length; i++) {
      const { day, wIdx, dIdx } = cells[i];
      const normalized = day.count > 0 ? Math.pow(day.count / safeMax, 0.65) : 0;
      const targetH = day.count > 0 ? 0.22 + normalized * 2.85 : 0.08;
      targetHeights[i] = targetH;

      if (snapInitial || reducedMotion) {
        currentHeights[i] = snapInitial && !reducedMotion ? 0.08 : targetH;
      }

      const x = wIdx * cellSpacingX - offsetX;
      const z = dIdx * cellSpacingZ - offsetZ;
      dummy.position.set(x, 0, z);
      dummy.scale.set(1, currentHeights[i], 1);
      dummy.updateMatrix();
      instancedBars.setMatrixAt(i, dummy.matrix);

      const lvl = Math.max(0, Math.min(4, day.level || 0));
      const c = LEVEL_COLORS[lvl].clone();
      baseColors.push(c);
      instancedBars.setColorAt(i, i === hoveredIndex ? new THREE.Color('#ffffff') : c);
    }

    instancedBars.instanceMatrix.needsUpdate = true;
    if (instancedBars.instanceColor) instancedBars.instanceColor.needsUpdate = true;

    if (hoveredIndex >= cells.length) {
      updateHighlight(-1);
    }

    if (reducedMotion) {
      renderer.render(scene, camera);
    } else {
      ensureLoop();
    }
  };

  const updateHighlight = (newIdx: number) => {
    if (hoveredIndex === newIdx) return;
    if (hoveredIndex >= 0 && hoveredIndex < cells.length) {
      instancedBars.setColorAt(hoveredIndex, baseColors[hoveredIndex]);
    }
    hoveredIndex = newIdx;
    if (hoveredIndex >= 0 && hoveredIndex < cells.length) {
      instancedBars.setColorAt(hoveredIndex, new THREE.Color('#ffffff'));
      const { wIdx, dIdx } = cells[hoveredIndex];
      cursorHighlight.position.set(
        wIdx * cellSpacingX - offsetX,
        currentHeights[hoveredIndex] + 0.03,
        dIdx * cellSpacingZ - offsetZ
      );
      cursorHighlight.visible = true;
      onHoverDay?.(cells[hoveredIndex].day);
    } else {
      cursorHighlight.visible = false;
      onHoverDay?.(null);
    }
    if (instancedBars.instanceColor) instancedBars.instanceColor.needsUpdate = true;
  };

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
    if (!cachedRect) cachedRect = container.getBoundingClientRect();
    if (cachedRect.width && cachedRect.height) {
      pointerNdc.x = ((e.clientX - cachedRect.left) / cachedRect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - cachedRect.top) / cachedRect.height) * 2 + 1;
      pointerDirty = true;
    }

    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      presetTarget = {
        ...presetTarget,
        yaw: presetTarget.yaw - dx * 0.007,
        pitch: Math.max(0.2, Math.min(1.38, presetTarget.pitch + dy * 0.006)),
      };
      ensureLoop();
    }
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  const onPointerLeave = () => {
    isDragging = false;
    cachedRect = null;
    pointerDirty = false;
    pointerNdc.set(-99, -99);
    updateHighlight(-1);
  };

  container.addEventListener('pointerenter', onPointerEnter);
  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointerleave', onPointerLeave);

  let aspectFactor = 1;
  const updateAspectFactor = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    const aspect = w / h;
    // Pull camera back on portrait/narrow screens so the full 53-week skyline fits unclipped from frame 1
    aspectFactor = aspect < 1.55 ? Math.min(2.6, 1.82 / Math.max(aspect, 0.55)) : 1;
  };
  updateAspectFactor();
  dist = presetTarget.dist * aspectFactor;

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    updateAspectFactor();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (reducedMotion && !disposed) renderer.render(scene, camera);
  });
  resizeObserver.observe(container);

  const animate = () => {
    if (disposed) return;

    yaw += (presetTarget.yaw - yaw) * 0.08;
    pitch += (presetTarget.pitch - pitch) * 0.08;
    dist += (presetTarget.dist * aspectFactor - dist) * 0.08;

    camera.position.set(
      Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      Math.cos(yaw) * Math.cos(pitch) * dist
    );
    camera.lookAt(0, 0.55, 0);

    // Smoothly spring-ease voxel heights in place
    let heightsChanged = false;
    for (let i = 0; i < cells.length; i++) {
      const diff = targetHeights[i] - currentHeights[i];
      if (Math.abs(diff) > 0.002) {
        currentHeights[i] += diff * 0.14;
        const { wIdx, dIdx } = cells[i];
        dummy.position.set(wIdx * cellSpacingX - offsetX, 0, dIdx * cellSpacingZ - offsetZ);
        dummy.scale.set(1, currentHeights[i], 1);
        dummy.updateMatrix();
        instancedBars.setMatrixAt(i, dummy.matrix);
        heightsChanged = true;
      }
    }
    if (heightsChanged) {
      instancedBars.instanceMatrix.needsUpdate = true;
    }

    if (pointerDirty && pointerNdc.x >= -1 && pointerNdc.x <= 1) {
      pointerDirty = false;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(instancedBars, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined && hits[0].instanceId < cells.length) {
        updateHighlight(hits[0].instanceId);
      } else {
        updateHighlight(-1);
      }
    }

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
      if (isVisible) ensureLoop();
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(container);

  const onVisibility = () => {
    if (!document.hidden && isVisible) ensureLoop();
  };
  document.addEventListener('visibilitychange', onVisibility);

  applyDataInPlace(options.contributionGrid, options.maxDayCount, true);
  animate();

  return {
    updateData(grid: ContributionGrid, maxDayCount: number) {
      if (disposed) return;
      applyDataInPlace(grid, maxDayCount, false);
    },
    setPreset(presetKey: CameraPresetKey) {
      if (disposed) return;
      presetTarget = { ...CAMERA_PRESETS[presetKey] };
      if (reducedMotion) {
        yaw = presetTarget.yaw;
        pitch = presetTarget.pitch;
        dist = presetTarget.dist * aspectFactor;
        camera.position.set(
          Math.sin(yaw) * Math.cos(pitch) * dist,
          Math.sin(pitch) * dist,
          Math.cos(yaw) * Math.cos(pitch) * dist
        );
        camera.lookAt(0, 0.55, 0);
        renderer.render(scene, camera);
      } else {
        ensureLoop();
      }
    },
    dispose() {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener('pointerenter', onPointerEnter);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposeScene(scene, renderer);
    },
  };
}
