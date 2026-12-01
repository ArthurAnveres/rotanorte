import './PromiseBand.css'

export function PromiseBand() {
  return (
    <section className="promise" aria-labelledby="promise-title">
      <div className="container promise-inner">
        <div>
          <p className="eyebrow">A promessa da rota</p>
          <h2 id="promise-title">Confiança que faz o cliente voltar</h2>
        </div>
        <p>
          Carro revisado, combinado cumprido e atendimento humano. É por isso que quem compra na
          Rota Norte costuma voltar — e indicar.
        </p>
        <a className="btn btn-brass" href="https://wa.me/559294341600" target="_blank" rel="noreferrer">
          Quero meu próximo carro
        </a>
      </div>
    </section>
  )
}
