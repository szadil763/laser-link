import type { Point } from "../types.js";
import { circle, cubic, ellipse, grow, inter, line, mirrorX, polygon, qcurve, rotate, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { bow, cheeks, dots, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Natal, original: Papai Noel, árvore, boneco de neve, rena, presente, sino, bengala doce e gorro. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Gorro: ponta caída para o lado, pompom e barra. */
function hat(cx: number, y: number, s: number): { cap: Shape; pompom: Shape; brim: Shape } {
  const cap = roundCorners(
    polygon([
      [cx - 40 * s, y],
      [cx + 40 * s, y],
      ...cubic([cx + 34 * s, y + 20 * s], [cx + 30 * s, y + 52 * s], [cx + 54 * s, y + 58 * s], [cx + 62 * s, y + 40 * s]),
      ...cubic([cx + 50 * s, y + 52 * s], [cx + 10 * s, y + 70 * s], [cx - 34 * s, y + 40 * s], [cx - 38 * s, y + 10 * s]),
    ]),
    3 * s,
  );
  // o arredondamento come a pontinha: o pompom fica um pouco para dentro, por cima dela
  return { cap, pompom: circle(cx + 54 * s, y + 46 * s, 11 * s), brim: rrect(cx - 46 * s, y - 8 * s, 92 * s, 18 * s, 9 * s) };
}

function papaiNoel(): EvaFigure {
  const d = draft();
  const h = hat(60, 150, 1);
  d.part("corpo", "Roupa", "vermelho", 0, union(rrect(24, 20, 72, 70, 20), pair(rrect(30, 0, 24, 30, 8), 60)));
  d.part("botas", "Botas", "preto", 1, pair(ellipse(42, 6, 17, 9), 60));
  d.part("cinto", "Cinto", "preto", 1, rrect(22, 42, 76, 12, 0));
  d.part("fivela", "Fivela", "amarelo", 2, rrect(51, 40, 18, 16, 3));
  d.part("bracos", "Braços e luvas", "vermelho", 0, pair(rrect(10, 52, 20, 40, 10), 60));
  d.part("luvas", "Luvas", "preto", 1, pair(circle(20, 52, 10), 60));
  d.part("gorro", "Gorro", "vermelho", 1, h.cap);
  d.part("rosto", "Rosto", "pele-clara", 2, circle(60, 124, 30));
  d.part("barba", "Barba", "branco", 3, inter(union(...[30, 44, 60, 76, 90].map((x, i) => circle(x, 104 - (i === 2 ? 14 : i % 2 === 1 ? 8 : 0), 16)), ellipse(60, 104, 34, 14)), rrect(0, 70, 120, 42, 0)));
  d.part("bigode", "Bigode", "branco", 4, union(ellipse(50, 112, 11, 6, 10), ellipse(70, 112, 11, 6, -10)));
  d.part("nariz", "Nariz", "rosa", 5, circle(60, 117, 5));
  d.part("barra", "Barra e pompom", "branco", 3, union(h.brim, h.pompom));
  cheeks(d, 4, [40, 122], [80, 122], 5.5);
  d.detail("rosto", "fill", ...eye(50, 130, 5.5), ...eye(70, 130, 5.5));
  return finish("papai-noel", "Papai Noel", "Natal", d);
}

function arvore(): EvaFigure {
  const d = draft();
  const tier = (y: number, w: number, h: number): Shape => roundCorners(polygon([[70 - w, y], [70 + w, y], [70, y + h]]), 6);
  const tree = union(tier(28, 64, 70), tier(68, 52, 62), tier(104, 40, 56));
  d.part("tronco", "Tronco", "marrom", 0, rrect(56, 0, 28, 34, 5));
  d.part("arvore", "Árvore", "verde", 1, tree);
  d.part("estrela", "Estrela", "amarelo", 2, roundCorners(star(70, 162, 20, 9, 5, 90), 2));
  d.part("bolas-vermelhas", "Bolas vermelhas", "vermelho", 2, union(circle(30, 40, 7), circle(104, 78, 7), circle(58, 112, 6)));
  d.part("bolas-azuis", "Bolas azuis", "azul", 2, union(circle(106, 36, 7), circle(40, 80, 7), circle(86, 118, 6)));
  cheeks(d, 2, [52, 56], [88, 56], 6);
  d.detail("arvore", "fill", ...eye(60, 70, 6.5), ...eye(80, 70, 6.5));
  d.detail("arvore", "line", smile(70, 56, 12, 4), qcurve([40, 100], [70, 90], [98, 100]), qcurve([20, 46], [56, 30], [120, 52]));
  return finish("arvore-de-natal", "Árvore de Natal", "Natal", d);
}

function bonecoDeNeve(): EvaFigure {
  const d = draft();
  d.part("bracos", "Braços de galho", "marrom", 0, pair(union(taper([[32, 74], [4, 96]], 6, 4), taper([[14, 88], [8, 104]], 4, 3)), 60));
  d.part("corpo", "Corpo", "branco", 1, union(circle(60, 52, 46), circle(60, 118, 34)));
  d.part("cartola", "Cartola", "preto", 2, union(rrect(28, 144, 64, 10, 5), rrect(38, 150, 44, 38, 6)));
  d.part("fita-cartola", "Fita da cartola", "vermelho", 3, rrect(38, 154, 44, 8, 0));
  d.part("cachecol", "Cachecol", "vermelho", 2, union(rrect(26, 80, 68, 14, 7), rotate(rrect(72, 48, 16, 38, 6), -12, 80, 86)));
  d.part("nariz", "Nariz de cenoura", "laranja", 3, roundCorners(polygon([[58, 122], [58, 112], [80, 116]]), 1.5));
  cheeks(d, 3, [38, 112], [82, 108], 6);
  d.detail("corpo", "fill", ...eye(48, 128, 6), ...eye(72, 128, 6), ...dots([[60, 64], [60, 46], [60, 28]], 4));
  d.detail("corpo", "line", smile(60, 102, 14, 4));
  d.detail("cachecol", "line", line([84, 52], [88, 52]), line([30, 84], [30, 90]), line([40, 84], [40, 90]));
  return finish("boneco-de-neve", "Boneco de neve", "Natal", d);
}

function rena(): EvaFigure {
  const d = draft();
  const antler = (s: number): Shape =>
    union(
      taper(cubic([60 + s * 14, 138], [60 + s * 20, 160], [60 + s * 34, 172], [60 + s * 44, 190]), 7, 5),
      taper([[60 + s * 26, 160], [60 + s * 44, 162]], 6, 4.5),
      taper([[60 + s * 34, 174], [60 + s * 30, 192]], 6, 4.5),
    );
  d.part("chifres", "Chifres", "bege", 0, union(antler(-1), antler(1)));
  d.part("orelhas", "Orelhas", "marrom", 0, pair(ellipse(16, 128, 17, 8, -20), 60));
  d.part("corpo", "Corpo", "marrom", 0, union(ellipse(60, 38, 36, 36), pair(ellipse(40, 6, 13, 8), 60)));
  d.part("barriga", "Barriga", "bege", 1, ellipse(60, 34, 20, 22));
  d.part("cabeca", "Cabeça", "marrom", 2, ellipse(60, 108, 42, 38));
  d.part("focinho", "Focinho", "bege", 3, ellipse(60, 90, 26, 17));
  d.part("nariz", "Nariz vermelho", "vermelho", 4, circle(60, 98, 9));
  d.part("cachecol", "Cachecol", "verde", 1, rrect(28, 64, 64, 12, 6));
  cheeks(d, 3, [30, 100], [90, 100], 6);
  d.detail("cabeca", "fill", ...eye(44, 116, 7), ...eye(76, 116, 7));
  d.detail("focinho", "line", smile(60, 80, 12, 4));
  return finish("rena", "Rena", "Natal", d);
}

function presente(): EvaFigure {
  const d = draft();
  const box = rrect(10, 0, 110, 96, 8);
  const lid = rrect(4, 86, 122, 26, 8);
  d.part("caixa", "Caixa", "vermelho", 0, box);
  d.part("tampa", "Tampa", "vermelho", 1, lid);
  d.part("fita", "Fita", "amarelo", 2, union(inter(grow(box, -0.6), rrect(56, 0, 18, 100, 0)), inter(grow(lid, -0.6), rrect(56, 80, 18, 40, 0))));
  d.part("laco", "Laço", "amarelo", 3, bow(65, 124, 24));
  cheeks(d, 3, [30, 30], [100, 30], 6.5);
  d.detail("caixa", "fill", ...eye(36, 48, 7), ...eye(94, 48, 7));
  d.detail("caixa", "line", qcurve([28, 32], [36, 26], [44, 32]), qcurve([86, 32], [94, 26], [102, 32]));
  return finish("presente", "Presente", "Natal", d);
}

function sino(): EvaFigure {
  const d = draft();
  const bell = roundCorners(union(ellipse(60, 100, 36, 40), polygon([[24, 100], [96, 100], [114, 22], [6, 22]])), 8);
  d.part("badalo", "Badalo", "laranja", 0, circle(60, 14, 11));
  d.part("sino", "Sino", "amarelo", 1, bell);
  d.part("faixa", "Faixa", "laranja", 2, inter(grow(bell, -0.6), rrect(0, 26, 120, 12, 0)));
  d.part("folhas", "Folhas", "verde", 2, union(ellipse(42, 140, 18, 8, 20), ellipse(78, 140, 18, 8, -20)));
  d.part("laco", "Laço", "vermelho", 3, bow(60, 138, 20));
  cheeks(d, 3, [38, 64], [82, 64], 6);
  d.detail("sino", "fill", ...eye(48, 78, 6.5), ...eye(72, 78, 6.5));
  d.detail("sino", "line", smile(60, 62, 14, 4));
  return finish("sino", "Sino", "Natal", d);
}

function bengala(): EvaFigure {
  const d = draft();
  const path: Point[] = [...cubic([50, 0], [50, 60], [50, 100], [50, 120]), ...cubic([50, 120], [50, 160], [100, 160], [100, 124]).slice(1)];
  const cane = taper(path, 20, 20);
  d.part("bengala", "Bengala", "branco", 0, cane);
  d.part("listras", "Listras", "vermelho", 1, inter(grow(cane, -0.6), union(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => rotate(rrect(-20, k * 20, 160, 8, 0), 30, 50, k * 20)))));
  d.part("laco", "Laço", "verde", 2, bow(50, 92, 16));
  return finish("bengala-doce", "Bengala doce", "Natal", d);
}

function gorro(): EvaFigure {
  const d = draft();
  const h = hat(60, 12, 1.4);
  d.part("gorro", "Gorro", "vermelho", 0, h.cap);
  d.part("barra", "Barra", "branco", 1, h.brim);
  d.part("pompom", "Pompom", "branco", 1, h.pompom);
  d.detail("barra", "line", ...dots([[26, 8], [46, 12], [66, 8], [86, 12]], 2));
  return finish("gorro", "Gorro de Natal", "Natal", d);
}

export function natalFigures(): EvaFigure[] {
  return [papaiNoel(), arvore(), bonecoDeNeve(), rena(), presente(), sino(), bengala(), gorro()];
}
