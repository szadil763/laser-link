import type { Path, Point } from "../types.js";
import { circle, clipLines, cubic, diff, ellipse, grow, inter, polygon, qcurve, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Frutas e legumes, originais e fofinhos. Maçã (Escola), cenoura (Páscoa), milho (Festa junina) e abóbora (Halloween) já existem. */

/** Rostinho padrão: olhos, bochechas e sorriso. */
function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Folha simples (elipse girada). */
const leaf = (cx: number, cy: number, l: number, w: number, deg: number): Shape => rotate(ellipse(cx, cy, l, w), deg, cx, cy);

/** Coroa de folhinhas pontudas (morango, tomate, berinjela). */
function sepals(cx: number, cy: number, r: number, n: number): Shape {
  const leaves: Shape[] = [];
  for (let k = 0; k < n; k++) {
    const a = Math.PI * (0.05 + (0.9 * k) / (n - 1));
    leaves.push(roundCorners(polygon([[cx - 6, cy], [cx + 6, cy], [cx + r * Math.cos(Math.PI - a), cy - r * 0.5 * Math.sin(a) + 2]]), 1.5));
  }
  return union(...leaves, ellipse(cx, cy + 2, 14, 7));
}

function morango(): EvaFigure {
  const d = draft();
  const berry = roundCorners(union(ellipse(60, 92, 52, 36), polygon([[10, 92], [110, 92], [74, 10], [46, 10]])), 14);
  d.part("morango", "Morango", "vermelho", 0, berry);
  d.part("folhas", "Folhas", "verde", 1, union(sepals(60, 124, 44, 5), rrect(56, 128, 8, 16, 3)));
  face(d, "morango", 60, 80, 14, 6.5, 1);
  d.detail("morango", "fill", ...dots([[34, 104], [86, 104], [50, 44], [70, 44], [36, 70], [84, 70], [60, 28], [24, 92], [96, 92]], 2.4));
  return finish("morango", "Morango", "Frutas e legumes", d);
}

function melancia(): EvaFigure {
  const d = draft();
  const slice = (r: number): Shape => inter(circle(80, 100, r), rrect(0, 0, 160, 100, 0));
  d.part("casca", "Casca", "verde", 0, slice(80));
  d.part("miolo-claro", "Parte clara", "verde-claro", 1, slice(72));
  d.part("polpa", "Polpa", "vermelho", 2, slice(64));
  face(d, "polpa", 80, 70, 16, 7, 3);
  const seeds: Point[] = [[40, 82], [56, 50], [104, 50], [120, 82], [80, 46]];
  d.detail("polpa", "fill", ...seeds.map(([x, y]) => ellipse(x, y, 3, 5)[0]!));
  return finish("melancia", "Melancia", "Frutas e legumes", d);
}

function abacaxi(): EvaFigure {
  const d = draft();
  const crown = union(leaf(60, 150, 30, 9, 90), leaf(44, 140, 26, 8, 120), leaf(76, 140, 26, 8, 60), leaf(32, 128, 20, 7, 150), leaf(88, 128, 20, 7, 30));
  d.part("coroa", "Coroa", "verde", 0, crown);
  const body = ellipse(60, 66, 46, 62);
  d.part("abacaxi", "Abacaxi", "amarelo", 1, body);
  face(d, "abacaxi", 60, 66, 14, 6.5, 2);
  const grid: Path[] = [];
  for (let k = -4; k <= 4; k++) grid.push({ points: [[60 + k * 22 - 70, -10], [60 + k * 22 + 70, 140]], closed: false }, { points: [[60 + k * 22 + 70, -10], [60 + k * 22 - 70, 140]], closed: false });
  d.detail("abacaxi", "line", ...clipLines(grid, diff(grow(body, -3), ellipse(60, 60, 32, 20))));
  return finish("abacaxi", "Abacaxi", "Frutas e legumes", d);
}

function banana(): EvaFigure {
  const d = draft();
  const curve = cubic([10, 90], [30, 10], [130, 0], [170, 60]);
  const body = taper(curve, 22, 30);
  d.part("banana", "Banana", "amarelo", 1, body);
  d.part("pontas", "Pontas", "marrom", 0, union(rrect(2, 86, 14, 22, 5), ellipse(172, 64, 7, 7)));
  face(d, "banana", 92, 38, 13, 6, 2);
  return finish("banana", "Banana", "Frutas e legumes", d);
}

function caju(): EvaFigure {
  const d = draft();
  d.part("castanha", "Castanha", "marrom", 0, roundCorners(union(ellipse(60, 22, 30, 18), circle(36, 30, 14)), 4));
  const fruit = roundCorners(union(ellipse(60, 92, 44, 54), ellipse(60, 48, 34, 20)), 6);
  d.part("caju", "Caju", "laranja", 1, fruit);
  d.part("brilho", "Brilho", "amarelo", 2, inter(grow(fruit, -0.6), ellipse(36, 120, 14, 22, -20)));
  d.part("folha", "Folha", "verde", 1, union(leaf(80, 150, 22, 9, 30), rrect(56, 136, 8, 16, 3)));
  face(d, "caju", 60, 92, 14, 6.5, 2);
  return finish("caju", "Caju", "Frutas e legumes", d);
}

function uva(): EvaFigure {
  const d = draft();
  const rows: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) rows.push([60 + (c - (3 - r) / 2) * 30, 110 - r * 26]);
  d.part("cabinho", "Cabinho e folha", "verde", 0, union(rrect(56, 116, 8, 26, 3), leaf(84, 134, 24, 11, 20)));
  d.part("uvas", "Uvas", "roxo", 1, union(...rows.map(([x, y]) => circle(x, y, 16))));
  d.part("brilhos", "Brilhos", "lilas", 2, union(...rows.map(([x, y]) => circle(x - 7, y + 6, 3.5))));
  face(d, "uvas", 60, 78, 12, 5.5, 2);
  return finish("uva", "Uva", "Frutas e legumes", d);
}

function laranja(): EvaFigure {
  const d = draft();
  d.part("laranja", "Laranja", "laranja", 1, circle(60, 60, 56));
  d.part("folha", "Folha", "verde", 0, union(leaf(84, 120, 24, 10, 20), rrect(56, 110, 8, 14, 3)));
  face(d, "laranja", 60, 60, 16, 7, 2);
  d.detail("laranja", "fill", ...dots([[26, 92], [36, 100], [94, 96], [84, 104], [22, 40], [100, 38]], 1.8));
  return finish("laranja", "Laranja", "Frutas e legumes", d);
}

function pera(): EvaFigure {
  const d = draft();
  const body = roundCorners(union(circle(60, 52, 50), circle(60, 112, 30), polygon([[14, 60], [106, 60], [86, 112], [34, 112]])), 8);
  d.part("pera", "Pera", "verde-claro", 1, body);
  d.part("cabinho", "Cabinho", "marrom", 0, taper([[60, 136], [66, 160]], 6, 5));
  d.part("folha", "Folha", "verde", 0, leaf(82, 152, 18, 8, 20));
  face(d, "pera", 60, 56, 15, 6.5, 2);
  return finish("pera", "Pera", "Frutas e legumes", d);
}

function tomate(): EvaFigure {
  const d = draft();
  d.part("tomate", "Tomate", "vermelho", 0, union(ellipse(60, 56, 58, 52), ellipse(36, 60, 30, 42), ellipse(84, 60, 30, 42)));
  d.part("folhas", "Folhinhas", "verde", 1, union(...[0, 1, 2, 3, 4].map((k) => leaf(60 + 18 * Math.cos((Math.PI * (k + 0.5)) / 5), 104 + 6 * Math.sin((Math.PI * (k + 0.5)) / 5), 14, 5, (180 * (k + 0.5)) / 5)), rrect(56, 104, 8, 16, 3)));
  face(d, "tomate", 60, 58, 16, 7, 1);
  return finish("tomate", "Tomate", "Frutas e legumes", d);
}

function brocolis(): EvaFigure {
  const d = draft();
  d.part("talo", "Talo", "verde-claro", 0, union(roundCorners(polygon([[40, 0], [80, 0], [74, 70], [46, 70]]), 6), taper([[50, 60], [32, 86]], 12, 10), taper([[70, 60], [88, 86]], 12, 10)));
  const top = union(circle(60, 116, 30), circle(30, 100, 24), circle(90, 100, 24), circle(40, 128, 22), circle(80, 128, 22), circle(60, 90, 22));
  d.part("cabeca", "Buquê", "verde", 1, top);
  face(d, "talo", 60, 34, 10, 5.5, 1);
  d.detail("cabeca", "line", ...[[30, 104], [88, 104], [44, 132], [76, 132], [60, 118]].map(([x, y]): Path => qcurve([x! - 6, y!], [x!, y! + 6], [x! + 6, y!])));
  return finish("brocolis", "Brócolis", "Frutas e legumes", d);
}

function berinjela(): EvaFigure {
  const d = draft();
  const body = taper(cubic([30, 30], [40, 80], [70, 110], [100, 130]), 56, 34);
  d.part("berinjela", "Berinjela", "roxo", 0, body);
  d.part("brilho", "Brilho", "lilas", 1, inter(grow(body, -0.6), leaf(34, 56, 6, 18, -30)));
  d.part("folhas", "Folhas", "verde", 2, union(rotate(sepals(104, 128, 34, 5), -40, 104, 128), taper([[108, 134], [124, 150]], 7, 6)));
  face(d, "berinjela", 56, 58, 12, 6, 1);
  return finish("berinjela", "Berinjela", "Frutas e legumes", d);
}

function pimentao(): EvaFigure {
  const d = draft();
  const body = roundCorners(union(ellipse(34, 64, 28, 58), ellipse(86, 64, 28, 58), ellipse(60, 60, 30, 60)), 6);
  d.part("pimentao", "Pimentão", "amarelo", 0, body);
  d.part("cabinho", "Cabinho", "verde", 1, union(ellipse(60, 118, 22, 8), taper(cubic([60, 120], [60, 136], [68, 142], [76, 144]), 9, 7)));
  face(d, "pimentao", 60, 64, 14, 6.5, 1);
  d.detail("pimentao", "line", qcurve([38, 108], [32, 60], [40, 12]), qcurve([82, 108], [88, 60], [80, 12]));
  return finish("pimentao", "Pimentão", "Frutas e legumes", d);
}

export function frutasFigures(): EvaFigure[] {
  return [morango(), melancia(), abacaxi(), banana(), caju(), uva(), laranja(), pera(), tomate(), brocolis(), berinjela(), pimentao()];
}
