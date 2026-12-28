#!/usr/bin/env python3
"""Confere o encaixe do estojo nas pecas desenhadas:  python3 teste_estojo.py [N ...]   (padrao: 2 4 6)
Nao substitui cortar uma peca de teste em MDF."""
import sys

from shapely.affinity import rotate
from shapely.geometry import LineString, box

import gerar_estojo as E

falhas = 0


def ok(nome, valor, minimo):
    global falhas
    bom = valor >= minimo - 0.005
    falhas += not bom
    print(f'  {"ok    " if bom else "FALHOU"} {nome}: {valor:.2f} mm (minimo {minimo})')


def faixas(g, x):
    i = g.intersection(LineString([(x, -1), (x, 200)]))
    return [(s.bounds[1], s.bounds[3]) for s in (getattr(i, 'geoms', None) or [i]) if s.length > 1e-6]


def folga(a, b):
    """menor folga entre os dedos de duas pecas; negativa = uma entra na outra"""
    return min(max(b0 - a1, a0 - b1) for a0, a1 in a for b0, b1 in b)


for n in [int(x) for x in sys.argv[1:]] or [2, 4, 6]:
    E.configurar(n)
    print(f'Estojo de {n}:')
    T, lateral, tampa = E.T, E.make_side()[0], E.make_lid()[0]
    for nome, g, y in (('frente', E.make_front()[0], T / 2), ('fundo', E.make_back()[0], E.OUT_Y - T / 2)):
        ok(f'dedos {nome} x laterais', min(folga(faixas(g, x), faixas(lateral, y)) for x in (T / 2, E.OUT_X - T / 2)), 0.14)
    ok('tampa no rasgo (altura)', E.SLOT_H - T, 0.3)
    ok('tampa entre as guias (total)', E.OUT_X - (tampa.bounds[2] - tampa.bounds[0]), 0.4)
    tras = tampa.intersection(LineString([(-5, E.LID_L - 0.5), (E.OUT_X + 5, E.LID_L - 0.5)])).length
    ok('parte de tras da tampa entre as laterais (total)', E.INNER_X - tras, 0.6)
    ok('tampa ate o fundo', E.OUT_Y - T - E.LID_L, 0.5)
    corpo, ang = box(0.2, 0, E.OUT_X - 0.2, E.SLOT_END), 0.0
    while ang < 5 and rotate(corpo, ang + 0.01).bounds[2] - rotate(corpo, ang + 0.01).bounds[0] <= E.OUT_X:
        ang += 0.01
    print(f'         a tampa so consegue entortar {ang:.2f} graus')
sys.exit(1 if falhas else 0)
