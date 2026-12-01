import { address, phones } from '../data/vehicles'
import './Contact.css'

export function Contact() {
  return (
    <section className="section contact" id="contato">
      <div className="container contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Visite a loja</p>
          <h2 className="section-title">Manaus te espera na Rota Norte</h2>
          <p className="section-lead">
            {address.street}
            <br />
            {address.neighborhood} · {address.city}
          </p>
          <p className="contact-hours">{address.hours}</p>

          <div className="contact-phones">
            {phones.map((phone) => (
              <a key={phone.value} href={phone.href} target="_blank" rel="noreferrer">
                <small>{phone.label}</small>
                <strong>{phone.value}</strong>
              </a>
            ))}
          </div>

          <div className="contact-actions">
            <a
              className="btn btn-brass"
              href="https://wa.me/559294341600"
              target="_blank"
              rel="noreferrer"
            >
              Falar no WhatsApp
            </a>
            <a
              className="btn btn-ghost"
              href="https://www.google.com/maps/search/?api=1&query=Avenida+Samauma+435+Monte+das+Oliveiras+Manaus"
              target="_blank"
              rel="noreferrer"
            >
              Abrir no mapa
            </a>
          </div>
        </div>

        <div className="contact-map">
          <iframe
            title="Mapa Rota Norte Veículos"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://maps.google.com/maps?q=Avenida%20Samauma%20435%20Monte%20das%20Oliveiras%20Manaus&t=&z=15&ie=UTF8&iwloc=&output=embed"
          />
          <div className="contact-map-card">
            <strong>Rota Norte Veículos</strong>
            <span>Av. Samaúma, 435</span>
          </div>
        </div>
      </div>
    </section>
  )
}
