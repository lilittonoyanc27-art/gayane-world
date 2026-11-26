import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CLOTHES } from '../data/catalog'
import type { Outfit } from '../store'

export interface AvatarLook {
  skin: string
  hair: string
  hairColor: string
  top: string // color
  topStyle?: string
  top2?: string
  bottom: string
  bottomStyle?: string
  shoes: string
  acc?: string
  accColor?: string
  male?: boolean
}

export function lookFromOutfit(o: Outfit): AvatarLook {
  const top = CLOTHES.find((c) => c.id === o.top)
  const bottom = CLOTHES.find((c) => c.id === o.bottom)
  const shoes = CLOTHES.find((c) => c.id === o.shoes)
  const acc = CLOTHES.find((c) => c.id === o.acc)
  return {
    skin: '#f1cfb6',
    hair: o.hair,
    hairColor: o.hairColor,
    top: top?.color || '#f4a9c0',
    topStyle: top?.style,
    top2: top?.color2,
    bottom: bottom?.color || '#5a77a8',
    bottomStyle: bottom?.style,
    shoes: shoes?.color || '#fff',
    acc: o.acc,
    accColor: acc?.color,
  }
}

export type Anim = { speed: number; dance?: string | null; t?: number }

const mat = (c: string, rough = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: rough })

export function Avatar({ look, animRef, scale = 1 }: { look: AvatarLook; animRef: React.MutableRefObject<Anim>; scale?: number }) {
  const root = useRef<THREE.Group>(null!)
  const lLeg = useRef<THREE.Group>(null!)
  const rLeg = useRef<THREE.Group>(null!)
  const lArm = useRef<THREE.Group>(null!)
  const rArm = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const phase = useRef(Math.random() * 10)

  const m = useMemo(
    () => ({
      skin: mat(look.skin, 0.6),
      hair: mat(look.hairColor, 0.55),
      top: mat(look.top, 0.8),
      top2: mat(look.top2 || look.top, 0.8),
      bottom: mat(look.bottom, 0.85),
      shoes: mat(look.shoes, 0.5),
      eye: mat('#2a1c1c', 0.3),
      white: mat('#ffffff', 0.3),
      lip: mat('#d77a8a', 0.5),
      acc: mat(look.accColor || '#fff', 0.4),
      blush: new THREE.MeshStandardMaterial({ color: '#f2a0a8', transparent: true, opacity: 0.35 }),
    }),
    [look.skin, look.hairColor, look.top, look.top2, look.bottom, look.shoes, look.accColor],
  )

  const legBare = look.bottomStyle === 'skirt' || look.bottomStyle === 'shorts' || look.topStyle === 'dress'
  const male = look.male

  useFrame((_, dt) => {
    const a = animRef.current
    phase.current += dt * (a.speed > 0.1 ? 4 + a.speed * 1.6 : 2)
    const p = phase.current
    const sw = Math.min(1, a.speed / 3) * 0.7
    let la = 0, ra = 0, ll = 0, rl = 0, armZ = 0.08, torsoY = 0, bob = 0, armRaise = 0, lean = 0, spin = 0, headTilt = 0
    if (a.speed > 0.1) {
      ll = Math.sin(p) * sw
      rl = -Math.sin(p) * sw
      la = -Math.sin(p) * sw * 0.9
      ra = Math.sin(p) * sw * 0.9
      bob = Math.abs(Math.sin(p)) * 0.04
    } else {
      bob = Math.sin(p * 0.8) * 0.006
      headTilt = Math.sin(p * 0.3) * 0.05
    }
    const d = a.dance
    if (d) {
      const t = performance.now() / 1000
      const beat = Math.sin(t * 8)
      bob = Math.abs(beat) * 0.05
      if (d === 'up') { armRaise = 2.8; armZ = 0.3 }
      else if (d === 'back') { ll = -0.5; rl = 0.3; lean = -0.15 }
      else if (d === 'left') { lean = 0.2; armRaise = 1.4; ra = -0.2 }
      else if (d === 'right') { lean = -0.2; armRaise = 1.4; la = -0.2 }
      else if (d === 'spin') { spin = t * 10; armZ = 1.2 }
      else if (d === 'clap') { la = -1.2; ra = -1.2; armZ = -0.4 + Math.abs(beat) * 0.4 }
      else if (d === 'groove') { la = beat * 0.6; ra = -beat * 0.6; torsoY = beat * 0.2 }
      else if (d === 'swim') { la = Math.sin(t * 6) * 2.5; ra = -Math.sin(t * 6) * 2.5; lean = 0.6 }
      else if (d === 'yoga') { armRaise = 3.0; armZ = 0.1; rl = 0.0; ll = 0.0 }
    }
    lLeg.current.rotation.x = ll
    rLeg.current.rotation.x = rl
    lArm.current.rotation.set(la - (armRaise ? armRaise * 0.0 : 0), 0, armZ + (armRaise ? armRaise * 0.5 : 0))
    rArm.current.rotation.set(ra, 0, -armZ - (armRaise ? armRaise * 0.5 : 0))
    if (armRaise > 2) {
      lArm.current.rotation.z = 2.7
      rArm.current.rotation.z = -2.7
    }
    torso.current.rotation.y = torsoY
    torso.current.rotation.z = lean
    head.current.rotation.z = headTilt
    root.current.position.y = bob
    root.current.rotation.y = spin
  })

  const hairEl = (() => {
    const s = look.hair
    const cap = (
      <mesh material={m.hair} position={[0, 0.035, -0.01]} castShadow>
        <sphereGeometry args={[0.128, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
    )
    switch (s) {
      case 'short':
        return (
          <>
            <mesh material={m.hair} position={[0, 0.03, -0.01]}>
              <sphereGeometry args={[0.125, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            </mesh>
            <mesh material={m.hair} position={[0, -0.01, -0.06]}>
              <sphereGeometry args={[0.115, 12, 10]} />
            </mesh>
          </>
        )
      case 'ponytail':
        return (
          <>
            {cap}
            <mesh material={m.hair} position={[0, 0.04, -0.14]} rotation={[0.5, 0, 0]}>
              <capsuleGeometry args={[0.045, 0.22, 4, 8]} />
            </mesh>
          </>
        )
      case 'bun':
        return (
          <>
            {cap}
            <mesh material={m.hair} position={[0, 0.12, -0.1]}>
              <sphereGeometry args={[0.07, 12, 10]} />
            </mesh>
          </>
        )
      case 'bob':
        return (
          <>
            {cap}
            <mesh material={m.hair} position={[0, -0.04, -0.02]}>
              <cylinderGeometry args={[0.135, 0.145, 0.16, 16, 1, true, Math.PI * 0.2, Math.PI * 1.6]} />
            </mesh>
          </>
        )
      case 'braids':
        return (
          <>
            {cap}
            <mesh material={m.hair} position={[0.1, -0.15, -0.05]} rotation={[0.1, 0, 0.1]}>
              <capsuleGeometry args={[0.03, 0.26, 4, 8]} />
            </mesh>
            <mesh material={m.hair} position={[-0.1, -0.15, -0.05]} rotation={[0.1, 0, -0.1]}>
              <capsuleGeometry args={[0.03, 0.26, 4, 8]} />
            </mesh>
          </>
        )
      case 'curly':
        return (
          <>
            {[...Array(10)].map((_, i) => {
              const a = (i / 10) * Math.PI * 2
              return (
                <mesh key={i} material={m.hair} position={[Math.cos(a) * 0.12, 0.02 + Math.sin(i) * 0.04, Math.sin(a) * 0.12 - 0.02]}>
                  <sphereGeometry args={[0.07, 8, 8]} />
                </mesh>
              )
            })}
            {cap}
          </>
        )
      default: // long
        return (
          <>
            {cap}
            <mesh material={m.hair} position={[0, -0.12, -0.06]}>
              <boxGeometry args={[0.25, 0.36, 0.1]} />
            </mesh>
            <mesh material={m.hair} position={[0.11, -0.08, 0.0]}>
              <boxGeometry args={[0.04, 0.26, 0.12]} />
            </mesh>
            <mesh material={m.hair} position={[-0.11, -0.08, 0.0]}>
              <boxGeometry args={[0.04, 0.26, 0.12]} />
            </mesh>
          </>
        )
    }
  })()

  const acc = look.acc
  const legMat = legBare ? m.skin : m.bottom
  const shoulderW = male ? 0.2 : 0.17

  return (
    <group scale={scale}>
      <group ref={root}>
        {/* legs */}
        {[
          [lLeg, 0.075],
          [rLeg, -0.075],
        ].map(([ref, x], i) => (
          <group key={i} ref={ref as any} position={[x as number, 0.86, 0]}>
            <mesh material={legMat} position={[0, -0.22, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.32, 4, 10]} />
            </mesh>
            <mesh material={legMat} position={[0, -0.6, 0]} castShadow>
              <capsuleGeometry args={[0.048, 0.32, 4, 10]} />
            </mesh>
            {!legBare && look.bottomStyle !== 'shorts' && null}
            <mesh material={m.shoes} position={[0, -0.82, 0.04]} castShadow>
              <boxGeometry args={[0.09, 0.07, 0.2]} />
            </mesh>
          </group>
        ))}
        {/* shorts on bare legs */}
        {look.bottomStyle === 'shorts' && (
          <mesh material={m.bottom} position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.15, 0.17, 0.2, 14]} />
          </mesh>
        )}
        {/* torso */}
        <group ref={torso} position={[0, 0.88, 0]}>
          <mesh material={m.bottom} position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.135, 0.15, 0.12, 16]} />
          </mesh>
          {look.bottomStyle === 'skirt' && (
            <mesh material={m.bottom} position={[0, -0.1, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.27, 0.3, 18]} />
            </mesh>
          )}
          {look.topStyle === 'dress' && (
            <>
              <mesh material={m.top} position={[0, -0.18, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.34, 0.5, 20]} />
              </mesh>
              {look.top2 && (
                <mesh material={m.top2} position={[0, -0.44, 0]}>
                  <cylinderGeometry args={[0.34, 0.4, 0.06, 20]} />
                </mesh>
              )}
            </>
          )}
          <mesh material={m.top} position={[0, 0.27, 0]} castShadow>
            <capsuleGeometry args={[male ? 0.15 : 0.13, 0.26, 4, 14]} />
          </mesh>
          {!male && (
            <mesh material={m.top} position={[0, 0.3, 0.07]}>
              <sphereGeometry args={[0.1, 12, 10]} />
            </mesh>
          )}
          {look.topStyle === 'long' && (
            <mesh material={m.top} position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.15, 0.16, 0.14, 16]} />
            </mesh>
          )}
          {/* arms */}
          <group ref={lArm} position={[shoulderW, 0.42, 0]}>
            <mesh material={m.top} position={[0.02, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
            </mesh>
            <mesh material={look.topStyle === 'long' ? m.top : m.skin} position={[0.03, -0.32, 0]} castShadow>
              <capsuleGeometry args={[0.038, 0.2, 4, 8]} />
            </mesh>
            <mesh material={m.skin} position={[0.035, -0.47, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
            </mesh>
          </group>
          <group ref={rArm} position={[-shoulderW, 0.42, 0]}>
            <mesh material={m.top} position={[-0.02, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
            </mesh>
            <mesh material={look.topStyle === 'long' ? m.top : m.skin} position={[-0.03, -0.32, 0]} castShadow>
              <capsuleGeometry args={[0.038, 0.2, 4, 8]} />
            </mesh>
            <mesh material={m.skin} position={[-0.035, -0.47, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
            </mesh>
          </group>
          {/* neck */}
          <mesh material={m.skin} position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.042, 0.048, 0.1, 10]} />
          </mesh>
          {acc === 'scarf' && (
            <mesh material={m.acc} position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.07, 0.035, 8, 16]} />
            </mesh>
          )}
          {/* head */}
          <group ref={head} position={[0, 0.66, 0]}>
            <mesh material={m.skin} castShadow scale={[0.92, 1.08, 0.98]}>
              <sphereGeometry args={[0.118, 24, 18]} />
            </mesh>
            {/* eyes */}
            <mesh material={m.white} position={[0.043, 0.015, 0.1]} scale={[1, 0.8, 0.5]}>
              <sphereGeometry args={[0.022, 10, 8]} />
            </mesh>
            <mesh material={m.white} position={[-0.043, 0.015, 0.1]} scale={[1, 0.8, 0.5]}>
              <sphereGeometry args={[0.022, 10, 8]} />
            </mesh>
            <mesh material={m.eye} position={[0.043, 0.014, 0.11]}>
              <sphereGeometry args={[0.012, 8, 8]} />
            </mesh>
            <mesh material={m.eye} position={[-0.043, 0.014, 0.11]}>
              <sphereGeometry args={[0.012, 8, 8]} />
            </mesh>
            {/* brows */}
            <mesh material={m.hair} position={[0.044, 0.05, 0.105]} rotation={[0, 0, -0.1]}>
              <boxGeometry args={[0.035, 0.006, 0.005]} />
            </mesh>
            <mesh material={m.hair} position={[-0.044, 0.05, 0.105]} rotation={[0, 0, 0.1]}>
              <boxGeometry args={[0.035, 0.006, 0.005]} />
            </mesh>
            {/* nose & lips */}
            <mesh material={m.skin} position={[0, -0.01, 0.118]}>
              <sphereGeometry args={[0.012, 8, 8]} />
            </mesh>
            <mesh material={m.lip} position={[0, -0.055, 0.105]} scale={[1.6, 0.6, 0.6]}>
              <sphereGeometry args={[0.014, 8, 8]} />
            </mesh>
            {!male && (
              <>
                <mesh material={m.blush} position={[0.065, -0.025, 0.09]}>
                  <sphereGeometry args={[0.018, 8, 8]} />
                </mesh>
                <mesh material={m.blush} position={[-0.065, -0.025, 0.09]}>
                  <sphereGeometry args={[0.018, 8, 8]} />
                </mesh>
              </>
            )}
            {hairEl}
            {acc === 'sunglasses' && (
              <mesh material={m.acc} position={[0, 0.018, 0.115]}>
                <boxGeometry args={[0.17, 0.035, 0.015]} />
              </mesh>
            )}
            {acc === 'earrings' && (
              <>
                <mesh material={m.acc} position={[0.112, -0.04, 0]}>
                  <sphereGeometry args={[0.014, 8, 8]} />
                </mesh>
                <mesh material={m.acc} position={[-0.112, -0.04, 0]}>
                  <sphereGeometry args={[0.014, 8, 8]} />
                </mesh>
              </>
            )}
            {acc === 'cap' && (
              <>
                <mesh material={m.acc} position={[0, 0.07, -0.005]}>
                  <sphereGeometry args={[0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                </mesh>
                <mesh material={m.acc} position={[0, 0.075, 0.12]} rotation={[0.15, 0, 0]}>
                  <boxGeometry args={[0.16, 0.01, 0.1]} />
                </mesh>
              </>
            )}
            {acc === 'flower' && (
              <mesh material={m.acc} position={[0.1, 0.07, 0.02]}>
                <sphereGeometry args={[0.035, 10, 8]} />
              </mesh>
            )}
            {acc === 'headphones' && (
              <>
                <mesh material={m.acc} position={[0, 0.03, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.135, 0.012, 6, 20, Math.PI]} />
                </mesh>
                <mesh material={m.acc} position={[0.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.03, 12]} />
                </mesh>
                <mesh material={m.acc} position={[-0.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.03, 12]} />
                </mesh>
              </>
            )}
          </group>
        </group>
      </group>
    </group>
  )
}
