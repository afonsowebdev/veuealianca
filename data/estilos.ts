// Estilos dos convites impressos e preço por convite em cada escalão de quantidade.
// Valores aprovados como proposta a 26/11/2026; para mudar um preço, altera apenas este ficheiro.
// Os preços estão em cêntimos para as contas darem certo (320 = 3,20 €).

export type EstiloId = "moderno" | "rustico" | "romantico" | "elegante" | "luxo"

export type Escalao = {
  /** Quantidade a partir da qual este preço se aplica. */
  desde: number
  /** Preço de cada convite, em cêntimos. */
  precoCentimos: number
}

export type Estilo = {
  id: EstiloId
  nome: string
  descricao: string
  /** Do menor para o maior `desde`. O primeiro define a quantidade mínima. */
  escaloes: Escalao[]
}

export const estilos: Estilo[] = [
  {
    id: "moderno",
    nome: "Moderno",
    descricao: "Linhas limpas, pouca decoração e a tipografia em destaque.",
    escaloes: [
      { desde: 30, precoCentimos: 430 },
      { desde: 50, precoCentimos: 370 },
      { desde: 100, precoCentimos: 320 },
    ],
  },
  {
    id: "rustico",
    nome: "Rústico",
    descricao: "Campo e quinta, tons de terra e papel com textura.",
    escaloes: [
      { desde: 30, precoCentimos: 460 },
      { desde: 50, precoCentimos: 390 },
      { desde: 100, precoCentimos: 340 },
    ],
  },
  {
    id: "romantico",
    nome: "Romântico",
    descricao: "Flores em aguarela, tons rosa e um ar delicado.",
    escaloes: [
      { desde: 30, precoCentimos: 490 },
      { desde: 50, precoCentimos: 410 },
      { desde: 100, precoCentimos: 360 },
    ],
  },
  {
    id: "elegante",
    nome: "Elegante",
    descricao: "Clássico, com arco dourado e selo de cera.",
    escaloes: [
      { desde: 30, precoCentimos: 530 },
      { desde: 50, precoCentimos: 450 },
      { desde: 100, precoCentimos: 390 },
    ],
  },
  {
    id: "luxo",
    nome: "Luxo",
    descricao: "Fundos escuros e dourado, para cerimónias de gala.",
    escaloes: [
      { desde: 30, precoCentimos: 610 },
      { desde: 50, precoCentimos: 520 },
      { desde: 100, precoCentimos: 450 },
    ],
  },
]

export function getEstilo(id: EstiloId): Estilo {
  const e = estilos.find((x) => x.id === id)
  if (!e) throw new Error(`Estilo desconhecido: ${id}`)
  return e
}
