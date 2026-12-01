import './Testimonials.css'

export function Testimonials() {
  return (
    <section className="section testimonials" id="depoimentos">
      <div className="container">
        <div className="testimonials-head">
          <p className="eyebrow">Quem já comprou</p>
          <h2 className="section-title">Histórias reais da loja</h2>
        </div>

        <figure className="testimonial">
          <blockquote>
            “Essa já é a segunda vez que compro meu carro nessa loja, e mais uma vez fui muito bem
            atendido. O carro veio revisado, higienizado e em ótimo estado, exatamente como
            combinado.”
          </blockquote>
          <figcaption>
            <img
              src="https://static.autocerto.com/DepoimentosCliente/4783/1.jpg"
              alt="Narlison Lira"
              loading="lazy"
            />
            <div>
              <strong>Narlison Lira</strong>
              <span>Cliente recorrente · Manaus</span>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
