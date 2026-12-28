import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, mirrorX, polygon, qcurve, roundCorners, rrect, stroke, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Animais da fazenda, originais, no estilo fofinho (cabeça grande, corpinho pequeno). */

/** As duas metades iguais: desenha o lado esquerdo e espelha em volta de x = cx. */
const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

function vaca(): EvaFigure {
  const d = draft();
  const head = ellipse(80, 128, 50, 42);
  const body = union(ellipse(80, 44, 42, 40));
  d.part("chifres", "Chifres", "bege", 0, pair(taper(cubic([58, 160], [52, 172], [48, 180], [52, 190]), 11, 7), 80));
  d.part("orelhas", "Orelhas", "branco", 0, pair(ellipse(32, 146, 22, 11, 20), 80));
  d.part("orelhas-dentro", "Orelhas por dentro", "rosa-bebe", 1, pair(ellipse(30, 146, 12, 5, 20), 80));
  d.part("corpo", "Corpo", "branco", 0, body);
  d.part("cascos", "Cascos", "preto", 1, pair(ellipse(58, 8, 14, 8), 80));
  d.part("cabeca", "Cabeça", "branco", 2, head);
  d.part("manchas", "Manchas", "preto", 3, union(inter(grow(head, -0.6), ellipse(50, 152, 20, 14, 25)), inter(grow(body, -0.6), ellipse(108, 50, 16, 20)), inter(grow(body, -0.6), ellipse(56, 26, 12, 9))));
  d.part("focinho", "Focinho", "rosa-bebe", 3, ellipse(80, 104, 32, 19));
  cheeks(d, 4, [48, 122], [112, 122], 6.5);
  d.detail("cabeca", "fill", ...eye(62, 134, 8.5), ...eye(98, 134, 8.5));
  d.detail("focinho", "fill", ...ellipse(68, 106, 4, 3), ...ellipse(92, 106, 4, 3));
  d.detail("focinho", "line", smile(80, 92, 14, 4));
  return finish("vaca", "Vaca", "Fazenda", d);
}

function porco(): EvaFigure {
  const d = draft();
  const tail = [...cubic([118, 40], [134, 44], [140, 30], [130, 26]), ...cubic([130, 26], [122, 24], [124, 38], [134, 36]).slice(1)];
  d.part("rabo", "Rabinho", "rosa-bebe", 0, taper(tail, 6, 4));
  d.part("corpo", "Corpo", "rosa-bebe", 0, union(ellipse(80, 40, 44, 34), pair(ellipse(58, 8, 11, 8), 80)));
  d.part("orelhas", "Orelhas", "rosa", 1, pair(roundCorners(polygon([[30, 132], [26, 168], [60, 146]]), 5), 80));
  d.part("cabeca", "Cabeça", "rosa-bebe", 2, ellipse(80, 108, 58, 48));
  d.part("focinho", "Focinho", "rosa", 3, ellipse(80, 94, 22, 15));
  cheeks(d, 3, [44, 96], [116, 96], 7.5, "rosa");
  d.detail("cabeca", "fill", ...eye(60, 118, 8), ...eye(100, 118, 8));
  d.detail("focinho", "fill", ...ellipse(73, 94, 3.5, 5), ...ellipse(87, 94, 3.5, 5));
  d.detail("cabeca", "line", smile(80, 70, 14, 4));
  return finish("porco", "Porco", "Fazenda", d);
}

function galinha(): EvaFigure {
  const d = draft();
  const body = union(circle(72, 62, 52), circle(76, 104, 38));
  d.part("crista", "Crista", "vermelho", 0, union(circle(64, 142, 10), circle(77, 147, 11), circle(90, 141, 10)));
  d.part("pes", "Pés", "laranja", 0, pair(union(stroke([[60, 16], [58, 0]], 5), stroke([[58, 1], [50, -5]], 4), stroke([[58, 1], [66, -5]], 4)), 74));
  d.part("corpo", "Corpo", "branco", 1, body);
  d.part("asa", "Asa", "bege", 2, ellipse(110, 58, 15, 26, -25));
  d.part("bico", "Bico", "laranja", 2, roundCorners(polygon([[68, 98], [86, 98], [77, 84]]), 2));
  d.part("barbela", "Barbela", "vermelho", 1, ellipse(77, 80, 6, 9));
  cheeks(d, 2, [56, 94], [98, 94], 6.5);
  d.detail("corpo", "fill", ...eye(64, 110, 7), ...eye(90, 110, 7));
  d.detail("asa", "line", qcurve([102, 46], [110, 56], [114, 70]), qcurve([96, 52], [104, 62], [108, 74]));
  return finish("galinha", "Galinha", "Fazenda", d);
}

function ovelha(): EvaFigure {
  const d = draft();
  const puffs: Shape[] = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 2 * Math.PI;
    puffs.push(circle(80 + 50 * Math.cos(a), 76 + 44 * Math.sin(a), 22));
  }
  d.part("pernas", "Pernas", "marrom-escuro", 0, pair(rrect(52, 0, 13, 34, 6), 80));
  d.part("orelhas", "Orelhas", "marrom-escuro", 0, pair(ellipse(44, 108, 17, 8, 20), 80));
  d.part("la", "Lã", "branco", 1, union(ellipse(80, 76, 52, 46), ...puffs));
  d.part("rosto", "Rosto", "bege", 2, ellipse(80, 88, 29, 34));
  d.part("topete", "Topete", "branco", 3, union(circle(68, 120, 11), circle(80, 125, 12), circle(92, 120, 11)));
  cheeks(d, 3, [62, 80], [98, 80], 5.5);
  d.detail("rosto", "fill", ...eye(70, 96, 6.5), ...eye(90, 96, 6.5));
  d.detail("rosto", "line", smile(80, 74, 12, 4));
  return finish("ovelha", "Ovelha", "Fazenda", d);
}

function pintinho(): EvaFigure {
  const d = draft();
  const body = union(ellipse(60, 62, 48, 56), taper(cubic([58, 114], [52, 126], [60, 134], [68, 130]), 9, 5));
  const zigzag: Point[] = [[-2, 0], [-2, 34]];
  for (let k = 0; k <= 8; k++) zigzag.push([k * 15, k % 2 === 0 ? 34 : 46]);
  zigzag.push([122, 34], [122, 0]);
  d.part("pes", "Pés", "laranja", 0, pair(union(ellipse(44, 4, 12, 5)), 60));
  d.part("asas", "Asas", "amarelo", 0, pair(ellipse(14, 62, 12, 22, -25), 60));
  d.part("corpo", "Corpo", "amarelo", 1, body);
  d.part("casca", "Casca do ovo", "branco", 2, inter(grow(ellipse(60, 62, 48, 56), 1.5), polygon(zigzag)));
  d.part("bico", "Bico", "laranja", 2, roundCorners(polygon([[51, 80], [69, 80], [60, 68]]), 2));
  cheeks(d, 2, [36, 76], [84, 76], 6.5);
  d.detail("corpo", "fill", ...eye(46, 90, 7), ...eye(74, 90, 7));
  d.detail("casca", "fill", ...dots([[30, 22], [86, 18]], 2));
  return finish("pintinho", "Pintinho", "Fazenda", d);
}

export function fazendaFigures(): EvaFigure[] {
  return [vaca(), porco(), galinha(), ovelha(), pintinho()];
}
