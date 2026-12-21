// Vídeos de fundo do site (versões leves para a web, sem som, com imagem de capa).
// Os originais estão em assets/videos-originais/.

export type VideoFundo = { src: string; poster: string }

export const videos = {
  /** Topo da página inicial: convite com laço verde e selo de cera. */
  topo: { src: "/videos/convite-laco.mp4", poster: "/videos/convite-laco.jpg" },
  /** Cerimónia ao ar livre num jardim (foi o topo da página inicial). */
  jardim: { src: "/videos/topo-jardim.mp4", poster: "/videos/topo-jardim.jpg" },
  /** Noiva de véu numa cerimónia na praia (era o topo da página inicial). */
  praia: { src: "/videos/topo-noiva-praia.mp4", poster: "/videos/topo-noiva-praia.jpg" },
  /** Convite verde com sapatos, flores e joias (cabeçalho por omissão). */
  cabecalho: { src: "/videos/cabecalho-convite.mp4", poster: "/videos/cabecalho-convite.jpg" },
  /** Convite com laço verde e selo de cera. */
  conviteLaco: { src: "/videos/convite-laco.mp4", poster: "/videos/convite-laco.jpg" },
  /** Livro de honra com flores brancas. */
  livro: { src: "/videos/livro-honra.mp4", poster: "/videos/livro-honra.jpg" },
  /** Amigas a brindar debaixo de árvores em flor. */
  brinde: { src: "/videos/brinde-amigas.mp4", poster: "/videos/brinde-amigas.jpg" },
  /** Final das páginas: selo de cera com fios dourados. */
  final: { src: "/videos/final-selo.mp4", poster: "/videos/final-selo.jpg" },
  /** Convite verde com selo de cera, sapatos e flores, visto de cima (plano largo). */
  verdeSapatos: { src: "/videos/convite-verde-sapatos.mp4", poster: "/videos/convite-verde-sapatos.jpg" },
  /** Convite verde com selo de cera, em plano aproximado. */
  verdeSelo: { src: "/videos/convite-verde-selo.mp4", poster: "/videos/convite-verde-selo.jpg" },
} satisfies Record<string, VideoFundo>

export type VideoId = keyof typeof videos

/** Vídeos do topo da página inicial, por ordem; passam um a seguir ao outro, em ciclo. */
export const topoSequencia: VideoId[] = ["verdeSapatos", "verdeSelo"]
