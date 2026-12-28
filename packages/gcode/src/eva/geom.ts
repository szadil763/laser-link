import ClipperLib from "clipper-lib";
import { closeRing, signedArea } from "../geometry.js";
import type { Path, Point } from "../types.js";

/**
 * Formas para desenhar as figuras de EVA: primitivas (círculo, elipse, retângulo arredondado,
 * estrela) e operações entre elas (juntar, recortar, cruzar, engrossar, arredondar).
 * Uma forma é uma lista de contornos fechados; furos vêm como contornos no sentido contrário.
 * Coordenadas em mm, Y para cima.
 */
export type Shape = Path[];

const SCALE = 1000;
const NONZERO = ClipperLib.PolyFillType.pftNonZero;

function toC(shape: Shape): ClipperLib.IntPoint[][] {
  return shape
    .filter((p) => p.closed && p.points.length >= 3)
    .map((p) => {
      const pts = p.points;
      const ring = pts.length > 1 && pts[0]![0] === pts[pts.length - 1]![0] && pts[0]![1] === pts[pts.length - 1]![1] ? pts.slice(0, -1) : pts;
      return ring.map(([x, y]) => ({ X: Math.round(x * SCALE), Y: Math.round(y * SCALE) }));
    });
}

function fromC(paths: ClipperLib.IntPoint[][]): Shape {
  return paths.filter((p) => p.length >= 3).map((p) => ({ closed: true, points: closeRing(p.map((q) => [q.X / SCALE, q.Y / SCALE] as Point)) }));
}

function boolean(type: ClipperLib.ClipType, a: Shape, b: Shape): Shape {
  const c = new ClipperLib.Clipper();
  c.AddPaths(toC(a), ClipperLib.PolyType.ptSubject, true);
  c.AddPaths(toC(b), ClipperLib.PolyType.ptClip, true);
  const out: ClipperLib.IntPoint[][] = [];
  c.Execute(type, out, NONZERO, NONZERO);
  return fromC(out);
}

/** Junta as formas numa só (o que se sobrepõe vira um contorno). */
export function union(...shapes: Shape[]): Shape {
  return boolean(ClipperLib.ClipType.ctUnion, shapes.flat(), []);
}

/** `a` sem o que está em `b`. */
export function diff(a: Shape, ...b: Shape[]): Shape {
  return boolean(ClipperLib.ClipType.ctDifference, a, b.flat());
}

/** Só o que está em `a` e em `b`. */
export function inter(a: Shape, b: Shape): Shape {
  return boolean(ClipperLib.ClipType.ctIntersection, a, b);
}

/** Engrossa (`d` > 0) ou afina (`d` < 0) a forma, com cantos redondos. */
export function grow(shape: Shape, d: number): Shape {
  if (d === 0) return shape;
  const co = new ClipperLib.ClipperOffset(2, 0.02 * SCALE);
  co.AddPaths(toC(union(shape)), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const out: ClipperLib.IntPoint[][] = [];
  co.Execute(out, d * SCALE);
  return fromC(out);
}

/** Arredonda as pontas (cantos para fora) com raio `r`: bom para estrela, triângulo e casquinha. */
export function roundCorners(shape: Shape, r: number): Shape {
  return grow(grow(shape, -r), r);
}

/** Traço de largura `w` ao longo de uma linha aberta (pontas redondas): antenas, cabinhos. */
export function stroke(points: readonly Point[], w: number): Shape {
  const co = new ClipperLib.ClipperOffset(2, 0.02 * SCALE);
  co.AddPath(points.map(([x, y]) => ({ X: Math.round(x * SCALE), Y: Math.round(y * SCALE) })), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etOpenRound);
  const out: ClipperLib.IntPoint[][] = [];
  co.Execute(out, (w / 2) * SCALE);
  return fromC(out);
}

/** Só os trechos das linhas abertas que ficam dentro da forma (ex.: quadriculado da casquinha). */
export function clipLines(lines: readonly Path[], area: Shape): Path[] {
  const c = new ClipperLib.Clipper();
  for (const l of lines) c.AddPath(l.points.map(([x, y]) => ({ X: Math.round(x * SCALE), Y: Math.round(y * SCALE) })), ClipperLib.PolyType.ptSubject, false);
  c.AddPaths(toC(area), ClipperLib.PolyType.ptClip, true);
  const tree = new ClipperLib.PolyTree();
  c.Execute(ClipperLib.ClipType.ctIntersection, tree, NONZERO, NONZERO);
  return ClipperLib.Clipper.OpenPathsFromPolyTree(tree)
    .filter((p) => p.length >= 2)
    .map((p) => ({ closed: false, points: p.map((q) => [q.X / SCALE, q.Y / SCALE] as Point) }));
}

const ring = (points: Point[]): Shape => [{ closed: true, points: closeRing(points) }];

export function ellipse(cx: number, cy: number, rx: number, ry: number, rotDeg = 0, n = 96): Shape {
  const a = (rotDeg * Math.PI) / 180;
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 2 * Math.PI;
    const x = rx * Math.cos(t);
    const y = ry * Math.sin(t);
    pts.push([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  }
  return ring(pts);
}

export function circle(cx: number, cy: number, r: number): Shape {
  return ellipse(cx, cy, r, r, 0, Math.max(24, Math.min(160, Math.round(r * 4))));
}

export function rrect(x: number, y: number, w: number, h: number, r: number): Shape {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  if (rr === 0) return ring([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const pts: Point[] = [];
  const corner = (cx: number, cy: number, a0: number): void => {
    for (let i = 0; i <= 8; i++) {
      const a = ((a0 + (i / 8) * 90) * Math.PI) / 180;
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
  };
  corner(x + w - rr, y + rr, 270);
  corner(x + w - rr, y + h - rr, 0);
  corner(x + rr, y + h - rr, 90);
  corner(x + rr, y + rr, 180);
  return ring(pts);
}

/** Polígono sempre no sentido anti-horário: misturar sentidos numa junção abriria buracos onde as formas se cruzam. */
export function polygon(points: Point[]): Shape {
  return ring(signedArea(points) < 0 ? points.slice().reverse() : points);
}

/** Estrela de `n` pontas, a primeira apontando para `rotDeg` (90 = para cima). */
export function star(cx: number, cy: number, outer: number, inner: number, n = 5, rotDeg = 90): Shape {
  const pts: Point[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rotDeg + (i * 180) / n) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return ring(pts);
}

/** Arco aberto (para sorrisos e olhos fechados), de `a0` a `a1` graus. */
export function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): Path {
  const pts: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return { closed: false, points: pts };
}

/** Curva aberta de Bézier quadrática. */
export function qcurve(p0: Point, c: Point, p1: Point, n = 24): Path {
  const pts: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
  }
  return { closed: false, points: pts };
}

export function line(a: Point, b: Point): Path {
  return { closed: false, points: [a, b] };
}

/** Curva aberta de Bézier cúbica (só os pontos). */
export function cubic(p0: Point, c1: Point, c2: Point, p1: Point, n = 32): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push([
      u ** 3 * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * p1[0],
      u ** 3 * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * p1[1],
    ]);
  }
  return pts;
}

/**
 * Traço que afina: largura `w0` no começo e `w1` no fim, pontas redondas.
 * Para tentáculos, rabos, folhas de alga e cabinhos.
 */
export function taper(points: readonly Point[], w0: number, w1: number): Shape {
  if (points.length < 2) return [];
  const lens = [0];
  for (let i = 1; i < points.length; i++) lens.push(lens[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const total = lens[lens.length - 1]! || 1;
  const width = (i: number): number => Math.max(0.6, w0 + (w1 - w0) * (lens[i]! / total));
  // um pedaço (trapézio) por trecho, mais um círculo em cada ponto: não se cruza nem nas curvas fechadas
  const pieces: Shape[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    pieces.push(circle(p[0], p[1], width(i) / 2));
    if (i === 0) continue;
    const a = points[i - 1]!;
    const l = Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (l < 1e-6) continue;
    const nx = -(p[1] - a[1]) / l;
    const ny = (p[0] - a[0]) / l;
    const wa = width(i - 1) / 2;
    const wb = width(i) / 2;
    pieces.push(polygon([[a[0] + nx * wa, a[1] + ny * wa], [p[0] + nx * wb, p[1] + ny * wb], [p[0] - nx * wb, p[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]]));
  }
  return union(...pieces);
}

/** Gira a forma `deg` graus em volta de (cx, cy). */
export function rotate(shape: Shape, deg: number, cx: number, cy: number): Shape {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return shape.map((p) => ({ ...p, points: p.points.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c] as Point) }));
}

/** Espelha na horizontal em volta da linha x = cx (desenha um lado, copia o outro). */
export function mirrorX(shape: Shape, cx: number): Shape {
  return shape.map((p) => ({ ...p, points: p.points.map(([x, y]) => [2 * cx - x, y] as Point).reverse() }));
}

export function move(shape: Shape, dx: number, dy: number): Shape {
  return shape.map((p) => ({ ...p, points: p.points.map(([x, y]) => [x + dx, y + dy] as Point) }));
}
