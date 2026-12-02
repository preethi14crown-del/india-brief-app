import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls, RoundedBox, useAnimations, useGLTF } from '@react-three/drei'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import C from './constants.json'

/* Fully rigged, animated character (three.js "RobotExpressive", CC0, by Tomás Laulhé). */
const ROBOT = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/models/gltf/RobotExpressive/RobotExpressive.glb'
useGLTF.preload(ROBOT)
const ROBOT_ANIM = { bob: 'Idle', walk: 'Walking', wave: 'Wave', jump: 'Jump', cheer: 'Dance', worry: 'No', tumble: 'Death', think: 'Yes', sit: 'Sitting', point: 'ThumbsUp' }

export function Person({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, shirt = '#7b5cd6', anim = 'bob', phase = 0, children }) {
  const { scene, animations } = useGLTF(ROBOT)
  const model = useMemo(() => {
    const c = cloneSkinned(scene)
    c.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.material = o.material.clone()
        if (o.material.name === 'Main') o.material.color.set(shirt)
      }
    })
    return c
  }, [scene, shirt])
  const rig = useRef()
  const { actions } = useAnimations(animations, rig)
  useEffect(() => {
    const a = actions[ROBOT_ANIM[anim] || 'Idle']
    if (!a) return
    a.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(0.3).play()
    a.time = (phase * 0.7) % Math.max(0.01, a.getClip().duration)
    return () => { a.fadeOut(0.2) }
  }, [actions, anim, phase])
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={rig} scale={0.36}><primitive object={model} /></group>
      {children}
    </group>
  )
}

function Trees() {
  return [3.3, 3.9, 4.6, 5.3, 5.9, 6.25].map((a, i) => (
    <Bobber key={i} amp={0.03} speed={1 + i * 0.2} phase={i} position={[Math.cos(a) * 3.25, 0, Math.sin(a) * 3.1]}>
      <mesh castShadow position={[0, 0.25, 0]}><cylinderGeometry args={[0.06, 0.08, 0.5, 8]} /><meshStandardMaterial color="#8d5524" /></mesh>
      <mesh castShadow position={[0, 0.75, 0]}><coneGeometry args={[0.32, 0.8, 10]} /><meshStandardMaterial color={i % 2 ? '#3fae5a' : '#2f8f4a'} /></mesh>
    </Bobber>
  ))
}

function Clouds() {
  const g = useRef()
  useFrame((_, d) => { g.current.rotation.y += d * 0.05 })
  return (
    <group ref={g}>
      {[[-4, 4.2, -3], [4.5, 4.8, -2.5], [0.5, 5.2, -4.5]].map((p, i) => (
        <group key={i} position={p}>
          {[[0, 0, 0, 0.6], [0.55, 0.1, 0, 0.45], [-0.5, 0.05, 0, 0.4]].map(([x, y, z, r], k) => (
            <mesh key={k} position={[x, y, z]}><sphereGeometry args={[r, 16, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function CameraIntro() {
  const t0 = useRef(null)
  useFrame(({ camera, clock }) => {
    if (t0.current === null) t0.current = clock.elapsedTime
    const p = Math.min(1, (clock.elapsedTime - t0.current) / 1.6)
    if (p >= 1) return
    const e = 1 - Math.pow(1 - p, 3)
    const dist = 15 - 6.5 * e
    const dir = camera.position.clone().sub(new THREE.Vector3(0, 1.1, 0)).normalize()
    camera.position.copy(dir.multiplyScalar(dist).add(new THREE.Vector3(0, 1.1, 0)))
  })
  return null
}

/* =====================================================================
   A small library of animated low-poly 3D scenes.
   Each news story picks one scene by name; labels float above it.
   ===================================================================== */

const GOLD = '#f2b705'
const mat = (color, extra = {}) => <meshStandardMaterial color={color} roughness={0.55} {...extra} />

/* ---------- simple stick person (fallback while the robot model loads) ---------- */
export function StickPerson({
  position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, shirt = '#7b5cd6', skin = '#c68642',
  hair = '#2b1b12', pants = '#2f3640', anim = 'bob', longHair = false, phase = 0, cap, children,
}) {
  const root = useRef(), armL = useRef(), armR = useRef(), legL = useRef(), legR = useRef(), eyes = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    const r = root.current
    if (!r) return
    r.position.y = position[1]
    r.rotation.set(rotation[0], rotation[1], rotation[2])
    armL.current.rotation.set(0, 0, -0.15)
    armR.current.rotation.set(0, 0, 0.15)
    legL.current.rotation.x = 0
    legR.current.rotation.x = 0
    switch (anim) {
      case 'walk': {
        const s = Math.sin(t * 6)
        legL.current.rotation.x = s * 0.6; legR.current.rotation.x = -s * 0.6
        armL.current.rotation.x = -s * 0.6; armR.current.rotation.x = s * 0.6
        r.position.y = position[1] + Math.abs(Math.cos(t * 6)) * 0.04
        break
      }
      case 'wave':
        armR.current.rotation.z = 2.6 + Math.sin(t * 7) * 0.35
        r.position.y = position[1] + Math.abs(Math.sin(t * 2)) * 0.04
        break
      case 'jump': {
        const j = Math.max(0, Math.sin(t * 4))
        r.position.y = position[1] + j * 0.45
        armL.current.rotation.z = -(0.3 + j * 2.2); armR.current.rotation.z = 0.3 + j * 2.2
        break
      }
      case 'worry':
        r.rotation.z = rotation[2] + Math.sin(t * 14) * 0.04
        armL.current.rotation.z = -2.7; armR.current.rotation.z = 2.7
        break
      case 'tumble': {
        const p = (t % 3) / 3
        r.rotation.z = rotation[2] + (p < 0.4 ? 0 : Math.min(1, (p - 0.4) / 0.25)) * 1.35
        armL.current.rotation.z = -1.2; armR.current.rotation.z = 1.2
        break
      }
      case 'cheer':
        armL.current.rotation.z = -2.7 - Math.sin(t * 8) * 0.2; armR.current.rotation.z = 2.7 + Math.sin(t * 8) * 0.2
        r.position.y = position[1] + Math.abs(Math.sin(t * 4)) * 0.12
        break
      case 'think':
        armR.current.rotation.z = 2.3; armR.current.rotation.x = -0.5
        r.rotation.y = rotation[1] + Math.sin(t) * 0.25
        break
      case 'sit':
        legL.current.rotation.x = -1.4; legR.current.rotation.x = -1.4
        armL.current.rotation.x = -1; armR.current.rotation.x = -1
        break
      case 'point':
        armR.current.rotation.z = 1.5 + Math.sin(t * 3) * 0.1
        r.position.y = position[1] + Math.abs(Math.sin(t * 2)) * 0.03
        break
      default:
        r.position.y = position[1] + Math.abs(Math.sin(t * 2)) * 0.06
    }
    if (eyes.current) eyes.current.scale.y = (t % 4) > 3.85 ? 0.15 : 1
  })
  const limb = (ref, x, y, len, r, color, hand) => (
    <group ref={ref} position={[x, y, 0]}>
      <mesh castShadow position={[0, -len / 2 - r, 0]}><capsuleGeometry args={[r, len, 4, 10]} />{mat(color)}</mesh>
      {hand && <mesh position={[0, -len - r * 2.2, 0]}><sphereGeometry args={[0.065, 12, 12]} />{mat(skin)}</mesh>}
    </group>
  )
  return (
    <group ref={root} position={position} rotation={rotation} scale={scale}>
      {limb(legL, -0.1, 0.52, 0.32, 0.075, pants)}
      {limb(legR, 0.1, 0.52, 0.32, 0.075, pants)}
      <mesh castShadow position={[0, 0.86, 0]}><capsuleGeometry args={[0.22, 0.34, 6, 16]} />{mat(shirt)}</mesh>
      {limb(armL, -0.28, 1.08, 0.28, 0.06, shirt, true)}
      {limb(armR, 0.28, 1.08, 0.28, 0.06, shirt, true)}
      <mesh castShadow position={[0, 1.45, 0]}><sphereGeometry args={[0.23, 24, 24]} />{mat(skin)}</mesh>
      <mesh position={[0, 1.48, -0.01]}><sphereGeometry args={[0.245, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.1]} />{mat(hair)}</mesh>
      {longHair && <mesh position={[0, 1.3, -0.12]}><boxGeometry args={[0.46, 0.42, 0.16]} />{mat(hair)}</mesh>}
      {cap && <mesh position={[0, 1.66, 0.02]}><cylinderGeometry args={[0.2, 0.25, 0.12, 20]} />{mat(cap)}</mesh>}
      <group ref={eyes} position={[0, 1.48, 0.205]}>
        <mesh position={[-0.08, 0, 0]}><sphereGeometry args={[0.035, 10, 10]} />{mat('#1b1b1b')}</mesh>
        <mesh position={[0.08, 0, 0]}><sphereGeometry args={[0.035, 10, 10]} />{mat('#1b1b1b')}</mesh>
      </group>
      <mesh position={[0, 1.39, 0.2]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.06, 0.014, 8, 16, Math.PI]} />{mat('#2b1b12')}</mesh>
      {children}
    </group>
  )
}

/* ---------- helpers ---------- */
function Spinner({ speed = 1, axis = 'y', children, ...p }) {
  const r = useRef()
  useFrame((_, d) => { r.current.rotation[axis] += d * speed })
  return <group ref={r} {...p}>{children}</group>
}
function Bobber({ amp = 0.15, speed = 2, phase = 0, children, position = [0, 0, 0], ...p }) {
  const r = useRef()
  useFrame(({ clock }) => { r.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + phase) * amp })
  return <group ref={r} position={position} {...p}>{children}</group>
}
function Arrow({ up = true, color = '#2a9d8f', ...p }) {
  return (
    <Bobber amp={0.18} speed={2.5} {...p}>
      <group rotation={[0, 0, up ? 0 : Math.PI]}>
        <mesh castShadow position={[0, -0.25, 0]}><cylinderGeometry args={[0.1, 0.1, 0.7, 12]} />{mat(color)}</mesh>
        <mesh castShadow position={[0, 0.3, 0]}><coneGeometry args={[0.26, 0.45, 16]} />{mat(color)}</mesh>
      </group>
    </Bobber>
  )
}
function CoinRain({ count = 12, area = 1, from = 4, to = 0.6, center = [0, 0, 0] }) {
  const refs = useRef([])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: Math.cos(i * 2.4) * area * ((i % 3) / 3 + 0.3), z: Math.sin(i * 2.4) * area * ((i % 3) / 3 + 0.3), o: i / count, s: 0.8 + (i % 4) * 0.15,
  })), [count, area])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    seeds.forEach((s, i) => {
      const m = refs.current[i]; if (!m) return
      const p = (t * 0.45 * s.s + s.o) % 1
      m.position.set(center[0] + s.x, from - (from - to) * p, center[2] + s.z)
      m.rotation.x = t * 3 + i
    })
  })
  return seeds.map((_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} castShadow>
      <cylinderGeometry args={[0.14, 0.14, 0.04, 18]} />{mat(GOLD, { metalness: 0.6, roughness: 0.3 })}
    </mesh>
  ))
}
function CoinsAway({ count = 8, origin = [0, 1.8, 0] }) {
  const refs = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const p = (t * 0.4 + i / count) % 1
      const a = (i / count) * Math.PI * 2
      m.position.set(origin[0] + Math.cos(a) * p * 2.2, origin[1] + p * 1.6 - p * p * 0.6, origin[2] + Math.sin(a) * p * 1.2)
      m.rotation.set(t * 4 + i, t * 2, 0)
      m.scale.setScalar(1 - p * 0.7)
    })
  })
  return Array.from({ length: count }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}>
      <cylinderGeometry args={[0.14, 0.14, 0.04, 18]} />{mat(GOLD, { metalness: 0.6, roughness: 0.3 })}
    </mesh>
  ))
}
function Sparkles3D({ count = 10, radius = 1.6, y = 1.6, color = GOLD }) {
  const refs = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((m, i) => { if (m) { m.scale.setScalar(0.4 + Math.abs(Math.sin(t * 2 + i)) * 0.9); m.rotation.y = t + i } })
  })
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    return (
      <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[Math.cos(a) * radius, y + Math.sin(i * 1.7) * 0.8, Math.sin(a) * radius * 0.6]}>
        <octahedronGeometry args={[0.1, 0]} />{mat(color, { emissive: color, emissiveIntensity: 0.6 })}
      </mesh>
    )
  })
}
function Building({ w = 1.4, h = 2, d = 1.2, color = '#e9eef2', roof, windowColor = '#bfe3ff', ...p }) {
  const rows = Math.max(1, Math.floor(h / 0.55)), cols = Math.max(1, Math.floor(w / 0.45))
  return (
    <group {...p}>
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} />{mat(color)}</mesh>
      {Array.from({ length: rows * cols }, (_, k) => {
        const r = Math.floor(k / cols), c = k % cols
        return <mesh key={k} position={[-w / 2 + (c + 0.5) * (w / cols), 0.35 + r * 0.55, d / 2 + 0.01]}><planeGeometry args={[0.22, 0.28]} />{mat(windowColor, { emissive: windowColor, emissiveIntensity: 0.25 })}</mesh>
      })}
      {roof && <mesh position={[0, h + 0.06, 0]}><boxGeometry args={[w + 0.1, 0.12, d + 0.1]} />{mat(roof)}</mesh>}
    </group>
  )
}
function Smoke({ position = [0, 0, 0] }) {
  const refs = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const p = (t * 0.35 + i / 4) % 1
      m.position.set(position[0] + p * 0.4, position[1] + p * 1.6, position[2])
      m.scale.setScalar(0.15 + p * 0.35)
      m.material.opacity = 0.8 * (1 - p)
    })
  })
  return Array.from({ length: 4 }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}><sphereGeometry args={[1, 14, 14]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6} /></mesh>
  ))
}
function Wheel({ r = 0.15, ...p }) {
  return <mesh castShadow {...p}><torusGeometry args={[r, r * 0.35, 8, 18]} />{mat('#222')}</mesh>
}
function Scooter({ color = '#ff9f1c', shirt }) {
  return (
    <group>
      <RoundedBox args={[0.75, 0.22, 0.3]} radius={0.08} position={[0, 0.32, 0]} castShadow>{mat(color)}</RoundedBox>
      <mesh castShadow position={[-0.3, 0.62, 0]}><boxGeometry args={[0.34, 0.32, 0.36]} />{mat(color)}</mesh>
      <mesh position={[0.34, 0.55, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />{mat('#333')}</mesh>
      <Wheel position={[-0.28, 0.15, 0]} /><Wheel position={[0.3, 0.15, 0]} />
      <Person position={[0, 0.25, 0]} scale={0.5} shirt={shirt || color} anim="sit" rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}
function Orbit({ radius = 2.6, speed = 0.6, offset = 0, y = 0, children }) {
  const r = useRef()
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * speed + offset
    r.current.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius)
    r.current.rotation.y = -(a + Math.PI / 2)
  })
  return <group ref={r}>{children}</group>
}
function Road({ inner = 2.2, outer = 3.0 }) {
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow><ringGeometry args={[inner, outer, 64]} />{mat('#5b6270')}</mesh>
}

/* ---------- scenes ---------- */
function Bank() {
  const merc = useRef()
  useFrame(({ clock }) => { const p = (clock.elapsedTime * 0.4) % 1; merc.current.scale.y = 0.25 + Math.min(1, p * 1.6) * 0.75 })
  return (
    <group>
      <group position={[-0.9, 0, -0.7]}>
        <mesh castShadow receiveShadow position={[0, 0.1, 0]}><boxGeometry args={[2.7, 0.2, 1.7]} />{mat('#e9eef2')}</mesh>
        <mesh castShadow position={[0, 0.95, -0.25]}><boxGeometry args={[2.3, 1.5, 0.9]} />{mat('#ffffff')}</mesh>
        {[-1, -0.35, 0.35, 1].map((x) => <mesh key={x} castShadow position={[x, 0.95, 0.5]}><cylinderGeometry args={[0.12, 0.12, 1.5, 16]} />{mat('#f7f7f7')}</mesh>)}
        <mesh castShadow position={[0, 1.98, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.62]}><coneGeometry args={[1.9, 0.6, 4]} />{mat('#2a9d8f')}</mesh>
      </group>
      <group position={[1.9, 0, 0]}>
        <mesh position={[0, 1.25, 0]}><cylinderGeometry args={[0.16, 0.16, 2.1, 20]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.5} /></mesh>
        <mesh castShadow position={[0, 0.25, 0]}><sphereGeometry args={[0.3, 20, 20]} />{mat('#e63946')}</mesh>
        <group ref={merc} position={[0, 0.3, 0]}><mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.09, 0.09, 1.9, 14]} />{mat('#e63946')}</mesh></group>
        <mesh position={[0, 1.95, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.03, 8, 24]} />{mat(GOLD)}</mesh>
      </group>
      <Person position={[0.5, 0, 1.3]} shirt="#ffffff" anim="worry" />
    </group>
  )
}
function MarketBars({ up }) {
  const refs = useRef([])
  const base = up ? [0.5, 0.8, 1.1, 1.4, 1.8] : [1.8, 1.4, 1.1, 0.8, 0.5]
  const colors = up ? ['#9be7c4', '#6fd3a6', '#3fbf87', '#2a9d6f', '#1b7a52'] : ['#ffb3b8', '#ff8a92', '#ff5f6d', '#e63946', '#b8202d']
  useFrame(({ clock }) => {
    const p = (Math.sin(clock.elapsedTime * 1.3) + 1) / 2
    refs.current.forEach((m, i) => {
      if (!m) return
      const h = base[i] * (up ? 0.55 + 0.45 * p : 1 - 0.45 * p)
      m.scale.y = h; m.position.y = h / 2
    })
  })
  return (
    <group>
      <group position={[-0.4, 0, -0.6]}>
        {base.map((_, i) => <mesh key={i} ref={(el) => (refs.current[i] = el)} castShadow position={[-1.2 + i * 0.6, 0.5, 0]}><boxGeometry args={[0.45, 1, 0.45]} />{mat(colors[i])}</mesh>)}
      </group>
      <Arrow up={up} color={up ? '#2a9d8f' : '#e63946'} position={[2.1, 1.6, -0.4]} />
      <Person position={[0.8, 0, 1.3]} shirt={up ? '#2a9d8f' : '#ffb84d'} anim={up ? 'cheer' : 'tumble'} />
    </group>
  )
}
function DeliveryRace() {
  const hand = useRef()
  useFrame((_, d) => { hand.current.rotation.z -= d * 2.5 })
  return (
    <group>
      <Road />
      <Orbit speed={0.9} offset={0}><Scooter color="#ff9f1c" /></Orbit>
      <Orbit speed={0.75} offset={2.1} radius={2.45}><Scooter color={GOLD} shirt="#2a9d8f" /></Orbit>
      <Orbit speed={0.82} offset={4.2} radius={2.8}><Scooter color="#7b5cd6" /></Orbit>
      <group position={[0, 1.2, 0]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.85, 0.85, 0.15, 40]} />{mat('#ffffff')}</mesh>
        <mesh position={[0, 0, 0.09]}><torusGeometry args={[0.85, 0.06, 10, 40]} />{mat('#e63946')}</mesh>
        <group ref={hand} position={[0, 0, 0.1]}><mesh position={[0, 0.3, 0]}><boxGeometry args={[0.06, 0.6, 0.04]} />{mat('#1b1b1b')}</mesh></group>
        <mesh position={[0, 0, 0.12]}><sphereGeometry args={[0.07, 12, 12]} />{mat('#1b1b1b')}</mesh>
        <mesh position={[0, -1.05, 0]}><cylinderGeometry args={[0.06, 0.06, 0.9, 10]} />{mat('#888')}</mesh>
      </group>
    </group>
  )
}
function MoneyIn() {
  const flame = useRef()
  useFrame(({ clock }) => { flame.current.scale.y = 0.8 + Math.sin(clock.elapsedTime * 20) * 0.2 })
  return (
    <group>
      <Bobber amp={0.25} speed={1.5} position={[-0.6, 0.9, -0.3]}>
        <mesh castShadow><cylinderGeometry args={[0.45, 0.45, 1.6, 24]} />{mat('#ffffff')}</mesh>
        <mesh castShadow position={[0, 1.1, 0]}><coneGeometry args={[0.45, 0.6, 24]} />{mat('#e63946')}</mesh>
        <mesh position={[0, 0.3, 0.42]}><sphereGeometry args={[0.16, 16, 16]} />{mat('#4aa3ff', { emissive: '#4aa3ff', emissiveIntensity: 0.3 })}</mesh>
        {[0, 2.1, 4.2].map((a) => <mesh key={a} castShadow position={[Math.cos(a) * 0.5, -0.65, Math.sin(a) * 0.5]} rotation={[0, -a, 0]}><boxGeometry args={[0.3, 0.4, 0.05]} />{mat('#e63946')}</mesh>)}
        <mesh ref={flame} position={[0, -1.05, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.3, 0.6, 16]} />{mat('#ff9f1c', { emissive: '#ff6a00', emissiveIntensity: 0.8 })}</mesh>
      </Bobber>
      <CoinRain center={[-0.6, 0, -0.3]} area={0.9} from={4.2} to={1.8} />
      <Person position={[1.3, 0, 1]} shirt="#ffb84d" anim="cheer" />
    </group>
  )
}
function MoneyOut() {
  const b = useRef(), walker = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    b.current.rotation.z = Math.sin(t * 3) * 0.04
    const x = Math.sin(t * 0.6) * 1.6
    walker.current.position.x = x
    walker.current.rotation.y = Math.cos(t * 0.6) > 0 ? Math.PI / 2 : -Math.PI / 2
  })
  return (
    <group>
      <group ref={b} position={[-0.3, 0, -0.8]}><Building w={1.8} h={2.1} d={1.2} color="#ffb84d" roof="#b35c00" /></group>
      <CoinsAway origin={[-0.3, 2.2, -0.8]} />
      <group ref={walker} position={[0, 0, 1.4]}>
        <Person anim="walk" shirt="#4a5563">
          <mesh position={[0, 0.85, 0.32]}><boxGeometry args={[0.4, 0.3, 0.3]} />{mat('#c8a26b')}</mesh>
        </Person>
      </group>
    </group>
  )
}
function Launch() {
  return (
    <group>
      <mesh castShadow receiveShadow position={[0.4, 0.2, -0.3]}><cylinderGeometry args={[1, 1.1, 0.4, 40]} />{mat('#ffffff')}</mesh>
      <Spinner speed={0.9} position={[0.4, 0.4, -0.3]}>
        <Bobber amp={0.1} speed={2} position={[0, 0.75, 0]}>
          <RoundedBox args={[0.55, 1.3, 0.55]} radius={0.12} castShadow>{mat('#e63946')}</RoundedBox>
          <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.2, 0.28, 0.4, 20]} />{mat(GOLD, { metalness: 0.5 })}</mesh>
        </Bobber>
      </Spinner>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.4 + s * 1.4, 2.2, -0.6]} rotation={[0, 0, s * 0.45]}>
          <coneGeometry args={[0.7, 2.6, 24, 1, true]} /><meshStandardMaterial color="#fff6b0" transparent opacity={0.22} />
        </mesh>
      ))}
      <Sparkles3D />
      <Person position={[-1.6, 0, 1]} shirt="#ff7aa2" longHair anim="wave" />
    </group>
  )
}
function Campaign() {
  return (
    <group>
      <group position={[0, 0, -0.9]}>
        {[-1.1, 1.1].map((x) => <mesh key={x} castShadow position={[x, 1, 0]}><cylinderGeometry args={[0.07, 0.07, 2, 10]} />{mat('#555')}</mesh>)}
        <mesh castShadow position={[0, 2.25, 0]}><boxGeometry args={[3, 1.5, 0.12]} />{mat('#ff7aa2')}</mesh>
        <mesh position={[0, 2.25, 0.07]}><planeGeometry args={[2.75, 1.25]} />{mat('#ffffff')}</mesh>
        <Spinner speed={1.2} position={[0.95, 2.25, 0.15]}><mesh><torusGeometry args={[0.25, 0.08, 10, 24]} />{mat(GOLD)}</mesh></Spinner>
      </group>
      <Person position={[-1.2, 0, 1.1]} rotation={[0, Math.PI * 0.9, 0]} shirt="#2a9d8f" anim="point" />
      <Person position={[0, 0, 1.4]} rotation={[0, Math.PI, 0]} shirt="#7b5cd6" longHair anim="jump" phase={0.6} />
      <Person position={[1.2, 0, 1.1]} rotation={[0, Math.PI * 1.1, 0]} shirt={GOLD} anim="cheer" phase={1.2} />
    </group>
  )
}
function Shop() {
  return (
    <group>
      <group position={[0, 0, -1]}>
        <mesh castShadow receiveShadow position={[0, 0.9, 0]}><boxGeometry args={[2.8, 1.8, 1]} />{mat('#ffffff')}</mesh>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} castShadow position={[-1.2 + i * 0.4, 1.95, 0.6]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.4, 0.06, 0.7]} />{mat(i % 2 ? '#ffffff' : '#e63946')}</mesh>)}
        <mesh position={[0, 0.7, 0.51]}><planeGeometry args={[0.7, 1.2]} />{mat('#bfe3ff', { emissive: '#bfe3ff', emissiveIntensity: 0.2 })}</mesh>
      </group>
      {[['#ff7aa2', -1.5], [GOLD, -0.2], ['#7b5cd6', 1.4]].map(([c, x], i) => (
        <Bobber key={i} amp={0.25} speed={3} phase={i} position={[x, 0.45, 0.5 + (i % 2) * 0.4]}>
          <RoundedBox args={[0.45, 0.5, 0.25]} radius={0.06} castShadow>{mat(c)}</RoundedBox>
          <mesh position={[0, 0.3, 0]}><torusGeometry args={[0.12, 0.025, 8, 16, Math.PI]} />{mat('#333')}</mesh>
        </Bobber>
      ))}
      <Person position={[-0.8, 0, 1.5]} shirt="#ff7aa2" longHair anim="jump" />
      <Person position={[0.8, 0, 1.4]} shirt="#2a9d8f" anim="cheer" phase={0.5} />
    </group>
  )
}
function Factory() {
  const boxes = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    boxes.current.forEach((m, i) => { if (m) m.position.x = -2 + ((t * 0.6 + i * 0.8) % 4) })
  })
  return (
    <group>
      <group position={[-0.4, 0, -0.9]}>
        <mesh castShadow receiveShadow position={[0, 0.8, 0]}><boxGeometry args={[2.6, 1.6, 1.2]} />{mat('#9aa5b1')}</mesh>
        {[-0.85, 0, 0.85].map((x) => <mesh key={x} castShadow position={[x, 1.85, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.6, 0.6, 1.2]} />{mat('#e63946')}</mesh>)}
        <mesh castShadow position={[1, 2.2, -0.2]}><cylinderGeometry args={[0.18, 0.22, 1.4, 16]} />{mat('#5b6270')}</mesh>
        <Smoke position={[1, 2.95, -0.2]} />
      </group>
      <mesh receiveShadow position={[0, 0.3, 0.9]}><boxGeometry args={[4.2, 0.12, 0.6]} />{mat('#333')}</mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} ref={(el) => (boxes.current[i] = el)} castShadow position={[0, 0.52, 0.9]}><boxGeometry args={[0.35, 0.3, 0.35]} />{mat('#c8a26b')}</mesh>)}
      <Person position={[1.5, 0, 1.8]} shirt="#ffb84d" cap={GOLD} anim="point" rotation={[0, -0.6, 0]} />
    </group>
  )
}
function Handshake() {
  const l = useRef(), r = useRef(), plus = useRef()
  useFrame(({ clock }) => {
    const p = (Math.sin(clock.elapsedTime * 1.1) + 1) / 2
    l.current.position.x = -2.1 + p * 0.9; r.current.position.x = 2.1 - p * 0.9
    plus.current.scale.setScalar(0.6 + p * 0.6); plus.current.rotation.y += 0.02
  })
  return (
    <group>
      <group ref={l} position={[-2, 0, -0.6]}><Building w={1.1} h={2} d={1} color="#7fb7e8" roof="#1d3b8f" /></group>
      <group ref={r} position={[2, 0, -0.6]}><Building w={1.1} h={1.6} d={1} color="#ffb84d" roof="#b35c00" /></group>
      <group ref={plus} position={[0, 2.4, -0.6]}>
        <mesh><boxGeometry args={[0.6, 0.16, 0.16]} />{mat('#2a9d8f')}</mesh>
        <mesh><boxGeometry args={[0.16, 0.6, 0.16]} />{mat('#2a9d8f')}</mesh>
      </group>
      <Person position={[-0.4, 0, 1.2]} rotation={[0, Math.PI / 2, 0]} shirt="#1d3b8f" anim="point" />
      <Person position={[0.4, 0, 1.2]} rotation={[0, -Math.PI / 2, 0]} shirt="#b35c00" anim="point" phase={0.4} />
    </group>
  )
}
function Regulator() {
  const gavel = useRef()
  useFrame(({ clock }) => { const p = (clock.elapsedTime * 1.2) % 1; gavel.current.rotation.z = p < 0.2 ? -1.2 * (p / 0.2) : -1.2 + (p - 0.2) * 1.5 })
  return (
    <group>
      <group position={[-0.8, 0, -0.9]}>
        <mesh castShadow receiveShadow position={[0, 0.9, 0]}><boxGeometry args={[2.4, 1.8, 1.4]} />{mat('#c2c8d0')}</mesh>
        <mesh position={[0, 0.65, 0.71]}><planeGeometry args={[1.1, 1.3]} />{mat('#4a5563')}</mesh>
        {[[-0.4, 0], [0, 0], [0.4, 0], [-0.2, 0.3], [0.2, 0.3]].map(([x, y], i) => (
          <mesh key={i} castShadow position={[x, 0.2 + y, 1.1]} scale={[1, 0.75, 0.8]}><sphereGeometry args={[0.22, 16, 16]} />{mat('#e8dcc0')}</mesh>
        ))}
      </group>
      <group position={[1.8, 0, -0.2]}>
        <mesh castShadow position={[0, 0.35, 0]}><boxGeometry args={[0.9, 0.7, 0.9]} />{mat('#8d5524')}</mesh>
        <group ref={gavel} position={[0.35, 0.8, 0]}>
          <mesh position={[-0.4, 0.3, 0]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.05, 0.05, 0.9, 10]} />{mat('#6b3e1f')}</mesh>
          <mesh castShadow position={[-0.7, 0.55, 0]} rotation={[Math.PI / 2, 0, 0.9]}><cylinderGeometry args={[0.16, 0.16, 0.5, 16]} />{mat('#6b3e1f')}</mesh>
        </group>
      </group>
      <Person position={[0.6, 0, 1.4]} shirt="#b08d57" cap="#4a3b22" anim="think" />
    </group>
  )
}
function Ipo() {
  const bell = useRef()
  useFrame(({ clock }) => { bell.current.rotation.z = Math.sin(clock.elapsedTime * 5) * 0.4 })
  return (
    <group>
      <group position={[-1.1, 0, -0.6]}>
        {[-0.7, 0.7].map((x) => <mesh key={x} castShadow position={[x, 1.2, 0]}><cylinderGeometry args={[0.07, 0.07, 2.4, 10]} />{mat('#6b3e1f')}</mesh>)}
        <mesh castShadow position={[0, 2.4, 0]}><boxGeometry args={[1.7, 0.14, 0.14]} />{mat('#6b3e1f')}</mesh>
        <group ref={bell} position={[0, 2.33, 0]}>
          <mesh castShadow position={[0, -0.4, 0]}><cylinderGeometry args={[0.18, 0.45, 0.6, 24, 1, true]} />{mat(GOLD, { metalness: 0.7, roughness: 0.25, side: 2 })}</mesh>
          <mesh position={[0, -0.72, 0]}><sphereGeometry args={[0.08, 12, 12]} />{mat('#6b3e1f')}</mesh>
        </group>
      </group>
      <mesh castShadow position={[1.4, 1.4, -0.9]}><boxGeometry args={[1.8, 1, 0.12]} />{mat('#13232f')}</mesh>
      <mesh position={[1.4, 1.4, -0.83]}><planeGeometry args={[1.6, 0.8]} />{mat('#0c3b2e', { emissive: '#1fbf73', emissiveIntensity: 0.35 })}</mesh>
      {[-1.4, -0.5, 0.4, 1.3].map((x, i) => <Person key={x} position={[x, 0, 1.4 - (i % 2) * 0.3]} shirt={['#ff7aa2', '#2a9d8f', GOLD, '#7b5cd6'][i]} longHair={i % 2 === 0} anim="cheer" phase={i * 0.5} />)}
    </group>
  )
}
function OilGlobal() {
  const land = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const phi = Math.acos(1 - 2 * ((i + 0.5) / 9)), th = i * 2.4
    return [Math.sin(phi) * Math.cos(th) * 1.05, Math.cos(phi) * 1.05, Math.sin(phi) * Math.sin(th) * 1.05]
  }), [])
  return (
    <group>
      <Spinner speed={0.5} position={[-0.7, 1.4, -0.5]}>
        <mesh castShadow><sphereGeometry args={[1.05, 40, 40]} />{mat('#4aa3ff')}</mesh>
        {land.map((p, i) => <mesh key={i} position={p} scale={[1, 0.6, 1]}><sphereGeometry args={[0.32, 14, 14]} />{mat('#5cc46b')}</mesh>)}
      </Spinner>
      <Bobber amp={0.15} speed={2} position={[1.5, 0.5, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.42, 0.42, 1, 24]} />{mat('#1f2430')}</mesh>
        {[-0.25, 0.25].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.43, 0.03, 8, 24]} />{mat('#e63946')}</mesh>)}
      </Bobber>
      <Arrow up color="#e63946" position={[2.4, 1.6, -0.3]} />
      <Person position={[0.5, 0, 1.5]} shirt={GOLD} anim="worry" />
    </group>
  )
}
function PeopleMap() {
  const tiles = useRef([])
  const grid = useMemo(() => { const g = []; for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) g.push([x, z]); return g }, [])
  const colors = ['#7fb7e8', '#ff9ec0', '#ffb84d', '#9fd36b', '#b49cff']
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    tiles.current.forEach((m, i) => { if (!m) return; const [x, z] = grid[i]; const h = 0.25 + (Math.sin(t * 1.5 + x * 0.8 + z * 0.5) + 1) * 0.35; m.scale.y = h; m.position.y = h / 2 })
  })
  return (
    <group>
      <group position={[-1.2, 0, -1.4]}>
        {grid.map(([x, z], i) => <mesh key={i} ref={(el) => (tiles.current[i] = el)} castShadow position={[x * 0.6, 0.3, z * 0.6]}><boxGeometry args={[0.52, 1, 0.52]} />{mat(colors[(x + z) % 5])}</mesh>)}
      </group>
      {[[-0.6, -1.1], [0.9, -0.5]].map(([x, z], i) => (
        <Bobber key={i} amp={0.2} speed={2} phase={i} position={[x, 2, z]}>
          <mesh castShadow position={[0, 0.25, 0]}><sphereGeometry args={[0.2, 16, 16]} />{mat('#e63946')}</mesh>
          <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.13, 0.4, 16]} />{mat('#e63946')}</mesh>
        </Bobber>
      ))}
      <Person position={[-1, 0, 1.5]} shirt="#7b5cd6" longHair anim="think" />
      <Person position={[1.1, 0, 1.4]} shirt="#2a9d8f" anim="point" rotation={[0, -0.5, 0]} />
    </group>
  )
}
function Idea() {
  const bulb = useRef()
  useFrame(({ clock }) => { bulb.current.emissiveIntensity = 0.6 + Math.sin(clock.elapsedTime * 3) * 0.4 })
  return (
    <group>
      <Bobber amp={0.15} speed={1.5} position={[0, 2.7, 0]}>
        <mesh castShadow><sphereGeometry args={[0.6, 32, 32]} /><meshStandardMaterial ref={bulb} color="#fff3a6" emissive={GOLD} emissiveIntensity={0.8} /></mesh>
        <mesh position={[0, -0.65, 0]}><cylinderGeometry args={[0.25, 0.3, 0.35, 20]} />{mat('#9aa5b1', { metalness: 0.5 })}</mesh>
      </Bobber>
      <Sparkles3D y={2.6} radius={1.3} />
      <Person position={[0, 0, 0.6]} scale={1.15} shirt="#7b5cd6" anim="think" />
    </group>
  )
}
function Bicycle() {
  return (
    <group>
      <Road inner={2.3} outer={2.9} />
      <Orbit radius={2.6} speed={0.55}>
        <Wheel r={0.28} position={[-0.42, 0.3, 0]} /><Wheel r={0.28} position={[0.42, 0.3, 0]} />
        <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />{mat('#e63946')}</mesh>
        <mesh position={[0.1, 0.62, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />{mat('#e63946')}</mesh>
        <mesh castShadow position={[-0.5, 0.72, 0]}><boxGeometry args={[0.35, 0.28, 0.3]} />{mat('#ffd400')}</mesh>
        <Person position={[-0.05, 0.15, 0]} scale={0.6} shirt="#ffffff" hair="#3b3b3b" anim="sit" rotation={[0, Math.PI / 2, 0]} />
      </Orbit>
      <Building w={1.1} h={1.1} d={1} color="#f4e1c1" roof="#e63946" position={[-0.4, 0, -0.4]} />
      <Person position={[0.8, 0, 0.6]} shirt="#ff7aa2" longHair anim="wave" />
    </group>
  )
}
function Tv() {
  const screen = useRef()
  useFrame(({ clock }) => { screen.current.color.setHSL((clock.elapsedTime * 0.1) % 1, 0.7, 0.6); screen.current.emissive.setHSL((clock.elapsedTime * 0.1) % 1, 0.7, 0.35) })
  return (
    <group>
      <group position={[0, 0, -1]}>
        <mesh castShadow position={[0, 0.5, 0]}><boxGeometry args={[1.6, 1, 0.6]} />{mat('#8d5524')}</mesh>
        <RoundedBox args={[2.4, 1.5, 0.18]} radius={0.08} position={[0, 1.8, 0]} castShadow>{mat('#1f2430')}</RoundedBox>
        <mesh position={[0, 1.8, 0.1]}><planeGeometry args={[2.15, 1.25]} /><meshStandardMaterial ref={screen} color="#ff7aa2" emissive="#ff7aa2" emissiveIntensity={0.6} /></mesh>
        <Spinner speed={2} position={[0, 1.55, 0.2]}><Person scale={0.32} shirt="#ffffff" longHair anim="cheer" /></Spinner>
      </group>
      <mesh castShadow position={[0, 0.3, 1.5]}><boxGeometry args={[2.2, 0.5, 0.8]} />{mat('#2a9d8f')}</mesh>
      <Person position={[-0.5, 0.25, 1.5]} rotation={[0, Math.PI, 0]} shirt={GOLD} anim="sit" />
      <Person position={[0.5, 0.25, 1.5]} rotation={[0, Math.PI, 0]} shirt="#7b5cd6" longHair anim="sit" />
    </group>
  )
}
function Phone() {
  const bubbles = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    bubbles.current.forEach((m, i) => { if (!m) return; const p = (t * 0.5 + i / 3) % 1; m.scale.setScalar(Math.min(1, p * 4) * (1 - Math.max(0, p - 0.8) * 5)); m.position.y = 1.4 + i * 0.55 + p * 0.3 })
  })
  return (
    <group>
      <Bobber amp={0.08} speed={1.5} position={[-0.4, 1.4, -0.6]}>
        <RoundedBox args={[1.2, 2.2, 0.15]} radius={0.12} castShadow>{mat('#1f2430')}</RoundedBox>
        <mesh position={[0, 0, 0.08]}><planeGeometry args={[1.05, 1.9]} />{mat('#6fd3e8', { emissive: '#2aa7c4', emissiveIntensity: 0.35 })}</mesh>
      </Bobber>
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(el) => (bubbles.current[i] = el)} position={[0.9, 1.4, -0.4]}>
          <RoundedBox args={[1, 0.38, 0.1]} radius={0.08}>{mat(['#ff7aa2', GOLD, '#9fd36b'][i])}</RoundedBox>
        </group>
      ))}
      <Person position={[0.7, 0, 1.3]} shirt="#ff7aa2" longHair anim="wave" rotation={[0, -0.4, 0]} />
    </group>
  )
}

const SCENES = {
  bank: Bank, 'market-down': () => <MarketBars up={false} />, 'market-up': () => <MarketBars up />,
  'delivery-race': DeliveryRace, 'money-in': MoneyIn, 'money-out': MoneyOut, launch: Launch, campaign: Campaign,
  shop: Shop, factory: Factory, handshake: Handshake, regulator: Regulator, ipo: Ipo, 'oil-global': OilGlobal,
  'people-map': PeopleMap, idea: Idea, bicycle: Bicycle, tv: Tv, phone: Phone,
}

export default function Scene3D({ scene = 'idea', category = 'economy', island, sky }) {
  const cat = C.categories[category] || C.categories.economy
  const Body = SCENES[scene] || Idea
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 3, 8], fov: 42 }}>
      <color attach="background" args={[sky || cat.sky]} />
      <fog attach="fog" args={[sky || cat.sky, 14, 26]} />
      <hemisphereLight intensity={0.45} groundColor="#9aa5b1" />
      <directionalLight position={[4, 7, 5]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
      <Suspense fallback={null}><Environment preset="city" environmentIntensity={0.6} /></Suspense>
      <mesh receiveShadow position={[0, -0.2, 0]}><cylinderGeometry args={[3.7, 3.4, 0.4, 64]} />{mat(island || cat.island)}</mesh>
      <mesh position={[0, -0.6, 0]}><cylinderGeometry args={[3.4, 2.6, 0.5, 64]} />{mat('#8d6e4f')}</mesh>
      <mesh position={[0, -1, 0]}><coneGeometry args={[2.6, 1.4, 64]} />{mat('#6b5038')}</mesh>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={8} blur={2.4} far={3} />
      <Trees />
      <Clouds />
      <Suspense fallback={null}><Body /></Suspense>
      <CameraIntro />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.7} maxPolarAngle={1.45} autoRotate autoRotateSpeed={0.5} target={[0, 1.1, 0]} />
    </Canvas>
  )
}
