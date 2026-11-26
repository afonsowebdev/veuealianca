// Cálculo do preço dos convites impressos. Usa só os dados de data/; não tem valores próprios.
import { getEstilo, type EstiloId, type Escalao } from "@/data/estilos"
import { zonaDoCodigoPostal, type Zona } from "@/data/portes"

export type OrcamentoImpresso = {
  quantidade: number
  minimo: number
  escalao: Escalao
  subtotalCentimos: number
  zona?: Zona
  portesCentimos?: number
  /** Só existe quando há código postal válido. */
  totalCentimos?: number
  /** O escalão seguinte, para mostrar "com X convites, cada um passa a custar Y". */
  proximo?: Escalao
}

/** `undefined` se a quantidade estiver abaixo do mínimo do estilo. */
export function calcularImpresso(estiloId: EstiloId, quantidade: number, codigoPostal?: string): OrcamentoImpresso | undefined {
  const { escaloes } = getEstilo(estiloId)
  const minimo = escaloes[0].desde
  const q = Math.floor(quantidade)
  if (!Number.isFinite(q) || q < minimo) return undefined

  const escalao = [...escaloes].reverse().find((e) => q >= e.desde)!
  const proximo = escaloes.find((e) => e.desde > q)
  const subtotalCentimos = escalao.precoCentimos * q
  const zona = codigoPostal ? zonaDoCodigoPostal(codigoPostal) : undefined

  return {
    quantidade: q,
    minimo,
    escalao,
    subtotalCentimos,
    proximo,
    zona,
    portesCentimos: zona?.precoCentimos,
    totalCentimos: zona ? subtotalCentimos + zona.precoCentimos : undefined,
  }
}

const formato = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" })

/** 46800 → "468,00 €" */
export function euros(centimos: number): string {
  return formato.format(centimos / 100)
}
