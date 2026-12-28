import { boundsOfPaths, signedArea, transformPaths } from "../geometry.js";
import type { Path, Point } from "../types.js";
import { arc, circle, diff, polygon, rotate, roundCorners, rrect, union, type Shape } from "./geom.js";
import type { EvaCategory, EvaDetail, EvaFigure, EvaPart } from "./types.js";

/** Ferramentas comuns para desenhar as figuras de EVA (rascunho, olhos, boca, bochechas). */

export interface Draft {
  parts: EvaPart[];
  details: EvaDetail[];
  part(id: string, name: string, color: string, order: number, shape: Shape): void;
  detail(part: string, mode: "line" | "fill", ...paths: Path[]): void;
}

export function draft(): Draft {
  const parts: EvaPart[] = [];
  const details: EvaDetail[] = [];
  return {
    parts,
    details,
    part: (id, name, color, order, shape) => void parts.push({ id, name, color, order, shape }),
    detail: (part, mode, ...paths) => void details.push({ part, mode, paths }),
  };
}

/** Olho com brilho: pupila gravada (escura) com dois pontinhos sem gravar, como nos olhos de EVA fofinhos. */
export function eye(cx: number, cy: number, r: number): Path[] {
  return diff(circle(cx, cy, r), circle(cx + r * 0.34, cy + r * 0.34, r * 0.34), circle(cx - r * 0.38, cy - r * 0.4, r * 0.16));
}

/** Cílios: três risquinhos na borda de cima do olho, para fora (`side` = -1 olho esquerdo, 1 direito). */
export function lashes(cx: number, cy: number, r: number, side: -1 | 1): Path[] {
  const angles = side > 0 ? [15, 40, 65] : [165, 140, 115];
  return angles.map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { closed: false, points: [[cx + r * Math.cos(a), cy + r * Math.sin(a)] as Point, [cx + r * 1.6 * Math.cos(a), cy + r * 1.6 * Math.sin(a)] as Point] };
  });
}

/** Pintinhas gravadas (ventosas, manchas): círculos pequenos em contorno. */
export function dots(points: readonly Point[], r: number): Path[] {
  return points.flatMap(([x, y]) => circle(x, y, r));
}

export type { Shape };

/** Sorriso: arco para baixo com largura `w` e profundidade `h`. */
export function smile(cx: number, cy: number, w: number, h: number): Path {
  return arc(cx, cy + h, w / 2, h, 200, 340);
}

/** Olho fechado feliz (∩). */
export function happyEye(cx: number, cy: number, w: number): Path {
  return arc(cx, cy - w * 0.25, w / 2, w * 0.45, 20, 160);
}

/** Furo ou lasca menor que isto (mm²) é sobra de junção de formas, nunca desenho: sai da peça. */
const MIN_RING_AREA = 3;

export function finish(id: string, name: string, category: EvaCategory, d: Draft): EvaFigure {
  for (const p of d.parts) p.shape = p.shape.filter((r) => !r.closed || Math.abs(signedArea(r.points)) >= MIN_RING_AREA);
  const all: Path[] = [...d.parts.flatMap((p) => p.shape), ...d.details.flatMap((x) => x.paths)];
  const b = boundsOfPaths(all)!;
  const move = (paths: Path[]): Path[] => transformPaths(paths, ([x, y]) => [x - b.minX, y - b.minY] as Point);
  return {
    id,
    name,
    category,
    width: b.maxX - b.minX,
    height: b.maxY - b.minY,
    parts: d.parts.map((p) => ({ ...p, shape: move(p.shape) })),
    details: d.details.map((x) => ({ ...x, paths: move(x.paths) })),
  };
}

export function cheeks(d: Draft, order: number, a: Point, b: Point, r: number, color = "rosa"): void {
  d.part("bochechas", "Bochechas", color, order, union(circle(a[0], a[1], r), circle(b[0], b[1], r)));
}

/** Cabeça, orelhas, braços e mãos de criança (cor da pele trocável na interface). */
export function kidBase(d: Draft, skin: string): void {
  d.part("bracos", "Braços e mãos", skin, 0, union(rrect(10, 74, 16, 56, 8), rrect(94, 74, 16, 56, 8), circle(18, 74, 10), circle(102, 74, 10)));
  d.part("orelhas", "Orelhas", skin, 1, union(circle(22, 166, 9), circle(98, 166, 9)));
  d.part("cabeca", "Cabeça e pescoço", skin, 2, union(circle(60, 166, 38), rrect(52, 124, 16, 20, 4)));
  cheeks(d, 4, [40, 152], [80, 152], 6);
  d.detail("cabeca", "fill", ...eye(47, 168, 5.5), ...eye(73, 168, 5.5));
  d.detail("cabeca", "line", smile(60, 146, 18, 6));
}

/** Coração (cx, cy = centro, s = largura). */
export function heart(cx: number, cy: number, s: number): Shape {
  const r = s * 0.28;
  return roundCorners(union(circle(cx - r * 0.95, cy + r * 0.5, r), circle(cx + r * 0.95, cy + r * 0.5, r), polygon([[cx - s * 0.5, cy + r * 0.35], [cx + s * 0.5, cy + r * 0.35], [cx, cy - s * 0.5]])), s * 0.04);
}

/** Lacinho: duas abas e o nó no meio. */
export function bow(cx: number, cy: number, s: number, rotDeg = 0): Shape {
  const wing = (dir: number): Shape => roundCorners(polygon([[cx, cy], [cx + dir * s, cy + s * 0.65], [cx + dir * s, cy - s * 0.65]]), s * 0.12);
  return rotate(union(wing(-1), wing(1), circle(cx, cy, s * 0.28)), rotDeg, cx, cy);
}
