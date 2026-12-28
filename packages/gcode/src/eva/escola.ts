import type { Point } from "../types.js";
import { circle, clipLines, ellipse, grow, inter, line, polygon, qcurve, roundCorners, rrect, stroke, taper, union } from "./geom.js";
import { cheeks, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Figuras originais da escola, no estilo fofinho. */

function lapis(): EvaFigure {
  const d = draft();
  const tip = roundCorners(polygon([[10, 46], [50, 46], [30, 4]]), 2);
  d.part("borracha", "Borracha", "rosa", 0, rrect(10, 184, 40, 30, 10));
  d.part("madeira", "Ponta de madeira", "bege", 0, tip);
  d.part("corpo", "Corpo", "amarelo", 1, rrect(10, 40, 40, 146, 4));
  d.part("grafite", "Grafite", "preto", 2, inter(tip, rrect(0, 0, 60, 17, 0)));
  d.part("ponteira", "Ponteira", "cinza", 2, rrect(8, 176, 44, 16, 3));
  cheeks(d, 2, [19, 108], [41, 108], 5);
  d.detail("corpo", "line", line([22, 46], [22, 96]), line([38, 46], [38, 96]), line([22, 132], [22, 180]), line([38, 132], [38, 180]), smile(30, 104, 10, 4));
  d.detail("corpo", "fill", ...eye(23, 118, 5), ...eye(37, 118, 5));
  d.detail("ponteira", "line", line([10, 181], [50, 181]), line([10, 187], [50, 187]));
  return finish("lapis", "Lápis", "Escola", d);
}

function livro(): EvaFigure {
  const d = draft();
  d.part("fitilho", "Marcador", "vermelho", 0, roundCorners(polygon([[86, 140], [100, 140], [100, 176], [93, 168], [86, 176]]), 1));
  d.part("folhas", "Folhas", "branco", 0, rrect(16, 4, 112, 148, 8));
  d.part("capa", "Capa", "azul", 1, rrect(6, 12, 112, 146, 12));
  d.part("lombada", "Lombada", "azul-marinho", 2, rrect(6, 12, 18, 146, 9));
  d.part("etiqueta", "Etiqueta", "amarelo", 2, rrect(36, 104, 70, 34, 10));
  cheeks(d, 2, [46, 56], [96, 56], 7);
  d.detail("folhas", "line", ...[0, 1, 2].map((k) => line([120 + k * 2.5, 12], [120 + k * 2.5, 146])));
  d.detail("capa", "fill", ...eye(58, 72, 7.5), ...eye(84, 72, 7.5));
  d.detail("capa", "line", smile(71, 54, 16, 5));
  d.detail("etiqueta", "line", line([48, 126], [94, 126]), line([54, 116], [88, 116]));
  return finish("livro", "Livro", "Escola", d);
}

function mochila(): EvaFigure {
  const d = draft();
  const handle: Point[] = Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI - (i / 24) * Math.PI;
    return [70 + 24 * Math.cos(a), 158 + 20 * Math.sin(a)] as Point;
  });
  d.part("alca", "Alça", "azul-marinho", 0, taper(handle, 9, 9));
  const body = rrect(10, 10, 120, 156, 30);
  d.part("corpo", "Corpo", "azul", 1, body);
  d.part("tampa", "Tampa", "azul-marinho", 2, inter(grow(body, -0.6), union(rrect(0, 106, 140, 80, 0), ellipse(70, 108, 60, 10))));
  d.part("fechos", "Fechos", "amarelo", 3, union(rrect(34, 94, 14, 22, 5), rrect(92, 94, 14, 22, 5)));
  d.part("bolso", "Bolso", "amarelo", 2, rrect(30, 18, 80, 44, 14));
  cheeks(d, 3, [38, 74], [102, 74], 7);
  d.detail("corpo", "fill", ...eye(54, 84, 6.5), ...eye(86, 84, 6.5));
  d.detail("corpo", "line", smile(70, 70, 16, 5));
  d.detail("bolso", "line", ...clipLines([line([30, 50], [110, 50])], grow(rrect(30, 18, 80, 44, 14), -5)));
  return finish("mochila", "Mochila", "Escola", d);
}

function maca(): EvaFigure {
  const d = draft();
  d.part("cabinho", "Cabinho", "marrom", 0, taper([[60, 88], [62, 106], [68, 120]], 8, 6));
  d.part("maca", "Maçã", "vermelho", 1, union(circle(42, 56, 40), circle(78, 56, 40), ellipse(60, 38, 48, 36)));
  d.part("folha", "Folha", "verde", 2, ellipse(84, 112, 19, 8, 28));
  d.part("brilho", "Brilho", "branco", 2, ellipse(28, 74, 9, 5, 45));
  cheeks(d, 2, [34, 44], [86, 44], 7);
  d.detail("maca", "fill", ...eye(47, 58, 7.5), ...eye(73, 58, 7.5));
  d.detail("maca", "line", smile(60, 42, 16, 5));
  d.detail("folha", "line", qcurve([70, 105], [84, 112], [98, 120]));
  return finish("maca", "Maçã", "Escola", d);
}

function relogio(): EvaFigure {
  const d = draft();
  d.part("sinos", "Sinos e martelinho", "amarelo", 0, union(circle(30, 128, 21), circle(110, 128, 21), rrect(66, 128, 8, 28, 3), circle(70, 158, 7)));
  d.part("pes", "Pés", "azul-marinho", 0, union(stroke([[44, 34], [30, 8]], 9), stroke([[96, 34], [110, 8]], 9)));
  d.part("corpo", "Corpo", "azul", 1, circle(70, 80, 56));
  d.part("mostrador", "Mostrador", "branco", 2, circle(70, 80, 44));
  cheeks(d, 3, [46, 70], [94, 70], 7);
  const ticks = [0, 90, 180, 270].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return line([70 + 34 * Math.cos(a), 80 + 34 * Math.sin(a)], [70 + 40 * Math.cos(a), 80 + 40 * Math.sin(a)]);
  });
  d.detail("mostrador", "fill", ...eye(57, 88, 7), ...eye(83, 88, 7));
  d.detail("mostrador", "line", smile(70, 66, 16, 5), ...ticks);
  return finish("relogio", "Relógio", "Escola", d);
}

export function escolaFigures(): EvaFigure[] {
  return [lapis(), livro(), mochila(), maca(), relogio()];
}
