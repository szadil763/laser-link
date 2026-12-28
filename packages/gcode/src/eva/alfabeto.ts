import type { Path, Point } from "../types.js";
import { transformPaths } from "../geometry.js";
import { textToPaths } from "../text.js";
import { circle, ellipse, grow, inter, line, polygon, qcurve, roundCorners, rrect, star, stroke, taper, union, type Shape } from "./geom.js";
import { cheeks, draft, eye, finish, heart, smile, type Draft } from "./kit.js";
import type { EvaCategory, EvaFigure } from "./types.js";

/**
 * Letras e números com figuras: cartões para o alfabeto e a contagem.
 * A letra gorducha é a fonte de traço único do app engrossada (sem fonte de terceiros);
 * a figura vem do próprio banco; a palavra fica gravada embaixo.
 */

const W = 200;
const H = 160;
const CARD = ["amarelo-claro", "azul-bebe", "rosa-bebe", "verde-claro", "lilas", "bege"] as const;
const INK = ["vermelho", "azul", "roxo", "verde", "laranja", "rosa"] as const;

/** Letra ou número gorducho: o traço único engrossado e arredondado. */
function bubble(ch: string, x: number, y: number, height: number, weight: number): Shape {
  // o zero de gravação tem um risco para não confundir com O; no cartão infantil fica sem
  const all = textToPaths(ch, { height, x, y });
  const paths = ch === "0" ? all.slice(0, 1) : all;
  return roundCorners(union(...paths.map((p) => stroke(p.points, weight))), 1);
}

/** Cartão com a letra à esquerda e a palavra gravada embaixo. */
function card(d: Draft, i: number, ch: string, word: string): void {
  d.part("cartao", "Cartão", CARD[i % CARD.length]!, 0, rrect(0, 0, W, H, 16));
  d.part("letra", ch.length > 1 || /\d/.test(ch) ? "Número" : "Letra", INK[i % INK.length]!, 1, bubble(ch, 30, 46, 84, 22));
  const h = word.length > 10 ? 11 : 13;
  d.detail("cartao", "line", ...textToPaths(word, { height: h, x: W / 2, y: 10, align: "center" }));
}

/** Põe uma figura do banco dentro da caixa (x, y, w, h), centrada e sem deformar. */
export function place(d: Draft, fig: EvaFigure, box: [number, number, number, number], orderBase: number): void {
  const [bx, by, bw, bh] = box;
  const s = Math.min(bw / fig.width, bh / fig.height);
  const ox = bx + (bw - fig.width * s) / 2;
  const oy = by + (bh - fig.height * s) / 2;
  const tf = (paths: Path[]): Path[] => transformPaths(paths, ([x, y]) => [ox + x * s, oy + y * s] as Point);
  for (const p of fig.parts) d.part(`fig-${p.id}`, `${fig.name}: ${p.name}`, p.color, orderBase + p.order, tf(p.shape));
  for (const det of fig.details) d.detail(`fig-${det.part}`, det.mode, ...tf(det.paths));
}

const FIG_BOX: [number, number, number, number] = [104, 30, 86, 112];

/* ---------- figurinhas que o banco ainda não tem (H, K, Q, W, Y) ---------- */

function face(d: Draft, part: string, cx: number, cy: number, gap: number, r: number, order: number): void {
  cheeks(d, order, [cx - gap - r * 1.1, cy - r * 1.5], [cx + gap + r * 1.1, cy - r * 1.5], r * 0.85);
  d.detail(part, "fill", ...eye(cx - gap, cy, r), ...eye(cx + gap, cy, r));
  d.detail(part, "line", smile(cx, cy - r * 2, gap * 1.1, r * 0.6));
}

function hamburguer(): EvaFigure {
  const d = draft();
  d.part("pao-de-baixo", "Pão de baixo", "laranja", 0, rrect(6, 0, 108, 22, 10));
  d.part("carne", "Carne", "marrom-escuro", 1, rrect(2, 18, 116, 18, 9));
  d.part("queijo", "Queijo", "amarelo", 2, roundCorners(polygon([[0, 36], [120, 36], [112, 26], [92, 36], [70, 24], [48, 36], [24, 24]]), 1.5));
  d.part("alface", "Alface", "verde", 2, union(...[10, 30, 50, 70, 90, 110].map((x) => circle(x, 38, 9))));
  d.part("pao-de-cima", "Pão de cima", "laranja", 3, union(inter(ellipse(60, 40, 58, 46), rrect(0, 40, 120, 50, 0)), rrect(2, 38, 116, 8, 4)));
  d.part("gergelim", "Gergelim", "amarelo-claro", 4, union(...([[30, 68], [52, 78], [76, 76], [94, 64], [62, 64]] as Point[]).map(([x, y]) => ellipse(x, y, 4, 2.5))));
  face(d, "pao-de-cima", 60, 58, 12, 5.5, 4);
  return finish("hamburguer", "Hambúrguer", "Alfabeto", d);
}

function kiwi(): EvaFigure {
  const d = draft();
  d.part("casca", "Casca", "marrom", 0, circle(60, 60, 58));
  d.part("polpa", "Polpa", "verde", 1, circle(60, 60, 50));
  d.part("miolo", "Miolo", "verde-claro", 2, ellipse(60, 60, 20, 16));
  face(d, "miolo", 60, 60, 7, 3.6, 3);
  const seeds: Point[] = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * Math.PI;
    seeds.push([60 + 32 * Math.cos(a), 60 + 30 * Math.sin(a)]);
  }
  d.detail("polpa", "fill", ...seeds.flatMap(([x, y]) => ellipse(x, y, 2, 3.5, (Math.atan2(y - 60, x - 60) * 180) / Math.PI)));
  return finish("kiwi", "Kiwi", "Alfabeto", d);
}

function queijo(): EvaFigure {
  const d = draft();
  const wedge = roundCorners(union(polygon([[0, 0], [140, 0], [140, 60], [0, 30]]), polygon([[0, 30], [140, 60], [130, 80]])), 4);
  d.part("queijo", "Queijo", "amarelo", 0, wedge);
  d.part("furos", "Furinhos", "laranja", 1, inter(grow(wedge, -3), union(circle(112, 46, 8), circle(20, 12, 7), circle(128, 14, 6), circle(100, 66, 5))));
  face(d, "queijo", 64, 22, 12, 5.5, 2);
  return finish("queijo", "Queijo", "Alfabeto", d);
}

function waffle(): EvaFigure {
  const d = draft();
  const body = rrect(0, 0, 120, 110, 18);
  d.part("waffle", "Waffle", "laranja", 0, body);
  d.part("calda", "Calda", "marrom", 1, roundCorners(union(rrect(16, 70, 88, 32, 14), rrect(24, 56, 12, 20, 6), rrect(76, 50, 12, 26, 6)), 2));
  d.part("morango", "Morango", "vermelho", 2, union(circle(92, 100, 12), polygon([[82, 104], [102, 104], [92, 120]])));
  const grid: Path[] = [];
  for (const k of [24, 48, 72, 96]) grid.push(line([k, 4], [k, 106]), line([4, k], [116, k]));
  d.detail("waffle", "line", ...grid);
  face(d, "calda", 60, 86, 12, 5, 2);
  return finish("waffle", "Waffle", "Alfabeto", d);
}

function yakisoba(): EvaFigure {
  const d = draft();
  d.part("hashis", "Hashis", "marrom", 0, union(taper([[70, 60], [118, 150]], 6, 4), taper([[80, 60], [130, 144]], 6, 4)));
  d.part("macarrao", "Macarrão", "amarelo", 1, union(...[20, 40, 60, 80].map((x) => circle(x + 10, 92, 16))));
  const box = roundCorners(polygon([[10, 96], [110, 96], [96, 0], [24, 0]]), 6);
  d.part("caixinha", "Caixinha", "branco", 2, box);
  d.part("faixa", "Faixa", "vermelho", 3, inter(grow(box, -0.6), rrect(0, 70, 120, 12, 0)));
  d.part("legumes", "Legumes", "verde", 2, union(circle(30, 104, 6), circle(84, 108, 5)));
  face(d, "caixinha", 60, 40, 13, 6, 3);
  d.detail("macarrao", "line", ...[24, 44, 64, 84].map((x): Path => qcurve([x, 92], [x + 8, 104], [x + 16, 94])));
  return finish("yakisoba", "Yakisoba", "Alfabeto", d);
}

/* ---------- alfabeto ---------- */

/** Letra → [id da figura do banco ou figura nova, palavra gravada]. */
const LETTERS: [string, string, string][] = [
  ["A", "abelha", "ABELHA"],
  ["B", "banana", "BANANA"],
  ["C", "capivara", "CAPIVARA"],
  ["D", "dente", "DENTE"],
  ["E", "elefante", "ELEFANTE"],
  ["F", "foguete", "FOGUETE"],
  ["G", "girafa", "GIRAFA"],
  ["H", "hamburguer", "HAMBURGUER"],
  ["I", "iara", "IARA"],
  ["J", "joaninha", "JOANINHA"],
  ["K", "kiwi", "KIWI"],
  ["L", "leao", "LEAO"],
  ["M", "macaco", "MACACO"],
  ["N", "nuvem", "NUVEM"],
  ["O", "ovelha", "OVELHA"],
  ["P", "peixe", "PEIXE"],
  ["Q", "queijo", "QUEIJO"],
  ["R", "relogio", "RELOGIO"],
  ["S", "sol", "SOL"],
  ["T", "tartaruga", "TARTARUGA"],
  ["U", "uva", "UVA"],
  ["V", "vaca", "VACA"],
  ["W", "waffle", "WAFFLE"],
  ["X", "xilofone", "XILOFONE"],
  ["Y", "yakisoba", "YAKISOBA"],
  ["Z", "zebra", "ZEBRA"],
];

/* ---------- números ---------- */

const NUMBER_WORDS = ["ZERO", "UM", "DOIS", "TRES", "QUATRO", "CINCO", "SEIS", "SETE", "OITO", "NOVE"];

/** Florzinha de cinco pétalas. */
const flower = (cx: number, cy: number, r: number): Shape => union(circle(cx, cy, r * 0.6), ...[90, 162, 234, 306, 18].map((a) => circle(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180), r * 0.75)));

/** Figurinha para contar: estrela, coração, flor ou bolinha, conforme o número. */
function counter(n: number, x: number, y: number, r: number): Shape {
  switch (n % 4) {
    case 1:
      return roundCorners(star(x, y, r, r * 0.45), r * 0.08);
    case 2:
      return heart(x, y, r * 2);
    case 3:
      return flower(x, y, r * 0.62);
    default:
      return circle(x, y, r * 0.85);
  }
}

const COUNTER_COLORS = ["vermelho", "amarelo", "vermelho", "rosa", "azul"] as const;

function numberCard(n: number): EvaFigure {
  const d = draft();
  card(d, n + 2, String(n), NUMBER_WORDS[n]!);
  if (n === 0) {
    // zero: a cestinha vazia
    d.part("cestinha", "Cestinha vazia", "marrom", 2, union(roundCorners(polygon([[112, 80], [182, 80], [172, 40], [122, 40]]), 5), taper([[118, 80], [118, 96], [176, 96], [176, 80]], 5, 5)));
    face(d, "cestinha", 147, 62, 9, 4.5, 3);
  } else {
    const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const [bx, by, bw, bh] = FIG_BOX;
    const cw = bw / cols;
    const rh = Math.min(bh / rows, cw);
    const r = Math.min(cw, rh, 60) * 0.38;
    const top = by + bh / 2 + (rows * rh) / 2 - rh / 2;
    const items: Shape[] = [];
    for (let k = 0; k < n; k++) {
      const row = Math.floor(k / cols);
      const inRow = Math.min(cols, n - row * cols);
      const x = bx + bw / 2 + (k % cols - (inRow - 1) / 2) * cw;
      items.push(counter(n, x, top - row * rh, r));
    }
    d.part("figurinhas", `${n} para contar`, COUNTER_COLORS[n % 5]!, 2, union(...items));
  }
  return finish(`numero-${n}`, `Número ${n}`, "Números", d);
}

export function alfabetoFigures(bank: readonly EvaFigure[]): EvaFigure[] {
  const extra = [hamburguer(), kiwi(), queijo(), waffle(), yakisoba()];
  const byId = new Map([...bank, ...extra].map((f) => [f.id, f]));
  const letters = LETTERS.map(([ch, figId, word], i) => {
    const fig = byId.get(figId);
    if (!fig) throw new Error(`Figura ${figId} não existe no banco`);
    const d = draft();
    card(d, i, ch, word);
    place(d, fig, FIG_BOX, 2);
    return finish(`letra-${ch.toLowerCase()}`, `Letra ${ch}`, "Alfabeto" as EvaCategory, d);
  });
  const numbers = Array.from({ length: 10 }, (_, n) => numberCard(n));
  return [...letters, ...numbers];
}
