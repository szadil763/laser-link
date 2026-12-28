import type { Point } from "../types.js";
import { arc, circle, cubic, ellipse, grow, inter, polygon, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, heart, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/**
 * Estações do ano: a mesma árvore nas quatro estações (para montar o painel lado a lado),
 * guarda-chuva e guarda-sol.
 */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Tronco com dois galhos, igual nas quatro árvores. */
const TRUNK: Shape = union(roundCorners(polygon([[42, 0], [78, 0], [70, 110], [50, 110]]), 4), taper([[56, 80], [30, 112]], 10, 7), taper([[64, 84], [92, 116]], 10, 7));

/** Copa em nuvem. */
const CROWN: Shape = union(circle(60, 140, 40), circle(28, 124, 28), circle(92, 124, 28), circle(38, 160, 26), circle(82, 160, 26));

function tree(d: Draft, crownColor: string | null): void {
  d.part("tronco", "Tronco", "marrom", 0, TRUNK);
  if (crownColor) d.part("copa", "Copa", crownColor, 1, CROWN);
  face(d, "tronco", 60, 46, 9, 4.8, 2);
}

/** Flor de cinco pétalas. */
const flower = (cx: number, cy: number, r: number): Shape => union(...[90, 162, 234, 306, 18].map((a) => circle(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180), r * 0.75)));

function primavera(): EvaFigure {
  const d = draft();
  tree(d, "verde-claro");
  const spots: Point[] = [[30, 128], [60, 150], [90, 128], [44, 170], [78, 168], [60, 118], [20, 148], [100, 148]];
  d.part("flores", "Flores", "rosa", 2, union(...spots.map(([x, y]) => flower(x, y, 6))));
  d.part("miolos", "Miolos", "amarelo", 3, union(...spots.map(([x, y]) => circle(x, y, 3.5))));
  return finish("arvore-primavera", "Árvore na primavera", "Estações do ano", d);
}

function verao(): EvaFigure {
  const d = draft();
  d.part("sol", "Sol", "amarelo", 0, union(circle(120, 186, 16), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => rotate(rrect(140, 183, 10, 6, 3), a, 120, 186))));
  tree(d, "verde");
  const fruits: Point[] = [[30, 126], [58, 148], [92, 132], [44, 166], [80, 166], [104, 116], [16, 144]];
  d.part("frutinhas", "Frutinhas", "vermelho", 2, union(...fruits.map(([x, y]) => circle(x, y, 6))));
  return finish("arvore-verao", "Árvore no verão", "Estações do ano", d);
}

function outono(): EvaFigure {
  const d = draft();
  tree(d, "laranja");
  d.part("manchas", "Manchas da copa", "amarelo", 2, inter(grow(CROWN, -0.6), union(circle(36, 132, 14), circle(84, 150, 16), circle(60, 170, 10))));
  const leaf = (x: number, y: number, deg: number): Shape => rotate(union(ellipse(x, y, 9, 5), taper([[x + 8, y], [x + 13, y + 2]], 2.5, 2)), deg, x, y);
  d.part("folhas-caindo", "Folhas caindo", "laranja", 0, union(leaf(8, 80, 30), leaf(114, 60, -40), leaf(102, 18, 20)));
  d.part("folhas-chao", "Folhas no chão", "marrom", 0, union(leaf(16, 4, 10), leaf(104, 4, -10)));
  return finish("arvore-outono", "Árvore no outono", "Estações do ano", d);
}

function inverno(): EvaFigure {
  const d = draft();
  tree(d, null);
  d.part("galhos", "Galhos sem folhas", "marrom", 1, union(taper([[60, 108], [60, 170]], 10, 5), taper(cubic([60, 130], [44, 140], [30, 150], [20, 170]), 8, 4), taper(cubic([60, 136], [76, 146], [92, 156], [102, 176]), 8, 4), taper([[36, 114], [18, 134]], 6, 4), taper([[86, 118], [108, 138]], 6, 4)));
  d.part("neve", "Neve", "branco", 2, union(ellipse(60, 172, 12, 6), ellipse(20, 172, 8, 4), ellipse(102, 178, 8, 4), ellipse(18, 136, 6, 3.5), ellipse(108, 140, 6, 3.5), ellipse(60, 4, 70, 8)));
  d.part("flocos", "Flocos", "azul-bebe", 0, union(...([[10, 100], [116, 96], [24, 190], [96, 200], [110, 160]] as Point[]).map(([x, y]) => circle(x, y, 5))));
  return finish("arvore-inverno", "Árvore no inverno", "Estações do ano", d);
}

function guardaChuva(): EvaFigure {
  const d = draft();
  d.part("cabo", "Cabo", "marrom", 0, union(taper([[70, 90], [70, 26]], 6, 6), taper(arc(58, 26, 12, 12, 200, 360, 16).points, 6, 6)));
  const canopy = roundCorners(union(inter(ellipse(70, 90, 68, 56), rrect(0, 90, 140, 70, 0)), ...[0, 1, 2, 3].map((k) => ellipse(19 + k * 34, 92, 17, 8))), 2);
  d.part("guarda-chuva", "Guarda-chuva", "roxo", 1, canopy);
  d.part("gomos", "Gomos", "lilas", 2, inter(grow(canopy, -0.6), union(polygon([[14, 84], [32, 84], [62, 150], [56, 150]]), polygon([[108, 84], [126, 84], [84, 150], [78, 150]]))));
  d.part("ponta", "Ponta", "marrom", 0, rrect(67, 144, 6, 14, 3));
  d.part("gotas", "Gotas", "azul-bebe", 0, union(...([[10, 160], [130, 150], [20, 120], [126, 110]] as Point[]).map(([x, y]) => roundCorners(union(circle(x, y, 6), polygon([[x - 5, y + 3], [x + 5, y + 3], [x, y + 13]])), 1))));
  face(d, "guarda-chuva", 70, 116, 12, 5.5, 3);
  return finish("guarda-chuva", "Guarda-chuva", "Estações do ano", d);
}

function guardaSol(): EvaFigure {
  const d = draft();
  d.part("areia", "Areia", "bege", 0, ellipse(70, 8, 70, 10));
  d.part("haste", "Haste", "branco", 1, rrect(66, 8, 8, 110, 3));
  const canopy = roundCorners(inter(ellipse(70, 110, 70, 46), rrect(0, 110, 140, 60, 0)), 2);
  d.part("guarda-sol", "Guarda-sol", "vermelho", 2, canopy);
  d.part("listras", "Listras", "branco", 3, inter(grow(canopy, -0.6), union(polygon([[8, 110], [26, 110], [62, 156], [58, 156]]), polygon([[114, 110], [132, 110], [82, 156], [78, 156]]))));
  d.part("bola", "Bola de praia", "amarelo", 1, circle(120, 26, 18));
  d.part("bola-gomo", "Gomo da bola", "azul", 2, inter(circle(120, 26, 17.4), rrect(110, 0, 10, 60, 0)));
  d.part("coracao", "Coraçãozinho", "rosa", 0, heart(18, 30, 18));
  face(d, "guarda-sol", 70, 128, 12, 5.5, 4);
  return finish("guarda-sol", "Guarda-sol", "Estações do ano", d);
}

export function estacoesFigures(): EvaFigure[] {
  return [primavera(), verao(), outono(), inverno(), guardaChuva(), guardaSol()];
}
