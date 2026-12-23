// Modelos do site do casamento (aprovados a 22/12/2026): um modelo por vídeo, agrupados em 4 temas.
// Todos os modelos têm a mesma estrutura e os mesmos textos; mudam o vídeo do topo, as cores e as letras.
// As cores foram tiradas de cada vídeo e têm contraste AA (tinta, suave e destaque sobre fundo e alt).
//
// Vídeos em public/videos/modelos/ (gerados dos originais de 1080p, que ficam em
// videos-originais/modelos-site/, fora do git):
//   <slug>-1920.mp4  computador (crf 20, máx. 3,5 Mb/s, sem som, 30 imagens/s, máx. 10 s)
//   <slug>-1280.mp4  telemóvel (crf 22, máx. 1,8 Mb/s)
//   <slug>-capa.jpg  primeira imagem, para mostrar enquanto o vídeo carrega
import type { LetraId, LetraTextoId, LetraTitulosId } from "@/data/fontes"

export type TemaSite = "aliancas" | "rusticos" | "lugares" | "detalhes"

export const temasSite: { id: TemaSite; nome: string }[] = [
  { id: "aliancas", nome: "Alianças" },
  { id: "rusticos", nome: "Rústicos" },
  { id: "lugares", nome: "Lugares" },
  { id: "detalhes", nome: "Detalhes" },
]

export type CoresSite = {
  /** Fundo das secções. */
  fundo: string
  /** Fundo alternado (uma secção sim, outra não) e cartões. */
  alt: string
  /** Texto principal e títulos. */
  tinta: string
  /** Texto secundário. */
  suave: string
  /** Etiquetas, linhas e botões. */
  destaque: string
}

export type ModeloSite = {
  slug: string
  nome: string
  tema: TemaSite
  /** Fundo escuro: as cores de destaque escolhidas no editor usam a versão clara. */
  escuro?: boolean
  cores: CoresSite
  letras: { nomes: LetraId; titulos: LetraTitulosId; texto: LetraTextoId }
  /** Frase romântica do modelo, no topo da sua página (/modelos/[slug]). Com `autor`, é uma citação. */
  frase: { texto: string; autor?: string }
  /** Opções de desenho só deste modelo; o que faltar fica como em desenhoPadrao. */
  desenho?: Partial<DesenhoSite>
}

/** Opções de desenho de um modelo (vão para o site como data-*; as regras estão em styles/site-casal.css). */
export type DesenhoSite = {
  /** Onde ficam os nomes sobre o vídeo do topo. */
  topo: "baixo" | "centro" | "esquerda"
  /** Escurecimento do vídeo, de 0 (nenhum) a 1.5 (o dobro do comum). */
  veu: number
  /** Cantos dos cartões, das fotografias e dos botões. */
  cantos: "retos" | "suaves" | "arco"
  /** Títulos das secções. */
  titulos: "normal" | "maiusculas"
  /** Alinhamento do texto das secções. */
  texto: "centro" | "esquerda"
  /** Disposição da página: "lista" (as secções umas por baixo das outras, ao centro) ou "landing" (página em secções:
      topo com a contagem num cartão, atalhos, história em duas colunas, programa em linha, local e vestuário lado a lado,
      presentes, faixa de confirmação, perguntas em duas colunas e rodapé). */
  pagina: "lista" | "landing"
  /** Cabeçalho do site: "simples" (iniciais e língua) ou "menu" (iniciais, ligações às secções e, no telemóvel, menu lateral). */
  cabecalho: "simples" | "menu"
}

export const desenhoPadrao: DesenhoSite = { topo: "baixo", veu: 1, cantos: "retos", titulos: "normal", texto: "centro", cabecalho: "simples", pagina: "lista" }

