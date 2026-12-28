import type { Path } from "../types.js";
import { arc, circle, cubic, diff, line, polygon, roundCorners, rrect, taper, union } from "./geom.js";
import { cheeks, dots, draft, eye, finish, smile, type Draft } from "./kit.js";
import type { EvaFigure } from "./types.js";

/** Meios de comunicação, genéricos (sem marca) e fofinhos: celular, telefone, rádio, televisão, computador e jornal. */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

/** Ondinhas de sinal (arcos grossos). */
function waves(cx: number, cy: number, from: number, to: number): ReturnType<typeof union> {
  return union(...[14, 26, 38].map((r) => taper(arc(cx, cy, r, r, from, to, 20).points, 5, 5)));
}

function celular(): EvaFigure {
  const d = draft();
  d.part("celular", "Celular", "azul-marinho", 0, rrect(0, 0, 84, 150, 14));
  d.part("tela", "Tela", "azul-bebe", 1, rrect(8, 20, 68, 116, 6));
  d.part("balao", "Balão de mensagem", "branco", 2, roundCorners(union(rrect(16, 96, 52, 30, 10), polygon([[22, 100], [16, 88], [34, 98]])), 2));
  d.part("sinal", "Sinal", "verde", 0, waves(96, 132, -50, 50));
  face(d, "tela", 42, 60, 12, 6, 2);
  d.detail("celular", "line", line([34, 144], [50, 144]));
  d.detail("balao", "fill", ...dots([[30, 111], [42, 111], [54, 111]], 3));
  return finish("celular", "Celular", "Meios de comunicação", d);
}

function telefone(): EvaFigure {
  const d = draft();
  d.part("fio", "Fio", "preto", 0, taper(cubic([20, 120], [-10, 90], [10, 40], [26, 40]), 5, 5));
  d.part("base", "Base", "vermelho", 1, roundCorners(polygon([[20, 0], [140, 0], [124, 90], [36, 90]]), 12));
  d.part("fone", "Fone", "vermelho", 2, union(rrect(14, 100, 132, 20, 10), rrect(6, 86, 36, 26, 10), rrect(118, 86, 36, 26, 10)));
  d.part("teclas", "Teclas", "branco", 2, union(...[0, 1].flatMap((r) => [0, 1, 2].map((c) => rrect(53 + c * 20, 8 + r * 14, 14, 10, 3)))));
  face(d, "base", 80, 56, 15, 7, 3);
  return finish("telefone", "Telefone", "Meios de comunicação", d);
}

function radio(): EvaFigure {
  const d = draft();
  d.part("antena", "Antena", "cinza", 0, union(taper([[120, 90], [146, 150]], 5, 4), circle(147, 152, 6)));
  d.part("alca", "Alça", "preto", 0, diff(rrect(30, 70, 100, 44, 18), rrect(42, 70, 76, 32, 12)));
  d.part("radio", "Rádio", "laranja", 1, rrect(0, 0, 160, 96, 16));
  d.part("caixa-de-som", "Caixa de som", "marrom-escuro", 2, circle(44, 44, 28));
  d.part("painel", "Painel", "amarelo-claro", 2, rrect(88, 52, 58, 26, 6));
  d.part("botoes", "Botões", "vermelho", 2, union(circle(100, 28, 8), circle(126, 28, 8)));
  face(d, "painel", 117, 66, 10, 4.5, 3);
  d.detail("caixa-de-som", "line", ...[-16, -8, 0, 8, 16].map((dy): Path => line([44 - Math.sqrt(26 * 26 - dy * dy) + 4, 44 + dy], [44 + Math.sqrt(26 * 26 - dy * dy) - 4, 44 + dy])));
  return finish("radio", "Rádio", "Meios de comunicação", d);
}

function televisao(): EvaFigure {
  const d = draft();
  d.part("antena", "Antena", "cinza", 0, union(taper([[80, 116], [52, 156]], 5, 4), taper([[80, 116], [110, 156]], 5, 4), circle(51, 158, 6), circle(111, 158, 6)));
  d.part("pes", "Pezinhos", "marrom-escuro", 0, union(rrect(26, 0, 14, 20, 4), rrect(120, 0, 14, 20, 4)));
  d.part("tv", "Televisão", "turquesa", 1, rrect(0, 14, 160, 110, 18));
  d.part("tela", "Tela", "azul-bebe", 2, rrect(12, 26, 112, 86, 14));
  d.part("botoes", "Botões", "amarelo", 2, union(circle(142, 96, 7), circle(142, 72, 7)));
  face(d, "tela", 68, 72, 16, 7, 3);
  d.detail("tv", "fill", ...dots([[138, 44], [146, 44], [138, 36], [146, 36]], 2));
  return finish("televisao", "Televisão", "Meios de comunicação", d);
}

function computador(): EvaFigure {
  const d = draft();
  d.part("pe", "Pé", "cinza", 0, union(rrect(66, 18, 28, 30, 4), rrect(44, 8, 72, 14, 7)));
  d.part("monitor", "Monitor", "cinza", 1, rrect(0, 44, 160, 112, 12));
  d.part("tela", "Tela", "azul", 2, rrect(10, 54, 140, 92, 8));
  d.part("teclado", "Teclado", "branco", 1, rrect(14, 0, 132, 14, 5));
  face(d, "tela", 80, 100, 18, 7.5, 3);
  d.detail("teclado", "line", ...[30, 50, 70, 90, 110, 130].map((x): Path => line([x, 3], [x, 11])));
  return finish("computador", "Computador", "Meios de comunicação", d);
}

function jornal(): EvaFigure {
  const d = draft();
  const paper = rrect(0, 0, 130, 160, 6);
  d.part("jornal", "Jornal", "branco", 0, paper);
  d.part("titulo", "Faixa do título", "azul-marinho", 1, rrect(10, 132, 110, 18, 4));
  d.part("foto", "Foto", "amarelo", 1, rrect(10, 76, 54, 46, 4));
  d.part("sol", "Solzinho da foto", "laranja", 2, circle(38, 98, 12));
  d.part("bochechas", "Bochechas", "rosa", 1, union(circle(80, 30, 6), circle(118, 30, 6)));
  d.detail("jornal", "fill", ...eye(88, 40, 5.5), ...eye(110, 40, 5.5));
  d.detail("jornal", "line", smile(99, 26, 12, 4), ...[116, 106, 96, 86].map((y): Path => line([72, y], [120, y])), ...[64, 56].map((y): Path => line([10, y], [60, y])), line([10, 20], [60, 20]), line([10, 12], [60, 12]));
  return finish("jornal", "Jornal", "Meios de comunicação", d);
}

export function comunicacaoFigures(): EvaFigure[] {
  return [celular(), telefone(), radio(), televisao(), computador(), jornal()];
}
