import { boundsOfPaths, transformPaths } from "../geometry.js";
import type { Path, Point } from "../types.js";
import { arc, circle, diff, union, type Shape } from "./geom.js";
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

export function finish(id: string, name: string, category: EvaCategory, d: Draft): EvaFigure {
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

