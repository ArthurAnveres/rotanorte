import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { carPose, Phase } from './phase'
import { getFlameTexture, getHoodBadgeTexture, getShieldTexture, getWordmarkTexture } from './ferrariBadges'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

useGLTF.setDecoderPath(asset('draco/'))

type SportsCarProps = {
  progress: React.MutableRefObject<number>
  carRef: React.MutableRefObject<THREE.Group | null>
}

type Wheels = { fl?: THREE.Object3D; fr?: THREE.Object3D; rl?: THREE.Object3D; rr?: THREE.Object3D }

function badgeMaterial(map: THREE.Texture, metalness = 0.35) {
  return new THREE.MeshStandardMaterial({
    map,
    transparent: true,
    alphaTest: 0.05,
    metalness,
    roughness: 0.28,
    envMapIntensity: 1.4,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    depthWrite: false,
  })
}

/** Cola um emblema plano na carroceria no ponto atingido pelo raio, alinhado à normal. */
function stickBadge(
  parent: THREE.Object3D,
  targets: THREE.Object3D[],
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  size: [number, number],
  material: THREE.Material,
  upHint: THREE.Vector3,
) {
  const ray = new THREE.Raycaster(origin, direction.normalize())
  const hit = ray.intersectObjects(targets, false)[0]
  if (!hit?.face) return

  const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
  if (normal.dot(direction) > 0) normal.negate()
  const up = upHint.clone().sub(normal.clone().multiplyScalar(upHint.dot(normal))).normalize()
  const right = new THREE.Vector3().crossVectors(up, normal)

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), material)
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal))
  mesh.position.copy(hit.point).addScaledVector(normal, 0.004)
  mesh.renderOrder = 3
  parent.add(mesh)
}

export function SportsCar({ progress, carRef }: SportsCarProps) {
  const { scene } = useGLTF(asset('models/ferrari.glb'))
  const wheels = useRef<Wheels>({})
  const spin = useRef({ front: 0, rear: 0 })
  const local = useRef<THREE.Group>(null)
  const tailMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ff2a2a',
        emissive: '#ff1e1e',
        emissiveIntensity: 2,
        toneMapped: false,
      }),
    [],
  )
  const flameL = useRef<THREE.Sprite>(null)
  const flameR = useRef<THREE.Sprite>(null)
  const flameMap = useMemo(() => getFlameTexture(), [])
  const flameLight = useRef<THREE.PointLight>(null)

  const model = useMemo(() => {
    const root = scene.clone(true)

    const paint = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#b10f1c'),
      metalness: 0.95,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.55,
      sheen: 0.35,
      sheenColor: new THREE.Color('#ff6a6a'),
    })

    const carbon = new THREE.MeshStandardMaterial({ color: '#0d1014', metalness: 0.8, roughness: 0.28 })
    const chrome = new THREE.MeshStandardMaterial({ color: '#d7dde6', metalness: 1, roughness: 0.12 })
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#a9c0d8',
      metalness: 0.05,
      roughness: 0.04,
      transmission: 0.85,
      transparent: true,
      opacity: 0.25,
      thickness: 0.3,
      depthWrite: false,
    })

    const bodyMeshes: THREE.Mesh[] = []

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return
      const name = obj.name.toLowerCase()
      const mesh = obj as THREE.Mesh
      mesh.castShadow = true
      mesh.receiveShadow = true

      const original = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
      const matName = (original as THREE.Material)?.name?.toLowerCase?.() ?? ''
      const hex = (original as THREE.MeshStandardMaterial)?.color?.getHexString?.() ?? ''

      if (name.includes('body') || matName.includes('body') || matName.includes('paint') || hex === 'ff0000') {
        mesh.material = paint
        bodyMeshes.push(mesh)
      } else if (name.includes('glass') || matName.includes('glass')) {
        mesh.material = glass
      } else if (name.includes('trim') || name.includes('leather') || matName.includes('trim')) {
        mesh.material = carbon
      } else if (name.includes('rim') || matName.includes('chrome') || matName.includes('metal')) {
        mesh.material = chrome
      } else if (original) {
        mesh.material = (original as THREE.Material).clone()
      }
    })

    wheels.current = {
      fl: root.getObjectByName('wheel_fl'),
      fr: root.getObjectByName('wheel_fr'),
      rl: root.getObjectByName('wheel_rl'),
      rr: root.getObjectByName('wheel_rr'),
    }
    Object.values(wheels.current).forEach((w) => w && (w.rotation.order = 'YXZ'))

    // O modelo vem de costas; o wrapper deixa a frente em +Z, igual ao grupo do carro.
    const wrapper = new THREE.Group()
    root.rotation.y = Math.PI
    wrapper.add(root)
    wrapper.updateMatrixWorld(true)

    const box = new THREE.Box3().setFromObject(root)
    const height = box.max.y - box.min.y
    const frontAxle = 1.155
    const yUp = new THREE.Vector3(0, 1, 0)

    stickBadge(
      wrapper,
      bodyMeshes,
      new THREE.Vector3(0, box.max.y + 1, box.max.z - 0.2),
      new THREE.Vector3(0, -1, 0),
      [0.085, 0.118],
      badgeMaterial(getHoodBadgeTexture()),
      new THREE.Vector3(0, 0, -1),
    )

    for (const side of [1, -1]) {
      stickBadge(
        wrapper,
        bodyMeshes,
        new THREE.Vector3(side * (box.max.x + 1), box.min.y + height * 0.5, frontAxle - 0.6),
        new THREE.Vector3(-side, 0, 0),
        [0.078, 0.1],
        badgeMaterial(getShieldTexture()),
        yUp,
      )
    }

    stickBadge(
      wrapper,
      bodyMeshes,
      new THREE.Vector3(0, box.min.y + height * 0.62, box.min.z - 1),
      new THREE.Vector3(0, 0, 1),
      [0.46, 0.092],
      badgeMaterial(getWordmarkTexture(), 0.9),
      yUp,
    )

    return wrapper
  }, [scene])

  useEffect(() => {
    carRef.current = local.current
  }, [carRef])

  useFrame((state, delta) => {
    const p = progress.current
    const group = local.current
    if (!group) return

    const pose = carPose(p)
    const time = state.clock.elapsedTime
    const shake = pose.drift * Math.sin(time * 31) * 0.006

    group.rotation.order = 'YXZ'
    group.position.set(pose.x, pose.y + Math.abs(shake) * 0.5, pose.z)
    group.rotation.set(pose.pitch, pose.yaw, pose.roll + shake)

    // Traseiras patinando durante o drift; parado no showcase.
    const driving = p < Phase.driftEnd
    const rearRate = driving ? 9 + pose.speed * 12 + pose.drift * 26 : 0
    const frontRate = driving ? 6 + pose.speed * 12 : 0
    spin.current.rear += delta * rearRate
    spin.current.front += delta * frontRate

    const { fl, fr, rl, rr } = wheels.current
    // O modelo está girado 180°, então o eixo de rolagem e o esterço trocam de sinal.
    for (const w of [rl, rr]) if (w) w.rotation.set(-spin.current.rear, 0, 0)
    for (const w of [fl, fr]) if (w) w.rotation.set(-spin.current.front, pose.steer, 0)

    tailMat.emissiveIntensity = 2 + pose.drift * 5

    const pop = pose.drift > 0.35 && Math.sin(time * 23) * Math.sin(time * 9.7) > 0.55
    const flameScale = pop ? 0.16 + Math.random() * 0.14 : 0
    for (const f of [flameL.current, flameR.current]) {
      if (!f) continue
      f.visible = flameScale > 0
      f.scale.setScalar(flameScale)
    }
    if (flameLight.current) flameLight.current.intensity = flameScale * 30
  })

  return (
    <group ref={local} scale={1.25} position={[5.2, 0.02, -17]}>
      <primitive object={model} />
      <spotLight position={[0.72, 0.52, 2.15]} angle={0.4} penumbra={0.55} intensity={22} color="#ffe4ad" distance={22} />
      <spotLight position={[-0.72, 0.52, 2.15]} angle={0.4} penumbra={0.55} intensity={20} color="#ffe4ad" distance={22} />
      {[0.74, -0.74].map((x) => (
        <mesh key={x} position={[x, 0.47, 2.0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#fff4d4" emissive="#ffd27a" emissiveIntensity={3} toneMapped={false} />
        </mesh>
      ))}

      {[0.55, -0.55].map((x) => (
        <mesh key={x} position={[x, 0.45, -2.1]} material={tailMat}>
          <boxGeometry args={[0.26, 0.07, 0.04]} />
        </mesh>
      ))}

      {[0.2, -0.2].map((x, i) => (
        <sprite key={x} ref={i === 0 ? flameL : flameR} position={[x, 0.3, -2.3]} visible={false}>
          <spriteMaterial
            map={flameMap}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      ))}
      <pointLight ref={flameLight} position={[0, 0.35, -2.4]} color="#ff9a3c" intensity={0} distance={4} />
    </group>
  )
}
useGLTF.preload(asset('models/ferrari.glb'))
