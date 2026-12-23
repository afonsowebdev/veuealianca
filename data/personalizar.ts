// Opções de personalização do convite no editor (/criar).
// Para acrescentar uma cor, uma letra ou uma secção, muda este ficheiro e o nome em content/pt.ts
// (pt.site.paginas.criar.personalizar).

// As letras (nomes, títulos e texto) estão em data/fontes.ts.
export { letrasNomes as letras, letrasTitulos, letrasTexto, type LetraId, type LetraTitulosId, type LetraTextoId } from "./fontes"

export type CorId = "modelo" | "ouro" | "bordo" | "salvia" | "azul" | "terracota" | "grafite"

/**
 * Cores de destaque: `moldura` para linhas, molduras e selo; `nome` para os nomes.
 * "modelo" mantém as cores originais do modelo. As cores do nome têm contraste AA sobre fundos claros;
 * `escuro` é a versão para os modelos de site com fundo escuro (também AA).
 */
export const coresDestaque: { id: CorId; moldura?: string; nome?: string; escuro?: string }[] = [
  { id: "modelo" },
  { id: "ouro", moldura: "#C9A15A", nome: "#7A5A22", escuro: "#E2C688" },
  { id: "bordo", moldura: "#9B3A4C", nome: "#6E1A2C", escuro: "#E3A3AF" },
  { id: "salvia", moldura: "#8C9A78", nome: "#3E4A35", escuro: "#B9C7A5" },
  { id: "azul", moldura: "#8FAACB", nome: "#34506E", escuro: "#A9C2DE" },
  { id: "terracota", moldura: "#C46A3E", nome: "#8A3F1E", escuro: "#E5A684" },
  { id: "grafite", moldura: "#8A8A8A", nome: "#2E2E2E", escuro: "#C8C8C8" },
]

/** Secções do convite digital que os noivos podem ligar e desligar. */
export type SeccaoId = "contagem" | "texto" | "programa" | "locais" | "dress" | "alojamento" | "confirmacao"

export const seccoes: SeccaoId[] = ["contagem", "texto", "programa", "locais", "dress", "alojamento", "confirmacao"]

/** Menus na confirmação de presença. */
export type MenuId = "carne" | "peixe" | "vegetariano"
export const menus: MenuId[] = ["carne", "peixe", "vegetariano"]

/** Fotografia de capa: tamanho máximo em MB. */
export const fotoMaxMB = 8
