import type { Path } from "../types.js";
import { arc, circle, ellipse, inter, line, qcurve, roundCorners, polygon, rrect, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, happyEye, heart, smile, type Draft } from "./kit.js";
import type { EvaCategory, EvaFigure } from "./types.js";

/**
 * Sentimentos: rostinhos de crianças com tons de pele e cabelos variados. A cor não indica o
 * sentimento (para não lembrar personagens de filme); quem diz é a expressão.
 */

const CAT: EvaCategory = "Sentimentos";

/** Boca triste (arco para cima). */
const frown = (cx: number, cy: number, w: number, h: number): Path => arc(cx, cy - h, w / 2, h, 20, 160);

type Hair = "curto" | "cacheado" | "maria-chiquinha" | "franja" | "coque" | "espetado" | "rabo";

function hair(style: Hair): { back?: Shape; front: Shape } {
  const cap = (bottom: number, ...extra: Shape[]): Shape => union(inter(circle(60, 60, 50), rrect(0, bottom, 120, 70, 0)), ...extra);
  switch (style) {
    case "curto":
      return { front: cap(74, circle(30, 80, 14), circle(50, 86, 14), circle(72, 86, 14), circle(92, 80, 12)) };
    case "cacheado":
      return { back: union(...[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => circle(60 + 48 * Math.cos((a * Math.PI) / 180), 66 + 46 * Math.sin((a * Math.PI) / 180), 16))), front: cap(80, ...[24, 42, 60, 78, 96].map((x) => circle(x, 90 + (x === 60 ? 4 : 0), 12))) };
    case "maria-chiquinha":
      return { back: union(circle(4, 60, 20), circle(116, 60, 20)), front: cap(76, circle(40, 86, 16), circle(80, 86, 16)) };
    case "franja":
      return { back: union(circle(60, 66, 52), rrect(8, 6, 104, 60, 20)), front: cap(78, rrect(18, 76, 84, 14, 7)) };
    case "coque":
      return { back: circle(60, 116, 20), front: cap(78, circle(36, 86, 14), circle(60, 90, 14), circle(84, 86, 14)) };
    case "espetado":
      return { front: union(cap(80), ...[22, 40, 60, 80, 98].map((x, i) => roundCorners(polygon([[x - 12, 96], [x + 12, 96], [x + (i - 2) * 4, 118 - Math.abs(i - 2) * 4]]), 2))) };
    case "rabo":
      return { back: roundCorners(union(circle(104, 96, 14), polygon([[100, 100], [130, 60], [118, 40], [96, 84]])), 6), front: cap(76, circle(38, 84, 16), circle(70, 88, 16), circle(94, 80, 10)) };
  }
}

/** Cabeça com orelhas e cabelo; devolve o desenho pronto para receber a expressão. */
function head(skin: string, hairColor: string, style: Hair): Draft {
  const d = draft();
  const h = hair(style);
  if (h.back) d.part("cabelo-atras", "Cabelo de trás", hairColor, 0, h.back);
  d.part("orelhas", "Orelhas", skin, 1, union(circle(10, 56, 11), circle(110, 56, 11)));
  d.part("rosto", "Rosto", skin, 2, circle(60, 56, 50));
  d.part("cabelo", "Cabelo", hairColor, 3, inter(circle(60, 60, 54), h.front));
  return d;
}

function feliz(): EvaFigure {
  const d = head("pele-media", "preto", "cacheado");
  cheeks(d, 4, [32, 44], [88, 44], 8);
  d.detail("rosto", "line", happyEye(42, 58, 16), happyEye(78, 58, 16));
  d.detail("rosto", "fill", ...inter(ellipse(60, 34, 18, 14), rrect(0, 0, 120, 34, 0)));
  return finish("sentimento-feliz", "Feliz", CAT, d);
}

function triste(): EvaFigure {
  const d = head("pele-clara", "amarelo", "maria-chiquinha");
  d.part("lagrima", "Lágrima", "azul-bebe", 4, roundCorners(union(circle(46, 34, 6), polygon([[41, 36], [51, 36], [46, 47]])), 1));
  cheeks(d, 4, [28, 44], [92, 44], 7);
  d.detail("rosto", "fill", ...eye(42, 56, 7), ...eye(78, 56, 7));
  d.detail("rosto", "line", frown(60, 24, 24, 8), line([30, 74], [48, 70]), line([90, 74], [72, 70]));
  return finish("sentimento-triste", "Triste", CAT, d);
}

function bravo(): EvaFigure {
  const d = head("pele-escura", "preto", "curto");
  cheeks(d, 4, [28, 42], [92, 42], 7, "vermelho");
  d.detail("rosto", "fill", ...eye(42, 54, 7), ...eye(78, 54, 7));
  d.detail("rosto", "line", line([28, 70], [52, 62]), line([92, 70], [68, 62]), frown(60, 26, 22, 6));
  return finish("sentimento-bravo", "Bravo", CAT, d);
}

function medo(): EvaFigure {
  const d = head("pele-clara", "marrom", "franja");
  d.part("gota", "Gota de suor", "azul-bebe", 4, roundCorners(union(circle(96, 70, 6), polygon([[91, 72], [101, 72], [96, 84]])), 1));
  cheeks(d, 4, [30, 40], [90, 40], 6);
  d.detail("rosto", "fill", ...eye(44, 54, 8.5), ...eye(76, 54, 8.5), ...ellipse(60, 26, 9, 7));
  d.detail("rosto", "line", qcurve([32, 68], [42, 74], [52, 70]), qcurve([68, 70], [78, 74], [88, 68]));
  return finish("sentimento-medo", "Com medo", CAT, d);
}

function surpreso(): EvaFigure {
  const d = head("pele-media", "marrom-escuro", "espetado");
  cheeks(d, 4, [30, 42], [90, 42], 6.5);
  d.detail("rosto", "fill", ...eye(44, 56, 7.5), ...eye(76, 56, 7.5), ...ellipse(60, 26, 8, 11));
  d.detail("rosto", "line", arc(44, 70, 9, 5, 20, 160), arc(76, 70, 9, 5, 20, 160));
  return finish("sentimento-surpreso", "Surpreso", CAT, d);
}

function envergonhado(): EvaFigure {
  const d = head("pele-escura", "marrom-escuro", "rabo");
  d.part("coracao", "Coraçãozinho", "vermelho", 4, heart(100, 104, 18));
  cheeks(d, 4, [30, 40], [90, 40], 11, "rosa");
  d.detail("rosto", "line", qcurve([34, 56], [42, 50], [50, 56]), qcurve([70, 56], [78, 50], [86, 56]), qcurve([52, 30], [56, 26], [60, 30]), qcurve([60, 30], [64, 26], [68, 30]), ...[[24, 42], [30, 38], [84, 38], [90, 42]].map(([x, y]): Path => line([x! - 2, y! - 4], [x! + 2, y! + 4])));
  return finish("sentimento-envergonhado", "Envergonhado", CAT, d);
}

function calmo(): EvaFigure {
  const d = head("pele-clara", "preto", "coque");
  cheeks(d, 4, [32, 42], [88, 42], 7);
  d.detail("rosto", "line", arc(42, 60, 9, 5, 200, 340), arc(78, 60, 9, 5, 200, 340), smile(60, 28, 18, 6));
  return finish("sentimento-calmo", "Calmo", CAT, d);
}

export function sentimentosFigures(): EvaFigure[] {
  return [feliz(), triste(), bravo(), medo(), surpreso(), envergonhado(), calmo()];
}
