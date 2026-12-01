import './Footer.css'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-block">
          <div className="footer-brand">
            <img src={`${import.meta.env.BASE_URL}brand/logo-shield.png`} alt="" width={131} height={139} />
            <span>Rota Norte</span>
          </div>
          <p className="footer-note">Na rota dos seus sonhos sempre.</p>
        </div>

        <div>
          <p className="footer-label">Navegação</p>
          <ul>
            <li><a href="#experiencia">Experiência</a></li>
            <li><a href="#estoque">Estoque</a></li>
            <li><a href="#servicos">Serviços</a></li>
            <li><a href="#contato">Contato</a></li>
          </ul>
        </div>

        <div>
          <p className="footer-label">Loja</p>
          <ul>
            <li>Av. Samaúma, 435</li>
            <li>Monte das Oliveiras</li>
            <li>Manaus — AM</li>
            <li>
              <a href="https://wa.me/559294341600" target="_blank" rel="noreferrer">
                (92) 9434-1600
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Rota Norte Veículos</p>
        <p>Seg a Sex 8h–18h · Sáb 8h–16h</p>
      </div>
    </footer>
  )
}
