import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createRenderer, disposeScene } from './dispose';

export default function TechConstellation3D({
  categories,
  onSelectTech,
  quality = 'high',
  reducedMotion = false,
}) {
  const containerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const labelRefs = useRef([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [activeCatFilter, setActiveCatFilter] = useState('All');
  const hoveredNodeRef = useRef(null);

  const nodesData = useMemo(() => {
    const items = [];
    categories.forEach((cat, catIdx) => {
      if (activeCatFilter !== 'All' && cat.title !== activeCatFilter) return;
      cat.pills.forEach((pill, pillIdx) => {
        items.push({
          id: `${catIdx}-${pill}`,
          label: pill,
          category: cat.title,
          color: cat.color || '#B91C1C',
          catIdx,
          pillIdx,
        });
      });
    });

    const total = items.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    return items.map((item, i) => {
      const y = 1 - (i / Math.max(total - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const radius = 2.6 + (item.catIdx % 2) * 0.22;
      return {
        ...item,
        position: new THREE.Vector3(
          Math.cos(theta) * radiusAtY * radius,
          y * radius * 0.85,
          Math.sin(theta) * radiusAtY * radius
        ),
      };
    });
  }, [categories, activeCatFilter]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current;
    if (!container || !canvasHost) return undefined;

    let renderer;
    try {
      renderer = createRenderer(canvasHost, {
        alpha: true,
        maxDpr: quality === 'high' ? 2 : 1.4,
      });
    } catch {
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 1) / (container.clientHeight || 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 8.2);

    scene.add(new THREE.AmbientLight('#ffffff', 0.5));
    const coreLight = new THREE.PointLight('#ff0033', 14, 15);
    scene.add(coreLight);

    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    const guideGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const guideWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(guideGeo),
      new THREE.LineBasicMaterial({ color: '#7f1d1d', transparent: true, opacity: 0.22 })
    );
    sphereGroup.add(guideWire);
    guideGeo.dispose();

    const nucleus = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshStandardMaterial({
        color: '#30030a',
        emissive: '#ff0033',
        emissiveIntensity: 1.5,
        wireframe: true,
      })
    );
    sphereGroup.add(nucleus);

    const nodeGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const edgePoints = [];

    nodesData.forEach((node, idx) => {
      const mat = new THREE.MeshBasicMaterial({ color: node.color });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.copy(node.position);
      sphereGroup.add(mesh);

      for (let j = idx + 1; j < nodesData.length; j++) {
        const other = nodesData[j];
        const d = node.position.distanceTo(other.position);
        if (d < 1.9 || (node.catIdx === other.catIdx && d < 2.45)) {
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
      color: '#b91c1c',
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
    });
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    sphereGroup.add(edges);

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0.0032;
    let isVisible = true;

    const onPointerDown = (e) => {
      if (e.target.closest('button')) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e) => {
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

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const projVec = new THREE.Vector3();
    let rafId = null;

    const animate = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;

      if (!reducedMotion && !hoveredNodeRef.current) {
        sphereGroup.rotation.y += velY;
        sphereGroup.rotation.x = Math.max(-0.85, Math.min(0.85, sphereGroup.rotation.x + velX));
        if (!isDragging) {
          velY += (0.0028 - velY) * 0.04;
          velX *= 0.92;
        }
      }

      nucleus.rotation.y -= 0.01;
      nucleus.rotation.x += 0.006;
      sphereGroup.updateMatrixWorld();

      nodesData.forEach((node, idx) => {
        const el = labelRefs.current[idx];
        if (!el) return;
        projVec.copy(node.position).applyMatrix4(sphereGroup.matrixWorld).project(camera);

        const screenX = (projVec.x * 0.5 + 0.5) * w;
        const screenY = (-projVec.y * 0.5 + 0.5) * h;

        const depthNorm = THREE.MathUtils.clamp(1 - (projVec.z - 0.72) / 0.25, 0, 1);
        const scale = 0.74 + depthNorm * 0.38;
        const opacity = 0.25 + depthNorm * 0.75;

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(Math.round(depthNorm * 40) + 10);
      });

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      disposeScene(scene, renderer);
    };
  }, [nodesData, quality, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[400px] sm:h-[450px] rounded-2xl border border-white/10 bg-[#070709]/85 overflow-hidden cursor-grab active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <div ref={canvasHostRef} className="absolute inset-0 pointer-events-none" />

      {/* Projected 3D Interactive Nodes */}
      <div className="absolute inset-0 overflow-hidden pt-10">
        {nodesData.map((node, idx) => {
          const isHovered = hoveredNode?.id === node.id;
          return (
            <button
              key={node.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => {
                hoveredNodeRef.current = node;
                setHoveredNode(node);
              }}
              onMouseLeave={() => {
                hoveredNodeRef.current = null;
                setHoveredNode(null);
              }}
              onFocus={() => {
                hoveredNodeRef.current = node;
                setHoveredNode(node);
              }}
              onBlur={() => {
                hoveredNodeRef.current = null;
                setHoveredNode(null);
              }}
              onClick={() => onSelectTech?.(node.label)}
              className={`absolute top-0 left-0 px-2.5 py-1 rounded-md text-[11px] font-mono whitespace-nowrap border transition-colors cursor-pointer ${
                isHovered
                  ? 'bg-brand-red text-white border-white/60 shadow-[0_0_16px_rgba(255,0,51,0.65)]'
                  : 'bg-[#0A0A0C]/85 text-neutral-200 border-white/15 hover:border-brand-red/70'
              }`}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      {/* Top HUD Bar + Category Filter */}
      <div className="absolute top-3.5 left-4 right-4 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
            {hoveredNode
              ? `${hoveredNode.category} · Click to filter "${hoveredNode.label}"`
              : '3D Skill Constellation · Drag to spin · Click to filter'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pointer-events-auto">
          {['All', ...categories.map((c) => c.title)].map((catTitle) => (
            <button
              key={catTitle}
              type="button"
              onClick={() => setActiveCatFilter(catTitle)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                activeCatFilter === catTitle
                  ? 'bg-brand-red border-brand-red text-white'
                  : 'bg-black/65 border-white/15 text-neutral-400 hover:text-white'
              }`}
            >
              {catTitle}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
