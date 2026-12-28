import { describe, expect, it } from "vitest";
import { applyEdits, boundsOfPaths, evaCutSheets, evaFigures, evaPieces, partNumbers, pointInPolygon, scaleFigure, type EvaItem } from "../src/index.js";

const figs = evaFigures();
const fig = (id: string) => figs.find((f) => f.id === id)!;
const area = { x: 300, y: 400 };

describe("figuras de EVA", () => {
  it("as 10 figuras têm partes fechadas e detalhes ligados a partes que existem", () => {
    expect(figs.map((f) => f.id)).toEqual(["sol", "nuvem", "estrela", "lua", "abelha", "capivara", "sorvete", "peixe", "menino", "menina"]);
    for (const f of figs) {
      const ids = new Set(f.parts.map((p) => p.id));
      expect(ids.size).toBe(f.parts.length);
      for (const p of f.parts) {
        expect(p.shape.length).toBeGreaterThan(0);
        expect(p.shape.every((s) => s.closed)).toBe(true);
      }
      for (const d of f.details) expect(ids.has(d.part)).toBe(true);
      const b = boundsOfPaths(f.parts.flatMap((p) => p.shape))!;
      expect(b.minX).toBeGreaterThanOrEqual(-0.01);
      expect(b.minY).toBeGreaterThanOrEqual(-0.01);
    }
  });

  it("muda o tamanho pelo lado maior", () => {
    const alta = scaleFigure(fig("menino"), 200);
    expect(alta.height).toBeCloseTo(200, 5);
    const larga = scaleFigure(fig("nuvem"), 200);
    expect(larga.width).toBeCloseTo(200, 5);
    const b = boundsOfPaths(larga.parts.flatMap((p) => p.shape))!;
    expect(b.maxX - b.minX).toBeCloseTo(200, 0);
  });

  it("edições: troca a cor, junta partes e deixa de cortar", () => {
    const e = applyEdits(fig("menino"), { camiseta: { color: "verde" }, orelhas: { mergeInto: "cabeca" }, bochechas: { skip: true } });
    expect(e.parts.find((p) => p.id === "camiseta")!.color).toBe("verde");
    expect(e.parts.some((p) => p.id === "orelhas")).toBe(false);
    expect(e.parts.some((p) => p.id === "bochechas")).toBe(false);
    const head = e.parts.find((p) => p.id === "cabeca")!;
    expect(boundsOfPaths(head.shape)!.maxX - boundsOfPaths(head.shape)!.minX).toBeGreaterThan(boundsOfPaths(fig("menino").parts.find((p) => p.id === "cabeca")!.shape)!.maxX - 70);
    // juntada em ciclo não some com nada
    const c = applyEdits(fig("sol"), { raios: { mergeInto: "rosto" }, rosto: { mergeInto: "raios" } });
    expect(c.parts.length).toBeGreaterThanOrEqual(2);
  });

  it("numera as peças na ordem de colagem", () => {
    const n = partNumbers(fig("sol"));
    expect([n.get("raios"), n.get("rosto"), n.get("bochechas")]).toEqual([1, 2, 3]);
  });

  it("peças soltas da mesma parte viram peças separadas, cada uma com os seus detalhes", () => {
    const pieces = evaPieces([{ figure: fig("sol"), size: 150, quantity: 1 }]);
    expect(pieces.filter((p) => p.name.includes("Bochechas"))).toHaveLength(2);
    const rosto = pieces.find((p) => p.name.includes("Rosto"))!;
    expect(rosto.fill.length).toBeGreaterThan(0); // pupilas
    expect(rosto.engrave.length).toBe(1); // sorriso
    for (const d of [...rosto.fill, ...rosto.engrave]) expect(pointInPolygon(d.points[0]!, rosto.cut[0]!.points)).toBe(true);
  });

  it("folhas por cor: tudo cabe em folhas de 30 × 40 cm, sem peça fora da folha", () => {
    const items: EvaItem[] = figs.map((f) => ({ figure: f, size: 200, quantity: 1 }));
    const sets = evaCutSheets(items, area);
    const colors = new Set(figs.flatMap((f) => f.parts.map((p) => p.color)));
    expect(sets.map((s) => s.color.id).sort()).toEqual([...colors].sort());
    for (const s of sets) {
      expect(s.tooBig).toEqual([]);
      for (const sheet of s.sheets)
        for (const { part, dx, dy } of sheet) {
          const b = boundsOfPaths(part.cut)!;
          expect(b.minX + dx).toBeGreaterThanOrEqual(0);
          expect(b.minY + dy).toBeGreaterThanOrEqual(0);
          expect(b.maxX + dx).toBeLessThanOrEqual(300);
          expect(b.maxY + dy).toBeLessThanOrEqual(400);
        }
    }
    const total = sets.reduce((a, s) => a + s.pieces, 0);
    expect(total).toBe(evaPieces(items).length);
  });

  it("peça maior que a folha fica de fora e é avisada", () => {
    const sets = evaCutSheets([{ figure: fig("menino"), size: 1000, quantity: 1 }], area);
    expect(sets.some((s) => s.tooBig.length > 0)).toBe(true);
  });
});
