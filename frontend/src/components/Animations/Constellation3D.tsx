import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

// Simplified star positions (x, y, z) for each constellation pattern
const PATTERNS: Record<string, { stars: [number, number, number][]; lines: number[] }> = {
  Orion: {
    stars: [
      [-1.2, 1.0, 0], // Betelgeuse
      [1.0, 1.0, 0],  // Bellatrix
      [-0.4, 0, 0],   // Alnitak (belt)
      [0, 0, 0],      // Alnilam (belt)
      [0.4, 0, 0],    // Mintaka (belt)
      [-0.8, -1.0, 0], // Saiph
      [0.8, -1.0, 0],  // Rigel
    ],
    lines: [0, 1, 0, 2, 1, 4, 2, 3, 3, 4, 2, 5, 4, 6],
  },
  'Ursa Major': {
    stars: [
      [-2, 0, 0], [-1.2, 0.3, 0], [-0.4, 0.2, 0], [0.2, 0, 0],
      [1.0, 0.5, 0], [1.5, 0.2, 0], [1.8, -0.3, 0],
    ],
    lines: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6],
  },
  Cassiopeia: {
    stars: [[-2, 0, 0], [-1, 1, 0], [0, 0, 0], [1, 1, 0], [2, 0, 0]],
    lines: [0, 1, 1, 2, 2, 3, 3, 4],
  },
  Scorpius: {
    stars: [
      [0, 1.5, 0], [-0.5, 1.0, 0], [0.5, 1.0, 0],
      [0, 0.5, 0], [0, 0, 0], [-0.3, -0.5, 0], [-0.6, -1.0, 0],
      [-0.4, -1.6, 0], [0.2, -2.0, 0],
    ],
    lines: [0, 1, 0, 2, 1, 3, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8],
  },
  Leo: {
    stars: [
      [-0.5, 1.2, 0], [0.5, 1.0, 0], [1.5, 0.5, 0],
      [-0.2, 0, 0], [-1.5, 0, 0], [-1.8, -0.5, 0],
    ],
    lines: [0, 1, 1, 2, 0, 3, 3, 4, 4, 5],
  },
};

interface Props {
  name: string;
  onClick?: () => void;
}

const Constellation3D: React.FC<Props> = ({ name, onClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const pattern = PATTERNS[name] ?? PATTERNS['Cassiopeia'];
    const w = container.clientWidth;
    const h = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Stars (points)
    const positions = new Float32Array(pattern.stars.flat());
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x00d9ff, size: 0.15, sizeAttenuation: true });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // Constellation lines
    const linePositions: number[] = [];
    for (let i = 0; i < pattern.lines.length; i += 2) {
      const a = pattern.stars[pattern.lines[i]];
      const b = pattern.stars[pattern.lines[i + 1]];
      if (a && b) linePositions.push(...a, ...b);
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00d9ff, opacity: 0.4, transparent: true });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // Background stars (small dots)
    const bgCount = 80;
    const bgPos = new Float32Array(bgCount * 3);
    for (let i = 0; i < bgCount; i++) {
      bgPos[i * 3] = (Math.random() - 0.5) * 12;
      bgPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      bgPos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2;
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
    const bgMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.04, opacity: 0.5, transparent: true });
    scene.add(new THREE.Points(bgGeo, bgMat));

    // Group for rotation
    const group = new THREE.Group();
    group.add(starPoints);
    group.add(lines);
    scene.add(group);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      group.rotation.y += 0.004;
      group.rotation.x = Math.sin(Date.now() * 0.0005) * 0.15;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [name]);

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className="relative h-56 rounded-2xl border overflow-hidden cursor-pointer group transition-all duration-300"
      style={{ borderColor: 'rgba(0, 217, 255, 0.2)' }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0, 217, 255, 0.6)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(0, 217, 255, 0.2)')}
    >
      {/* Name overlay */}
      <div
        className="absolute bottom-0 left-0 right-0 px-4 py-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
        style={{ background: 'linear-gradient(transparent, rgba(10,20,40,0.9))' }}
      >
        <p className="font-poppins font-bold text-sm" style={{ color: '#e0e0e0' }}>
          {name}
        </p>
      </div>

      {/* Always-visible subtle name */}
      <div className="absolute top-3 left-4 z-10">
        <p className="font-mono text-xs" style={{ color: 'rgba(0, 217, 255, 0.6)' }}>
          {name}
        </p>
      </div>
    </div>
  );
};

export default Constellation3D;
