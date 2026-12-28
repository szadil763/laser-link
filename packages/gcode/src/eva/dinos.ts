import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, polygon, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Dinossauros, originais e fofinhos (nada de dentes afiados): tiranossauro, tricerátops, pescoçudo, estegossauro, pterossauro e filhote no ovo. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Rosto de perfil: um olho e sorriso. */
function side(d: Draft, part: string, cx: number, cy: number, r: number, order: number, dir: 1 | -1 = 1): void {
  cheeks(d, order, [cx + dir * r * 1.6, cy - r * 1.6], [cx + dir * r * 1.6, cy - r * 1.6], r * 0.8);
  d.detail(part, "fill", ...eye(cx, cy, r));
  d.detail(part, "line", smile(cx + dir * r * 2.6, cy - r * 2.6, r * 1.6, r * 0.6));
}

/** Pernas grossas com dedinhos. */
function legs(xs: number[], top: number, w: number): Shape {
  return union(...xs.map((x) => union(rrect(x - w / 2, 4, w, top - 4, w * 0.4), ellipse(x, 6, w * 0.62, 6))));
}

/** Rabo afinando. */
const tail = (pts: Point[], w0: number): Shape => taper(pts, w0, 4);

function rex(): EvaFigure {
  const d = draft();
  const body = union(ellipse(90, 70, 44, 40), tail(cubic([60, 60], [30, 50], [16, 40], [2, 56]), 40), ellipse(118, 128, 36, 30), rrect(100, 90, 30, 30, 10), legs([74, 104], 50, 26));
  d.part("corpo", "Corpo", "verde", 0, body);
  d.part("barriga", "Barriga", "verde-claro", 1, inter(grow(body, -0.6), ellipse(108, 70, 18, 32)));
  d.part("bracinhos", "Bracinhos", "verde", 2, union(taper([[118, 84], [134, 76]], 10, 8), circle(135, 76, 5)));
  d.part("placas", "Placas das costas", "laranja", 0, union(...([[54, 92], [70, 104], [98, 150]] as Point[]).map(([x, y]) => roundCorners(polygon([[x - 9, y - 8], [x + 9, y - 8], [x, y + 8]]), 2))));
  side(d, "corpo", 124, 136, 6.5, 2);
  return finish("tiranossauro", "Tiranossauro", "Dinossauros", d);
}

function triceratops(): EvaFigure {
  const d = draft();
  d.part("babado", "Babado", "laranja", 0, circle(140, 78, 36));
  const body = union(ellipse(80, 60, 56, 36), tail(cubic([30, 60], [14, 56], [6, 46], [0, 40]), 30), circle(146, 70, 28), legs([50, 74, 96, 116], 36, 20));
  d.part("corpo", "Corpo", "azul", 1, body);
  d.part("chifres", "Chifres", "amarelo-claro", 0, union(roundCorners(polygon([[134, 92], [146, 92], [130, 124]]), 2), roundCorners(polygon([[150, 92], [162, 92], [164, 124]]), 2), roundCorners(polygon([[166, 66], [176, 62], [186, 76]]), 2)));
  d.part("bolinhas", "Bolinhas", "azul-bebe", 2, inter(grow(body, -0.6), union(circle(64, 80, 8), circle(86, 84, 6), circle(100, 72, 5), circle(60, 60, 5))));
  face(d, "corpo", 146, 72, 10, 5.5, 2);
  return finish("triceratops", "Tricerátops", "Dinossauros", d);
}

function pescocudo(): EvaFigure {
  const d = draft();
  const neck = taper(cubic([110, 60], [130, 110], [130, 150], [150, 180]), 34, 24);
  const body = union(ellipse(80, 58, 54, 34), tail(cubic([30, 56], [10, 50], [4, 34], [10, 22]), 28), neck, ellipse(160, 186, 24, 16), legs([46, 70, 96, 116], 36, 20));
  d.part("corpo", "Corpo", "roxo", 0, body);
  d.part("manchas", "Manchas", "lilas", 1, inter(grow(body, -0.6), union(circle(62, 72, 10), circle(90, 76, 7), circle(130, 120, 6), circle(134, 146, 5))));
  side(d, "corpo", 162, 190, 5.5, 2);
  return finish("pescocudo", "Pescoçudo", "Dinossauros", d);
}

function estegossauro(): EvaFigure {
  const d = draft();
  const plates = union(...[[40, 90, 14], [62, 104, 18], [88, 108, 20], [114, 100, 16], [134, 84, 12]].map(([x, y, s]) => rotate(roundCorners(polygon([[x! - s! * 0.7, y! - s!], [x! + s! * 0.7, y! - s!], [x!, y! + s!]]), 3), (x! - 88) * -0.4, x!, y! - s!)));
  d.part("placas", "Placas", "laranja", 0, plates);
  const body = union(ellipse(88, 62, 58, 34), tail(cubic([36, 60], [18, 54], [8, 44], [0, 30]), 30), ellipse(150, 50, 22, 16), legs([56, 80, 104, 124], 36, 20));
  d.part("corpo", "Corpo", "verde", 1, body);
  d.part("espinhos", "Espinhos do rabo", "amarelo-claro", 0, union(roundCorners(polygon([[4, 36], [10, 38], [-4, 52]]), 1), roundCorners(polygon([[10, 40], [16, 42], [8, 58]]), 1)));
  d.part("barriga", "Barriga", "verde-claro", 2, inter(grow(body, -0.6), ellipse(92, 44, 46, 10)));
  side(d, "corpo", 154, 54, 5.5, 2);
  return finish("estegossauro", "Estegossauro", "Dinossauros", d);
}

function pterossauro(): EvaFigure {
  const d = draft();
  const wing = (s: 1 | -1): Shape => roundCorners(polygon([[80, 70], [80 + s * 76, 104], [80 + s * 66, 80], [80 + s * 46, 64], [80 + s * 20, 44]]), 4);
  d.part("asas", "Asas", "laranja", 0, union(wing(1), wing(-1)));
  d.part("corpo", "Corpo e cabeça", "amarelo", 1, union(ellipse(80, 58, 20, 26), circle(80, 94, 20), roundCorners(polygon([[86, 112], [104, 128], [74, 112]]), 2), roundCorners(polygon([[88, 96], [124, 88], [90, 84]]), 3), legs([72, 88], 36, 8)));
  face(d, "corpo", 80, 96, 7, 4.5, 2);
  d.detail("asas", "line", { points: [[60, 66], [14, 94]], closed: false }, { points: [[100, 66], [146, 94]], closed: false });
  return finish("pterossauro", "Pterossauro", "Dinossauros", d);
}

function filhote(): EvaFigure {
  const d = draft();
  const shell = ellipse(60, 60, 50, 62);
  const zig: Point[] = [[0, 0], [0, 80]];
  for (let k = 0; k <= 8; k++) zig.push([6 + k * 13.5, k % 2 === 0 ? 70 : 84]);
  zig.push([120, 80], [120, 0]);
  d.part("filhote", "Filhote", "verde-claro", 0, union(circle(60, 104, 34), ellipse(60, 70, 30, 20)));
  d.part("casca-de-baixo", "Casca de baixo", "branco", 1, inter(shell, polygon(zig)));
  d.part("casca-de-cima", "Pedaço de casca", "branco", 2, rotate(inter(ellipse(60, 96, 44, 56), rrect(0, 130, 120, 40, 0)), 12, 60, 140));
  d.part("pintas", "Pintas da casca", "azul-bebe", 2, inter(grow(inter(shell, polygon(zig)), -0.6), union(circle(30, 40, 8), circle(84, 30, 7), circle(60, 56, 5), circle(96, 56, 5))));
  face(d, "filhote", 60, 104, 12, 6.5, 1);
  return finish("filhote-no-ovo", "Filhote no ovo", "Dinossauros", d);
}

export function dinosFigures(): EvaFigure[] {
  return [rex(), triceratops(), pescocudo(), estegossauro(), pterossauro(), filhote()];
}
