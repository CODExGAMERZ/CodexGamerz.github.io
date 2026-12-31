import * as THREE from 'three';

export function disposeMaterial(material: THREE.Material | THREE.Material[] | null | undefined): void {
  if (!material) return;
  const materials = Array.isArray(material) ? material : [material];
  materials.forEach((mat) => {
    if (!mat) return;
    Object.values(mat).forEach((value) => {
      if (value && typeof value === 'object' && 'isTexture' in value && (value as THREE.Texture).isTexture) {
        (value as THREE.Texture).dispose();
      }
    });
    mat.dispose();
  });
}

export function disposeScene(scene: THREE.Scene | null, renderer: THREE.WebGLRenderer | null): void {
  if (scene) {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        disposeMaterial(mesh.material);
      }
    });
    scene.clear();
  }
  if (renderer) {
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }
}

export function createRenderer(
  container: HTMLElement,
  { alpha = true, maxDpr = 2 }: { alpha?: boolean; maxDpr?: number } = {}
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);
  return renderer;
}
