import './Brands.css'

const brands = [
  'BYD',
  'Chevrolet',
  'Fiat',
  'Ford',
  'Honda',
  'Hyundai',
  'Nissan',
  'Renault',
  'Toyota',
  'Volkswagen',
]

export function Brands() {
  const loop = [...brands, ...brands]

  return (
    <section className="brands" aria-label="Marcas disponíveis">
      <div className="brands-track">
        {loop.map((brand, i) => (
          <span key={`${brand}-${i}`}>{brand}</span>
        ))}
      </div>
    </section>
  )
}
