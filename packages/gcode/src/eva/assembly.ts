import { applyEdits, partNumbers, scaleFigure, type EvaColorSheets, type EvaItem } from "./cut.js";
import { figureSvg } from "./render.js";
import { evaColor } from "./types.js";

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Folha de montagem para imprimir: cada figura montada com o número das peças, a ordem de colagem e as folhas de EVA. */
export function assemblyHtml(title: string, items: readonly EvaItem[], sheets: readonly EvaColorSheets[]): string {
  const figs = items
    .map((item) => {
      const fig = scaleFigure(applyEdits(item.figure, item.edits), item.size);
      const nums = partNumbers(fig);
      const list = [...fig.parts]
        .sort((a, b) => nums.get(a.id)! - nums.get(b.id)!)
        .map((p) => `<li><b>${nums.get(p.id)}.</b> ${esc(p.name)} <span class="sw" style="background:${evaColor(p.color).hex}"></span> ${esc(evaColor(p.color).name)}</li>`)
        .join("");
      return `<section><div class="fig">${figureSvg(fig, { numbers: nums, widthPx: 240 })}</div><div><h2>${esc(fig.name)} · ${(fig.width / 10).toFixed(1).replace(".", ",")} × ${(fig.height / 10).toFixed(1).replace(".", ",")} cm${item.quantity > 1 ? ` · ${item.quantity} unidades` : ""}</h2><p>Cole na ordem dos números: o 1 fica embaixo.</p><ul class="parts">${list}</ul></div></section>`;
    })
    .join("");
  const material = sheets
    .map((s) => `<li><span class="sw" style="background:${s.color.hex}"></span> ${esc(s.color.name)}: ${s.sheets.length} folha(s), ${s.pieces} peça(s)${s.tooBig.length ? ` (não cabem: ${esc(s.tooBig.join(", "))})` : ""}</li>`)
    .join("");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
body{font-family:system-ui,sans-serif;margin:24px;color:#222}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:0 0 4px}
section{display:flex;gap:20px;align-items:flex-start;border-top:1px solid #ddd;padding:14px 0;break-inside:avoid}
ol,ul{margin:6px 0;padding-left:20px;line-height:1.7}ul.parts{list-style:none;padding-left:0}.sw{display:inline-block;width:14px;height:14px;border:1px solid #888;border-radius:3px;vertical-align:-2px}
.fig svg{display:block}p{margin:2px 0;color:#555}@media print{body{margin:10mm}}
</style></head><body><h1>${esc(title)}</h1><p>Folha de montagem (Sapienza LaserLink). Folhas de EVA do tamanho da mesa da laser.</p>
<h2 style="margin-top:12px">Material</h2><ul>${material}</ul>${figs}</body></html>`;
}
