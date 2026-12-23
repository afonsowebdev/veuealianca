// Mockups dos aparelhos onde se mostra o site do casal (editor do /criar e páginas dos modelos).
// Imagens em public/mockups/: <id>.png (o aparelho, com o ecrã transparente) e <id>-ecra.png
// (máscara com a forma exata do ecrã: cantos, notch, Dynamic Island), gerada a partir do PNG.
// `ecra`: retângulo do ecrã na imagem, em % (x, y, largura, altura). As coordenadas originais
// que vieram com os mockups estão em assets/mockups/coordenadas-ecra-originais.json.
//
// O site é desenhado à largura real do aparelho (`larguraSite`) e reduzido para caber no ecrã do mockup,
// para a disposição ser a mesma que no aparelho verdadeiro.

export type TipoAparelho = "computador" | "telemovel"

export type Mockup = {
  id: string
  tipo: TipoAparelho
  nome: string
  /** Tamanho do PNG em píxeis. */
  imagem: [number, number]
  ecra: { x: number; y: number; l: number; a: number }
  /**
   * Tamanho real do ecrã em pontos CSS, quando o mockup representa um aparelho exato.
   * O mockup é esticado na vertical para o ecrã ter essas proporções (no iPhone 18 Pro Max, cerca de 5%).
   */
  ecraReal?: [number, number]
  /** Desenhado em código (Dispositivo), sem PNG: nítido em qualquer tamanho. */
  vetor?: boolean
}

/** Largura do site em cada tipo de aparelho, em pontos CSS (MacBook Pro 14": 1512; iPhone Pro Max: 440). */
export const larguraSite: Record<TipoAparelho, number> = { computador: 1512, telemovel: 440 }

/** Barra por cima do site: a do browser no computador, a de estado (hora, rede, bateria) no telemóvel. */
export const barraAparelho: Record<TipoAparelho, number> = { computador: 40, telemovel: 54 }

export const mockups: Mockup[] = [
  {
    // iPhone 18 Pro Max desenhado em vetor: ecrã de 440 × 956 pontos e aro de 15 pontos
    // (o aparelho tem 78 × 163,4 mm, a mesma proporção de 470 × 986).
    id: "iphone-18-pro-max",
    tipo: "telemovel",
    nome: "iPhone 18 Pro Max",
    imagem: [470, 986],
    ecra: { x: (15 / 470) * 100, y: (15 / 986) * 100, l: (440 / 470) * 100, a: (956 / 986) * 100 },
    vetor: true,
  },
  {
    id: "iphone-dynamic-island",
    tipo: "telemovel",
    nome: "iPhone com Dynamic Island (PNG)",
    imagem: [580, 1148],
    ecra: { x: 3.966, y: 2.439, l: 91.207, a: 95.383 },
    // iPhone 18 Pro Max: ecrã de 6,9 polegadas com 2868 × 1320 píxeis a 3x = 440 × 956 pontos
    ecraReal: [440, 956],
  },
  {
    id: "iphone-notch",
    tipo: "telemovel",
    nome: "iPhone com notch",
    imagem: [595, 1197],
    ecra: { x: 4.202, y: 2.172, l: 90.924, a: 95.656 },
  },
  {
    id: "iphone-notch-2",
    tipo: "telemovel",
    nome: "iPhone com notch (2)",
    imagem: [616, 1112],
    ecra: { x: 6.169, y: 3.147, l: 87.662, a: 93.975 },
  },
  {
    id: "macbook-pro",
    tipo: "computador",
    nome: "MacBook Pro",
    imagem: [1706, 1048],
    ecra: { x: 9.496, y: 3.053, l: 81.008, a: 85.115 },
  },
  {
    id: "macbook-air",
    tipo: "computador",
    nome: "MacBook Air",
    imagem: [1689, 1031],
    ecra: { x: 9.473, y: 3.589, l: 81.113, a: 85.936 },
  },
  {
    id: "macbook-neo",
    tipo: "computador",
    nome: "MacBook amarelo",
    imagem: [1732, 1062],
    ecra: { x: 10.219, y: 5.179, l: 79.619, a: 81.168 },
  },
]

/** Os que se usam por omissão (editor do /criar). */
export const mockupPadrao: Record<TipoAparelho, string> = { computador: "macbook-pro", telemovel: "iphone-18-pro-max" }

export const mockup = (id: string) => mockups.find((m) => m.id === id) ?? mockups[0]
export const mockupsDe = (tipo: TipoAparelho) => mockups.filter((m) => m.tipo === tipo)

/** Altura do ecrã em pontos CSS, à largura do site. */
export const alturaEcra = (m: Mockup) =>
  m.ecraReal ? Math.round((larguraSite[m.tipo] * m.ecraReal[1]) / m.ecraReal[0]) : Math.round((larguraSite[m.tipo] * (m.ecra.a * m.imagem[1])) / (m.ecra.l * m.imagem[0]))

/** Quanto se estica o mockup na vertical para o ecrã ter as proporções reais (1 = nada). */
export const esticar = (m: Mockup) =>
  m.ecraReal ? (m.ecra.l * m.imagem[0] * m.ecraReal[1]) / m.ecraReal[0] / (m.ecra.a * m.imagem[1]) : 1
