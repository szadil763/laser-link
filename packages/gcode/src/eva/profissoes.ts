import type { Path } from "../types.js";
import { arc, circle, diff, ellipse, grow, inter, line, mirrorX, polygon, roundCorners, rrect, star, taper, union, type Shape } from "./geom.js";
import { dots, draft, finish, kidBase, lashes, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Profissões: crianças fantasiadas, originais (médica, bombeiro, policial, professora, cozinheiro e construtor). */

const pair = (s: Shape, cx: number): Shape => union(s, mirrorX(s, cx));

/** Roupa de cima com mangas curtas (mesmo molde das crianças do banco). */
const SHIRT = union(rrect(28, 78, 64, 58, 10), rrect(12, 104, 20, 30, 8), rrect(88, 104, 20, 30, 8));
const PANTS = union(rrect(36, 18, 22, 70, 6), rrect(62, 18, 22, 70, 6), rrect(34, 70, 52, 22, 6));
const SHOES = union(ellipse(44, 14, 17, 10), ellipse(76, 14, 17, 10));

function legs(d: Draft, pants: string, shoes: string): void {
  d.part("calca", "Calça", pants, 0, PANTS);
  d.part("sapatos", "Sapatos", shoes, 1, SHOES);
}

/** Cabelo curto por cima da cabeça. */
function shortHair(d: Draft, color: string, order = 3): void {
  d.part("cabelo", "Cabelo", color, order, union(inter(circle(60, 170, 42), rrect(0, 176, 120, 60, 0)), circle(34, 178, 11), circle(52, 182, 11), circle(70, 182, 11), circle(87, 177, 10)));
}

/** Cabelo comprido: parte de trás e franja. */
function longHair(d: Draft, color: string): void {
  d.part("cabelo-atras", "Cabelo de trás", color, 0, union(circle(60, 172, 44), rrect(18, 124, 84, 50, 20)));
  d.part("franja", "Franja", color, 3, union(inter(circle(60, 170, 41), rrect(0, 178, 120, 60, 0)), circle(42, 182, 12), circle(64, 186, 12), circle(82, 180, 10)));
}

function medica(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  longHair(d, "marrom");
  legs(d, "azul", "branco");
  const coat = union(rrect(26, 34, 68, 102, 10), rrect(12, 104, 20, 30, 8), rrect(88, 104, 20, 30, 8));
  d.part("jaleco", "Jaleco", "branco", 1, coat);
  d.part("blusa", "Blusa", "azul-bebe", 2, roundCorners(polygon([[48, 136], [72, 136], [60, 112]]), 2));
  const tube = arc(60, 128, 18, 22, 200, 340, 24).points;
  d.part("estetoscopio", "Estetoscópio", "preto", 3, union(taper(tube, 3.5, 3.5), taper([[60 + 18 * Math.cos((290 * Math.PI) / 180), 128 + 22 * Math.sin((290 * Math.PI) / 180)], [66, 92]], 3.5, 3.5), circle(66, 90, 6)));
  d.part("cruz", "Cruz do bolso", "vermelho", 2, union(rrect(76, 80, 12, 4, 1), rrect(80, 76, 4, 12, 1)));
  d.detail("jaleco", "line", line([60, 36], [60, 110]), ...dots([[54, 60], [54, 80], [54, 100]], 1.8));
  d.detail("cabeca", "line", ...lashes(47, 168, 5.5, -1), ...lashes(73, 168, 5.5, 1));
  return finish("medica", "Médica", "Profissões", d);
}

function bombeiro(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-clara");
  legs(d, "vermelho", "preto");
  d.part("casaco", "Casaco", "vermelho", 1, SHIRT);
  d.part("faixas", "Faixas refletivas", "amarelo", 2, inter(grow(SHIRT, -0.6), union(rrect(0, 92, 120, 7, 0), rrect(0, 112, 120, 5, 0))));
  d.part("faixas-calca", "Faixas da calça", "amarelo", 1, inter(grow(PANTS, -0.6), rrect(0, 34, 120, 6, 0)));
  const helmet = union(inter(ellipse(60, 186, 44, 36), rrect(0, 186, 120, 50, 0)), ellipse(60, 186, 58, 9));
  d.part("capacete", "Capacete", "vermelho", 5, helmet);
  d.part("emblema", "Emblema", "amarelo", 6, roundCorners(star(60, 204, 11, 6, 5, 90), 1.5));
  d.detail("capacete", "line", arc(60, 186, 34, 28, 20, 160));
  return finish("bombeiro", "Bombeiro", "Profissões", d);
}

function policial(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-escura");
  legs(d, "azul-marinho", "preto");
  shortHair(d, "preto");
  d.part("camisa", "Camisa", "azul", 1, SHIRT);
  d.part("distintivo", "Distintivo", "amarelo", 2, roundCorners(star(78, 118, 9, 4.8, 5, 90), 1));
  const cap = union(rrect(28, 194, 64, 26, 10), ellipse(60, 194, 40, 7));
  d.part("quepe", "Quepe", "azul-marinho", 5, cap);
  d.part("aba", "Aba do quepe", "preto", 6, inter(ellipse(60, 192, 36, 8), rrect(0, 180, 120, 13, 0)));
  d.part("emblema", "Emblema do quepe", "amarelo", 6, circle(60, 208, 5.5));
  d.detail("camisa", "line", line([60, 80], [60, 132]), ...dots([[56, 96], [56, 112]], 1.6), ...rrect(36, 112, 16, 12, 2));
  return finish("policial", "Policial", "Profissões", d);
}

function professora(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-clara");
  d.part("coque", "Coque", "marrom-escuro", 0, union(circle(60, 166, 42), circle(60, 210, 16)));
  d.part("franja", "Franja", "marrom-escuro", 3, union(inter(circle(60, 170, 41), rrect(0, 180, 120, 60, 0)), circle(40, 184, 11), circle(60, 188, 11), circle(80, 184, 11)));
  d.part("pernas", "Pernas", "pele-clara", 0, union(rrect(40, 16, 13, 30, 6), rrect(67, 16, 13, 30, 6)));
  d.part("sapatos", "Sapatos", "vermelho", 1, union(ellipse(46, 14, 15, 9), ellipse(74, 14, 15, 9)));
  d.part("saia", "Saia", "azul", 1, roundCorners(polygon([[22, 36], [98, 36], [86, 84], [34, 84]]), 5));
  d.part("blusa", "Blusa", "rosa", 2, SHIRT);
  d.part("oculos", "Óculos", "preto", 5, union(diff(circle(47, 168, 9), circle(47, 168, 6.5)), diff(circle(73, 168, 9), circle(73, 168, 6.5)), rrect(55, 168, 10, 2.5, 1)));
  d.part("livro", "Livro", "verde", 3, rrect(78, 84, 34, 44, 4));
  d.detail("livro", "line", line([82, 88], [82, 124]), ...[0, 1].map((k): Path => line([88, 112 - k * 8], [106, 112 - k * 8])));
  return finish("professora", "Professora", "Profissões", d);
}

function cozinheiro(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  legs(d, "cinza", "preto");
  d.part("dolma", "Dólmã", "branco", 1, SHIRT);
  d.part("lenco", "Lenço", "vermelho", 2, union(roundCorners(polygon([[48, 136], [72, 136], [60, 118]]), 2), rrect(46, 130, 28, 8, 4)));
  const hat = union(rrect(32, 190, 56, 16, 4), circle(40, 216, 15), circle(60, 224, 18), circle(80, 216, 15));
  d.part("chapeu", "Chapéu de cozinheiro", "branco", 5, hat);
  d.part("colher", "Colher de pau", "marrom", 2, union(taper([[102, 76], [114, 130]], 5, 5), ellipse(116, 136, 8, 11, -12)));
  d.detail("dolma", "fill", ...dots([[52, 120], [68, 120], [52, 104], [68, 104], [52, 88], [68, 88]], 2));
  d.detail("chapeu", "line", line([46, 194], [46, 204]), line([60, 194], [60, 204]), line([74, 194], [74, 204]));
  return finish("cozinheiro", "Cozinheiro", "Profissões", d);
}

function construtor(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-escura");
  legs(d, "azul", "marrom");
  d.part("camiseta", "Camiseta", "azul-bebe", 1, SHIRT);
  const vest = union(rrect(28, 78, 22, 58, 8), rrect(70, 78, 22, 58, 8), rrect(28, 78, 64, 20, 8));
  d.part("colete", "Colete", "laranja", 2, vest);
  d.part("faixas", "Faixas do colete", "amarelo-claro", 3, inter(grow(vest, -0.6), union(rrect(0, 104, 120, 6, 0), rrect(0, 88, 120, 5, 0))));
  const helmet = union(inter(ellipse(60, 186, 42, 34), rrect(0, 186, 120, 50, 0)), rrect(10, 182, 100, 9, 4.5));
  d.part("capacete", "Capacete", "amarelo", 5, helmet);
  d.part("martelo", "Martelo", "cinza", 2, union(rrect(98, 126, 24, 10, 3), taper([[110, 128], [106, 80]], 5, 5)));
  d.detail("capacete", "line", line([60, 190], [60, 218]));
  return finish("construtor", "Construtor", "Profissões", d);
}

export function profissoesFigures(): EvaFigure[] {
  return [medica(), bombeiro(), policial(), professora(), cozinheiro(), construtor()];
}
