// Portes dos convites impressos, por zona de entrega. Os convites saem de Bragança.
// A zona vem do primeiro algarismo do código postal (o que fica mais longe paga mais).
// VALORES PROVISÓRIOS: trocar pelos preços da transportadora. Em cêntimos.

export type ZonaId = "nordeste" | "norte-centro" | "lisboa-sul" | "ilhas"

export type Zona = {
  id: ZonaId
  nome: string
  descricao: string
  /** Primeiros algarismos dos códigos postais desta zona. */
  prefixos: string[]
  precoCentimos: number
}

export const origemEnvio = "Bragança"

export const zonas: Zona[] = [
  {
    id: "nordeste",
    nome: "Trás-os-Montes e Alto Douro",
    descricao: "Distritos de Bragança e Vila Real e arredores",
    prefixos: ["5"],
    precoCentimos: 450,
  },
  {
    id: "norte-centro",
    nome: "Norte e Centro",
    descricao: "Porto, Braga, Viana, Aveiro, Viseu, Guarda, Coimbra e Castelo Branco",
    prefixos: ["3", "4", "6"],
    precoCentimos: 650,
  },
  {
    id: "lisboa-sul",
    nome: "Lisboa, Alentejo e Algarve",
    descricao: "Lisboa, Setúbal, Leiria, Santarém, Alentejo e Algarve",
    prefixos: ["1", "2", "7", "8"],
    precoCentimos: 800,
  },
  {
    id: "ilhas",
    nome: "Madeira e Açores",
    descricao: "Regiões autónomas",
    prefixos: ["9"],
    precoCentimos: 1200,
  },
]

/** Zona de um código postal português (NNNN-NNN). `undefined` se o código não for válido. */
export function zonaDoCodigoPostal(codigo: string): Zona | undefined {
  const limpo = codigo.trim()
  if (!/^\d{4}-?\d{3}$/.test(limpo)) return undefined
  return zonas.find((z) => z.prefixos.some((p) => limpo.startsWith(p)))
}
