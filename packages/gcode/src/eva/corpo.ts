import type { Path } from "../types.js";
import { arc, circle, cubic, diff, ellipse, grow, inter, qcurve, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, lashes, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Corpo humano para a sala de aula, original e fofinho: olho, orelha, nariz, boca, mão, pé e dente. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

function olho(): EvaFigure {
  const d = draft();
  const white = roundCorners(inter(circle(80, -10, 96), circle(80, 130, 96)), 3);
  d.part("olho", "Olho", "branco", 0, white);
  d.part("iris", "Íris", "verde", 1, inter(grow(white, -0.6), circle(80, 60, 30)));
  d.part("pupila", "Pupila", "preto", 2, circle(80, 60, 14));
  d.part("brilho", "Brilho", "branco", 3, circle(88, 68, 5));
  d.part("sobrancelha", "Sobrancelha", "marrom-escuro", 0, taper(arc(80, 40, 76, 72, 30, 150, 30).points, 10, 8));
  d.detail("olho", "line", ...lashes(20, 70, 10, -1), ...lashes(140, 70, 10, 1));
  return finish("olho", "Olho", "Corpo humano", d);
}

function orelha(): EvaFigure {
  const d = draft();
  const ear = roundCorners(union(ellipse(56, 90, 50, 70), ellipse(70, 26, 26, 26)), 6);
  d.part("orelha", "Orelha", "pele-clara", 0, ear);
  d.part("dentro", "Parte de dentro", "pele-media", 1, inter(grow(ear, -10), diff(ellipse(60, 92, 36, 54), ellipse(50, 96, 18, 34))));
  d.part("brinco", "Brinco", "amarelo", 2, circle(74, 14, 7));
  d.detail("orelha", "line", qcurve([42, 120], [40, 84], [56, 66]));
  return finish("orelha", "Orelha", "Corpo humano", d);
}

function nariz(): EvaFigure {
  const d = draft();
  const nose = roundCorners(union(taper([[60, 140], [60, 40]], 26, 44), ellipse(60, 34, 46, 30)), 6);
  d.part("nariz", "Nariz", "pele-media", 0, nose);
  d.part("narinas", "Narinas", "marrom", 1, union(ellipse(40, 26, 9, 6, 20), ellipse(80, 26, 9, 6, -20)));
  d.part("brilho", "Brilho", "pele-clara", 1, inter(grow(nose, -0.6), ellipse(48, 100, 6, 20)));
  d.detail("nariz", "line", qcurve([16, 40], [14, 26], [26, 18]), qcurve([104, 40], [106, 26], [94, 18]));
  return finish("nariz", "Nariz", "Corpo humano", d);
}

function boca(): EvaFigure {
  const d = draft();
  const lips = union(ellipse(80, 50, 80, 46), ellipse(80, 50, 80, 30));
  d.part("labios", "Lábios", "vermelho", 0, roundCorners(inter(lips, union(ellipse(80, 40, 80, 40), circle(58, 70, 26), circle(102, 70, 26))), 4));
  const inside = ellipse(80, 50, 62, 26);
  d.part("boca", "Dentro da boca", "marrom-escuro", 1, inside);
  d.part("dentes", "Dentes", "branco", 2, inter(inside, rrect(0, 60, 160, 20, 0)));
  d.part("lingua", "Língua", "rosa", 2, inter(inside, ellipse(80, 28, 30, 18)));
  d.detail("dentes", "line", ...[50, 65, 80, 95, 110].map((x): Path => ({ points: [[x, 76], [x, 62]], closed: false })));
  d.detail("lingua", "line", { points: [[80, 38], [80, 24]], closed: false });
  return finish("boca", "Boca", "Corpo humano", d);
}

function mao(): EvaFigure {
  const d = draft();
  const finger = (x: number, top: number, w: number, deg = 0): Shape => rotate(rrect(x - w / 2, 60, w, top - 60, w / 2), deg, x, 60);
  const hand = union(rrect(22, 0, 80, 84, 30), finger(32, 140, 20, 6), finger(54, 156, 20, 2), finger(76, 152, 20, -2), finger(96, 136, 18, -6), rotate(rrect(-20, 40, 60, 22, 11), 30, 30, 50));
  d.part("mao", "Mão", "pele-escura", 0, hand);
  d.part("unhas", "Unhas", "pele-media", 1, union(rotate(ellipse(26, 130, 6, 8), 6, 32, 60), rotate(ellipse(54, 146, 6, 8), 2, 54, 60), rotate(ellipse(76, 142, 6, 8), -2, 76, 60), rotate(ellipse(97, 126, 5.5, 7.5), -6, 96, 60)));
  face(d, "mao", 62, 42, 13, 6, 1);
  return finish("mao", "Mão", "Corpo humano", d);
}

function pe(): EvaFigure {
  const d = draft();
  const foot = roundCorners(union(ellipse(60, 60, 44, 62), ellipse(60, 120, 50, 34)), 8);
  const toes: [number, number, number][] = [[24, 144, 12], [45, 156, 11], [65, 159, 10], [83, 155, 9.5], [98, 145, 9]];
  d.part("pe", "Pé e dedinhos", "pele-clara", 0, union(foot, ...toes.map(([x, y, r]) => circle(x, y, r))));
  d.part("unhas", "Unhas", "rosa-bebe", 1, union(...toes.map(([x, y, r]) => ellipse(x, y + r * 0.3, r * 0.5, r * 0.45))));
  face(d, "pe", 60, 90, 14, 6.5, 1);
  return finish("pe", "Pé", "Corpo humano", d);
}

function dente(): EvaFigure {
  const d = draft();
  const tooth = roundCorners(union(ellipse(60, 110, 56, 44), ...[30, 90].map((x) => taper(cubic([x, 100], [x, 60], [x + (x < 60 ? -4 : 4), 30], [x + (x < 60 ? 6 : -6), 4]), 34, 18))), 4);
  d.part("dente", "Dente", "branco", 0, tooth);
  d.part("brilho", "Brilho", "azul-bebe", 1, inter(grow(tooth, -0.6), ellipse(30, 130, 8, 14, -30)));
  d.part("escova", "Escova", "azul", 0, union(rotate(rrect(108, 60, 70, 12, 6), 35, 140, 66), rotate(rrect(150, 72, 30, 18, 4), 35, 140, 66)));
  d.part("cerdas", "Cerdas", "turquesa", 1, rotate(rrect(152, 88, 26, 14, 3), 35, 140, 66));
  face(d, "dente", 60, 104, 15, 7, 1);
  return finish("dente", "Dente", "Corpo humano", d);
}

export function corpoFigures(): EvaFigure[] {
  return [olho(), orelha(), nariz(), boca(), mao(), pe(), dente()];
}
