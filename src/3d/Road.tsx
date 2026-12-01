import { useMemo } from 'react'
import * as THREE from 'three'

export function Road() {
  const asphalt = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#10151c'
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 6000; i++) {
      const shade = 14 + Math.floor(Math.random() * 26)
      ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2)
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(10, 28)
    return tex
  }, [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[34, 90]} />
        <meshStandardMaterial map={asphalt} roughness={0.96} metalness={0.04} color="#171d26" />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10, 0, 0]}>
        <planeGeometry args={[4, 90]} />
        <meshStandardMaterial color="#0a1a16" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, 0, 0]}>
        <planeGeometry args={[4, 90]} />
        <meshStandardMaterial color="#0a1a16" roughness={1} />
      </mesh>

      <group>
        {Array.from({ length: 20 }).map((_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -36 + i * 4]}>
            <planeGeometry args={[0.12, 1.7]} />
            <meshBasicMaterial color="#d4af57" transparent opacity={0.5} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 2.2, -20]}>
        <planeGeometry args={[50, 14]} />
        <meshBasicMaterial color="#06080b" transparent opacity={0.65} />
      </mesh>
    </group>
  )
}
