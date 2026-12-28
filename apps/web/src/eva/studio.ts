import {
  EVA_COLORS,
  applyEdits,
  assemblyHtml,
  evaColor,
  evaCutSheets,
  evaFigures,
  explodedSvg,
  figureSvg,
  partNumbers,
  scaleFigure,
  type EvaColorSheets,
  type EvaFigure,
  type EvaItem,
  type EvaPartEdit,
  type PlacedPart,
} from "@laserlink/gcode";

/**
 * Painel de EVA: banco de figuras em partes, visualização montada, edição das partes
 * (cor, juntar, não cortar), lista do painel e folhas de corte por cor de EVA.
 */
export interface EvaHost {
  /** Folha de EVA = área útil da mesa. */
  area(): { x: number; y: number };
  /** Põe uma folha de corte na mesa (fecha a janela). */
  loadSheet(title: string, placed: PlacedPart[]): void;
  toast(text: string): void;
}

interface SavedItem {
  id: string;
  size: number;
  quantity: number;
  edits: Record<string, EvaPartEdit>;
}

const STORAGE = "laserlink.eva.painel";
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const cm = (mm: number): string => (mm / 10).toFixed(1).replace(".", ",").replace(",0", "");

export class EvaStudio {
  private readonly figures: EvaFigure[] = evaFigures();
  private current: EvaFigure;
  private edits: Record<string, EvaPartEdit> = {};
  private selectedPart: string | null = null;
  private mode: "view" | "edit" | "panel" = "view";
  private items: EvaItem[] = [];
  private bound = false;

  constructor(private readonly host: EvaHost) {
    this.current = this.figures[0]!;
    this.items = this.loadItems();
  }

  open(): void {
    if (!this.bound) this.bind();
    this.renderGallery();
    this.renderAll();
    $<HTMLDialogElement>("dlg-eva").showModal();
  }

  // ---------- estado salvo (só neste navegador) ----------

  private loadItems(): EvaItem[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) ?? "[]") as SavedItem[];
      return raw.flatMap((r) => {
        const figure = this.figures.find((f) => f.id === r.id);
        return figure ? [{ figure, size: r.size, quantity: r.quantity, edits: r.edits ?? {} }] : [];
      });
    } catch {
      return [];
    }
  }

  private saveItems(): void {
    try {
      const raw: SavedItem[] = this.items.map((i) => ({ id: i.figure.id, size: i.size, quantity: i.quantity, edits: { ...(i.edits ?? {}) } }));
      localStorage.setItem(STORAGE, JSON.stringify(raw));
    } catch {
      /* sem armazenamento: o painel só some ao recarregar */
    }
  }

  // ---------- tela ----------

  private sizeMm(): number {
    return Math.max(30, Math.min(1000, Number($<HTMLInputElement>("ev-size").value) * 10 || 200));
  }

  private renderGallery(): void {
    const cat = $<HTMLSelectElement>("ev-cat").value;
    $("ev-thumbs").innerHTML = this.figures
      .filter((f) => !cat || f.category === cat)
      .map(
        (f) =>
          `<button type="button" class="ev-thumb" data-fig="${f.id}" aria-pressed="${f.id === this.current.id}" title="${esc(f.name)}">${figureSvg(f, { widthPx: 84 })}<span>${esc(f.name)}</span></button>`,
      )
      .join("");
  }

  private colorOf = (p: { id: string; color: string }): string => this.edits[p.id]?.color ?? p.color;

  private renderAll(): void {
    for (const b of $("ev-mode").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.v === this.mode));
    const preview = $("ev-preview");
    const fig = this.current;
    const skip = new Set(Object.entries(this.edits).filter(([, e]) => e.skip).map(([id]) => id));
    const nums = partNumbers(fig);
    if (this.mode === "panel") {
      preview.innerHTML = this.items.length
        ? `<div class="ev-panel-view">${this.items
            .map((it) => {
              const f = scaleFigure(applyEdits(it.figure, it.edits), it.size);
              // escala real entre as figuras: 1 mm = 1,4 px
              return `<div>${figureSvg(f, { widthPx: Math.max(40, Math.round((f.width + 8) * 1.4)) })}<small>${esc(f.name)}${it.quantity > 1 ? ` ×${it.quantity}` : ""}</small></div>`;
            })
            .join("")}</div>`
        : `<p class="note">O painel está vazio. Escolha uma figura e clique em <b>Adicionar ao painel</b>.</p>`;
    } else if (this.mode === "edit") {
      preview.innerHTML = explodedSvg(fig, { colorOf: this.colorOf, skip, numbers: nums, highlight: this.selectedPart ?? undefined, widthPx: 460 });
    } else {
      preview.innerHTML = figureSvg(applyEdits(fig, this.edits), { widthPx: 300 });
    }
    const scaled = scaleFigure(fig, this.sizeMm());
    $("ev-dims").textContent = `${esc(fig.name)}: ${cm(scaled.width)} × ${cm(scaled.height)} cm`;
    $("ev-parts").hidden = this.mode !== "edit";
    if (this.mode === "edit") this.renderParts(nums);
    this.renderItems();
    this.renderSheets();
  }

  private renderParts(nums: Map<string, number>): void {
    const fig = this.current;
    const opts = (sel: string): string => EVA_COLORS.map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)}</option>`).join("");
    const rows = [...fig.parts]
      .sort((a, b) => nums.get(a.id)! - nums.get(b.id)!)
      .map((p) => {
        const e = this.edits[p.id] ?? {};
        const merge = fig.parts
          .filter((q) => q.id !== p.id)
          .map((q) => `<option value="${q.id}" ${e.mergeInto === q.id ? "selected" : ""}>${nums.get(q.id)}. ${esc(q.name)}</option>`)
          .join("");
        return `<tr data-part="${p.id}" class="${this.selectedPart === p.id ? "sel" : ""}">
          <td>${nums.get(p.id)}</td><td>${esc(p.name)}</td>
          <td><span class="sw" style="background:${evaColor(this.colorOf(p)).hex}"></span><select data-k="color" aria-label="Cor do EVA de ${esc(p.name)}">${opts(this.colorOf(p))}</select></td>
          <td><select data-k="merge" aria-label="Juntar ${esc(p.name)} com outra parte"><option value="">Peça separada</option>${merge}</select></td>
          <td><label class="check"><input type="checkbox" data-k="cut" ${e.skip ? "" : "checked"}> Cortar</label></td></tr>`;
      })
      .join("");
    $("ev-parts").innerHTML = `<table class="ev-table"><thead><tr><th>Nº</th><th>Parte</th><th>Cor do EVA</th><th>Juntar com</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      <p class="note">Toque numa parte do desenho para achá-la na lista. "Juntar com" faz as duas partes virarem uma peça só, na cor da outra.</p>`;
  }

  private renderItems(): void {
    const ul = $("ev-items");
    ul.innerHTML = this.items.length
      ? this.items
          .map((it, i) => {
            const f = scaleFigure(it.figure, it.size);
            const changed = Object.keys(it.edits ?? {}).length;
            return `<li><span>${esc(it.figure.name)} · ${cm(f.width)} × ${cm(f.height)} cm${it.quantity > 1 ? ` · ${it.quantity} un.` : ""}${changed ? ` · ${changed} ajuste(s)` : ""}</span><button type="button" data-remove="${i}" class="icon-btn" aria-label="Tirar ${esc(it.figure.name)} do painel">✕</button></li>`;
          })
          .join("")
      : `<li class="note">Nenhuma figura ainda.</li>`;
  }

  private sheets(): EvaColorSheets[] {
    return this.items.length ? evaCutSheets(this.items, this.host.area()) : [];
  }

  private renderSheets(): void {
    const area = this.host.area();
    const sets = this.sheets();
    $("ev-sheets-title").textContent = `Folhas de corte (${cm(area.x)} × ${cm(area.y)} cm)`;
    $<HTMLButtonElement>("ev-assembly").disabled = !sets.length;
    $("ev-sheets").innerHTML = sets.length
      ? sets
          .map(
            (s) =>
              `<div class="ev-sheet"><span class="sw" style="background:${s.color.hex}"></span><b>${esc(s.color.name)}</b> <small>${s.pieces} peça(s)</small>
              <div class="row">${s.sheets.map((_, i) => `<button type="button" data-color="${s.color.id}" data-sheet="${i}">Folha ${i + 1} na mesa</button>`).join("")}</div>
              ${s.tooBig.length ? `<p class="warnbox">Não cabem na folha: ${esc(s.tooBig.slice(0, 3).join(", "))}${s.tooBig.length > 3 ? "…" : ""}. Diminua o tamanho.</p>` : ""}</div>`,
          )
          .join("")
      : `<p class="note">Adicione figuras ao painel para ver as folhas de EVA de cada cor.</p>`;
  }

  // ---------- eventos ----------

  private bind(): void {
    this.bound = true;
    // categorias na ordem em que aparecem no banco de figuras
    const cats = [...new Set(this.figures.map((f) => f.category))];
    $<HTMLSelectElement>("ev-cat").append(...cats.map((c) => Object.assign(document.createElement("option"), { value: c, textContent: c })));
    $<HTMLSelectElement>("ev-cat").addEventListener("change", () => this.renderGallery());
    $("ev-thumbs").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-fig]");
      const fig = btn && this.figures.find((f) => f.id === btn.dataset.fig);
      if (!fig) return;
      this.current = fig;
      this.edits = {};
      this.selectedPart = null;
      if (this.mode === "panel") this.mode = "view";
      this.renderGallery();
      this.renderAll();
    });
    $("ev-mode").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-v]");
      if (!btn) return;
      this.mode = btn.dataset.v as "view" | "edit" | "panel";
      this.renderAll();
    });
    $("ev-preview").addEventListener("click", (e) => {
      const g = (e.target as Element).closest("[data-part]");
      if (!g || this.mode !== "edit") return;
      this.selectedPart = g.getAttribute("data-part");
      this.renderAll();
      $("ev-parts").querySelector("tr.sel")?.scrollIntoView({ block: "nearest" });
    });
    $("ev-parts").addEventListener("change", (e) => {
      const t = e.target as HTMLInputElement | HTMLSelectElement;
      const id = t.closest("tr")?.dataset.part;
      if (!id) return;
      const cur: EvaPartEdit = { ...(this.edits[id] ?? {}) };
      if (t.dataset.k === "color") cur.color = t.value;
      if (t.dataset.k === "merge") {
        if (t.value) cur.mergeInto = t.value;
        else delete cur.mergeInto;
      }
      if (t.dataset.k === "cut") {
        if ((t as HTMLInputElement).checked) delete cur.skip;
        else cur.skip = true;
      }
      // cor igual à original não é ajuste
      const orig = this.current.parts.find((p) => p.id === id)!;
      if (cur.color === orig.color) delete cur.color;
      if (Object.keys(cur).length) this.edits[id] = cur;
      else delete this.edits[id];
      this.selectedPart = id;
      this.renderAll();
    });
    $("ev-size").addEventListener("input", () => this.renderAll());
    $("ev-add").addEventListener("click", () => {
      const quantity = Math.max(1, Math.min(50, Math.round(Number($<HTMLInputElement>("ev-qty").value) || 1)));
      this.items.push({ figure: this.current, size: this.sizeMm(), quantity, edits: { ...this.edits } });
      this.saveItems();
      this.renderAll();
      this.host.toast(`${this.current.name} adicionada ao painel.`);
    });
    $("ev-items").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-remove]");
      if (!btn) return;
      this.items.splice(Number(btn.dataset.remove), 1);
      this.saveItems();
      this.renderAll();
    });
    $("ev-sheets").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-sheet]");
      if (!btn) return;
      const set = this.sheets().find((s) => s.color.id === btn.dataset.color);
      const i = Number(btn.dataset.sheet);
      const placed = set?.sheets[i];
      if (!set || !placed) return;
      $<HTMLDialogElement>("dlg-eva").close();
      this.host.loadSheet(`EVA ${set.color.name} (folha ${i + 1} de ${set.sheets.length})`, placed);
      this.host.toast(`Folha de EVA ${set.color.name.toLowerCase()} ${i + 1} de ${set.sheets.length} na mesa: ${placed.length} peça(s). Coloque a folha de EVA no canto da origem.`);
    });
    $("ev-assembly").addEventListener("click", () => {
      const html = assemblyHtml("Painel de EVA: folha de montagem", this.items, this.sheets());
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const w = window.open(url, "_blank");
      if (!w) {
        const a = document.createElement("a");
        a.href = url;
        a.download = "painel-eva-montagem.html";
        a.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
  }
}
