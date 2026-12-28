import type { Point } from "../types.js";
import { textToPaths } from "../text.js";
import { circle, ellipse, polygon, roundCorners, rrect, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Formas geométricas com rostinho e o nome gravado (sem acento: a fonte de gravação só tem maiúsculas). */

/** Polígono regular de n lados com uma ponta para cima. */
function regular(cx: number, cy: number, r: number, n: number, startDeg = 90): Shape {
  const pts: Point[] = Array.from({ length: n }, (_, k) => {
    const a = ((startDeg + (k * 360) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return roundCorners(polygon(pts), 5);
}

interface Spec {
  id: string;
  name: string;
  word: string;
  color: string;
  shape: Shape;
  /** Centro do rosto e distância entre os olhos. */
  face: [number, number, number];
  /** Linha de base do nome gravado (centralizado em x). */
  text: [number, number, number];
}

const SPECS: Spec[] = [
  { id: "forma-circulo", name: "Círculo", word: "CIRCULO", color: "vermelho", shape: circle(70, 70, 68), face: [70, 84, 18], text: [70, 26, 13] },
  { id: "forma-quadrado", name: "Quadrado", word: "QUADRADO", color: "azul", shape: rrect(0, 0, 136, 136, 10), face: [68, 84, 18], text: [68, 20, 13] },
  { id: "forma-triangulo", name: "Triângulo", word: "TRIANGULO", color: "amarelo", shape: roundCorners(polygon([[0, 0], [170, 0], [85, 150]]), 8), face: [85, 56, 14], text: [85, 12, 12] },
  { id: "forma-retangulo", name: "Retângulo", word: "RETANGULO", color: "verde", shape: rrect(0, 0, 190, 110, 10), face: [95, 68, 18], text: [95, 18, 14] },
  { id: "forma-losango", name: "Losango", word: "LOSANGO", color: "laranja", shape: roundCorners(polygon([[80, 0], [160, 90], [80, 180], [0, 90]]), 8), face: [80, 100, 15], text: [80, 54, 12] },
  { id: "forma-oval", name: "Oval", word: "OVAL", color: "rosa", shape: ellipse(60, 80, 60, 80), face: [60, 96, 16], text: [60, 34, 14] },
  { id: "forma-hexagono", name: "Hexágono", word: "HEXAGONO", color: "roxo", shape: regular(75, 75, 78, 6, 0), face: [75, 88, 17], text: [75, 28, 11.5] },
  { id: "forma-pentagono", name: "Pentágono", word: "PENTAGONO", color: "turquesa", shape: regular(80, 70, 80, 5), face: [80, 84, 16], text: [80, 26, 11] },
];

function forma(spec: Spec): EvaFigure {
  const d = draft();
  d.part("forma", spec.name, spec.color, 0, spec.shape);
  const [cx, cy, gap] = spec.face;
  const r = 7;
  cheeks(d, 1, [cx - gap - r * 1.2, cy - r * 1.5], [cx + gap + r * 1.2, cy - r * 1.5], r * 0.9, spec.color === "rosa" ? "rosa-bebe" : "rosa");
  d.detail("forma", "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  const [tx, ty, th] = spec.text;
  d.detail("forma", "line", smile(cx, cy - r * 2.2, gap * 1.2, r * 0.7), ...textToPaths(spec.word, { height: th, x: tx, y: ty, align: "center" }));
  return finish(spec.id, spec.name, "Formas geométricas", d);
}

export function formasFigures(): EvaFigure[] {
  return SPECS.map(forma);
}
