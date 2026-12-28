import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, line, mirrorX, polygon, qcurve, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { bow, cheeks, draft, eye, finish, happyEye, heart, lashes, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Dia das Mães, original: coração, tulipa, vaso de flores, mamãe e filho, envelope e borboleta. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Flor de cinco pétalas. */
function flower(cx: number, cy: number, r: number): Shape {
  return union(...[90, 162, 234, 306, 18].map((a) => circle(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180), r * 0.78)));
}

function coracao(): EvaFigure {
  const d = draft();
  const h = heart(70, 66, 140);
  d.part("coracao", "Coração", "vermelho", 0, h);
  d.part("brilho", "Brilho", "branco", 1, ellipse(36, 96, 10, 6, 35));
  d.part("laco", "Laço", "rosa-bebe", 1, bow(104, 104, 18, -15));
  cheeks(d, 1, [44, 70], [96, 70], 8);
  d.detail("coracao", "fill", ...eye(56, 84, 8), ...eye(84, 84, 8));
  d.detail("coracao", "line", smile(70, 68, 16, 5), ...lashes(56, 84, 8, -1), ...lashes(84, 84, 8, 1));
  return finish("coracao-laco", "Coração", "Dia das Mães", d);
}

function tulipa(): EvaFigure {
  const d = draft();
  const stem = cubic([50, 0], [50, 40], [46, 70], [50, 96]);
  d.part("caule", "Caule e folhas", "verde", 0, union(taper(stem, 7, 6), rotate(ellipse(30, 40, 22, 8), 35, 30, 40), rotate(ellipse(70, 54, 22, 8), -35, 70, 54)));
  const bloom = roundCorners(union(ellipse(50, 118, 30, 28), polygon([[20, 118], [28, 156], [42, 136], [50, 160], [58, 136], [72, 156], [80, 118]])), 4);
  d.part("flor", "Tulipa", "rosa", 1, bloom);
  cheeks(d, 2, [32, 112], [68, 112], 6);
  d.detail("flor", "fill", ...eye(41, 124, 6.5), ...eye(59, 124, 6.5));
  d.detail("flor", "line", smile(50, 110, 12, 4));
  d.detail("caule", "line", qcurve([18, 34], [30, 40], [44, 48]), qcurve([82, 48], [70, 54], [56, 62]));
  return finish("tulipa", "Tulipa", "Dia das Mães", d);
}

function vaso(): EvaFigure {
  const d = draft();
  const stems = union(taper([[60, 60], [60, 128]], 5, 4), taper([[60, 64], [28, 118]], 5, 4), taper([[60, 64], [94, 120]], 5, 4));
  d.part("caules", "Caules", "verde", 0, union(stems, rotate(ellipse(44, 92, 14, 6), 35, 44, 92), rotate(ellipse(78, 96, 14, 6), -35, 78, 96)));
  d.part("flor-rosa", "Flor rosa", "rosa", 1, flower(60, 138, 12));
  d.part("flor-lilas", "Flor lilás", "lilas", 1, flower(26, 122, 11));
  d.part("flor-amarela", "Flor amarela", "amarelo", 1, flower(96, 124, 11));
  d.part("miolos", "Miolos", "amarelo-claro", 2, union(circle(60, 138, 6), circle(26, 122, 5.5), circle(96, 124, 5.5)));
  const pot = roundCorners(polygon([[22, 72], [98, 72], [86, 6], [34, 6]]), 6);
  d.part("vaso", "Vaso", "azul", 3, pot);
  d.part("borda", "Borda do vaso", "azul-marinho", 4, rrect(16, 62, 88, 14, 7));
  cheeks(d, 4, [42, 28], [78, 28], 6);
  d.detail("vaso", "fill", ...eye(50, 40, 6.5), ...eye(70, 40, 6.5));
  d.detail("vaso", "line", smile(60, 26, 12, 4));
  return finish("vaso-de-flores", "Vaso de flores", "Dia das Mães", d);
}

function mamaeEFilho(): EvaFigure {
  const d = draft();
  // mamãe
  d.part("cabelo-mae", "Cabelo da mamãe", "marrom-escuro", 0, union(circle(56, 168, 40), rrect(18, 110, 76, 60, 24)));
  d.part("vestido", "Vestido da mamãe", "lilas", 1, roundCorners(polygon([[14, 0], [102, 0], [84, 120], [30, 120]]), 8));
  d.part("cabeca-mae", "Cabeça da mamãe", "pele-clara", 2, union(circle(56, 160, 33), rrect(48, 118, 16, 18, 4)));
  d.part("franja-mae", "Franja da mamãe", "marrom-escuro", 3, inter(circle(56, 160, 33), union(rrect(0, 172, 120, 40, 0), circle(30, 170, 12), circle(80, 172, 14))));
  // filho no colo
  d.part("corpo-filho", "Corpo do filho", "amarelo", 3, union(ellipse(84, 58, 26, 30), pair(ellipse(70, 28, 10, 8), 84)));
  d.part("cabeca-filho", "Cabeça do filho", "pele-media", 4, union(circle(86, 100, 24), circle(64, 100, 6), circle(108, 100, 6)));
  d.part("cabelo-filho", "Cabelo do filho", "marrom", 5, inter(circle(86, 100, 24), union(rrect(0, 108, 140, 30, 0), circle(78, 110, 8), circle(94, 110, 8))));
  // braços da mamãe abraçando
  const arm = (pts: Point[]): Shape => taper(pts, 14, 12);
  d.part("bracos-mae", "Braços da mamãe", "pele-clara", 5, union(arm(cubic([22, 104], [20, 60], [50, 40], [86, 44])), circle(92, 46, 8)));
  d.part("coracoes", "Coraçõezinhos", "vermelho", 0, union(heart(112, 160, 18), heart(126, 136, 12)));
  cheeks(d, 4, [42, 150], [70, 150], 5);
  d.part("bochechas-filho", "Bochechas do filho", "rosa", 6, union(circle(74, 92, 4), circle(98, 92, 4)));
  d.detail("cabeca-mae", "line", happyEye(46, 162, 10), happyEye(66, 162, 10), smile(56, 146, 12, 4), ...lashes(46, 160, 5, -1), ...lashes(66, 160, 5, 1));
  d.detail("cabeca-filho", "fill", ...eye(79, 102, 4.5), ...eye(93, 102, 4.5));
  d.detail("cabeca-filho", "line", smile(86, 90, 8, 3));
  return finish("mamae-e-filho", "Mamãe e filho", "Dia das Mães", d);
}

function envelope(): EvaFigure {
  const d = draft();
  const body = rrect(0, 0, 140, 92, 8);
  d.part("envelope", "Envelope", "rosa-bebe", 0, body);
  d.part("aba", "Aba", "rosa", 1, inter(grow(body, -0.6), roundCorners(polygon([[0, 92], [140, 92], [70, 40]]), 4)));
  d.part("coracao", "Coração", "vermelho", 2, heart(70, 46, 34));
  cheeks(d, 1, [34, 26], [106, 26], 6);
  d.detail("envelope", "fill", ...eye(46, 34, 6), ...eye(94, 34, 6));
  d.detail("envelope", "line", line([4, 4], [56, 42]), line([136, 4], [84, 42]), smile(70, 14, 14, 4));
  return finish("envelope-coracao", "Envelope com coração", "Dia das Mães", d);
}

function borboleta(): EvaFigure {
  const d = draft();
  d.part("asas-de-cima", "Asas de cima", "lilas", 0, pair(rotate(ellipse(36, 92, 32, 24), 25, 36, 92), 70));
  d.part("asas-de-baixo", "Asas de baixo", "rosa", 0, pair(rotate(ellipse(42, 46, 24, 18), -25, 42, 46), 70));
  d.part("bolinhas", "Bolinhas das asas", "branco", 1, pair(union(circle(30, 98, 7), circle(46, 44, 5)), 70));
  d.part("corpo", "Corpo", "roxo", 2, union(ellipse(70, 64, 11, 44), taper(cubic([66, 104], [62, 116], [54, 124], [48, 132]), 3, 3), taper(cubic([74, 104], [78, 116], [86, 124], [92, 132]), 3, 3), circle(48, 132, 4.5), circle(92, 132, 4.5)));
  d.detail("corpo", "fill", ...eye(66, 84, 3.2), ...eye(74, 84, 3.2));
  d.detail("corpo", "line", smile(70, 76, 6, 2));
  return finish("borboleta", "Borboleta", "Dia das Mães", d);
}

export function maesFigures(): EvaFigure[] {
  return [coracao(), tulipa(), vaso(), mamaeEFilho(), envelope(), borboleta()];
}
