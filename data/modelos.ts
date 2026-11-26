// Coleção de modelos de convite (v1). Fonte: secção 8 do CLAUDE.md.

import type { EstiloId } from "./estilos";

export type Modelo = {
  slug: string;
  nome: string;
  estilo: string;
  /** Estilo para o convite impresso; define o preço (data/estilos.ts). */
  categoria: EstiloId;
  cores: {
    fundo: string;
    nome: string;
    moldura: string;
  };
  exemplo: {
    noivos: [string, string];
    data: string; // AAAA-MM-DD
    hora: string; // HH:MM
    local: string;
  };
  /** Fundo escuro: o texto secundário do cartão deve ser claro. */
  escuro: boolean;
};

export const modelos: Modelo[] = [
  {
    slug: "marfim-e-ouro",
    nome: "Marfim & Ouro",
    estilo: "Clássico, arco dourado, rosas brancas, selo",
    categoria: "elegante",
    cores: { fundo: "#FFFDF8", nome: "#7A5A22", moldura: "#C9A96E" },
    exemplo: { noivos: ["Beatriz", "Rodrigo"], data: "2027-06-19", local: "Sintra", hora: "15:30" },
    escuro: false,
  },
  {
    slug: "blush-romantico",
    nome: "Blush Romântico",
    estilo: "Rosas rosa e bordô, pétalas a cair",
    categoria: "romantico",
    cores: { fundo: "#F8E6E3", nome: "#8E4A4E", moldura: "#C98B8B" },
    exemplo: { noivos: ["Inês", "Tiago"], data: "2027-07-24", local: "Douro", hora: "16:00" },
    escuro: false,
  },
  {
    slug: "bordo-real",
    nome: "Bordô Real",
    estilo: "Gala, outono/inverno",
    categoria: "luxo",
    cores: { fundo: "#5C1424", nome: "#E6C98A", moldura: "#C9A15A" },
    exemplo: { noivos: ["Carolina", "Afonso"], data: "2027-10-16", local: "Lisboa", hora: "17:00" },
    escuro: true,
  },
  {
    slug: "terracota",
    nome: "Terracota",
    estilo: "Campo, rosas laranja, pôr do sol",
    categoria: "rustico",
    cores: { fundo: "#F6E6D6", nome: "#9A4A24", moldura: "#C46A3E" },
    exemplo: { noivos: ["Marta", "Nuno"], data: "2027-09-11", local: "Évora", hora: "16:30" },
    escuro: false,
  },
  {
    slug: "salvia-minimal",
    nome: "Sálvia Minimal",
    estilo: "Moderno, ramo de oliveira",
    categoria: "moderno",
    cores: { fundo: "#E6EADF", nome: "#3E4A35", moldura: "#8C9A78" },
    exemplo: { noivos: ["Sofia", "Duarte"], data: "2027-10-02", local: "Comporta", hora: "17:30" },
    escuro: false,
  },
  {
    slug: "esmeralda-e-ouro",
    nome: "Esmeralda & Ouro",
    estilo: "Assinatura, padrão geométrico africano",
    categoria: "luxo",
    cores: { fundo: "#0F3B30", nome: "#E2C688", moldura: "#C9A15A" },
    exemplo: { noivos: ["Nzinga", "Kiala"], data: "2027-10-16", local: "Lisboa", hora: "16:00" },
    escuro: true,
  },
];

export function getModelo(slug: string): Modelo | undefined {
  return modelos.find((m) => m.slug === slug);
}
