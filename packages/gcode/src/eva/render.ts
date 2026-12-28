import { boundsOfPaths, pointInPolygon } from "../geometry.js";
import { diff } from "./geom.js";
import type { Path } from "../types.js";
import { evaColor, type EvaFigure, type EvaPart } from "./types.js";

/** Desenho da figura em SVG (texto puro, sem DOM): montada (como fica no painel) ou com as partes separadas. */

export interface RenderOptions {
  /** Cor de cada parte (padrão: a da figura). */
  colorOf?: (part: EvaPart) => string;
  /** Partes que não entram (não serão cortadas). */
  skip?: ReadonlySet<string>;
  /** Número da peça, para a folha de montagem. */
  numbers?: ReadonlyMap<string, number>;
  /** Largura em pixels do SVG (padrão: em mm). */
  widthPx?: number;
  /** Parte destacada (modo de edição). */
  highlight?: string;
}

const f = (n: number): string => (Math.round(n * 100) / 100).toString();

/** Caminho SVG (Y para baixo) a partir de caminhos em mm com Y para cima. */
export function svgPathData(paths: readonly Path[], height: number, dx = 0, dy = 0): string {
  return paths
    .filter((p) => p.points.length >= 2)
    .map((p) => `M${p.points.map(([x, y]) => `${f(x + dx)} ${f(height - (y + dy))}`).join("L")}${p.closed ? "Z" : ""}`)
    .join("");
}

function detailMarkup(fig: EvaFigure, partIds: ReadonlySet<string>, H: number, dx = 0, dy = 0, scaleStroke = 1): string {
  return fig.details
    .filter((d) => partIds.has(d.part))
    .map((d) =>
      d.mode === "fill"
        ? `<path d="${svgPathData(d.paths, H, dx, dy)}" fill="#3a2a22" fill-rule="evenodd"/>`
        : `<path d="${svgPathData(d.paths, H, dx, dy)}" fill="none" stroke="#3a2a22" stroke-width="${f(1.6 * scaleStroke)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    )
    .join("");
}

/**
 * Onde pôr o número da peça: no pedaço visível depois de montada (sem o que as partes
 * de cima cobrem), no ponto mais longe das bordas (busca em grade, suficiente para etiqueta).
 */
function labelPoint(part: EvaPart, above: readonly EvaPart[]): [number, number] {
  const visible = above.length ? diff(part.shape, ...above.map((p) => p.shape)) : part.shape;
  const rings = (visible.length ? visible : part.shape).filter((r) => r.points.length >= 3);
  const b = boundsOfPaths(rings)!;
  const segs = rings.flatMap((r) => r.points.slice(1).map((q, i) => [r.points[i]!, q] as const));
  const inside = (x: number, y: number): boolean => rings.reduce((n, r) => n + (pointInPolygon([x, y], r.points) ? 1 : 0), 0) % 2 === 1;
  const clearance = (x: number, y: number): number => {
    let best = Infinity;
    for (const [a, c] of segs) {
      const dx = c[0] - a[0];
      const dy = c[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      best = Math.min(best, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy));
    }
    return best;
  };
  let pick: [number, number] = [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2];
  let score = -1;
  const n = 24;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const x = b.minX + ((b.maxX - b.minX) * i) / n;
      const y = b.minY + ((b.maxY - b.minY) * j) / n;
      if (!inside(x, y)) continue;
      const c = clearance(x, y);
      if (c > score) [score, pick] = [c, [x, y]];
    }
  return pick;
}

/** Figura montada: partes em ordem de colagem, detalhes gravados por cima. */
export function figureSvg(fig: EvaFigure, o: RenderOptions = {}): string {
  const pad = 4;
  const W = fig.width + 2 * pad;
  const H = fig.height + 2 * pad;
  const parts = fig.parts.filter((p) => !o.skip?.has(p.id)).sort((a, b) => a.order - b.order);
  // cada parte com os seus detalhes logo em seguida: as partes de cima cobrem o que fica embaixo
  const body = parts
    .map((p) => {
      const hex = evaColor(o.colorOf?.(p) ?? p.color).hex;
      const hl = o.highlight === p.id;
      return (
        `<path data-part="${p.id}" d="${svgPathData(p.shape, H, pad, pad)}" fill="${hex}" fill-rule="evenodd" stroke="${hl ? "#ff3d7f" : "#00000055"}" stroke-width="${hl ? 1.6 : 0.6}"/>` +
        detailMarkup(fig, new Set([p.id]), H, pad, pad)
      );
    })
    .join("");
  const nums = o.numbers
    ? parts
        .filter((p) => o.numbers!.has(p.id))
        .map((p) => {
          const [x, y] = labelPoint(p, parts.filter((q) => q.order > p.order));
          return `<g font-family="sans-serif" font-weight="700" font-size="7" text-anchor="middle"><circle cx="${f(x + pad)}" cy="${f(H - y - pad)}" r="5" fill="#fff" stroke="#222" stroke-width="0.6"/><text x="${f(x + pad)}" y="${f(H - y - pad + 2.5)}">${o.numbers!.get(p.id)}</text></g>`;
        })
        .join("")
    : "";
  const size = o.widthPx ? ` width="${o.widthPx}" height="${f((o.widthPx * H) / W)}"` : ` width="${f(W)}mm" height="${f(H)}mm"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}"${size}>${body}${nums}</svg>`;
}

/** Partes separadas, lado a lado, cada uma com o nome e a cor (modo de edição). */
export function explodedSvg(fig: EvaFigure, o: RenderOptions = {}): string {
  const parts = fig.parts.filter((p) => !o.skip?.has(p.id)).sort((a, b) => a.order - b.order);
  const gap = 10;
  const label = 10;
  const maxRow = Math.max(fig.width * 2.6, 280);
  // células em coordenadas do SVG (Y para baixo): canto de cima à esquerda de cada parte
  const cells: Array<{ p: EvaPart; x: number; y: number; w: number; h: number; minX: number; maxY: number }> = [];
  let x = gap;
  let y = gap;
  let rowH = 0;
  for (const p of parts) {
    const b = boundsOfPaths(p.shape)!;
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    const cw = Math.max(w, 34);
    if (x > gap && x + cw > maxRow) {
      x = gap;
      y += rowH + label + gap;
      rowH = 0;
    }
    cells.push({ p, x: x + (cw - w) / 2, y, w, h, minX: b.minX, maxY: b.maxY });
    x += cw + gap;
    rowH = Math.max(rowH, h);
  }
  const W = Math.max(...cells.map((c) => c.x + c.w + gap), 80);
  const H = y + rowH + label + gap;
  const body = cells
    .map(({ p, x: cx, y: cy, w, h, minX, maxY }) => {
      const hex = evaColor(o.colorOf?.(p) ?? p.color).hex;
      const hl = o.highlight === p.id;
      // svgPathData faz H − (y + dy): com dy = H − maxY − cy, o topo da parte cai em cy
      const dx = cx - minX;
      const dy = H - maxY - cy;
      const own = { ...fig, details: fig.details.filter((d) => d.part === p.id) };
      return (
        `<g data-part="${p.id}" style="cursor:pointer"><path d="${svgPathData(p.shape, H, dx, dy)}" fill="${hex}" fill-rule="evenodd" stroke="${hl ? "#ff3d7f" : "#00000066"}" stroke-width="${hl ? 1.8 : 0.6}"/>` +
        detailMarkup(own, new Set([p.id]), H, dx, dy) +
        `<text x="${f(cx + w / 2)}" y="${f(cy + h + label - 2)}" font-family="sans-serif" font-size="7" text-anchor="middle" fill="#333">${o.numbers?.has(p.id) ? `${o.numbers.get(p.id)}. ` : ""}${p.name}</text></g>`
      );
    })
    .join("");
  const size = o.widthPx ? ` width="${o.widthPx}" height="${f((o.widthPx * H) / W)}"` : ` width="${f(W)}mm" height="${f(H)}mm"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}"${size}>${body}</svg>`;
}
