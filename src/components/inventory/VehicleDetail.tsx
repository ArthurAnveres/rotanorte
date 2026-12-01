import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import {
  carName,
  formatKm,
  formatPrice,
  formatYear,
  groupFeatures,
  isZeroKm,
  monthlyPayment,
  vehicles,
  whatsappLink,
  type Vehicle,
} from '../../data/vehicles'
import { useScrollLock } from '../../hooks/useSmoothScroll'
import { photoBars } from '../../data/stock'
import { VehicleBadges } from './VehicleCard'
import { Photo } from './Photo'
import {
  IconArrow,
  IconCalendar,
  IconCar,
  IconCheck,
  IconClose,
  IconExpand,
  IconExternal,
  IconFuel,
  IconGauge,
  IconGear,
  IconPhone,
  IconShield,
  IconWhatsApp,
} from './icons'

const TERMS = [24, 36, 48, 60]

type Props = {
  car: Vehicle
  initialPhoto?: number
  onClose: () => void
  onSelect: (car: Vehicle) => void
}

export function VehicleDetail({ car, initialPhoto = 0, onClose, onSelect }: Props) {
  const [photo, setPhoto] = useState(initialPhoto)
  const [lightbox, setLightbox] = useState(false)
  const [downPct, setDownPct] = useState(30)
  const [term, setTerm] = useState(48)
  const thumbs = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const total = car.photos.length

  useScrollLock(true)

  useEffect(() => {
    setPhoto(initialPhoto)
    panel.current?.scrollTo({ top: 0 })
  }, [car.id, initialPhoto])

  const go = (step: number) => setPhoto((p) => (p + step + total) % total)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(false)
        else onClose()
      }
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const active = thumbs.current?.children[photo] as HTMLElement | undefined
    active?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [photo])

  const down = Math.round((car.price * downPct) / 100)
  const parcel = monthlyPayment(car.price - down, term)
  const groups = groupFeatures(car.features)

  const similar = useMemo(
    () =>
      vehicles
        .filter((v) => v.id !== car.id && v.category === car.category)
        .map((v) => ({
          v,
          score:
            Math.abs(v.price - car.price) / car.price + (v.body === car.body ? 0 : 0.35) +
            (v.model === car.model ? 0.5 : 0),
        }))
        .sort((a, b) => a.score - b.score)
        .slice(0, 3)
        .map(({ v }) => v),
    [car],
  )

  const specs = [
    { icon: IconCalendar, label: 'Ano', value: formatYear(car) },
    { icon: IconGauge, label: 'Quilometragem', value: formatKm(car.km) },
    { icon: IconGear, label: 'Câmbio', value: car.transmission },
    { icon: IconFuel, label: 'Combustível', value: car.fuel },
    { icon: IconCar, label: 'Carroceria', value: car.body },
    { icon: IconShield, label: 'Condição', value: isZeroKm(car) ? 'Zero km' : 'Seminovo' },
  ]

  return createPortal(
    <div className="vdetail" role="dialog" aria-modal="true" aria-label={carName(car)}>
      <div className="vdetail-backdrop" onClick={onClose} />

      <div className="vdetail-shell" key={car.id}>
        <button type="button" className="vdetail-close" onClick={onClose} aria-label="Fechar">
          <IconClose />
        </button>

        <div className="vdetail-gallery">
          <div className="vdetail-stage">
            {car.photos.map((src, i) =>
              [photo, (photo + 1) % total, (photo - 1 + total) % total].includes(i) ? (
                <Photo
                  key={src}
                  src={src}
                  alt={`${carName(car)} — foto ${i + 1} de ${total}`}
                  className={i === photo ? 'is-active' : ''}
                  onClick={() => setLightbox(true)}
                />
              ) : null,
            )}
            <VehicleBadges car={car} />
            <button type="button" className="stage-nav is-prev" onClick={() => go(-1)} aria-label="Foto anterior">
              <IconArrow dir="left" />
            </button>
            <button type="button" className="stage-nav is-next" onClick={() => go(1)} aria-label="Próxima foto">
              <IconArrow />
            </button>
            <div className="stage-meta">
              <span>
                {String(photo + 1).padStart(2, '0')} <em>/ {String(total).padStart(2, '0')}</em>
              </span>
              <button type="button" onClick={() => setLightbox(true)}>
                <IconExpand width={15} height={15} /> Tela cheia
              </button>
            </div>
            <div className="stage-progress">
              <span style={{ transform: `scaleX(${(photo + 1) / total})` }} />
            </div>
          </div>

          <div className="vdetail-thumbs" ref={thumbs} data-lenis-prevent>
            {car.photos.map((src, i) => (
              <button
                type="button"
                key={src}
                className={i === photo ? 'is-active' : ''}
                onClick={() => setPhoto(i)}
                aria-label={`Ver foto ${i + 1}`}
              >
                <Photo src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div className="vdetail-panel" ref={panel} data-lenis-prevent>
          <header className="vdetail-head">
            <p className="vdetail-brand">
              {car.brand} · {car.body}
            </p>
            <h2>{car.model}</h2>
            <p className="vdetail-version">{car.version}</p>
          </header>

          <div className="vdetail-price">
            <div>
              <span>Preço à vista</span>
              <strong>{formatPrice(car.price)}</strong>
            </div>
            <a className="btn btn-brass" href={whatsappLink(car)} target="_blank" rel="noreferrer">
              <IconWhatsApp /> Negociar agora
            </a>
          </div>

          <section className="vdetail-block">
            <h3>Ficha rápida</h3>
            <ul className="vdetail-specs">
              {specs.map(({ icon: Icon, label, value }) => (
                <li key={label}>
                  <Icon />
                  <span>{label}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </section>

          <section className="vdetail-block vdetail-sim">
            <div className="sim-head">
              <h3>Simule sua parcela</h3>
              <span>Todos os bancos · até 60x</span>
            </div>
            <label className="sim-range">
              <span>
                Entrada <strong>{formatPrice(down)}</strong> <em>({downPct}%)</em>
              </span>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={downPct}
                onChange={(e) => setDownPct(Number(e.target.value))}
                style={{ '--fill': `${(downPct / 80) * 100}%` } as CSSProperties}
              />
            </label>
            <div className="sim-terms" role="radiogroup" aria-label="Prazo">
              {TERMS.map((t) => (
                <button
                  type="button"
                  key={t}
                  role="radio"
                  aria-checked={term === t}
                  className={term === t ? 'is-active' : ''}
                  onClick={() => setTerm(t)}
                >
                  {t}x
                </button>
              ))}
            </div>
            <div className="sim-result">
              <span>Parcela estimada</span>
              <strong>
                {term}x de {formatPrice(parcel)}
              </strong>
              <small>
                Simulação ilustrativa (1,89% a.m.), sujeita a análise de crédito. Aceitamos seu usado
                na troca e parcelamos a entrada em até 48x no cartão.
              </small>
            </div>
          </section>

          {car.highlights.length ? (
            <section className="vdetail-block">
              <h3>Procedência</h3>
              <ul className="vdetail-chips">
                {car.highlights.map((h) => (
                  <li key={h}>
                    <IconShield width={15} height={15} /> {h}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="vdetail-block">
            <h3>
              Itens e opcionais {car.features.length ? <em>{car.features.length}</em> : null}
            </h3>
            {groups.length ? (
              <div className="vdetail-features">
                {groups.map(([label, items]) => (
                  <div key={label}>
                    <p>{label}</p>
                    <ul>
                      {items.map((item) => (
                        <li key={item}>
                          <IconCheck width={14} height={14} /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="vdetail-empty">
                A ficha completa de opcionais deste veículo é enviada pelo nosso time no WhatsApp,
                junto com laudo e histórico de revisões.
              </p>
            )}
          </section>

          <div className="vdetail-ctas">
            <a className="btn btn-primary" href={whatsappLink(car)} target="_blank" rel="noreferrer">
              <IconWhatsApp /> Quero este
            </a>
            <a className="btn btn-ghost" href="tel:+5592993950658">
              <IconPhone /> Ligar
            </a>
            <a className="vdetail-source" href={car.url} target="_blank" rel="noreferrer">
              Anúncio original <IconExternal width={14} height={14} />
            </a>
          </div>

          {similar.length ? (
            <section className="vdetail-block">
              <h3>Você também pode gostar</h3>
              <div className="vdetail-similar">
                {similar.map((v) => (
                  <button type="button" key={v.id} onClick={() => onSelect(v)}>
                    <Photo src={v.photos[0]} alt="" loading="lazy" framed />
                    <span>
                      <strong>{carName(v)}</strong>
                      <em>
                        {formatYear(v)} · {formatKm(v.km)}
                      </em>
                      <b>{formatPrice(v.price)}</b>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {lightbox ? (
        <div className="vlightbox" onClick={() => setLightbox(false)}>
          <span
            className="vlightbox-frame"
            style={{ '--ratio': (4 / 3) * (1 - 2 * (photoBars[car.photos[photo]] ?? 0)) } as CSSProperties}
          >
            <Photo src={car.photos[photo]} alt={`${carName(car)} — foto ${photo + 1}`} />
          </span>
          <button
            type="button"
            className="stage-nav is-prev"
            onClick={(e) => {
              e.stopPropagation()
              go(-1)
            }}
            aria-label="Foto anterior"
          >
            <IconArrow dir="left" />
          </button>
          <button
            type="button"
            className="stage-nav is-next"
            onClick={(e) => {
              e.stopPropagation()
              go(1)
            }}
            aria-label="Próxima foto"
          >
            <IconArrow />
          </button>
          <span className="vlightbox-count">
            {photo + 1} / {total}
          </span>
          <button type="button" className="vdetail-close" aria-label="Fechar tela cheia">
            <IconClose />
          </button>
        </div>
      ) : null}
    </div>,
    document.body,
  )
}
