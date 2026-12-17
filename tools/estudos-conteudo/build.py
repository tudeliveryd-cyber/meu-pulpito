#!/usr/bin/env python3
"""Gera app/estudos/conteudo/*.json a partir dos textos desta pasta (escritos para o Meu Púlpito, PT e ES com «usted»).

    python3 tools/estudos-conteudo/build.py

livros.json  [66 × {pt:{a,d,dt,dv,ctx,msg,ap}, es:{...}, sec:[[c1,c2,tPT,tES,sPT,sES]]}]
pessoas.json {id Theographic: {pt:{bio,ctx,lic}, es:{...}}}
eventos.json {per:[11 × {pt:{t,ctx,dv}, es}], ev:{título inglês: {pt:{ctx}, es:{ctx}, dv:{pt,es}}}}
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
OUT = os.path.join(HERE, '..', '..', 'app', 'estudos', 'conteudo'); os.makedirs(OUT, exist_ok=True)
import livros_at1, livros_at2, livros_nt, pessoas_at, pessoas_nt, eventos, roteiros

L = {**livros_at1.LIVROS, **livros_at2.LIVROS, **livros_nt.LIVROS}
assert sorted(L) == list(range(66)), sorted(set(range(66)) - set(L))
liv = []
for b in range(66):
    x = L[b]
    for lg in ('pt', 'es'):
        for k in ('a', 'dt', 'ctx', 'msg'): assert x[lg].get(k), (b, lg, k)
        x[lg] = {k: v for k, v in x[lg].items() if v}
    secs = [list(s) for s in x['sec']]
    for s in secs: assert len(s) == 6 and s[0] <= s[1], (b, s)
    liv.append({'pt': x['pt'], 'es': x['es'], 'sec': secs})

pes = {**pessoas_at.PESSOAS, **pessoas_nt.PESSOAS}
idx = json.load(open(os.path.join(HERE, '..', '..', 'app', 'estudos', 'idx.json'), encoding='utf-8'))
ids = {p[0] for p in idx['P']}
falta = [k for k in pes if k not in ids]
assert not falta, falta

# roteiros conferidos versículo a versículo: [[títuloPT, títuloES, trecho, anoPT, anoES, notaPT, notaES, [[lugar, ref, marca]]]]
lids = {l[0] for l in idx['L']}
for k, fs in roteiros.ROTEIROS.items():
    assert k in pes, k
    it = []
    for f in fs:
        for st in f['s']: assert st[0] in lids, st
        n = f['n'] or ('', '')
        it.append([f['pt'], f['es'], f['r'], f['a'][0], f['a'][1], n[0], n[1], [list(st) for st in f['s']]])
    pes[k] = {**pes[k], 'it': it}

ev = {}
titles = {e[0] for e in idx['E']}
for k, v in eventos.EVENTOS.items():
    assert k in titles, k
    o = {'pt': v['pt'], 'es': v['es']}
    if v.get('dv'): o['dv'] = v['dv']
    ev[k] = o
per = [{'pt': {k: v for k, v in p['pt'].items() if v}, 'es': {k: v for k, v in p['es'].items() if v}} for p in eventos.PERIODOS]
assert len(per) == 11

def dump(o, name):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f: json.dump(o, f, ensure_ascii=False, separators=(',', ':'))
dump(liv, 'livros.json'); dump(pes, 'pessoas.json'); dump({'per': per, 'ev': ev}, 'eventos.json')
print('livros', len(liv), 'pessoas', len(pes), 'acontecimentos', len(ev))
