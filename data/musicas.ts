// Biblioteca de músicas para os convites digitais (sem custo para os noivos).
// Só músicas livres de direitos ou licenciadas para uso comercial; guardar a licença de cada uma.
// PROVISÓRIO: os ambientes estão definidos, as faixas ainda estão a ser escolhidas.
// Quando houver o ficheiro, preencher `src` (em public/musicas/) e `licenca`.

export type Musica = {
  id: string
  nome: string
  ambiente: string
  /** Caminho do ficheiro, por exemplo "/musicas/piano-romantico.mp3". Sem ele, a amostra aparece "em breve". */
  src?: string
  /** Origem e licença, por exemplo "Pixabay Content License". */
  licenca?: string
}

export const musicas: Musica[] = [
  { id: "piano-romantico", nome: "Piano romântico", ambiente: "Piano" },
  { id: "quarteto-cordas", nome: "Quarteto de cordas", ambiente: "Cordas" },
  { id: "guitarra-acustica", nome: "Guitarra acústica", ambiente: "Acústica" },
  { id: "entrada-classica", nome: "Entrada clássica", ambiente: "Clássica" },
]

/** Tamanho máximo da música carregada pelos noivos, em MB. */
export const musicaPropriaMaxMB = 15
