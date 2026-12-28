import { boundsOfPaths, nestingDepth, pointInPolygon, transformPaths } from "../geometry.js";
import { layoutSheets, type PanelPart, type PlacedPart } from "../panels.js";
import type { Path, Point } from "../types.js";
import { union } from "./geom.js";
import { evaColor, type EvaColor, type EvaFigure, type EvaPart } from "./types.js";

/** Mudanças feitas no modo de edição, por parte. */
export interface EvaPartEdit {
  /** Outra cor de EVA. */
  color?: string;
  /** Não cortar (a pessoa pinta ou não usa). */
  skip?: boolean;
  /** Vira uma peça só com esta outra parte (fica com a cor e a ordem dela). */
  mergeInto?: string;
}

/** Uma figura do painel: tamanho, quantidade e edições. */
export interface EvaItem {
  figure: EvaFigure;
  /** Tamanho final do lado maior da figura, mm (altura ou largura, a que for maior). */
  size: number;
  quantity: number;
  edits?: Readonly<Record<string, EvaPartEdit>>;
}

/** Aplica as edições: cores trocadas, partes juntadas e partes que não serão cortadas. */
export function applyEdits(fig: EvaFigure, edits: Readonly<Record<string, EvaPartEdit>> = {}): EvaFigure {
  const ids = new Set(fig.parts.map((p) => p.id));
  // destino final de cada parte (segue juntadas em cadeia; ciclo ou destino ausente = fica sozinha)
  const target = (id: string): string => {
    let cur = id;
    const seen = new Set<string>();
    for (;;) {
      const next = edits[cur]?.mergeInto;
      if (!next || !ids.has(next) || seen.has(next) || next === cur) return cur;
      seen.add(cur);
      cur = next;
    }
  };
  const groups = new Map<string, EvaPart[]>();
  for (const p of fig.parts) groups.set(target(p.id), [...(groups.get(target(p.id)) ?? []), p]);
  const parts: EvaPart[] = [];
  for (const [id, members] of groups) {
    if (edits[id]?.skip) continue;
    const base = fig.parts.find((p) => p.id === id)!;
    parts.push({
      ...base,
      color: edits[id]?.color ?? base.color,
      shape: members.length > 1 ? union(...members.map((m) => m.shape)) : base.shape,
    });
  }
  const kept = new Set(parts.map((p) => p.id));
  const details = fig.details.map((d) => ({ ...d, part: target(d.part) })).filter((d) => kept.has(d.part));
  return { ...fig, parts, details };
}

/** A figura com o lado maior medindo `size` mm (o outro na mesma proporção). */
export function scaleFigure(fig: EvaFigure, size: number): EvaFigure {
  const k = size / Math.max(fig.width, fig.height);
  const s = (paths: Path[]): Path[] => transformPaths(paths, ([x, y]) => [x * k, y * k] as Point);
  return {
    ...fig,
    width: fig.width * k,
    height: fig.height * k,
    parts: fig.parts.map((p) => ({ ...p, shape: s(p.shape) })),
    details: fig.details.map((d) => ({ ...d, paths: s(d.paths) })),
  };
}

/** Número de cada peça na folha de montagem: na ordem de colagem. */
export function partNumbers(fig: EvaFigure): Map<string, number> {
  const sorted = fig.parts.map((p, i) => ({ p, i })).sort((a, b) => a.p.order - b.p.order || a.i - b.i);
  return new Map(sorted.map(({ p }, k) => [p.id, k + 1]));
}

/** Separa uma parte em peças soltas (ex.: os dois braços), cada uma com os seus furos. */
function splitPieces(shape: Path[]): Path[][] {
  const closed = shape.filter((p) => p.closed && p.points.length >= 3);
  const depth = nestingDepth(closed);
  const outers = closed.map((p, i) => ({ p, i })).filter(({ i }) => depth[i]! % 2 === 0);
  const pieces = outers.map(({ p }) => [p]);
  closed.forEach((hole, i) => {
    if (depth[i]! % 2 === 0) return;
    const probe = hole.points[0]!;
    const k = outers.findIndex(({ p, i: j }) => depth[j] === depth[i]! - 1 && pointInPolygon(probe, p.points));
    if (k >= 0) pieces[k]!.push(hole);
  });
  return pieces;
}

/** Detalhes que ficam dentro desta peça (pelo primeiro ponto de cada caminho). */
function detailsInside(piece: Path[], paths: Path[]): Path[] {
  const outer = piece[0]!;
  return paths.filter((d) => d.points.length > 0 && pointInPolygon(d.points[0]!, outer.points));
}

export interface EvaPiece extends PanelPart {
  color: string;
}

/** Todas as peças do painel, já no tamanho final, com os detalhes gravados de cada uma. */
export function evaPieces(items: readonly EvaItem[]): EvaPiece[] {
  const out: EvaPiece[] = [];
  for (const item of items) {
    const fig = scaleFigure(applyEdits(item.figure, item.edits), item.size);
    const nums = partNumbers(fig);
    for (let q = 1; q <= item.quantity; q++) {
      const label = item.quantity > 1 ? `${fig.name} ${q}` : fig.name;
      for (const part of fig.parts) {
        const lines = fig.details.filter((d) => d.part === part.id && d.mode === "line").flatMap((d) => d.paths);
        const fills = fig.details.filter((d) => d.part === part.id && d.mode === "fill").flatMap((d) => d.paths);
        const pieces = splitPieces(part.shape);
        pieces.forEach((piece, k) => {
          out.push({
            name: `${label} · ${nums.get(part.id)}. ${part.name}${pieces.length > 1 ? ` (${k + 1})` : ""}`,
            color: part.color,
            cut: piece,
            engrave: detailsInside(piece, lines),
            fill: detailsInside(piece, fills),
          });
        });
      }
    }
  }
  return out;
}

export interface EvaColorSheets {
  color: EvaColor;
  /** Folhas de EVA desta cor (cada uma do tamanho da mesa). */
  sheets: PlacedPart[][];
  pieces: number;
  /** Peças maiores que a folha (ficam de fora). */
  tooBig: string[];
}

/** Folhas de corte por cor: as peças de cada cor de EVA distribuídas em folhas do tamanho da mesa. */
export function evaCutSheets(items: readonly EvaItem[], area: { x: number; y: number }, margin = 6, gap = 4): EvaColorSheets[] {
  const byColor = new Map<string, EvaPiece[]>();
  for (const p of evaPieces(items)) byColor.set(p.color, [...(byColor.get(p.color) ?? []), p]);
  const out: EvaColorSheets[] = [];
  for (const [color, pieces] of byColor) {
    // maiores primeiro: as fileiras ficam mais cheias
    const sorted = [...pieces].sort((a, b) => height(b) - height(a));
    const { sheets, tooBig } = layoutSheets(sorted, area, margin, gap);
    out.push({ color: evaColor(color), sheets, pieces: pieces.length, tooBig });
  }
  return out.sort((a, b) => a.color.name.localeCompare(b.color.name, "pt-BR"));
}

function height(p: PanelPart): number {
  const b = boundsOfPaths(p.cut)!;
  return b.maxY - b.minY;
}
