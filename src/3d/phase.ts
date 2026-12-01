import * as THREE from 'three'

/**
 * Experiência 3D = somente exterior.
 * 0.00–0.38 drift: o carro desce a estrada, joga a traseira e desliza até parar
 * 0.38–1.00 showcase orbit (sempre longe do carro)
 */
export const Phase = {
  driftEnd: 0.55,
  showcaseEnd: 1,
}

const { clamp, smoothstep, lerp } = THREE.MathUtils

/** Trajetória do drift no chão (XZ): entra reto pela estrada e curva para a direita até a origem. */
const PATH = new THREE.CubicBezierCurve(
  new THREE.Vector2(5.2, -17),
  new THREE.Vector2(5.6, -8.5),
  new THREE.Vector2(4.4, -2.4),
  new THREE.Vector2(0, 0),
)

const FINAL_YAW = -0.62
const MAX_SLIP = 1.05

/** Distância percorrida: rápido na entrada e freando até parar (ease-out). */
const travel = (t: number) => 1 - Math.pow(1 - t, 1.7)

/** Intensidade do drift (0–1) ao longo do tempo normalizado do drift. */
const slipCurve = (t: number) => smoothstep(t, 0.1, 0.34) * (1 - smoothstep(t, 0.7, 0.98))

const tmp = new THREE.Vector2()

export type CarPose = {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  roll: number
  /** Ângulo de esterço das rodas dianteiras (contra-esterço). */
  steer: number
  /** 0–1: força do drift (fumaça, marcas, câmera). */
  drift: number
  /** 0–1: velocidade relativa ao longo da trajetória. */
  speed: number
  settleT: number
}

export function carPose(p: number): CarPose {
  const t = clamp(p / Phase.driftEnd, 0, 1)
  const u = travel(t)
  const point = PATH.getPoint(u, tmp)
  const x = point.x
  const z = point.y
  const tangent = PATH.getTangent(Math.min(u, 0.999), tmp)
  const heading = Math.atan2(tangent.x, tangent.y)

  const drift = slipCurve(t)
  const slip = drift * MAX_SLIP
  const settleT = smoothstep(t, 0.72, 1)

  // Traseira escapa para fora da curva: carroceria gira além da direção de deslocamento.
  const driftingYaw = heading - slip
  const yaw = lerp(driftingYaw, FINAL_YAW, settleT)
  const speed = 2.4 * Math.pow(1 - t, 1.4)

  const wobble = Math.sin(t * Math.PI * 9) * 0.012 * drift
  // Curva para a direita: a carroceria inclina para a esquerda (+x local desce).
  const roll = -drift * 0.055 + wobble
  const pitch = -0.018 * drift + settleT * (1 - smoothstep(t, 0.9, 1)) * 0.02
  const steer = clamp(heading - yaw, -0.55, 0.55) * (1 - settleT * 0.85)

  const orbit = smoothstep(p, 0.62, 1) * 0.55

  return {
    x,
    y: 0.02,
    z,
    yaw: yaw + orbit,
    pitch,
    roll,
    steer,
    drift: p > Phase.driftEnd ? 0 : drift,
    speed: p > Phase.driftEnd ? 0 : speed,
    settleT,
  }
}

export function driftAmount(p: number) {
  return carPose(p).drift
}

/** Posição no mundo de um ponto local do carro (já com escala aplicada). */
export function carLocalToWorld(pose: CarPose, lx: number, lz: number, out = new THREE.Vector3()) {
  const c = Math.cos(pose.yaw)
  const s = Math.sin(pose.yaw)
  return out.set(pose.x + lx * c + lz * s, 0, pose.z - lx * s + lz * c)
}

/** Rodas traseiras no espaço do grupo do carro (escala 1.25 aplicada). */
export const REAR_WHEELS: [number, number][] = [
  [1.03, -1.87],
  [-1.03, -1.87],
]
