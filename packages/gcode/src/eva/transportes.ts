import type { Point } from "../types.js";
import { circle, cubic, diff, ellipse, grow, inter, line, polygon, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Transportes, originais e fofinhos: carro, ônibus escolar, avião, barco, trem e bicicleta. O rostinho fica na lataria. */

/** Rostinho: dois olhos, bochechas e sorriso em volta de (cx, cy). */
function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.2, cy - r * 1.6], [cx + gap + r * 1.2, cy - r * 1.6], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2.2, gap * 1.2, r * 0.6));
}

/** Rodas com o miolo cinza. */
function wheels(d: Draft, centers: Point[], r: number, order: number): void {
  d.part("rodas", "Rodas", "preto", order, union(...centers.map(([x, y]) => circle(x, y, r))));
  d.part("calotas", "Calotas", "cinza", order + 1, union(...centers.map(([x, y]) => circle(x, y, r * 0.45))));
}

function carro(): EvaFigure {
  const d = draft();
  const body = union(rrect(6, 20, 168, 50, 18), roundCorners(polygon([[40, 66], [136, 66], [118, 106], [62, 106]]), 12));
  d.part("carro", "Carro", "vermelho", 1, body);
  d.part("janelas", "Janelas", "azul-bebe", 2, union(roundCorners(polygon([[56, 70], [86, 70], [86, 98], [68, 98]]), 4), roundCorners(polygon([[94, 70], [126, 70], [114, 98], [94, 98]]), 4)));
  d.part("farois", "Farol e lanterna", "amarelo", 2, union(ellipse(170, 50, 6, 8), rrect(6, 44, 8, 12, 3)));
  wheels(d, [[46, 22], [134, 22]], 19, 2);
  face(d, "carro", 90, 48, 13, 6, 2);
  return finish("carro", "Carro", "Transportes", d);
}

function onibus(): EvaFigure {
  const d = draft();
  const body = rrect(4, 20, 212, 96, 14);
  d.part("onibus", "Ônibus", "amarelo", 1, body);
  d.part("janelas", "Janelas", "azul-bebe", 2, union(...[14, 48, 82, 116].map((x) => rrect(x, 74, 28, 30, 5)), rrect(180, 60, 28, 44, 5)));
  d.part("faixa", "Faixa", "preto", 2, inter(grow(body, -0.6), rrect(0, 56, 220, 6, 0)));
  d.part("porta", "Porta", "laranja", 2, rrect(152, 22, 22, 82, 4));
  d.part("farol", "Farol", "branco", 2, circle(208, 38, 5));
  wheels(d, [[48, 22], [174, 22]], 19, 2);
  face(d, "onibus", 92, 40, 14, 6.5, 2);
  d.detail("porta", "line", line([163, 26], [163, 100]));
  return finish("onibus-escolar", "Ônibus escolar", "Transportes", d);
}

function aviao(): EvaFigure {
  const d = draft();
  const body = union(ellipse(100, 60, 92, 24), roundCorners(polygon([[20, 66], [8, 108], [30, 108], [52, 70]]), 5));
  d.part("asa-de-tras", "Asa de trás", "azul", 0, roundCorners(polygon([[96, 66], [126, 66], [104, 110], [86, 110]]), 6));
  d.part("aviao", "Avião", "branco", 1, body);
  d.part("leme", "Leme", "vermelho", 2, inter(grow(body, -0.6), roundCorners(polygon([[20, 66], [8, 108], [30, 108], [52, 70]]), 5)));
  d.part("asa", "Asa da frente", "azul", 2, roundCorners(polygon([[86, 56], [122, 56], [96, 10], [76, 10]]), 6));
  d.part("bico", "Bico", "vermelho", 2, inter(grow(body, -0.6), rrect(170, 30, 30, 60, 0)));
  face(d, "aviao", 148, 64, 11, 5.5, 2);
  d.detail("aviao", "fill", ...dots([[60, 66], [76, 66], [92, 66], [108, 66]], 3.5));
  return finish("aviao", "Avião", "Transportes", d);
}

function barco(): EvaFigure {
  const d = draft();
  const hull = roundCorners(polygon([[6, 56], [174, 56], [150, 14], [30, 14]]), 8);
  d.part("mastro", "Mastro", "marrom", 0, rrect(86, 50, 8, 120, 3));
  d.part("bandeira", "Bandeirinha", "azul", 0, roundCorners(polygon([[92, 168], [92, 154], [116, 161]]), 1.5));
  d.part("vela-grande", "Vela grande", "branco", 1, roundCorners(polygon([[82, 66], [82, 160], [24, 66]]), 4));
  d.part("vela-pequena", "Vela pequena", "amarelo", 1, roundCorners(polygon([[98, 66], [98, 146], [146, 66]]), 4));
  d.part("casco", "Casco", "vermelho", 2, hull);
  d.part("faixa", "Faixa do casco", "branco", 3, inter(grow(hull, -0.6), rrect(0, 44, 180, 7, 0)));
  const wave: Point[] = Array.from({ length: 49 }, (_, i) => [i * 4, 12 + 5 * Math.sin((i / 48) * 6 * Math.PI)] as Point);
  d.part("ondas", "Ondas", "azul-bebe", 4, union(polygon([...wave, [192, 0], [0, 0]])));
  face(d, "casco", 90, 32, 14, 6, 3);
  return finish("barco", "Barco", "Transportes", d);
}

function trem(): EvaFigure {
  const d = draft();
  d.part("fumaca", "Fumaça", "branco", 0, union(circle(150, 150, 12), circle(132, 162, 15), circle(110, 170, 13), circle(92, 176, 10)));
  d.part("chamine", "Chaminé", "preto", 0, union(rrect(140, 96, 18, 44, 3), rrect(134, 134, 30, 10, 4)));
  d.part("cabine", "Cabine", "azul", 1, rrect(10, 30, 66, 108, 8));
  d.part("teto", "Teto", "vermelho", 2, rrect(4, 132, 78, 12, 6));
  d.part("janela", "Janela", "azul-bebe", 3, rrect(24, 92, 38, 30, 5));
  d.part("caldeira", "Caldeira", "vermelho", 1, rrect(70, 30, 110, 66, 20));
  d.part("frente", "Limpa-trilhos", "amarelo", 0, roundCorners(polygon([[160, 44], [206, 14], [206, 4], [160, 4]]), 3));
  wheels(d, [[40, 24], [100, 24], [150, 24]], 20, 2);
  face(d, "caldeira", 130, 66, 14, 6, 2);
  return finish("trem", "Trem", "Transportes", d);
}

function bicicleta(): EvaFigure {
  const d = draft();
  const ring = (cx: number): Shape => diff(circle(cx, 40, 38), circle(cx, 40, 30));
  d.part("rodas", "Rodas", "preto", 0, union(ring(42), ring(162)));
  const frame = union(
    taper([[42, 40], [90, 40]], 7, 7),
    taper([[90, 40], [128, 92]], 7, 7),
    taper([[42, 40], [74, 92]], 7, 7),
    taper([[74, 92], [128, 92]], 7, 7),
    taper([[128, 92], [162, 40]], 7, 7),
    taper([[74, 92], [70, 110]], 6, 6),
    taper([[128, 92], [134, 118]], 6, 6),
  );
  d.part("quadro", "Quadro", "vermelho", 1, frame);
  d.part("selim", "Selim", "preto", 2, rrect(56, 108, 30, 9, 4.5));
  d.part("guidao", "Guidão", "cinza", 2, union(taper(cubic([134, 118], [140, 128], [150, 128], [156, 122]), 6, 6), circle(158, 120, 5)));
  d.part("miolos", "Miolo das rodas", "cinza", 1, union(circle(42, 40, 7), circle(162, 40, 7)));
  d.part("pedal", "Pedal", "cinza", 2, union(circle(90, 40, 9), rotate(rrect(86, 22, 8, 18, 4), 20, 90, 40)));
  return finish("bicicleta", "Bicicleta", "Transportes", d);
}

export function transportesFigures(): EvaFigure[] {
  return [carro(), onibus(), aviao(), barco(), trem(), bicicleta()];
}
