import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftMoteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(243, 224, 187, 0.95)');
  gradient.addColorStop(0.35, 'rgba(217, 185, 130, 0.55)');
  gradient.addColorStop(0.75, 'rgba(176, 141, 87, 0.14)');
  gradient.addColorStop(1, 'rgba(176, 141, 87, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.28, 0.2, 0.36, 0.72, 0, 1.05);
  shape.bezierCurveTo(-0.36, 0.72, -0.28, 0.2, 0, 0);

  const geometry = new THREE.ShapeGeometry(shape, 14);
  const pos = geometry.attributes.position;

  // Give each petal subtle organic 3D cupping & gentle tip curl
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const cup = Math.sin((x / 0.36) * Math.PI * 0.5);
    const curl = Math.sin(y * Math.PI) * 0.14 - Math.pow(y, 2) * 0.12;
    pos.setZ(i, curl + (1 - Math.abs(cup)) * 0.05);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export default function LuxuryFloralCanvas({ variant = 'hero' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 40);
    camera.position.set(0, 0, 8.5);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Warm editorial studio lighting
    const hemiLight = new THREE.HemisphereLight(0xfaf7f2, 0x3a2a1e, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9b982, 0.9);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    // Sculpted translucent botanical petals
    const petalGeometry = createPetalGeometry();
    const palette =
      variant === 'light'
        ? [0xeedec7, 0xd9b982, 0xf3ece1, 0xc8b49e]
        : [0xfaf7f2, 0xf3ece1, 0xe8d5b8, 0xd9b982];

    const materials = palette.map(
      (hex, i) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: i % 2 === 0 ? 0.42 : 0.32,
          metalness: i === 3 ? 0.25 : 0.08,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: variant === 'light' ? 0.34 : i === 3 ? 0.45 : 0.56,
        })
    );

    const petalCount = variant === 'light' ? 10 : 18;
    const petals = [];
    const spreadX = variant === 'light' ? 8.5 : 9.5;
    const spreadY = variant === 'light' ? 3.5 : 5.2;

    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeometry, materials[i % materials.length]);
      const baseX = (Math.random() - 0.5) * spreadX;
      const baseY = (Math.random() - 0.5) * spreadY;
      const baseZ = -1.2 + Math.random() * 2.6;
      const scale = 0.42 + Math.random() * 0.48;

      mesh.position.set(baseX, baseY, baseZ);
      mesh.scale.setScalar(scale);
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      rootGroup.add(mesh);
      petals.push({
        mesh,
        baseX,
        baseY,
        baseZ,
        speed: 0.22 + Math.random() * 0.28,
        driftRadius: 0.22 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        rotSpeedX: (Math.random() - 0.5) * 0.28,
        rotSpeedY: (Math.random() - 0.5) * 0.35,
        rotSpeedZ: (Math.random() - 0.5) * 0.2,
      });
    }

    // Subtle delicate gold filigree rings in background depth
    const ringGeometry = new THREE.TorusGeometry(2.1, 0.008, 12, 96);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9b982,
      metalness: 0.65,
      roughness: 0.28,
      transparent: true,
      opacity: variant === 'light' ? 0.22 : 0.32,
    });

    const ringA = new THREE.Mesh(ringGeometry, ringMaterial);
    ringA.position.set(2.4, 0.3, -2.2);
    ringA.rotation.set(0.45, -0.35, 0.2);
    rootGroup.add(ringA);

    const ringB = new THREE.Mesh(ringGeometry, ringMaterial);
    ringB.scale.setScalar(0.68);
    ringB.position.set(-2.9, -0.9, -2.5);
    ringB.rotation.set(-0.3, 0.5, -0.2);
    rootGroup.add(ringB);

    // Soft champagne shimmer particles
    const moteCount = variant === 'light' ? 28 : 48;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 11;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      motePositions[i * 3 + 2] = -2.5 + Math.random() * 4;
    }
    const moteGeometry = new THREE.BufferGeometry();
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteTexture = createSoftMoteTexture();
    const moteMaterial = new THREE.PointsMaterial({
      size: variant === 'light' ? 0.18 : 0.22,
      map: moteTexture,
      transparent: true,
      opacity: variant === 'light' ? 0.45 : 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeometry, moteMaterial);
    rootGroup.add(motes);

    // Gentle pointer parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.targetX = nx * 0.09;
      pointer.targetY = -ny * 0.07;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Pause animation when scrolled offscreen or tab is hidden
    let isInView = true;
    let isTabVisible = !document.hidden;
    let rafId = null;
    const clock = new THREE.Clock();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (isInView && isTabVisible && rafId === null) {
          clock.getDelta();
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInView && rafId === null) {
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    function animate() {
      if (!isInView || !isTabVisible) {
        rafId = null;
        return;
      }

      const elapsed = clock.getElapsedTime();
      const dt = Math.min(clock.getDelta(), 0.05);

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      rootGroup.rotation.y = pointer.x;
      rootGroup.rotation.x = pointer.y;

      for (const p of petals) {
        const t = elapsed * p.speed + p.phase;
        p.mesh.position.x = p.baseX + Math.sin(t * 0.7) * p.driftRadius;
        p.mesh.position.y = p.baseY + Math.cos(t * 0.55) * p.driftRadius * 0.85;
        p.mesh.rotation.x += p.rotSpeedX * dt;
        p.mesh.rotation.y += p.rotSpeedY * dt;
        p.mesh.rotation.z += p.rotSpeedZ * dt;
      }

      ringA.rotation.z = 0.2 + elapsed * 0.03;
      ringB.rotation.z = -0.2 - elapsed * 0.025;
      motes.rotation.y = elapsed * 0.018;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      petalGeometry.dispose();
      ringGeometry.dispose();
      moteGeometry.dispose();
      ringMaterial.dispose();
      moteMaterial.dispose();
      if (moteTexture) moteTexture.dispose();
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  );
}
