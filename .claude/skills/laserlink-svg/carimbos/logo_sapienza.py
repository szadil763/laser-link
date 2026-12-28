"""Logo oficial da Sapienza como geometria shapely para gravar preenchido (uma cor so).

Simbolo: robo com trilha de circuito em S. Selo: simbolo + SAPIENZA + TECNOLOGIA EDUCACIONAL.
O corpo do robo sai preenchido; as trilhas ficam vazadas (cor da madeira).
"""
import os

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from shapely.affinity import scale as sscale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

_FONTES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fontes")
BOLD = os.path.join(_FONTES, "Poppins-Bold.ttf")
REG = os.path.join(_FONTES, "Poppins-Regular.ttf")


class Contornos(BasePen):
    """caneta que transforma as curvas da letra em listas de pontos"""

    def __init__(self, gs):
        super().__init__(gs)
        self.contours, self.cur = [], None

    def _moveTo(self, p):
        self.cur = [p]

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for i in range(1, 11):
            t = i / 10
            a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
            self.cur.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
                             a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))

    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for i in range(1, 9):
            t = i / 8
            self.cur.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
                             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]))

    def _closePath(self):
        if self.cur and len(self.cur) > 2:
            self.contours.append(self.cur)
        self.cur = None

    _endPath = _closePath


_abertas = {}


def abrir_fonte(caminho):
    if caminho not in _abertas:
        f = TTFont(caminho)
        _abertas[caminho] = (f, f.getGlyphSet(), f.getBestCmap())
    return _abertas[caminho]


def letras(txt, caminho):
    """[poligono de cada letra] (unidades da fonte, ja na posicao) e a largura total"""
    _, gs, cmap = abrir_fonte(caminho)
    x, geoms = 0, []
    for ch in txt:
        gn = cmap[ord(ch)]
        pen = Contornos(gs)
        gs[gn].draw(pen)
        g = None
        for c in pen.contours:
            p = Polygon([(px + x, py) for px, py in c]).buffer(0)
            g = p if g is None else g.symmetric_difference(p)
        if g is not None:
            geoms.append(g)
        x += gs[gn].width
    return geoms, x


def _rr(x0, y0, x1, y1, r):
    return box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, 24)


def _simbolo_base():
    corpo = unary_union([box(527, 290, 552, 350), Point(540, 272).buffer(30, 32),
                         _rr(259, 517, 820, 665, 14), _rr(294, 346, 785, 836, 63)])
    t1 = LineString([(630, 429), (470, 429), (407, 492), (407, 525), (470, 596), (540, 596)]).buffer(22, cap_style=2, join_style=1)
    t2 = LineString([(540, 596), (608, 596), (672, 660), (672, 700), (608, 763), (440, 763)]).buffer(22, cap_style=2, join_style=1)
    vaz = unary_union([t1, t2, Point(662, 429).buffer(44, 32), Point(417, 763).buffer(44, 32)])
    return corpo.difference(vaz).union(Point(417, 763).buffer(18, 32))


_SIM = _simbolo_base()
_SW, _SH = 561.0, 594.0


def simbolo(h, cx, cy):
    """simbolo com altura h (mm), centro em (cx, cy), y para cima"""
    s = h / _SH
    g = sscale(_SIM, s, -s, origin=(0, 0))
    minx, miny, maxx, maxy = g.bounds
    return translate(g, cx - (minx + maxx) / 2, cy - (miny + maxy) / 2)


def _texto(txt, caminho, size, x_left, baseline, width, modo):
    k = size / abrir_fonte(caminho)[0]["head"].unitsPerEm
    geoms, x = letras(txt, caminho)
    nat = x * k
    if modo == "glyphs":                        # estica as letras ate a largura
        g = sscale(unary_union(geoms), k * width / nat, k, origin=(0, 0))
    else:                                       # abre o espaco entre as letras
        extra = (width - nat) / (len(txt) - 1) / k
        g = sscale(unary_union([translate(gm, i * extra, 0) for i, gm in enumerate(geoms)]), k, k, origin=(0, 0))
    return translate(g, x_left - g.bounds[0], baseline)


def selo(h, right, bottom):
    """simbolo + SAPIENZA + TECNOLOGIA EDUCACIONAL; borda direita em `right`, base em `bottom` (y para cima)"""
    w_sim, w_txt = h * _SW / _SH, h * 2.98
    x_txt, cy = right - w_txt, bottom + h / 2
    return unary_union([simbolo(h, x_txt - 0.17 * h - w_sim / 2, cy),
                        _texto("SAPIENZA", BOLD, h * 0.40, x_txt, cy - 0.05 * h, w_txt, "glyphs"),
                        _texto("TECNOLOGIA EDUCACIONAL", REG, h * 0.17, x_txt, cy - 0.36 * h, w_txt, "spacing")])


def largura_selo(h):
    return h * (_SW / _SH + 0.17 + 2.98)
