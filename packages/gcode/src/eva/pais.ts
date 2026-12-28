import type { Point } from "../types.js";
import { arc, circle, cubic, diff, ellipse, grow, inter, line, mirrorX, polygon, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, happyEye, heart, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Dia dos Pais, original: gravata, camisa, papai e filho, troféu, caneca, bigode com óculos. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Gravata: nó em cima e a ponta para baixo. */
function tie(cx: number, top: number, s: number): { knot: Shape; blade: Shape } {
  const knot = roundCorners(polygon([[cx - 10 * s, top], [cx + 10 * s, top], [cx + 7 * s, top - 14 * s], [cx - 7 * s, top - 14 * s]]), 2 * s);
  const blade = roundCorners(polygon([[cx - 7 * s, top - 12 * s], [cx + 7 * s, top - 12 * s], [cx + 16 * s, top - 80 * s], [cx, top - 96 * s], [cx - 16 * s, top - 80 * s]]), 3 * s);
  return { knot, blade };
}

function gravata(): EvaFigure {
  const d = draft();
  const t = tie(40, 140, 1.4);
  d.part("gravata", "Gravata", "azul", 0, t.blade);
  d.part("no", "Nó", "azul-marinho", 1, t.knot);
  d.part("listras", "Listras", "amarelo", 1, inter(grow(t.blade, -0.6), union(...[0, 1, 2, 3].map((k) => roundCorners(polygon([[0, 92 - k * 22], [80, 112 - k * 22], [80, 120 - k * 22], [0, 100 - k * 22]]), 1)))));
  return finish("gravata", "Gravata", "Dia dos Pais", d);
}

function camisa(): EvaFigure {
  const d = draft();
  const shirt = roundCorners(union(rrect(30, 0, 100, 130, 10), polygon([[30, 130], [0, 104], [14, 76], [34, 92]]), polygon([[130, 130], [160, 104], [146, 76], [126, 92]])), 4);
  d.part("camisa", "Camisa", "azul-bebe", 0, shirt);
  d.part("gola", "Gola", "branco", 2, union(roundCorners(polygon([[50, 134], [80, 128], [66, 104]]), 2), roundCorners(polygon([[110, 134], [80, 128], [94, 104]]), 2)));
  const t = tie(80, 126, 1);
  d.part("gravata", "Gravata", "vermelho", 1, union(t.blade, t.knot));
  d.part("bolso", "Bolso", "azul", 1, rrect(98, 70, 22, 22, 4));
  cheeks(d, 2, [46, 60], [64, 60], 5);
  d.detail("camisa", "fill", ...eye(48, 72, 5), ...eye(62, 72, 5), ...dots([[80, 20], [80, 40]], 2.5));
  d.detail("camisa", "line", smile(55, 58, 8, 3));
  d.detail("bolso", "line", line([100, 86], [118, 86]));
  return finish("camisa-gravata", "Camisa com gravata", "Dia dos Pais", d);
}

function papaiEFilho(): EvaFigure {
  const d = draft();
  // papai
  d.part("calca-pai", "Calça do papai", "azul-marinho", 0, union(rrect(30, 0, 26, 70, 8), rrect(64, 0, 26, 70, 8)));
  d.part("camisa-pai", "Camisa do papai", "verde", 1, union(rrect(22, 56, 76, 70, 18), rrect(4, 80, 24, 44, 10), rrect(92, 80, 24, 44, 10)));
  d.part("maos-pai", "Mãos do papai", "pele-media", 0, union(circle(16, 78, 10), circle(104, 78, 10)));
  d.part("cabeca-pai", "Cabeça do papai", "pele-media", 2, union(circle(60, 150, 30), rrect(52, 118, 16, 16, 4)));
  d.part("cabelo-pai", "Cabelo e barba", "marrom-escuro", 3, union(inter(circle(60, 152, 31), rrect(0, 164, 120, 40, 0)), diff(inter(circle(60, 148, 31), rrect(0, 100, 120, 38, 0)), ellipse(60, 138, 12, 6))));
  // filho nos ombros
  d.part("pernas-filho", "Pernas do filho", "azul", 1, union(taper([[44, 178], [30, 150], [32, 132]], 12, 11), taper([[76, 178], [90, 150], [88, 132]], 12, 11)));
  d.part("corpo-filho", "Camiseta do filho", "laranja", 4, rrect(40, 172, 40, 34, 12));
  d.part("bracos-filho", "Braços do filho", "pele-clara", 3, union(taper([[44, 196], [24, 214], [22, 228]], 9, 8), taper([[76, 196], [96, 214], [98, 228]], 9, 8), circle(22, 230, 7), circle(98, 230, 7)));
  d.part("cabeca-filho", "Cabeça do filho", "pele-clara", 5, circle(60, 222, 22));
  d.part("cabelo-filho", "Cabelo do filho", "amarelo", 6, inter(circle(60, 222, 22), union(rrect(0, 236, 120, 30, 0), circle(50, 237, 6), circle(62, 238, 6), circle(73, 236, 6))));
  d.part("coracao", "Coração", "vermelho", 0, heart(108, 226, 20));
  cheeks(d, 4, [44, 142], [76, 142], 5);
  d.part("bochechas-filho", "Bochechas do filho", "rosa", 7, union(circle(48, 214, 4), circle(72, 214, 4)));
  d.detail("cabeca-pai", "fill", ...eye(50, 154, 5), ...eye(70, 154, 5));
  d.detail("cabeca-filho", "line", happyEye(53, 224, 8), happyEye(67, 224, 8), smile(60, 210, 8, 3));
  return finish("papai-e-filho", "Papai e filho", "Dia dos Pais", d);
}

function trofeu(): EvaFigure {
  const d = draft();
  const cup = union(inter(ellipse(60, 130, 40, 60), rrect(0, 60, 120, 70, 0)), rrect(20, 126, 80, 10, 4));
  const handle = (s: number): Shape => taper(arc(60 + s * 40, 110, 16, 18, s > 0 ? -70 : 250, s > 0 ? 70 : 110, 24).points, 8, 8);
  d.part("alcas", "Alças", "amarelo", 0, union(handle(-1), handle(1)));
  d.part("taca", "Taça", "amarelo", 1, cup);
  d.part("haste", "Haste", "amarelo", 0, rrect(52, 30, 16, 36, 4));
  d.part("base", "Base", "marrom", 1, union(rrect(26, 0, 68, 18, 5), rrect(38, 14, 44, 18, 5)));
  d.part("estrela", "Estrela", "laranja", 2, roundCorners(star(60, 110, 16, 7, 5, 90), 2));
  d.part("placa", "Plaquinha", "amarelo-claro", 2, rrect(36, 4, 48, 10, 3));
  cheeks(d, 2, [38, 86], [82, 86], 5.5);
  d.detail("taca", "fill", ...eye(48, 90, 5.5), ...eye(72, 90, 5.5));
  d.detail("taca", "line", smile(60, 78, 12, 4));
  return finish("trofeu", "Troféu", "Dia dos Pais", d);
}

function caneca(): EvaFigure {
  const d = draft();
  const mug = rrect(10, 0, 92, 110, 14);
  const handle: Point[] = arc(102, 56, 26, 30, -80, 80, 30).points;
  d.part("alca", "Alça", "azul", 0, taper(handle, 14, 14));
  d.part("caneca", "Caneca", "azul", 1, mug);
  d.part("faixa", "Faixa", "branco", 2, inter(grow(mug, -0.6), rrect(0, 86, 120, 14, 0)));
  d.part("coracao", "Coração", "vermelho", 2, heart(56, 92, 16));
  d.part("vapor", "Vapor", "branco", 0, union(taper(cubic([40, 112], [30, 126], [50, 134], [40, 150]), 6, 4), taper(cubic([70, 112], [60, 126], [80, 134], [70, 150]), 6, 4)));
  cheeks(d, 2, [32, 40], [80, 40], 6.5);
  d.detail("caneca", "fill", ...eye(44, 54, 6.5), ...eye(68, 54, 6.5));
  d.detail("caneca", "line", smile(56, 38, 14, 4));
  return finish("caneca", "Caneca", "Dia dos Pais", d);
}

function bigodeOculos(): EvaFigure {
  const d = draft();
  const lens = (cx: number): Shape => diff(circle(cx, 70, 26), circle(cx, 70, 20));
  d.part("oculos", "Óculos", "preto", 1, union(lens(40), lens(110), rrect(62, 74, 26, 7, 3.5), taper([[14, 78], [0, 82]], 6, 6), taper([[136, 78], [150, 82]], 6, 6)));
  d.part("lentes", "Lentes", "azul-bebe", 0, union(circle(40, 70, 21), circle(110, 70, 21)));
  const half = taper(cubic([75, 30], [60, 40], [30, 40], [14, 24]), 22, 6);
  d.part("bigode", "Bigode", "marrom-escuro", 2, union(half, mirrorX(half, 75)));
  d.detail("lentes", "line", arc(36, 74, 12, 12, 110, 160), arc(106, 74, 12, 12, 110, 160));
  return finish("bigode-oculos", "Bigode e óculos", "Dia dos Pais", d);
}

export function paisFigures(): EvaFigure[] {
  return [gravata(), camisa(), papaiEFilho(), trofeu(), caneca(), bigodeOculos()];
}
