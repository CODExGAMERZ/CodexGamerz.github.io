import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';

const LEVEL_COLORS = [
  new THREE.Color('#19191c'),
  new THREE.Color('#7f1d1d'),
  new THREE.Color('#b91c1c'),
  new THREE.Color('#ef4444'),
  new THREE.Color('#ff0033'),
];

const CAMERA_PRESETS = {
  iso: { yaw: -0.45, pitch: 0.62, dist: 15.5, label: 'Isometric' },
  low: { yaw: 0.18, pitch: 0.34, dist: 14.5, label: 'Skyline' },
  top: { yaw: 0.0, pitch: 1.25, dist: 16.0, label: 'Top View' },
};

export default function ContributionCity3D({
  contributionGrid,
  maxDayCount = 1,
  onHoverDay,
  quality = 'high',
  reducedMotion = false,
}) {
  const mountRef = useRef(null);
  const onHoverDayRef = useRef(onHoverDay);
  useEffect(() => {
    onHoverDayRef.current = onHoverDay;
  }, [onHoverDay]);

  const [preset, setPreset] = useState('iso');
  const presetTargetRef = useRef(CAMERA_PRESETS.iso);

  const handlePreset = (key) => {
    setPreset(key);
    presetTargetRef.current = CAMERA_PRESETS[key];
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = createRenderer(container, {
        alpha: true,
        maxDpr: quality === 'high' ? 2 : 1.4,
      });
    } catch {
      return undefined;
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

    const rimLight = new THREE.DirectionalLight('#00e5ff', 0.45);
    rimLight.position.set(-10, 4, -8);
    scene.add(rimLight);

    // Flatten non-placeholder cells
    const weeks = contributionGrid.length || 53;
    const cells = [];
    contributionGrid.forEach((week, wIdx) => {
      week.forEach((day, dIdx) => {
        if (!day.isPlaceholder) {
          cells.push({ wIdx, dIdx, day });
        }
      });
    });

    const cellSpacingX = 0.27;
    const cellSpacingZ = 0.34;
    const offsetX = ((weeks - 1) * cellSpacingX) / 2;
    const offsetZ = (6 * cellSpacingZ) / 2;

    // Obsidian base plate & grid
    const plateWidth = weeks * cellSpacingX + 0.9;
    const plateDepth = 7 * cellSpacingZ + 0.9;
    const plateGeo = new THREE.BoxGeometry(plateWidth, 0.14, plateDepth);
    const plateMat = new THREE.MeshStandardMaterial({
      color: '#09090b',
      metalness: 0.7,
      roughness: 0.35,
    });
    const plateMesh = new THREE.Mesh(plateGeo, plateMat);
    plateMesh.position.y = -0.08;
    scene.add(plateMesh);

    const borderEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(plateGeo),
      new THREE.LineBasicMaterial({ color: '#b91c1c', transparent: true, opacity: 0.35 })
    );
    borderEdges.position.copy(plateMesh.position);
    scene.add(borderEdges);

    // Instanced Voxel Bars (1 draw call for entire year!)
    const count = Math.max(cells.length, 1);
    const barGeo = new THREE.BoxGeometry(0.21, 1, 0.25);
    barGeo.translate(0, 0.5, 0); // pivot at bottom
    const barMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.28,
      metalness: 0.55,
    });

    const instancedBars = new THREE.InstancedMesh(barGeo, barMat, count);
    instancedBars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const targetHeights = new Float32Array(count);
    const currentHeights = new Float32Array(count);
    const baseColors = [];

    const dummy = new THREE.Object3D();
    const safeMax = Math.max(maxDayCount, 1);

    cells.forEach((entry, idx) => {
      const { day, wIdx, dIdx } = entry;
      const normalized = day.count > 0 ? Math.pow(day.count / safeMax, 0.65) : 0;
      const targetH = day.count > 0 ? 0.22 + normalized * 2.85 : 0.08;
      targetHeights[idx] = targetH;
      currentHeights[idx] = reducedMotion ? targetH : 0.08;

      const x = wIdx * cellSpacingX - offsetX;
      const z = dIdx * cellSpacingZ - offsetZ;
      dummy.position.set(x, 0, z);
      dummy.scale.set(1, currentHeights[idx], 1);
      dummy.updateMatrix();
      instancedBars.setMatrixAt(idx, dummy.matrix);

      const lvl = Math.max(0, Math.min(4, day.level || 0));
      const c = LEVEL_COLORS[lvl].clone();
      baseColors.push(c);
      instancedBars.setColorAt(idx, c);
    });

    instancedBars.instanceMatrix.needsUpdate = true;
    if (instancedBars.instanceColor) instancedBars.instanceColor.needsUpdate = true;
    scene.add(instancedBars);

    // Highlight cursor ring
    const cursorGeo = new THREE.BoxGeometry(0.25, 0.04, 0.29);
    const cursorMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.85,
    });
    const cursorHighlight = new THREE.Mesh(cursorGeo, cursorMat);
    cursorHighlight.visible = false;
    scene.add(cursorHighlight);

    // Camera orbit + raycaster state
    let yaw = presetTargetRef.current.yaw;
    let pitch = presetTargetRef.current.pitch;
    let dist = presetTargetRef.current.dist;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let hoveredIndex = -1;
    let isVisible = true;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);

    const updateHighlight = (newIdx) => {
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
        onHoverDayRef.current?.(cells[hoveredIndex].day);
      } else {
        cursorHighlight.visible = false;
        onHoverDayRef.current?.(null);
      }
      if (instancedBars.instanceColor) instancedBars.instanceColor.needsUpdate = true;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width && rect.height) {
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }

      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        presetTargetRef.current = {
          ...presetTargetRef.current,
          yaw: presetTargetRef.current.yaw - dx * 0.007,
          pitch: Math.max(0.2, Math.min(1.38, presetTargetRef.current.pitch + dy * 0.006)),
        };
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerNdc.set(-99, -99);
      updateHighlight(-1);
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let rafId = null;

    const animate = () => {
      const target = presetTargetRef.current;
      yaw += (target.yaw - yaw) * 0.08;
      pitch += (target.pitch - pitch) * 0.08;
      dist += (target.dist - dist) * 0.08;

      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, 0.55, 0);

      // Spring-ease bar heights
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

      // Raycast hover
      if (pointerNdc.x >= -1 && pointerNdc.x <= 1) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(instancedBars, false);
        if (hits.length > 0 && hits[0].instanceId !== undefined) {
          updateHighlight(hits[0].instanceId);
        } else {
          updateHighlight(-1);
        }
      }

      renderer.render(scene, camera);

      if (!reducedMotion && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !reducedMotion && !document.hidden && rafId === null) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !reducedMotion && rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    animate();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposeScene(scene, renderer);
    };
  }, [contributionGrid, maxDayCount, quality, reducedMotion]);

  return (
    <div className="relative w-full h-[320px] sm:h-[360px] rounded-lg border border-white/5 bg-[#050507]/80 overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'pan-y' }}
      />
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
        {Object.entries(CAMERA_PRESETS).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            onClick={() => handlePreset(key)}
            className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider rounded border transition-all cursor-pointer ${
              preset === key
                ? 'bg-brand-red/90 border-brand-red text-white shadow-[0_0_12px_rgba(185,28,28,0.5)]'
                : 'bg-black/65 border-white/10 text-neutral-400 hover:text-white hover:border-white/30'
            }`}
          >
            {cfg.label}
          </button>
        ))}
      </div>
      <div className="absolute bottom-2.5 right-3 text-[10px] font-mono text-neutral-500 pointer-events-none">
        Drag to orbit · Hover pillars to inspect
      </div>
    </div>
  );
}
