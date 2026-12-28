import type { Point } from "../types.js";
import { textToPaths } from "../text.js";
import { place } from "./alfabeto.js";
import { circle, roundCorners, rrect, stroke, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/**
 * Cores: um cartão por cor, com uma mancha de tinta fofinha na cor, uma figura do banco
 * da mesma cor e o nome gravado.
 */

const W = 200;
const H = 160;

/** Mancha de tinta: miolo redondo, bolotas em volta e respingos. */
function splat(cx: number, cy: number, r: number): Shape {
  const blobs: Shape[] = [circle(cx, cy, r)];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * Math.PI + 0.3;
    const rr = r * (k % 2 === 0 ? 0.36 : 0.26);
    blobs.push(circle(cx + (r * 0.92) * Math.cos(a), cy + (r * 0.92) * Math.sin(a), rr));
  }
  const drops: Point[] = [[cx + r * 1.32, cy + r * 0.62], [cx - r * 1.28, cy - r * 0.58], [cx + r * 0.2, cy - r * 1.36]];
  return roundCorners(union(...blobs, ...drops.map(([x, y]) => circle(x, y, r * 0.11))), 1);
}

/** [id, nome, palavra gravada, cor do EVA, figura do banco, cor do cartão]. */
const COLORS: [string, string, string, string, string, string][] = [
  ["vermelho", "Vermelho", "VERMELHO", "vermelho", "morango", "branco"],
  ["laranja", "Laranja", "LARANJA", "laranja", "laranja", "branco"],
  ["amarelo", "Amarelo", "AMARELO", "amarelo", "sol", "branco"],
  ["verde", "Verde", "VERDE", "verde", "brocolis", "branco"],
  ["azul", "Azul", "AZUL", "azul", "baleia", "branco"],
  ["roxo", "Roxo", "ROXO", "roxo", "uva", "branco"],
  ["rosa", "Rosa", "ROSA", "rosa", "porco", "branco"],
  ["marrom", "Marrom", "MARROM", "marrom", "capivara", "branco"],
  ["preto", "Preto", "PRETO", "preto", "gato-preto", "branco"],
  ["branco", "Branco", "BRANCO", "branco", "ovelha", "azul-bebe"],
  ["cinza", "Cinza", "CINZA", "cinza", "elefante", "branco"],
];

export function coresFigures(bank: readonly EvaFigure[]): EvaFigure[] {
  const byId = new Map(bank.map((f) => [f.id, f]));
  return COLORS.map(([id, name, word, color, figId, cardColor]) => {
    const fig = byId.get(figId);
    if (!fig) throw new Error(`Figura ${figId} não existe no banco`);
    const d = draft();
    d.part("cartao", "Cartão", cardColor, 0, rrect(0, 0, W, H, 16));
    d.part("mancha", `Mancha ${name.toLowerCase()}`, color, 1, splat(54, 92, 34));
    const dark = color === "preto" || color === "marrom" || color === "azul" || color === "roxo";
    cheeks(d, 2, [34, 84], [74, 84], 5.5, color === "rosa" ? "rosa-bebe" : "rosa");
    if (dark) {
      // em tinta escura, olhos brancos de EVA para o rosto aparecer
      d.part("olhos", "Olhos", "branco", 2, union(circle(44, 96, 8), circle(64, 96, 8)));
      d.detail("olhos", "fill", ...eye(45, 96, 5), ...eye(63, 96, 5));
    } else d.detail("mancha", "fill", ...eye(44, 96, 6), ...eye(64, 96, 6));
    // gravação não aparece no EVA preto: lá a boca é uma tirinha de EVA branco
    if (color === "preto") d.part("boca", "Boca", "branco", 2, stroke(smile(54, 80, 12, 4).points, 2.6));
    else d.detail("mancha", "line", smile(54, 80, 12, 4));
    place(d, fig, [108, 34, 82, 108], 3);
    d.detail("cartao", "line", ...textToPaths(word, { height: 13, x: W / 2, y: 10, align: "center" }));
    return finish(`cor-${id}`, name, "Cores", d);
  });
}
