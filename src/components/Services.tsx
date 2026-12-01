import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Services.css'

gsap.registerPlugin(ScrollTrigger)

const items = [
  {
    title: 'Financiamento',
    text: 'BV, C6, Safra, Pan, Santander, Bradesco, Itaú e mais — a gente encontra a melhor condição.',
  },
  {
    title: 'Troca e avaliação',
    text: 'Avaliação transparente do seu usado, com proposta real e sem enrolação.',
  },
  {
    title: 'Garantia de 1 ano',
    text: 'Revisão, higienização e procedência conferida antes de entregar a chave.',
  },
  {
    title: 'Carta de crédito e FGTS',
    text: 'Orientação completa para usar o caminho certo na sua compra em Manaus.',
  },
]

export function Services() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.service-item', {
        y: 36,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section services" id="servicos" ref={root}>
      <div className="container services-grid">
        <div className="services-intro">
          <p className="eyebrow">Do sonho à chave</p>
          <h2 className="section-title">Negócio completo, sem surpresa</h2>
          <p className="section-lead">
            Compra, venda, troca e refinanciamento com atendimento próximo — na Rota Norte.
          </p>
          <a
            className="btn btn-primary"
            href="https://rotanorteveiculosam.com.br/Financiamento"
            target="_blank"
            rel="noreferrer"
          >
            Simular financiamento
          </a>
        </div>

        <div className="services-list">
          {items.map((item, index) => (
            <article key={item.title} className="service-item">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
