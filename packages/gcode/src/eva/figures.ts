import type { Path } from "../types.js";
import { circle, clipLines, diff, ellipse, grow, inter, line, polygon, qcurve, roundCorners, rrect, star, stroke, union } from "./geom.js";
import { cheeks, draft, eye, finish, happyEye, kidBase, smile, type Draft } from "./kit.js";
import { alfabetoFigures } from "./alfabeto.js";
import { aniversarioFigures } from "./aniversario.js";
import { casaFigures } from "./casa.js";
import { comunicacaoFigures } from "./comunicacao.js";
import { coresFigures } from "./cores.js";
import { corpoFigures } from "./corpo.js";
import { dinosFigures } from "./dinos.js";
import { emojiFigures } from "./emojis.js";
import { esportesFigures } from "./esportes.js";
import { estacoesFigures } from "./estacoes.js";
import { escolaFigures } from "./escola.js";
import { espacoFigures } from "./espaco.js";
import { fazendaFigures } from "./fazenda.js";
import { folcloreFigures } from "./folclore.js";
import { formasFigures } from "./formas.js";
import { frutasFigures } from "./frutas.js";
import { halloweenFigures } from "./halloween.js";
import { heroisFigures } from "./herois.js";
import { ursinhosFigures } from "./ursinhos.js";
import { higieneFigures } from "./higiene.js";
import { insetosFigures } from "./insetos.js";
import { juninaFigures } from "./junina.js";
import { maesFigures } from "./maes.js";
import { musicaFigures } from "./musica.js";
import { natalFigures } from "./natal.js";
import { paisFigures } from "./pais.js";
import { pascoaFigures } from "./pascoa.js";
import { profissoesFigures } from "./profissoes.js";
import { sentimentosFigures } from "./sentimentos.js";
import { transportesFigures } from "./transportes.js";
import { selvaFigures } from "./selva.js";
import { marFigures } from "./mar.js";
import type { EvaFigure } from "./types.js";

/**
 * Figuras originais da Sapienza para painéis de EVA. Cada parte é uma peça de uma cor;
 * os detalhes (olhos, boca, linhas) são gravados no EVA da parte indicada.
 * Desenhadas em mm, Y para cima; `finish` encosta a figura em (0, 0).
 */

function sol(): EvaFigure {
  const d = draft();
  d.part("raios", "Raios", "laranja", 0, roundCorners(star(80, 80, 80, 56, 12, 90), 4));
  d.part("rosto", "Rosto", "amarelo", 1, circle(80, 80, 58));
  cheeks(d, 2, [52, 70], [108, 70], 8);
  d.detail("rosto", "fill", ...eye(64, 92, 7), ...eye(96, 92, 7));
  d.detail("rosto", "line", smile(80, 66, 30, 9));
  return finish("sol", "Sol", "Céu e clima", d);
}

function nuvem(): EvaFigure {
  const d = draft();
  d.part(
    "nuvem",
    "Nuvem",
    "branco",
    0,
    union(circle(48, 52, 32), circle(92, 72, 44), circle(138, 54, 32), circle(118, 42, 26), rrect(18, 20, 150, 40, 20)),
  );
  cheeks(d, 1, [66, 44], [118, 44], 7);
  d.detail("nuvem", "fill", ...eye(76, 58, 6), ...eye(108, 58, 6));
  d.detail("nuvem", "line", smile(92, 42, 22, 7));
  return finish("nuvem", "Nuvem", "Céu e clima", d);
}

function estrela(): EvaFigure {
  const d = draft();
  d.part("estrela", "Estrela", "amarelo", 0, roundCorners(star(80, 76, 80, 36, 5, 90), 7));
  cheeks(d, 1, [58, 62], [102, 62], 6);
  d.detail("estrela", "fill", ...eye(68, 78, 6), ...eye(92, 78, 6));
  d.detail("estrela", "line", smile(80, 60, 20, 6));
  return finish("estrela", "Estrela", "Céu e clima", d);
}

function lua(): EvaFigure {
  const d = draft();
  d.part("lua", "Lua", "amarelo-claro", 0, roundCorners(diff(circle(75, 80, 72), circle(112, 102, 60)), 3));
  d.part("estrela", "Estrelinha", "amarelo", 0, roundCorners(star(128, 28, 22, 10, 5, 90), 3));
  cheeks(d, 1, [40, 64], [40, 64], 6);
  d.detail("lua", "line", happyEye(26, 90, 16), smile(22, 62, 12, 4));
  return finish("lua", "Lua", "Céu e clima", d);
}

function abelha(): EvaFigure {
  const d = draft();
  const body = ellipse(88, 62, 62, 44);
  d.part("asas", "Asas", "azul-bebe", 0, union(ellipse(70, 112, 22, 32, 25), ellipse(108, 114, 22, 32, -25)));
  d.part("antenas", "Antenas", "preto", 0, union(stroke([[48, 92], [38, 128]], 4), stroke([[66, 98], [72, 132]], 4), circle(38, 130, 6), circle(72, 134, 6)));
  d.part("ferrao", "Ferrão", "preto", 0, roundCorners(polygon([[140, 52], [140, 72], [166, 62]]), 2));
  d.part("corpo", "Corpo", "amarelo", 1, body);
  d.part("listras", "Listras", "preto", 2, inter(grow(body, -0.5), union(rrect(86, 0, 15, 140, 0), rrect(112, 0, 15, 140, 0))));
  cheeks(d, 3, [42, 56], [74, 56], 6);
  d.detail("corpo", "fill", ...eye(50, 72, 6), ...eye(70, 72, 6));
  d.detail("corpo", "line", smile(60, 54, 16, 5));
  return finish("abelha", "Abelha", "Animais", d);
}

function capivara(): EvaFigure {
  const d = draft();
  d.part(
    "corpo",
    "Corpo",
    "marrom",
    0,
    union(ellipse(108, 56, 70, 48), rrect(6, 66, 100, 56, 27), circle(80, 124, 9), circle(97, 119, 8), rrect(56, 0, 28, 26, 10), rrect(128, 0, 28, 26, 10)),
  );
  d.part("orelhas", "Orelhas por dentro", "bege", 1, union(circle(80, 124, 4.5), circle(97, 119, 4)));
  d.part("barriga", "Barriga", "bege", 1, ellipse(116, 44, 38, 30));
  d.part("focinho", "Focinho", "marrom-escuro", 1, ellipse(24, 90, 20, 19));
  d.part("flor", "Flor", "rosa", 2, union(...[0, 72, 144, 216, 288].map((a) => circle(46 + 9 * Math.cos((a * Math.PI) / 180), 124 + 9 * Math.sin((a * Math.PI) / 180), 7))));
  d.part("miolo", "Miolo da flor", "amarelo", 3, circle(46, 124, 5));
  cheeks(d, 2, [58, 84], [58, 84], 7);
  d.detail("corpo", "line", happyEye(60, 102, 14));
  d.detail("focinho", "fill", ...circle(16, 96, 2.6), ...circle(30, 96, 2.6));
  d.detail("focinho", "line", qcurve([15, 82], [23, 77], [31, 82]));
  return finish("capivara", "Capivara", "Animais", d);
}

function sorvete(): EvaFigure {
  const d = draft();
  const cone = roundCorners(polygon([[12, 120], [98, 120], [55, 4]]), 5);
  d.part("casquinha", "Casquinha", "bege", 0, cone);
  d.part("bola-de-baixo", "Bola de baixo", "rosa", 1, union(circle(55, 132, 44), circle(24, 106, 11), circle(50, 100, 13), circle(80, 104, 11)));
  d.part("bola-de-cima", "Bola de cima", "verde-claro", 0, circle(55, 180, 34));
  d.part("cereja", "Cereja", "vermelho", 2, union(circle(58, 214, 11), stroke([[60, 222], [70, 240]], 3)));
  const grid: Path[] = [];
  for (let k = -120; k <= 120; k += 16) {
    grid.push(line([k, 0], [k + 130, 130]), line([k + 130, 0], [k, 130]));
  }
  // só onde a casquinha aparece: o que fica embaixo da bola não é gravado
  d.detail("casquinha", "line", ...clipLines(grid, diff(grow(cone, -3), grow(union(circle(55, 132, 44), circle(24, 106, 11), circle(50, 100, 13), circle(80, 104, 11)), 1))));
  d.detail("bola-de-baixo", "fill", ...eye(42, 140, 6), ...eye(68, 140, 6));
  d.detail("bola-de-baixo", "line", smile(55, 124, 18, 6));
  return finish("sorvete", "Sorvete", "Comidas", d);
}

function peixe(): EvaFigure {
  const d = draft();
  const body = ellipse(104, 58, 66, 44);
  d.part("cauda", "Cauda", "amarelo", 0, roundCorners(polygon([[6, 16], [6, 100], [62, 58]]), 6));
  d.part("nadadeira", "Nadadeira", "amarelo", 0, roundCorners(polygon([[78, 88], [126, 92], [96, 122]]), 4));
  d.part("corpo", "Corpo", "laranja", 1, body);
  d.part("listra", "Listra", "branco", 2, inter(grow(body, -0.5), ellipse(112, 58, 9, 60)));
  d.part("bolhas", "Bolhas", "azul-bebe", 0, union(circle(184, 96, 8), circle(196, 118, 5)));
  d.detail("corpo", "fill", ...eye(144, 70, 9));
  d.detail("corpo", "line", smile(150, 46, 16, 5));
  return finish("peixe", "Peixe", "Fundo do mar", d);
}

function menino(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  d.part("calca", "Calça", "azul", 0, union(rrect(36, 18, 22, 70, 6), rrect(62, 18, 22, 70, 6), rrect(34, 70, 52, 22, 6)));
  d.part("sapatos", "Sapatos", "marrom-escuro", 1, union(ellipse(44, 14, 17, 10), ellipse(76, 14, 17, 10)));
  d.part("camiseta", "Camiseta", "vermelho", 1, union(rrect(28, 78, 64, 58, 10), rrect(12, 104, 20, 30, 8), rrect(88, 104, 20, 30, 8)));
  const hairCap = inter(circle(60, 170, 42), rrect(0, 176, 120, 60, 0));
  d.part("cabelo", "Cabelo", "marrom-escuro", 3, union(hairCap, circle(34, 178, 11), circle(52, 182, 11), circle(70, 182, 11), circle(87, 177, 10)));
  d.detail("camiseta", "fill", ...roundCorners(star(60, 108, 12, 5.5, 5, 90), 1));
  return finish("menino", "Menino", "Crianças", d);
}

function menina(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-clara");
  d.part("cabelo-atras", "Cabelo de trás", "marrom", 0, union(circle(60, 172, 44), circle(14, 146, 17), circle(106, 146, 17)));
  d.part("pernas", "Pernas", "pele-clara", 0, union(rrect(40, 16, 13, 50, 6), rrect(67, 16, 13, 50, 6)));
  d.part("sapatos", "Sapatos", "roxo", 1, union(ellipse(46, 14, 15, 9), ellipse(74, 14, 15, 9)));
  d.part("vestido", "Vestido", "rosa", 1, union(roundCorners(polygon([[24, 40], [96, 40], [80, 134], [40, 134]]), 5), rrect(14, 106, 20, 28, 8), rrect(86, 106, 20, 28, 8)));
  const fringe = inter(circle(60, 170, 41), rrect(0, 178, 120, 60, 0));
  d.part("franja", "Franja", "marrom", 3, union(fringe, circle(42, 182, 12), circle(64, 186, 12), circle(82, 180, 10)));
  d.part("laco", "Laço", "vermelho", 4, union(roundCorners(polygon([[88, 206], [72, 196], [72, 216]]), 2), roundCorners(polygon([[88, 206], [104, 196], [104, 216]]), 2), circle(88, 206, 4)));
  d.detail("vestido", "line", line([30, 56], [90, 56]));
  return finish("menina", "Menina", "Crianças", d);
}

/** Banco de figuras (ordem da galeria). */
export function evaFigures(): EvaFigure[] {
  const bank = [sol(), nuvem(), estrela(), lua(), abelha(), capivara(), sorvete(), peixe(), ...marFigures(), ...fazendaFigures(), ...selvaFigures(), menino(), menina(), ...escolaFigures(), ...espacoFigures(), ...emojiFigures(), ...juninaFigures(), ...pascoaFigures(), ...natalFigures(), ...maesFigures(), ...paisFigures(), ...aniversarioFigures(), ...halloweenFigures(), ...folcloreFigures(), ...profissoesFigures(), ...transportesFigures(), ...frutasFigures(), ...musicaFigures(), ...esportesFigures(), ...dinosFigures(), ...insetosFigures(), ...corpoFigures(), ...sentimentosFigures(), ...higieneFigures(), ...comunicacaoFigures(), ...casaFigures(), ...estacoesFigures(), ...heroisFigures(), ...ursinhosFigures()];
  return [...bank, ...alfabetoFigures(bank), ...formasFigures(), ...coresFigures(bank)];
}
