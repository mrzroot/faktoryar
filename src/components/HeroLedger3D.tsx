import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function HeroLedger3D() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = el.clientWidth || 420;
    const height = el.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 7.2);
    camera.lookAt(0, 0.4, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    const key = new THREE.DirectionalLight(0xfef3c7, 1.4);
    key.position.set(4, 6, 5);
    scene.add(ambient, key);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle brass ledger grid floor
    const grid = new THREE.GridHelper(7, 10, 0xc27803, 0x8b7e66);
    grid.position.y = -0.8;
    group.add(grid);

    // 5 rising financial bar prisms (brass & terracotta)
    const heights = [1.1, 1.8, 1.4, 2.5, 2.1];
    const bars: THREE.Mesh[] = [];
    heights.forEach((h, idx) => {
      const geo = new THREE.BoxGeometry(0.55, h, 0.55);
      const mat = new THREE.MeshStandardMaterial({
        color: idx === 3 ? 0xb84a27 : idx % 2 === 0 ? 0xc27803 : 0x157f4b,
        roughness: 0.35,
        metalness: 0.25,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((idx - 2) * 0.95, h / 2 - 0.8, 0);
      group.add(mesh);
      bars.push(mesh);
    });

    // Floating wireframe ledger frame
    const frameGeo = new THREE.BoxGeometry(5.2, 3.2, 1.6);
    const edges = new THREE.EdgesGeometry(frameGeo);
    const frame = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xc27803, transparent: true, opacity: 0.4 }),
    );
    frame.position.y = 0.8;
    group.add(frame);

    let targetRotY = -0.25;
    let targetRotX = 0.08;
    const onMove = (ev: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (ev.clientX - rect.left) / rect.width - 0.5;
      const ny = (ev.clientY - rect.top) / rect.height - 0.5;
      targetRotY = nx * 0.65;
      targetRotX = ny * 0.35;
    };
    el.addEventListener('mousemove', onMove);

    const onResize = () => {
      const w = el.clientWidth || 420;
      const h = el.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      group.rotation.y += (targetRotY + Math.sin(t * 0.5) * 0.12 - group.rotation.y) * 0.08;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.08;
      bars.forEach((b, i) => {
        b.scale.y = 1 + Math.sin(t * 1.4 + i * 0.7) * 0.06;
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  if (!webglOk) {
    return (
      <div className="card" style={{ minHeight: 290, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 260 160" width="240" aria-hidden="true">
          <rect x="25" y="90" width="32" height="50" rx="4" fill="var(--gold)" />
          <rect x="70" y="65" width="32" height="75" rx="4" fill="var(--emerald)" />
          <rect x="115" y="80" width="32" height="60" rx="4" fill="var(--gold)" />
          <rect x="160" y="35" width="32" height="105" rx="4" fill="var(--terra)" />
          <rect x="205" y="55" width="32" height="85" rx="4" fill="var(--emerald)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interactive 3D Revenue Ledger Visualization"
      style={{
        width: '100%',
        height: 310,
        borderRadius: 14,
        border: '1px solid var(--line)',
        background: 'radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--gold) 14%, var(--panel)), var(--panel))',
        overflow: 'hidden',
      }}
    />
  );
}
