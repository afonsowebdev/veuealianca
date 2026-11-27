// DADOS DE EXEMPLO para a pré-visualização do painel do cliente (/painel).
// Quando houver back-end, estes dados passam a vir da base de dados da conta.
import type { EstadoDigital, EstadoImpresso } from "./estados"
import type { Plano } from "./planos"

export type InfoCasamento = { nomes: string; data: string; hora: string; cerimonia: string; copo: string }
export type Pagamento = { data: string; descricao: string; valorCentimos: number; pago: boolean; fatura?: string }
export type Movimento<E> = { estado: E; data: string }

type Base = { codigo: string; modelo: string; criadoEm: string; totalCentimos: number; info: InfoCasamento; pagamentos: Pagamento[] }

export type PedidoImpresso = Base & { formato: "impresso"; quantidade: number; estado: EstadoImpresso; historico: Movimento<EstadoImpresso>[]; seguimento?: string }
export type PedidoDigital = Base & {
  formato: "digital"
  plano: Plano["id"]
  estado: EstadoDigital
  historico: Movimento<EstadoDigital>[]
  convidados: { total: number; confirmados: number; recusaram: number }
}
export type Pedido = PedidoImpresso | PedidoDigital

const info: InfoCasamento = {
  nomes: "Beatriz & Rodrigo",
  data: "2027-06-19",
  hora: "15:30",
  cerimonia: "Igreja de São Martinho, Sintra",
  copo: "Quinta da Ribafria, Sintra",
}

export const contaExemplo = {
  nomes: "Beatriz e Rodrigo",
  acessos: [{ nome: "Beatriz", email: "beatriz@exemplo.pt", papel: "Fez o pedido" }],
  pedidos: [
    {
      codigo: "VA-0142",
      formato: "impresso",
      modelo: "moldura-real",
      quantidade: 120,
      criadoEm: "2026-11-10",
      totalCentimos: 47600,
      estado: "prova_enviada",
      historico: [
        { estado: "recebido", data: "2026-11-10" },
        { estado: "pago", data: "2026-11-10" },
        { estado: "prova_enviada", data: "2026-11-14" },
      ],
      info,
      pagamentos: [{ data: "2026-11-10", descricao: "120 convites Moldura Real e portes", valorCentimos: 47600, pago: true, fatura: "FT 2026/142" }],
    },
    {
      codigo: "VA-0157",
      formato: "digital",
      modelo: "hortensia-azul",
      plano: "premium",
      criadoEm: "2026-11-12",
      totalCentimos: 5900,
      estado: "enviado",
      historico: [
        { estado: "criacao", data: "2026-11-12" },
        { estado: "pago", data: "2026-11-15" },
        { estado: "publicado", data: "2026-11-15" },
        { estado: "enviado", data: "2026-11-16" },
      ],
      info,
      pagamentos: [{ data: "2026-11-15", descricao: "Plano Premium", valorCentimos: 5900, pago: true, fatura: "FT 2026/157" }],
      convidados: { total: 80, confirmados: 42, recusaram: 6 },
    },
  ] satisfies Pedido[] as Pedido[],
}
