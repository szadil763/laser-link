import type { Path, Point } from "../types.js";
import { circle, clipLines, ellipse, grow, inter, line, mirrorX, polygon, qcurve, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { bow, cheeks, dots, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Páscoa, original: coelho, ovos, cenoura e cesta. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Ovo: mais estreito em cima. */
function egg(cx: number, cy: number, w: number, h: number): Shape {
  return union(inter(ellipse(cx, cy, w, h * 1.18), rrect(cx - w - 1, cy, 2 * w + 2, h * 1.3, 0)), inter(ellipse(cx, cy, w, h * 0.9), rrect(cx - w - 1, cy - h, 2 * w + 2, h + 0.5, 0)));
}

/** Faixa em zigue-zague de altura `h` com centro em y. */
function zigzag(y: number, h: number, step: number, width: number): Shape {
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let x = -10, k = 0; x <= width + 10; x += step / 2, k++) {
    const dy = k % 2 === 0 ? h / 2 : -h / 2;
    top.push([x, y + 5 + dy]);
    bottom.push([x, y - 5 + dy]);
  }
  return polygon([...top, ...bottom.reverse()]);
}

function coelho(): EvaFigure {
  const d = draft();
  d.part("orelhas", "Orelhas", "branco", 0, pair(ellipse(50, 168, 15, 40, 8), 70));
  d.part("orelhas-dentro", "Orelhas por dentro", "rosa-bebe", 1, pair(ellipse(50, 170, 7, 29, 8), 70));
  d.part("corpo", "Corpo e pés", "branco", 0, union(ellipse(70, 46, 40, 40), pair(ellipse(48, 9, 17, 10), 70)));
  d.part("patinhas", "Patinhas", "rosa-bebe", 1, pair(union(circle(48, 9, 5), circle(40, 15, 2.8), circle(48, 18, 2.8), circle(56, 15, 2.8)), 70));
  d.part("cabeca", "Cabeça", "branco", 2, ellipse(70, 108, 46, 38));
  d.part("laco", "Laço", "azul-bebe", 3, bow(70, 72, 16));
  cheeks(d, 3, [42, 98], [98, 98], 7);
  d.detail("cabeca", "fill", ...eye(54, 114, 7.5), ...eye(86, 114, 7.5), ...roundCorners(polygon([[65, 104], [75, 104], [70, 98]]), 1));
  d.detail(
    "cabeca",
    "line",
    qcurve([70, 98], [66, 90], [60, 92]),
    qcurve([70, 98], [74, 90], [80, 92]),
    ...[-1, 1].flatMap((s): Path[] => [line([70 + s * 18, 100], [70 + s * 34, 104]), line([70 + s * 18, 96], [70 + s * 34, 94])]),
  );
  return finish("coelho", "Coelho", "Páscoa", d);
}

function ovoDecorado(): EvaFigure {
  const d = draft();
  const shape = egg(50, 64, 46, 60);
  d.part("ovo", "Ovo", "lilas", 0, shape);
  d.part("zigue-zague", "Faixa zigue-zague", "amarelo", 1, inter(grow(shape, -0.6), zigzag(96, 10, 14, 100)));
  d.part("faixa", "Faixa de baixo", "azul-bebe", 1, inter(grow(shape, -0.6), rrect(0, 22, 100, 12, 0)));
  d.part("bolinhas", "Bolinhas", "rosa", 1, union(...[18, 34, 50, 66, 82].map((x, i) => circle(x, i % 2 === 0 ? 122 : 116, 4.5))));
  cheeks(d, 2, [30, 56], [70, 56], 6);
  d.detail("ovo", "fill", ...eye(38, 68, 6.5), ...eye(62, 68, 6.5));
  d.detail("ovo", "line", smile(50, 54, 12, 4));
  return finish("ovo-decorado", "Ovo decorado", "Páscoa", d);
}

function ovoChocolate(): EvaFigure {
  const d = draft();
  const shape = egg(50, 64, 46, 60);
  d.part("ovo", "Ovo de chocolate", "marrom", 0, shape);
  d.part("fita", "Fita", "vermelho", 1, inter(grow(shape, -0.6), union(rrect(43, 0, 14, 140, 0), rrect(0, 86, 100, 12, 0))));
  d.part("laco", "Laço", "vermelho", 2, bow(50, 136, 18));
  cheeks(d, 1, [26, 50], [74, 50], 6);
  const grid: Path[] = [];
  for (let k = -100; k <= 200; k += 14) grid.push(line([k, 0], [k + 140, 140]), line([k + 140, 0], [k, 140]));
  d.detail("ovo", "line", ...clipLines(grid, grow(inter(shape, union(rrect(0, 100, 43, 60, 0), rrect(57, 100, 43, 60, 0))), -3)));
  d.detail("ovo", "fill", ...eye(30, 64, 6), ...eye(70, 64, 6));
  d.detail("ovo", "line", qcurve([24, 50], [30, 46], [36, 50]), qcurve([64, 50], [70, 46], [76, 50]));
  return finish("ovo-chocolate", "Ovo de chocolate", "Páscoa", d);
}

function cenoura(): EvaFigure {
  const d = draft();
  d.part("folhas", "Folhas", "verde", 0, union(ellipse(36, 160, 9, 24, 20), ellipse(50, 166, 9, 28, 0), ellipse(64, 160, 9, 24, -20)));
  const body = roundCorners(polygon([[16, 144], [84, 144], [56, 8], [44, 8]]), 12);
  d.part("cenoura", "Cenoura", "laranja", 1, body);
  cheeks(d, 2, [32, 104], [68, 104], 6);
  d.detail("cenoura", "fill", ...eye(40, 118, 6.5), ...eye(60, 118, 6.5));
  d.detail("cenoura", "line", smile(50, 104, 12, 4), ...clipLines([line([20, 80], [40, 76]), line([60, 62], [80, 58]), line([30, 44], [46, 40]), line([52, 28], [66, 26])], grow(body, -3)));
  return finish("cenoura", "Cenoura", "Páscoa", d);
}

function cesta(): EvaFigure {
  const d = draft();
  const handle: Point[] = Array.from({ length: 31 }, (_, i) => {
    const a = Math.PI - (i / 30) * Math.PI;
    return [80 + 60 * Math.cos(a), 70 + 70 * Math.sin(a)] as Point;
  });
  d.part("alca", "Alça", "marrom", 0, taper(handle, 12, 12));
  d.part("ovo-1", "Ovo rosa", "rosa", 1, egg(48, 84, 18, 24));
  d.part("ovo-2", "Ovo amarelo", "amarelo", 1, egg(82, 92, 20, 26));
  d.part("ovo-3", "Ovo azul", "azul-bebe", 1, egg(116, 84, 18, 24));
  d.part("grama", "Grama", "verde-claro", 2, inter(zigzag(70, 14, 14, 160), rrect(16, 56, 128, 30, 0)));
  const basket = roundCorners(polygon([[10, 74], [150, 74], [132, 4], [28, 4]]), 8);
  d.part("cesta", "Cesta", "marrom", 3, basket);
  d.part("borda", "Borda da cesta", "marrom-escuro", 4, rrect(6, 62, 148, 16, 8));
  cheeks(d, 4, [58, 30], [102, 30], 6.5);
  d.detail("ovo-2", "line", ...dots([[74, 100], [90, 104], [82, 86]], 2.4));
  d.detail("cesta", "fill", ...eye(68, 42, 6.5), ...eye(92, 42, 6.5));
  d.detail("cesta", "line", smile(80, 28, 14, 4), ...clipLines([0, 1, 2, 3, 4, 5, 6, 7].map((k) => line([20 + k * 18, 0], [20 + k * 18, 62])), sides(basket)));
  return finish("cesta-de-ovos", "Cesta de ovos", "Páscoa", d);
}

/** Linhas da trama só nos lados, longe do rosto. */
function sides(basket: Shape): Shape {
  return inter(grow(basket, -3), union(rrect(0, 0, 54, 80, 0), rrect(106, 0, 60, 80, 0)));
}

export function pascoaFigures(): EvaFigure[] {
  return [coelho(), ovoDecorado(), ovoChocolate(), cenoura(), cesta()];
}
