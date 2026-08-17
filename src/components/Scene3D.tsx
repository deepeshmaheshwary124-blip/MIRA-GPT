import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface Scene3DProps {
  sceneIntensity: number
}

const NUM_FRAGMENTS = 10
const DUST_COUNT = 500

function MarbleSculpture({ intensity }: { intensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2.2, 4)
    const pos = geo.attributes.position
    const original = new Float32Array(pos.array)
    geo.setAttribute('originalPosition', new THREE.BufferAttribute(original, 3))

    // Apply initial displacement
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const noise =
        Math.sin(x * 2.5) * 0.08 +
        Math.cos(y * 2.5) * 0.08 +
        Math.sin(z * 2.5) * 0.08
      const len = Math.sqrt(x * x + y * y + z * z)
      if (len > 0) {
        pos.setX(i, x + (x / len) * noise)
        pos.setY(i, y + (y / len) * noise)
        pos.setZ(i, z + (z / len) * noise)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const scale = 1 + intensity * 0.05
    meshRef.current.rotation.y = t * 0.12
    meshRef.current.rotation.x = t * 0.05

    // Breathing displacement
    const pos = geometry.attributes.position as THREE.BufferAttribute
    const original = geometry.attributes.originalPosition as THREE.BufferAttribute
    const breath = Math.sin(t * 0.6) * 0.04 + intensity * 0.02
    for (let i = 0; i < pos.count; i++) {
      const ox = original.getX(i)
      const oy = original.getY(i)
      const oz = original.getZ(i)
      const len = Math.sqrt(ox * ox + oy * oy + oz * oz)
      const noise =
        Math.sin(ox * 2.5 + t * 0.5) * 0.06 +
        Math.cos(oy * 2.5 + t * 0.5) * 0.06 +
        Math.sin(oz * 2.5 + t * 0.5) * 0.06
      const disp = (noise + breath) * scale
      if (len > 0) {
        pos.setX(i, ox + (ox / len) * disp)
        pos.setY(i, oy + (oy / len) * disp)
        pos.setZ(i, oz + (oz / len) * disp)
      }
    }
    pos.needsUpdate = true
  })

  return (
    <mesh ref={meshRef} geometry={geometry}>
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
    </mesh>
  )
}

function FloatingFragment({ index, intensity }: { index: number; intensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null)

  const { position, scale } = useMemo(() => {
    const angle = (index / NUM_FRAGMENTS) * Math.PI * 2
    const radius = 4 + (index % 3) * 1.5
    const height = (index % 2 === 0 ? 1 : -1) * (1.5 + (index % 3))
    return {
      position: [
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius,
      ] as [number, number, number],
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
      <meshPhysicalMaterial
        color="#2a2520"
        roughness={0.3}
        metalness={0.1}
        clearcoat={0.5}
        sheen={0.5}
        sheenColor={new THREE.Color('#C26B4E')}
        sheenRoughness={0.5}
      />
    </mesh>
  )
}

function DustParticles({ intensity }: { intensity: number }) {
  const pointsRef = useRef<THREE.Points>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(DUST_COUNT * 3)
    for (let i = 0; i < DUST_COUNT; i++) {
      const r = 3 + Math.random() * 8
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      color: '#C26B4E',
      size: 0.02,
      transparent: true,
      opacity: 0.4 + intensity * 0.05,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  }, [intensity])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.02
    pointsRef.current.rotation.x = clock.getElapsedTime() * 0.01
  })

  return (
    <points ref={pointsRef} geometry={geometry} material={material} />
  )
}

function ThreePointLighting() {
  return (
    <>
      {/* Warm key light */}
      <pointLight
        position={[5, 6, 5]}
        color="#FFE8D5"
        intensity={1.8}
        distance={30}
        decay={1.5}
      />
      {/* Accent fill — terracotta */}
      <pointLight
        position={[-6, 2, 4]}
        color="#C26B4E"
        intensity={1.2}
        distance={25}
        decay={1.5}
      />
      {/* Cool rim light */}
      <pointLight
        position={[0, -4, -8]}
        color="#5B7A9E"
        intensity={1.0}
        distance={30}
        decay={1.5}
      />
    </>
  )
}

function ParallaxCamera({ intensity }: { intensity: number }) {
  const { camera, pointer } = useThree()

  useFrame(() => {
    const targetX = pointer.x * 0.8
    const targetY = pointer.y * 0.5
    camera.position.x += (targetX - camera.position.x) * 0.05
    camera.position.y += (targetY - camera.position.y) * 0.05
    camera.lookAt(0, 0, 0)
  })

  useEffect(() => {
    camera.position.z = 7 - intensity * 0.3
  }, [camera, intensity])

  return null
}

export default function Scene3D({ sceneIntensity }: Scene3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      dpr={[1, 2]}
    >
      <fog attach="fog" args={['#08080A', 5, 18]} />
      <ParallaxCamera intensity={sceneIntensity} />
      <ThreePointLighting />
      <MarbleSculpture intensity={sceneIntensity} />
      {Array.from({ length: NUM_FRAGMENTS }).map((_, i) => (
        <FloatingFragment key={i} index={i} intensity={sceneIntensity} />
      ))}
      <DustParticles intensity={sceneIntensity} />
    </Canvas>
  )
}
