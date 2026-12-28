import type { Path, Point } from "../types.js";
import { circle, clipLines, cubic, diff, ellipse, grow, inter, line, mirrorX, polygon, qcurve, rotate, roundCorners, rrect, star, stroke, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, lashes, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Figuras originais do fundo do mar, no estilo fofinho (olhos grandes com brilho, bochechas, formas redondas). */

/** Lacinho: duas abas e o nó no meio. */
function bow(cx: number, cy: number, s: number, rotDeg = 0): Shape {
  const wing = (dir: number): Shape => roundCorners(polygon([[cx, cy], [cx + dir * s, cy + s * 0.65], [cx + dir * s, cy - s * 0.65]]), s * 0.12);
  return rotate(union(wing(-1), wing(1), circle(cx, cy, s * 0.28)), rotDeg, cx, cy);
}

/** Pontos ao longo de uma linha (para ventosas e pintinhas). */
function along(points: readonly Point[], from: number, to: number, n: number, side = 0): Point[] {
  const out: Point[] = [];
  for (let k = 0; k < n; k++) {
    const t = from + ((to - from) * k) / Math.max(1, n - 1);
    const i = Math.min(points.length - 2, Math.floor(t * (points.length - 1)));
    const a = points[i]!;
    const b = points[i + 1]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push([a[0] - ((b[1] - a[1]) / l) * side, a[1] + ((b[0] - a[0]) / l) * side]);
  }
  return out;
}

function polvo(): EvaFigure {
  const d = draft();
  const tentacles: Point[][] = [];
  const roots: Array<[number, number]> = [[64, -1], [80, -1], [94, -0.4], [106, 0.4], [120, 1], [136, 1]];
  roots.forEach(([x0, dir], i) => {
    const reach = [70, 52, 30, 30, 52, 70][i]!;
    const drop = [62, 92, 108, 108, 92, 62][i]!;
    // desce, abre para o lado e enrola a ponta para cima
    tentacles.push([
      ...cubic([x0, 104], [x0 + dir * reach * 0.15, 104 - drop * 0.7], [x0 + dir * reach * 0.6, 104 - drop * 1.05], [x0 + dir * reach, 104 - drop * 0.85]),
      ...cubic([x0 + dir * reach, 104 - drop * 0.85], [x0 + dir * reach * 1.2, 104 - drop * 0.7], [x0 + dir * reach * 1.05, 104 - drop * 0.5], [x0 + dir * reach * 0.9, 104 - drop * 0.6]).slice(1),
    ]);
  });
  const head = ellipse(100, 140, 56, 54);
  d.part("corpo", "Corpo", "lilas", 0, union(head, ellipse(100, 106, 46, 16), ...tentacles.map((t) => taper(t, 24, 9))));
  d.part("brilho", "Brilho", "branco", 1, ellipse(72, 172, 11, 6, 35));
  cheeks(d, 1, [72, 124], [128, 124], 9);
  d.part("laco", "Laço", "rosa", 2, bow(136, 184, 15, -20));
  d.detail("corpo", "fill", ...eye(84, 142, 10), ...eye(116, 142, 10));
  d.detail("corpo", "line", smile(100, 120, 18, 6), ...dots(tentacles.flatMap((t) => along(t, 0.3, 0.72, 4)), 2));
  return finish("polvo", "Polvo", "Fundo do mar", d);
}

function caranguejo(): EvaFigure {
  const d = draft();
  const half = union(
    taper([[66, 66], [44, 88], [36, 108]], 13, 10),
    diff(circle(32, 124, 21), roundCorners(polygon([[32, 124], [20, 152], [50, 150]]), 1)),
    taper([[62, 54], [36, 44], [22, 26]], 10, 6),
    taper([[66, 44], [46, 30], [38, 10]], 10, 6),
    stroke([[94, 86], [90, 108]], 6),
  );
  d.part("corpo", "Corpo e patas", "vermelho", 0, union(ellipse(110, 62, 58, 40), half, mirrorX(half, 110)));
  d.part("olhos", "Olhos", "branco", 1, union(circle(89, 114, 12), circle(131, 114, 12)));
  cheeks(d, 1, [82, 56], [138, 56], 8);
  d.detail("olhos", "fill", ...eye(91, 113, 7), ...eye(129, 113, 7));
  d.detail("corpo", "line", smile(110, 52, 24, 8));
  return finish("caranguejo", "Caranguejo", "Fundo do mar", d);
}

function baleia(): EvaFigure {
  const d = draft();
  const body = union(ellipse(96, 62, 86, 52), taper([[160, 62], [182, 78], [194, 98]], 34, 14), ellipse(186, 108, 20, 9, 35), ellipse(208, 100, 21, 9, -20));
  d.part("jato", "Jato de água", "azul-bebe", 0, union(taper([[72, 104], [70, 128]], 7, 4), circle(60, 136, 8), circle(80, 136, 8), circle(70, 144, 7)));
  d.part("corpo", "Corpo", "azul", 1, body);
  d.part("barriga", "Barriga", "azul-bebe", 2, inter(grow(body, -0.6), ellipse(86, 6, 92, 44)));
  d.part("nadadeira", "Nadadeira", "azul", 3, ellipse(116, 32, 20, 9, -35));
  cheeks(d, 3, [44, 56], [44, 56], 8);
  d.detail("corpo", "fill", ...eye(56, 74, 8.5));
  d.detail("corpo", "line", qcurve([22, 56], [32, 48], [42, 52]));
  d.detail("barriga", "line", ...[0, 1, 2].map((k) => qcurve([30 + k * 4, 34 - k * 7], [90, 26 - k * 7], [150, 36 - k * 5])));
  return finish("baleia", "Baleia", "Fundo do mar", d);
}

function golfinho(): EvaFigure {
  const d = draft();
  const top = cubic([20, 60], [52, 118], [140, 116], [184, 70]);
  const bottom = cubic([184, 62], [144, 28], [70, 26], [26, 48]);
  const body = union(
    polygon([...top, ...bottom]),
    ellipse(20, 53, 16, 7, -8),
    roundCorners(polygon([[92, 100], [122, 128], [132, 98]]), 6),
    taper([[176, 66], [192, 76], [204, 84]], 18, 10),
    ellipse(200, 98, 18, 8, 60),
    ellipse(216, 80, 18, 8, -15),
  );
  d.part("corpo", "Corpo", "cinza", 0, body);
  d.part("barriga", "Barriga", "branco", 1, inter(grow(body, -0.6), union(ellipse(96, 34, 96, 26), ellipse(26, 46, 20, 8))));
  d.part("nadadeira", "Nadadeira", "cinza", 2, ellipse(98, 40, 18, 8, -40));
  cheeks(d, 2, [56, 60], [56, 60], 7);
  d.detail("corpo", "fill", ...eye(62, 76, 8.5));
  d.detail("corpo", "line", qcurve([10, 52], [26, 46], [40, 52]));
  return finish("golfinho", "Golfinho", "Fundo do mar", d);
}

function estrelaDoMar(): EvaFigure {
  const d = draft();
  const cx = 80;
  const cy = 78;
  d.part("estrela", "Estrela-do-mar", "laranja", 0, roundCorners(star(cx, cy, 82, 42, 5, 90), 12));
  cheeks(d, 1, [58, 64], [102, 64], 7);
  const spots: Point[] = [];
  for (let k = 0; k < 5; k++) {
    const a = ((90 + k * 72) * Math.PI) / 180;
    for (const r of [50, 64]) spots.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  d.detail("estrela", "fill", ...eye(68, 82, 7), ...eye(92, 82, 7));
  d.detail("estrela", "line", smile(80, 62, 18, 6), ...dots(spots, 2.4));
  return finish("estrela-do-mar", "Estrela-do-mar", "Fundo do mar", d);
}

function cavaloMarinho(): EvaFigure {
  const d = draft();
  const tail = [...cubic([52, 80], [38, 40], [86, 14], [82, 44]), ...cubic([82, 44], [80, 60], [60, 58], [64, 44]).slice(1)];
  const body = union(
    circle(60, 166, 27),
    rotate(rrect(70, 154, 44, 15, 7.5), -12, 72, 162),
    rotate(ellipse(58, 118, 28, 42), -12, 58, 118),
    taper(tail, 32, 9),
    circle(38, 180, 7),
    circle(44, 192, 6),
    circle(53, 199, 5),
  );
  const fin = rotate(ellipse(26, 118, 16, 32), 12, 26, 118);
  d.part("barbatana", "Barbatana", "azul-bebe", 0, fin);
  d.part("corpo", "Corpo", "turquesa", 1, body);
  const belly = inter(grow(body, -0.6), rotate(ellipse(80, 112, 14, 38), -12, 80, 112));
  d.part("barriga", "Barriga", "amarelo-claro", 2, belly);
  cheeks(d, 2, [74, 152], [74, 152], 6);
  d.detail("corpo", "fill", ...eye(64, 172, 8));
  d.detail("corpo", "line", ...lashes(64, 172, 8, -1), qcurve([88, 154], [96, 150], [102, 154]));
  d.detail("barbatana", "line", ...clipLines([0, 1, 2].map((k) => line([4, 94 + k * 14], [40, 106 + k * 14])), grow(fin, -3)));
  d.detail("barriga", "line", ...clipLines([0, 1, 2, 3, 4].map((k) => line([50, 86 + k * 12], [110, 98 + k * 12])), grow(belly, -2)));
  return finish("cavalo-marinho", "Cavalo-marinho", "Fundo do mar", d);
}

function tartaruga(): EvaFigure {
  const d = draft();
  d.part(
    "corpo",
    "Cabeça, patas e rabo",
    "verde-claro",
    0,
    union(circle(172, 76, 27), rotate(ellipse(142, 26, 13, 20), -15, 142, 26), rotate(ellipse(56, 26, 13, 20), 15, 56, 26), taper([[34, 50], [12, 42]], 12, 4)),
  );
  d.part("casco", "Casco", "verde", 1, inter(ellipse(96, 60, 74, 58), rrect(0, 42, 200, 120, 0)));
  d.part("borda", "Borda do casco", "amarelo", 2, rrect(18, 34, 156, 16, 8));
  const hex = (x: number, y: number, r: number): Shape => roundCorners(star(x, y, r, r * 0.87, 3, 0), r * 0.15);
  d.part("placas", "Placas do casco", "verde-claro", 2, union(hex(96, 82, 17), hex(58, 70, 12), hex(134, 70, 12), hex(78, 104, 10), hex(114, 104, 10)));
  cheeks(d, 1, [186, 64], [186, 64], 5.5);
  d.detail("corpo", "fill", ...eye(178, 84, 7));
  d.detail("corpo", "line", qcurve([180, 66], [188, 60], [196, 66]));
  return finish("tartaruga", "Tartaruga", "Fundo do mar", d);
}

function aguaViva(): EvaFigure {
  const d = draft();
  const wave = (x0: number, phase: number): Point[] =>
    Array.from({ length: 31 }, (_, i) => {
      const t = i / 30;
      return [x0 + 7 * Math.sin(t * 3 * Math.PI + phase), 102 - t * 88] as Point;
    });
  d.part("tentaculos", "Tentáculos", "lilas", 0, union(...[24, 42, 60, 78, 96].map((x, i) => taper(wave(x, i * 1.3), 8, 4))));
  const dome = union(inter(ellipse(60, 108, 56, 54), rrect(0, 100, 120, 80, 0)), ...[12, 30, 48, 66, 84, 102].map((x) => circle(x + 2, 100, 10)));
  d.part("cabeca", "Cabeça", "rosa-bebe", 1, dome);
  cheeks(d, 2, [36, 112], [84, 112], 7);
  d.part("laco", "Laço", "rosa", 2, bow(92, 152, 12, 20));
  d.detail("cabeca", "fill", ...eye(46, 126, 8), ...eye(74, 126, 8));
  d.detail("cabeca", "line", smile(60, 110, 14, 5), ...lashes(46, 126, 8, -1), ...lashes(74, 126, 8, 1));
  return finish("agua-viva", "Água-viva", "Fundo do mar", d);
}

function concha(): EvaFigure {
  const d = draft();
  const base: Point = [80, 14];
  const lobes: Point[] = [];
  for (let k = 0; k <= 6; k++) {
    const a = ((160 - k * (140 / 6)) * Math.PI) / 180;
    lobes.push([80 + 66 * Math.cos(a), 26 + 66 * Math.sin(a)]);
  }
  const shell = union(polygon([base, ...lobes.reverse()]), ...lobes.map(([x, y]) => circle(x, y, 15)));
  d.part("concha", "Concha", "rosa", 1, shell);
  d.part("base", "Base", "rosa-bebe", 0, union(rrect(56, 2, 48, 20, 8), ellipse(80, 8, 34, 8)));
  d.part("perola", "Pérola", "branco", 2, circle(124, 98, 9));
  cheeks(d, 2, [60, 52], [100, 52], 7);
  const ridges = lobes.map(([x, y]) => line([80, 20], [80 + (x - 80) * 1.25, 26 + (y - 26) * 1.25]));
  d.detail("concha", "line", ...clipLines(ridges, diff(grow(shell, -6), ellipse(80, 62, 34, 24))), smile(80, 50, 16, 5));
  d.detail("concha", "fill", ...eye(68, 66, 8), ...eye(92, 66, 8));
  return finish("concha", "Concha", "Fundo do mar", d);
}

function alga(): EvaFigure {
  const d = draft();
  const blade = (x0: number, h: number, phase: number, amp: number): Point[] =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return [x0 + amp * Math.sin(t * 2.6 * Math.PI + phase), 14 + t * h] as Point;
    });
  const blades = [blade(36, 150, 0, 9), blade(62, 185, 1.6, 10), blade(88, 140, 3, 9)];
  d.part("alga", "Alga", "verde", 0, union(...blades.map((b) => taper(b, 24, 6))));
  d.part("pedra", "Pedra", "cinza", 1, union(ellipse(62, 14, 52, 15), ellipse(40, 20, 22, 12)));
  d.detail("alga", "line", ...blades.map((b): Path => ({ closed: false, points: b.slice(6, -4) })));
  d.detail("pedra", "fill", ...dots([[30, 14], [76, 10], [92, 18]], 2.2));
  return finish("alga", "Alga", "Fundo do mar", d);
}

export function marFigures(): EvaFigure[] {
  return [polvo(), caranguejo(), baleia(), golfinho(), estrelaDoMar(), cavaloMarinho(), tartaruga(), aguaViva(), concha(), alga()];
}
