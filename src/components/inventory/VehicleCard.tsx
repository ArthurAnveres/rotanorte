import { useRef, useState, type CSSProperties, type PointerEvent, type TouchEvent } from 'react'
import {
  formatKm,
  formatPrice,
  formatYear,
  isElectric,
  isZeroKm,
  monthlyPayment,
  whatsappLink,
  type Vehicle,
} from '../../data/vehicles'
import {
  IconCalendar,
  IconCamera,
  IconCheck,
  IconCompare,
  IconFuel,
  IconGauge,
  IconGear,
  IconWhatsApp,
} from './icons'
import { Photo } from './Photo'

const SCRUB_FRAMES = 6

type Props = {
  car: Vehicle
  view: 'grid' | 'list'
  index: number
  compared: boolean
  compareDisabled: boolean
  onOpen: (car: Vehicle, photo?: number) => void
  onToggleCompare: (car: Vehicle) => void
}

export function VehicleBadges({ car }: { car: Vehicle }) {
  const badges: string[] = []
  if (isZeroKm(car)) badges.push('0 km')
  if (isElectric(car)) badges.push('Elétrico')
  if (car.highlights.includes('Único Dono')) badges.push('Único dono')
  if (car.highlights.includes('Garantia de Fábrica') && !isZeroKm(car)) badges.push('Garantia de fábrica')
  if (!badges.length) return null
  return (
    <div className="vcard-badges">
      {badges.slice(0, 2).map((badge) => (
        <span key={badge} className={badge === 'Elétrico' ? 'is-electric' : ''}>
          {badge}
        </span>
      ))}
    </div>
  )
}

export function VehicleCard({
  car,
  view,
  index,
  compared,
  compareDisabled,
  onOpen,
  onToggleCompare,
}: Props) {
  const frames = car.photos.slice(0, SCRUB_FRAMES)
  const [frame, setFrame] = useState(0)
  const [warm, setWarm] = useState(false)
  const touchX = useRef<number | null>(null)
  const parcel = monthlyPayment(car.price * 0.8, 60)
  const rendered = warm ? frames : frames.slice(0, 1)

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / rect.width
    setFrame(Math.min(frames.length - 1, Math.max(0, Math.floor(ratio * frames.length))))
  }

  const swipeEnd = (event: TouchEvent) => {
    if (touchX.current === null) return
    const delta = event.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(delta) < 30) return
    setFrame((f) => (f + (delta < 0 ? 1 : -1) + frames.length) % frames.length)
  }

  return (
    <article
      className={`vcard vcard--${view} ${compared ? 'is-compared' : ''}`}
      style={{ '--i': index % 9 } as CSSProperties}
    >
      <div
        className="vcard-media"
        role="button"
        tabIndex={0}
        aria-label={`Ver detalhes do ${car.brand} ${car.model}`}
        onPointerEnter={() => setWarm(true)}
        onPointerMove={scrub}
        onPointerLeave={() => setFrame(0)}
        onTouchStart={(e) => {
          setWarm(true)
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={swipeEnd}
        onClick={() => onOpen(car, frame)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(car, frame)
          }
        }}
      >
        {rendered.map((src, i) => (
          <Photo
            key={src}
            src={src}
            alt={i === 0 ? `${car.brand} ${car.model} ${car.version}` : ''}
            loading={i === 0 && index < 3 ? 'eager' : 'lazy'}
            className={i === frame ? 'is-active' : ''}
          />
        ))}
        <div className="vcard-shade" />
        <VehicleBadges car={car} />
        <span className="vcard-count">
          <IconCamera width={14} height={14} /> {car.photos.length}
        </span>
        {frames.length > 1 ? (
          <div className="vcard-segments" aria-hidden="true">
            {frames.map((src, i) => (
              <span key={src} className={i === frame ? 'is-active' : ''} />
            ))}
          </div>
        ) : null}
        <span className="vcard-peek">Ver detalhes</span>
      </div>

      <div className="vcard-body">
        <div className="vcard-head">
          <div>
            <p className="vcard-brand">
              {car.brand} <span>· {car.body}</span>
            </p>
            <h3>{car.model}</h3>
            <p className="vcard-version">{car.version}</p>
          </div>
          <button
            type="button"
            className={`vcard-compare ${compared ? 'is-on' : ''}`}
            onClick={() => onToggleCompare(car)}
            disabled={compareDisabled && !compared}
            aria-pressed={compared}
            title={compareDisabled && !compared ? 'Máximo de 3 veículos' : 'Comparar'}
          >
            {compared ? <IconCheck width={15} height={15} /> : <IconCompare width={15} height={15} />}
            <span>{compared ? 'Comparando' : 'Comparar'}</span>
          </button>
        </div>

        <ul className="vcard-specs">
          <li>
            <IconCalendar width={15} height={15} /> {formatYear(car)}
          </li>
          <li>
            <IconGauge width={15} height={15} /> {formatKm(car.km)}
          </li>
          <li>
            <IconGear width={15} height={15} /> {car.transmission}
          </li>
          <li>
            <IconFuel width={15} height={15} /> {car.fuel}
          </li>
        </ul>

        {view === 'list' ? (
          <ul className="vcard-extras">
            {[...car.highlights, ...car.features].slice(0, 6).map((item) => (
              <li key={item}>{item}</li>
            ))}
            <li className="is-more">
              {car.features.length + car.highlights.length > 6
                ? `+${car.features.length + car.highlights.length - 6} itens na ficha`
                : `${car.photos.length} fotos · ficha no WhatsApp`}
            </li>
          </ul>
        ) : null}

        <div className="vcard-foot">
          <div className="vcard-price">
            <strong>{formatPrice(car.price)}</strong>
            <span>
              ou entrada + 60x de {formatPrice(parcel)}
              <sup>*</sup>
            </span>
          </div>
          <div className="vcard-actions">
            <a
              className="vcard-wa"
              href={whatsappLink(car)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Negociar ${car.model} no WhatsApp`}
            >
              <IconWhatsApp width={18} height={18} />
            </a>
            <button type="button" className="vcard-open" onClick={() => onOpen(car)}>
              Detalhes
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
