import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { carLocalToWorld, carPose, Phase, REAR_WHEELS } from './phase'
import { getSmokeTexture } from './smokeTexture'

type DriftEffectsProps = {
  progress: React.MutableRefObject<number>
}

type Puff = {
  alive: boolean
  age: number
  life: number
  pos: THREE.Vector3
  vel: THREE.Vector3
  size: number
  grow: number
  spin: number
  angle: number
  peak: number
  shade: number
}

const PUFFS = 170
const SKID_SAMPLES = 180
const SKID_WIDTH = 0.24

function makePuff(): Puff {
  return {
    alive: false,
    age: 0,
    life: 1,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    size: 0.3,
    grow: 1,
    spin: 0,
    angle: 0,
    peak: 0.5,
    shade: 1,
  }
}

/** Faixa contínua da marca de pneu, calculada a partir da trajetória determinística do drift. */
function buildSkid(wheel: [number, number]) {
  const positions = new Float32Array(SKID_SAMPLES * 2 * 3)
  const colors = new Float32Array(SKID_SAMPLES * 2 * 4)
  const indices: number[] = []
  const progressAt = new Float32Array(SKID_SAMPLES)
  const centers: THREE.Vector3[] = []

  for (let i = 0; i < SKID_SAMPLES; i++) {
    const p = (i / (SKID_SAMPLES - 1)) * Phase.driftEnd
    progressAt[i] = p
    centers.push(carLocalToWorld(carPose(p), wheel[0], wheel[1]))
  }

  for (let i = 0; i < SKID_SAMPLES; i++) {
    const prev = centers[Math.max(0, i - 1)]
    const next = centers[Math.min(SKID_SAMPLES - 1, i + 1)]
    const dir = new THREE.Vector3().subVectors(next, prev).setY(0)
    if (dir.lengthSq() < 1e-8) dir.set(0, 0, 1)
    dir.normalize()
    const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(SKID_WIDTH / 2)
    const c = centers[i]
    const strength = carPose(progressAt[i]).drift
    const alpha = THREE.MathUtils.smoothstep(strength, 0.08, 0.5) * 0.75

    positions.set([c.x + side.x, 0.012, c.z + side.z, c.x - side.x, 0.012, c.z - side.z], i * 6)
    colors.set([0.03, 0.035, 0.045, alpha, 0.03, 0.035, 0.045, alpha], i * 8)
    if (i < SKID_SAMPLES - 1) {
      const a = i * 2
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4))
  geometry.setIndex(indices)
  return { geometry, progressAt }
}

export function DriftEffects({ progress }: DriftEffectsProps) {
  const puffsRef = useRef<THREE.Group>(null)
  const pool = useRef<Puff[]>(Array.from({ length: PUFFS }, makePuff))
  const spawnDebt = useRef(0)
  const lastPose = useRef(carPose(0))
  const smokeMap = useMemo(() => getSmokeTexture(), [])
  const skids = useMemo(() => REAR_WHEELS.map((w) => buildSkid(w)), [])
  const skidMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [],
  )
  const wheelPos = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20)
    const p = progress.current
    const pose = carPose(p)
    const prev = lastPose.current
    lastPose.current = pose

    // Velocidade real do carro no mundo (acompanha a rolagem, inclusive para trás).
    const carVel = new THREE.Vector3(pose.x - prev.x, 0, pose.z - prev.z)
    // Saltos grandes de rolagem (âncoras, recarregar a página) não viram velocidade.
    if (carVel.length() > 0.8) carVel.set(0, 0, 0)
    carVel.divideScalar(Math.max(dt, 1e-3))
    if (carVel.length() > 12) carVel.setLength(12)

    // Emissão: proporcional à força do drift e à velocidade; parado no meio vira só um "burnout" leve.
    const moving = THREE.MathUtils.clamp(carVel.length() / 4, 0, 1)
    const rate = pose.drift > 0.05 ? pose.drift * (12 + 110 * moving) : 0
    spawnDebt.current += rate * dt
    let spawn = Math.floor(spawnDebt.current)
    spawnDebt.current -= spawn

    for (const puff of pool.current) {
      if (spawn <= 0) break
      if (puff.alive) continue
      spawn--
      const wheel = REAR_WHEELS[Math.random() < 0.5 ? 0 : 1]
      carLocalToWorld(pose, wheel[0] * (1 + Math.random() * 0.12), wheel[1] - Math.random() * 0.25, wheelPos)
      const outward = Math.sign(wheel[0]) * (0.3 + Math.random() * 0.9)
      const back = -(0.6 + Math.random() * 1.4)
      const c = Math.cos(pose.yaw)
      const s = Math.sin(pose.yaw)
      puff.alive = true
      puff.age = 0
      puff.life = 1.5 + Math.random() * 1.5
      puff.pos.set(wheelPos.x, 0.12 + Math.random() * 0.1, wheelPos.z)
      // Borracha queimada sai para trás e para fora da roda, herdando parte do movimento do carro.
      puff.vel
        .copy(carVel)
        .multiplyScalar(0.12 + Math.random() * 0.12)
        .add(new THREE.Vector3(outward * c + back * s, 0.3 + Math.random() * 0.45, -outward * s + back * c))
      puff.size = 0.22 + Math.random() * 0.2
      puff.grow = 0.8 + Math.random() * 1.1
      puff.spin = (Math.random() - 0.5) * 0.9
      puff.angle = Math.random() * Math.PI * 2
      puff.peak = (0.16 + Math.random() * 0.16) * (0.45 + pose.drift * 0.55)
      puff.shade = 0.38 + Math.random() * 0.2
    }

    const group = puffsRef.current
    if (!group) return
    const camera = state.camera
    pool.current.forEach((puff, i) => {
      const mesh = group.children[i] as THREE.Mesh
      if (!puff.alive) {
        mesh.visible = false
        return
      }
      puff.age += dt
      const t = puff.age / puff.life
      if (t >= 1) {
        puff.alive = false
        mesh.visible = false
        return
      }

      // Arrasto do ar, leve empuxo para cima e vento lateral.
      puff.vel.multiplyScalar(Math.exp(-1.2 * dt))
      puff.vel.y += 0.12 * dt
      puff.vel.x += 0.18 * dt
      puff.pos.addScaledVector(puff.vel, dt)
      puff.angle += puff.spin * dt

      const scale = puff.size + puff.grow * (1 - Math.pow(1 - t, 2.2))
      mesh.visible = true
      mesh.position.copy(puff.pos)
      mesh.position.y = Math.max(mesh.position.y, scale * 0.32)
      mesh.scale.setScalar(scale)
      mesh.quaternion.copy(camera.quaternion)
      mesh.rotateZ(puff.angle)

      const mat = mesh.material as THREE.MeshBasicMaterial
      const fade = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 1.6)
      // Some ao chegar perto da lente, para nunca cobrir a tela.
      const near = THREE.MathUtils.smoothstep(mesh.position.distanceTo(camera.position), scale * 0.8, scale * 2.2)
      mat.opacity = puff.peak * fade * near
      mat.color.setScalar(puff.shade)
    })

    // Marcas de pneu: revela a faixa até o ponto atual da trajetória.
    skids.forEach(({ geometry, progressAt }) => {
      let k = 0
      while (k < SKID_SAMPLES - 1 && progressAt[k + 1] <= p) k++
      geometry.setDrawRange(0, k * 6)
    })
  })

  return (
    <>
      <group ref={puffsRef}>
        {Array.from({ length: PUFFS }).map((_, i) => (
          <mesh key={i} visible={false} renderOrder={4} frustumCulled={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={smokeMap} transparent opacity={0} depthWrite={false} fog />
          </mesh>
        ))}
      </group>

      {skids.map(({ geometry }, i) => (
        <mesh key={i} geometry={geometry} material={skidMaterial} renderOrder={1} />
      ))}
    </>
  )
}
