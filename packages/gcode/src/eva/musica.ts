import type { Path, Point } from "../types.js";
import { circle, diff, ellipse, grow, inter, line, polygon, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Instrumentos musicais, originais e fofinhos: violão, tambor, teclado, xilofone, pandeiro e maracas. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Nota musical (colcheia) cheia, para enfeitar. */
function note(x: number, y: number, s: number): Shape {
  return union(rotate(ellipse(x, y, 7 * s, 5 * s), 20, x, y), rrect(x + 4.5 * s, y, 3 * s, 26 * s, 1.5 * s), roundCorners(polygon([[x + 6 * s, y + 26 * s], [x + 16 * s, y + 16 * s], [x + 14 * s, y + 12 * s], [x + 6 * s, y + 18 * s]]), 1 * s));
}

function violao(): EvaFigure {
  const d = draft();
  const body = union(circle(60, 50, 46), circle(60, 112, 34), rrect(30, 50, 60, 62, 0));
  d.part("braco", "Braço", "marrom-escuro", 0, union(rrect(52, 120, 16, 88, 3), rrect(46, 200, 28, 28, 6)));
  d.part("corpo", "Corpo", "laranja", 1, body);
  d.part("boca", "Boca", "marrom-escuro", 2, circle(60, 92, 15));
  d.part("cavalete", "Cavalete", "marrom-escuro", 2, rrect(42, 30, 36, 8, 3));
  d.part("tarraxas", "Tarraxas", "amarelo", 1, union(...[206, 220].flatMap((y) => [circle(42, y, 4), circle(78, y, 4)])));
  face(d, "corpo", 60, 56, 14, 6, 2);
  d.detail("braco", "line", ...[-4.5, -1.5, 1.5, 4.5].map((dx): Path => line([60 + dx, 110], [60 + dx, 200])));
  return finish("violao", "Violão", "Instrumentos musicais", d);
}

function tambor(): EvaFigure {
  const d = draft();
  d.part("baquetas", "Baquetas", "bege", 0, union(taper([[30, 110], [96, 160]], 6, 5), taper([[90, 110], [24, 160]], 6, 5), circle(98, 162, 7), circle(22, 162, 7)));
  d.part("tambor", "Tambor", "vermelho", 1, rrect(10, 10, 100, 80, 8));
  d.part("pele", "Pele", "branco", 2, ellipse(60, 92, 52, 14));
  d.part("aros", "Aros", "amarelo", 2, union(rrect(6, 6, 108, 12, 6), rrect(6, 80, 108, 10, 5)));
  face(d, "tambor", 60, 52, 15, 7, 2);
  d.detail("aros", "fill", ...dots([16, 32, 48, 64, 80, 96].flatMap((x): Point[] => [[x + 4, 12], [x + 4, 85]]), 2));
  return finish("tambor", "Tambor", "Instrumentos musicais", d);
}

function teclado(): EvaFigure {
  const d = draft();
  const keysArea = rrect(10, 10, 160, 50, 4);
  d.part("teclado", "Teclado", "azul", 0, rrect(0, 0, 180, 100, 12));
  d.part("teclas", "Teclas brancas", "branco", 1, keysArea);
  d.part("pretas", "Teclas pretas", "preto", 2, union(...[1, 2, 4, 5, 6, 8, 9].map((k) => rrect(10 + k * 16 - 5, 28, 10, 32, 2))));
  d.part("notas", "Notinhas", "amarelo", 1, union(note(132, 104, 1), note(156, 116, 0.8)));
  face(d, "teclado", 90, 84, 14, 5.5, 1);
  d.detail("teclas", "line", ...Array.from({ length: 9 }, (_, k): Path => line([26 + k * 16, 12], [26 + k * 16, 28])));
  d.detail("teclado", "fill", ...dots([[22, 84], [36, 84], [144, 84], [158, 84]], 3));
  return finish("teclado", "Teclado", "Instrumentos musicais", d);
}

function xilofone(): EvaFigure {
  const d = draft();
  const colors = ["vermelho", "laranja", "amarelo", "verde", "azul", "roxo"] as const;
  const bar = (k: number): { x: number; y: number; h: number } => {
    const h = 120 - k * 12;
    return { x: 8 + k * 32, y: 64 - h / 2, h };
  };
  d.part("base", "Base", "marrom", 0, union(rrect(0, 28, 200, 10, 5), rrect(0, 90, 200, 10, 5)));
  colors.forEach((c, k) => {
    const { x, y, h } = bar(k);
    d.part(`barra-${k + 1}`, `Barra ${k + 1}`, c, 1, rrect(x, y, 26, h, 7));
    d.detail(`barra-${k + 1}`, "fill", ...dots([[x + 13, y + h - 8], [x + 13, y + 8]], 2.2));
  });
  d.part("baqueta", "Baqueta", "bege", 2, union(taper([[198, 100], [222, 140]], 5, 4), circle(194, 96, 10)));
  face(d, "barra-1", 21, 70, 6, 3.6, 2);
  return finish("xilofone", "Xilofone", "Instrumentos musicais", d);
}

function pandeiro(): EvaFigure {
  const d = draft();
  const ring = diff(circle(70, 70, 66), circle(70, 70, 52));
  d.part("aro", "Aro", "amarelo", 0, ring);
  d.part("pele", "Pele", "bege", 0, circle(70, 70, 53));
  const jingles = [30, 90, 150, 210, 270, 330].map((a) => [70 + 59 * Math.cos((a * Math.PI) / 180), 70 + 59 * Math.sin((a * Math.PI) / 180)] as const);
  d.part("platinelas", "Platinelas", "cinza", 1, union(...jingles.map(([x, y]) => rotate(ellipse(x, y, 10, 5), 0, x, y))));
  d.part("fitas", "Fitas", "verde", 1, union(taper([[118, 26], [140, 2]], 6, 4), taper([[126, 34], [150, 20]], 6, 4)));
  face(d, "pele", 70, 84, 15, 7, 1);
  return finish("pandeiro", "Pandeiro", "Instrumentos musicais", d);
}

function maracas(): EvaFigure {
  const d = draft();
  const maraca = (cx: number, deg: number, color: string, id: string, name: string): void => {
    const s = rotate(union(ellipse(cx, 110, 32, 40), rrect(cx - 7, 20, 14, 80, 5), circle(cx, 20, 9)), deg, cx, 60);
    d.part(id, name, color, deg > 0 ? 0 : 1, s);
  };
  maraca(50, 18, "laranja", "maraca-1", "Maraca laranja");
  maraca(104, -18, "verde", "maraca-2", "Maraca verde");
  const stripes = (cx: number, deg: number): Shape => inter(grow(rotate(ellipse(cx, 110, 32, 40), deg, cx, 60), -0.6), rotate(union(rrect(cx - 45, 116, 90, 8, 0), rrect(cx - 45, 90, 90, 8, 0)), deg, cx, 60));
  d.part("listras", "Listras", "amarelo", 2, union(stripes(50, 18), stripes(104, -18)));
  face(d, "maraca-2", 112, 100, 10, 5, 3);
  return finish("maracas", "Maracas", "Instrumentos musicais", d);
}

export function musicaFigures(): EvaFigure[] {
  return [violao(), tambor(), teclado(), xilofone(), pandeiro(), maracas()];
}
