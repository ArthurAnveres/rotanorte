import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Hero.css'

gsap.registerPlugin(ScrollTrigger)

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-brand span', {
        yPercent: 110,
        duration: 1.15,
        stagger: 0.08,
      })
        .from(
          '.hero-kicker, .hero-copy p, .hero-actions, .hero-meta',
          {
            y: 28,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
          },
          '-=0.55',
        )
        .from(
          '.hero-scroll',
          {
            opacity: 0,
            y: 12,
            duration: 0.7,
          },
          '-=0.4',
        )

      gsap.to('.hero-road-line', {
        backgroundPositionY: '220%',
        duration: 2.8,
        repeat: -1,
        ease: 'none',
      })

      gsap.to('.hero-beam', {
        opacity: 0.85,
        scaleX: 1.08,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        stagger: 0.4,
      })

      gsap.to('.hero-star', {
        opacity: 0.15,
        duration: 1.8,
        yoyo: true,
        repeat: -1,
        stagger: {
          each: 0.12,
          from: 'random',
        },
        ease: 'sine.inOut',
      })

      gsap.to('.hero-visual', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="hero" id="topo" ref={root}>
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-sky" />
        <div className="hero-stars">
          {Array.from({ length: 28 }).map((_, i) => (
            <i
              key={i}
              className="hero-star"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${8 + ((i * 53) % 42)}%`,
                animationDelay: `${i * 0.08}s`,
              }}
            />
          ))}
        </div>
        <div className="hero-glow" />
        <div className="hero-beam hero-beam-left" />
        <div className="hero-beam hero-beam-right" />
        <div className="hero-horizon" />
        <div className="hero-canopy hero-canopy-left" />
        <div className="hero-canopy hero-canopy-right" />
        <div className="hero-road">
          <div className="hero-road-edge hero-road-edge-l" />
          <div className="hero-road-edge hero-road-edge-r" />
          <div className="hero-road-line" />
        </div>
        <div className="hero-fog" />
      </div>

      <div className="container hero-content">
        <p className="hero-kicker">Manaus · AM · Seminovos & 0 km</p>
        <h1 className="hero-brand" aria-label="Rota Norte">
          <span className="hero-brand-line">
            <span>Rota</span>
          </span>
          <span className="hero-brand-line">
            <span>Norte</span>
          </span>
        </h1>
        <div className="hero-copy">
          <p>
            Na rota dos seus sonhos — veículos selecionados, garantia de 1 ano e financiamento
            com quem entende Manaus.
          </p>
        </div>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#estoque">
            Ver estoque
          </a>
          <a className="btn btn-ghost" href="#experiencia">
            Ver o drift 3D
          </a>
        </div>
        <div className="hero-meta">
          <div>
            <strong>1 ano</strong>
            <span>de garantia</span>
          </div>
          <div>
            <strong>Todos</strong>
            <span>os bancos</span>
          </div>
          <div>
            <strong>Seg–Sáb</strong>
            <span>atendimento</span>
          </div>
        </div>
      </div>

      <div className="hero-scroll" aria-hidden="true">
        <span>Role para driftar</span>
        <i />
      </div>
    </section>
  )
}
