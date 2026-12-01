import { useEffect, useState } from 'react'
import './Header.css'

const links = [
  { href: '#experiencia', label: 'Experiência' },
  { href: '#estoque', label: 'Estoque' },
  { href: '#contato', label: 'Contato' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="container header-inner">
        <a href="#topo" className="brand" aria-label="Rota Norte Veículos">
          <img className="brand-logo" src={`${import.meta.env.BASE_URL}brand/logo-shield.png`} alt="" width={131} height={139} />
          <span className="brand-text">
            Rota Norte
            <small>Veículos · Manaus</small>
          </span>
        </a>

        <nav className="header-nav" aria-label="Principal">
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <a
            className="btn btn-brass header-cta-mobile"
            href="https://wa.me/559294341600"
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            Falar no WhatsApp
          </a>
        </nav>

        <a
          className="btn btn-brass header-cta"
          href="https://wa.me/559294341600"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>

        <button
          className="menu-toggle"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
