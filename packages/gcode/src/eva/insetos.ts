import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, mirrorX, rotate, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Insetos e jardim, originais e fofinhos: joaninha, formiga, lagarta, caracol, libélula e vaga-lume. Abelha e borboleta já existem. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Antenas com bolinha na ponta. */
function antennae(cx: number, y: number, spread: number, h: number): Shape {
  const one = union(taper(cubic([cx - 6, y], [cx - 8, y + h * 0.5], [cx - spread * 0.7, y + h * 0.8], [cx - spread, y + h]), 4, 3), circle(cx - spread, y + h, 5));
  return pair(one, cx);
}

/** Perninhas finas dos dois lados. */
function bugLegs(cx: number, ys: number[], len: number): Shape {
  return pair(union(...ys.map((y) => taper([[cx - 10, y], [cx - len, y - 8], [cx - len - 6, y - 16]], 5, 4))), cx);
}

function joaninha(): EvaFigure {
  const d = draft();
  d.part("perninhas", "Perninhas e antenas", "preto", 0, union(bugLegs(70, [70, 50, 30], 62), antennae(70, 116, 22, 30)));
  d.part("cabeca", "Cabeça", "preto", 1, circle(70, 108, 30));
  const shell = ellipse(70, 54, 54, 50);
  d.part("casco", "Casco", "vermelho", 2, shell);
  d.part("pintas", "Pintas", "preto", 3, inter(grow(shell, -0.6), union(rrect(67, 0, 6, 110, 0), circle(44, 70, 10), circle(96, 70, 10), circle(40, 36, 8), circle(100, 36, 8), circle(70, 20, 7))));
  d.part("olhos", "Olhos", "branco", 2, union(circle(58, 116, 8), circle(82, 116, 8)));
  d.part("bochechas", "Bochechas", "rosa", 2, union(circle(48, 106, 5), circle(92, 106, 5)));
  d.detail("olhos", "fill", ...eye(59, 116, 5), ...eye(81, 116, 5));
  return finish("joaninha", "Joaninha", "Insetos e jardim", d);
}

function formiga(): EvaFigure {
  const d = draft();
  d.part("perninhas", "Perninhas e antenas", "marrom-escuro", 0, union(...[60, 80, 100].map((x) => union(taper([[x, 40], [x - 10, 8]], 5, 4), taper([[x, 40], [x + 6, 8]], 5, 4))), pair(union(taper(cubic([150, 100], [150, 120], [140, 128], [132, 136]), 4, 3), circle(132, 136, 5)), 156)));
  d.part("corpo", "Corpo", "marrom", 1, union(ellipse(36, 50, 32, 26), ellipse(84, 50, 20, 16), circle(150, 70, 32), taper([[100, 52], [126, 62]], 10, 10)));
  d.part("folha", "Folhinha", "verde", 0, rotate(ellipse(98, 112, 40, 16), -20, 98, 112));
  face(d, "corpo", 150, 70, 11, 6, 2);
  d.detail("folha", "line", { points: [[64, 124], [132, 100]], closed: false });
  return finish("formiga", "Formiga", "Insetos e jardim", d);
}

function lagarta(): EvaFigure {
  const d = draft();
  const segs: Point[] = [[20, 30], [46, 40], [72, 48], [98, 46], [124, 38]];
  const colors = ["verde", "verde-claro"] as const;
  segs.forEach(([x, y], i) => d.part(`gomo-${i + 1}`, `Gomo ${i + 1}`, colors[i % 2]!, i, circle(x, y, 22)));
  d.part("pezinhos", "Pezinhos", "verde", 0, union(...segs.map(([x, y]) => rrect(x - 4, y - 28, 8, 12, 4))));
  d.part("cabeca", "Cabeça", "verde", 6, circle(156, 50, 30));
  d.part("antenas", "Antenas", "verde", 5, antennae(156, 74, 14, 24));
  d.part("pontinhas", "Pontinhas das antenas", "amarelo", 6, union(circle(142, 98, 5.5), circle(170, 98, 5.5)));
  face(d, "cabeca", 156, 52, 11, 6, 7);
  return finish("lagarta", "Lagarta", "Insetos e jardim", d);
}

function caracol(): EvaFigure {
  const d = draft();
  const body = union(rrect(0, 0, 150, 26, 13), rrect(122, 0, 28, 84, 14), circle(136, 86, 22));
  d.part("corpo", "Corpo", "amarelo-claro", 0, body);
  d.part("antenas", "Antenas", "amarelo-claro", 0, union(taper([[128, 100], [118, 124]], 5, 4), taper([[144, 100], [154, 124]], 5, 4), circle(118, 126, 5.5), circle(154, 126, 5.5)));
  d.part("casca", "Casca", "laranja", 1, circle(66, 62, 52));
  const spiral: Point[] = [];
  for (let k = 0; k <= 90; k++) {
    const t = (k / 90) * 3.4 * Math.PI;
    const r = 4 + 38 * (k / 90);
    spiral.push([66 + r * Math.cos(t), 62 + r * Math.sin(t)]);
  }
  d.part("espiral", "Espiral", "amarelo", 2, inter(grow(circle(66, 62, 52), -1), taper(spiral, 6, 9)));
  face(d, "corpo", 136, 88, 8, 5, 1);
  return finish("caracol", "Caracol", "Insetos e jardim", d);
}

function libelula(): EvaFigure {
  const d = draft();
  const wings = pair(union(rotate(ellipse(46, 104, 40, 12), 12, 80, 104), rotate(ellipse(50, 80, 34, 10), -12, 80, 80)), 80);
  d.part("asas", "Asas", "azul-bebe", 0, wings);
  d.part("corpo", "Corpo", "turquesa", 1, union(taper([[80, 90], [80, 4]], 14, 8), ellipse(80, 100, 12, 14), circle(80, 124, 16)));
  d.part("listras", "Listras", "azul", 2, inter(taper([[80, 90], [80, 4]], 14, 8), union(...[14, 30, 46, 62].map((y) => rrect(60, y, 40, 5, 0)))));
  face(d, "corpo", 80, 126, 6, 4, 2);
  return finish("libelula", "Libélula", "Insetos e jardim", d);
}

function vagalume(): EvaFigure {
  const d = draft();
  d.part("brilho", "Brilho", "amarelo-claro", 0, circle(56, 34, 34));
  d.part("luz", "Luz", "amarelo", 1, ellipse(60, 40, 22, 24));
  d.part("asas", "Asas", "azul-bebe", 1, pair(rotate(ellipse(40, 82, 26, 13), 30, 56, 72), 64));
  d.part("corpo", "Corpo", "azul-marinho", 2, union(ellipse(64, 70, 20, 18), circle(64, 104, 24), antennae(64, 124, 16, 22)));
  d.part("estrelinhas", "Estrelinhas", "amarelo", 0, union(roundCorners(star(118, 110, 9, 4), 1), roundCorners(star(8, 120, 7, 3.2), 0.8)));
  d.part("olhos", "Olhos", "branco", 3, union(circle(56, 106, 7.5), circle(72, 106, 7.5)));
  d.part("bochechas", "Bochechas", "rosa", 3, union(circle(46, 96, 4.5), circle(82, 96, 4.5)));
  d.detail("olhos", "fill", ...eye(57, 106, 4.6), ...eye(71, 106, 4.6));
  d.detail("corpo", "line", smile(64, 92, 8, 3));
  return finish("vaga-lume", "Vaga-lume", "Insetos e jardim", d);
}

export function insetosFigures(): EvaFigure[] {
  return [joaninha(), formiga(), lagarta(), caracol(), libelula(), vagalume()];
}
