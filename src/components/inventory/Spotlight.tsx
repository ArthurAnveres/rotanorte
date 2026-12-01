import { useEffect, useState } from 'react'
import {
  formatKm,
  formatPrice,
  formatYear,
  vehicles,
  whatsappLink,
  type Vehicle,
} from '../../data/vehicles'
import { VehicleBadges } from './VehicleCard'
import { IconArrow, IconCalendar, IconFuel, IconGauge, IconGear, IconWhatsApp } from './icons'
import { Photo } from './Photo'

const PICKS = ['5158078', '5790336', '5804823', '5623409', '5787512']
const ANGLES = 5
const FRAME_MS = 2600

const picks = PICKS.map((id) => vehicles.find((v) => v.id === id)).filter(Boolean) as Vehicle[]

export function Spotlight({ onOpen }: { onOpen: (car: Vehicle, photo?: number) => void }) {
  const [active, setActive] = useState(0)
  const [angle, setAngle] = useState(0)
  const [paused, setPaused] = useState(false)
  const car = picks[active]
  const angles = car.photos.slice(0, ANGLES)

  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => {
      if (angle + 1 < angles.length) setAngle(angle + 1)
      else {
        setAngle(0)
        setActive((a) => (a + 1) % picks.length)
      }
    }, FRAME_MS)
    return () => window.clearTimeout(timer)
  }, [angle, active, paused, angles.length])

  const select = (index: number) => {
    setActive(index)
    setAngle(0)
  }

  return (
    <div
      className="spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="spotlight-stage" key={car.id}>
        {angles.map((src, i) => (
          <Photo
            key={src}
            src={src}
            alt={i === 0 ? `${car.brand} ${car.model}` : ''}
            className={`spotlight-photo ${i === angle ? 'is-active' : ''}`}
            onClick={() => onOpen(car, angle)}
          />
        ))}
        <div className="spotlight-shade" />
        <VehicleBadges car={car} />
        <div className="spotlight-angles" role="tablist" aria-label="Ângulos">
          {angles.map((src, i) => (
            <button
              type="button"
              key={src}
              className={i === angle ? 'is-active' : ''}
              onClick={() => setAngle(i)}
              aria-label={`Ângulo ${i + 1}`}
            >
              <Photo src={src} alt="" loading="lazy" />
              <span
                className="spotlight-timer"
                style={{
                  animationDuration: `${FRAME_MS}ms`,
                  animationPlayState: paused ? 'paused' : 'running',
                }}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="spotlight-info">
        <p className="eyebrow">Vitrine da semana</p>
        <p className="spotlight-brand">{car.brand}</p>
        <h3>{car.model}</h3>
        <p className="spotlight-version">{car.version}</p>

        <ul className="spotlight-specs">
          <li>
            <IconCalendar /> <span>Ano</span> {formatYear(car)}
          </li>
          <li>
            <IconGauge /> <span>Km</span> {formatKm(car.km)}
          </li>
          <li>
            <IconGear /> <span>Câmbio</span> {car.transmission}
          </li>
          <li>
            <IconFuel /> <span>Motor</span> {car.fuel}
          </li>
        </ul>

        <div className="spotlight-price">
          <span>À vista</span>
          <strong>{formatPrice(car.price)}</strong>
        </div>

        <div className="spotlight-actions">
          <button type="button" className="btn btn-primary" onClick={() => onOpen(car)}>
            Ver {car.photos.length} fotos <IconArrow />
          </button>
          <a className="btn btn-ghost" href={whatsappLink(car)} target="_blank" rel="noreferrer">
            <IconWhatsApp /> Negociar
          </a>
        </div>

        <div className="spotlight-picks">
          {picks.map((pick, i) => (
            <button
              type="button"
              key={pick.id}
              className={i === active ? 'is-active' : ''}
              onClick={() => select(i)}
            >
              <span>{String(i + 1).padStart(2, '0')}</span>
              {pick.model}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
