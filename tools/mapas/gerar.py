#!/usr/bin/env python3
"""Mapas Bíblicos: gera os dados dos mapas em app/mapas/ a partir das fontes abertas.

Entradas:
- tools/mapas/conteudo.py (textos escritos para o Meu Púlpito, PT/ES)
- OpenBible.info Bible Geocoding Data (CC BY 4.0): coordenadas, grau de certeza, versículos
- UBS Project MARBLE, Bible Routes de Leen Ritmeyer (CC BY-SA 4.0): rotas
- Ancient World Mapping Center geodata (ODbL 1.0): contornos, províncias, estradas, nomes de regiões
Saídas: app/mapas/indice.json, lugares.json, capitulos.json, estradas.json, m/<id>.json, fontes.json

Uso: python3 tools/mapas/gerar.py   (depois de tools/mapas/base.py)
"""
import json, math, os, re, sys, urllib.request
from shapely.geometry import shape, mapping, box, LineString
from shapely.ops import unary_union

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import conteudo as C

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'app', 'mapas')
CACHE = os.environ.get('MP_MAPAS_CACHE', '/tmp/mp-mapas-cache')

# Versões fixas das fontes (commit do GitHub), para o resultado ser reproduzível
OB_SHA = '7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f'
UBS_SHA = 'b5ec693622d2a116eb3b0442e37b7e078275e16d'
AWMC_SHA = '7ecf8bccea2efe1e1e9df2daf6001942de73fb87'
OB = f'https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/{OB_SHA}/data/'
UBS = f'https://raw.githubusercontent.com/ubsicap/ubs-open-license/{UBS_SHA}/ubs-bible-routes/GeoJsonRoutes/'
AWMC = f'https://raw.githubusercontent.com/AWMC/geodata/{AWMC_SHA}/'

OSIS = ['Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs', '2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth', 'Job', 'Ps', 'Prov',
        'Eccl', 'Song', 'Isa', 'Jer', 'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal',
        'Matt', 'Mark', 'Luke', 'John', 'Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph', 'Phil', 'Col', '1Thess', '2Thess', '1Tim', '2Tim', 'Titus', 'Phlm',
        'Heb', 'Jas', '1Pet', '2Pet', '1John', '2John', '3John', 'Jude', 'Rev']
ALIAS = {'Ex': 'Exod'}
BIDX = {b: i for i, b in enumerate(OSIS)}
BIDX.update({k: BIDX[v] for k, v in ALIAS.items()})


def baixar(url, nome):
    p = os.path.join(CACHE, nome)
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        req = urllib.request.Request(url.replace(' ', '%20').replace("'", '%27'), headers={'User-Agent': 'meu-pulpito-mapas/1.0'})
        with urllib.request.urlopen(req, timeout=120) as r, open(p + '.tmp', 'wb') as f:
            f.write(r.read())
        os.replace(p + '.tmp', p)
    return p


def ref(s):
    """'Acts 16:12-40' | 'Luke 23:33-24:7' | 'Matt 2-28' -> [b, c, v, v2, c2] (0 = ausente)"""
    m = re.match(r'^(\d?[A-Za-z]+) (\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$', s.strip())
    if not m:
        raise ValueError('referência inválida: ' + s)
    b = BIDX[m.group(1)]
    c = int(m.group(2))
    v = int(m.group(3) or 0)
    a, d = m.group(4), m.group(5)
    if d:  # cap:v-cap2:v2
        return [b, c, v, int(d), int(a)]
    if a and not v:  # caps 2-28
        return [b, c, 0, 0, int(a)]
    return [b, c, v, int(a or 0), 0]


def certeza(ids):
    """Classe de certeza a partir das pontuações do OpenBible (0-1000, 'time_total')."""
    s = [i['score']['time_total'] for i in ids]
    top = s[0]
    seg = s[1] if len(s) > 1 else None
    if top >= 800 and (seg is None or seg < 150):
        return 'c'  # identificação segura
    if seg is not None and seg >= top * 0.5:
        return 'd'  # discutida
    if top >= 500:
        return 'p'  # provável
    if top >= 250:
        return 'd'
    return 'i'  # incerta


def tira_tags(s):
    return re.sub(r'<[^>]+>', '', s or '').strip()


def r5(x):
    return round(x, 4)


def orientar(lines, ini):
    """Encadeia trechos de rota a partir de ini=[lat, lon]: cada passo pega o trecho com a ponta
    mais próxima da posição atual e o vira, se preciso, para começar nessa ponta."""
    from shapely.geometry import MultiLineString
    lines = [l.simplify(0.004) for l in lines if l.length > 0]
    if ini is None:
        return MultiLineString(lines)
    pos = (ini[1], ini[0])
    d = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    out, resto = [], list(lines)
    while resto:
        best = min(resto, key=lambda l: min(d(pos, l.coords[0]), d(pos, l.coords[-1])))
        resto.remove(best)
        cs = list(best.coords)
        if d(pos, cs[-1]) < d(pos, cs[0]):
            cs.reverse()
        out.append(cs)
        pos = cs[-1]
    return MultiLineString(out)


def geo_arred(g, nd=3):
    def r(c):
        if isinstance(c[0], (int, float)):
            return [round(c[0], nd), round(c[1], nd)]
        return [r(x) for x in c]
    m = mapping(g)
    return {'type': m['type'], 'coordinates': r(m['coordinates'])}


def main():
    os.makedirs(os.path.join(OUT, 'm'), exist_ok=True)
    A = {}
    for l in open(baixar(OB + 'ancient.jsonl', f'ob/{OB_SHA}/ancient.jsonl')):
        a = json.loads(l)
        A[a['friendly_id']] = a

    # ---------- lugares ----------
    lugares = {}
    cap_lugar = {}
    for slug, d in C.L.items():
        a = A.get(d['ob'])
        if not a:
            raise SystemExit('OpenBible não tem: ' + d['ob'])
        ids = [i for i in a['identifications'] if i.get('resolutions')]
        res = ids[0]['resolutions'][0]
        lon, lat = map(float, res['lonlat'].split(','))
        cert = d.get('cert') or certeza(ids)  # 'cert' no conteúdo só rebaixa (ex.: Moriá de Gênesis 22)
        alt = []
        for i in ids[1:]:
            sc = i['score']['time_total']
            if sc < 60 or not i['resolutions'][0].get('lonlat'):
                continue
            lo, la = map(float, i['resolutions'][0]['lonlat'].split(','))
            if abs(lo - lon) < 0.002 and abs(la - lat) < 0.002:
                continue
            alt.append([tira_tags(i['description'])[:60], r5(la), r5(lo), sc])
            if len(alt) >= 4:
                break
        vs = []
        for v in a.get('verses', []):
            b, c, vv = v['osis'].split('.')
            if b not in BIDX:
                continue
            vs.append(f'{BIDX[b]}.{c}.{vv}')
            cap_lugar.setdefault(f'{BIDX[b]}.{c}', set()).add(slug)
        e = {
            'n': [d['pt'], d['es']], 'ob': a['url_slug'], 'en': d['ob'], 'll': [r5(lat), r5(lon)], 'cert': cert,
            'sc': ids[0]['score']['time_total'], 'tipo': d['tipo'], 'mod': tira_tags(ids[0]['description'])[:60],
        }
        if d.get('orig'):
            e['o'] = d['orig']
        if d.get('hoje'):
            e['hoje'] = list(d['hoje'])
        if alt:
            e['alt'] = alt
        if d.get('disc'):
            e['disc'] = list(d['disc'])
        if d.get('ctx'):
            e['ctx'] = list(d['ctx'])
        if d.get('imp'):
            e['imp'] = list(d['imp'])
        if d['pes']:
            e['pes'] = [list(C.P[p]) for p in d['pes']]
        if d['ev']:
            e['ev'] = [[pt, es, ref(r)] for pt, es, r in d['ev']]
        e['v'] = vs
        lugares[slug] = e

    # ---------- regiões ----------
    lw = json.load(open(baixar(AWMC + 'Cultural-Data/regional_name_linework/regional_names_linework.geojson', f'awmc/{AWMC_SHA}/regional_names.geojson')))
    awmc_reg = {}
    for f in lw['features']:
        t = f['properties'].get('TITLE')
        if t and f['geometry']:
            g = shape(f['geometry'])
            awmc_reg.setdefault(t, []).append((g.length, g, f['properties'].get('PID')))
    regioes = {}
    for slug, (pt, es, fonte, chave) in C.R.items():
        if fonte == 'awmc':
            if chave not in awmc_reg:
                raise SystemExit('AWMC não tem região: ' + chave)
            _, g, pid = max(awmc_reg[chave], key=lambda x: x[0])
            p = g.interpolate(0.5, normalized=True)
            # inclinação da linha de rótulo (graus), para o nome acompanhar a região como num atlas
            a0, a1 = g.interpolate(0.15, normalized=True), g.interpolate(0.85, normalized=True)
            ang = math.degrees(math.atan2(a1.y - a0.y, (a1.x - a0.x) * math.cos(math.radians(p.y))))
            if ang > 90: ang -= 180
            if ang < -90: ang += 180
            regioes[slug] = {'n': [pt, es], 'll': [r5(p.y), r5(p.x)], 'ang': round(ang), 'src': 'awmc', 'pid': pid}
        else:
            a = A.get(chave)
            if not a:
                raise SystemExit('OpenBible não tem região: ' + chave)
            res = a['identifications'][0]['resolutions'][0]
            lon, lat = map(float, res['lonlat'].split(','))
            regioes[slug] = {'n': [pt, es], 'll': [r5(lat), r5(lon)], 'ang': 0, 'src': 'ob', 'ob': a['url_slug']}

    # ---------- camadas antigas (AWMC) ----------
    def awmc(path):
        return json.load(open(baixar(AWMC + path, f'awmc/{AWMC_SHA}/' + path.split('/')[-1])))

    def dissolve(fc, tol):
        g = unary_union([shape(f['geometry']).buffer(0) for f in fc['features'] if f['geometry']])
        return geo_arred(g.simplify(tol, preserve_topology=True))

    POLI = {
        'awmc:herod': lambda: dissolve(awmc('Cultural-Data/political_shading/herod/herods_kingdom.geojson'), 0.005),
        'awmc:rome117': lambda: dissolve(awmc('Cultural-Data/political_shading/roman_empire_ce_117_extent/roman_empire_ce_117_extent.geojson'), 0.03),
        'awmc:persia': lambda: dissolve(awmc('Cultural-Data/political_shading/persian_extent/extent_of_the_persian_empire.geojson'), 0.03),
        'awmc:rome60': lambda: dissolve(awmc('Cultural-Data/political_shading/roman_empire_bce_60/roman_empire_bce_60.geojson'), 0.03),
    }
    LINHAS = {
        'awmc:provincias200': lambda: geo_arred(unary_union([shape(f['geometry']) for f in awmc('Cultural-Data/political_shading/roman_empire_ce_200_provinces/roman_empire_ce_200_provinces.geojson')['features'] if f['geometry']]).simplify(0.03)),
    }

    # estradas romanas: um arquivo só, compartilhado pelos mapas (baixado quando a camada liga)
    rd = awmc('Cultural-Data/roads/roads.geojson')
    est = unary_union([shape(f['geometry']) for f in rd['features'] if f['geometry']]).simplify(0.01)
    with open(os.path.join(OUT, 'estradas.json'), 'w') as f:
        json.dump(geo_arred(est), f, separators=(',', ':'))

    # ---------- mapas ----------
    indice = {'cats': [[c, pt, es] for c, pt, es in C.CATEGORIAS], 'mapas': []}
    cap_mapa = {}
    for m in C.MAPAS:
        out = {'id': m['id'], 't': list(m['t']), 'sub': list(m['sub']), 'bbox': m['bbox'], 'z': [m['zmin'], m['zmax']], 'free': m['free'],
               'cats': m['cats'], 'nota': list(m['nota']), 'estradas': bool(m.get('estradas')),
               'lugares': [[s, r] for s, r in m['lugares']], 'regioes': m.get('regioes', [])}
        fontes = {'ob', 'ne', 'tt'}
        if m.get('regioes'):
            fontes.add('awmc') if any(C.R[r][2] == 'awmc' for r in m['regioes']) else None
        rotas = []
        for r in m.get('rotas', []):
            gj = json.load(open(baixar(UBS + r['arq'], f'ubs/{UBS_SHA}/' + r['arq'])))
            feats = gj['features'] if gj.get('type') == 'FeatureCollection' else [gj]
            lines = []
            for f in feats:
                if not f.get('geometry'):
                    continue
                g0 = shape(f['geometry'])
                lines += list(g0.geoms) if g0.geom_type == 'MultiLineString' else [g0]
            # o UBS não garante o sentido do traçado: encadeia os trechos a partir do ponto de partida
            # (primeira parada, ou r['de']) para as setas apontarem no sentido da viagem
            ini = r.get('de') or (r['paradas'][0][0] if r['paradas'] else None)
            g = orientar(lines, lugares[ini]['ll'] if ini else None)
            rotas.append({'t': list(r['t']), 'hip': bool(r.get('hip')), 'g': geo_arred(g),
                          'paradas': [[s, ref(x)] for s, x in r['paradas']], 'arq': r['arq']})
            fontes.add('ubs')
        out['rotas'] = rotas
        if m.get('paradas'):
            out['paradas'] = [[s, ref(x)] for s, x in m['paradas']]
        if m.get('ordem'):
            out['ordem'] = [[s, ref(x)] for s, x in m['ordem']]
        out['poligonos'] = [{'id': pid, 't': list(t), 'g': POLI[pid]()} for pid, t in m.get('poligonos', [])]
        out['linhas'] = [{'id': lid, 't': list(t), 'g': LINHAS[lid]()} for lid, t in m.get('linhas', [])]
        if out['poligonos'] or out['linhas'] or m.get('estradas'):
            fontes.add('awmc')
        out['fontes'] = sorted(fontes)
        for s, _ in m['lugares']:
            assert s in lugares, s
        with open(os.path.join(OUT, 'm', m['id'] + '.json'), 'w') as f:
            json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
        caps = []
        for c in m.get('caps', []):
            b, c1, _, _, c2 = ref(c)
            for ch in range(c1, (c2 or c1) + 1):
                cap_mapa.setdefault(f'{b}.{ch}', []).append(m['id'])
        # paradas com referência também ligam o capítulo ao mapa
        for r in rotas:
            for _, rr in r['paradas']:
                k = f'{rr[0]}.{rr[1]}'
                if m['id'] not in cap_mapa.setdefault(k, []):
                    cap_mapa[k].append(m['id'])
        indice['mapas'].append({k: out[k] for k in ('id', 't', 'sub', 'free', 'cats', 'bbox')} | {'n': len(m['lugares']), 'rotas': len(rotas),
                                  'tipo': 'traj' if (any(r['paradas'] for r in rotas) or m.get('paradas')) else 'loc'})

    caps = {}
    for k in set(cap_lugar) | set(cap_mapa):
        caps[k] = {}
        if k in cap_lugar:
            caps[k]['l'] = sorted(cap_lugar[k])
        if k in cap_mapa:
            caps[k]['m'] = cap_mapa[k]

    def grava(nome, obj):
        with open(os.path.join(OUT, nome), 'w') as f:
            json.dump(obj, f, separators=(',', ':'), ensure_ascii=False)
        print(nome, os.path.getsize(os.path.join(OUT, nome)) // 1024, 'KB')

    grava('lugares.json', {'lugares': lugares, 'regioes': regioes})
    # registro de procedência: o app mostra a tela "Fontes e licenças" a partir dele
    fontes = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fontes.json')))
    grava('fontes.json', fontes)
    md = ['# Mapas Bíblicos: registro de procedência dos dados', '', f"Atualizado em {fontes['atualizado']}. Gerado por tools/mapas/gerar.py a partir de tools/mapas/fontes.json.", '']
    for f in fontes['fontes']:
        md += [f"## {f['nome']}", '', f"- Endereço: {f['url'] or '(próprio)'}", f"- Versão: {f['versao']}", f"- Licença: {f['licenca']} {f['licenca_url']}".rstrip(),
               f"- Uso comercial: {'permitido' if f['uso_comercial'] else 'NÃO'}", f"- Atribuição exibida no app: {f['atribuicao']}",
               f"- Compartilhar pela mesma licença: {'sim, só os arquivos de dados derivados' if f['compartilhar_igual'] else 'não'}",
               '- Obrigações: ' + ('; '.join(f['obrigacoes']) or 'nenhuma'), '- Usado para: ' + '; '.join(f['usado_para']), '- Arquivos: ' + ', '.join(f['arquivos'])]
        if f.get('nao_usado'):
            md.append('- Observação: ' + f['nao_usado'])
        md.append('')
    md += ['## Grau de certeza', '']
    for k, (pt, es, d) in fontes['certeza'].items():
        md.append(f'- {pt}: {d}')
    open(os.path.join(OUT, 'PROCEDENCIA.md'), 'w').write('\n'.join(md) + '\n')
    grava('indice.json', indice)
    grava('capitulos.json', caps)
    print('estradas.json', os.path.getsize(os.path.join(OUT, 'estradas.json')) // 1024, 'KB')
    for m in C.MAPAS:
        print('m/' + m['id'] + '.json', os.path.getsize(os.path.join(OUT, 'm', m['id'] + '.json')) // 1024, 'KB')
    # resumo da certeza
    from collections import Counter
    print('certeza', Counter(e['cert'] for e in lugares.values()))


if __name__ == '__main__':
    main()
