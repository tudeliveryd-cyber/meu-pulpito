# Central de Estudos Bíblicos (Meu Púlpito): índices por capítulo para o Estudo da Passagem.
#
# Fontes:
# - Theographic Bible Metadata (Robert Rouse, https://github.com/robertrouse/theographic-bible-metadata),
#   licença CC BY-SA 4.0: pessoas, lugares, acontecimentos e em quais versículos aparecem.
#   Os arquivos gerados a partir dela (app/estudos/) ficam sob a mesma licença CC BY-SA 4.0.
# - STEPBible.org, Tyndale House Cambridge (TAHOT / TAGNT), CC BY 4.0: números de Strong de cada versículo.
# - Nomes em espanhol e português: os mesmos dos dicionários do app (app/biblia/lex/*-idx.json, tools/lex-nombres.py).
#
# Uso: python3 tools/estudos-build.py <pasta theographic/json> <pasta STEPBible "Translators Amalgamated OT+NT">
import json, os, re, sys, glob, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'app', 'estudos')
LEX = os.path.join(ROOT, 'app', 'biblia', 'lex')
BIB = os.path.join(ROOT, 'app', 'biblia', 'bib')
THEO, STEP = sys.argv[1], sys.argv[2]

def J(name): return json.load(open(os.path.join(THEO, name + '.json'), encoding='utf-8'))
def dump(obj, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(obj, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

books = sorted(J('books'), key=lambda b: b['fields']['bookOrder'])
OSIS = [b['fields']['osisName'] for b in books]
BI = {o: i for i, o in enumerate(OSIS)}

# ---------- nomes em ES/PT a partir dos dicionários hebraico/grego do app ----------
NAMES = {}
for k in ('gr', 'he'):
    for e in json.load(open(os.path.join(LEX, k + '-idx.json'), encoding='utf-8'))['e']:
        mo = e[3] or ''
        if not mo.startswith('N:N'): continue
        en, es, pt = e[4], e[5], e[6]
        if not en or not (es or pt): continue
        for nm in re.split(r'\s*[/,]\s*', en):
            nm = nm.strip()
            if nm and nm not in NAMES: NAMES[nm] = (es or pt, pt or es)
# nomes conhecidos (Reina-Valera / Almeida): tools/lex-nombres.py e tools/estudos-nomes.json têm prioridade
import ast
src = open(os.path.join(ROOT, 'tools', 'lex-nombres.py'), encoding='utf-8').read()
N0 = ast.literal_eval(src[src.index('N={') + 2:src.index('\n}\n') + 2])
for k, v in N0.items(): NAMES[k.strip()] = v
for k, v in json.load(open(os.path.join(ROOT, 'tools', 'estudos-nomes.json'), encoding='utf-8')).items():
    if k != '_': NAMES[k] = tuple(v)
def strip(x): return re.sub(r'\s*\(.*?\)\s*', ' ', x or '').strip()
# nomes compostos do inglês KJV (montes, vales, portas, mares): traduz o termo geográfico e o nome próprio separadamente
FIX = {'Great Sea': ('Mar Grande', 'Mar Grande'), 'Salt Sea': ('Mar Salado', 'Mar Salgado'), 'Most Holy': ('Lugar Santísimo', 'Santo dos Santos'),
       'Most Holy Place': ('Lugar Santísimo', 'Santo dos Santos'), 'River': ('Río', 'Rio'), 'East Manasseh': ('Media tribu de Manasés (este)', 'Meia tribo de Manassés (leste)'),
       'Sea of the Philistines': ('Mar de los filisteos', 'Mar dos filisteus'), 'Sea of the Plain': ('Mar del Arabá', 'Mar da Campina'),
       'Corner Gate': ('Puerta del Ángulo', 'Porta da Esquina'), 'Dung Gate': ('Puerta del Muladar', 'Porta do Monturo'), 'East Gate': ('Puerta Oriental', 'Porta Oriental'),
       'Fish Gate': ('Puerta del Pescado', 'Porta do Peixe'), 'Gate Miphkad': ('Puerta del Juicio', 'Porta de Mifcade'), 'Horse Gate': ('Puerta de los Caballos', 'Porta dos Cavalos'),
       'New Gate': ('Puerta Nueva', 'Porta Nova'), 'Old Gate': ('Puerta Vieja', 'Porta Velha'), 'Prison Gate': ('Puerta de la Cárcel', 'Porta da Prisão'),
       'Sheep Gate': ('Puerta de las Ovejas', 'Porta das Ovelhas'), 'Gate of the Children of the People': ('Puerta de los hijos del pueblo', 'Porta dos filhos do povo'),
       'Gate of the Foundation': ('Puerta del Fundamento', 'Porta do Fundamento'), 'Gate of the Fountain': ('Puerta de la Fuente', 'Porta da Fonte'),
       'Gate of the Valley': ('Puerta del Valle', 'Porta do Vale'), 'Sin': ('Sin', 'Sim'), 'Country of the Gerasenes': ('Región de los gerasenos', 'Terra dos gerasenos'), "Egypt's": ('Egipto', 'Egito'),
       'Forest of Ephraim': ('Bosque de Efraín', 'Bosque de Efraim'), 'Kingdom of Judah': ('Reino de Judá', 'Reino de Judá'), 'City of the Lord': ('Ciudad del Señor', 'Cidade do Senhor'),
       'Northern Kingdom of Israel': ('Reino del norte (Israel)', 'Reino do norte (Israel)'), 'Rock of Escape': ('Sela-hama-lecot', 'Sela-Hamalecote'),
       'United Kingdom of Israel': ('Reino unido de Israel', 'Reino unido de Israel'), 'Ur of the Chaldees': ('Ur de los caldeos', 'Ur dos caldeus'), 'Way of Holiness': ('Camino de Santidad', 'Caminho Santo'), 'Brook of Egypt': ('Torrente de Egipto', 'Rio do Egito'), 'Plain': ('Llanura', 'Planície'),
       'Plain of Jordan': ('Llanura del Jordán', 'Planície do Jordão'), 'Valley of Salt': ('Valle de la Sal', 'Vale do Sal'),
       'Valley of Slaughter': ('Valle de la Matanza', 'Vale da Matança'), 'Valley of the Passengers': ('Valle de los que pasan', 'Vale dos Viajantes'),
       'Valley of the Son of Hinnom': ('Valle del hijo de Hinom', 'Vale do Filho de Hinom'), 'Ram': ('Ram', 'Rão'), 'So': ('So', 'Sô'), 'Ephah': ('Efa', 'Efá'),
       'Ephod': ('Efod', 'Éfode'), 'Amorite': ('Amorreo', 'Amorreu'), 'Jebusite': ('Jebuseo', 'Jebuseu'), 'Cherub': ('Querub', 'Querube'), 'Mortar': ('Mactes', 'Mactés')}
PFX = [(r'^Mount of (.+)$', 'Monte de {}', 'Monte de {}'), (r'^Mount (.+)$', 'Monte {}', 'Monte {}'), (r'^Hill (.+)$', 'Monte {}', 'Monte {}'),
       (r'^Valley of (.+)$', 'Valle de {}', 'Vale de {}'), (r'^Vale of (.+)$', 'Valle de {}', 'Vale de {}'), (r'^Plain of (.+)$', 'Llanura de {}', 'Planície de {}'),
       (r'^Sea of (.+)$', 'Mar de {}', 'Mar de {}'), (r'^River of (.+)$', 'Río {}', 'Rio {}'), (r'^Brook (.+)$', 'Arroyo {}', 'Ribeiro {}'),
       (r'^Gate of (.+)$', 'Puerta de {}', 'Porta de {}')]
def tr(en):
    en = re.sub(r'\s*\(.*?\)\s*', ' ', en or '').strip()
    if en in FIX: return FIX[en]
    if en in NAMES: return NAMES[en]
    for rx, fes, fpt in PFX:
        m = re.match(rx, en)
        if m:
            b = NAMES.get(m[1], (m[1], m[1]))
            return (fes.format(b[0]), fpt.format(b[1]))
    return (en, en)

# artigos do Dicionário Bíblico do app (Easton/Smith/Hitchcock), por nome
BIX = {r[0].lower(): r[0] for r in json.load(open(os.path.join(BIB, 'idx.json'), encoding='utf-8'))['e']}
east = {r['id']: r['fields'].get('termLabel') or r['fields'].get('dictLookup') for r in J('easton')}
def art(f):
    for rid in f.get('eastons') or []:
        n = east.get(rid)
        if n and n.lower() in BIX: return BIX[n.lower()]
    n = f.get('name') or f.get('displayTitle') or ''
    return BIX.get(n.lower(), '')

def yr(x):
    try: return int(str(x)[:5]) if str(x).startswith('-') else int(str(x)[:4])
    except Exception: return None

# ---------- pessoas ----------
SKIP = {'god_1324'}  # Deus aparece em quase todo versículo; não entra na lista de pessoas do trecho
people = [p for p in J('people') if p['fields'].get('personLookup') not in SKIP]
PI = {p['id']: i for i, p in enumerate(people)}
P = []
for p in people:
    f = p['fields']; en = f.get('displayTitle') or f.get('name')
    en = strip(en); es, pt = tr(en) if (en in NAMES or en in FIX or ' ' in en) else tr(f.get('name') or en)  # "Joseph (son of Jacob)" -> "Joseph" (a ficha mostra família e época)
    fam = lambda key: [PI[x] for x in (f.get(key) or []) if x in PI]
    P.append([f.get('slug'), en, es, pt, (f.get('gender') or ' ')[0].strip(), yr(f.get('birthYear')), yr(f.get('deathYear')),  # minYear/maxYear contam citações (genealogias, profecias): não servem como época de vida
              f.get('verseCount') or 0, art(f), fam('father'), fam('mother'), fam('partners'), fam('children'), fam('siblings'),
              f.get('alsoCalled') or ''])

# ---------- lugares ----------
places = J('places'); LI = {p['id']: i for i, p in enumerate(places)}
L = []
for p in places:
    f = p['fields']; en = strip(f.get('displayTitle') or f.get('kjvName')); es, pt = tr(en) if (en in NAMES or en in FIX or ' ' in en) else tr(f.get('kjvName') or en)
    def num(x):
        try: return round(float(x), 4)
        except Exception: return None
    L.append([f.get('slug'), en, es, pt, num(f.get('openBibleLat') or f.get('latitude')), num(f.get('openBibleLong') or f.get('longitude')),
              f.get('featureType') or '', f.get('verseCount') or 0, art(f)])

# ---------- versículos: pessoas, lugares, acontecimentos, ano ----------
verses = J('verses'); VREF = {}
CH = collections.defaultdict(lambda: collections.defaultdict(dict)); VT = {}
for v in verses:
    f = v['fields']; b, c, n = f['osisRef'].split('.'); b = BI[b]; c = int(c); n = int(n)
    VREF[v['id']] = (b, c, n)
    CH[b][c][n] = {'p': [PI[x] for x in f.get('people') or [] if x in PI], 'l': [LI[x] for x in f.get('places') or [] if x in LI],
                   'e': f.get('event') or [], 'y': f.get('yearNum')}
    VT[(b, c, n)] = (f.get('verseText') or '').lower()

# ---------- acontecimentos ----------
events = sorted(J('events'), key=lambda e: float(e['fields'].get('sortKey') or 0)); EI = {e['id']: i for i, e in enumerate(events)}
EVT = json.load(open(os.path.join(ROOT, 'tools', 'estudos-eventos.json'), encoding='utf-8'))
PAT = {'Birth': ('Nacimiento de {}', 'Nascimento de {}'), 'Death': ('Muerte de {}', 'Morte de {}'), 'Reign': ('Reinado de {}', 'Reinado de {}'),
       'Lifetime': ('Vida de {}', 'Vida de {}'), 'Prophecies': ('Profecías de {}', 'Profecias de {}'), 'Judgeship': ('{} juzga a Israel', '{} julga Israel')}
def ttl(t):
    if t in EVT: return EVT[t]
    m = re.match(r'^(Birth|Death|Reign|Lifetime|Prophecies|Judgeship) of (.+)$', t)
    if m:
        a = m.group(2); a = ' y '.join(tr(x)[0] for x in a.split(' and ')), ' e '.join(tr(x)[1] for x in a.split(' and '))
        return [PAT[m.group(1)][0].format(a[0]), PAT[m.group(1)][1].format(a[1])]
    print('sem tradução:', t); return [t, t]
E = []
for e in events:
    f = e['fields']; vs = sorted(VREF[x] for x in f.get('verses') or [] if x in VREF)
    ref = '%d.%d.%d' % vs[0] if vs else ''
    if vs and len(vs) > 1 and vs[-1][:2] == vs[0][:2]: ref += '-%d' % vs[-1][2]
    E.append([f.get('title')] + ttl(f.get('title')) + [str(f.get('startDate') or ''), f.get('duration') or '',
              [PI[x] for x in f.get('participants') or [] if x in PI], [LI[x] for x in f.get('locations') or [] if x in LI], ref])
for b in CH:
    for c in CH[b]:
        for n in CH[b][c]: CH[b][c][n]['e'] = [EI[x] for x in CH[b][c][n]['e'] if x in EI]
# referências corrigidas à mão (tools/estudos-conteudo/eventos.py, campo r) quando a fonte aponta outro trecho
sys.path.insert(0, os.path.join(ROOT, 'tools', 'estudos-conteudo')); import eventos as EVC
EVX = {k: {**EVC.EVENTOS.get(k, {}), **EVC.AJUSTES.get(k, {})} for k in set(EVC.EVENTOS) | set(EVC.AJUSTES)}
for row in E:
    r = EVX.get(row[0], {}).get('r')
    if r: row[7] = r
    yy = EVX.get(row[0], {}).get('y')  # ano corrigido quando a fonte põe o acontecimento fora da sequência do texto
    if yy: row[3] = yy
    tt = EVX.get(row[0], {}).get('t')  # título revisado (ex.: «Origem de Abraão em Ur dos Caldeus»)
    if tt: row[1], row[2] = tt['es'], tt['pt']

# lugares de cada acontecimento na ordem em que aparecem no texto (primeira menção dentro da referência);
# os que não aparecem no trecho ficam depois, na ordem do Theographic. Sem isso a trajetória mostraria uma ordem inventada.
def _ordena(row):
    m = re.match(r'^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$', str(row[7]))
    if not m: return 0
    b, c, v1, v2 = int(m[1]), int(m[2]), int(m[3]), int(m[4] or m[3])
    first = {}
    vs = sorted(CH.get(b, {}).get(c, {}).keys())
    # primeiro o trecho do acontecimento; depois o resto do mesmo capítulo (ex.: Ur em Gn 11:28, logo após o nascimento de Abraão)
    for v in [v for v in vs if v1 <= v <= v2] + [v for v in vs if v > v2] + [v for v in vs if v < v1]:
        x = CH[b][c][v]
        tx = VT.get((b, c, v), '')
        for j in x['l']:
            # no mesmo versículo, vale a posição do nome no texto (KJV): «took him to Caesarea, and sent him forth to Tarsus»
            nm = re.sub(r'\s*\(.*?\)', '', L[j][1]).lower(); pos = tx.find(nm) if nm else -1
            first.setdefault(j, (0 if v1 <= v <= v2 else 1 if v > v2 else 2, v, pos if pos >= 0 else 9999))
    row[6] = sorted(row[6], key=lambda j: (first.get(j, (9, 0, 0)), row[6].index(j)))
    VV.append([first[j][1] if j in first else 0 for j in row[6]])
    return sum(1 for j in row[6] if j in first and first[j][0] == 0)  # só os citados dentro do trecho do acontecimento
VV = []
NIN = []
for row in E:
    n0 = len(VV); NIN.append(_ordena(row))
    if len(VV) == n0: VV.append([0] * len(row[6]))  # [9] quantos lugares do acontecimento aparecem no próprio trecho (os primeiros da lista)
# períodos (ordem do Theographic): cada acontecimento fica no período do último marco anterior
ANCH = [('Birth of Abraham', 1), ('Joseph sold to Egypt', 2), ('Crossing the Jordan into Canaan', 3), ('United Kingdom', 4),
        ('Southern Kingdom (Judah)', 5), ('Babylonian Captivity', 6), ('Return from Exile', 7), ('Espousal of Mary', 9), ('The Holy Spirit comes', 10)]
per = 0; AN = dict(ANCH)
for i, e in enumerate(events):
    per = AN.get(e['fields'].get('title'), per); E[i].append(per)
PSLUG = {p[0]: k for k, p in enumerate(P)}; LSLUG = {l[0]: k for k, l in enumerate(L)}
for i, row in enumerate(E):
    # [9] lugares no trecho; [10] lugares que não são etapa da trajetória de certa pessoa (ex.: Sodoma é destino de Ló, não de Abraão);
    # [11] versículo em que cada lugar aparece (0 = fora do capítulo)
    xl = EVX.get(row[0], {}).get('xl') or {}
    row += [NIN[i], {str(PSLUG[k]): [LSLUG[x] for x in v] for k, v in xl.items()} or 0, VV[i]]
    # versículo corrigido de um lugar quando a primeira menção não é a chegada (ex.: Antioquia em At 11:19 é dos dispersos; Paulo e Barnabé chegam em 11:26)
    for x, v in (EVX.get(row[0], {}).get('vv') or {}).items(): row[11][row[6].index(LSLUG[x])] = v
    # [12] lugares que voltam a ser etapa mesmo já visitados (ex.: Jesus volta a Jerusalém na entrada triunfal)
    rv = EVX.get(row[0], {}).get('rv') or {}
    row.append({str(PSLUG[k]): [LSLUG[x] for x in v] for k, v in rv.items()} or 0)
assert sorted(set(x[8] for x in E)) == [0, 1, 2, 3, 4, 5, 6, 7, 9, 10], sorted(set(x[-1] for x in E))

# onde cada pessoa e cada lugar aparecem: os capítulos com mais menções (até 12) e o total de capítulos
# cada capítulo vem como "livro.capítulo.primeiro-último versículo" em que a pessoa ou o lugar aparece, para abrir os versículos exatos
PC = collections.defaultdict(collections.Counter); LC = collections.defaultdict(collections.Counter)
PV = collections.defaultdict(lambda: collections.defaultdict(list)); LV = collections.defaultdict(lambda: collections.defaultdict(list))
for b in CH:
    for c in CH[b]:
        for n, x in CH[b][c].items():
            for i in x['p']: PC[i]['%d.%d' % (b, c)] += 1; PV[i]['%d.%d' % (b, c)].append(int(n))
            for i in x['l']: LC[i]['%d.%d' % (b, c)] += 1; LV[i]['%d.%d' % (b, c)].append(int(n))
def where(C, V):
    top = [k for k, _ in C.most_common(12)]
    top.sort(key=lambda k: tuple(map(int, k.split('.'))))
    return [['%s.%d-%d' % (k, min(V[k]), max(V[k])) for k in top], len(C)]
PL = collections.defaultdict(collections.Counter)
for b in CH:
    for c in CH[b]:
        for n, x in CH[b][c].items():
            for i in x['p']:
                for j in x['l']: PL[i][j] += 1
# [17] lugares citados junto com a pessoa; [18] anos dos acontecimentos de que participa (época de atuação)
for i, row in enumerate(P):
    ys = [yr(e[3]) for e in E if i in e[5] and yr(e[3]) is not None]
    row += where(PC[i], PV[i]) + [[j for j, _ in PL[i].most_common(12)], [min(ys), max(ys)] if ys else []]
for i, row in enumerate(L): row += where(LC[i], LV[i])

# ---------- números de Strong por versículo (STEPBible) ----------
W = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(list)))
SB = {}  # abreviação STEPBible -> índice do livro
files = sorted(glob.glob(os.path.join(STEP, 'TAHOT *.txt')), key=lambda p: ['Gen', 'Jos', 'Job', 'Isa'].index(os.path.basename(p)[6:9])) + \
        sorted(glob.glob(os.path.join(STEP, 'TAGNT *.txt')), key=lambda p: ['Mat', 'Act'].index(os.path.basename(p)[6:9]))
rx = re.compile(r'^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:\([^)]*\))?#\d+')
for path in files:
    heb = 'TAHOT' in path
    for line in open(path, encoding='utf-8'):
        m = rx.match(line)
        if not m: continue
        ab, c, v = m.group(1), int(m.group(2)), max(1, int(m.group(3)))  # v0 = título do salmo -> versículo 1
        if ab not in SB: SB[ab] = len(SB)
        b = SB[ab]; cols = line.rstrip('\n').split('\t')
        if heb:
            ids = re.findall(r'\{(H\d{4})', cols[4]) if len(cols) > 4 else []
        else:
            ids = re.findall(r'^(G\d{4})', cols[3]) if len(cols) > 3 else []
        for s in ids:
            n = int(s[1:])
            if n >= 9000 or n == 0: continue
            k = s[0] + str(n); lst = W[b][c][v]
            if k not in lst: lst.append(k)
assert len(SB) == 66, len(SB)

# ---------- saída: um arquivo por livro ----------
for b in range(66):
    out = {}
    chs = set(CH[b]) | set(W[b])
    for c in sorted(chs):
        rows = []
        for v in sorted(set(CH[b][c]) | set(W[b][c])):
            x = CH[b][c].get(v, {})
            rows.append([v, W[b][c].get(v, []), x.get('p', []), x.get('l', []), x.get('e', [])])
        ys = [CH[b][c][v]['y'] for v in CH[b][c] if CH[b][c][v].get('y') is not None]
        out[str(c)] = {'y': min(ys) if ys else None, 'v': rows}
    dump(out, os.path.join(OUT, 'b', '%d.json' % b))

dump({'src': 'Theographic Bible Metadata (Robert Rouse, CC BY-SA 4.0) · STEPBible.org (Tyndale House, CC BY 4.0)',
      'P': P, 'L': L, 'E': E}, os.path.join(OUT, 'idx.json'))
print('pessoas', len(P), 'lugares', len(L), 'acontecimentos', len(E), 'nomes traduzidos', sum(1 for p in P if p[2] != p[1]))
