import ClipperLib from "clipper-lib";
import { closeRing } from "../geometry.js";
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

export function polygon(points: Point[]): Shape {
  return ring(points);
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
