import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, Suspense } from 'react';
import * as THREE from 'three';

function FloatingObject({ position, geometry, color, scale = 1, speed = 1 }: {
  position: [number, number, number];
  geometry: 'ico' | 'oct' | 'torus' | 'box';
  color: string;
  scale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed;
    ref.current.rotation.x = t * 0.15;
    ref.current.rotation.y = t * 0.2;
    ref.current.position.y = position[1] + Math.sin(t + floatOffset) * 0.3;
  });

  const geo = useMemo(() => {
    switch (geometry) {
      case 'ico': return new THREE.IcosahedronGeometry(scale, 1);
      case 'oct': return new THREE.OctahedronGeometry(scale, 0);
      case 'torus': return new THREE.TorusGeometry(scale, scale * 0.3, 16, 32);
      case 'box': return new THREE.BoxGeometry(scale, scale, scale);
    }
  }, [geometry, scale]);

  return (
    <mesh ref={ref} position={position} geometry={geo}>
      <meshStandardMaterial color={color} roughness={0.2} metalness={0.8} wireframe={false} />
    </mesh>
  );
}

function WireframeObject({ position, scale = 1, speed = 1 }: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed;
    ref.current.rotation.x = t * 0.1;
    ref.current.rotation.z = t * 0.15;
    ref.current.position.y = position[1] + Math.cos(t + floatOffset) * 0.2;
  });

  return (
    <mesh ref={ref} position={position}>
      <icosahedronGeometry args={[scale, 1]} />
      <meshBasicMaterial color={new THREE.Color('#3B82F6')} wireframe transparent opacity={0.15} />
    </mesh>
  );
}

function Particles() {
  const points = useRef<THREE.Points>(null);
  const count = 150;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#60A5FA" transparent opacity={0.5} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

function CameraParallax() {
  const { camera, mouse } = useThree();
  useFrame(() => {
    camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 1.0 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene3D() {
  return (
    <div className="fixed inset-0 z-0" style={{ background: 'var(--gradient-hero)' }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.15} color="#3B82F6" />
          <pointLight position={[5, 5, 5]} intensity={1.2} color="#60A5FA" distance={30} />
          <pointLight position={[-5, -2, 3]} intensity={0.6} color="#C0C8D4" distance={20} />
          <pointLight position={[0, 0, -5]} intensity={0.4} color="#3B82F6" distance={15} />

          <fog attach="fog" args={['#06090F', 8, 25]} />

          {/* Central silver form */}
          <FloatingObject position={[0, 0, -2]} geometry="ico" color="#C0C8D4" scale={1.5} speed={0.3} />

          {/* Blue wireframe */}
          <WireframeObject position={[3, 1, -3]} scale={0.8} speed={0.4} />
          <WireframeObject position={[-3, -1, -2]} scale={1.0} speed={0.25} />

          {/* Floating silver/blue fragments */}
          <FloatingObject position={[4, 2, -4]} geometry="oct" color="#8E96A8" scale={0.3} speed={0.5} />
          <FloatingObject position={[-4, -2, -3]} geometry="oct" color="#3B82F6" scale={0.25} speed={0.6} />
          <FloatingObject position={[2, -3, -5]} geometry="torus" color="#C0C8D4" scale={0.35} speed={0.4} />
          <FloatingObject position={[-3, 2.5, -4]} geometry="box" color="#60A5FA" scale={0.2} speed={0.7} />
          <FloatingObject position={[5, -1, -6]} geometry="oct" color="#3B82F6" scale={0.3} speed={0.35} />
          <FloatingObject position={[-5, 1, -5]} geometry="torus" color="#8E96A8" scale={0.25} speed={0.5} />

          <Particles />
          <CameraParallax />
        </Suspense>
      </Canvas>
    </div>
  );
}
