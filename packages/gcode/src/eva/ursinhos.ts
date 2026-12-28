import { circle, ellipse, polygon, roundCorners, rrect, union } from "./geom.js";
import { draft, eye, finish, lashes, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/**
 * Ursinha e ursinho de mochila para painel de volta às aulas.
 * Arte original da Sapienza: ursos marrons com focinho bege, nada de personagem de desenho.
 */

function bear(d: Draft): void {
  d.part("bracos", "Braços", "marrom", 0, union(rrect(8, 78, 16, 50, 8), rrect(96, 78, 16, 50, 8)));
  d.part("patinhas", "Patinhas", "bege", 1, union(circle(16, 80, 9), circle(104, 80, 9)));
  d.part("pernas", "Pernas", "marrom", 0, union(rrect(38, 12, 18, 40, 8), rrect(64, 12, 18, 40, 8)));
  d.part("pes", "Pés", "bege", 1, union(ellipse(46, 14, 13, 8), ellipse(74, 14, 13, 8)));
  d.part("orelhas", "Orelhas", "marrom", 1, union(circle(28, 194, 13), circle(92, 194, 13)));
  d.part("cabeca", "Cabeça", "marrom", 2, union(circle(60, 162, 38), rrect(52, 120, 16, 20, 4)));
  d.part("orelhas-dentro", "Dentro das orelhas", "bege", 3, union(circle(26, 197, 6.5), circle(94, 197, 6.5)));
  d.part("focinho", "Focinho", "bege", 3, ellipse(60, 146, 16, 12));
  d.part("nariz", "Nariz", "marrom-escuro", 4, ellipse(60, 153, 5.5, 4));
  d.part("bochechas", "Bochechas", "rosa", 4, union(circle(34, 152, 5.5), circle(86, 152, 5.5)));
  d.detail("cabeca", "fill", ...eye(46, 168, 5), ...eye(74, 168, 5));
  d.detail("focinho", "line", smile(60, 138, 12, 4), { closed: false, points: [[60, 149], [60, 142]] });
}

function straps(d: Draft, color: string): void {
  d.part("alcas", "Alças da mochila", color, 3, union(rrect(31, 82, 9, 44, 4), rrect(80, 82, 9, 44, 4)));
}

function ursinha(): EvaFigure {
  const d = draft();
  bear(d);
  const hem = union(rrect(24, 40, 72, 8, 3), ...[28, 37, 46, 55, 64, 73, 82, 91].map((x) => circle(x, 41, 5)));
  d.part("babado", "Babado", "branco", 0, hem);
  d.part("vestido", "Vestido", "lilas", 1, union(roundCorners(polygon([[26, 46], [94, 46], [82, 128], [38, 128]]), 5), rrect(14, 106, 20, 24, 8), rrect(86, 106, 20, 24, 8)));
  straps(d, "turquesa");
  const petals = union(...[0, 72, 144, 216, 288].map((a) => circle(94 + 6 * Math.cos((a * Math.PI) / 180), 200 + 6 * Math.sin((a * Math.PI) / 180), 4.5)));
  d.part("flor", "Florzinha", "rosa", 5, petals);
  d.part("miolo", "Miolo da flor", "amarelo", 6, circle(94, 200, 3.5));
  d.detail("vestido", "line", ...[[50, 62], [70, 62], [60, 76], [46, 92], [74, 92], [60, 106], [52, 118], [68, 118]].flatMap(([x, y]) => circle(x, y, 2.6)));
  d.detail("cabeca", "line", ...lashes(46, 168, 5, -1), ...lashes(74, 168, 5, 1));
  return finish("ursinha-mochila", "Ursinha de mochila", "Escola", d);
}

function ursinho(): EvaFigure {
  const d = draft();
  bear(d);
  d.part("camiseta", "Camiseta", "amarelo", 1, union(rrect(28, 70, 64, 58, 14), rrect(14, 106, 20, 24, 8), rrect(86, 106, 20, 24, 8)));
  d.part("jardineira", "Jardineira", "azul", 2, union(rrect(30, 44, 60, 36, 8), rrect(42, 74, 36, 28, 6)));
  straps(d, "vermelho");
  d.detail("jardineira", "line", ...circle(50, 94, 2.4), ...circle(70, 94, 2.4), { closed: false, points: [[60, 44], [60, 60]] });
  return finish("ursinho-mochila", "Ursinho de mochila", "Escola", d);
}

export function ursinhosFigures(): EvaFigure[] {
  return [ursinha(), ursinho()];
}
