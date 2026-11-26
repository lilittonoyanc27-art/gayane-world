import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useGame, runtime } from '../store'
import { buildScene, active } from './scenes'
import { SceneView } from './SceneView'
import { Avatar, lookFromOutfit, type Anim, type AvatarLook } from './Avatar'
import { NPCS } from '../data/dialogs'
import type { Inter, NPCPlace, SceneDef } from './types'
import { isMobile, labelTexture } from './util'
import { currentStep } from '../events'
import { cityById } from '../data/cities'

// ───────── input ─────────
export const keys = new Set<string>()
export const cam = { yaw: 0.6, pitch: 0.42, dist: 7.5, dragging: false }

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return
    keys.add(e.code)
    if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') {
      if (!useGame.getState().overlay) {
        e.preventDefault()
        interact()
      }
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => keys.clear())
}

let allInters: Inter[] = []
export function interact() {
  const s = useGame.getState()
  if (s.overlay || !s.nearby) return
  const it = allInters.find((i) => i.id === s.nearby!.id)
  it?.action()
}

function collides(x: number, z: number, r: number, def: SceneDef) {
  for (const c of def.colliders) {
    if (x + r > c.x1 && x - r < c.x2 && z + r > c.z1 && z - r < c.z2) return true
  }
  return false
}

// ───────── Player ─────────
function Player({ def }: { def: SceneDef }) {
  const outfit = useGame((s) => s.outfit)
  const riding = useGame((s) => s.riding)
  const look = useMemo(() => lookFromOutfit(outfit), [outfit])
  const g = useRef<THREE.Group>(null!)
  const anim = useRef<Anim>({ speed: 0 })
  const pos = useRef(new THREE.Vector2())
  const rot = useRef(0)
  const lastNear = useRef<string | null>(null)

  useEffect(() => {
    const s = useGame.getState()
    let [x, z] = s.pos
    if (collides(x, z, 0.35, def) || x < def.bounds[0] || x > def.bounds[2] || z < def.bounds[1] || z > def.bounds[3]) [x, z] = def.spawn
    pos.current.set(x, z)
    runtime.playerPos.x = x
    runtime.playerPos.z = z
    g.current.position.set(x, 0, z)
    if (def.indoor || String(def.id).startsWith('travel:')) cam.yaw = 0
    else {
      let best: Inter | null = null
      let bd = 5
      for (const it of def.inters) {
        const d = Math.hypot(it.pos[0] - x, it.pos[1] - z)
        if (d < bd) { bd = d; best = it }
      }
      if (best && bd > 0.2) cam.yaw = Math.atan2(best.pos[0] - x, best.pos[1] - z)
    }
  }, [def])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = useGame.getState()
    let ix = s.input.x
    let iy = s.input.y
    if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1
    if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1
    const blocked = !!s.overlay
    const mag = Math.min(1, Math.hypot(ix, iy))
    let speed = 0
    if (!blocked && mag > 0.05) {
      const run = keys.has('ShiftLeft') || keys.has('ShiftRight') || s.run || mag > 0.95
      const base = riding ? 9 : run ? 6 : 3.2
      speed = base * mag
      const fx = -Math.sin(cam.yaw)
      const fz = -Math.cos(cam.yaw)
      const rx = -fz
      const rz = fx
      let mx = fx * iy + rx * ix
      let mz = fz * iy + rz * ix
      const ml = Math.hypot(mx, mz) || 1
      mx /= ml
      mz /= ml
      const p = pos.current
      const nx = p.x + mx * speed * dt
      const nz = p.y + mz * speed * dt
      if (!collides(nx, p.y, 0.35, def)) p.x = nx
      if (!collides(p.x, nz, 0.35, def)) p.y = nz
      p.x = THREE.MathUtils.clamp(p.x, def.bounds[0], def.bounds[2])
      p.y = THREE.MathUtils.clamp(p.y, def.bounds[1], def.bounds[3])
      const target = Math.atan2(mx, mz)
      let d = target - rot.current
      while (d > Math.PI) d -= Math.PI * 2
      while (d < -Math.PI) d += Math.PI * 2
      rot.current += d * Math.min(1, dt * 12)
    }
    anim.current.speed = THREE.MathUtils.lerp(anim.current.speed, speed, 0.25)
    anim.current.dance = s.danceMove
    g.current.position.set(pos.current.x, riding ? 0.35 : 0, pos.current.y)
    g.current.rotation.y = rot.current
    runtime.playerPos.x = pos.current.x
    runtime.playerPos.z = pos.current.y
    runtime.playerRot = rot.current
    runtime.speed = speed

    // nearest interactable
    let best: Inter | null = null
    let bd = Infinity
    for (const it of allInters) {
      const d = Math.hypot(it.pos[0] - pos.current.x, it.pos[1] - pos.current.y)
      if (d < it.r && d < bd) {
        bd = d
        best = it
      }
    }
    const id = best?.id || null
    if (id !== lastNear.current) {
      lastNear.current = id
      s.set({ nearby: best ? { id: best.id, es: best.es, hy: best.hy } : null })
    }
  })

  // save position every 2 seconds
  useEffect(() => {
    const t = setInterval(() => {
      const st = useGame.getState()
      if (st.scene !== def.id || st.overlay) return
      st.set({ pos: [Math.round(pos.current.x * 10) / 10, Math.round(pos.current.y * 10) / 10] })
    }, 2000)
    return () => clearInterval(t)
  }, [def])

  return (
    <group ref={g}>
      <Avatar look={look} animRef={anim} />
      {riding && (
        <group position={[0, -0.35, 0]}>
          {[0.55, -0.55].map((z) => (
            <mesh key={z} position={[0, 0.35, z]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.33, 0.04, 8, 20]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          ))}
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.06, 0.06, 1.1]} />
            <meshStandardMaterial color="#b79ce6" />
          </mesh>
        </group>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.35, 20]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} />
      </mesh>
    </group>
  )
}

// ───────── Camera ─────────
function CameraRig({ indoor }: { indoor: boolean }) {
  const { camera, gl, size } = useThree()
  const tgt = useRef(new THREE.Vector3())
  useEffect(() => {
    const el = gl.domElement
    let lx = 0, ly = 0, down = false, pid = -1
    const pinch = new Map<number, [number, number]>()
    let lastPinch = 0
    const onDown = (e: PointerEvent) => {
      pinch.set(e.pointerId, [e.clientX, e.clientY])
      if (pinch.size === 2) {
        const [a, b] = [...pinch.values()]
        lastPinch = Math.hypot(a[0] - b[0], a[1] - b[1])
      }
      down = true
      pid = e.pointerId
      lx = e.clientX
      ly = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (pinch.has(e.pointerId)) pinch.set(e.pointerId, [e.clientX, e.clientY])
      if (pinch.size === 2) {
        const [a, b] = [...pinch.values()]
        const d = Math.hypot(a[0] - b[0], a[1] - b[1])
        cam.dist = THREE.MathUtils.clamp(cam.dist - (d - lastPinch) * 0.02, 3, 14)
        lastPinch = d
        return
      }
      if (!down || e.pointerId !== pid) return
      const dx = e.clientX - lx
      const dy = e.clientY - ly
      lx = e.clientX
      ly = e.clientY
      cam.yaw -= dx * 0.006
      cam.pitch = THREE.MathUtils.clamp(cam.pitch + dy * 0.004, 0.08, 1.2)
    }
    const onUp = (e: PointerEvent) => {
      pinch.delete(e.pointerId)
      if (e.pointerId === pid) down = false
    }
    const onWheel = (e: WheelEvent) => {
      cam.dist = THREE.MathUtils.clamp(cam.dist + e.deltaY * 0.005, 3, 14)
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  useFrame((_, dt) => {
    if (keys.has('KeyQ')) cam.yaw += dt * 1.8
    if (keys.has('KeyR')) cam.yaw -= dt * 1.8
    const p = runtime.playerPos
    const ov = useGame.getState().overlay
    const show = ov && (ov.kind === 'dance' || ov.kind === 'coach')
    let dist = indoor ? Math.max(7, Math.min(cam.dist, 10)) : cam.dist
    let pitch = indoor ? Math.max(cam.pitch, 0.95) : cam.pitch
    let yaw = cam.yaw
    let ly = 1.3
    if (show) {
      dist = 4.2
      pitch = 0.25
      yaw = runtime.playerRot
      ly = 0.2
    }
    if (size.width < size.height) dist *= 1.35
    tgt.current.lerp(new THREE.Vector3(p.x, ly, p.z), 0.1)
    const want = new THREE.Vector3(
      tgt.current.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      tgt.current.y + (show ? 1.6 : 0) + Math.sin(pitch) * dist,
      tgt.current.z + Math.cos(yaw) * Math.cos(pitch) * dist,
    )
    camera.position.lerp(want, 0.12)
    camera.lookAt(tgt.current)
  })
  return null
}

// ───────── Day / night + weather ─────────
let clockAcc = 0
function Sky({ indoor, forced }: { indoor: boolean; forced?: 'sol' | 'nubes' | 'lluvia' }) {
  const { scene } = useThree()
  const sun = useRef<THREE.DirectionalLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const amb = useRef<THREE.AmbientLight>(null!)
  const clock = useRef(useGame.getState().clock)
  const lastHour = useRef(Math.floor(clock.current / 60))
  const fog = useMemo(() => new THREE.Fog('#f6dde6', 40, 140), [])
  useEffect(() => {
    scene.fog = indoor ? null : fog
  }, [indoor, scene, fog])
  useEffect(() => {
    if (forced) useGame.getState().set({ weather: forced })
  }, [forced])

  useFrame((_, dt) => {
    const s = useGame.getState()
    clock.current = (clock.current + dt * s.timeScale) % 1440
    clockAcc += dt
    if (clockAcc > 1) {
      clockAcc = 0
      s.set({ clock: clock.current })
      const hr = Math.floor(clock.current / 60)
      if (hr !== lastHour.current) {
        lastHour.current = hr
        if (forced) {
          if (s.weather !== forced) s.set({ weather: forced })
        } else if (Math.random() < 0.18) {
          const w = (['sol', 'sol', 'nubes', 'lluvia'] as const)[Math.floor(Math.random() * 4)]
          s.set({ weather: w })
        }
      }
    }
    const h = clock.current / 60
    const dayT = Math.sin(((h - 6) / 24) * Math.PI * 2) // -1..1, peak at noon
    const day = THREE.MathUtils.clamp(dayT * 1.6 + 0.35, 0, 1)
    const weather = forced || s.weather
    const cloudy = weather === 'sol' ? 0 : weather === 'nubes' ? 0.35 : 0.55
    const p = runtime.playerPos
    const ang = ((h - 6) / 12) * Math.PI
    sun.current.position.set(p.x + Math.cos(ang) * 30, Math.max(5, Math.sin(ang) * 40), p.z + 18)
    sun.current.target.position.set(p.x, 0, p.z)
    sun.current.target.updateMatrixWorld()
    if (indoor) {
      sun.current.intensity = 0.9
      hemi.current.intensity = 1.0
      amb.current.intensity = 0.55
      scene.background = new THREE.Color('#f3e7ee')
      return
    }
    sun.current.intensity = (0.15 + day * 2.0) * (1 - cloudy)
    sun.current.color.set(day < 0.4 ? '#ffb38a' : '#fff4e6')
    hemi.current.intensity = 0.35 + day * 0.75
    amb.current.intensity = 0.15 + day * 0.3
    const dayCol = new THREE.Color(weather === 'lluvia' ? '#b9c3cf' : weather === 'nubes' ? '#d8dfe8' : '#bfe0f7')
    const duskCol = new THREE.Color('#f4b6c8')
    const nightCol = new THREE.Color('#2a2448')
    const bg = day > 0.5 ? duskCol.clone().lerp(dayCol, (day - 0.5) * 2) : nightCol.clone().lerp(duskCol, day * 2)
    scene.background = bg
    fog.color.copy(bg)
  })
  return (
    <>
      <directionalLight
        ref={sun}
        castShadow={!isMobile}
        intensity={1.6}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={120}
        shadow-bias={-0.0005}
      />
      <hemisphereLight ref={hemi} args={['#fff0f6', '#c9b6a6', 0.8]} />
      <ambientLight ref={amb} intensity={0.3} />
      {!indoor && <Rain forced={forced} />}
    </>
  )
}

function Rain({ forced }: { forced?: string }) {
  const ref = useRef<THREE.Points>(null!)
  const N = isMobile ? 600 : 1500
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const arr = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 50
      arr[i * 3 + 1] = Math.random() * 25
      arr[i * 3 + 2] = (Math.random() - 0.5) * 50
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [N])
  useFrame((_, dt) => {
    const w = forced || useGame.getState().weather
    ref.current.visible = w === 'lluvia'
    if (!ref.current.visible) return
    const a = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < N; i++) {
      let y = a.getY(i) - dt * 22
      if (y < 0) y = 25
      a.setY(i, y)
    }
    a.needsUpdate = true
    ref.current.position.set(runtime.playerPos.x, 0, runtime.playerPos.z)
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#cfe6ff" size={0.08} transparent opacity={0.7} />
    </points>
  )
}

// ───────── NPC ─────────
function NPC({ place }: { place: NPCPlace }) {
  const info = NPCS[place.id]
  const g = useRef<THREE.Group>(null!)
  const anim = useRef<Anim>({ speed: 0 })
  const look: AvatarLook = useMemo(
    () => ({ skin: info.skin, hair: info.hairStyle, hairColor: info.hair, top: info.color, bottom: place.id === 'papa' || place.id === 'diego' || place.id === 'policia' || place.id === 'turista' || place.id === 'recepcion' ? '#3a3a48' : '#e9e0d8', bottomStyle: ['lucia', 'sofia', 'mama', 'dependienta'].includes(place.id) ? 'skirt' : undefined, shoes: '#4a3a3a', male: ['papa', 'diego', 'policia', 'turista', 'recepcion'].includes(place.id) }),
    [info, place.id],
  )
  const name = place.label || info.name
  const tex = useMemo(() => labelTexture(name, { font: 44, sub: info.role }), [name, info.role])
  const aspect = (tex as any).aspect || 3
  useFrame(() => {
    const p = runtime.playerPos
    const dx = p.x - place.pos[0]
    const dz = p.z - place.pos[1]
    const d = Math.hypot(dx, dz)
    const target = d < 6 ? Math.atan2(dx, dz) : place.rot ?? 0
    g.current.rotation.y += (target - g.current.rotation.y) * 0.08
  })
  return (
    <group position={[place.pos[0], 0, place.pos[1]]}>
      <group ref={g}>
        <Avatar look={look} animRef={anim} />
      </group>
      <sprite position={[0, 2.15, 0]} scale={[0.5 * aspect * 0.6, 0.5 * 0.6, 1]}>
        <spriteMaterial map={tex} transparent depthWrite={false} />
      </sprite>
    </group>
  )
}

// ───────── Markers & spawns ─────────
function Marker({ pos, color = '#f08bb0', y = 2.4 }: { pos: [number, number]; color?: string; y?: number }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    ref.current.position.y = y + Math.sin(clock.elapsedTime * 3) * 0.12
    ref.current.rotation.y = clock.elapsedTime * 1.5
  })
  return (
    <mesh ref={ref} position={[pos[0], y, pos[1]]}>
      <octahedronGeometry args={[0.22]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
    </mesh>
  )
}

function SpawnItem({ kind, pos }: { kind: string; pos: [number, number] }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.elapsedTime
    ref.current.position.y = 0.3 + Math.sin(clock.elapsedTime * 2) * 0.08
  })
  const color = { suitcase: '#f08bb0', puppy: '#ffffff', clue: '#ffd66b', gift: '#b79ce6', key: '#e6c040', letter: '#fff7e0', treasure: '#c98e3a', sign: '#f4a9c0' }[kind] || '#fff'
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <group ref={ref}>
        {kind === 'suitcase' && (
          <mesh><boxGeometry args={[0.7, 0.5, 0.25]} /><meshStandardMaterial color={color} /></mesh>
        )}
        {kind === 'puppy' && (
          <group>
            <mesh scale={[1, 0.8, 1.4]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color="#fff" /></mesh>
            <mesh position={[0, 0.15, 0.25]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#fff" /></mesh>
            <mesh position={[0.08, 0.2, 0.2]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#8a5f38" /></mesh>
          </group>
        )}
        {kind === 'treasure' && (
          <mesh><boxGeometry args={[0.8, 0.5, 0.5]} /><meshStandardMaterial color={color} metalness={0.4} /></mesh>
        )}
        {kind === 'gift' && (
          <group>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[(i - 1) * 0.3, 0.6 + i * 0.1, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color={['#f4a9c0', '#b79ce6', '#9fd0f2'][i]} /></mesh>
            ))}
          </group>
        )}
        {(kind === 'clue' || kind === 'letter' || kind === 'sign') && (
          <mesh><boxGeometry args={[0.45, 0.32, 0.03]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} /></mesh>
        )}
        {kind === 'key' && (
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.04, 8, 16]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.2} /></mesh>
        )}
      </group>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.8, 32]} />
        <meshBasicMaterial color="#ffd66b" transparent opacity={0.8} />
      </mesh>
    </group>
  )
}

function World() {
  const scene = useGame((s) => s.scene)
  const upgrades = useGame((s) => s.upgrades)
  const activeMission = useGame((s) => s.activeMission)
  const missionStep = useGame((s) => s.missionStep)
  const def = useMemo(() => buildScene(scene), [scene, upgrades])
  const cs = useMemo(() => currentStep(), [activeMission, missionStep])
  const spawn = cs?.step?.spawn && cs.step.spawn.scene === scene ? cs.step.spawn : null

  const forced = scene.startsWith('travel:')
    ? (({ lluvia: 'lluvia', frio: 'nubes', calor: 'sol', templado: 'sol' } as const)[cityById(scene.slice(7)).forecast.kind])
    : undefined

  useEffect(() => {
    const npcInters: Inter[] = def.npcs.map((n) => ({
      id: 'npc_' + n.id,
      pos: n.pos,
      r: 2,
      es: `Hablar con ${n.label || NPCS[n.id].name}`,
      hy: `Խոսել ${n.label || NPCS[n.id].name}-ի հետ`,
      icon: '💬',
      action: () => {
        const d = typeof n.dialog === 'function' ? n.dialog() : n.dialog
        useGame.getState().open({ kind: 'dialog', id: d })
      },
    }))
    const spawnInters: Inter[] = spawn
      ? [{ id: 'spawn_' + spawn.id, pos: spawn.pos, r: 1.8, es: `Examinar: ${spawn.es}`, hy: `Զննել՝ ${spawn.hy}`, icon: '🔍', action: () => useGame.getState().open({ kind: 'find', id: spawn.id }) }]
      : []
    active.def = def
    allInters = [...def.inters, ...npcInters, ...spawnInters]
    useGame.getState().set({ nearby: null })
  }, [def, spawn])

  return (
    <>
      <Sky indoor={def.indoor} forced={forced} />
      <SceneView def={def} />
      {def.npcs.map((n) => (
        <NPC key={n.id + scene} place={n} />
      ))}
      {def.inters.filter((i) => i.marker).map((i) => (
        <Marker key={i.id} pos={i.pos} />
      ))}
      {spawn && (
        <>
          <SpawnItem kind={spawn.kind} pos={spawn.pos} />
          <Marker pos={spawn.pos} color="#ffd66b" y={1.6} />
        </>
      )}
      <Player def={def} />
      <CameraRig indoor={def.indoor} />
    </>
  )
}

export default function Game3D() {
  return (
    <Canvas
      shadows={!isMobile}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
      camera={{ fov: 55, near: 0.1, far: 300, position: [0, 6, 10] }}
      style={{ position: 'fixed', inset: 0, touchAction: 'none' }}
    >
      <World />
    </Canvas>
  )
}
