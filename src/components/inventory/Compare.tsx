import { useEffect, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import {
  carName,
  formatKm,
  formatPrice,
  formatYear,
  monthlyPayment,
  whatsappLink,
  type Vehicle,
} from '../../data/vehicles'
import { useScrollLock } from '../../hooks/useSmoothScroll'
import { IconClose, IconCompare, IconWhatsApp } from './icons'
import { Photo } from './Photo'

type TrayProps = {
  cars: Vehicle[]
  onRemove: (car: Vehicle) => void
  onClear: () => void
  onCompare: () => void
}

export function CompareTray({ cars, onRemove, onClear, onCompare }: TrayProps) {
  return createPortal(
    <div className={`compare-tray ${cars.length ? 'is-visible' : ''}`} aria-hidden={!cars.length}>
      <div className="compare-slots">
        {[0, 1, 2].map((slot) => {
          const car = cars[slot]
          return car ? (
            <button
              type="button"
              key={car.id}
              className="compare-slot"
              onClick={() => onRemove(car)}
              title={`Remover ${carName(car)}`}
            >
              <Photo src={car.photos[0]} alt="" framed />
              <span>{car.model}</span>
              <IconClose width={12} height={12} />
            </button>
          ) : (
            <span key={slot} className="compare-slot is-empty">
              +
            </span>
          )
        })}
      </div>
      <button type="button" className="compare-clear" onClick={onClear}>
        Limpar
      </button>
      <button type="button" className="btn btn-brass compare-go" disabled={cars.length < 2} onClick={onCompare}>
        <IconCompare /> {cars.length < 2 ? 'Escolha mais 1' : `Comparar ${cars.length}`}
      </button>
    </div>,
    document.body,
  )
}

type Row = {
  label: string
  value: (car: Vehicle) => string
  best?: (cars: Vehicle[]) => string | undefined
}

const pick = (cars: Vehicle[], score: (c: Vehicle) => number) => {
  const sorted = [...cars].sort((a, b) => score(a) - score(b))
  return score(sorted[0]) === score(sorted[1]) ? undefined : sorted[0].id
}

const rows: Row[] = [
  { label: 'Preço', value: (c) => formatPrice(c.price), best: (cs) => pick(cs, (c) => c.price) },
  {
    label: 'Parcela (20% + 60x)',
    value: (c) => formatPrice(monthlyPayment(c.price * 0.8, 60)),
    best: (cs) => pick(cs, (c) => c.price),
  },
  { label: 'Ano', value: formatYear, best: (cs) => pick(cs, (c) => -c.yearModel * 10 - c.yearFab / 1e4) },
  { label: 'Quilometragem', value: (c) => formatKm(c.km), best: (cs) => pick(cs, (c) => c.km) },
  { label: 'Câmbio', value: (c) => c.transmission },
  { label: 'Combustível', value: (c) => c.fuel },
  { label: 'Carroceria', value: (c) => c.body },
  { label: 'Versão', value: (c) => c.version },
  {
    label: 'Opcionais listados',
    value: (c) => (c.features.length ? String(c.features.length) : 'Sob consulta'),
    best: (cs) => (cs.some((c) => c.features.length) ? pick(cs, (c) => -c.features.length) : undefined),
  },
  { label: 'Procedência', value: (c) => (c.highlights.length ? c.highlights.join(' · ') : 'Sob consulta') },
  { label: 'Fotos', value: (c) => String(c.photos.length), best: (cs) => pick(cs, (c) => -c.photos.length) },
]

type ModalProps = {
  cars: Vehicle[]
  onClose: () => void
  onOpen: (car: Vehicle) => void
}

export function CompareModal({ cars, onClose, onOpen }: ModalProps) {
  useScrollLock(true)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="vcompare" role="dialog" aria-modal="true" aria-label="Comparar veículos">
      <div className="vdetail-backdrop" onClick={onClose} />
      <div className="vcompare-shell" data-lenis-prevent>
        <button type="button" className="vdetail-close" onClick={onClose} aria-label="Fechar">
          <IconClose />
        </button>
        <p className="eyebrow">Lado a lado</p>
        <h2>Comparar veículos</h2>

        <div className="vcompare-table" style={{ '--cols': cars.length } as CSSProperties}>
          <div className="vcompare-row vcompare-cars">
            <span />
            {cars.map((car) => (
              <div key={car.id} className="vcompare-car">
                <Photo src={car.photos[0]} alt={carName(car)} framed />
                <p>{car.brand}</p>
                <strong>{car.model}</strong>
                <button type="button" onClick={() => onOpen(car)}>
                  Ver detalhes e fotos
                </button>
              </div>
            ))}
          </div>

          {rows.map((row) => {
            const best = row.best?.(cars)
            return (
              <div className="vcompare-row" key={row.label}>
                <span className="vcompare-label">{row.label}</span>
                {cars.map((car) => (
                  <span key={car.id} className={best === car.id ? 'is-best' : ''}>
                    {row.value(car)}
                  </span>
                ))}
              </div>
            )
          })}

          <div className="vcompare-row vcompare-actions">
            <span />
            {cars.map((car) => (
              <a key={car.id} className="btn btn-brass" href={whatsappLink(car)} target="_blank" rel="noreferrer">
                <IconWhatsApp /> Negociar
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
