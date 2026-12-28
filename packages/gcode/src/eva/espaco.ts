import type { Point } from "../types.js";
import { arc, circle, cubic, diff, ellipse, grow, inter, mirrorX, polygon, rotate, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, lashes, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Tema espaço, original: astronauta, foguete, planeta, alienígena e disco voador. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

function astronauta(): EvaFigure {
  const d = draft();
  const suit = union(rrect(32, 28, 56, 66, 16), pair(rrect(36, 0, 20, 40, 8), 60));
  d.part("bracos", "Braços", "branco", 0, pair(rotate(rrect(10, 52, 20, 42, 10), -12, 20, 90), 60));
  d.part("luvas", "Luvas", "cinza", 1, pair(circle(14, 52, 10), 60));
  d.part("traje", "Traje", "branco", 1, suit);
  d.part("botas", "Botas", "cinza", 2, pair(ellipse(46, 6, 16, 9), 60));
  d.part("cinto", "Cinto", "rosa-bebe", 2, inter(grow(suit, -0.6), rrect(0, 44, 120, 12, 0)));
  d.part("estrela", "Estrela do peito", "amarelo", 3, roundCorners(star(60, 74, 11, 5, 5, 90), 1.2));
  d.part("orelhas", "Laterais do capacete", "cinza", 1, pair(circle(16, 130, 11), 60));
  d.part("capacete", "Capacete", "branco", 2, circle(60, 130, 44));
  d.part("rosto", "Rosto", "pele-clara", 3, circle(60, 126, 33));
  const hairTop = inter(circle(60, 126, 33), rrect(0, 144, 120, 40, 0));
  d.part("franja", "Franja", "laranja", 4, inter(circle(60, 126, 33), union(hairTop, circle(40, 146, 8), circle(53, 148, 8), circle(67, 148, 8), circle(80, 145, 8))));
  cheeks(d, 5, [42, 114], [78, 114], 5.5);
  d.detail("rosto", "fill", ...eye(48, 124, 6), ...eye(72, 124, 6));
  d.detail("rosto", "line", smile(60, 110, 12, 4), ...lashes(48, 124, 6, -1), ...lashes(72, 124, 6, 1));
  d.detail("capacete", "line", arc(60, 130, 39, 39, 120, 160));
  return finish("astronauta", "Astronauta", "Espaço", d);
}

function foguete(): EvaFigure {
  const d = draft();
  const body = inter(ellipse(60, 100, 32, 86), rrect(0, 24, 120, 200, 0));
  const flame = union(circle(60, 16, 15), roundCorners(polygon([[45, 18], [60, -26], [75, 18]]), 4));
  d.part("fogo", "Fogo", "laranja", 0, flame);
  d.part("fogo-dentro", "Fogo de dentro", "amarelo", 1, union(circle(60, 16, 8), roundCorners(polygon([[52, 17], [60, -10], [68, 17]]), 2)));
  d.part("aletas", "Aletas", "vermelho", 0, pair(roundCorners(polygon([[38, 82], [8, 34], [8, 14], [40, 36]]), 5), 60));
  d.part("corpo", "Corpo", "branco", 1, body);
  d.part("bico", "Bico", "vermelho", 2, inter(grow(body, -0.6), rrect(0, 150, 120, 60, 0)));
  d.part("faixa", "Faixa", "vermelho", 2, inter(grow(body, -0.6), rrect(0, 38, 120, 10, 0)));
  d.part("janela-borda", "Borda da janela", "azul-marinho", 2, circle(60, 122, 17));
  d.part("janela", "Janela", "azul-bebe", 3, circle(60, 122, 12));
  cheeks(d, 3, [42, 78], [78, 78], 5.5);
  d.detail("corpo", "fill", ...eye(50, 90, 6), ...eye(70, 90, 6));
  d.detail("corpo", "line", smile(60, 74, 12, 4));
  d.detail("janela", "line", arc(60, 122, 8, 8, 100, 170));
  return finish("foguete", "Foguete", "Espaço", d);
}

function planeta(): EvaFigure {
  const d = draft();
  const tilt = -14;
  const ring = rotate(diff(ellipse(90, 72, 86, 24), ellipse(90, 72, 62, 13)), tilt, 90, 72);
  // o anel passa atrás do planeta em cima e na frente embaixo: duas peças
  const upper = rotate(rrect(-20, 72, 220, 60, 0), tilt, 90, 72);
  d.part("anel-atras", "Anel (parte de trás)", "amarelo", 0, inter(ring, upper));
  d.part("planeta", "Planeta", "lilas", 1, circle(90, 74, 50));
  d.part("anel-frente", "Anel (parte da frente)", "amarelo", 2, diff(ring, upper));
  d.part("estrelinhas", "Estrelinhas", "amarelo", 0, union(roundCorners(star(170, 140, 13, 6), 1.5), roundCorners(star(16, 136, 9, 4), 1), roundCorners(star(184, 22, 8, 3.6), 1)));
  cheeks(d, 3, [68, 78], [112, 78], 7);
  d.detail("planeta", "fill", ...eye(76, 94, 7.5), ...eye(104, 94, 7.5));
  d.detail("planeta", "line", smile(90, 78, 14, 5), ...dots([[64, 112], [120, 104], [108, 116]], 3));
  return finish("planeta", "Planeta", "Espaço", d);
}

function alienigena(): EvaFigure {
  const d = draft();
  const antenna = (s: number): Shape => union(taper(cubic([70 + s * 18, 140], [70 + s * 22, 158], [70 + s * 34, 166], [70 + s * 40, 172]), 6, 4), circle(70 + s * 40, 174, 7));
  const arm: Point[] = cubic([44, 60], [28, 58], [18, 70], [14, 82]);
  const body = union(
    ellipse(70, 112, 48, 40),
    antenna(-1),
    antenna(1),
    ellipse(70, 50, 30, 34),
    taper(arm, 12, 9),
    taper(arm.map(([x, y]) => [140 - x, y] as Point), 12, 9),
    circle(14, 86, 9),
    circle(126, 86, 9),
    pair(ellipse(52, 12, 15, 10), 70),
  );
  d.part("corpo", "Corpo", "verde-claro", 0, body);
  d.part("olhos", "Olhos", "branco", 1, union(circle(52, 118, 15), circle(88, 118, 15)));
  d.part("barriga", "Barriga", "amarelo-claro", 1, ellipse(70, 46, 17, 20));
  cheeks(d, 1, [38, 96], [102, 96], 6.5);
  d.detail("olhos", "fill", ...eye(54, 116, 8.5), ...eye(86, 116, 8.5));
  d.detail("corpo", "line", smile(70, 92, 18, 6), ...dots([[38, 136], [100, 138], [110, 124], [30, 120]], 2.5));
  return finish("alienigena", "Alienígena", "Espaço", d);
}

function disco(): EvaFigure {
  const d = draft();
  d.part("cupula", "Cúpula", "azul-bebe", 0, inter(ellipse(90, 74, 46, 46), rrect(0, 62, 180, 80, 0)));
  d.part("disco", "Disco", "cinza", 1, ellipse(90, 64, 84, 24));
  d.part("faixa", "Faixa", "lilas", 2, inter(grow(ellipse(90, 64, 84, 24), -0.6), rrect(0, 50, 180, 14, 0)));
  d.part("luzes", "Luzes", "amarelo", 3, union(...[30, 60, 90, 120, 150].map((x) => circle(x, 57, 6))));
  d.part("pes", "Pés", "cinza", 0, pair(taper([[56, 46], [44, 26]], 7, 5), 90));
  cheeks(d, 1, [70, 80], [110, 80], 6);
  d.detail("cupula", "fill", ...eye(78, 94, 7), ...eye(102, 94, 7));
  d.detail("cupula", "line", smile(90, 80, 12, 4), arc(90, 74, 38, 38, 110, 150));
  return finish("disco-voador", "Disco voador", "Espaço", d);
}

export function espacoFigures(): EvaFigure[] {
  return [astronauta(), foguete(), planeta(), alienigena(), disco()];
}
