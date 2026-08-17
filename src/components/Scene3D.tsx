import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { PerfLevel } from '../hooks/usePerformance'

interface Scene3DProps {
  sceneIntensity: number
  perf: PerfLevel
}

// Adaptive settings based on performance level
const SETTINGS: Record<PerfLevel, {
  detail: number
  fragments: number
  particles: number
  dpr: [number, number] | number
  antialias: boolean
  usePhysical: boolean
}> = {
  high: { detail: 3, fragments: 7, particles: 250, dpr: [1, 2], antialias: true, usePhysical: true },
  medium: { detail: 2, fragments: 4, particles: 120, dpr: [1, 1.5], antialias: true, usePhysical: false },
  low: { detail: 1, fragments: 2, particles: 50, dpr: 1, antialias: false, usePhysical: false },
}

// ── Marble Sculpture ──────────────────────────────────────
function MarbleSculpture({ intensity, perf }: { intensity: number; perf: PerfLevel }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const settings = SETTINGS[perf]
  const detail = settings.detail

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2.2, detail)

    // Apply organic displacement only on high-end (static, computed once)
    if (perf === 'high') {
      const pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const z = pos.getZ(i)
        const len = Math.sqrt(x * x + y * y + z * z) || 1
        const noise =
          Math.sin(x * 2.5) * 0.08 +
          Math.cos(y * 2.5) * 0.08 +
          Math.sin(z * 2.5) * 0.08
        pos.setXYZ(i, x + (x / len) * noise, y + (y / len) * noise, z + (z / len) * noise)
      }
      pos.needsUpdate = true
      geo.computeVertexNormals()
    }

    return geo
  }, [detail, perf])

  // Scale-based breathing (O(1) vs O(n) per-vertex) — massive perf win
  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const breath = 1 + Math.sin(t * 0.6) * 0.015 + intensity * 0.008
    meshRef.current.scale.setScalar(breath)
    meshRef.current.rotation.y = t * 0.12
    meshRef.current.rotation.x = Math.sin(t * 0.3) * 0.05
    meshRef.current.position.y = Math.sin(t * 0.4) * 0.06
  })

  return (
    <mesh ref={meshRef} geometry={geometry} position={[1.5, 0, -1]}>
      {settings.usePhysical ? (
        <meshPhysicalMaterial
          color="#1a1a20"
          roughness={0.15}
          metalness={0.05}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
          sheen={0.8}
          sheenColor={new THREE.Color('#C26B4E')}
          sheenRoughness={0.4}
          envMapIntensity={0.6}
        />
      ) : (
        <meshStandardMaterial
          color="#1a1a20"
          roughness={0.2}
          metalness={0.05}
        />
      )}
    </mesh>
  )
}

// ── Floating Fragments ────────────────────────────────────
function FloatingFragment({ index, intensity }: { index: number; intensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null)

  const { position, scale } = useMemo(() => {
    const angle = (index / 7) * Math.PI * 2
    const radius = 4 + (index % 3) * 1.5
    const height = (index % 2 === 0 ? 1 : -1) * (1.5 + (index % 3))
    return {
      position: [Math.cos(angle) * radius, height, Math.sin(angle) * radius] as [number, number, number],
      scale: 0.08 + (index % 4) * 0.04,
    }
  }, [index])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const offset = index * 0.7
    meshRef.current.rotation.x = t * 0.2 + offset
    meshRef.current.rotation.y = t * 0.15 + offset
    meshRef.current.position.y = position[1] + Math.sin(t * 0.5 + offset) * 0.3
  })

  return (
    <mesh ref={meshRef} position={position} scale={scale * (1 + intensity * 0.1)}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#2a2520" roughness={0.3} metalness={0.1} />
    </mesh>
  )
}

// ── Dust Particles ────────────────────────────────────────
function DustParticles({ intensity, count }: { intensity: number; count: number }) {
  const pointsRef = useRef<THREE.Points>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 8
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [count])

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#C26B4E',
        size: 0.02,
        transparent: true,
        opacity: 0.35 + intensity * 0.05,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    [intensity]
  )

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.02
    pointsRef.current.rotation.x = clock.getElapsedTime() * 0.01
  })

  return <points ref={pointsRef} geometry={geometry} material={material} />
}

// ── Lighting ──────────────────────────────────────────────
function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.35} color="#2a2a30" />
      <pointLight position={[5, 6, 5]} color="#FFE8D5" intensity={1.8} distance={30} decay={1.5} />
      <pointLight position={[-6, 2, 4]} color="#C26B4E" intensity={1.2} distance={25} decay={1.5} />
      <pointLight position={[0, -4, -8]} color="#5B7A9E" intensity={0.8} distance={30} decay={1.5} />
    </>
  )
}

// ── Camera Parallax ───────────────────────────────────────
function ParallaxCamera({ intensity }: { intensity: number }) {
  const { camera, pointer } = useThree()

  useFrame(() => {
    const targetX = pointer.x * 0.6
    const targetY = pointer.y * 0.4
    camera.position.x += (targetX - camera.position.x) * 0.04
    camera.position.y += (targetY - camera.position.y) * 0.04
    camera.lookAt(0.5, 0, 0)
  })

  useEffect(() => {
    camera.position.z = 7 - intensity * 0.3
  }, [camera, intensity])

  return null
}

// ── Main Component ────────────────────────────────────────
export default function Scene3D({ sceneIntensity, perf }: Scene3DProps) {
  const settings = SETTINGS[perf]

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{
        antialias: settings.antialias,
        alpha: true,
        powerPreference: perf === 'high' ? 'high-performance' : 'default',
      }}
      dpr={settings.dpr}
      frameloop={perf === 'low' ? 'demand' : 'always'}
    >
      <fog attach="fog" args={['#08080A', 5, 18]} />
      <ParallaxCamera intensity={sceneIntensity} />
      <SceneLighting />
      <MarbleSculpture intensity={sceneIntensity} perf={perf} />
      {Array.from({ length: settings.fragments }).map((_, i) => (
        <FloatingFragment key={i} index={i} intensity={sceneIntensity} />
      ))}
      <DustParticles intensity={sceneIntensity} count={settings.particles} />
    </Canvas>
  )
}
