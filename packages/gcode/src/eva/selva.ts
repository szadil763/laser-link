import { circle, cubic, ellipse, grow, inter, mirrorX, polygon, qcurve, roundCorners, rrect, stroke, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, smile } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Animais da selva, originais, no estilo fofinho. */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

function leao(): EvaFigure {
  const d = draft();
  const mane: Shape[] = [circle(80, 90, 54)];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * Math.PI;
    mane.push(circle(80 + 54 * Math.cos(a), 90 + 54 * Math.sin(a), 19));
  }
  d.part("juba", "Juba", "laranja", 0, union(...mane));
  d.part("rosto", "Rosto e orelhas", "amarelo", 1, union(circle(80, 88, 44), circle(46, 124, 14), circle(114, 124, 14)));
  d.part("orelhas-dentro", "Orelhas por dentro", "bege", 2, union(circle(46, 124, 7), circle(114, 124, 7)));
  d.part("focinho", "Focinho", "bege", 2, union(ellipse(70, 72, 15, 12), ellipse(90, 72, 15, 12)));
  d.part("nariz", "Nariz", "marrom-escuro", 3, roundCorners(polygon([[70, 86], [90, 86], [80, 76]]), 3));
  cheeks(d, 2, [50, 84], [110, 84], 6.5);
  d.detail("rosto", "fill", ...eye(64, 100, 7.5), ...eye(96, 100, 7.5));
  d.detail("focinho", "line", qcurve([80, 76], [74, 64], [66, 68]), qcurve([80, 76], [86, 64], [94, 68]));
  return finish("leao", "Leão", "Selva", d);
}

function macaco(): EvaFigure {
  const d = draft();
  const tail = [...cubic([104, 30], [130, 24], [140, 50], [128, 62]), ...cubic([128, 62], [120, 70], [110, 60], [118, 54]).slice(1)];
  d.part("rabo", "Rabo", "marrom", 0, taper(tail, 9, 6));
  d.part("corpo", "Corpo", "marrom", 0, union(ellipse(80, 36, 30, 32), pair(ellipse(60, 6, 12, 7), 80)));
  d.part("barriga", "Barriga", "bege", 1, ellipse(80, 32, 18, 21));
  d.part("cabeca", "Cabeça e orelhas", "marrom", 2, union(circle(80, 100, 44), circle(34, 104, 16), circle(126, 104, 16), taper(cubic([78, 140], [80, 152], [92, 154], [90, 146]), 9, 5)));
  d.part("orelhas-dentro", "Orelhas por dentro", "bege", 3, union(circle(34, 104, 9), circle(126, 104, 9)));
  d.part("rosto", "Rosto", "bege", 3, union(ellipse(66, 106, 17, 19), ellipse(94, 106, 17, 19), ellipse(80, 84, 28, 19)));
  cheeks(d, 4, [56, 86], [104, 86], 5.5);
  d.detail("rosto", "fill", ...eye(67, 108, 6.5), ...eye(93, 108, 6.5), ...circle(76, 90, 1.8), ...circle(84, 90, 1.8));
  d.detail("rosto", "line", smile(80, 76, 18, 5));
  return finish("macaco", "Macaco", "Selva", d);
}

function elefante(): EvaFigure {
  const d = draft();
  d.part("orelhas", "Orelhas", "cinza", 0, pair(ellipse(30, 100, 30, 38, 10), 80));
  d.part("orelhas-dentro", "Orelhas por dentro", "rosa-bebe", 1, pair(ellipse(26, 100, 19, 26, 10), 80));
  const trunk = cubic([80, 80], [80, 54], [88, 34], [104, 38]);
  d.part("cabeca", "Cabeça e tromba", "cinza", 2, union(ellipse(80, 98, 46, 42), taper(trunk, 26, 13)));
  d.part("laco", "Laço", "rosa", 3, union(roundCorners(polygon([[112, 132], [98, 142], [98, 122]]), 2), roundCorners(polygon([[112, 132], [126, 142], [126, 122]]), 2), circle(112, 132, 4)));
  cheeks(d, 3, [50, 84], [110, 84], 6.5);
  d.detail("cabeca", "fill", ...eye(62, 106, 7.5), ...eye(98, 106, 7.5));
  d.detail("cabeca", "line", ...[0, 1, 2].map((k) => qcurve([84 + k * 4, 56 - k * 7], [92 + k * 3, 58 - k * 7], [98 + k * 2, 54 - k * 6])));
  return finish("elefante", "Elefante", "Selva", d);
}

function girafa(): EvaFigure {
  const d = draft();
  const head = union(ellipse(70, 170, 30, 25), ellipse(70, 152, 23, 15));
  const neck = rrect(57, 50, 26, 118, 12);
  const body = union(ellipse(84, 44, 44, 28), pair(rrect(56, 0, 14, 30, 6), 84));
  d.part("chifrinhos", "Chifrinhos", "amarelo", 0, pair(union(stroke([[60, 186], [56, 204]], 6)), 70));
  d.part("bolinhas", "Pontas dos chifrinhos", "marrom", 1, pair(circle(56, 206, 6), 70));
  d.part("orelhas", "Orelhas", "amarelo", 0, pair(ellipse(36, 182, 13, 6, 25), 70));
  d.part("corpo", "Corpo e pescoço", "amarelo", 1, union(body, neck));
  d.part("cabeca", "Cabeça", "amarelo", 2, head);
  d.part("focinho", "Focinho", "bege", 3, ellipse(70, 150, 22, 13));
  d.part("manchas", "Manchas", "laranja", 2, inter(grow(union(body, neck), -0.6), union(circle(66, 120, 8), circle(76, 96, 7), circle(64, 74, 7), circle(62, 44, 10), circle(96, 50, 9), circle(116, 36, 7), circle(84, 24, 6))));
  cheeks(d, 3, [46, 160], [94, 160], 5.5);
  d.detail("cabeca", "fill", ...eye(60, 174, 6), ...eye(80, 174, 6));
  d.detail("focinho", "fill", ...circle(64, 152, 2), ...circle(76, 152, 2));
  d.detail("focinho", "line", smile(70, 142, 10, 3));
  return finish("girafa", "Girafa", "Selva", d);
}

function zebra(): EvaFigure {
  const d = draft();
  const head = union(ellipse(70, 110, 34, 44), pair(ellipse(50, 154, 9, 19, 22), 70));
  d.part("crina", "Crina", "preto", 0, union(rrect(60, 136, 20, 32, 9), circle(70, 166, 9)));
  d.part("cabeca", "Cabeça e orelhas", "branco", 1, head);
  const stripes = union(
    ...[124, 136, 148].map((y) => rrect(0, y, 140, 5, 2.5)),
    pair(union(rrect(30, 92, 16, 5, 2.5), rrect(30, 102, 14, 5, 2.5)), 70),
  );
  d.part("listras", "Listras", "preto", 2, inter(grow(head, -0.6), outsideEyes(stripes)));
  d.part("focinho", "Focinho", "cinza", 2, ellipse(70, 78, 26, 18));
  cheeks(d, 3, [48, 96], [92, 96], 5);
  d.detail("cabeca", "fill", ...eye(58, 110, 6.5), ...eye(82, 110, 6.5));
  d.detail("focinho", "fill", ...ellipse(62, 80, 3, 4), ...ellipse(78, 80, 3, 4));
  d.detail("focinho", "line", smile(70, 66, 12, 4));
  return finish("zebra", "Zebra", "Selva", d);
}

/** Listras só fora da área dos olhos (para os olhos ficarem no branco). */
function outsideEyes(stripes: Shape): Shape {
  return inter(stripes, union(rrect(0, 120, 140, 60, 0), rrect(0, 88, 44, 24, 0), rrect(96, 88, 44, 24, 0)));
}

export function selvaFigures(): EvaFigure[] {
  return [leao(), macaco(), elefante(), girafa(), zebra()];
}
