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
  /** Paleta do tema escuro. Com ela, o site mostra o botão de tema claro/escuro (por agora, só na página em secções). */
  coresEscuras?: CoresSite
  letras: { nomes: LetraId; titulos: LetraTitulosId; texto: LetraTextoId }
  /** Frase romântica do modelo, no topo da sua página (/modelos/[slug]). Com `autor`, é uma citação. */
  frase: { texto: string; autor?: string }
  /** Fotografias de flores (PNG/WebP transparentes, em public/) que substituem os ornamentos desenhados na página em secções. */
  ornamentos?: OrnamentosSite
  /** Outros vídeos que os noivos podem pôr no topo (slugs em public/videos/modelos/); o do próprio modelo vem sempre primeiro. Sem lista, só o do modelo. */
  videosCapa?: string[]
  /** Opções de desenho só deste modelo; o que faltar fica como em desenhoPadrao. */
  desenho?: Partial<DesenhoSite>
}

/** Onde vão as fotografias de flores na página em secções. Cada uma entra com um efeito quando aparece no ecrã. */
export type OrnamentosSite = {
  /** Pétalas soltas que caem no topo, à volta dos nomes. */
  petalas?: string[]
  /** Por cima do título do programa. */
  programa?: string
  /** Ao lado da história (no lugar do ramo de folhas desenhado). */
  historia?: string
  /** Nos cantos da galeria (a primeira em cima à esquerda, a segunda em baixo à direita). */
  galeria?: [string, string]
  /** No canto do alojamento. */
  alojamento?: string
  /** Na faixa «Contamos convosco!» (no lugar das flores desenhadas). */
  faixa?: string
  /** Pétalas espalhadas, muito leves, por trás da faixa. */
  faixaFundo?: string
  /** Envelope da faixa «Contamos convosco!» (no lugar do envelope desenhado). */
  envelope?: string
  /** Abertura do site com um envelope fotografado, em três camadas: o envelope inteiro (desvanece ao abrir),
   *  a aba (roda para cima) e o corpo com o interior à vista. Mesma proporção nas três. */
  entrada?: { inteiro: string; aba: string; corpo: string; proporcao: number }
  /** Envelope fechado com lacre, onde a resposta «entra» depois de enviada. */
  envelopeResposta?: string
  /** Rosa pousada no canto do cartão dos presentes. */
  presentes?: string
  /** Pétalas a cair, ao lado das perguntas. */
  perguntas?: string
  /** Sobre a margem de cima do rodapé. */
  rodape?: string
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
  /** Centro do topo na página em secções: "convite" (cartão em arco com filete dourado, à direita da imagem)
      ou "aberto" (sem cartão, ao centro, sobre a imagem com um véu marfim). */
  centro: "convite" | "aberto"
}

export const desenhoPadrao: DesenhoSite = { topo: "baixo", veu: 1, cantos: "retos", titulos: "normal", texto: "centro", cabecalho: "simples", pagina: "lista", centro: "convite" }

