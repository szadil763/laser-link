import type { Path, Point } from "../types.js";
import { arc, circle, clipLines, cubic, ellipse, grow, inter, mirrorX, polygon, qcurve, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, kidBase, lashes, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/**
 * Folclore brasileiro, original e fofinho (para escola): Saci (sem cachimbo), Curupira, Iara,
 * Boto-cor-de-rosa, Boitatá, Mula sem cabeça e Lobisomem.
 */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Chama/gota com a ponta para `deg` graus (90 = para cima). */
function flameAt(cx: number, cy: number, r: number, h: number, deg = 90): Shape {
  const up = roundCorners(union(circle(cx, cy, r), polygon([[cx - r * 0.95, cy + r * 0.3], [cx, cy + h], [cx + r * 0.95, cy + r * 0.3]])), r * 0.12);
  return rotate(up, deg - 90, cx, cy);
}

/** Tronco de criança sem camisa (Saci, Curupira). */
function torso(d: Draft, skin: string): void {
  d.part("tronco", "Tronco", skin, 1, rrect(30, 76, 60, 58, 16));
}

function saci(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-escura");
  torso(d, "pele-escura");
  d.part("perna", "Perna", "pele-escura", 0, union(rrect(50, 14, 20, 62, 9), ellipse(62, 12, 17, 9)));
  d.part("bermuda", "Bermuda", "vermelho", 2, rrect(32, 58, 56, 30, 10));
  d.part("cabelo", "Cabelo", "preto", 3, union(circle(28, 182, 8), circle(92, 182, 8), circle(40, 190, 7), circle(80, 190, 7)));
  const cap = roundCorners(
    polygon([[20, 186], [100, 186], ...cubic([96, 206], [96, 238], [118, 246], [132, 230]), ...cubic([118, 240], [70, 250], [26, 226], [22, 196])]),
    3,
  );
  d.part("gorro", "Gorro vermelho", "vermelho", 5, cap);
  const swirl: Point[] = [];
  for (let k = 0; k <= 60; k++) {
    const t = (k / 60) * 3.2 * Math.PI;
    const r = 3 + 16 * (k / 60);
    swirl.push([100 + r * Math.cos(t), 30 + r * Math.sin(t) * 0.6 + k * 0.4]);
  }
  d.part("redemoinho", "Redemoinho", "azul-bebe", 0, taper(swirl, 3, 5));
  return finish("saci", "Saci", "Folclore", d);
}

function curupira(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  torso(d, "pele-media");
  d.part("pernas", "Pernas", "pele-media", 0, union(rrect(38, 16, 16, 50, 7), rrect(66, 16, 16, 50, 7)));
  // pés virados para trás: os dedinhos ficam do lado do calcanhar
  d.part("pes", "Pés virados", "pele-media", 1, union(ellipse(50, 12, 16, 8), ellipse(70, 12, 16, 8), ...[34, 38, 42].map((x) => circle(x - 2, 16, 3)), ...[86, 90, 94].map((x) => circle(x - 2, 16, 3))));
  const leaves = union(...[0, 1, 2, 3, 4, 5, 6].map((k) => rotate(ellipse(30 + k * 10, 62, 7, 18), (k - 3) * 9, 30 + k * 10, 80)));
  d.part("saia", "Saia de folhas", "verde", 2, union(leaves, rrect(28, 76, 64, 12, 6)));
  // labaredas de alturas diferentes, abrindo para os lados e com a ponta curvada
  const flames = union(...[-70, -40, -12, 14, 42, 72].map((a, i) => flameAt(60 + 36 * Math.sin((a * Math.PI) / 180), 184 + 12 * Math.cos((a * Math.PI) / 180), 12 + (i % 2) * 3, [30, 44, 52, 40, 48, 28][i]!, 90 - a * 1.2 + (i % 2 ? 12 : -12))));
  d.part("cabelo", "Cabelo de fogo", "laranja", 3, union(flames, inter(circle(60, 168, 40), rrect(0, 178, 120, 40, 0))));
  d.part("cabelo-dentro", "Brilho do cabelo", "vermelho", 4, union(...[-40, -12, 14, 42].map((a, i) => flameAt(60 + 30 * Math.sin((a * Math.PI) / 180), 192 + 8 * Math.cos((a * Math.PI) / 180), 6, [22, 28, 24, 26][i]!, 90 - a * 1.2))));
  d.detail("saia", "line", ...[36, 52, 68, 84].map((x): Path => qcurve([x, 50], [x + 2, 62], [x, 74])));
  return finish("curupira", "Curupira", "Folclore", d);
}

function iara(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  d.part("cabelo", "Cabelo comprido", "preto", 0, union(circle(60, 170, 44), rrect(16, 84, 88, 96, 30)));
  const tail = [...cubic([60, 100], [60, 60], [36, 36], [60, 20]), ...cubic([60, 20], [74, 10], [92, 12], [104, 18]).slice(1)];
  d.part("cauda", "Cauda", "verde", 1, taper(tail, 52, 12));
  d.part("barbatana", "Barbatana", "turquesa", 0, union(rotate(ellipse(116, 30, 18, 8), 40, 108, 22), rotate(ellipse(118, 10, 18, 8), -20, 108, 18)));
  d.part("corpo", "Corpo", "pele-media", 2, rrect(36, 90, 48, 44, 14));
  d.part("top", "Top de flores", "rosa", 3, union(circle(50, 116, 9), circle(70, 116, 9)));
  d.part("franja", "Franja", "preto", 3, union(inter(circle(60, 170, 41), rrect(0, 178, 120, 40, 0)), circle(42, 182, 12), circle(64, 186, 12), circle(82, 180, 10)));
  d.part("flor", "Flor do cabelo", "amarelo", 4, union(...[0, 72, 144, 216, 288].map((a) => circle(90 + 6 * Math.cos((a * Math.PI) / 180), 194 + 6 * Math.sin((a * Math.PI) / 180), 5))));
  const scales: Path[] = [];
  for (let y = 26; y <= 86; y += 10) for (let x = 36; x <= 84; x += 12) scales.push(arc(x + ((y / 10) % 2) * 6, y, 6, 4, 200, 340, 8));
  d.detail("cauda", "line", ...clipLines(scales, grow(taper(tail, 52, 12), -3)));
  d.detail("cabeca", "line", ...lashes(47, 168, 5.5, -1), ...lashes(73, 168, 5.5, 1));
  return finish("iara", "Iara", "Folclore", d);
}

function boto(): EvaFigure {
  const d = draft();
  const top = cubic([20, 60], [52, 116], [140, 116], [184, 70]);
  const bottom = cubic([184, 62], [144, 26], [70, 24], [26, 48]);
  const body = union(
    polygon([...top, ...bottom]),
    ellipse(16, 52, 20, 7, -8),
    roundCorners(polygon([[96, 104], [118, 120], [128, 100]]), 6),
    taper([[176, 66], [192, 76], [204, 84]], 18, 10),
    ellipse(200, 98, 18, 8, 60),
    ellipse(216, 80, 18, 8, -15),
  );
  d.part("corpo", "Corpo", "rosa", 0, body);
  d.part("barriga", "Barriga", "rosa-bebe", 1, inter(grow(body, -0.6), union(ellipse(96, 30, 96, 26), ellipse(22, 46, 22, 8))));
  d.part("nadadeira", "Nadadeira", "rosa", 2, ellipse(98, 40, 18, 8, -40));
  // chapéu assentado na cabeça (a borda de cima do corpo passa por y ≈ 98 aqui)
  d.part("chapeu", "Chapéu branco", "branco", 2, rotate(union(ellipse(70, 96, 30, 6), rrect(54, 96, 32, 20, 5)), -8, 70, 96));
  d.part("fita", "Fita do chapéu", "preto", 3, inter(rotate(rrect(54, 96, 32, 20, 5), -8, 70, 96), rotate(rrect(40, 98, 60, 6, 0), -8, 70, 96)));
  cheeks(d, 2, [54, 60], [54, 60], 7);
  d.detail("corpo", "fill", ...eye(60, 76, 8.5));
  d.detail("corpo", "line", qcurve([6, 52], [24, 46], [40, 52]));
  return finish("boto", "Boto-cor-de-rosa", "Folclore", d);
}

function boitata(): EvaFigure {
  const d = draft();
  const spine = [...cubic([10, 24], [44, 0], [64, 66], [104, 50]), ...cubic([104, 50], [132, 40], [142, 70], [150, 88]).slice(1)];
  const body = union(taper(spine, 14, 36), ellipse(158, 102, 30, 26));
  // chamas nas costas, viradas para cima
  const flames = union(...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t) => {
    const p = spine[Math.round(t * (spine.length - 1))]!;
    return flameAt(p[0], p[1] + 10, 8 + t * 7, 22 + t * 18, 100);
  }), flameAt(146, 120, 12, 36, 105), flameAt(168, 122, 10, 30, 75));
  d.part("chamas", "Chamas", "amarelo", 0, flames);
  d.part("corpo", "Corpo", "laranja", 1, body);
  d.part("barriga", "Barriga", "amarelo-claro", 2, inter(grow(body, -0.6), taper(spine.map(([x, y]) => [x, y - 8] as Point), 5, 14)));
  cheeks(d, 2, [144, 92], [174, 94], 5.5);
  d.detail("corpo", "fill", ...eye(150, 108, 7), ...eye(170, 110, 7));
  d.detail("corpo", "line", smile(160, 92, 12, 4));
  return finish("boitata", "Boitatá", "Folclore", d);
}

function mula(): EvaFigure {
  const d = draft();
  const body = union(ellipse(84, 70, 52, 30), rotate(rrect(30, 70, 26, 50, 12), 25, 43, 80));
  d.part("rabo", "Rabo", "marrom-escuro", 0, taper(cubic([134, 78], [150, 70], [154, 50], [148, 34]), 9, 6));
  d.part("pernas", "Pernas", "marrom", 0, union(rrect(46, 14, 14, 50, 6), rrect(66, 14, 14, 50, 6), rrect(98, 14, 14, 50, 6), rrect(118, 14, 14, 50, 6)));
  d.part("cascos", "Cascos", "preto", 1, union(...[46, 66, 98, 118].map((x) => rrect(x - 1, 6, 16, 12, 4))));
  d.part("corpo", "Corpo", "marrom", 1, body);
  d.part("sela", "Sela", "vermelho", 2, inter(grow(body, -0.6), rrect(66, 72, 44, 40, 8)));
  d.part("fogo", "Fogo", "laranja", 0, union(flameAt(34, 128, 18, 44, 100), flameAt(20, 122, 10, 28, 125), flameAt(50, 124, 10, 28, 70)));
  d.part("fogo-dentro", "Fogo de dentro", "amarelo", 1, flameAt(34, 128, 11, 28, 100));
  cheeks(d, 2, [26, 122], [42, 122], 3.5);
  d.detail("fogo-dentro", "fill", ...eye(29, 132, 3.2), ...eye(39, 132, 3.2));
  d.detail("fogo-dentro", "line", smile(34, 124, 6, 2));
  d.detail("sela", "line", qcurve([70, 96], [88, 102], [106, 96]));
  return finish("mula-sem-cabeca", "Mula sem cabeça", "Folclore", d);
}

function lobisomem(): EvaFigure {
  const d = draft();
  d.part("lua", "Lua cheia", "amarelo-claro", 0, circle(118, 160, 36));
  d.part("rabo", "Rabo", "cinza", 0, rotate(ellipse(118, 34, 30, 13), 30, 118, 34));
  d.part("corpo", "Corpo", "cinza", 1, union(ellipse(70, 46, 40, 40), pair(ellipse(48, 8, 15, 9), 70)));
  d.part("barriga", "Barriga", "bege", 2, ellipse(70, 40, 22, 26));
  const head = union(circle(70, 116, 40), pair(roundCorners(polygon([[30, 132], [34, 172], [58, 150]]), 4), 70), pair(roundCorners(polygon([[32, 112], [18, 98], [36, 92]]), 3), 70));
  d.part("cabeca", "Cabeça e orelhas", "cinza", 3, head);
  d.part("orelhas", "Orelhas por dentro", "rosa-bebe", 4, pair(roundCorners(polygon([[38, 136], [40, 160], [54, 148]]), 2), 70));
  d.part("focinho", "Focinho", "bege", 4, ellipse(70, 100, 22, 15));
  d.part("nariz", "Nariz", "preto", 5, ellipse(70, 106, 7, 5));
  d.part("dentinhos", "Dentinhos", "branco", 5, pair(roundCorners(polygon([[62, 92], [67, 92], [64.5, 86]]), 0.8), 70));
  cheeks(d, 4, [44, 104], [96, 104], 6);
  d.detail("cabeca", "fill", ...eye(56, 122, 7), ...eye(84, 122, 7));
  d.detail("focinho", "line", smile(70, 90, 12, 3.5));
  return finish("lobisomem", "Lobisomem", "Folclore", d);
}

export function folcloreFigures(): EvaFigure[] {
  return [saci(), curupira(), iara(), boto(), boitata(), mula(), lobisomem()];
}
