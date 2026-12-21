// Letras dos sites de casamento: o que os noivos podem escolher no editor (/criar) para os nomes,
// os títulos e o texto do convite.
// Os ficheiros das fontes novas estão em public/fonts/casamento/ (Google Fonts, licença SIL OFL 1.1,
// uso comercial permitido) e são declarados em styles/fontes-casamento.css.
// Para acrescentar uma letra: os ficheiros nessa pasta, o @font-face nesse CSS e uma entrada aqui.

/** Pilha de recurso, se a letra ainda não tiver carregado. */
const SERIFA = "var(--ovs-serif), Georgia, serif"
const CALIGRAFIA = "cursive"

export type Letra = {
  id: string
  /** Nome mostrado no editor. As três primeiras dos nomes têm o nome em content/pt.ts. */
  nome?: string
  familia: string
  italico: boolean
  /**
   * Tamanho relativo, para letras com desenhos de tamanhos diferentes parecerem equilibradas
   * (por exemplo, a Italianno e a Tangerine são pequenas e usam-se maiores).
   */
  escala: number
  /** Se a fonte tem itálico verdadeiro (a frase do convite vai em itálico só nestas). */
  temItalico?: boolean
}

/** Letra dos nomes. As três primeiras são as de sempre; "caligrafica" é a de omissão. */
export const letrasNomes = [
  { id: "caligrafica", familia: `var(--font-cormorant), ${SERIFA}`, italico: true, escala: 1 },
  { id: "classica", familia: SERIFA, italico: false, escala: 1 },
  { id: "moderna", familia: "var(--font-inter), var(--ovs-sans)", italico: false, escala: 1 },
  { id: "great-vibes", nome: "Great Vibes", familia: `"Great Vibes", ${CALIGRAFIA}`, italico: false, escala: 1.12 },
  { id: "pinyon-script", nome: "Pinyon Script", familia: `"Pinyon Script", ${CALIGRAFIA}`, italico: false, escala: 0.95 },
  { id: "allura", nome: "Allura", familia: `"Allura", ${CALIGRAFIA}`, italico: false, escala: 1.15 },
  { id: "parisienne", nome: "Parisienne", familia: `"Parisienne", ${CALIGRAFIA}`, italico: false, escala: 0.95 },
  { id: "italianno", nome: "Italianno", familia: `"Italianno", ${CALIGRAFIA}`, italico: false, escala: 1.35 },
  { id: "alex-brush", nome: "Alex Brush", familia: `"Alex Brush", ${CALIGRAFIA}`, italico: false, escala: 1.08 },
  { id: "monsieur-la-doulaise", nome: "Monsieur La Doulaise", familia: `"Monsieur La Doulaise", ${CALIGRAFIA}`, italico: false, escala: 1.15 },
  { id: "tangerine", nome: "Tangerine", familia: `"Tangerine", ${CALIGRAFIA}`, italico: false, escala: 1.4 },
] as const satisfies readonly Letra[]

/** Letra dos títulos: locais, números da contagem, horas do programa e frase do convite. */
export const letrasTitulos = [
  { id: "cormorant", nome: "Cormorant Garamond", familia: `var(--font-cormorant), ${SERIFA}`, italico: false, escala: 1, temItalico: true },
  { id: "playfair-display", nome: "Playfair Display", familia: `"Playfair Display", ${SERIFA}`, italico: false, escala: 0.9, temItalico: true },
  { id: "cinzel", nome: "Cinzel", familia: `"Cinzel", ${SERIFA}`, italico: false, escala: 0.82 },
  { id: "italiana", nome: "Italiana", familia: `"Italiana", ${SERIFA}`, italico: false, escala: 0.95 },
  { id: "bodoni-moda", nome: "Bodoni Moda", familia: `"Bodoni Moda", ${SERIFA}`, italico: false, escala: 0.9 },
  { id: "forum", nome: "Forum", familia: `"Forum", ${SERIFA}`, italico: false, escala: 1 },
  { id: "marcellus", nome: "Marcellus", familia: `"Marcellus", ${SERIFA}`, italico: false, escala: 0.9 },
] as const satisfies readonly Letra[]

/** Letra do texto corrido (legível no telemóvel). "inter" é a do site, a de omissão. */
export const letrasTexto = [
  { id: "inter", nome: "Inter", familia: "var(--font-inter), var(--ovs-sans)", italico: false, escala: 1 },
  { id: "eb-garamond", nome: "EB Garamond", familia: `"EB Garamond", ${SERIFA}`, italico: false, escala: 1.08, temItalico: true },
  { id: "josefin-sans", nome: "Josefin Sans", familia: `"Josefin Sans", var(--ovs-sans)`, italico: false, escala: 1 },
] as const satisfies readonly Letra[]

export type LetraId = (typeof letrasNomes)[number]["id"]
export type LetraTitulosId = (typeof letrasTitulos)[number]["id"]
export type LetraTextoId = (typeof letrasTexto)[number]["id"]

export const letraNomesInicial: LetraId = "caligrafica"
export const letraTitulosInicial: LetraTitulosId = "cormorant"
export const letraTextoInicial: LetraTextoId = "inter"

function procurar<T extends Letra>(lista: readonly T[], id: string | undefined): T {
  return lista.find((l) => l.id === id) ?? lista[0]
}

/** A letra dos nomes com este id (ou a de omissão, se o id já não existir). */
/** O nome a mostrar: o da fonte ou, nas três letras de sempre, o de content/pt.ts. */
export function nomeLetra(l: Letra, nomes: Record<string, string>) {
  return l.nome ?? nomes[l.id] ?? l.id
}

export const letraNomes = (id?: string) => procurar(letrasNomes, id)
export const letraTitulos = (id?: string) => procurar(letrasTitulos, id)
export const letraTexto = (id?: string) => procurar(letrasTexto, id)
