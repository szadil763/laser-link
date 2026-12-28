import type { Path } from "../types.js";

/** Cor de folha de EVA (as mais vendidas). */
export interface EvaColor {
  id: string;
  name: string;
  /** Cor para mostrar na tela. */
  hex: string;
}

export const EVA_COLORS: readonly EvaColor[] = [
  { id: "branco", name: "Branco", hex: "#fbfbf8" },
  { id: "preto", name: "Preto", hex: "#2b2b2e" },
  { id: "cinza", name: "Cinza", hex: "#9aa0a6" },
  { id: "amarelo", name: "Amarelo", hex: "#ffd23f" },
  { id: "amarelo-claro", name: "Amarelo-claro", hex: "#fff0a6" },
  { id: "laranja", name: "Laranja", hex: "#ff9a3c" },
  { id: "vermelho", name: "Vermelho", hex: "#e63946" },
  { id: "rosa", name: "Rosa", hex: "#ff8fb1" },
  { id: "rosa-bebe", name: "Rosa-bebê", hex: "#ffc8dd" },
  { id: "lilas", name: "Lilás", hex: "#c8a2f0" },
  { id: "roxo", name: "Roxo", hex: "#8e5cd9" },
  { id: "azul-bebe", name: "Azul-bebê", hex: "#bde0fe" },
  { id: "azul", name: "Azul", hex: "#3a86ff" },
  { id: "turquesa", name: "Turquesa", hex: "#2ec4b6" },
  { id: "azul-marinho", name: "Azul-marinho", hex: "#1d3557" },
  { id: "verde-claro", name: "Verde-claro", hex: "#a7e08c" },
  { id: "verde", name: "Verde", hex: "#2a9d4b" },
  { id: "bege", name: "Bege", hex: "#f2d3a2" },
  { id: "marrom", name: "Marrom", hex: "#a0673a" },
  { id: "marrom-escuro", name: "Marrom-escuro", hex: "#6b4226" },
  { id: "pele-clara", name: "Pele clara", hex: "#f8d2b6" },
  { id: "pele-media", name: "Pele média", hex: "#d9a273" },
  { id: "pele-escura", name: "Pele escura", hex: "#8d5a3b" },
];

export function evaColor(id: string): EvaColor {
  return EVA_COLORS.find((c) => c.id === id) ?? { id, name: id, hex: "#cccccc" };
}

/**
 * Parte da figura: uma peça de EVA de uma cor só.
 * `order`: ordem de colagem (0 embaixo). As partes de baixo já vêm maiores, passando por baixo das de cima.
 */
export interface EvaPart {
  id: string;
  name: string;
  color: string;
  order: number;
  /** Contornos fechados (com furos, se houver). */
  shape: Path[];
}

/** Detalhe gravado no EVA (olhos, boca, linhas), em cima de uma parte. */
export interface EvaDetail {
  part: string;
  /** `line` = gravar linha; `fill` = gravar preenchido (fica escuro, como pupila). */
  mode: "line" | "fill";
  paths: Path[];
}

export type EvaCategory = "Céu e clima" | "Animais" | "Comidas" | "Fundo do mar" | "Crianças" | "Escola" | "Fazenda" | "Selva" | "Espaço" | "Emojis" | "Festa junina" | "Páscoa" | "Natal" | "Dia das Mães" | "Dia dos Pais" | "Aniversário" | "Halloween" | "Folclore" | "Profissões" | "Transportes" | "Frutas e legumes" | "Instrumentos musicais" | "Esportes" | "Dinossauros" | "Insetos e jardim" | "Corpo humano" | "Sentimentos" | "Higiene" | "Meios de comunicação" | "Casa e móveis" | "Estações do ano" | "Alfabeto" | "Números" | "Formas geométricas" | "Cores" | "Super-heróis";

export interface EvaFigure {
  id: string;
  name: string;
  category: EvaCategory;
  /** Tamanho em que foi desenhada, mm (a interface muda a escala). */
  width: number;
  height: number;
  parts: EvaPart[];
  details: EvaDetail[];
}
