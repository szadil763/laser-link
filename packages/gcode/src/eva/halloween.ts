import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, line, mirrorX, polygon, qcurve, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { bow, cheeks, dots, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Halloween, original e fofinho (nada assustador): abóbora, fantasminha, morcego, gato preto, chapéu de bruxa, caldeirão e bala. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

function abobora(): EvaFigure {
  const d = draft();
  d.part("cabinho", "Cabinho", "marrom", 0, union(taper(cubic([70, 96], [70, 110], [76, 118], [84, 122]), 12, 9)));
  d.part("folha", "Folha", "verde", 0, ellipse(98, 116, 16, 7, 20));
  const body = union(ellipse(44, 54, 36, 46), ellipse(96, 54, 36, 46), ellipse(70, 54, 40, 50));
  d.part("abobora", "Abóbora", "laranja", 1, body);
  cheeks(d, 2, [42, 48], [98, 48], 7);
  d.detail("abobora", "fill", ...roundCorners(polygon([[48, 66], [64, 66], [56, 80]]), 1.5), ...roundCorners(polygon([[76, 66], [92, 66], [84, 80]]), 1.5));
  d.detail("abobora", "line", smile(70, 44, 26, 8), qcurve([30, 92], [22, 54], [32, 14]), qcurve([110, 92], [118, 54], [108, 14]), qcurve([58, 102], [50, 54], [58, 6]), qcurve([82, 102], [90, 54], [82, 6]));
  return finish("abobora", "Abóbora", "Halloween", d);
}

function fantasma(): EvaFigure {
  const d = draft();
  const bottom: Point[] = [];
  for (let k = 0; k <= 4; k++) bottom.push([14 + k * 23, k % 2 === 0 ? 6 : 18]);
  const ghost = roundCorners(union(circle(60, 104, 46), polygon([[14, 104], [106, 104], ...bottom.reverse()]), taper([[16, 84], [2, 96]], 16, 10), taper([[104, 84], [118, 96]], 16, 10)), 5);
  d.part("fantasma", "Fantasminha", "branco", 0, ghost);
  d.part("laco", "Laço", "rosa", 1, bow(84, 144, 13, 15));
  cheeks(d, 1, [38, 94], [82, 94], 6.5);
  d.detail("fantasma", "fill", ...eye(46, 110, 7.5), ...eye(74, 110, 7.5), ...ellipse(60, 88, 5, 7));
  return finish("fantasma", "Fantasminha", "Halloween", d);
}

function morcego(): EvaFigure {
  const d = draft();
  const wing: Point[] = [[60, 70], [16, 96], [2, 74], [12, 62], [20, 48], [32, 58], [40, 44], [56, 56]];
  d.part("asas", "Asas", "roxo", 0, pair(roundCorners(polygon(wing), 3), 80));
  d.part("corpo", "Corpo", "preto", 1, union(circle(80, 64, 28), pair(roundCorners(polygon([[64, 84], [62, 104], [74, 90]]), 2), 80)));
  d.part("barriga", "Barriga", "lilas", 2, ellipse(80, 50, 12, 10));
  d.part("olhos", "Olhos", "branco", 2, union(circle(70, 70, 8), circle(90, 70, 8)));
  d.part("bochechas", "Bochechas", "rosa", 2, union(circle(62, 58, 4.5), circle(98, 58, 4.5)));
  d.detail("olhos", "fill", ...eye(71, 70, 5), ...eye(89, 70, 5));
  d.detail("corpo", "line", smile(80, 56, 8, 3));
  return finish("morcego", "Morcego", "Halloween", d);
}

function gato(): EvaFigure {
  const d = draft();
  const tail = cubic([108, 20], [140, 20], [146, 60], [124, 76]);
  d.part("corpo", "Corpo, cabeça e rabo", "preto", 0, union(ellipse(70, 40, 40, 38), pair(ellipse(52, 6, 13, 8), 70), ellipse(70, 104, 42, 34), pair(roundCorners(polygon([[32, 116], [34, 152], [62, 132]]), 4), 70), taper(tail, 12, 9)));
  d.part("orelhas", "Orelhas por dentro", "rosa-bebe", 1, pair(roundCorners(polygon([[38, 122], [40, 142], [56, 132]]), 2), 70));
  d.part("olhos", "Olhos", "amarelo", 1, union(ellipse(54, 108, 10, 11), ellipse(86, 108, 10, 11)));
  d.part("focinho", "Focinho", "rosa", 1, roundCorners(polygon([[64, 96], [76, 96], [70, 90]]), 1.5));
  d.part("laco", "Laço", "laranja", 1, bow(70, 72, 14));
  d.part("bochechas", "Bochechas", "rosa", 1, union(circle(42, 92, 5), circle(98, 92, 5)));
  d.detail("olhos", "fill", ...eye(55, 108, 6), ...eye(85, 108, 6));
  d.detail("corpo", "line", qcurve([70, 90], [64, 82], [58, 86]), qcurve([70, 90], [76, 82], [82, 86]), ...pair2([line([44, 98], [24, 102]), line([44, 94], [24, 92])]));
  return finish("gato-preto", "Gato preto", "Halloween", d);
}

/** Bigodes dos dois lados. */
function pair2(lines: ReturnType<typeof line>[]): ReturnType<typeof line>[] {
  return [...lines, ...lines.map((l) => ({ ...l, points: l.points.map(([x, y]) => [140 - x, y] as Point) }))];
}

function chapeuBruxa(): EvaFigure {
  const d = draft();
  const cone = roundCorners(polygon([[40, 24], [110, 24], ...cubic([96, 60], [90, 110], [120, 140], [140, 132]), ...cubic([126, 140], [80, 120], [60, 80], [44, 30])]), 4);
  d.part("chapeu", "Chapéu", "roxo", 0, union(cone, ellipse(76, 22, 72, 14)));
  d.part("faixa", "Faixa", "verde", 1, inter(grow(cone, -0.6), rrect(0, 30, 160, 14, 0)));
  d.part("fivela", "Fivela", "amarelo", 2, rrect(66, 28, 18, 18, 3));
  d.part("estrelas", "Estrelinhas", "amarelo", 1, union(roundCorners(star(88, 80, 8, 3.5), 1), roundCorners(star(104, 112, 6, 2.6), 0.8)));
  d.detail("fivela", "line", ...rrect(71, 33, 8, 8, 1));
  return finish("chapeu-de-bruxa", "Chapéu de bruxa", "Halloween", d);
}

function caldeirao(): EvaFigure {
  const d = draft();
  d.part("pocao", "Poção", "verde-claro", 0, union(ellipse(70, 104, 56, 14), circle(40, 116, 10), circle(64, 124, 12), circle(92, 118, 10), circle(110, 130, 6), circle(50, 140, 5)));
  const pot = union(inter(ellipse(70, 70, 62, 58), rrect(0, 0, 140, 100, 0)), pair(rrect(26, 0, 16, 18, 6), 70));
  d.part("caldeirao", "Caldeirão", "preto", 1, pot);
  d.part("borda", "Borda", "cinza", 2, rrect(4, 94, 132, 16, 8));
  d.part("bochechas", "Bochechas", "rosa", 2, union(circle(44, 56, 6), circle(96, 56, 6)));
  d.part("olhos", "Olhos", "branco", 2, union(circle(56, 68, 8), circle(84, 68, 8)));
  d.detail("olhos", "fill", ...eye(57, 68, 5), ...eye(83, 68, 5));
  d.detail("caldeirao", "line", smile(70, 50, 14, 4));
  d.detail("pocao", "line", ...dots([[30, 104], [96, 108], [70, 132]], 2.5));
  return finish("caldeirao", "Caldeirão", "Halloween", d);
}

function bala(): EvaFigure {
  const d = draft();
  const end = (s: number): Shape => roundCorners(polygon([[70 + s * 30, 50], [70 + s * 62, 74], [70 + s * 62, 26]]), 4);
  d.part("pontas", "Pontas do papel", "laranja", 0, union(end(-1), end(1)));
  d.part("bala", "Bala", "laranja", 1, ellipse(70, 50, 38, 30));
  d.part("listras", "Listras", "roxo", 2, inter(grow(ellipse(70, 50, 38, 30), -0.6), union(...[0, 3].map((k) => polygon([[22 + k * 22, 10], [36 + k * 22, 10], [56 + k * 22, 90], [42 + k * 22, 90]])))));
  cheeks(d, 3, [50, 40], [90, 40], 5.5);
  d.detail("bala", "fill", ...eye(60, 54, 5.5), ...eye(80, 54, 5.5));
  d.detail("bala", "line", smile(70, 42, 10, 3.5));
  d.detail("pontas", "line", line([20, 50], [8, 64]), line([20, 50], [8, 36]), line([120, 50], [132, 64]), line([120, 50], [132, 36]));
  return finish("bala", "Bala", "Halloween", d);
}

export function halloweenFigures(): EvaFigure[] {
  return [abobora(), fantasma(), morcego(), gato(), chapeuBruxa(), caldeirao(), bala()];
}
