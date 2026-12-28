#!/usr/bin/env python3
"""Gera o arquivo de producao dos carimbos Sapienza a partir do codigo de pedido (SAP1:...).

Uso:
  python3 carimbo_svg.py "SAP1:..." --saida pedido-ana [--altura 13] [--sem-reforco]

Saidas (1 unidade = 1 mm), NEGATIVAS e ESPELHADAS (o laser queima o fundo e deixa a arte):
  carimbos-N.svg   mesa 300x400 com os N carimbos (fundo preto = gravar, contorno vermelho = cortar),
                   material "borracha carimbo"
  prova-N.png      prova em leitura normal (positiva) para o cliente
Peca e contorno de corte: W x H = 35 x 13 mm (H=13 desde 29/11/2026: 16 nao entrava na maquina de carimbo).
Modo reforcado (padrao): letras priorizadas, linhas o mais grossas possivel mantendo vao minimo entre letras.
"""
import argparse, base64, json, os, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from shapely.geometry import Polygon, LineString, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
from svgelements import SVG, Path, Shape
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
W, H = 35.0, 13.0
PAD, ICONE_MAX, COMP, LINHA_K, GAP_ICONE = 0.6, 6.5, 0.2, 0.90, 0.8   # modo reforcado
TRACO_ICONE, TRACO_MOLDURA, TRACO_DATA, GAP_MIN = 2.6, (0.8, 0.5), 0.45, 0.15
MATERIAL = 'borracha carimbo'
INS_M1, TRK_MAX = 0.9, 0.10   # recuo da arte dentro da moldura simples; tracking maximo (mm) que usa a folga de largura para abrir os vaos
FONTES = {  # nome no editor -> (arquivo, peso)
    'Poppins': 'poppins-latin-700-normal.woff', 'Fredoka': 'fredoka-latin-600-normal.woff',
    'Baloo 2': 'baloo-2-latin-700-normal.woff', 'Chewy': 'chewy-latin-400-normal.woff',
    'Patrick Hand': 'patrick-hand-latin-400-normal.woff', 'Caveat': 'caveat-latin-700-normal.woff',
    'Pacifico': 'pacifico-latin-400-normal.woff', 'Dancing Script': 'dancing-script-latin-700-normal.woff',
    'Lobster': 'lobster-latin-400-normal.woff', 'Permanent Marker': 'permanent-marker-latin-400-normal.woff',
    'Bebas Neue': 'bebas-neue-latin-400-normal.woff', 'Playfair Display': 'playfair-display-latin-700-normal.woff'}
_cache = {}


def fonte(nome):
    if nome not in FONTES:
        raise SystemExit(f'Fonte desconhecida: {nome}')
    if nome not in _cache:
        f = TTFont(os.path.join(AQUI, 'fontes', FONTES[nome]))
        _cache[nome] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm, f['hmtx'])
    return _cache[nome]


def icones():
    html = open(os.path.join(AQUI, 'editor-carimbo.html'), encoding='utf-8').read()
    bloco = html[html.index('var ICONES={') + 12: html.index('};', html.index('var ICONES={'))]
    return dict(re.findall(r"(\w+):'(<.*?>)'(?=,\s*\n|\s*$)", bloco, flags=re.S))


def amostra(path_d, n=24):
    p = Path(path_d)
    subs = []
    for sp in p.as_subpaths():
        pts = []
        segs = [sg for sg in Path(sp) if sg.__class__.__name__ != 'Move']
        for k, seg in enumerate(segs):
            t = np.linspace(0, 1, n if seg.__class__.__name__ != 'Line' else 2)
            ultimo = k == len(segs) - 1
            for u in (t if (ultimo or not pts) else t[:-1]) if not (pts and not ultimo) else t[:-1]:
                q = seg.point(u)
                pts.append((q.x, q.y))
        if len(pts) >= 2:
            subs.append(pts)
    return subs


def geom_glifo(d):
    """contornos do glifo -> área (regra par-ímpar)"""
    g = Polygon()
    for pts in amostra(d, 16):
        if len(pts) >= 3:
            g = g.symmetric_difference(Polygon(pts).buffer(0))
    return g


def largura100(txt, nome):
    f, gs, cmap, upm, hmtx = fonte(nome)
    return sum(hmtx[cmap.get(ord(c), 0) if cmap.get(ord(c)) is None else cmap[ord(c)]][0] for c in txt) / upm  # em "em"


def texto_geom(txt, nome, tam, cx, baseline, trk=0.0):
    f, gs, cmap, upm, hmtx = fonte(nome)
    adv = [hmtx[cmap[ord(c)]][0] if ord(c) in cmap else 0 for c in txt]
    total = sum(adv) * tam / upm + trk * (len(txt) - 1)
    x = cx - total / 2
    geo = Polygon()
    for c, a in zip(txt, adv):
        if ord(c) in cmap and c != ' ':
            pen = SVGPathPen(gs)
            tp = TransformPen(pen, (tam / upm, 0, 0, -tam / upm, x, baseline))
            gs[cmap[ord(c)]].draw(tp)
            geo = geo.union(geom_glifo(pen.getCommands()))
        x += a * tam / upm + trk
    return geo


def icone_geom(nome, ic, x, y, s):
    corpo = ic[nome]
    svg = SVG.parse(__import__('io').StringIO(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">{corpo}</svg>'))
    partes = []
    for el in svg.elements():
        if not isinstance(el, Shape):
            continue
        p = Path(el)
        for pts in amostra(p.d(), 28):
            if len(pts) >= 2:
                partes.append(LineString(pts).buffer(TRACO_ICONE / 2, 8))
    g = unary_union(partes)
    g = affinity.scale(g, s / 24, s / 24, origin=(0, 0))
    return affinity.translate(g, x, y)


def moldura_geom(m):
    if m == 0:
        return Polygon()
    def anel(inset, rx, sw):
        ext = box(inset + rx, inset + rx, W - inset - rx, H - inset - rx).buffer(rx, 12)
        return ext.buffer(sw / 2).difference(ext.buffer(-sw / 2))
    g = anel(0.6, 1.2, TRACO_MOLDURA[0])
    if m == 2:
        g = g.union(anel(1.7, 0.6, TRACO_MOLDURA[1]))
    return g


def eh_data(t):
    return bool(t) and set(t.strip()) <= set('_/-. ')


def layout(d, ic):
    pad = PAD
    ins = 0 if d['m'] == 0 else (INS_M1 if d['m'] == 1 else 2.3)
    x0 = y0 = pad + ins
    w, h = W - 2 * x0, H - 2 * y0
    tem = bool(d['i']) and d['i'] in ic
    linhas = [s for s in (d['t1'], d['t2'], d.get('t3', '')) if s and s.strip()]
    S = min(h, ICONE_MAX) if (tem and ICONE_MAX) else (h if tem else 0)
    gap = GAP_ICONE if (tem and linhas) else 0
    tx, tw, ix = x0, w, x0
    if tem and linhas:
        tw = w - S - gap
        if d['l'] == 'esq':
            tx = x0 + S + gap
        else:
            ix = x0 + tw + gap
    elif tem:
        ix = x0 + (w - S) / 2
    r = {'ic': (ix, y0, S) if tem else None, 'linhas': [], 'tam': 0}
    if linhas:
        mx = max(largura100(s, d['f']) for s in linhas)
        tam = min(tw / mx, h / (len(linhas) * LINHA_K), 8)
        r['tam'] = tam
        for k, s in enumerate(linhas):
            cy = y0 + h * (k + 0.5) / len(linhas)
            n = len(s)
            folga = tw - largura100(s, d['f']) * tam
            trk = 0.0 if (eh_data(s) or n < 2 or not COMP) else max(0.0, min(TRK_MAX, folga / (n - 1)))
            r['linhas'].append((s, tx + tw / 2, cy + 0.34 * tam, trk))
    return r


def _contagem(t):
    ps = [t] if isinstance(t, Polygon) else list(getattr(t, 'geoms', []))
    return len(ps), sum(len(p.interiors) for p in ps)


def _vao_min(t):
    ps = [t] if isinstance(t, Polygon) else list(getattr(t, 'geoms', []))
    return min((a.distance(b) for i, a in enumerate(ps) for b in ps[i + 1:]), default=9.0)


def compensar(t, data=False):
    """Engorda o texto o MAXIMO que mantem GAP_MIN mm de vao entre letras e sem fechar letras."""
    if COMP <= 0 or t.is_empty:
        return t
    base = _contagem(t)
    if data:   # linha de data: tracos de TRACO_DATA mm, barras separadas das barras inclinadas por 0,4 mm
        ps = list(t.geoms) if hasattr(t, 'geoms') else [t]
        barras = [q for q in ps if (q.bounds[3] - q.bounds[1]) < 0.6]
        incl = [q for q in ps if (q.bounds[3] - q.bounds[1]) >= 0.6]
        yb = (sum((q.bounds[1] + q.bounds[3]) / 2 for q in barras) / len(barras) + TRACO_DATA / 2 + 0.0) if barras else None
        fat = []
        for q in incl:
            x0, y0, x1, y1 = q.bounds
            yb_ = yb if yb is not None else y1
            h = TRACO_DATA / 2
            fat.append(LineString([(x0 - 0.04 + h, yb_), (x1 - 0.10 - h + 0.0, y0 - 0.07)]).buffer(h, 8, cap_style=2))
        sl = unary_union(fat) if fat else Polygon()
        out = []
        for q in barras:
            e = (TRACO_DATA - (q.bounds[3] - q.bounds[1])) / 2
            b = box(q.bounds[0], q.bounds[1] - max(e, 0), q.bounds[2], q.bounds[3] + max(e, 0))
            out.append(b.difference(sl.buffer(0.45, 8)) if not sl.is_empty else b)
        return unary_union(out + ([sl] if not sl.is_empty else []))
    lo, hi = 0.0, COMP
    for _ in range(14):
        mid = (lo + hi) / 2
        u = t.buffer(mid, 8)
        if _contagem(u) == base and _vao_min(u) >= GAP_MIN:
            lo = mid
        else:
            hi = mid
    return t.buffer(lo, 8) if lo > 0 else t


def arte(d, ic):
    r = layout(d, ic)
    g = moldura_geom(d['m'])
    if r['ic']:
        x, y, s = r['ic']
        g = g.union(icone_geom(d['i'], ic, x, y, s))
    ls = [compensar(texto_geom(s, d['f'], r['tam'], cx, by, trk), eh_data(s)) for s, cx, by, trk in r['linhas']]
    # linha de data no meio: centraliza a folga entre a linha de cima e a de baixo (os sublinhados nao encostam nas letras)
    for i, (s, *_r) in enumerate(r['linhas']):
        if eh_data(s) and 0 < i < len(ls) - 1:
            u = (ls[i - 1].distance(ls[i]) - ls[i].distance(ls[i + 1])) / 2
            ls[i] = affinity.translate(ls[i], 0, -u)
    for t in ls:
        g = g.union(t)
    return g, r


def aneis(g):
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, 'geoms', []))
    for p in polys:
        if p.is_empty or not isinstance(p, Polygon):
            continue
        for ring in [p.exterior, *p.interiors]:
            yield list(ring.coords)[:-1]


def para_path(g):
    return ' '.join('M' + ' L'.join(f'{x:.3f} {y:.3f}' for x, y in c) + ' Z' for c in aneis(g))


def decodificar(cod):
    # SAP2 = mesmo formato do SAP1; o site usa esse prefixo quando algum carimbo tem linha 3
    if not cod.startswith(('SAP1:', 'SAP2:')):
        raise SystemExit('Codigo invalido: precisa comecar com SAP1: ou SAP2:')
    o = json.loads(base64.b64decode(cod[5:]).decode('utf-8'))
    itens = [dict(t1=a[0], t2=a[1], f=a[2], i=a[3], l=a[4], m=int(a[5]), t3=(a[6] if len(a) > 6 else '')) for a in o['s']]
    return o, itens


def folha_mesa(pecas, titulo='Carimbos'):
    """Mesa 300x400: cada peca = retangulo preto (fundo) XOR arte espelhada (par-impar); contorno vermelho 35 x H."""
    cols = int((300 - 10) // (W + 4))
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="300mm" height="400mm" viewBox="0 0 300 400" '
           f'data-laserlink="mesa" data-laserlink-material="{MATERIAL}">',
           '<!-- Carimbos negativados: preto = gravar o fundo (deixa so a arte), vermelho = cortar o contorno -->']
    reds = []
    for n, g in enumerate(pecas):
        ox, oy = 5 + (n % cols) * (W + 4), 5 + (n // cols) * (H + 4)
        esp = affinity.scale(g, -1, 1, origin=(W / 2, H / 2))
        esp = affinity.translate(esp, ox, oy)
        out.append(f'<path fill="#000000" stroke="none" d="M{ox:.3f} {oy:.3f} L{ox:.3f} {oy + H:.3f} L{ox + W:.3f} {oy + H:.3f} L{ox + W:.3f} {oy:.3f} Z"/>')
        for c in aneis(esp):
            out.append('<path fill="#000000" stroke="none" d="M' + ' L'.join(f'{x:.3f} {y:.3f}' for x, y in c) + ' Z"/>')
        reds.append(f'<rect x="{ox:.2f}" y="{oy:.2f}" width="{W:g}" height="{H:g}" rx="1" fill="none" stroke="#ff0000" stroke-width="0.2"/>')
    return '\n'.join(out + reds + ['</svg>']) + '\n'


def prova_png(g, caminho):
    import cairosvg
    d = para_path(g)
    cairosvg.svg2png(bytestring=(f'<svg xmlns="http://www.w3.org/2000/svg" width="{(W+2)*20}" height="{(H+2)*20}" viewBox="-1 -1 {W+2} {H+2}">'
        f'<rect x="-1" y="-1" width="{W+2}" height="{H+2}" fill="#FBFAF6"/><rect x="0" y="0" width="{W}" height="{H}" rx="1" fill="none" stroke="#d8d2c3" stroke-width="0.12" stroke-dasharray="0.6 0.6"/>'
        f'<path d="{d}" fill="#1B1B1B" fill-rule="evenodd"/></svg>').encode(), write_to=caminho)


def relatorio(g, r):
    """tamanho da letra, traco medio de cada linha e menor vao entre letras (para informar na entrega)"""
    out = []
    for s_, cx, by, trk in r['linhas']:
        t = compensar(texto_geom(s_, ARGS_F, r['tam'], cx, by, trk), eh_data(s_))
        out.append((s_, round(2 * t.area / t.length, 2), None if eh_data(s_) else round(_vao_min(t), 2)))
    return out


ARGS_F = 'Bebas Neue'


def gerar(itens, ic, saida):
    """grava carimbos-N.svg e as provas, e imprime letra, traco e vao de cada linha"""
    global ARGS_F
    os.makedirs(saida, exist_ok=True)
    pecas = []
    for n, d in enumerate(itens, 1):
        ARGS_F = d['f']
        g, r = arte(d, ic)
        pecas.append(g)
        if r['linhas'] and r['tam'] < 2.3:
            print(f'AVISO: carimbo {n} com letra pequena ({r["tam"]:.1f} mm).')
        for s_, tr, vao in relatorio(g, r):
            print(f'  carimbo {n}: "{s_}" letra {r["tam"]:.2f} mm, traco {tr} mm, menor vao {vao}')
        prova_png(g, os.path.join(saida, f'prova-{n}.png'))
    open(os.path.join(saida, f'carimbos-{len(itens)}.svg'), 'w').write(folha_mesa(pecas))
    print(f'{len(itens)} carimbos {W:g} x {H:g} mm em {saida}/ (negativos, espelhados, material {MATERIAL}).')


def main():
    global H
    ap = argparse.ArgumentParser()
    ap.add_argument('codigo')
    ap.add_argument('--saida', default='pedido')
    ap.add_argument('--altura', type=float, default=H, help='altura da peca/contorno em mm (padrao 13)')
    ap.add_argument('--sem-reforco', action='store_true', help='versao antiga, traco mais fino')
    a = ap.parse_args()
    H = a.altura
    if a.sem_reforco:
        global PAD, ICONE_MAX, COMP, LINHA_K, GAP_ICONE
        PAD, ICONE_MAX, COMP, LINHA_K, GAP_ICONE = 1.2, None, 0.0, 1.12, 1.2
    _, itens = decodificar(a.codigo.strip())
    gerar(itens, icones(), a.saida)


if __name__ == '__main__':
    main()
