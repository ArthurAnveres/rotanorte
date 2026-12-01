export type Vehicle = {
  id: string
  brand: string
  model: string
  version: string
  yearFab: number
  yearModel: number
  km: number
  price: number
  transmission: string
  fuel: string
  category: 'Carro' | 'Moto'
  body: string
  highlights: string[]
  features: string[]
  photos: string[]
  url: string
}

export { stock as vehicles } from './stock'

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const num = new Intl.NumberFormat('pt-BR')

export const formatPrice = (value: number) => brl.format(value)
export const formatKm = (km: number) => (km === 0 ? '0 km' : `${num.format(km)} km`)
export const formatYear = (car: Vehicle) => `${car.yearFab}/${car.yearModel}`
export const isZeroKm = (car: Vehicle) => car.km === 0
export const isElectric = (car: Vehicle) => /Elétrico/i.test(car.fuel)
export const carName = (car: Vehicle) => `${car.brand} ${car.model}`

export function whatsappLink(car?: Vehicle) {
  const text = car
    ? `Olá! Vi no site o ${carName(car)} ${car.version} ${formatYear(car)} por ${formatPrice(
        car.price,
      )} e quero mais informações.`
    : 'Olá! Vim pelo site da Rota Norte e quero mais informações.'
  return `https://wa.me/559294341600?text=${encodeURIComponent(text)}`
}

const featureGroups: { label: string; test: RegExp }[] = [
  { label: 'Segurança', test: /airbag|abs|estabilidade|tração|isofix|câmera|sensor|alarme|faixa|hold|freio|limitador|encosto|ponto cego|frenagem/i },
  { label: 'Tecnologia', test: /multimídia|carplay|android|bluetooth|usb|gps|indução|computador|chave presencial|start|wi-?fi|painel digital|partida/i },
  { label: 'Conforto', test: /ar |ar-|banco|direção|piloto|vidros|retrovisor|volante|controle|porta|teto|couro|desembaçador|limpador|insufilm|ajuste/i },
]

export function groupFeatures(features: string[]) {
  const groups = new Map<string, string[]>()
  for (const feature of features) {
    const group = featureGroups.find((g) => g.test.test(feature))?.label ?? 'Acabamento'
    groups.set(group, [...(groups.get(group) ?? []), feature])
  }
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
}

/** Parcela pela tabela Price — valor ilustrativo, não é proposta de crédito. */
export function monthlyPayment(principal: number, months: number, monthlyRate = 0.0189) {
  if (principal <= 0) return 0
  const f = Math.pow(1 + monthlyRate, months)
  return (principal * monthlyRate * f) / (f - 1)
}

export const phones = [
  { label: 'WhatsApp', value: '(92) 9434-1600', href: 'https://wa.me/559294341600' },
  { label: 'Telefone', value: '(92) 99395-0658', href: 'tel:+5592993950658' },
  { label: 'Telefone', value: '(92) 99133-0875', href: 'tel:+5592991330875' },
]

export const address = {
  street: 'Avenida Samaúma, Nº 435',
  neighborhood: 'Monte das Oliveiras',
  city: 'Manaus — AM',
  hours: 'Seg a Sex: 8h às 18h · Sáb: 8h às 16h',
}
