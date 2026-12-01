"""Mede as faixas brancas laterais (pillarbox) de cada foto e salva em scripts/bars.json.

As fotos do AutoCerto chegam em 4:3 com o conteúdo real centralizado e bordas brancas.
O valor salvo é a fração da largura ocupada por cada borda (0 a 0.5).
"""
import io
import json
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
raw = json.loads((ROOT / 'scripts' / 'stock-raw.json').read_text())
out_file = ROOT / 'scripts' / 'bars.json'
cache = json.loads(out_file.read_text()) if out_file.exists() else {}


def is_blank(im, x, h):
    step = max(1, h // 60)
    values = [sum(im.getpixel((x, y))) / 3 for y in range(0, h, step)]
    return min(values) > 225


def measure(url):
    data = urllib.request.urlopen(url, timeout=30).read()
    im = Image.open(io.BytesIO(data)).convert('RGB')
    im.thumbnail((480, 480))
    w, h = im.size
    left = 0
    while left < w // 2 and is_blank(im, left, h):
        left += 1
    right = 0
    while right < w // 2 and is_blank(im, w - 1 - right, h):
        right += 1
    bar = min(left, right) / w
    return url, round(bar + 0.004, 4) if bar > 0.01 else 0


urls = [u for item in raw for u in item.get('photos', []) if u not in cache]
with ThreadPoolExecutor(16) as pool:
    for url, bar in pool.map(measure, urls):
        cache[url] = bar

out_file.write_text(json.dumps(cache, indent=0))
values = list(cache.values())
print(len(values), 'fotos;', sum(1 for v in values if v), 'com bordas;',
      'valores:', sorted(set(round(v, 2) for v in values)))
