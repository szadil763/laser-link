import type { Path } from "../types.js";
import { circle, diff, ellipse, grow, inter, line, polygon, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Higiene, original e fofinho: sabonete, pasta de dente, toalha, chuveiro, xampu e pente. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Bolhas: anéis (contorno grosso) para recortar em EVA. */
function bubbles(list: [number, number, number][]): Shape {
  return union(...list.map(([x, y, r]) => diff(circle(x, y, r), circle(x, y, r - Math.max(3, r * 0.22)))));
}

function sabonete(): EvaFigure {
  const d = draft();
  d.part("espuma", "Espuma", "branco", 0, union(circle(30, 86, 16), circle(54, 94, 18), circle(80, 92, 16), circle(102, 84, 14)));
  d.part("sabonete", "Sabonete", "verde-claro", 1, rrect(6, 4, 120, 80, 26));
  d.part("bolhas", "Bolhas", "azul-bebe", 0, bubbles([[132, 112, 14], [106, 130, 10], [140, 140, 8]]));
  face(d, "sabonete", 66, 46, 16, 7, 2);
  return finish("sabonete", "Sabonete", "Higiene", d);
}

function pastaDeDente(): EvaFigure {
  const d = draft();
  const tube = roundCorners(polygon([[0, 40], [140, 16], [160, 26], [160, 54], [140, 64], [0, 70]]), 6);
  d.part("bisnaga", "Bisnaga", "azul-bebe", 0, tube);
  d.part("faixa", "Faixa", "vermelho", 1, inter(grow(tube, -0.6), rrect(40, 0, 30, 90, 0)));
  d.part("tampa", "Tampa", "branco", 1, rrect(158, 28, 22, 24, 5));
  d.part("pasta", "Pasta", "turquesa", 0, roundCorners(union(rrect(176, 34, 20, 12, 6), circle(198, 48, 10), circle(212, 54, 8)), 2));
  face(d, "bisnaga", 104, 44, 11, 5.5, 2);
  d.detail("bisnaga", "line", line([6, 46], [6, 64]), line([12, 45], [12, 65]));
  return finish("pasta-de-dente", "Pasta de dente", "Higiene", d);
}

function toalha(): EvaFigure {
  const d = draft();
  d.part("cabide", "Cabide", "marrom", 0, union(rrect(0, 120, 140, 12, 6), circle(4, 126, 9), circle(136, 126, 9)));
  const towel = union(rrect(20, 0, 100, 132, 10), rrect(20, 104, 100, 30, 8));
  d.part("toalha", "Toalha", "azul", 1, towel);
  d.part("listras", "Listras", "branco", 2, inter(grow(towel, -0.6), union(rrect(0, 14, 140, 8, 0), rrect(0, 28, 140, 5, 0))));
  d.part("dobra", "Dobra", "azul-bebe", 2, rrect(20, 100, 100, 32, 8));
  face(d, "toalha", 70, 66, 15, 7, 3);
  d.detail("toalha", "line", ...[30, 42, 54, 66, 78, 90, 102, 114].map((x): Path => line([x - 2, 0], [x - 2, 6])));
  return finish("toalha", "Toalha", "Higiene", d);
}

function chuveiro(): EvaFigure {
  const d = draft();
  d.part("cano", "Cano", "cinza", 0, union(taper([[10, 180], [10, 200], [80, 200], [80, 176]], 12, 12)));
  const head = roundCorners(union(ellipse(80, 158, 40, 22), rrect(70, 168, 20, 16, 4)), 3);
  d.part("chuveiro", "Chuveiro", "azul-bebe", 1, inter(head, rrect(0, 150, 200, 60, 0)));
  d.part("crivo", "Crivo", "azul", 2, rrect(38, 146, 84, 12, 6));
  const drops = ([[52, 120], [80, 112], [108, 120], [66, 84], [94, 84], [52, 52], [80, 44], [108, 52], [66, 16], [94, 16]] as [number, number][]).map(([x, y]) => roundCorners(union(circle(x, y, 7), polygon([[x - 6, y + 3], [x + 6, y + 3], [x, y + 16]])), 1));
  d.part("gotas", "Gotinhas", "azul-bebe", 0, union(...drops));
  face(d, "chuveiro", 80, 168, 12, 5, 3);
  return finish("chuveiro", "Chuveiro", "Higiene", d);
}

function xampu(): EvaFigure {
  const d = draft();
  const bottle = rrect(10, 0, 90, 130, 22);
  d.part("frasco", "Frasco", "lilas", 1, bottle);
  d.part("rotulo", "Rótulo", "branco", 2, rrect(22, 24, 66, 62, 10));
  d.part("tampa", "Tampa", "roxo", 0, union(rrect(34, 124, 42, 20, 5), rrect(46, 140, 18, 14, 4), rrect(56, 148, 30, 8, 4)));
  d.part("bolhas", "Bolhas", "azul-bebe", 0, bubbles([[110, 150, 12], [126, 126, 8], [96, 170, 7]]));
  d.part("bochechas", "Bochechas", "rosa", 3, union(circle(34, 46, 6), circle(76, 46, 6)));
  d.detail("rotulo", "fill", ...eye(44, 60, 6), ...eye(66, 60, 6), ...dots([[40, 32], [55, 30], [70, 32]], 2));
  d.detail("rotulo", "line", smile(55, 44, 12, 4));
  return finish("xampu", "Xampu", "Higiene", d);
}

function pente(): EvaFigure {
  const d = draft();
  const teeth = union(...Array.from({ length: 13 }, (_, k) => rrect(12 + k * 13, 0, 7, 46, 3.5)));
  d.part("pente", "Pente", "laranja", 0, union(rrect(4, 36, 186, 40, 16), teeth));
  d.part("bolinhas", "Bolinhas", "amarelo", 1, union(circle(22, 56, 6), circle(172, 56, 6)));
  face(d, "pente", 97, 62, 14, 6, 1);
  return finish("pente", "Pente", "Higiene", d);
}

export function higieneFigures(): EvaFigure[] {
  return [sabonete(), pastaDeDente(), toalha(), chuveiro(), xampu(), pente()];
}
