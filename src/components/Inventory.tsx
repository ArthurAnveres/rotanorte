import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  formatPrice,
  isElectric,
  isZeroKm,
  vehicles,
  type Vehicle,
} from '../data/vehicles'
import { VehicleCard } from './inventory/VehicleCard'
import { VehicleDetail } from './inventory/VehicleDetail'
import { CompareModal, CompareTray } from './inventory/Compare'
import { Spotlight } from './inventory/Spotlight'
import { IconClose, IconGrid, IconList, IconSearch } from './inventory/icons'
import './Inventory.css'

gsap.registerPlugin(ScrollTrigger)

const segments: { label: string; test: (car: Vehicle) => boolean }[] = [
  { label: 'Todos', test: () => true },
  { label: '0 km', test: isZeroKm },
  { label: 'Seminovos', test: (c) => !isZeroKm(c) },
  { label: 'Elétricos', test: isElectric },
  { label: 'SUVs', test: (c) => c.body === 'SUV' },
  { label: 'Picapes', test: (c) => c.body === 'Picape' },
  { label: 'Hatch & Sedã', test: (c) => c.body === 'Hatch' || c.body === 'Sedã' || c.body === 'Minivan' },
  { label: 'Motos', test: (c) => c.category === 'Moto' },
]

const sorts = {
  destaque: { label: 'Destaques', fn: (a: Vehicle, b: Vehicle) => b.photos.length + b.features.length - (a.photos.length + a.features.length) },
  'preco-asc': { label: 'Menor preço', fn: (a: Vehicle, b: Vehicle) => a.price - b.price },
  'preco-desc': { label: 'Maior preço', fn: (a: Vehicle, b: Vehicle) => b.price - a.price },
  ano: { label: 'Mais novos', fn: (a: Vehicle, b: Vehicle) => b.yearModel - a.yearModel || a.km - b.km },
  km: { label: 'Menor km', fn: (a: Vehicle, b: Vehicle) => a.km - b.km },
} as const

type SortKey = keyof typeof sorts

const PAGE = 9
const priceCeil = Math.ceil(Math.max(...vehicles.map((v) => v.price)) / 10000) * 10000
const priceFloor = Math.min(...vehicles.map((v) => v.price))
const brands = [...new Set(vehicles.map((v) => v.brand))].sort()
const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Inventory() {
  const root = useRef<HTMLElement>(null)
  const [query, setQuery] = useState('')
  const [segment, setSegment] = useState('Todos')
  const [brand, setBrand] = useState('Todas')
  const [sort, setSort] = useState<SortKey>('destaque')
  const [maxPrice, setMaxPrice] = useState(priceCeil)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [limit, setLimit] = useState(PAGE)
  const [detail, setDetail] = useState<{ car: Vehicle; photo: number } | null>(null)
  const [compare, setCompare] = useState<Vehicle[]>([])
  const [comparing, setComparing] = useState(false)
  const deferredQuery = useDeferredValue(query)

  const results = useMemo(() => {
    const seg = segments.find((s) => s.label === segment)!
    const q = normalize(deferredQuery.trim())
    return vehicles
      .filter(seg.test)
      .filter((c) => brand === 'Todas' || c.brand === brand)
      .filter((c) => c.price <= maxPrice)
      .filter((c) =>
        q ? normalize(`${c.brand} ${c.model} ${c.version} ${c.body} ${c.fuel} ${c.yearModel}`).includes(q) : true,
      )
      .sort(sorts[sort].fn)
  }, [segment, brand, maxPrice, deferredQuery, sort])

  const counts = useMemo(
    () => Object.fromEntries(segments.map((s) => [s.label, vehicles.filter(s.test).length])),
    [],
  )

  const stats = [
    { value: vehicles.length, label: 'veículos no pátio' },
    { value: counts['0 km'], label: 'zero quilômetro' },
    { value: counts['Elétricos'], label: 'elétricos e híbridos' },
    { value: vehicles.reduce((n, v) => n + v.photos.length, 0), label: 'fotos reais' },
  ]

  const filtersActive =
    segment !== 'Todos' || brand !== 'Todas' || maxPrice < priceCeil || query.trim() !== ''

  const reset = () => {
    setSegment('Todos')
    setBrand('Todas')
    setMaxPrice(priceCeil)
    setQuery('')
  }

  useEffect(() => setLimit(PAGE), [segment, brand, maxPrice, deferredQuery, sort])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.inventory-head > *, .inventory-stats li', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 78%' },
      })
      gsap.from('.spotlight', {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.spotlight', start: 'top 85%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    ScrollTrigger.refresh()
  }, [results.length, limit, view])

  const toggleCompare = (car: Vehicle) =>
    setCompare((list) =>
      list.some((c) => c.id === car.id)
        ? list.filter((c) => c.id !== car.id)
        : list.length >= 3
          ? list
          : [...list, car],
    )

  const open = (car: Vehicle, photo = 0) => {
    setComparing(false)
    setDetail({ car, photo })
  }

  const visible = results.slice(0, limit)

  return (
    <section className="section inventory" id="estoque" ref={root}>
      <div className="container">
        <div className="inventory-head">
          <div>
            <p className="eyebrow">Estoque ao vivo</p>
            <h2 className="section-title">Pronto para a próxima rota</h2>
          </div>
          <p className="section-lead">
            Todos os veículos com fotos reais do nosso pátio em Monte das Oliveiras. Deslize ou passe
            o mouse nas fotos para ver outros ângulos, abra a ficha completa ou compare até três
            lado a lado.
          </p>
        </div>

        <ul className="inventory-stats">
          {stats.map((s) => (
            <li key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>

        <Spotlight onOpen={open} />

        <div className="inventory-toolbar">
          <label className="inv-search">
            <IconSearch />
            <input
              type="search"
              placeholder="Buscar modelo, marca, versão…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar no estoque"
            />
          </label>

          <label className="inv-select">
            <span>Marca</span>
            <select value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option>Todas</option>
              {brands.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>

          <label className="inv-select">
            <span>Ordenar</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              {Object.entries(sorts).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="inv-price">
            <span>
              Até <strong>{maxPrice >= priceCeil ? 'qualquer valor' : formatPrice(maxPrice)}</strong>
            </span>
            <input
              type="range"
              min={Math.floor(priceFloor / 10000) * 10000 + 10000}
              max={priceCeil}
              step={10000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="Preço máximo"
            />
          </label>

          <div className="inv-view" role="group" aria-label="Modo de visualização">
            <button
              type="button"
              className={view === 'grid' ? 'is-active' : ''}
              onClick={() => setView('grid')}
              aria-label="Grade"
            >
              <IconGrid />
            </button>
            <button
              type="button"
              className={view === 'list' ? 'is-active' : ''}
              onClick={() => setView('list')}
              aria-label="Lista"
            >
              <IconList />
            </button>
          </div>
        </div>

        <div className="inventory-segments" role="tablist" aria-label="Categorias">
          {segments.map((s) => (
            <button
              key={s.label}
              type="button"
              role="tab"
              aria-selected={segment === s.label}
              className={segment === s.label ? 'is-active' : ''}
              onClick={() => setSegment(s.label)}
              disabled={!counts[s.label]}
            >
              {s.label}
              <span>{counts[s.label]}</span>
            </button>
          ))}
        </div>

        <div className="inventory-summary">
          <p>
            <strong>{results.length}</strong> {results.length === 1 ? 'veículo encontrado' : 'veículos encontrados'}
          </p>
          {filtersActive ? (
            <button type="button" onClick={reset}>
              <IconClose width={14} height={14} /> Limpar filtros
            </button>
          ) : null}
        </div>

        {visible.length ? (
          <div className={`vehicle-grid is-${view}`} key={`${segment}-${brand}-${sort}-${view}`}>
            {visible.map((car, index) => (
              <VehicleCard
                key={car.id}
                car={car}
                view={view}
                index={index}
                compared={compare.some((c) => c.id === car.id)}
                compareDisabled={compare.length >= 3}
                onOpen={open}
                onToggleCompare={toggleCompare}
              />
            ))}
          </div>
        ) : (
          <div className="inventory-empty">
            <p>Nenhum veículo com esses filtros agora.</p>
            <span>Nosso estoque gira rápido — chame no WhatsApp que buscamos para você.</span>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Ver todo o estoque
            </button>
          </div>
        )}

        {results.length > limit ? (
          <div className="inventory-more">
            <button type="button" className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>
              Carregar mais <span>{results.length - limit} restantes</span>
            </button>
          </div>
        ) : null}

        <p className="inventory-note">
          * Parcela estimada com 20% de entrada em 60x a 1,89% a.m. Valores ilustrativos, sujeitos a
          análise de crédito. Fotos e preços sincronizados com o estoque oficial da loja.
        </p>
      </div>

      <CompareTray
        cars={compare}
        onRemove={toggleCompare}
        onClear={() => setCompare([])}
        onCompare={() => setComparing(true)}
      />

      {comparing ? (
        <CompareModal cars={compare} onClose={() => setComparing(false)} onOpen={(car) => open(car)} />
      ) : null}

      {detail ? (
        <VehicleDetail
          car={detail.car}
          initialPhoto={detail.photo}
          onClose={() => setDetail(null)}
          onSelect={(car) => setDetail({ car, photo: 0 })}
        />
      ) : null}
    </section>
  )
}
