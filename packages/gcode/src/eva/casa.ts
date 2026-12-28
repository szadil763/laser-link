import type { Path } from "../types.js";
import { circle, ellipse, grow, inter, line, polygon, roundCorners, rrect, taper, union } from "./geom.js";
import { cheeks, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Casa e móveis, originais e fofinhos: casinha, cama, sofá, mesa com cadeira, abajur e geladeira. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

function casinha(): EvaFigure {
  const d = draft();
  d.part("chamine", "Chaminé", "marrom", 0, rrect(108, 120, 20, 46, 3));
  d.part("telhado", "Telhado", "vermelho", 1, roundCorners(polygon([[-8, 104], [168, 104], [80, 170]]), 6));
  d.part("casa", "Casa", "amarelo", 2, rrect(10, 0, 140, 110, 6));
  d.part("porta", "Porta", "marrom", 3, union(rrect(62, 0, 36, 46, 0), circle(80, 46, 18)));
  d.part("janelas", "Janelas", "azul-bebe", 3, union(rrect(22, 52, 30, 28, 4), rrect(108, 52, 30, 28, 4)));
  d.part("macaneta", "Maçaneta", "amarelo", 4, circle(90, 24, 3.5));
  cheeks(d, 3, [62, 76], [98, 76], 6);
  d.detail("casa", "fill", ...eye(68, 88, 6), ...eye(92, 88, 6));
  d.detail("casa", "line", smile(80, 72, 10, 3.5));
  d.detail("janelas", "line", line([37, 52], [37, 80]), line([22, 66], [52, 66]), line([123, 52], [123, 80]), line([108, 66], [138, 66]));
  return finish("casinha", "Casinha", "Casa e móveis", d);
}

function cama(): EvaFigure {
  const d = draft();
  d.part("cabeceira", "Cabeceira", "marrom", 0, union(rrect(0, 0, 22, 110, 8), rrect(178, 0, 16, 70, 6)));
  d.part("colchao", "Colchão", "branco", 1, rrect(14, 30, 172, 26, 8));
  d.part("cobertor", "Cobertor", "azul", 2, rrect(60, 22, 128, 40, 10));
  d.part("travesseiro", "Travesseiro", "branco", 2, rrect(22, 54, 40, 22, 11));
  d.part("bolinhas", "Bolinhas do cobertor", "azul-bebe", 3, union(circle(150, 48, 6), circle(170, 34, 5), circle(130, 32, 5), circle(176, 52, 4)));
  d.part("pes", "Pés da cama", "marrom", 0, union(rrect(4, -10, 14, 14, 3), rrect(178, -10, 14, 14, 3)));
  face(d, "cobertor", 96, 42, 12, 5.5, 3);
  return finish("cama", "Cama", "Casa e móveis", d);
}

function sofa(): EvaFigure {
  const d = draft();
  d.part("pes", "Pés", "marrom-escuro", 0, union(rrect(14, 0, 12, 14, 3), rrect(164, 0, 12, 14, 3)));
  d.part("encosto", "Encosto", "verde", 0, rrect(14, 40, 162, 70, 20));
  d.part("assento", "Assento", "verde", 1, rrect(14, 10, 162, 40, 12));
  d.part("bracos", "Braços", "verde-claro", 2, union(rrect(0, 10, 32, 66, 14), rrect(158, 10, 32, 66, 14)));
  d.part("almofada", "Almofada", "amarelo", 2, roundCorners(polygon([[120, 48], [154, 52], [150, 88], [116, 82]]), 6));
  face(d, "encosto", 76, 78, 14, 6.5, 2);
  d.detail("assento", "line", line([95, 14], [95, 46]));
  return finish("sofa", "Sofá", "Casa e móveis", d);
}

function mesaCadeira(): EvaFigure {
  const d = draft();
  d.part("cadeira", "Cadeira", "laranja", 0, union(rrect(0, 0, 10, 120, 4), rrect(40, 0, 10, 64, 4), rrect(0, 56, 54, 12, 4), rrect(0, 90, 10, 30, 4), rrect(0, 112, 30, 12, 5)));
  d.part("pernas-mesa", "Pernas da mesa", "marrom", 0, union(rrect(64, 0, 12, 80, 4), rrect(164, 0, 12, 80, 4)));
  d.part("mesa", "Tampo", "marrom", 1, rrect(56, 76, 128, 16, 6));
  d.part("toalha", "Toalhinha", "vermelho", 2, roundCorners(polygon([[80, 92], [160, 92], [150, 70], [90, 70]]), 3));
  d.part("vaso", "Vasinho", "azul", 2, rrect(108, 92, 24, 24, 6));
  d.part("flor", "Florzinha", "rosa", 1, union(...[0, 72, 144, 216, 288].map((a) => circle(120 + 8 * Math.cos((a * Math.PI) / 180), 136 + 8 * Math.sin((a * Math.PI) / 180), 6.5)), taper([[120, 116], [120, 130]], 3, 3)));
  d.part("miolo", "Miolo", "amarelo", 2, circle(120, 136, 5));
  face(d, "vaso", 120, 106, 5, 2.8, 3);
  return finish("mesa-e-cadeira", "Mesa e cadeira", "Casa e móveis", d);
}

function abajur(): EvaFigure {
  const d = draft();
  d.part("base", "Base", "marrom", 0, union(ellipse(50, 8, 34, 9), rrect(44, 8, 12, 60, 4)));
  const shade = roundCorners(polygon([[6, 60], [94, 60], [74, 130], [26, 130]]), 6);
  d.part("cupula", "Cúpula", "amarelo", 1, shade);
  d.part("faixas", "Faixas", "laranja", 2, inter(grow(shade, -0.6), union(rrect(0, 60, 100, 8, 0), rrect(0, 122, 100, 8, 0))));
  d.part("luz", "Luzinha", "amarelo-claro", 0, union(...[-50, -25, 0, 25, 50].map((a) => taper([[50 + 56 * Math.sin((a * Math.PI) / 180), 136 + 12 * Math.cos((a * Math.PI) / 180)], [50 + 70 * Math.sin((a * Math.PI) / 180), 136 + 26 * Math.cos((a * Math.PI) / 180)]], 5, 4))));
  face(d, "cupula", 50, 96, 11, 5.5, 3);
  return finish("abajur", "Abajur", "Casa e móveis", d);
}

function geladeira(): EvaFigure {
  const d = draft();
  const body = rrect(0, 0, 100, 180, 14);
  d.part("geladeira", "Geladeira", "azul-bebe", 0, body);
  d.part("pes", "Pezinhos", "cinza", 0, union(rrect(10, -8, 14, 12, 3), rrect(76, -8, 14, 12, 3)));
  d.part("puxadores", "Puxadores", "cinza", 1, union(rrect(80, 128, 8, 30, 4), rrect(80, 70, 8, 30, 4)));
  d.part("imas", "Ímãs", "vermelho", 1, union(circle(24, 160, 7), circle(44, 150, 6)));
  d.part("bilhete", "Bilhete", "amarelo", 1, rrect(14, 128, 22, 18, 2));
  face(d, "geladeira", 46, 80, 14, 7, 1);
  d.detail("geladeira", "line", line([0, 118], [100, 118]));
  d.detail("bilhete", "line", ...[140, 134].map((y): Path => line([18, y], [32, y])));
  return finish("geladeira", "Geladeira", "Casa e móveis", d);
}

export function casaFigures(): EvaFigure[] {
  return [casinha(), cama(), sofa(), mesaCadeira(), abajur(), geladeira()];
}
