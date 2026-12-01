import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './CarExperience.css'

const ExperienceScene = lazy(() =>
  import('../3d/ExperienceScene').then((m) => ({ default: m.ExperienceScene })),
)

gsap.registerPlugin(ScrollTrigger)

const stages = [
  {
    at: 0.04,
    title: 'Drift na entrada',
    text: 'A Ferrari entra de lado — fumaça nos pneus e rastro no asfalto.',
  },
  {
    at: 0.5,
    title: 'Presença de pista',
    text: 'O carro assenta. Clearcoat, faróis e silêncio depois do drift.',
  },
  {
    at: 0.78,
    title: 'Orbit de showcase',
    text: 'Gire ao redor do esportivo e escolha o seu no estoque logo abaixo.',
  },
]

export function CarExperience() {
  const sectionRef = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [copyIndex, setCopyIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReady(true)

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? false : 0.7,
        onUpdate: (self) => {
          progress.current = self.progress
          setPct(Math.round(self.progress * 100))
          const idx = [...stages].reverse().findIndex((s) => self.progress >= s.at)
          const next = idx === -1 ? 0 : stages.length - 1 - idx
          setCopyIndex(next)
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const stage = stages[copyIndex]

  return (
    <section className="car-experience" id="experiencia" ref={sectionRef}>
      <div className="car-experience-sticky">
        <div className="car-canvas-wrap">
          {ready ? (
            <Suspense fallback={<div className="car-loading">Preparando a Ferrari…</div>}>
              <ExperienceScene progress={progress} />
            </Suspense>
          ) : null}
          <div className="car-vignette" />
          <div className="car-frame" aria-hidden="true" />
        </div>

        <div className="container car-experience-ui">
          <div className="car-topbar">
            <p className="eyebrow">Experiência 3D</p>
            <span className="car-pct">{String(pct).padStart(2, '0')}%</span>
          </div>

          <div className="car-stage-copy" key={stage.title}>
            <h2>{stage.title}</h2>
            <p>{stage.text}</p>
          </div>

          <div className="car-progress" aria-hidden="true">
            {stages.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={i <= copyIndex ? 'is-active' : ''}
                aria-label={s.title}
              >
                <span />
                <small>{s.title}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
