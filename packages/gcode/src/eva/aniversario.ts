import type { Path, Point } from "../types.js";
import { circle, clipLines, ellipse, grow, inter, line, polygon, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { bow, cheeks, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Aniversário, original: bolo, balões, chapéu de festa, cupcake e pirulito. */

/** Gota de chama (velinha). */
function flame(cx: number, cy: number, r: number): Shape {
  return roundCorners(union(circle(cx, cy, r), polygon([[cx - r * 0.95, cy + r * 0.3], [cx, cy + r * 2.6], [cx + r * 0.95, cy + r * 0.3]])), r * 0.15);
}

/** Cobertura escorrendo: faixa de cima com gotas penduradas. */
function drips(x: number, y: number, w: number, h: number, n: number): Shape {
  const drops: Shape[] = [];
  for (let k = 0; k < n; k++) {
    const cx = x + (w / n) * (k + 0.5);
    drops.push(rrect(cx - 5, y - h * (k % 2 === 0 ? 0.9 : 0.55), 10, h, 5));
  }
  return union(rrect(x, y - 2, w, h * 0.5, 4), ...drops);
}

/** Granulado gravado: risquinhos inclinados. */
function sprinkles(points: readonly Point[]): Path[] {
  return points.map(([x, y], i) => {
    const a = ((i * 47) % 180) * (Math.PI / 180);
    return line([x - 3 * Math.cos(a), y - 3 * Math.sin(a)], [x + 3 * Math.cos(a), y + 3 * Math.sin(a)]);
  });
}

function bolo(): EvaFigure {
  const d = draft();
  d.part("velas", "Velinhas", "rosa", 0, union(rrect(50, 80, 8, 30, 3), rrect(66, 80, 8, 34, 3), rrect(82, 80, 8, 30, 3)));
  d.part("chamas", "Chamas", "amarelo", 1, union(flame(54, 116, 5), flame(70, 120, 5), flame(86, 116, 5)));
  d.part("andar-de-baixo", "Andar de baixo", "azul-bebe", 1, rrect(8, 0, 124, 52, 12));
  d.part("andar-de-cima", "Andar de cima", "bege", 1, rrect(26, 48, 88, 38, 10));
  d.part("cobertura-baixo", "Cobertura de baixo", "branco", 2, inter(union(rrect(8, 0, 124, 52, 12)), drips(8, 52, 124, 18, 8)));
  d.part("cobertura-cima", "Cobertura de cima", "rosa-bebe", 2, inter(rrect(26, 48, 88, 38, 10), drips(26, 86, 88, 16, 6)));
  cheeks(d, 3, [44, 18], [96, 18], 6.5);
  d.detail("andar-de-baixo", "fill", ...eye(56, 28, 6.5), ...eye(84, 28, 6.5));
  d.detail("andar-de-baixo", "line", smile(70, 14, 14, 4));
  d.detail("andar-de-cima", "line", ...sprinkles([[36, 56], [50, 62], [64, 56], [78, 62], [92, 56], [104, 62]]));
  return finish("bolo", "Bolo de aniversário", "Aniversário", d);
}

function baloes(): EvaFigure {
  const d = draft();
  const balloon = (cx: number, cy: number): Shape => union(ellipse(cx, cy, 26, 32), roundCorners(polygon([[cx - 5, cy - 34], [cx + 5, cy - 34], [cx, cy - 26]]), 1));
  d.part("fios", "Fios", "cinza", 0, union(taper([[40, 104], [62, 20]], 3, 3), taper([[70, 120], [66, 20]], 3, 3), taper([[100, 104], [70, 20]], 3, 3)));
  d.part("balao-vermelho", "Balão vermelho", "vermelho", 1, balloon(40, 138));
  d.part("balao-azul", "Balão azul", "azul", 1, balloon(100, 138));
  d.part("balao-amarelo", "Balão amarelo", "amarelo", 2, balloon(70, 154));
  d.part("brilhos", "Brilhos", "branco", 3, union(ellipse(28, 152, 5, 9, 25), ellipse(88, 152, 5, 9, 25), ellipse(58, 170, 5, 9, 25)));
  d.part("laco", "Laço", "rosa", 1, bow(65, 20, 18));
  cheeks(d, 3, [56, 144], [84, 144], 5.5);
  d.detail("balao-amarelo", "fill", ...eye(62, 158, 5.5), ...eye(78, 158, 5.5));
  d.detail("balao-amarelo", "line", smile(70, 146, 10, 3.5));
  return finish("baloes", "Balões", "Aniversário", d);
}

function chapeuDeFesta(): EvaFigure {
  const d = draft();
  const cone = roundCorners(polygon([[10, 14], [110, 14], [60, 150]]), 5);
  d.part("chapeu", "Chapéu", "azul", 0, cone);
  d.part("bolinhas", "Bolinhas", "amarelo", 1, union(circle(46, 96, 6), circle(76, 110, 5), circle(64, 76, 5), circle(36, 50, 6)));
  d.part("pompom", "Pompom", "vermelho", 1, union(...[0, 60, 120, 180, 240, 300].map((a) => circle(60 + 7 * Math.cos((a * Math.PI) / 180), 154 + 7 * Math.sin((a * Math.PI) / 180), 6))));
  const zig: Point[] = [[2, 4], [2, 22]];
  for (let k = 0; k <= 12; k++) zig.push([4 + k * 9.4, k % 2 === 0 ? 26 : 18]);
  zig.push([118, 22], [118, 4]);
  d.part("barra", "Barra", "rosa", 1, roundCorners(polygon(zig), 1));
  cheeks(d, 2, [40, 32], [80, 32], 5.5);
  d.detail("chapeu", "fill", ...eye(50, 44, 5.5), ...eye(70, 44, 5.5));
  d.detail("chapeu", "line", smile(60, 32, 10, 3.5));
  return finish("chapeu-de-festa", "Chapéu de festa", "Aniversário", d);
}

function cupcake(): EvaFigure {
  const d = draft();
  const wrapper = roundCorners(polygon([[10, 64], [110, 64], [94, 4], [26, 4]]), 5);
  d.part("forminha", "Forminha", "lilas", 1, wrapper);
  d.part("cobertura", "Cobertura", "rosa-bebe", 0, union(ellipse(60, 70, 56, 16), circle(32, 80, 18), circle(60, 92, 24), circle(88, 80, 18), circle(60, 114, 16)));
  d.part("cereja", "Cereja", "vermelho", 2, union(circle(60, 134, 10), taper([[62, 142], [70, 156]], 3, 2.5)));
  cheeks(d, 2, [36, 26], [84, 26], 6);
  d.detail("forminha", "fill", ...eye(48, 38, 6), ...eye(72, 38, 6));
  d.detail("forminha", "line", smile(60, 24, 12, 4), ...clipLines([30, 44, 76, 90].map((x) => line([x, 0], [x + (x < 60 ? -3 : 3), 64])), grow(wrapper, -3)));
  d.detail("cobertura", "line", ...sprinkles([[30, 84], [48, 96], [72, 98], [88, 84], [56, 112], [40, 72], [80, 70]]));
  return finish("cupcake", "Cupcake", "Aniversário", d);
}

function pirulito(): EvaFigure {
  const d = draft();
  d.part("palito", "Palito", "branco", 0, rrect(54, 0, 12, 100, 5));
  d.part("bala", "Bala", "rosa", 1, circle(60, 140, 44));
  const spiral: Point[] = [];
  for (let k = 0; k <= 120; k++) {
    const t = (k / 120) * 4.2 * Math.PI;
    const r = 4 + 36 * (k / 120);
    spiral.push([60 + r * Math.cos(t), 140 + r * Math.sin(t)]);
  }
  d.part("espiral", "Espiral", "branco", 2, inter(grow(circle(60, 140, 44), -1), taper(spiral, 7, 9)));
  d.part("laco", "Laço", "azul-bebe", 2, bow(60, 92, 16));
  d.part("estrelinha", "Estrelinha", "amarelo", 0, roundCorners(star(112, 176, 10, 4.5), 1));
  return finish("pirulito", "Pirulito", "Aniversário", d);
}

export function aniversarioFigures(): EvaFigure[] {
  return [bolo(), baloes(), chapeuDeFesta(), cupcake(), pirulito()];
}
