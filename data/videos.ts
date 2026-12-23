// Vídeos de fundo do site: a escolha de cada página está toda aqui.
//
// PARA TROCAR UM VÍDEO: mudar só o nome, na linha da página, em `videos`.
// Cada nome corresponde a dois ficheiros em public/videos/:
//   <nome>-web.mp4   versão leve (máx. 1280px, 30 imagens/s, sem som)
//   <nome>-capa.jpg  imagem de capa (primeira imagem do vídeo)
// As alternativas de cada página já estão em public/videos/ nos dois formatos.
//
// Os originais em 1080p ficam só no computador (pasta videos-originais/, uma subpasta por página, fora do git).
// Para preparar um vídeo novo:
//   ffmpeg -i original.mp4 -map 0:v:0 -an -map_metadata -1 -vf "scale='min(1280,iw)':-2,setsar=1,fps=30" -c:v libx264 -preset slow -crf 27 -maxrate 1600k -bufsize 3200k -pix_fmt yuv420p -movflags +faststart public/videos/<nome>-web.mp4
// No topo da página inicial, que ocupa o ecrã todo, usar -crf 18 e tirar -maxrate e -bufsize: mais nítido.
//   ffmpeg -i public/videos/<nome>-web.mp4 -frames:v 1 -q:v 5 public/videos/<nome>-capa.jpg

/** `brilho`: de 0 a 1; escurece um vídeo claro, para o texto por cima se ler. */
export type VideoFundo = { src: string; poster: string; brilho?: number }

const video = (nome: string): VideoFundo => ({ src: `/videos/${nome}-web.mp4`, poster: `/videos/${nome}-capa.jpg` })

export const videos = {
  /** Página inicial: abertura em ecrã inteiro. */
  // 23/12/2026: o vídeo do modelo Rosas Brancas (alianças num ramo de rosas brancas), a combinar com as pétalas a cair.
  // O anterior: video("veu-alianca-criar-convite-rosa-aliancas-convite")
  inicio: { src: "/videos/modelos/aliancas-rosas-brancas-1920.mp4", poster: "/videos/modelos/aliancas-rosas-brancas-capa.jpg", brilho: 0.82 },
  /** /modelos */
  modelos: video("veu-alianca-modelos-cartao-elegante"),
  /** /como-funciona */
  comoFunciona: video("veu-alianca-como-funciona-casal-portatil-casa-1"),
  /** /precos */
  precos: video("veu-alianca-precos-torre-champanhe"),
  /** /exemplos */
  exemplos: video("veu-alianca-exemplos-casal-praia-por-do-sol"),
  /** /sobre */
  sobre: video("veu-alianca-sobre-nos-caligrafia"),
  /** «Convites em papel», na lista «O que o site faz». */
  impressos: video("veu-alianca-impressos-papelaria-verde-salvia"),
  /** /criar */
  criar: video("veu-alianca-criar-convite-escrevendo-carta"),
  /** /contactos e /ajuda */
  contactosAjuda: video("veu-alianca-contactos-ajuda-sofa-portatil-cafe"),

  // Vídeos anteriores, que continuam nas partes sem vídeo novo.
  /** Cabeçalho por omissão: página de modelo, privacidade, termos e 404. */
  cabecalho: { src: "/videos/cabecalho-convite.mp4", poster: "/videos/cabecalho-convite.jpg" },
  /** /orcamento, /entrar e /recuperar */
  livro: { src: "/videos/livro-honra.mp4", poster: "/videos/livro-honra.jpg" },
  /** Final das páginas: selo de cera com fios dourados. */
  final: { src: "/videos/final-selo.mp4", poster: "/videos/final-selo.jpg" },
} satisfies Record<string, VideoFundo>

export type VideoId = keyof typeof videos

/** Abertura da página inicial. Com mais do que um nome, passam por esta ordem, em ciclo. */
export const topoSequencia: VideoId[] = ["inicio"]
