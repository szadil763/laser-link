#!/usr/bin/env python3
"""
Estojo FECHADO com tampa deslizante para 2, 4 ou 6 carimbos Stilo (60 x 30 x 70 mm), MDF 3 mm.
Gera estojo-carimbos-N.svg com TODAS as pecas na mesma mesa 300 x 400.
No de 6, as laterais, divisorias e guias vao deitadas: e o unico jeito de caber tudo.

A tampa entra pela frente e corre no rasgo das laterais. Duas guias coladas POR FORA cobrem o rasgo (a tampa
nao entorta) e dois puxadores colados na aba (um em cima, um embaixo) formam o ressalto de 9 mm.

Uso:  python3 gerar_estojo.py N [pasta]           frases padrao
      python3 gerar_pedido.py "SAP1:..."          pedido de cliente
Antes de publicar: python3 teste_estojo.py N
"""
import os
import sys

from shapely.geometry import Point, box
from shapely.ops import unary_union

import gerar_caixa as G
from gerar_caixa import (DIV_TABS, INNER_D, MARGEM, OUT_Y, PADRAO, RES, SIDE_TABS, T, BASE_Y, abas_parede, badge_check,
                         build, disk, heart, icone_pedido, linhas_pedido, medal, pencil, rr, smile, star, tabs, tamanho,
                         text_geom)
from logo_sapienza import largura_selo, selo, simbolo

# ------------------------------------------------------------------ folgas (cliente achou 0,1 apertado em out/2026)
FOLGA = 0.3                        # rasgos de 3,3 mm: entra MDF de ate 3,25 mm
FOLGA_DEDO = 0.15                  # dedos das laterais, por lado
PUX_W, PUX_L, KNOB_L = 30.0, 16.0, 12.0   # aba da tampa e pecas do puxador
GUIA_H = 14.0                      # altura da guia colada por fora

SLOT_W = 35.0                      # vao por carimbo (5 mm de folga para os dedos)
PITCH = SLOT_W + T
H_IN = 72.0                        # altura util
SLOT_H = T + FOLGA                 # rasgo da tampa
H_TOP = H_IN + SLOT_H + 6.9        # tira de 6,9 mm acima do rasgo
H_DIV = 40.0
R = SLOT_W / 2
LID_L = OUT_Y - T - 0.5            # para 0,5 mm antes do fundo
SLOT_END = OUT_Y - 2 * T
ICONS = [(heart, 12.0), (star, 6.4), (pencil, 11.0), (medal, 7.0), (badge_check, 6.2), (smile, 6.2)]

N = INNER_X = OUT_X = BASE_X = WALL_TABS = ITENS = None
TITULO = "Carimbos do Professor"


def configurar(n, itens=None, titulo=None):
    global N, INNER_X, OUT_X, BASE_X, WALL_TABS, ITENS, TITULO
    if n not in (2, 4, 6):
        raise SystemExit(f"O estojo existe para 2, 4 ou 6 carimbos, nao para {n}.")
    N = n
    INNER_X = N * SLOT_W + (N - 1) * T
    OUT_X = INNER_X + 2 * T
    BASE_X = OUT_X + 2 * MARGEM
    WALL_TABS = abas_parede(OUT_X)
    ITENS = itens
    TITULO = titulo or "Carimbos do Professor"


def col_x(j):
    return T + SLOT_W / 2 + PITCH * j


def notches(h, nseg):
    seg = h / nseg
    return [box(x0, i * seg, x0 + T, (i + 1) * seg) for x0 in (0, OUT_X - T) for i in range(nseg) if i % 2 == 1]


def icone(k, cx, cy, padrao, pedido):
    """icone do carimbo k: o do pedido, ou o padrao"""
    if ITENS:
        return icone_pedido(ITENS[k], cx, cy, pedido)
    f, tam = ICONS[k]
    return f(tam * padrao, cx, cy)


def make_front():
    g = box(0, 0, OUT_X, H_IN).difference(unary_union(notches(H_IN, 9)))
    g = unary_union([g] + tabs(WALL_TABS))
    eng = []
    for k in range(N):
        cx = col_x(k)
        ls = linhas_pedido(ITENS[k]) if ITENS else [x for x in PADRAO[k] if x]
        eng.append(icone(k, cx, 55.0 if len(ls) == 3 else 52.0, 1.0, 10.0))
        tam, ys = {3: (4.0, (40.0, 33.0, 26.0)), 2: (5.0, (36, 28))}.get(len(ls), (5.0, (31,)))
        eng += [text_geom(x, tam, cx, y, SLOT_W - 4) for x, y in zip(ls, ys)]
    return g, [e for e in eng if e is not None], []


def make_back():
    g = box(0, 0, OUT_X, H_TOP).difference(unary_union(notches(H_TOP, 10)))
    lines, eng = [], []
    for j in range(N):
        cx = col_x(j)
        g = unary_union([g, disk(R, cx, H_TOP).intersection(box(cx - R, H_TOP, cx + R, H_TOP + R))])
        lines += [(cx, H_TOP, rad) for rad in (14.2, 10.6)]
        eng.append(disk(6.6, cx, H_TOP).intersection(box(cx - 7, H_TOP, cx + 7, H_TOP + 7)))
    return unary_union([g] + tabs(WALL_TABS)), eng, lines


def make_side():
    seg_f, seg_b, d = H_IN / 9, H_TOP / 10, FOLGA_DEDO
    cuts = [box(0, i * seg_f - d, T, (i + 1) * seg_f + d) for i in range(0, 9, 2)]
    cuts += [box(OUT_Y - T, i * seg_b - d, OUT_Y, (i + 1) * seg_b + d) for i in range(0, 10, 2)]
    cuts.append(box(-1, H_IN, SLOT_END, H_IN + SLOT_H))             # rasgo da tampa, aberto na frente
    g = box(0, 0, OUT_Y, H_TOP).difference(unary_union(cuts))
    return unary_union([g] + tabs(SIDE_TABS)), [simbolo(28.0, 33.5, 34.0)], []


def make_div():
    g = unary_union([rr(0, 0, INNER_D, H_DIV, 3.0), box(0, 0, INNER_D, 6)] + tabs(DIV_TABS))
    return g, [heart(10.0, INNER_D / 2, 24)], []


def make_lid():
    """y=0 e a FRENTE, y=LID_L e o fundo. 0,4 mm mais estreita que a caixa; a aba de puxar sai para y<0."""
    e = T + 0.3
    g = box(0.2, 0, OUT_X - 0.2, LID_L)
    g = g.difference(unary_union([box(-1, LID_L - T, e, LID_L + 1), box(OUT_X - e, LID_L - T, OUT_X + 1, LID_L + 1)]))
    g = g.difference(box(-1, -1, 5, 5).difference(Point(5, 5).buffer(5, RES)))
    g = g.difference(box(OUT_X - 5, -1, OUT_X + 1, 5).difference(Point(OUT_X - 5, 5).buffer(5, RES)))
    g = unary_union([g, rr(OUT_X / 2 - PUX_W / 2, -PUX_L, OUT_X / 2 + PUX_W / 2, 3.0, 4.0)])
    if N < 4:
        eng = [text_geom(TITULO, 6.5, OUT_X / 2, 31, OUT_X - 16), text_geom("puxe", 3.0, OUT_X / 2, 13.5, 20),
               selo(6.0, OUT_X / 2 + largura_selo(6.0) / 2, 40.0)]
    elif N < 6:      # 155 mm: o selo de 14 mm encostaria no "puxe" e o titulo de 190 mm nao caberia
        eng = [text_geom(TITULO, 8.0, OUT_X / 2, 33, OUT_X - 16), text_geom("puxe", 3.4, OUT_X / 2, 13.5, 20),
               selo(12.0, OUT_X - 8.0, 8.0)]
    else:
        eng = [text_geom(TITULO, 9.0, OUT_X / 2, 33, 190), text_geom("puxe", 3.4, OUT_X / 2, 13.5, 20),
               selo(14.0, OUT_X - 8.0, 8.0)]
    eng += [icone(k, col_x(k), 52.0 if N < 4 else 51.0, 0.8, 8.0) for k in range(N)]
    return g, [x for x in eng if x is not None], []


def make_guia():
    return rr(0, 0, OUT_Y - T - 0.5, GUIA_H, 2.0), [], []


def make_puxador():
    return rr(0, 0, PUX_W, KNOB_L, 4.0), [], []


def pecas():
    return {"base": G.base(N, OUT_X, BASE_X, PITCH, WALL_TABS, FOLGA), "fundo": make_back(), "frente": make_front(),
            "tampa": make_lid(), "lat_esq": make_side(), "lat_dir": make_side(),
            **{f"div{i}": make_div() for i in range(1, N)},
            "guia_esq": make_guia(), "guia_dir": make_guia(), "puxador_a": make_puxador(), "puxador_b": make_puxador()}


def arrumar(p):
    """Posicao de cada peca na mesa. Devolve None se nao couber."""
    if N == 6:
        M, GAP = 3.4, 3.0
        place, y = {}, M
        for k in ("base", "fundo", "frente", "tampa"):
            place[k] = (M, y)
            y += tamanho(p[k][0])[1] + GAP
        y -= PUX_L                                    # as laterais ficam dos dois lados da aba da tampa
        x_aba = M - 0.2 + OUT_X / 2
        lw, lh = tamanho(p["lat_esq"][0])
        place["lat_esq"] = (M, y, True)
        place["lat_dir"] = (x_aba + PUX_W / 2 + GAP, y, True)
        x = place["lat_dir"][0] + lh + GAP
        for k in ("guia_esq", "guia_dir"):
            place[k] = (x, y, True)
            x += GUIA_H + GAP
        place["puxador_a"], place["puxador_b"] = (x, y), (x, y + KNOB_L + GAP)
        dw = tamanho(p["div1"][0])[0]
        for i in range(1, N):
            place[f"div{i}"] = (M + BASE_X + GAP, M + (i - 1) * (dw + GAP), True)
        return place
    X0, Y0, GAP = 5.0, 5.0, 4.0
    place, x, y, larg = {}, X0, Y0, 0.0
    for k, (g, _, _) in p.items():
        w, h = tamanho(g)
        if y + h > 395.0 and y > Y0:
            x, y, larg = x + larg + GAP, Y0, 0.0
        if x + w > 295.0:
            return None
        place[k] = (x, y)
        y, larg = y + h + GAP, max(larg, w)
    return place


def main(pasta="."):
    p = pecas()
    place = arrumar(p)
    if place is None:
        raise SystemExit(f"O estojo de {N} nao cabe na mesa 300 x 400. Nada foi gravado.")
    build(p, place, os.path.join(pasta, f"estojo-carimbos-{N}.svg"), f"Estojo com tampa para {N} carimbos Stilo, todas as pecas na mesma mesa")
    print(f"estojo montado: base {BASE_X:.0f} x {BASE_Y:.0f} mm, altura {H_TOP + R + T:.1f} mm no fundo com os arcos")


if __name__ == "__main__":
    configurar(int(sys.argv[1]) if len(sys.argv) > 1 else 6)
    main(sys.argv[2] if len(sys.argv) > 2 else ".")
