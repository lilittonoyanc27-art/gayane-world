import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { Part, SceneDef, Sign } from './types'
import { facadeTexture, labelTexture, tileTexture, woodTexture, isMobile } from './util'
import { TREE_SPOTS } from './scenes'
import { useGame } from '../store'
import { cityById } from '../data/cities'

const geoBox = new THREE.BoxGeometry(1, 1, 1)
const geoCyl = new THREE.CylinderGeometry(1, 1, 1, 20)
const geoSphere = new THREE.SphereGeometry(1, 18, 14)
const geoCone = new THREE.ConeGeometry(1, 1, 20)

function PartMesh({ p }: { p: Part }) {
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      color: p.c,
      roughness: p.rough ?? 0.75,
      metalness: p.metal ?? 0,
      transparent: p.opacity !== undefined,
      opacity: p.opacity ?? 1,
    })
    if (p.emissive) {
      m.emissive = new THREE.Color(p.emissive)
      m.emissiveIntensity = 0.8
    }
    if (p.facade) {
      const t = facadeTexture(p.c, p.facade.cols, p.facade.rows, p.facade.style).clone()
      t.needsUpdate = true
      m.map = t
      m.color = new THREE.Color('#ffffff')
    }
    if (p.wood) {
      m.map = woodTexture()
      m.color = new THREE.Color(p.c).lerp(new THREE.Color('#ffffff'), 0.4)
    }
    return m
  }, [p.c, p.emissive, p.facade, p.opacity, p.rough, p.metal, p.wood])
  const t = p.t || 'box'
  if (t === 'box' && p.s[0] * p.s[1] * p.s[2] === 0) return null
  let geo: THREE.BufferGeometry = geoBox
  let scale: [number, number, number] = p.s
  if (t === 'cyl') {
    geo = geoCyl
    scale = [p.s[0], p.s[1], p.s[0]]
  } else if (t === 'sphere') {
    geo = geoSphere
    scale = [p.s[0], p.s[0], p.s[0]]
  } else if (t === 'cone') {
    geo = geoCone
    scale = [p.s[0], p.s[1], p.s[0]]
  }
  if (p.facade) {
    // roof-less top: use separate material on top face would need multi-material; fine
  }
  return (
    <mesh
      geometry={geo}
      material={material}
      position={p.p}
      scale={scale}
      rotation={p.rot}
      castShadow={!p.noShadow && !isMobile}
      receiveShadow
    />
  )
}

export function SignMesh({ s }: { s: Sign }) {
  const tex = useMemo(() => labelTexture(s.text, { sub: s.sub, bg: s.bg, fg: s.fg, font: 64, radius: 18 }), [s.text, s.sub, s.bg, s.fg])
  const aspect = (tex as any).aspect || 3
  return (
    <mesh position={s.p} rotation={[0, s.rotY || 0, 0]}>
      <planeGeometry args={[s.w, s.w / aspect]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  )
}

function Floor({ def }: { def: SceneDef }) {
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: def.floor.c, roughness: 0.95 })
    if (def.floor.tex === 'tile') {
      const t = tileTexture().clone()
      t.needsUpdate = true
      t.repeat.set(def.floor.size[0] / 2, def.floor.size[1] / 2)
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      m.map = t
      m.color = new THREE.Color(def.floor.c).lerp(new THREE.Color('#fff'), 0.2)
    }
    if (def.floor.tex === 'wood') {
      const t = woodTexture().clone()
      t.needsUpdate = true
      t.repeat.set(def.floor.size[0] / 4, def.floor.size[1] / 4)
      t.wrapS = t.wrapT = THREE.RepeatWrapping
      m.map = t
      m.color = new THREE.Color('#ffffff')
    }
    return m
  }, [def])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat}>
      <planeGeometry args={def.floor.size} />
    </mesh>
  )
}

export function SceneView({ def }: { def: SceneDef }) {
  return (
    <group>
      <Floor def={def} />
      {def.parts.map((p, i) => (
        <PartMesh key={i} p={p} />
      ))}
      {def.signs.map((s, i) => (
        <SignMesh key={i} s={s} />
      ))}
      
      {def.extras?.includes('city') && <CityExtras />}
      {def.extras?.includes('home') && <HomePets />}
      {def.extras?.includes('sport') && <DiscoLights />}
      {def.extras?.includes('travel') && <Landmark kind={def.extras[1]} cityId={(def.id as string).slice(7)} />}
    </group>
  )
}

function Ceiling({ def }: { def: SceneDef }) {
  const [x1, z1, x2, z2] = def.bounds
  // lamps instead of full ceiling (so the camera can see in)
  const lamps: [number, number][] = []
  for (let x = x1 + 4; x < x2; x += 8) for (let z = z1 + 4; z < z2; z += 8) lamps.push([x, z])
  return (
    <group>
      {lamps.map(([x, z], i) => (
        <mesh key={i} position={[x, 3.6, z]}>
          <cylinderGeometry args={[0.5, 0.5, 0.06, 16]} />
          <meshStandardMaterial color="#fff8ec" emissive="#ffeccc" emissiveIntensity={1} />
        </mesh>
      ))}
    </group>
  )
}

// ───────── City extras: roads, trees, cars, fountain water, lamps ─────────
function CityExtras() {
  const trees = useRef<THREE.InstancedMesh>(null!)
  const trunks = useRef<THREE.InstancedMesh>(null!)
  useMemo(() => null, [])
  const setup = (mesh: THREE.InstancedMesh | null, kind: 'tree' | 'trunk') => {
    if (!mesh) return
    const m = new THREE.Matrix4()
    TREE_SPOTS.forEach(([x, z], i) => {
      const s = 0.9 + ((i * 37) % 10) / 25
      if (kind === 'tree') m.compose(new THREE.Vector3(x, 2.9 * s, z), new THREE.Quaternion(), new THREE.Vector3(1.5 * s, 1.7 * s, 1.5 * s))
      else m.compose(new THREE.Vector3(x, 1.1 * s, z), new THREE.Quaternion(), new THREE.Vector3(0.2, 2.2 * s, 0.2))
      mesh.setMatrixAt(i, m)
      if (kind === 'tree') mesh.setColorAt(i, new THREE.Color(['#6aa85a', '#7fbf6a', '#5c9a52', '#e9a9c3'][i % 4]))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return (
    <group>
      {/* roads */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[8, 120]} />
        <meshStandardMaterial color="#8d8794" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[120, 8]} />
        <meshStandardMaterial color="#8d8794" roughness={0.95} />
      </mesh>
      {/* sidewalks */}
      {[-5, 5].map((x) => (
        <mesh key={'sx' + x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 0]} receiveShadow>
          <planeGeometry args={[2, 120]} />
          <meshStandardMaterial color="#efe3e8" />
        </mesh>
      ))}
      {[-5, 5].map((z) => (
        <mesh key={'sz' + z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.021, z]} receiveShadow>
          <planeGeometry args={[120, 2]} />
          <meshStandardMaterial color="#efe3e8" />
        </mesh>
      ))}
      {/* lane markings */}
      {[...Array(24)].map((_, i) => (
        <group key={i}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -58 + i * 5]}>
            <planeGeometry args={[0.2, 2]} />
            <meshBasicMaterial color="#fff" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-58 + i * 5, 0.025, 0]}>
            <planeGeometry args={[2, 0.2]} />
            <meshBasicMaterial color="#fff" />
          </mesh>
        </group>
      ))}
      {/* plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[11, 48]} />
        <meshStandardMaterial color="#f3dbe3" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[9, 9.4, 48]} />
        <meshStandardMaterial color="#e2b9c8" />
      </mesh>
      <FountainWater />
      {/* park grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-25, 0.015, 41]} receiveShadow>
        <planeGeometry args={[36, 28]} />
        <meshStandardMaterial color="#a9d48f" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-25, 0.02, 41]}>
        <ringGeometry args={[6, 7.2, 40]} />
        <meshStandardMaterial color="#e9dccb" />
      </mesh>
      <instancedMesh ref={(m) => { (trees as any).current = m; setup(m, 'tree') }} args={[undefined as any, undefined as any, TREE_SPOTS.length]} castShadow={!isMobile}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={(m) => { (trunks as any).current = m; setup(m, 'trunk') }} args={[undefined as any, undefined as any, TREE_SPOTS.length]}>
        <cylinderGeometry args={[1, 1.2, 1, 8]} />
        <meshStandardMaterial color="#7a5a3e" />
      </instancedMesh>
      <StreetLamps />
      <Cars />
      <Pedestrians />
    </group>
  )
}

function FountainWater() {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.05
    ref.current.scale.set(s, 1, s)
  })
  return (
    <group>
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.9, 32]} />
        <meshStandardMaterial color="#8fd0ee" transparent opacity={0.85} roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh ref={ref} position={[0, 2.6, 0]}>
        <coneGeometry args={[0.6, 1.2, 16, 1, true]} />
        <meshStandardMaterial color="#c9ecff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function StreetLamps() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff7e0', emissive: '#ffd98a', emissiveIntensity: 0 }), [])
  useFrame(() => {
    const c = useGame.getState().clock
    const night = c < 7 * 60 || c > 20 * 60
    mat.emissiveIntensity = night ? 2.2 : 0
  })
  const spots: [number, number][] = []
  for (let i = -48; i <= 48; i += 16) {
    if (Math.abs(i) < 12) continue
    spots.push([5.2, i], [-5.2, i + 8])
  }
  return (
    <group>
      {spots.map(([x, z], i) => (
        <mesh key={i} position={[x, 4.1, z]} material={mat}>
          <sphereGeometry args={[0.28, 12, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function Cars() {
  const refs = useRef<THREE.Group[]>([])
  const cars = useMemo(
    () => [
      { axis: 'z', lane: 2, dir: 1, off: 0, c: '#f4a9c0' },
      { axis: 'z', lane: -2, dir: -1, off: 40, c: '#ffffff' },
      { axis: 'x', lane: 2, dir: -1, off: 20, c: '#b79ce6' },
      { axis: 'x', lane: -2, dir: 1, off: 70, c: '#9fb6cf' },
      { axis: 'z', lane: 2, dir: 1, off: 60, c: '#e6c98f' },
    ],
    [],
  )
  useFrame(({ clock }) => {
    cars.forEach((c, i) => {
      const g = refs.current[i]
      if (!g) return
      let t = ((clock.elapsedTime * 7 + c.off) % 120) - 60
      t *= c.dir
      // skip plaza: go around (hide inside)
      const inPlaza = Math.abs(t) < 12
      g.visible = !inPlaza
      if (c.axis === 'z') {
        g.position.set(c.lane, 0, t)
        g.rotation.y = c.dir > 0 ? 0 : Math.PI
      } else {
        g.position.set(t, 0, c.lane)
        g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2
      }
    })
  })
  return (
    <group>
      {cars.map((c, i) => (
        <group key={i} ref={(g) => { if (g) refs.current[i] = g }}>
          <mesh position={[0, 0.55, 0]} castShadow={!isMobile}>
            <boxGeometry args={[1.8, 0.7, 4]} />
            <meshStandardMaterial color={c.c} metalness={0.3} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.1, -0.2]}>
            <boxGeometry args={[1.6, 0.55, 2.2]} />
            <meshStandardMaterial color="#cfe3f0" metalness={0.5} roughness={0.15} />
          </mesh>
          {[[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].map(([x, z], k) => (
            <mesh key={k} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.32, 0.32, 0.25, 12]} />
              <meshStandardMaterial color="#2a2a2e" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

import { Avatar, type Anim } from './Avatar'

function Pedestrian({ path, look, speed }: { path: [number, number][]; look: any; speed: number }) {
  const g = useRef<THREE.Group>(null!)
  const anim = useRef<Anim>({ speed: 1.4 })
  const st = useRef({ i: 0, x: path[0][0], z: path[0][1] })
  useFrame((_, dt) => {
    const s = st.current
    const [tx, tz] = path[(s.i + 1) % path.length]
    const dx = tx - s.x
    const dz = tz - s.z
    const d = Math.hypot(dx, dz)
    if (d < 0.2) s.i = (s.i + 1) % path.length
    else {
      s.x += (dx / d) * speed * dt
      s.z += (dz / d) * speed * dt
      g.current.rotation.y = Math.atan2(dx, dz)
    }
    g.current.position.set(s.x, 0, s.z)
  })
  return (
    <group ref={g}>
      <Avatar look={look} animRef={anim} />
    </group>
  )
}

function Pedestrians() {
  const people = useMemo(
    () => [
      { path: [[-5, -50], [-5, -12], [-12, -5], [-50, -5]] as [number, number][], look: { skin: '#e8c0a0', hair: 'short', hairColor: '#2a1a12', top: '#7c9cc6', bottom: '#333', shoes: '#222', male: true } },
      { path: [[5, 50], [5, 12], [12, 5], [50, 5], [12, 5], [5, 12]] as [number, number][], look: { skin: '#f4d6c0', hair: 'long', hairColor: '#c99a5b', top: '#e6c98f', bottom: '#f2f0ea', bottomStyle: 'skirt', shoes: '#d9b48f' } },
      { path: [[50, -5], [12, -5], [5, -12], [5, -50], [5, -12], [12, -5]] as [number, number][], look: { skin: '#c99878', hair: 'curly', hairColor: '#1b1311', top: '#f4a9c0', bottom: '#5a77a8', shoes: '#fff' } },
      { path: [[-30, 30], [-10, 30], [-10, 52], [-40, 52]] as [number, number][], look: { skin: '#f0cdb4', hair: 'bun', hairColor: '#d9d9d9', top: '#9b7fa8', bottom: '#4b4560', shoes: '#333' } },
    ],
    [],
  )
  return (
    <group>
      {people.map((p, i) => (
        <Pedestrian key={i} path={p.path} look={p.look} speed={1.3 + i * 0.1} />
      ))}
    </group>
  )
}

// ───────── Home pets ─────────
function HomePets() {
  const cat = useRef<THREE.Group>(null!)
  const dog = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    cat.current.rotation.y = Math.sin(t * 0.3) * 0.5
    dog.current.position.x = 8 + Math.sin(t * 0.6) * 0.8
    dog.current.rotation.y = Math.cos(t * 0.6) > 0 ? Math.PI / 2 : -Math.PI / 2
    dog.current.position.y = Math.abs(Math.sin(t * 6)) * 0.03
  })
  return (
    <group>
      <group ref={cat} position={[1.2, 0.12, -4.4]}>
        <mesh position={[0, 0.18, 0]} scale={[1, 0.8, 1.5]}>
          <sphereGeometry args={[0.18, 12, 10]} />
          <meshStandardMaterial color="#9a9aa6" />
        </mesh>
        <mesh position={[0, 0.35, 0.25]}>
          <sphereGeometry args={[0.12, 12, 10]} />
          <meshStandardMaterial color="#9a9aa6" />
        </mesh>
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, 0.47, 0.25]}>
            <coneGeometry args={[0.04, 0.08, 4]} />
            <meshStandardMaterial color="#9a9aa6" />
          </mesh>
        ))}
        <mesh position={[0, 0.28, -0.3]} rotation={[0.8, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.02, 0.35, 6]} />
          <meshStandardMaterial color="#9a9aa6" />
        </mesh>
      </group>
      <group ref={dog} position={[8, 0, -3.8]}>
        <mesh position={[0, 0.32, 0]} scale={[1, 0.8, 1.6]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#c9965e" />
        </mesh>
        <mesh position={[0, 0.52, 0.32]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial color="#c9965e" />
        </mesh>
        <mesh position={[0, 0.48, 0.47]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        {[-0.1, 0.1].map((x) => (
          <mesh key={x} position={[x, 0.55, 0.28]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}>
            <boxGeometry args={[0.05, 0.14, 0.08]} />
            <meshStandardMaterial color="#8a5f38" />
          </mesh>
        ))}
        {[[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]].map(([x, z], k) => (
          <mesh key={k} position={[x, 0.1, z]}>
            <cylinderGeometry args={[0.04, 0.04, 0.2, 6]} />
            <meshStandardMaterial color="#c9965e" />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function DiscoLights() {
  const refs = useRef<THREE.Mesh[]>([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const mat = m.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.6 + Math.sin(clock.elapsedTime * 3 + i) * 0.5
    })
  })
  const colors = ['#f4a9c0', '#b79ce6', '#9fd0f2', '#ffd66b', '#f39a2b']
  return (
    <group>
      {colors.map((c, i) => (
        <mesh key={i} ref={(m) => { if (m) refs.current[i] = m }} position={[-16 + i * 3, 5.6, -7]}>
          <sphereGeometry args={[0.35, 12, 10]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1} />
        </mesh>
      ))}
    </group>
  )
}

// ───────── Landmarks for travel cities ─────────
function Landmark({ kind, cityId }: { kind: string; cityId: string }) {
  const city = cityById(cityId)
  const z = -20
  const stone = '#e8d9bf'
  const M = (c: string, r = 0.8, met = 0) => <meshStandardMaterial color={c} roughness={r} metalness={met} />
  switch (kind) {
    case 'eiffel':
      return (
        <group position={[0, 0, z]}>
          {[[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]].map(([x, zz], i) => (
            <mesh key={i} position={[x * 0.6, 4, zz * 0.6]} rotation={[zz > 0 ? 0.25 : -0.25, 0, x > 0 ? -0.25 : 0.25]} castShadow>
              <boxGeometry args={[0.7, 9, 0.7]} />
              {M('#8b6f55', 0.6, 0.4)}
            </mesh>
          ))}
          <mesh position={[0, 8, 0]}><boxGeometry args={[5, 0.5, 5]} />{M('#8b6f55', 0.6, 0.4)}</mesh>
          <mesh position={[0, 13, 0]} castShadow><cylinderGeometry args={[0.6, 2, 10, 4]} />{M('#8b6f55', 0.6, 0.4)}</mesh>
          <mesh position={[0, 18.5, 0]}><cylinderGeometry args={[0.15, 0.6, 2.5, 4]} />{M('#8b6f55', 0.6, 0.4)}</mesh>
        </group>
      )
    case 'colosseum':
      return (
        <group position={[0, 0, z]}>
          {[0, 1, 2].map((lvl) => (
            <mesh key={lvl} position={[0, 1.6 + lvl * 3, 0]} castShadow>
              <cylinderGeometry args={[7 - lvl * 0.2, 7 - lvl * 0.1, 3, 32, 1, true]} />
              <meshStandardMaterial color="#d9b48a" side={THREE.DoubleSide} />
            </mesh>
          ))}
          {[...Array(24)].map((_, i) => {
            const a = (i / 24) * Math.PI * 2
            return (
              <mesh key={i} position={[Math.cos(a) * 7.05, 4.6, Math.sin(a) * 7.05]} rotation={[0, -a, 0]}>
                <boxGeometry args={[0.1, 7.5, 0.6]} />
                {M('#c9a072')}
              </mesh>
            )
          })}
        </group>
      )
    case 'sagrada':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 3, 0]} castShadow><boxGeometry args={[10, 6, 6]} />{M('#d9c5a0')}</mesh>
          {[-3.5, -1.2, 1.2, 3.5].map((x, i) => (
            <group key={i} position={[x, 6, 2]}>
              <mesh position={[0, 5 + (i % 2) * 1.5, 0]} castShadow><cylinderGeometry args={[0.3, 0.9, 10 + (i % 2) * 3, 10]} />{M('#d4bd94')}</mesh>
              <mesh position={[0, 11 + (i % 2) * 3, 0]}><sphereGeometry args={[0.45, 10, 8]} />{M('#e6a23c', 0.4, 0.3)}</mesh>
            </group>
          ))}
          <mesh position={[0, 14, -1]}><cylinderGeometry args={[0.4, 1.4, 16, 10]} />{M('#cdb68c')}</mesh>
        </group>
      )
    case 'giralda':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[-6, 3, 1]} castShadow><boxGeometry args={[8, 6, 6]} />{M('#efd9a8')}</mesh>
          <mesh position={[2, 7, 0]} castShadow><boxGeometry args={[3.2, 14, 3.2]} />{M('#e8c48a')}</mesh>
          <mesh position={[2, 15.5, 0]}><boxGeometry args={[2.4, 3, 2.4]} />{M('#f3e3c3')}</mesh>
          <mesh position={[2, 18, 0]}><cylinderGeometry args={[0.6, 1.2, 2, 8]} />{M('#f3e3c3')}</mesh>
          <mesh position={[2, 19.6, 0]}><sphereGeometry args={[0.4, 10, 8]} />{M('#d9a441', 0.3, 0.6)}</mesh>
        </group>
      )
    case 'alhambra':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 1.5, 0]}><boxGeometry args={[18, 3, 8]} />{M('#c98e63')}</mesh>
          {[-7, -2, 3, 8].map((x, i) => (
            <mesh key={i} position={[x, 4 + (i % 2) * 1.5, 0]} castShadow><boxGeometry args={[2.6, 5 + (i % 2) * 3, 2.6]} />{M('#b97a52')}</mesh>
          ))}
          <mesh position={[0, 0.4, 6]}><boxGeometry args={[6, 0.3, 3]} />{M('#7ec8e8', 0.1)}</mesh>
          {[-2, 2].map((x) => (
            <mesh key={x} position={[x * 2.6, 1.3, 6]}><coneGeometry args={[0.5, 2.6, 8]} />{M('#4d8a4a')}</mesh>
          ))}
        </group>
      )
    case 'guggenheim':
      return (
        <group position={[0, 0, z]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[-4 + i * 2, 3 + (i % 2) * 1.5, Math.sin(i) * 1.5]} rotation={[0.3 * i, i, 0.2]} castShadow>
              <torusKnotGeometry args={[1.8, 0.7, 40, 8, 2, 3]} />
              <meshStandardMaterial color="#c4c8cf" metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
          <group position={[8, 0, 5]}>
            <mesh position={[0, 2, 0]}><sphereGeometry args={[1.6, 14, 12]} />{M('#e07aa0')}</mesh>
            <mesh position={[0, 4, 0.5]}><sphereGeometry args={[1, 12, 10]} />{M('#f2b6c9')}</mesh>
          </group>
        </group>
      )
    case 'obelisco':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 9, 0]} castShadow><cylinderGeometry args={[0.6, 1.4, 18, 4]} />{M('#f4f0e8')}</mesh>
          <mesh position={[0, 18.6, 0]}><coneGeometry args={[0.6, 1.4, 4]} />{M('#f4f0e8')}</mesh>
          <mesh position={[0, 0.1, 0]}><boxGeometry args={[6, 0.2, 6]} />{M('#9fcf8a')}</mesh>
        </group>
      )
    case 'belem':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[8, 5, 6]} />{M('#efe3c8')}</mesh>
          <mesh position={[0, 8, -1]} castShadow><boxGeometry args={[4, 8, 4]} />{M('#efe3c8')}</mesh>
          {[[-1.8, -2.8], [1.8, -2.8], [-1.8, 0.8], [1.8, 0.8]].map(([x, zz], i) => (
            <mesh key={i} position={[x, 12.6, zz]}><cylinderGeometry args={[0.35, 0.35, 1.2, 8]} />{M('#e3d3ae')}</mesh>
          ))}
        </group>
      )
    case 'artes':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 3, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 2.2, 1]} castShadow>
            <sphereGeometry args={[3, 24, 16, 0, Math.PI]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.2, 6]}><boxGeometry args={[18, 0.2, 5]} />{M('#4aa3d8', 0.1)}</mesh>
          {[-6, 6].map((x) => (
            <mesh key={x} position={[x, 2, -1]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]}><boxGeometry args={[0.6, 6, 6]} />{M('#f6f6f6', 0.3)}</mesh>
          ))}
        </group>
      )
    case 'alcazaba':
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 1.5, 0]}><boxGeometry args={[16, 3, 6]} />{M('#d9a77a')}</mesh>
          {[-7, -3, 1, 5].map((x, i) => (
            <mesh key={i} position={[x, 4.5, 0]} castShadow><boxGeometry args={[2, 4 + (i % 2), 2]} />{M('#c98e63')}</mesh>
          ))}
          {[...Array(8)].map((_, i) => (
            <mesh key={i} position={[-7 + i * 2, 3.3, 3]}><boxGeometry args={[0.8, 0.6, 0.4]} />{M('#c98e63')}</mesh>
          ))}
        </group>
      )
    default: // puerta de alcala
      return (
        <group position={[0, 0, z]}>
          <mesh position={[0, 4, 0]} castShadow><boxGeometry args={[16, 8, 2.4]} />{M(stone)}</mesh>
          {[-5, 0, 5].map((x) => (
            <mesh key={x} position={[x, 2.6, 0]}><boxGeometry args={[2.4, 5.2, 2.6]} />{M('#2e2a30')}</mesh>
          ))}
          <mesh position={[0, 9.2, 0]}><boxGeometry args={[6, 2.4, 2.4]} />{M(stone)}</mesh>
          <mesh position={[0, 10.8, 0]}><boxGeometry args={[2, 1, 1]} />{M(city?.accent || '#c0392b')}</mesh>
        </group>
      )
  }
}
