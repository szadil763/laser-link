import { describe, expect, it } from "vitest";
import { applyEdits, boundsOfPaths, evaCutSheets, evaFigures, evaPieces, partNumbers, pointInPolygon, scaleFigure, type EvaItem } from "../src/index.js";

const figs = evaFigures();
const fig = (id: string) => figs.find((f) => f.id === id)!;
const area = { x: 300, y: 400 };

describe("figuras de EVA", () => {
  it("as figuras têm partes fechadas e detalhes ligados a partes que existem", () => {
    expect(figs).toHaveLength(245);
    expect(new Set(figs.map((f) => f.id)).size).toBe(245);
    const per = (c: string) => figs.filter((f) => f.category === c).map((f) => f.id);
    expect(per("Fundo do mar")).toEqual(["peixe", "polvo", "caranguejo", "baleia", "golfinho", "estrela-do-mar", "cavalo-marinho", "tartaruga", "agua-viva", "concha", "alga"]);
    expect(per("Escola")).toEqual(["lapis", "livro", "mochila", "maca", "relogio", "ursinha-mochila", "ursinho-mochila"]);
    expect(per("Fazenda")).toEqual(["vaca", "porco", "galinha", "ovelha", "pintinho"]);
    expect(per("Selva")).toEqual(["leao", "macaco", "elefante", "girafa", "zebra"]);
    expect(per("Espaço")).toEqual(["astronauta", "foguete", "planeta", "alienigena", "disco-voador"]);
    expect(per("Emojis")).toHaveLength(8);
    expect(per("Páscoa")).toEqual(["coelho", "ovo-decorado", "ovo-chocolate", "cenoura", "cesta-de-ovos"]);
    expect(per("Dia das Mães")).toEqual(["coracao-laco", "tulipa", "vaso-de-flores", "mamae-e-filho", "envelope-coracao", "borboleta"]);
    expect(per("Dia dos Pais")).toEqual(["gravata", "camisa-gravata", "papai-e-filho", "trofeu", "caneca", "bigode-oculos"]);
    expect(per("Halloween")).toEqual(["abobora", "fantasma", "morcego", "gato-preto", "chapeu-de-bruxa", "caldeirao", "bala"]);
    expect(per("Super-heróis")).toEqual(["super-heroina", "super-heroi"]);
    expect(per("Formas geométricas")).toEqual(["forma-circulo", "forma-quadrado", "forma-triangulo", "forma-retangulo", "forma-losango", "forma-oval", "forma-hexagono", "forma-pentagono"]);
    expect(per("Cores")).toEqual(["vermelho", "laranja", "amarelo", "verde", "azul", "roxo", "rosa", "marrom", "preto", "branco", "cinza"].map((c) => `cor-${c}`));
    expect(per("Alfabeto")).toEqual([..."abcdefghijklmnopqrstuvwxyz"].map((c) => `letra-${c}`));
    expect(per("Números")).toEqual([..."0123456789"].map((n) => `numero-${n}`));
    expect(per("Casa e móveis")).toEqual(["casinha", "cama", "sofa", "mesa-e-cadeira", "abajur", "geladeira"]);
    expect(per("Estações do ano")).toEqual(["arvore-primavera", "arvore-verao", "arvore-outono", "arvore-inverno", "guarda-chuva", "guarda-sol"]);
    expect(per("Higiene")).toEqual(["sabonete", "pasta-de-dente", "toalha", "chuveiro", "xampu", "pente"]);
    expect(per("Meios de comunicação")).toEqual(["celular", "telefone", "radio", "televisao", "computador", "jornal"]);
    expect(per("Corpo humano")).toEqual(["olho", "orelha", "nariz", "boca", "mao", "pe", "dente"]);
    expect(per("Sentimentos")).toEqual(["sentimento-feliz", "sentimento-triste", "sentimento-bravo", "sentimento-medo", "sentimento-surpreso", "sentimento-envergonhado", "sentimento-calmo"]);
    expect(per("Dinossauros")).toEqual(["tiranossauro", "triceratops", "pescocudo", "estegossauro", "pterossauro", "filhote-no-ovo"]);
    expect(per("Insetos e jardim")).toEqual(["joaninha", "formiga", "lagarta", "caracol", "libelula", "vaga-lume"]);
    expect(per("Instrumentos musicais")).toEqual(["violao", "tambor", "teclado", "xilofone", "pandeiro", "maracas"]);
    expect(per("Esportes")).toEqual(["bola-futebol", "bola-basquete", "bola-volei", "raquete", "medalha", "skate"]);
    expect(per("Frutas e legumes")).toEqual(["morango", "melancia", "abacaxi", "banana", "caju", "uva", "laranja", "pera", "tomate", "brocolis", "berinjela", "pimentao"]);
    expect(per("Profissões")).toEqual(["medica", "bombeiro", "policial", "professora", "cozinheiro", "construtor"]);
    expect(per("Transportes")).toEqual(["carro", "onibus-escolar", "aviao", "barco", "trem", "bicicleta"]);
    expect(per("Folclore")).toEqual(["saci", "curupira", "iara", "boto", "boitata", "mula-sem-cabeca", "lobisomem"]);
    expect(per("Aniversário")).toEqual(["bolo", "baloes", "chapeu-de-festa", "cupcake", "pirulito"]);
    expect(per("Natal")).toEqual(["papai-noel", "arvore-de-natal", "boneco-de-neve", "rena", "presente", "sino", "bengala-doce", "gorro"]);
    expect(per("Festa junina")).toEqual(["bandeirinhas", "balao-junino", "fogueira", "chapeu-de-palha", "milho", "pipoca", "menino-caipira", "menina-caipira"]);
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

describe("formas", () => {
  it("traço que afina não abre buracos nas curvas fechadas nem ao juntar com outras formas", async () => {
    const { taper, union, circle, cubic, polygon } = await import("../src/eva/geom.js");
    const { signedArea } = await import("../src/geometry.js");
    const curl = [...cubic([0, 0], [-10, -40], [40, -60], [36, -30]), ...cubic([36, -30], [34, -14], [14, -16], [18, -28]).slice(1)];
    const t = union(taper(curl, 24, 8), circle(0, 0, 14), polygon([[0, 0], [-30, 10], [-30, -10]]));
    const outer = t.filter((r) => signedArea(r.points) > 0);
    const holes = t.filter((r) => signedArea(r.points) < 0);
    expect(outer).toHaveLength(1); // uma peça só
    // o único furo é o "olho" do caracol, de verdade; nenhuma fresta minúscula entre os pedaços
    expect(holes.every((h) => -signedArea(h.points) > 20)).toBe(true);
    // e em todas as figuras do banco também não há frestas
    for (const f of figs) for (const p of f.parts) for (const r of p.shape) expect(Math.abs(signedArea(r.points))).toBeGreaterThan(2);
  });
});
