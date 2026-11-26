// Estados dos pedidos, pela ordem em que acontecem (secção 13 do CLAUDE.md).
// O back-end vai usar os mesmos `id`.

export type EstadoImpresso = "recebido" | "pago" | "prova_enviada" | "prova_aprovada" | "impressao" | "enviado" | "entregue"
export type EstadoDigital = "criacao" | "pago" | "publicado" | "enviado"

export const estadosImpresso: { id: EstadoImpresso; nome: string }[] = [
  { id: "recebido", nome: "Pedido recebido" },
  { id: "pago", nome: "Pagamento confirmado" },
  { id: "prova_enviada", nome: "Prova enviada" },
  { id: "prova_aprovada", nome: "Prova aprovada" },
  { id: "impressao", nome: "Em impressão" },
  { id: "enviado", nome: "Enviado" },
  { id: "entregue", nome: "Entregue" },
]

export const estadosDigital: { id: EstadoDigital; nome: string }[] = [
  { id: "criacao", nome: "Em criação" },
  { id: "pago", nome: "Pago" },
  { id: "publicado", nome: "Publicado" },
  { id: "enviado", nome: "Enviado aos convidados" },
]
