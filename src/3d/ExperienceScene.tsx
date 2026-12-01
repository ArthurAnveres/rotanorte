import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, ContactShadows, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { SportsCar } from './SportsCar'
import { Road } from './Road'
import { DriftEffects } from './DriftEffects'
import { carPose, Phase } from './phase'

type ExperienceSceneProps = {
  progress: React.MutableRefObject<number>
}

function CameraRig({ progress }: { progress: React.MutableRefObject<number> }) {
  const pos = useRef(new THREE.Vector3(9.5, 2.6, 4.5))
  const look = useRef(new THREE.Vector3(5.2, 0.55, -17))
  const targetPos = useRef(new THREE.Vector3())
  const targetLook = useRef(new THREE.Vector3())

  useFrame((state) => {
    const p = progress.current
    const { camera } = state

    const pose = carPose(p)
    let fov = 38

    if (p < Phase.driftEnd) {
      const t = THREE.MathUtils.smoothstep(p, 0, Phase.driftEnd)
      const time = state.clock.elapsedTime
      const shake = pose.drift * 0.045
      // Câmera de transmissão: fica na beira da pista e acompanha o carro chegando.
      targetPos.current.set(
        THREE.MathUtils.lerp(9.5, 5.4, t) + Math.sin(time * 27) * shake,
        THREE.MathUtils.lerp(2.6, 2.1, t) + Math.sin(time * 33 + 1) * shake * 0.6,
        THREE.MathUtils.lerp(4.5, 6.0, t),
      )
      const follow = 1 - THREE.MathUtils.smoothstep(t, 0.55, 1)
      targetLook.current.set(
        THREE.MathUtils.lerp(0.3, pose.x, follow),
        0.55,
        THREE.MathUtils.lerp(0.1, pose.z, follow),
      )
      fov = 38 + pose.drift * 5
    } else {
      // Orbit amplo e seguro — nunca chega perto do capô
      const t = THREE.MathUtils.smoothstep(p, Phase.driftEnd, 1)
      const angle = -0.35 + t * 1.1
      const radius = 6.2
      targetPos.current.set(
        Math.sin(angle) * radius + 0.8,
        THREE.MathUtils.lerp(2.1, 1.7, t),
        Math.cos(angle) * radius + 0.6,
      )
      targetLook.current.set(0.1, 0.55, 0.15)
    }

    // Tela em pé: afasta a câmera e abre a lente para o carro caber na largura
    const aspect = state.size.width / Math.max(state.size.height, 1)
    const narrow = THREE.MathUtils.clamp((1.35 - aspect) / 0.85, 0, 1)
    if (narrow > 0) {
      targetPos.current.sub(targetLook.current).multiplyScalar(1 + narrow * 0.42).add(targetLook.current)
      targetPos.current.y += narrow * 0.6
      fov += narrow * 12
    }

    // Trava: distância mínima do carro
    const dist = Math.hypot(targetPos.current.x, targetPos.current.z)
    if (dist < 5.2) {
      const s = 5.2 / dist
      targetPos.current.x *= s
      targetPos.current.z *= s
    }

    pos.current.lerp(targetPos.current, 0.1)
    look.current.lerp(targetLook.current, 0.12)
    camera.position.copy(pos.current)
    camera.lookAt(look.current)

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, 0.08)
      camera.near = 0.25
      camera.updateProjectionMatrix()
    }
  })

  return null
}

function SceneContent({ progress }: ExperienceSceneProps) {
  const carRef = useRef<THREE.Group | null>(null)

  return (
    <>
      <color attach="background" args={['#06080b']} />
      <fog attach="fog" args={['#06080b', 10, 34]} />
      <PerspectiveCamera makeDefault position={[8.5, 3.2, 8.5]} fov={38} near={0.25} far={80} />
      <CameraRig progress={progress} />

      <ambientLight intensity={0.28} />
      <directionalLight
        castShadow
        position={[7, 11, 5]}
        intensity={1.7}
        color="#e5eefc"
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-6, 3, -3]} intensity={0.5} color="#1f5c4d" />
      <spotLight
        position={[0, 9, 2]}
        angle={0.5}
        penumbra={0.75}
        intensity={2.6}
        color="#d4af57"
        castShadow
      />

      <Road />
      <Suspense fallback={null}>
        <SportsCar progress={progress} carRef={carRef} />
        <Environment preset="night" environmentIntensity={0.6} />
      </Suspense>
      <DriftEffects progress={progress} />
      <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={18} blur={2.4} far={8} />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.4} mipmapBlur />
        <Vignette offset={0.28} darkness={0.65} />
      </EffectComposer>
    </>
  )
}

export function ExperienceScene({ progress }: ExperienceSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <SceneContent progress={progress} />
    </Canvas>
  )
}
