import type { Path, Point } from "../types.js";
import { arc, circle, clipLines, diff, ellipse, grow, inter, line, polygon, qcurve, rotate, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Esportes, originais e fofinhos: bolas de futebol, basquete e vôlei, raquete, medalha e skate. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Pentágono regular com a ponta para `deg`. */
function pentagon(cx: number, cy: number, r: number, deg = 90): Shape {
  const pts: Point[] = [0, 1, 2, 3, 4].map((k) => {
    const a = ((deg + k * 72) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return roundCorners(polygon(pts), r * 0.12);
}

function futebol(): EvaFigure {
  const d = draft();
  const ball = circle(60, 60, 58);
  d.part("bola", "Bola", "branco", 0, ball);
  const spots = union(pentagon(60, 112, 16, 270), pentagon(4, 76, 18, 18), pentagon(116, 76, 18, 162), pentagon(22, 8, 18, 54), pentagon(98, 8, 18, 126));
  d.part("gomos", "Gomos pretos", "preto", 1, inter(grow(ball, -0.6), spots));
  face(d, "bola", 60, 62, 14, 6.5, 1);
  const seams: Path[] = [[60, 96, 38, 82], [60, 96, 82, 82], [20, 76, 34, 56], [100, 76, 86, 56], [32, 20, 46, 30], [88, 20, 74, 30]].map(([a, b, c, e]) => line([a!, b!], [c!, e!]));
  d.detail("bola", "line", ...clipLines(seams, grow(ball, -2)));
  return finish("bola-futebol", "Bola de futebol", "Esportes", d);
}

function basquete(): EvaFigure {
  const d = draft();
  const ball = circle(60, 60, 58);
  d.part("bola", "Bola", "laranja", 0, ball);
  face(d, "bola", 60, 70, 13, 6.5, 1);
  d.detail("bola", "line", line([2, 34], [118, 34]), line([60, 2], [60, 34]), line([60, 94], [60, 118]), ...clipLines([qcurve([18, 112], [40, 60], [18, 8]), qcurve([102, 112], [80, 60], [102, 8])], grow(ball, -1)));
  return finish("bola-basquete", "Bola de basquete", "Esportes", d);
}

function volei(): EvaFigure {
  const d = draft();
  const ball = circle(60, 60, 58);
  d.part("bola", "Bola", "branco", 0, ball);
  d.part("gomo-azul", "Gomo azul", "azul", 1, inter(grow(ball, -0.6), circle(-30, 130, 80)));
  d.part("gomo-amarelo", "Gomo amarelo", "amarelo", 1, inter(grow(ball, -0.6), circle(150, -10, 80)));
  face(d, "bola", 60, 62, 13, 6.5, 2);
  d.detail("bola", "line", ...clipLines([arc(-30, 130, 94, 94, 270, 360, 40), arc(150, -10, 94, 94, 90, 180, 40)], grow(ball, -1)));
  return finish("bola-volei", "Bola de vôlei", "Esportes", d);
}

function raquete(): EvaFigure {
  const d = draft();
  const head = ellipse(60, 120, 46, 56);
  d.part("cabo", "Cabo", "preto", 0, union(rrect(52, 0, 16, 62, 6), roundCorners(polygon([[52, 60], [68, 60], [80, 74], [40, 74]]), 3)));
  d.part("aro", "Aro", "vermelho", 1, diff(head, grow(head, -8)));
  d.part("tela", "Tela", "branco", 0, grow(head, -6));
  d.part("bolinha", "Bolinha", "amarelo", 2, circle(118, 40, 20));
  face(d, "bolinha", 118, 42, 7, 3.6, 3);
  const grid: Path[] = [];
  for (let k = -4; k <= 4; k++) grid.push(line([60 + k * 10, 60], [60 + k * 10, 180]), line([10, 120 + k * 12], [110, 120 + k * 12]));
  d.detail("tela", "line", ...clipLines(grid, grow(head, -9)));
  return finish("raquete", "Raquete e bolinha", "Esportes", d);
}

function medalha(): EvaFigure {
  const d = draft();
  d.part("fita", "Fita", "azul", 0, union(roundCorners(polygon([[30, 160], [54, 160], [72, 80], [56, 76]]), 3), roundCorners(polygon([[90, 160], [66, 160], [48, 80], [64, 76]]), 3)));
  d.part("fita-faixa", "Faixa da fita", "vermelho", 1, roundCorners(polygon([[42, 160], [48, 160], [62, 96], [58, 92]]), 1));
  d.part("medalha", "Medalha", "amarelo", 2, circle(60, 50, 46));
  d.part("miolo", "Miolo", "laranja", 3, circle(60, 50, 34));
  d.part("estrela", "Estrela", "amarelo-claro", 4, roundCorners(star(60, 70, 10, 4.5, 5, 90), 1));
  face(d, "miolo", 60, 46, 11, 5.5, 4);
  return finish("medalha", "Medalha", "Esportes", d);
}

function skate(): EvaFigure {
  const d = draft();
  const deck = roundCorners(union(rrect(10, 40, 180, 24, 12), rotate(rrect(-4, 44, 30, 18, 9), -18, 16, 52), rotate(rrect(174, 44, 30, 18, 9), 18, 184, 52)), 2);
  d.part("eixos", "Eixos", "cinza", 0, union(rrect(36, 26, 30, 16, 4), rrect(134, 26, 30, 16, 4)));
  d.part("shape", "Shape", "roxo", 1, deck);
  d.part("faixa", "Faixa", "verde-claro", 2, inter(grow(deck, -0.6), union(...[0, 1, 2].map((k) => roundCorners(polygon([[100 + k * 22, 38], [112 + k * 22, 38], [102 + k * 22, 66], [90 + k * 22, 66]]), 1)))));
  d.part("rodas", "Rodas", "amarelo", 1, union(circle(51, 18, 15), circle(149, 18, 15)));
  face(d, "shape", 60, 54, 10, 4.5, 2);
  return finish("skate", "Skate", "Esportes", d);
}

export function esportesFigures(): EvaFigure[] {
  return [futebol(), basquete(), volei(), raquete(), medalha(), skate()];
}
