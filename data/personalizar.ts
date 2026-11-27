// Opções de personalização do convite no editor (/criar).
// Para acrescentar uma cor, uma letra ou uma secção, muda este ficheiro e o nome em content/pt.ts
// (pt.site.paginas.criar.personalizar).

export type LetraId = "caligrafica" | "classica" | "moderna"

/** Letra dos nomes no convite: pilha de fontes em CSS e se vai em itálico. */
export const letras: { id: LetraId; familia: string; italico: boolean }[] = [
  { id: "caligrafica", familia: "var(--font-cormorant), var(--ovs-serif)", italico: true },
  { id: "classica", familia: "var(--ovs-serif)", italico: false },
  { id: "moderna", familia: "var(--font-inter), var(--ovs-sans)", italico: false },
]

export type CorId = "modelo" | "ouro" | "bordo" | "salvia" | "azul" | "terracota" | "grafite"

/**
 * Cores de destaque: `moldura` para linhas, molduras e selo; `nome` para os nomes.
 * "modelo" mantém as cores originais do modelo. As cores do nome têm contraste AA sobre fundos claros.
 */
export const coresDestaque: { id: CorId; moldura?: string; nome?: string }[] = [
  { id: "modelo" },
  { id: "ouro", moldura: "#C9A15A", nome: "#7A5A22" },
  { id: "bordo", moldura: "#9B3A4C", nome: "#6E1A2C" },
  { id: "salvia", moldura: "#8C9A78", nome: "#3E4A35" },
  { id: "azul", moldura: "#8FAACB", nome: "#34506E" },
  { id: "terracota", moldura: "#C46A3E", nome: "#8A3F1E" },
  { id: "grafite", moldura: "#8A8A8A", nome: "#2E2E2E" },
]

/** Secções do convite digital que os noivos podem ligar e desligar. */
export type SeccaoId = "contagem" | "texto" | "programa" | "locais" | "dress" | "alojamento" | "confirmacao"

export const seccoes: SeccaoId[] = ["contagem", "texto", "programa", "locais", "dress", "alojamento", "confirmacao"]

/** Menus na confirmação de presença. */
export type MenuId = "carne" | "peixe" | "vegetariano"
export const menus: MenuId[] = ["carne", "peixe", "vegetariano"]

/** Fotografia de capa: tamanho máximo em MB. */
export const fotoMaxMB = 8
