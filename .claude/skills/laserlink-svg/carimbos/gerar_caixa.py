#!/usr/bin/env python3
"""
Caixa ABERTA (porta-carimbos) para 2, 4 ou 6 carimbos Stilo (corpo 60 x 30 x 70 mm), MDF 3 mm.
Gera caixa-carimbos-N.svg para o LaserLink (mesa 300 x 400 mm).

Cores: corte = vermelho | gravar linha = azul | gravar preenchido = preto.

Uso:  python3 gerar_caixa.py N [saida.svg]        frases padrao
      python3 gerar_pedido.py "SAP1:..."          pedido de cliente
"""
import math
import sys

import numpy as np
import shapely
from shapely.affinity import rotate, scale as sscale, translate
from shapely.geometry import Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

from logo_sapienza import BOLD, abrir_fonte, largura_selo, letras, selo, simbolo
from vetores import sem_miolo, separar_caminhos

# ----------------------------------------------------------------- parametros
T = 3.0                    # espessura do MDF
FOLGA = 0.1                # folga dos encaixes da caixa aberta (o estojo usa 0,3)
STAMP_L, STAMP_W, STAMP_H = 60.0, 30.0, 70.0   # carimbo (C x L x A)
SLOT_W = STAMP_W + 1.0     # 31 mm por carimbo
INNER_D = STAMP_L + 1.0    # 61 mm de profundidade util
OUT_Y = INNER_D + 2 * T    # 67 mm
MARGEM = 3.0               # beirada da base
BASE_Y = OUT_Y + 2 * MARGEM
H_FRONT = 40.0             # frente e divisorias (o carimbo sobra 30 mm)
H_BACK = 96.0              # painel de tras (sem os arcos)
ARC_R = SLOT_W / 2
SEG = 8.0                  # altura de cada dedo das juntas de canto
PITCH = SLOT_W + T         # 34 mm entre carimbos
RES = 24                   # pontos por quarto de circulo
SIDE_TABS = [(14, 30), (37, 53)]
DIV_TABS = [(8, 22), (39, 53)]
PADRAO = [("Amei!", None), ("Ficou", "lindo!"), ("Para", "casa!"), ("Parabéns!", None), ("Muito", "bem!"), ("Capricho!", None)]

N = INNER_X = OUT_X = BASE_X = WALL_TABS = ITENS = None
TITULO = "Carimbos do Professor"


def abas_parede(out_x):
    """abas da frente e do fundo, distribuidas conforme a largura"""
    if out_x >= 150:
        return [(c - 12, c + 12) for c in (out_x * 0.193, out_x / 2, out_x * 0.807)]
    w = 12.0 if out_x >= 100 else 8.0
    return [(c - w, c + w) for c in (out_x * 0.25, out_x * 0.75)]


def configurar(n, itens=None, titulo=None):
    """Recalcula as medidas para n carimbos (2, 4 ou 6) e guarda o pedido personalizado."""
    global N, INNER_X, OUT_X, BASE_X, WALL_TABS, ITENS, TITULO
    if n not in (2, 4, 6):
        raise SystemExit(f"A caixa existe para 2, 4 ou 6 carimbos, nao para {n}.")
    N = n
    INNER_X = N * SLOT_W + (N - 1) * T
    OUT_X = INNER_X + 2 * T
    BASE_X = OUT_X + 2 * MARGEM
    WALL_TABS = abas_parede(OUT_X)
    ITENS = itens
    TITULO = titulo or "Carimbos do Professor"


# ------------------------------------------------------------------- texto
def text_geom(txt, cap_h, cx, baseline, max_w=None):
    """Texto como poligono (y para cima), centralizado em cx."""
    g = unary_union(letras(txt, BOLD)[0])
    s = cap_h / abrir_fonte(BOLD)[0]["OS/2"].sCapHeight
    minx, _, maxx, _ = g.bounds
    if max_w and (maxx - minx) * s > max_w:
        s = max_w / (maxx - minx)
    g = sscale(g, s, s, origin=(0, 0))
    minx, _, maxx, _ = g.bounds
    return translate(g, cx - (minx + maxx) / 2, baseline)


# ------------------------------------------------------------------- icones padrao
def disk(r, cx=0, cy=0):
    return Point(cx, cy).buffer(r, RES)


def star(r, cx=0, cy=0, inner=0.45):
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5
        rr_ = r if i % 2 == 0 else r * inner
        pts.append((cx + rr_ * math.cos(a), cy + rr_ * math.sin(a)))
    return Polygon(pts)


def heart(s, cx=0, cy=0):
    pts = []
    for i in range(120):
        t = 2 * math.pi * i / 120
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * s / 34, cy + (y + 2.5) * s / 34))
    return Polygon(pts)


def check(s, cx=0, cy=0):
    k = s / 10
    pts = [(-4, 0), (-2.6, 1.4), (-1, -0.8), (3.6, 4.6), (5, 3.2), (-1, -3.6)]
    return Polygon([(cx + x * k, cy + y * k) for x, y in pts]).buffer(0)


def pencil(s, cx=0, cy=0):
    k = s / 10
    body = Polygon([(-1.6, 3.6), (1.6, 3.6), (1.6, -2.6), (-1.6, -2.6)])
    tip = Polygon([(-1.6, -3.2), (1.6, -3.2), (0, -5.4)])
    ferr = Polygon([(-1.6, 4.6), (1.6, 4.6), (1.6, 5.4), (-1.6, 5.4)])
    g = unary_union([body, ferr, box(-1.6, -3.3, 1.6, -2.6), tip]).difference(box(-2, 3.7, 2, 4.5))
    g = g.difference(box(-2, -2.65, 2, -2.35))
    return translate(sscale(rotate(g, 40, origin=(0, 0)), k, k, origin=(0, 0)), cx, cy)


def smile(r, cx=0, cy=0):
    g = disk(r, cx, cy)
    for sx in (-0.38, 0.38):
        g = g.difference(disk(r * 0.13, cx + sx * r, cy + r * 0.25))
    anel = disk(r * 0.58, cx, cy).difference(disk(r * 0.40, cx, cy))
    return g.difference(anel.intersection(box(cx - r, cy - r, cx + r, cy - r * 0.1)))


def medal(r, cx=0, cy=0):
    disc = disk(r * 0.62, cx, cy - r * 0.25).difference(star(r * 0.42, cx, cy - r * 0.22, 0.45))
    fita = [Polygon([(cx + s * r * 0.55, cy + r * 0.95), (cx + s * r * 0.12, cy + r * 0.95),
                     (cx - s * r * 0.1, cy + r * 0.2), (cx + s * r * 0.33, cy + r * 0.2)]) for s in (-1, 1)]
    return unary_union([disc] + fita)


def badge_check(r, cx=0, cy=0):
    return disk(r, cx, cy).difference(check(r * 1.15, cx, cy))


# ------------------------------------------------------------------- pedido
def icone_pedido(d, cx, cy, tam):
    """icone do pedido (os mesmos desenhos do editor), centrado em (cx, cy), y para cima"""
    import carimbo_svg as C
    ic = C.icones()
    if d["i"] not in ic:
        return None
    g = C.icone_geom(d["i"], ic, -tam / 2, -tam / 2, tam)
    return translate(sscale(g, 1, -1, origin=(0, 0)), cx, cy)


def linhas_pedido(d):
    return [x for x in ((d.get(k) or "").strip() for k in ("t1", "t2", "t3")) if x]


# ------------------------------------------------------------------- pecas
def rr(minx, miny, maxx, maxy, r):
    return box(minx + r, miny + r, maxx - r, maxy - r).buffer(r, RES)


def finger_notches(h, ends, parity, seg=SEG):
    return [box(x0, i * seg, x0 + T, (i + 1) * seg)
            for x0 in ends for i in range(int(round(h / seg))) if i % 2 == parity]


def tabs(ranges):
    return [box(a, -T, b, 0) for a, b in ranges]


def col_x(j):
    return T + SLOT_W / 2 + PITCH * j


def make_front():
    g = box(0, 0, OUT_X, H_FRONT).difference(unary_union(finger_notches(H_FRONT, [0, OUT_X - T], 1)))
    g = unary_union([g] + tabs(WALL_TABS))
    eng = []
    if ITENS:
        for j, d in enumerate(ITENS):
            cx, ls = col_x(j), linhas_pedido(d)
            gi = icone_pedido(d, cx, *((31.0, 9.0) if len(ls) == 3 else (29.0, 11.0)))
            if gi is not None:
                eng.append(gi)
            tam, ys = {3: (3.6, (21.0, 14.5, 8.0)), 2: (4.2, (17.5, 10.0))}.get(len(ls), (4.6, (13.5,)))
            for x, y in zip(ls, ys):
                eng.append(text_geom(x, tam, cx, y, SLOT_W - 4))
        return g, eng, []
    icones = [(heart, 10.5), (star, 5.4), (pencil, 9.5), (medal, 6.0), (badge_check, 5.2), (smile, 5.2)]
    for j, ((l1, l2), (ic, tam)) in enumerate(list(zip(PADRAO, icones))[:N]):
        cx = col_x(j)
        eng.append(ic(tam, cx, 29.5))
        if l2:
            eng += [text_geom(l1, 4.6, cx, 17.5, SLOT_W - 4), text_geom(l2, 4.6, cx, 10.0, SLOT_W - 4)]
        else:
            eng.append(text_geom(l1, 4.6, cx, 13.5, SLOT_W - 4))
    return g, eng, []


def make_back():
    g = box(0, 0, OUT_X, H_BACK).difference(unary_union(finger_notches(H_BACK, [0, OUT_X - T], 1)))
    lines, eng = [], []
    for j in range(N):
        cx = col_x(j)
        g = unary_union([g, disk(ARC_R, cx, H_BACK).intersection(box(cx - ARC_R, H_BACK, cx + ARC_R, H_BACK + ARC_R))])
        lines += [(cx, H_BACK, rad) for rad in (12.4, 9.0)]
        eng.append(disk(5.2, cx, H_BACK).intersection(box(cx - 6, H_BACK, cx + 6, H_BACK + 6)))
    g = unary_union([g] + tabs(WALL_TABS))
    if N >= 6:
        eng += [text_geom(TITULO, 7.0, 73.0, 80.5, 128), selo(13.0, OUT_X - 10.0, 77.5)]
    elif N >= 4:
        reg = OUT_X - 8 - largura_selo(11.0) - 12
        eng += [text_geom(TITULO, 6.0, 6 + reg / 2, 81.5, reg), selo(11.0, OUT_X - 8.0, 78.5)]
    else:
        eng += [text_geom(TITULO, 5.0, OUT_X / 2, 84.5, OUT_X - 14), selo(7.0, OUT_X / 2 + largura_selo(7.0) / 2, 72.5)]
    return g, eng, lines


def side_profile():
    p0, p1, p2, p3 = (20, H_FRONT), (40, H_FRONT), (46, H_BACK), (OUT_Y - T, H_BACK)
    pts = []
    for i in range(61):
        t = i / 60
        k = ((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3)
        pts.append(tuple(sum(w * p[e] for w, p in zip(k, (p0, p1, p2, p3))) for e in (0, 1)))
    return pts


def make_side():
    pts = [(0, 0), (OUT_Y, 0), (OUT_Y, H_BACK), (OUT_Y - T, H_BACK)] + list(reversed(side_profile())) + [(0, H_FRONT)]
    g = Polygon(pts).buffer(0)
    g = g.difference(unary_union(finger_notches(H_FRONT, [0], 0) + finger_notches(H_BACK, [OUT_Y - T], 0)))
    return unary_union([g] + tabs(SIDE_TABS)), [simbolo(24.0, 33.5, 22.0)], []


def make_divider():
    g = unary_union([rr(0, 0, INNER_D, H_FRONT, 3.0), box(0, 0, INNER_D, 6)] + tabs(DIV_TABS))
    return g, [heart(10.0, INNER_D / 2, 24)], []


def base(n, out_x, base_x, pitch, wall_tabs, folga):
    """base com os rasgos de todas as abas (usada tambem pelo estojo)"""
    s, f, sl = T + folga, folga / 2, []
    for yc in (MARGEM + T / 2, MARGEM + OUT_Y - T / 2):
        sl += [box(MARGEM + a - f, yc - s / 2, MARGEM + b + f, yc + s / 2) for a, b in wall_tabs]
    for xc in (MARGEM + T / 2, MARGEM + out_x - T / 2):
        sl += [box(xc - s / 2, MARGEM + a - f, xc + s / 2, MARGEM + b + f) for a, b in SIDE_TABS]
    for i in range(1, n):
        xc = MARGEM + i * pitch + T / 2
        sl += [box(xc - s / 2, MARGEM + T + a - f, xc + s / 2, MARGEM + T + b + f) for a, b in DIV_TABS]
    return rr(0, 0, base_x, BASE_Y, 6.0).difference(unary_union(sl)), [], []


# ---------------------------------------------------------------- saida SVG
def _ring(coords):
    return "M" + " L".join(f"{x:.3f},{y:.3f}" for x, y in list(coords)[:-1]) + " Z"


def geom_path(g, tf):
    parts = []
    for p in ([g] if g.geom_type == "Polygon" else list(getattr(g, "geoms", []))):
        if p.is_empty or p.geom_type != "Polygon":
            continue
        p = orient(p, 1.0)
        parts += [_ring([tf(x, y) for x, y in r.coords]) for r in (p.exterior, *p.interiors)]
    return " ".join(parts)


def tamanho(g):
    a, b, c, d = g.bounds
    return c - a, d - b


def build(pieces, place, out, titulo):
    """Confere (gravacao dentro da peca, tudo na mesa, 2 mm entre pecas) e grava o SVG da mesa 300 x 400.
    place[peca] = (x, y) ou (x, y, True) para deitar a peca (giro de 90 graus, sem espelhar)."""
    cut, fill, line, boxes = [], [], [], []
    for k, (g, eng, lines) in pieces.items():
        minx, miny, _, maxy = g.bounds
        px, py, deitada = (*place[k], False)[:3]

        def tf(x, y, minx=minx, miny=miny, maxy=maxy, px=px, py=py, deitada=deitada):
            return (px + y - miny, py + x - minx) if deitada else (px + x - minx, py + maxy - y)

        if g.geom_type != "Polygon":
            raise SystemExit(f"Peca {k} saiu partida em pedacos. Nada foi gravado.")
        cut.append(f'<path id="{k}" d="{geom_path(g, tf)}" fill="none" stroke="#ff0000" stroke-width="0.2"/>')
        for e in eng:
            if e.is_empty:
                continue
            if not g.buffer(0.01).contains(e):
                raise SystemExit(f"Gravacao sai para fora da peca {k}. Nada foi gravado.")
            fill += [f'<path d="{geom_path(q, tf)}" fill="#000000" stroke="none"/>' for q in sem_miolo(e)]
        for cx, cy, r in lines:
            pts = [tf(cx + r * math.cos(math.pi * i / 90), cy + r * math.sin(math.pi * i / 90)) for i in range(91)]
            line.append('<path d="M' + " L".join(f"{x:.3f},{y:.3f}" for x, y in pts) + '" fill="none" stroke="#0000ff" stroke-width="0.2"/>')
        boxes.append((k, shapely.transform(g, lambda c: np.column_stack(tf(c[:, 0], c[:, 1])))))
    for k, g in boxes:
        a, b, c, d = g.bounds
        if a < 0 or b < 0 or c > 300 or d > 400:
            raise SystemExit(f"Peca {k} fora da mesa 300 x 400. Nada foi gravado.")
    for i, (k, g) in enumerate(boxes):
        for q, h in boxes[i + 1:]:
            if g.distance(h) < 2.0:
                raise SystemExit(f"Pecas {k} e {q} a menos de 2 mm uma da outra. Nada foi gravado.")
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="300mm" height="400mm" viewBox="0 0 300 400" data-laserlink="mesa">\n'
           f'<!-- {titulo}, MDF 3 mm. Vermelho=cortar, azul=gravar linha, preto=gravar preenchido -->\n'
           + "\n".join(line + fill + cut) + "\n</svg>\n")
    with open(out, "w", encoding="utf-8") as f:
        f.write(separar_caminhos(svg))
    print(f"ok: {out} | {len(pieces)} pecas | uso da mesa {max(g.bounds[2] for _, g in boxes):.0f} x {max(g.bounds[3] for _, g in boxes):.0f} mm")


def pecas():
    return {"base": base(N, OUT_X, BASE_X, PITCH, WALL_TABS, FOLGA), "fundo": make_back(), "frente": make_front(),
            "lat_esq": make_side(), "lat_dir": make_side(), **{f"div{i}": make_divider() for i in range(1, N)}}


def main(out):
    p = pecas()
    X0, Y0, GAP = 5.0, 5.0, 4.0
    place, y = {}, Y0
    for k in ("base", "fundo", "frente"):
        place[k] = (X0, y)
        y += tamanho(p[k][0])[1] + GAP
    xs = X0 + BASE_X + GAP
    place["lat_esq"] = (xs, Y0)
    place["lat_dir"] = (xs, Y0 + tamanho(p["lat_esq"][0])[1] + GAP)
    dw, dh = tamanho(p["div1"][0])
    for i in range(1, N):
        place[f"div{i}"] = (X0 + (i - 1) % 3 * (dw + GAP), y + (i - 1) // 3 * (dh + GAP))
    build(p, place, out, f"Caixa aberta para {N} carimbos Stilo")
    print(f"caixa montada: base {BASE_X:.0f} x {BASE_Y:.0f} mm, altura {H_BACK + ARC_R + T:.1f} mm")


if __name__ == "__main__":
    configurar(int(sys.argv[1]) if len(sys.argv) > 1 else 6)
    main(sys.argv[2] if len(sys.argv) > 2 else f"caixa-carimbos-{N}.svg")
