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
    descricao: "O vosso site, com as respostas dos convidados.",
    inclui: [
      "Site do casamento, com envelope e música",
      "Confirmação de presença",
      "Mapa com Google Maps e Waze",
      "Até 100 convidados",
    ],
    destaque: false,
  },
  {
    id: "premium",
    nome: "Premium",
    preco: 59,
    periodo: "casamento",
    descricao: "Para quem quer tratar também das mesas e dos presentes.",
    inclui: [
      "Tudo do Essencial",
      "Convidados ilimitados",
      "Lista de presentes com MB Way",
      "Planta de mesas",
      "Estatísticas: quem recebeu, abriu e confirmou",
    ],
    destaque: true,
  },
  {
    id: "completo",
    nome: "Completo",
    preco: 99,
    periodo: "casamento",
    descricao: "Para usar também no dia do casamento.",
    inclui: [
      "Tudo do Premium",
      "Modo “Dia do casamento”",
      "Fotos e check-in por QR",
      "Livro de mensagens",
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
