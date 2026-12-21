// Planos e preços (proposta; os valores podem mudar). Fonte: secção 3 do CLAUDE.md.
// Para mudar um preço, altera apenas este ficheiro.

export type Plano = {
  id: "essencial" | "premium" | "completo" | "profissional";
  nome: string;
  preco: number; // em euros
  periodo: "casamento" | "mes";
  descricao: string;
  inclui: string[];
  destaque: boolean;
};

export const planos: Plano[] = [
  {
    id: "essencial",
    nome: "Essencial",
    preco: 29,
    periodo: "casamento",
    descricao: "O convite e as confirmações.",
    inclui: [
      "Site com endereço próprio",
      "Confirmação de presença",
      "Programa e locais com mapa",
      "Português e inglês",
      "Online até 12 meses depois do casamento",
    ],
    destaque: false,
  },
  {
    id: "premium",
    nome: "Premium",
    preco: 59,
    periodo: "casamento",
    descricao: "O site completo, com lista de presentes.",
    inclui: [
      "Tudo o que está no Essencial",
      "Lista de presentes com MB Way e IBAN",
      "Painel com respostas em tempo real",
      "Lembretes por WhatsApp",
      "Planta de mesas e exportação para Excel",
    ],
    destaque: true,
  },
  {
    id: "completo",
    nome: "Completo",
    preco: 99,
    periodo: "casamento",
    descricao: "Tudo, incluindo o dia do casamento.",
    inclui: [
      "Tudo o que está no Premium",
      "Modo Dia do casamento",
      "Check-in por QR code",
      "Álbum partilhado e livro de mensagens",
      "Avisos aos convidados",
    ],
    destaque: false,
  },
  {
    id: "profissional",
    nome: "Profissional",
    preco: 39,
    periodo: "mes",
    descricao: "Para organizadoras e quintas com vários casamentos.",
    inclui: ["Vários eventos", "Acesso da equipa"],
    destaque: false,
  },
];

/** Os três planos por casamento mostrados na página inicial. */
export const planosCasamento = planos.filter((p) => p.periodo === "casamento");

export function formatarPreco(valor: number): string {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(valor);
}
