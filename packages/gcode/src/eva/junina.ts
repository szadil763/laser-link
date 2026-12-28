import type { Path, Point } from "../types.js";
import { circle, clipLines, cubic, ellipse, grow, inter, line, polygon, qcurve, rotate, roundCorners, rrect, taper, union, type Shape } from "./geom.js";
import { cheeks, dots, draft, eye, finish, kidBase, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Festa junina, original: bandeirinhas, balão, fogueira, chapéu de palha, milho, pipoca e o casal caipira. */

/** Gota (chama, lágrima): bolinha embaixo e ponta para cima. */
function drop(cx: number, cy: number, r: number, h: number): Shape {
  return roundCorners(union(circle(cx, cy, r), polygon([[cx - r * 0.95, cy + r * 0.3], [cx, cy + h], [cx + r * 0.95, cy + r * 0.3]])), r * 0.12);
}

/** Linhas de xadrez dentro da forma (camisa caipira). */
function plaid(area: Shape, step: number): Path[] {
  const lines: Path[] = [];
  for (let k = -20; k <= 260; k += step) lines.push(line([k, -20], [k, 260]), line([-20, k], [260, k]));
  return clipLines(lines, grow(area, -2));
}

/** Chapéu de palha: aba larga, copa redonda e fita. */
function strawHat(d: Draft, cx: number, y: number, s: number, order: number, band = "vermelho"): void {
  const crown = inter(ellipse(cx, y + 2 * s, 34 * s, 40 * s), rrect(cx - 60 * s, y, 120 * s, 60 * s, 0));
  const hat = union(ellipse(cx, y, 62 * s, 11 * s), crown);
  d.part("chapeu", "Chapéu de palha", "bege", order, hat);
  d.part("fita", "Fita do chapéu", band, order + 1, inter(grow(crown, -0.6), rrect(cx - 60 * s, y + 3 * s, 120 * s, 9 * s, 0)));
  d.detail(
    "chapeu",
    "line",
    ...clipLines([0, 1, 2, 3].map((k) => qcurve([cx - 60 * s, y + (16 + k * 6) * s], [cx, y + (22 + k * 6) * s], [cx + 60 * s, y + (16 + k * 6) * s])), grow(crown, -2)),
    ...[-1, 1].map((sd) => qcurve([cx + sd * 40 * s, y - 2 * s], [cx + sd * 50 * s, y], [cx + sd * 58 * s, y - 1 * s])),
  );
}

function bandeirinhas(): EvaFigure {
  const d = draft();
  const string = qcurve([0, 120], [130, 92], [260, 120], 60).points;
  const yAt = (x: number): number => {
    let best = string[0]!;
    for (const p of string) if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p;
    return best[1];
  };
  const colors = ["vermelho", "amarelo", "azul", "verde", "laranja", "rosa"];
  [26, 68, 110, 152, 194, 236].forEach((x, i) => {
    const y = yAt(x);
    const flag = roundCorners(polygon([[x - 18, y + 2], [x + 18, y + 2], [x + 18, y - 50], [x, y - 36], [x - 18, y - 50]]), 2);
    d.part(`bandeira-${i + 1}`, `Bandeirinha ${i + 1}`, colors[i]!, 0, flag);
    d.detail(`bandeira-${i + 1}`, "line", ...dots([[x - 7, y - 14], [x + 7, y - 14], [x, y - 26]], 2.2));
  });
  d.part("cordao", "Cordão", "marrom", 1, taper(string, 4, 4));
  return finish("bandeirinhas", "Bandeirinhas", "Festa junina", d);
}

function balao(): EvaFigure {
  const d = draft();
  const body = roundCorners(polygon([[60, 196], [104, 156], [104, 74], [60, 24], [16, 74], [16, 156]]), 10);
  d.part("boca", "Boca do balão", "laranja", 0, rrect(46, 8, 28, 22, 6));
  d.part("corpo", "Balão", "vermelho", 1, body);
  d.part("faixas", "Faixas", "azul", 2, inter(grow(body, -0.6), union(rrect(0, 64, 120, 10, 0), rrect(0, 146, 120, 10, 0))));
  d.part("faixa-meio", "Faixa do meio", "amarelo", 2, inter(grow(body, -0.6), rrect(0, 88, 120, 44, 0)));
  cheeks(d, 3, [36, 102], [84, 102], 5.5);
  d.detail("faixa-meio", "fill", ...eye(48, 114, 6), ...eye(72, 114, 6));
  d.detail("faixa-meio", "line", smile(60, 100, 12, 4));
  d.detail("corpo", "line", ...clipLines([line([60, 30], [60, 190]), line([38, 40], [38, 180]), line([82, 40], [82, 180])], union(rrect(0, 158, 120, 40, 0), rrect(0, 26, 120, 36, 0))));
  return finish("balao-junino", "Balão junino", "Festa junina", d);
}

function fogueira(): EvaFigure {
  const d = draft();
  d.part("chama", "Chama", "laranja", 0, union(drop(70, 66, 36, 82), drop(36, 56, 18, 48), drop(104, 56, 18, 48)));
  d.part("chama-dentro", "Chama de dentro", "amarelo", 1, drop(70, 60, 24, 54));
  const log = (deg: number): Shape => rotate(rrect(8, 12, 124, 20, 10), deg, 70, 22);
  d.part("lenha", "Lenha", "marrom", 2, union(log(14), log(-14)));
  const ends: Point[] = [
    [10, 7],
    [130, 7],
  ];
  d.part("pontas", "Pontas da lenha", "bege", 3, union(...ends.map(([x, y]) => ellipse(x, y + 15, 6, 9))));
  cheeks(d, 2, [54, 52], [86, 52], 5);
  d.detail("chama-dentro", "fill", ...eye(61, 66, 5.5), ...eye(79, 66, 5.5));
  d.detail("chama-dentro", "line", smile(70, 54, 10, 3.5));
  d.detail("lenha", "line", ...clipLines([line([20, 26], [60, 38]), line([80, 38], [120, 26])], grow(union(log(14), log(-14)), -3)));
  return finish("fogueira", "Fogueira", "Festa junina", d);
}

function chapeu(): EvaFigure {
  const d = draft();
  strawHat(d, 80, 30, 1.25, 0);
  d.part("remendos", "Remendos", "azul", 2, union(rotate(rrect(58, 52, 16, 14, 2), 10, 66, 59), rotate(rrect(122, 22, 16, 12, 2), -10, 130, 28)));
  d.part("flor", "Flor", "amarelo", 3, union(...[0, 72, 144, 216, 288].map((a) => circle(112 + 7 * Math.cos((a * Math.PI) / 180), 47 + 7 * Math.sin((a * Math.PI) / 180), 5.5))));
  d.detail("remendos", "line", line([61, 55], [71, 63]), line([71, 55], [61, 63]), line([125, 24], [135, 32]), line([135, 24], [125, 32]));
  d.detail("flor", "fill", ...circle(112, 47, 3.5));
  return finish("chapeu-de-palha", "Chapéu de palha", "Festa junina", d);
}

function milho(): EvaFigure {
  const d = draft();
  const cob = ellipse(60, 100, 30, 66);
  d.part("espiga", "Espiga", "amarelo", 0, cob);
  const leaf = (side: number): Shape => taper(cubic([60, 8], [60 + side * 38, 40], [60 + side * 40, 90], [60 + side * 26, 130]), 30, 5);
  d.part("palha", "Palha", "verde", 1, union(leaf(-1), leaf(1)));
  const lines: Path[] = [];
  for (let y = 60; y <= 170; y += 10) lines.push(qcurve([20, y], [60, y - 5], [100, y]));
  for (let x = 38; x <= 82; x += 11) lines.push(line([x, 30], [x, 170]));
  d.detail("espiga", "line", ...clipLines(lines, union(grow(inter(cob, rrect(0, 128, 120, 60, 0)), -3))));
  cheeks(d, 2, [44, 92], [76, 92], 5);
  d.detail("espiga", "fill", ...eye(51, 106, 6), ...eye(69, 106, 6));
  d.detail("espiga", "line", smile(60, 92, 10, 3.5));
  return finish("milho", "Milho", "Festa junina", d);
}

function pipoca(): EvaFigure {
  const d = draft();
  d.part(
    "pipocas",
    "Pipocas",
    "amarelo-claro",
    0,
    union(...[[24, 122, 15], [44, 136, 16], [66, 140, 17], [88, 134, 16], [100, 120, 13], [56, 156, 13], [34, 148, 11], [80, 156, 12]].map(([x, y, r]) => circle(x!, y!, r!))),
  );
  const bucket = roundCorners(polygon([[14, 124], [106, 124], [94, 8], [26, 8]]), 5);
  d.part("balde", "Balde", "vermelho", 1, bucket);
  d.part("listras", "Listras", "branco", 2, inter(grow(bucket, -0.6), union(...[22, 50, 78].map((x) => rotate(rrect(x, 0, 12, 130, 0), 0, x, 0)))));
  d.part("etiqueta", "Etiqueta", "amarelo", 3, rrect(32, 44, 56, 40, 12));
  cheeks(d, 4, [40, 56], [80, 56], 5);
  d.detail("etiqueta", "fill", ...eye(50, 68, 5.5), ...eye(70, 68, 5.5));
  d.detail("etiqueta", "line", smile(60, 56, 10, 3.5));
  d.detail("pipocas", "line", ...[[24, 122], [66, 140], [100, 120]].map(([x, y]) => qcurve([x! - 6, y! - 2], [x!, y! + 5], [x! + 6, y! - 2])));
  return finish("pipoca", "Pipoca", "Festa junina", d);
}

/** Sardinhas no rosto (gravadas). */
function freckles(d: Draft): void {
  d.detail("cabeca", "fill", ...dots([[34, 160], [38, 157], [42, 161], [78, 161], [82, 157], [86, 160]], 1.1));
}

function meninoCaipira(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-media");
  d.part("calca", "Calça", "azul", 0, union(rrect(36, 18, 22, 70, 6), rrect(62, 18, 22, 70, 6), rrect(34, 70, 52, 22, 6)));
  d.part("remendo", "Remendo", "amarelo", 1, rotate(rrect(64, 38, 16, 14, 2), 8, 72, 45));
  d.part("sapatos", "Botinas", "marrom-escuro", 1, union(ellipse(44, 14, 17, 10), ellipse(76, 14, 17, 10)));
  const shirt = union(rrect(28, 78, 64, 58, 10), rrect(12, 104, 20, 30, 8), rrect(88, 104, 20, 30, 8));
  d.part("camisa", "Camisa xadrez", "vermelho", 1, shirt);
  d.part("cabelo", "Cabelo", "marrom-escuro", 3, union(inter(circle(60, 170, 42), rrect(0, 178, 120, 30, 0)), circle(30, 180, 10), circle(90, 180, 10)));
  strawHat(d, 60, 196, 1, 5);
  freckles(d);
  d.detail("camisa", "line", ...plaid(shirt, 9));
  d.detail("remendo", "line", line([65, 39], [79, 51]), line([79, 39], [65, 51]));
  return finish("menino-caipira", "Menino caipira", "Festa junina", d);
}

function meninaCaipira(): EvaFigure {
  const d = draft();
  kidBase(d, "pele-clara");
  const braid = (side: number): Shape => union(...[0, 1, 2, 3].map((k) => circle(60 + side * (40 + k * 2), 150 - k * 13, 9 - k * 0.6)));
  d.part("cabelo-atras", "Cabelo e tranças", "marrom", 0, union(circle(60, 172, 43), braid(-1), braid(1)));
  d.part("lacos-trancas", "Lacinhos das tranças", "vermelho", 1, union(circle(14, 110, 5.5), circle(106, 110, 5.5)));
  d.part("pernas", "Pernas", "pele-clara", 0, union(rrect(40, 16, 13, 50, 6), rrect(67, 16, 13, 50, 6)));
  d.part("sapatos", "Sapatos", "vermelho", 1, union(ellipse(46, 14, 15, 9), ellipse(74, 14, 15, 9)));
  const dress = union(roundCorners(polygon([[22, 40], [98, 40], [80, 134], [40, 134]]), 5), rrect(14, 106, 20, 28, 8), rrect(86, 106, 20, 28, 8));
  d.part("vestido", "Vestido", "azul", 1, dress);
  d.part("babado", "Babado", "branco", 2, inter(grow(dress, -0.6), rrect(0, 0, 120, 52, 0)));
  d.part("franja", "Franja", "marrom", 3, union(inter(circle(60, 170, 41), rrect(0, 180, 120, 30, 0)), circle(42, 184, 11), circle(62, 187, 11), circle(80, 183, 10)));
  strawHat(d, 60, 196, 1, 5, "rosa");
  d.part("flor-chapeu", "Flor do chapéu", "amarelo", 7, union(...[0, 72, 144, 216, 288].map((a) => circle(84 + 5 * Math.cos((a * Math.PI) / 180), 204 + 5 * Math.sin((a * Math.PI) / 180), 4))));
  freckles(d);
  d.detail("vestido", "line", ...dots([[40, 70], [60, 64], [80, 70], [48, 92], [72, 92], [60, 116], [44, 118], [76, 118]], 2.6));
  d.detail("babado", "line", ...[30, 46, 62, 78].map((x) => qcurve([x, 46], [x + 8, 40], [x + 16, 46])));
  return finish("menina-caipira", "Menina caipira", "Festa junina", d);
}

export function juninaFigures(): EvaFigure[] {
  return [bandeirinhas(), balao(), fogueira(), chapeu(), milho(), pipoca(), meninoCaipira(), meninaCaipira()];
}
