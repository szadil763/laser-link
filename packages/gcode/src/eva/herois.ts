import { circle, diff, ellipse, inter, polygon, roundCorners, rrect, union, type Shape } from "./geom.js";
import { draft, finish, heart, kidBase, lashes, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/**
 * Super-heróis mirins, originais da Sapienza (nada de personagem de quadrinho ou filme):
 * crianças fantasiadas com capa, máscara e emblema próprio.
 */

/** Capa atrás do corpo, abrindo para baixo. */
const CAPE: Shape = roundCorners(polygon([[30, 136], [90, 136], [118, 16], [96, 26], [78, 12], [60, 26], [42, 12], [24, 26], [2, 16]]), 4);

/** Máscara com dois furos para os olhos aparecerem. */
const MASK: Shape = diff(roundCorners(union(ellipse(47, 168, 14, 9), ellipse(73, 168, 14, 9), rrect(47, 164, 26, 8, 3), polygon([[34, 170], [20, 178], [24, 166]]), polygon([[86, 170], [100, 178], [96, 166]])), 2), circle(47, 168, 7.5), circle(73, 168, 7.5));

function suit(d: Draft, color: string, boots: string, belt: string): void {
  d.part("pernas", "Pernas", color, 0, union(rrect(40, 16, 15, 50, 6), rrect(65, 16, 15, 50, 6)));
  d.part("botas", "Botas", boots, 1, union(rrect(37, 6, 21, 30, 8), rrect(62, 6, 21, 30, 8), ellipse(46, 8, 15, 8), ellipse(74, 8, 15, 8)));
  d.part("roupa", "Roupa", color, 1, union(rrect(28, 56, 64, 80, 14), rrect(12, 104, 20, 32, 8), rrect(88, 104, 20, 32, 8)));
  d.part("cinto", "Cinto", belt, 2, rrect(28, 60, 64, 10, 4));
  d.part("luvas", "Luvas", boots, 1, union(circle(18, 74, 11), circle(102, 74, 11), rrect(10, 74, 16, 16, 5), rrect(94, 74, 16, 16, 5)));
}

function superHeroina(): EvaFigure {
  const d = draft();
  d.part("capa", "Capa", "roxo", 0, CAPE);
  d.part("rabo-de-cavalo", "Rabo de cavalo", "preto", 0, union(circle(60, 172, 44), ellipse(104, 190, 16, 22, -30), ellipse(112, 164, 12, 18, -10)));
  kidBase(d, "pele-media");
  suit(d, "turquesa", "roxo", "amarelo");
  d.part("emblema", "Emblema de coração", "amarelo", 2, circle(60, 104, 16));
  d.part("coracao", "Coração do emblema", "vermelho", 3, heart(60, 102, 20));
  d.part("franja", "Franja", "preto", 3, union(inter(circle(60, 170, 41), rrect(0, 180, 120, 60, 0)), circle(42, 184, 12), circle(62, 188, 12), circle(80, 184, 11)));
  d.part("mascara", "Máscara", "roxo", 4, MASK);
  d.detail("cabeca", "line", ...lashes(47, 168, 5.5, -1), ...lashes(73, 168, 5.5, 1));
  return finish("super-heroina", "Super-heroína", "Super-heróis", d);
}

function superHeroi(): EvaFigure {
  const d = draft();
  d.part("capa", "Capa", "laranja", 0, CAPE);
  kidBase(d, "pele-escura");
  suit(d, "verde", "laranja", "amarelo");
  const sun = union(circle(60, 104, 9), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => circle(60 + 13 * Math.cos((a * Math.PI) / 180), 104 + 13 * Math.sin((a * Math.PI) / 180), 3.6)));
  d.part("emblema", "Emblema de sol", "amarelo", 2, sun);
  d.part("cabelo", "Cabelo", "preto", 3, union(inter(circle(60, 170, 42), rrect(0, 180, 120, 60, 0)), circle(32, 184, 11), circle(48, 190, 11), circle(66, 191, 11), circle(84, 186, 11)));
  d.part("mascara", "Máscara", "laranja", 4, MASK);
  return finish("super-heroi", "Super-herói", "Super-heróis", d);
}

export function heroisFigures(): EvaFigure[] {
  return [superHeroina(), superHeroi()];
}
