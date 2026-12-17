#!/usr/bin/env python3
"""Mapas Bíblicos: gera o mapa base (vetores) e o relevo sombreado (blocos de imagem).

Fontes (veja app/mapas/fontes.json):
- Natural Earth 10m (domínio público): terra, lagos, rios, fronteiras de hoje.
- Terrain Tiles (Mapzen/Tilezen no AWS Open Data; SRTM e GMTED2010 do USGS, ETOPO1 da NOAA): altitude.

Uso: python3 tools/mapas/base.py [--sem-relevo]
Cache dos downloads: $MP_MAPAS_CACHE (padrão /tmp/mp-mapas-cache).
"""
import io, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import shape, box, mapping
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'app', 'mapas')
CACHE = os.environ.get('MP_MAPAS_CACHE', '/tmp/mp-mapas-cache')
os.makedirs(CACHE, exist_ok=True)

NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/'
# área coberta pelo mapa base: do Atlântico (Hispânia) ao Golfo Pérsico, do Sudão ao Mar Negro
BBOX = (-20.0, 8.0, 80.0, 56.0)
NUCLEO = (-6.0, 24.0, 50.0, 47.0)


def baixar(url, nome):
    p = os.path.join(CACHE, nome)
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'meu-pulpito-mapas/1.0'})
        with urllib.request.urlopen(req, timeout=60) as r, open(p + '.tmp', 'wb') as f:
            f.write(r.read())
        os.replace(p + '.tmp', p)
    return p


def ne(nome):
    return json.load(open(baixar(NE + nome + '.geojson', 'ne/' + nome + '.geojson')))


def arred(g, nd=3):
    def r(c):
        if isinstance(c[0], (int, float)):
            return [round(c[0], nd), round(c[1], nd)]
        return [r(x) for x in c]
    m = mapping(g)
    return {'type': m['type'], 'coordinates': r(m['coordinates'])}


def recorta(fc, tol, area_min=0.0, filtro=None, props=None):
    b = box(*BBOX)
    out = []
    for f in fc['features']:
        if filtro and not filtro(f['properties']):
            continue
        g = shape(f['geometry'])
        if not g.intersects(b):
            continue
        g = g.intersection(b).simplify(tol, preserve_topology=True)
        if g.is_empty or (area_min and g.area < area_min and g.geom_type.endswith('Polygon')):
            continue
        p = {k: f['properties'].get(k) for k in (props or [])}
        out.append({'type': 'Feature', 'properties': p, 'geometry': arred(g)})
    return {'type': 'FeatureCollection', 'features': out}


def vetores():
    land = ne('ne_10m_land')
    ilhas = ne('ne_10m_minor_islands')
    # terra: une continente e ilhas pequenas (Patmos, Samotrácia, Malta…)
    b = box(*BBOX)
    gs = [shape(f['geometry']).intersection(b) for f in land['features'] + ilhas['features'] if shape(f['geometry']).intersects(b)]
    bruto = unary_union([g for g in gs if not g.is_empty])
    # detalhe fino só no mundo bíblico; fora dele (Índia, Europa do norte) o litoral é mais simples, para o arquivo ficar leve
    nucleo = box(*NUCLEO)
    terra = unary_union([bruto.intersection(nucleo).simplify(0.005, preserve_topology=True),
                         bruto.difference(nucleo).simplify(0.035, preserve_topology=True)])
    polys = [terra] if terra.geom_type == 'Polygon' else list(terra.geoms)
    polys = [p for p in polys if p.area > 0.00008]
    terra_fc = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {}, 'geometry': arred(p)} for p in polys]}
    lagos = recorta(ne('ne_10m_lakes'), 0.004, 0.002, props=['name'])
    rios = recorta(ne('ne_10m_rivers_lake_centerlines'), 0.006, filtro=lambda p: (p.get('scalerank') or 9) <= 6 and 'canal' not in str(p.get('name')).lower(), props=['name', 'scalerank'])
    # fora do mundo bíblico: só lagos grandes e rios principais, com traço mais simples
    nuc = box(*NUCLEO)
    def leve(fc, manter, tol):
        out = []
        for f in fc['features']:
            g = shape(f['geometry'])
            if g.intersects(nuc):
                out.append(f)
            elif manter(f, g):
                f['geometry'] = arred(g.simplify(tol, preserve_topology=True))
                out.append(f)
        return {'type': 'FeatureCollection', 'features': out}
    lagos = leve(lagos, lambda f, g: g.area > 0.08, 0.02)
    rios = leve(rios, lambda f, g: (f['properties'].get('scalerank') or 9) <= 4, 0.02)
    fronteiras = recorta(ne('ne_10m_admin_0_boundary_lines_land'), 0.02)
    # canais modernos (Suez etc.) ficam de fora: não existiam nos tempos bíblicos
    base = {'terra': terra_fc, 'lagos': lagos, 'rios': rios}
    with open(os.path.join(OUT, 'base.json'), 'w') as f:
        json.dump(base, f, separators=(',', ':'), ensure_ascii=False)
    # fronteiras de hoje: arquivo à parte, só baixado quando o pastor liga a camada
    with open(os.path.join(OUT, 'fronteiras-hoje.json'), 'w') as f:
        json.dump(fronteiras, f, separators=(',', ':'), ensure_ascii=False)
    print('base.json', os.path.getsize(os.path.join(OUT, 'base.json')) // 1024, 'KB')
    return terra


# ---------- relevo ----------
# Regiões e níveis de zoom (Web Mercator). Cada região guarda blocos só dentro do seu retângulo.
REGIOES = [
    ('mundo', (-20, 8, 80, 56), 3, 6),
    ('mediterraneo', (-6, 26, 48, 47), 7, 7),
    ('levante-egeu', (19, 26, 40, 43), 8, 8),
    ('mesopotamia', (36, 29, 48, 38.5), 8, 8),
    ('levante', (30.5, 27.5, 38.5, 34.5), 9, 9),
    ('israel', (33.9, 29.3, 36.8, 33.6), 10, 11),
    ('jerusalem', (35.17, 31.73, 35.30, 31.82), 12, 15),
]
TERRARIUM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'


def lon2x(lon, z):
    return (lon + 180) / 360 * 2 ** z


def lat2y(lat, z):
    r = math.radians(lat)
    return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z


def x2lon(x, z):
    return x / 2 ** z * 360 - 180


def y2lat(y, z):
    return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 2 ** z))))


def alt(z, x, y):
    n = 2 ** z
    if y < 0 or y >= n:
        return np.zeros((256, 256))
    x %= n
    p = baixar(TERRARIUM.format(z=z, x=x, y=y), f'terrarium/{z}/{x}/{y}.png')
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
    return a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768


def sombra(z, x, y, terra):
    # altitude do bloco com 1 px de borda dos vizinhos, para não aparecer emenda
    grande = np.zeros((258, 258))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            a = alt(z, x + dx, y + dy)
            ys = slice(max(0, 1 + dy * 256), min(258, 1 + dy * 256 + 256))
            xs = slice(max(0, 1 + dx * 256), min(258, 1 + dx * 256 + 256))
            ay = slice(ys.start - (1 + dy * 256), ys.stop - (1 + dy * 256))
            ax = slice(xs.start - (1 + dx * 256), xs.stop - (1 + dx * 256))
            grande[ys, xs] = a[ay, ax]
    lat = y2lat(y + 0.5, z)
    mpp = 156543.03 * math.cos(math.radians(lat)) / 2 ** z  # metros por pixel
    # exagero vertical maior nos zooms baixos para o relevo aparecer em escala de continente
    exag = 3.6 if z <= 6 else 2.8 if z <= 9 else 1.8
    gy, gx = np.gradient(grande * exag, mpp)
    slope = np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    az, el = math.radians(315), math.radians(45)
    hs = np.sin(el) * np.cos(slope) + np.cos(el) * np.sin(slope) * np.cos(az - aspect)
    flat = math.sin(el)
    v = 128 + (hs - flat) * 235
    v = np.clip(v, 0, 255)[1:-1, 1:-1]
    # fora da terra (mar) fica cinza neutro: some na mistura "overlay"
    mask = Image.new('L', (256, 256), 0)
    d = ImageDraw.Draw(mask)
    bb = box(x2lon(x, z), y2lat(y + 1, z), x2lon(x + 1, z), y2lat(y, z))
    g = terra.intersection(bb.buffer((bb.bounds[2] - bb.bounds[0]) * 0.02))
    polys = [] if g.is_empty else ([g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon'])
    def px(c):
        return [((lon2x(lo, z) - x) * 256, (lat2y(la, z) - y) * 256) for lo, la in c]
    for p in polys:
        d.polygon(px(p.exterior.coords), fill=255)
        for h in p.interiors:
            d.polygon(px(h.coords), fill=0)
    m = np.asarray(mask).astype(np.float64) / 255
    v = 128 + (v - 128) * m
    if np.abs(v - 128).max() < 3:
        return None
    return Image.fromarray(v.astype(np.uint8), 'L')


def relevo(terra):
    total = 0
    n = 0
    lista = {}
    for nome, (w, s, e, nn), z0, z1 in REGIOES:
        for z in range(z0, z1 + 1):
            x0, x1 = int(lon2x(w, z)), int(lon2x(e, z))
            y0, y1 = int(lat2y(nn, z)), int(lat2y(s, z))
            for x in range(x0, x1 + 1):
                for y in range(y0, y1 + 1):
                    p = os.path.join(OUT, 'relevo', str(z), str(x), f'{y}.webp')
                    if not os.path.exists(p):
                        im = sombra(z, x, y, terra)
                        if im is None:
                            continue
                        os.makedirs(os.path.dirname(p), exist_ok=True)
                        im.save(p, 'WEBP', quality=62, method=6)
                    total += os.path.getsize(p)
                    n += 1
                    lista.setdefault(z, []).append([x, y])
        print(nome, 'ok', n, 'blocos', total // 1024, 'KB')
    # índice dos blocos existentes: o app não pede blocos que não existem
    idx = {str(z): sorted(v) for z, v in lista.items()}
    with open(os.path.join(OUT, 'relevo', 'indice.json'), 'w') as f:
        json.dump({'regioes': [[nm, bb, z0, z1] for nm, bb, z0, z1 in REGIOES], 'blocos': n, 'kb': total // 1024}, f)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    terra = vetores()
    if '--sem-relevo' not in sys.argv:
        relevo(terra)
