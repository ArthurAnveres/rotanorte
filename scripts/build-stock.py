"""Gera src/data/stock.ts a partir de scripts/stock-raw.json (extraído do site original)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
raw = json.loads((ROOT / 'scripts' / 'stock-raw.json').read_text())

BRANDS = ['BYD', 'CHEVROLET', 'FIAT', 'FORD', 'HONDA', 'HYUNDAI', 'MINI', 'NISSAN',
          'RENAULT', 'TOYOTA', 'VOLKSWAGEN', 'YAMAHA']
BRAND_LABEL = {'BYD': 'BYD', 'MINI': 'MINI'}
MOTOS = {'CG 160 FAN', 'RAY ZR HYBRID CONNECTED', 'XTZ 150 CROSSER S FLEX'}
BODY = {
    'DOLPHIN MINI': 'Hatch', 'MONTANA': 'Picape', 'S10': 'Picape', 'SPARK EUV': 'SUV',
    'SPIN': 'Minivan', 'TRACKER': 'SUV', 'MOBI': 'Hatch', 'KA': 'Hatch', 'FIT': 'Hatch',
    'HR-V': 'SUV', 'HB20': 'Hatch', 'HB20S': 'Sedã', 'COUNTRYMAN': 'SUV', 'KICKS PLAY': 'SUV',
    'VERSA': 'Sedã', 'KWID': 'Hatch', 'OROCH': 'Picape', 'COROLLA': 'Sedã', 'VIRTUS': 'Sedã',
    'VOYAGE': 'Sedã', 'PRISMA': 'Sedã',
}
SMALL = {'DE', 'DO', 'DA', 'E'}
KEEP_UPPER = {'RS', 'LS', 'CD', '4X4', '4X2', 'CVT', 'TSI', 'TGDI', 'VVT-IE', 'XEI', 'EX', 'SE',
              'GS', 'EUV', 'DI', 'I-VTEC', 'MPFI', 'MPI', 'SCE', 'KW', 'ALL4', 'LT', 'HR-V',
              'HB20', 'HB20S', 'CG', 'XTZ', 'ZR', 'R', 'TI-VCT', 'PRO', 'S'}


def nice(text: str) -> str:
    words = []
    for w in text.split():
        if w in KEEP_UPPER or re.match(r'^[\d.,]+[A-Z]?$', w) or re.match(r'^\d+V$', w):
            words.append(w.replace('KW', 'kW'))
        elif w in SMALL:
            words.append(w.lower())
        else:
            words.append(w.capitalize())
    return ' '.join(words)


FIXES = {'4X4': '4x4', '4X2': '4x2', 'Like.': 'Like', 'I-VTEC': 'i-VTEC', 'Twinpower': 'TwinPower',
         'XEI': 'XEi', 'VVT-IE': 'VVT-iE', 'Totalflex': 'TotalFlex', 'Flexstart': 'FlexStart',
         'Xtronic': 'Xtronic', ' PRO ': ' Pro '}


def polish(text: str) -> str:
    for a, b in FIXES.items():
        text = text.replace(a, b)
    return text


def to_int(s: str) -> int:
    return int(re.sub(r'\D', '', s or '0') or 0)


vehicles = []
for item in raw:
    if not item.get('photos') or not item.get('price'):
        continue
    head = item['title']
    brand = next(b for b in BRANDS if head.startswith(b))
    rest = head[len(brand):].strip()
    # título vem como "MODELOVERSÃO ANO" (sem espaço entre modelo e versão)
    rest = re.sub(r'\s\d{4}$', '', rest)
    model = next((m for m in sorted(list(BODY) + list(MOTOS), key=len, reverse=True)
                  if rest.startswith(m)), rest)
    version = rest[len(model):].strip()
    specs = item['specs']
    year_fab, year_model = (specs.get('Ano', '0/0').split('/') + ['0'])[:2]
    category = 'Moto' if model in MOTOS else 'Carro'
    body = 'Moto' if category == 'Moto' else BODY.get(model, 'Carro')
    fuel = specs.get('Combustível', '')
    if brand == 'MINI':
        fuel = 'Gasolina'
    vehicles.append({
        'id': item['id'],
        'brand': BRAND_LABEL.get(brand, brand.capitalize()),
        'model': nice(model) if model not in ('HR-V', 'S10') else model,
        'version': polish(nice(version)) if version else (
            'Motocicleta' if category == 'Moto' else ''),
        'yearFab': int(year_fab),
        'yearModel': int(year_model),
        'km': to_int(specs.get('Km')),
        'price': to_int(item['price']) // 100,
        'transmission': specs.get('Câmbio', ''),
        'fuel': fuel,
        'category': category,
        'body': body,
        'highlights': item.get('highlights', []),
        'features': item.get('features', []),
        'photos': item['photos'],
        'url': item['url'],
    })

bars_file = ROOT / 'scripts' / 'bars.json'
bars = json.loads(bars_file.read_text()) if bars_file.exists() else {}
photo_bars = {u: bars[u] for v in vehicles for u in v['photos'] if bars.get(u)}

out = ROOT / 'src' / 'data' / 'stock.ts'
out.write_text(
    "// Gerado por scripts/build-stock.py a partir do estoque público da Rota Norte.\n"
    "import type { Vehicle } from './vehicles'\n\n"
    f"export const stock: Vehicle[] = {json.dumps(vehicles, ensure_ascii=False, indent=2)}\n\n"
    "/** Fração da largura ocupada por cada borda branca lateral da foto (scripts/measure-bars.py). */\n"
    f"export const photoBars: Record<string, number> = {json.dumps(photo_bars, indent=2)}\n"
)
print(len(vehicles), 'veículos ->', out)
