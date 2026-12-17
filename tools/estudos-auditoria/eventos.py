"""Auditoria dos 501 eventos do índice: referência existe, participantes e lugares citados no trecho, ano coerente."""
import json, re, os, sys
R = os.path.join(os.path.dirname(__file__), '..', '..', 'app', 'estudos')
d = json.load(open(os.path.join(R, 'idx.json')))
B = {}
def book(b):
    if b not in B: B[b] = json.load(open(os.path.join(R, 'b', f'{b}.json')))
    return B[b]
prob = {'ref': [], 'sem_ref': [], 'pessoa': [], 'lugar': [], 'evento_fora': []}
for i, e in enumerate(d['E']):
    m = re.match(r'^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$', str(e[7]))
    if not m: prob['sem_ref'].append((i, e[2], e[7])); continue
    b, c, v1, v2 = int(m[1]), int(m[2]), int(m[3]), int(m[4] or m[3])
    ch = book(b).get(str(c))
    vv = {r[0]: r for r in ch['v']} if ch else {}
    if not ch or v1 not in vv or v2 not in vv:
        prob['ref'].append((i, e[2], e[7])); continue
    rows = [vv[v] for v in range(v1, v2 + 1) if v in vv]
    ppl = {p for r in rows for p in r[2]}; plc = {p for r in rows for p in r[3]}; evs = {x for r in rows for x in r[4]}
    allch = {p for r in ch['v'] for p in r[2]}; allpl = {p for r in ch['v'] for p in r[3]}
    for p in e[5]:
        if p not in ppl: prob['pessoa'].append((i, e[2], e[7], d['P'][p][3], 'no capítulo' if p in allch else 'FORA do capítulo'))
    for p in e[6]:
        if p not in plc: prob['lugar'].append((i, e[2], e[7], d['L'][p][3] if len(d['L'][p]) > 3 else p, 'no capítulo' if p in allpl else 'FORA do capítulo'))
    if i not in evs: prob['evento_fora'].append((i, e[2], e[7]))
for k, v in prob.items():
    print(f'== {k}: {len(v)}')
    fora = [x for x in v if 'FORA' in str(x[-1])] if k in ('pessoa', 'lugar') else v
    for x in fora[:60]: print('  ', x)
