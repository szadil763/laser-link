import { arc, circle, ellipse, inter, polygon, qcurve, rotate, roundCorners, rrect, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, happyEye, heart, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Carinhas (emojis) originais em EVA: rosto redondo e as feições em peças ou gravadas. */

const C = 64;

function face(d: Draft, color = "amarelo"): void {
  d.part("rosto", "Rosto", color, 0, circle(C, C, 60));
}

/** Boca aberta: meia-lua para baixo, com língua. */
function openMouth(d: Draft, cy: number, w: number, h: number): void {
  const mouth = inter(ellipse(C, cy, w / 2, h), rrect(0, cy - h - 1, 128, h + 1, 0));
  d.part("boca", "Boca", "marrom-escuro", 1, mouth);
  d.part("lingua", "Língua", "rosa", 2, inter(mouth, ellipse(C, cy - h, w * 0.3, h * 0.55)));
}

function feliz(): EvaFigure {
  const d = draft();
  face(d);
  cheeks(d, 1, [30, 52], [98, 52], 9);
  d.detail("rosto", "fill", ...ellipse(44, 78, 7, 10), ...ellipse(84, 78, 7, 10));
  d.detail("rosto", "line", smile(C, 44, 44, 14));
  return finish("emoji-feliz", "Feliz", "Emojis", d);
}

function apaixonado(): EvaFigure {
  const d = draft();
  face(d);
  d.part("coracoes", "Olhos de coração", "vermelho", 1, union(heart(42, 76, 26), heart(86, 76, 26)));
  cheeks(d, 1, [28, 50], [100, 50], 8);
  d.detail("rosto", "line", smile(C, 42, 36, 12));
  return finish("emoji-apaixonado", "Apaixonado", "Emojis", d);
}

function risada(): EvaFigure {
  const d = draft();
  face(d);
  openMouth(d, 56, 64, 30);
  cheeks(d, 3, [24, 60], [104, 60], 8);
  d.detail("rosto", "line", happyEye(42, 82, 20), happyEye(86, 82, 20));
  return finish("emoji-risada", "Risada", "Emojis", d);
}

function piscadinha(): EvaFigure {
  const d = draft();
  face(d);
  d.part("lingua", "Língua", "rosa", 1, inter(ellipse(78, 34, 11, 14), rrect(0, 0, 128, 44, 0)));
  cheeks(d, 1, [28, 54], [100, 54], 8);
  d.detail("rosto", "fill", ...eye(44, 80, 9));
  d.detail("rosto", "line", happyEye(86, 78, 20), qcurve([38, 50], [C, 34], [92, 46]));
  return finish("emoji-piscadinha", "Piscadinha", "Emojis", d);
}

function surpreso(): EvaFigure {
  const d = draft();
  face(d);
  d.part("boca", "Boca", "marrom-escuro", 1, ellipse(C, 38, 11, 14));
  cheeks(d, 1, [28, 56], [100, 56], 8);
  d.detail("rosto", "fill", ...eye(44, 82, 10), ...eye(84, 82, 10));
  d.detail("rosto", "line", arc(44, 92, 12, 6, 30, 150), arc(84, 92, 12, 6, 30, 150));
  return finish("emoji-surpreso", "Surpreso", "Emojis", d);
}

function triste(): EvaFigure {
  const d = draft();
  face(d);
  d.part("lagrima", "Lágrima", "azul-bebe", 1, roundCorners(union(circle(36, 52, 8), polygon([[29, 55], [43, 55], [36, 70]])), 1));
  cheeks(d, 1, [26, 66], [102, 58], 7);
  d.detail("rosto", "fill", ...eye(44, 78, 8.5), ...eye(84, 78, 8.5));
  d.detail("rosto", "line", arc(C, 30, 16, 9, 30, 150), qcurve([30, 96], [38, 102], [52, 98]), qcurve([76, 98], [90, 102], [98, 96]));
  return finish("emoji-triste", "Triste", "Emojis", d);
}

function bravo(): EvaFigure {
  const d = draft();
  face(d, "laranja");
  const brow = (x: number, deg: number): Shape => rotate(rrect(x - 13, 90, 26, 7, 3.5), deg, x, 93);
  d.part("sobrancelhas", "Sobrancelhas", "marrom-escuro", 1, union(brow(44, -22), brow(84, 22)));
  cheeks(d, 1, [26, 56], [102, 56], 8, "vermelho");
  d.detail("rosto", "fill", ...eye(46, 74, 8), ...eye(82, 74, 8));
  d.detail("rosto", "line", arc(C, 30, 18, 9, 30, 150));
  return finish("emoji-bravo", "Bravo", "Emojis", d);
}

function legal(): EvaFigure {
  const d = draft();
  face(d);
  const lens = (x: number): Shape => roundCorners(polygon([[x - 22, 92], [x + 22, 92], [x + 18, 66], [x - 18, 66]]), 7);
  d.part("oculos", "Óculos", "preto", 1, union(lens(40), lens(88), rrect(52, 84, 24, 6, 3), rrect(4, 86, 18, 6, 3), rrect(106, 86, 18, 6, 3)));
  cheeks(d, 1, [28, 50], [100, 50], 8);
  d.detail("oculos", "line", qcurve([26, 86], [30, 82], [34, 86]), qcurve([74, 86], [78, 82], [82, 86]));
  d.detail("rosto", "line", qcurve([40, 42], [66, 26], [90, 44]));
  return finish("emoji-legal", "Legal", "Emojis", d);
}

export function emojiFigures(): EvaFigure[] {
  return [feliz(), apaixonado(), risada(), piscadinha(), surpreso(), triste(), bravo(), legal()];
}
