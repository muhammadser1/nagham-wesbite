import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Material } from '../lib/content'
import { textureSrc } from '../lib/images'

type SlabProps = {
  mat: Material
  texture: THREE.Texture
  index: number
  active: number
  fan: FanLayout
  onSelect: (i: number) => void
}

type FanLayout = { step: number; spread: number }

const damp = THREE.MathUtils.damp

function Slab({ mat, texture, index, active, fan, onSelect }: SlabProps) {
  const ref = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const seed = useMemo(() => Math.random() * 10, [])

  useFrame((st, dt) => {
    const g = ref.current
    if (!g) return
    const d = index - active
    const ad = Math.abs(d)
    const sign = Math.sign(d)
    const isActive = d === 0
    const t = st.clock.elapsedTime

    const tx = isActive ? 0 : sign * (fan.step + (ad - 1) * fan.spread)
    const ty = isActive ? Math.sin(t * 0.8 + seed) * 0.05 : -0.08 + Math.sin(t * 0.6 + seed) * 0.02
    const tz = isActive ? 0.55 + (hovered ? 0.05 : 0) : -0.6 - ad * 0.38 + (hovered ? 0.18 : 0)
    const ry = isActive ? st.pointer.x * 0.42 - 0.12 : -sign * 0.95
    const rx = isActive ? -st.pointer.y * 0.18 : 0.02
    const rz = isActive ? st.pointer.x * -0.03 : 0

    g.position.x = damp(g.position.x, tx, 4.2, dt)
    g.position.y = damp(g.position.y, ty, 4.2, dt)
    g.position.z = damp(g.position.z, tz, 4.2, dt)
    g.rotation.y = damp(g.rotation.y, ry, 4.2, dt)
    g.rotation.x = damp(g.rotation.x, rx, 4.2, dt)
    g.rotation.z = damp(g.rotation.z, rz, 4.2, dt)
  })

  return (
    <group
      ref={ref}
      position={[index * 0.6, 0, -1]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(index)
      }}
    >
      <RoundedBox args={[W, H, D]} radius={0.025} smoothness={4} castShadow>
        <meshStandardMaterial color={mat.tone} roughness={Math.min(1, mat.roughness + 0.1)} envMapIntensity={0.7} />
      </RoundedBox>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 0, (D / 2 + 0.001) * side]} rotation-y={side < 0 ? Math.PI : 0}>
          <planeGeometry args={[W - 0.012, H - 0.012]} />
          <meshStandardMaterial
            map={texture}
            bumpMap={texture}
            bumpScale={mat.bump * 6}
            roughness={mat.roughness}
            metalness={mat.metalness}
            envMapIntensity={0.9}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      ))}
    </group>
  )
}

const W = 1.5
const H = 2.1
const D = 0.13
const WIDE: FanLayout = { step: 1.08, spread: 0.3 }
const COMPACT: FanLayout = { step: 0.78, spread: 0.14 }

function fanExtent(count: number, fan: FanLayout) {
  return count > 0 ? fan.step + (count - 1) * fan.spread + W * 0.62 : W / 2
}

function Slabs({
  materials,
  active,
  onSelect,
}: {
  materials: Material[]
  active: number
  onSelect: (i: number) => void
}) {
  const textures = useTexture(materials.map((m) => textureSrc(m.img))) as THREE.Texture[]
  const { viewport, gl, size } = useThree()

  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      t.needsUpdate = true
    })
  }, [textures, gl])

  const group = useRef<THREE.Group>(null)
  const compact = size.width < 720 || viewport.aspect < 1.05
  const base = compact ? COMPACT : WIDE
  const leftCount = active
  const rightCount = materials.length - 1 - active
  const depthBoost = 5.4 / (5.4 - 0.55)
  const usableWidth = viewport.width * (compact ? 0.86 : 0.88)
  const usableHeight = viewport.height * (compact ? 0.78 : 0.84)
  const heightScale = Math.min(1, usableHeight / (H * depthBoost))
  const baseWidth = fanExtent(leftCount, base) + fanExtent(rightCount, base)
  let scale = Math.min(heightScale, usableWidth / (baseWidth * depthBoost))
  let fan = base
  const minScale = compact ? 0.46 : 0.62
  if (scale < minScale) {
    scale = Math.min(heightScale, minScale)
    const maxLocal = usableWidth / (scale * depthBoost)
    const spacingFit = Math.min(1, maxLocal / baseWidth)
    fan = {
      step: Math.max(base.step * spacingFit, compact ? 0.34 : 0.5),
      spread: Math.max(base.spread * spacingFit, compact ? 0.09 : 0.14),
    }
    const fittedWidth = fanExtent(leftCount, fan) + fanExtent(rightCount, fan)
    scale = Math.min(scale, usableWidth / (fittedWidth * depthBoost), heightScale)
  }
  const left = fanExtent(leftCount, fan)
  const right = fanExtent(rightCount, fan)

  useFrame((_, dt) => {
    if (group.current) group.current.position.x = damp(group.current.position.x, ((left - right) / 2) * scale, 3.2, dt)
  })

  return (
    <group ref={group} scale={scale}>
      {materials.map((m, i) => (
        <Slab key={m.id} mat={m} texture={textures[i]} index={i} active={active} fan={fan} onSelect={onSelect} />
      ))}
      <ContactShadows position={[0, -1.22, 0]} opacity={0.32} scale={9} blur={2.8} far={2.6} color="#5a4430" />
    </group>
  )
}

export default function MaterialsGL({
  materials,
  active,
  onSelect,
  running,
  onFailure,
}: {
  materials: Material[]
  active: number
  onSelect: (i: number) => void
  running: boolean
  onFailure: () => void
}) {
  return (
    <Canvas
      aria-hidden="true"
      frameloop={running ? 'always' : 'never'}
      dpr={[1, 1.8]}
      camera={{ position: [0, 0.15, 5.4], fov: 30 }}
      gl={(defaults) => {
        // R3F creates the renderer asynchronously, outside any error boundary.
        try {
          return new THREE.WebGLRenderer({ ...defaults, antialias: true, alpha: true })
        } catch (error) {
          onFailure()
          throw error
        }
      }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault()
            onFailure()
          },
          { once: true },
        )
      }
      onPointerMissed={() => (document.body.style.cursor = '')}
    >
      <ambientLight intensity={0.55} color="#fff3e2" />
      <directionalLight position={[-3, 4, 5]} intensity={2.3} color="#ffe8c8" />
      <directionalLight position={[4, -1, 3]} intensity={0.45} color="#efe0cc" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fff1dc" position={[0, 4, 3]} scale={[8, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#f2dcc0" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#e9d6bd" position={[5, 1, -2]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
      </Environment>
      <Slabs materials={materials} active={active} onSelect={onSelect} />
    </Canvas>
  )
}
