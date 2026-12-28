// Biblioteca de melodias do site do casal (28/12/2026, decisão do Francisco): só melodias do YouTube,
// tocadas pelo leitor incorporado do YouTube. Nenhum ficheiro de áudio é alojado por nós.
//
// youtubeId: o código do vídeo (o que vem depois de «watch?v=»). null = ainda por escolher: a melodia
// aparece no editor como «em breve» e não se pode escolher. Nunca inventar um código.
// Os códigos preenchidos foram confirmados a 28/12/2026 no serviço oEmbed do YouTube (existem e deixam
// ser incorporados); `video` é o título e o canal que o YouTube devolveu, para se saber qual é a versão.

export const categoriasMelodias = [
  { id: "romanticas", nome: "Românticas internacionais" },
  { id: "romanticas-pt", nome: "Românticas em português" },
  { id: "louvor", nome: "Louvor e fé" },
  { id: "entrada", nome: "Entrada da noiva" },
  { id: "festa", nome: "Festa" },
  { id: "classicas", nome: "Clássicas de sempre" },
] as const

export type CategoriaMelodia = (typeof categoriasMelodias)[number]["id"]

export type Melodia = {
  id: string
  titulo: string
  artista: string
  categoria: CategoriaMelodia
  /** Código do vídeo no YouTube; null enquanto não houver um confirmado. */
  youtubeId: string | null
  /** Uma linha para o editor (instrumentos ou estilo). */
  descricao: string
  /** Título e canal do vídeo, como o YouTube os devolveu (referência interna, não aparece no site). */
  video?: string
}

export const melodias: Melodia[] = [
  // ——— Românticas internacionais ———
  // TODO: escolher a versão (piano e violoncelo) e confirmar o código
  { id: "a-thousand-years", titulo: "A Thousand Years", artista: "Christina Perri", categoria: "romanticas", youtubeId: null, descricao: "Piano e violoncelo" },
  // TODO: escolher a versão (piano e violoncelo) e confirmar o código
  { id: "photograph", titulo: "Photograph", artista: "Ed Sheeran", categoria: "romanticas", youtubeId: null, descricao: "Piano e violoncelo" },
  // TODO: escolher a versão e confirmar o código
  { id: "you-call-it-love", titulo: "You Call It Love", artista: "Vladimir Cosma (L'Étudiante)", categoria: "romanticas", youtubeId: null, descricao: "Tema do filme L'Étudiante" },
  {
    id: "until-i-found-you",
    titulo: "Until I Found You",
    artista: "Stephen Sanchez",
    categoria: "romanticas",
    youtubeId: "Qa4ugJ42CwE",
    descricao: "Piano",
    video: "Until I Found You - Stephen Sanchez (Piano Cover by Riyandi Kusuma) — Riyandi Kusuma",
  },
  {
    id: "halo",
    titulo: "Halo",
    artista: "Beyoncé",
    categoria: "romanticas",
    youtubeId: "EPEmEMp8zp4",
    descricao: "Piano e violoncelos (Brooklyn Duo)",
    video: "HALO - Beyoncé (2 Cellos & Piano) - Brooklyn Duo — Brooklyn Duo",
  },
  {
    id: "every-breath-you-take",
    titulo: "Every Breath You Take",
    artista: "The Police",
    categoria: "romanticas",
    youtubeId: "Ln1Q1WfR4Ds",
    descricao: "Piano e violino",
    video: "Every Breath You Take - (Piano e Violino) Instrumental - Musical Songsdei - Casamento — Musical Songsdei",
  },

  // ——— Românticas em português ———
  {
    id: "tantos-mares",
    titulo: "Tantos Mares",
    artista: "Pedro Valença e Gabriela Stehling",
    categoria: "romanticas-pt",
    youtubeId: "vCPCfvXjXIs",
    descricao: "Versão original, cantada",
    video: "PEDRO VALENÇA E GABRIELA STEHLING - Tantos Mares (Vídeo Oficial) — Pedro Valença",
  },
  // TODO: escolher a versão e confirmar o código
  { id: "eles-se-amam", titulo: "Eles Se Amam", artista: "Vocal Livre", categoria: "romanticas-pt", youtubeId: null, descricao: "Vozes" },
  {
    id: "eu-juro",
    titulo: "Eu Juro",
    artista: "Leandro & Leonardo",
    categoria: "romanticas-pt",
    youtubeId: "2R9h9c6hqDk",
    descricao: "Piano e violino",
    video: "EU JURO - Leandro e Leonardo | Piano e Violino #musicaparacasamento — Rogério Izamar Violinista",
  },
  {
    id: "pra-sonhar",
    titulo: "Pra Sonhar",
    artista: "Marcelo Jeneci",
    categoria: "romanticas-pt",
    youtubeId: "bbLsNj_kLEk",
    descricao: "Instrumental",
    video: "PRA SONHAR (Marcelo Jeneci ) Música para Casamento — Pérola Musical",
  },
  {
    id: "que-bom-que-voce-chegou",
    titulo: "Que Bom Que Você Chegou",
    artista: "Bruna Karla",
    categoria: "romanticas-pt",
    youtubeId: "Rn5ePhv0yEQ",
    descricao: "Instrumental, violino",
    video: "Entrada da Noiva instrumental violino - Que Bom Que Você Chegou (Bruna Karla) música para casamento — Pérola Musical",
  },

  // ——— Louvor e fé ———
  // TODO: escolher a versão e confirmar o código
  { id: "oceans", titulo: "Oceans (Oceanos)", artista: "Hillsong United", categoria: "louvor", youtubeId: null, descricao: "Louvor" },
  // TODO: escolher a versão e confirmar o código
  { id: "a-bencao", titulo: "A Bênção", artista: "Gabriel Guedes e Nívea Soares", categoria: "louvor", youtubeId: null, descricao: "Louvor" },
  // TODO: escolher a versão e confirmar o código
  { id: "eu-e-minha-casa", titulo: "Eu e Minha Casa", artista: "Julliany Souza e Léo Brandão", categoria: "louvor", youtubeId: null, descricao: "Louvor" },
  {
    id: "ninguem-explica-deus",
    titulo: "Ninguém Explica Deus",
    artista: "Preto no Branco",
    categoria: "louvor",
    youtubeId: "RgKRj7y0HMk",
    descricao: "Instrumental, violino",
    video: "Ninguém Explica Deus - Preto no Branco | Mateus Tonette Violino Cover Instrumental — Mateus Tonette",
  },
  {
    id: "bondade-de-deus",
    titulo: "Bondade de Deus",
    artista: "Isaías Saad",
    categoria: "louvor",
    youtubeId: "IQavyVVJmvo",
    descricao: "Instrumental, violino",
    video: "Bondade de Deus | Isaías Saad - Violino Cover - Kalvert Richard — Kalvert Richard Violinista",
  },
  {
    id: "oh-quao-lindo-esse-nome-e",
    titulo: "Oh, Quão Lindo Esse Nome É",
    artista: "Hillsong Worship",
    categoria: "louvor",
    youtubeId: "38eQXSJjJVM",
    descricao: "Instrumental, orquestra",
    video: "Oh, Quão Lindo Esse Nome É (What A Beautiful Name) — Orquestra Adventista do Boqueirão - Oficial",
  },
  // TODO: o vídeo ttIDXXjABI8 não deixa ser incorporado (o YouTube responde «Unauthorized»); escolher outra versão
  { id: "yeshua-holy-forever", titulo: "Yeshua + Holy Forever", artista: "Violino e piano", categoria: "louvor", youtubeId: null, descricao: "Violino e piano" },
  {
    id: "goodness-of-god",
    titulo: "Goodness of God",
    artista: "Bethel Music",
    categoria: "louvor",
    youtubeId: "SuPCTBmISzQ",
    descricao: "Instrumental",
    video: "Goodness Of God - Bethel Music (Sudirman Worship Instrumental Cover) — Sudirman Worship",
  },

  // ——— Entrada da noiva ———
  {
    id: "marcha-turning-page",
    titulo: "Marcha Nupcial + Turning Page",
    artista: "Sleeping At Last",
    categoria: "entrada",
    youtubeId: "VLts1Un18sQ",
    descricao: "Instrumental",
    video: "Marcha Nupcial + Turning Page I Entrada da Noiva Gabriella I Musical Songsdei - Casamento — Musical Songsdei",
  },
  {
    id: "marcha-perfect",
    titulo: "Marcha Nupcial + Perfect",
    artista: "Ed Sheeran",
    categoria: "entrada",
    youtubeId: "T_DCVUWZzjI",
    descricao: "Instrumental, violino",
    video: "Marcha Nupcial + Perfect Instrumental (Ed Sheeran) por Igor Violinista - Música Para Casamentos — Igor Gimenes",
  },
  {
    id: "marcha-hallelujah",
    titulo: "Marcha Nupcial + Hallelujah",
    artista: "Leonard Cohen",
    categoria: "entrada",
    youtubeId: "yerOSdnw0sQ",
    descricao: "Instrumental",
    video: "Marcha Nupcial + Hallelujah Casamento Casa Noma — Grupo Trítono Bonacelli",
  },
  {
    id: "canon-in-d",
    titulo: "Canon in D",
    artista: "Pachelbel",
    categoria: "entrada",
    youtubeId: "Ptk_1Dc2iPY",
    descricao: "Piano e violoncelo (Brooklyn Duo)",
    video: "Canon in D (Pachelbel's Canon) - Cello & Piano [BEST WEDDING VERSION] — Brooklyn Duo",
  },

  // ——— Festa ———
  // TODO: escolher a versão e confirmar o código
  { id: "a-sky-full-of-stars", titulo: "A Sky Full of Stars", artista: "Coldplay", categoria: "festa", youtubeId: null, descricao: "Festa" },

  // ——— Clássicas de sempre ———
  // TODO: escolher a versão e confirmar o código
  { id: "let-it-be", titulo: "Let It Be", artista: "The Beatles", categoria: "classicas", youtubeId: null, descricao: "Clássica de sempre" },
]

/** As melodias de uma categoria, pela ordem da lista. */
export const melodiasDe = (c: CategoriaMelodia) => melodias.filter((m) => m.categoria === c)

/** Uma melodia pelo id (para o site do casal tocar a escolhida). */
export const melodia = (id: string | undefined) => melodias.find((m) => m.id === id)
