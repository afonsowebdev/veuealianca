// Coleção de modelos de convite: desenhos originais inspirados nas famílias de estilo das
// referências (pasta referencia/, fora do repositório). Nenhum copia uma imagem ou um layout: o desenho é feito em código (InviteMock).

import type { EstiloId } from "./estilos";
import type { LetraId } from "./personalizar";

/** Em que formato o modelo existe: só digital, só impresso, ou os dois. */
export type FormatoModelo = "digital" | "impresso" | "ambos";

/** Desenho do cartão (components/ovs/InviteMock.tsx). */
export type LayoutModelo =
  | "arco" // moldura em arco com linha dupla
  | "arco-flores" // arco com ramos de flores em aguarela nos cantos
  | "recorte" // painel em arco recortado sobre o fundo, raminho lateral
  | "monograma" // iniciais grandes por trás dos nomes, ramo de oliveira
  | "marmore" // veios dourados sobre fundo de mármore claro
  | "moldura" // moldura retangular dupla com cantos ornamentados
  | "acrilico" // placa translúcida com reflexo e flores num canto
  | "faixa" // faixa de tecido a atravessar o cartão, com selo de cera
  | "onda" // papel em camadas com recorte ondulado
  | "deckle"; // papel artesanal com as margens rasgadas

/** Zonas de texto de um modelo com arte própria (criado no admin). */
export type ZonaId = "texto" | "nomes" | "data" | "local";

export type Zona = {
  id: ZonaId;
  visivel: boolean;
  /** Centro da zona, em % da largura e da altura do convite. */
  x: number;
  y: number;
  /** Largura da zona, em % da largura do convite. */
  largura: number;
  /** Tamanho da letra, em % da largura do convite. */
  tamanho: number;
  alinhar: "left" | "center" | "right";
  letra: LetraId;
  /** Por omissão, a cor dos nomes do modelo. */
  cor?: string;
  /** Só na zona "texto": a frase fixa do modelo (por exemplo "Convidam para o seu casamento"). */
  texto?: string;
};

/**
 * Arte própria carregada no admin. "fundo": a imagem é o convite inteiro e o texto vai nas zonas.
 * "camada": a imagem (de preferência PNG com transparência) fica por cima de um desenho em código.
 */
export type ArteModelo = {
  modo: "fundo" | "camada";
  /** Imagem em data URL (até haver back-end; depois, o endereço no Cloudinary ou R2). */
  src: string;
  /** Só na camada: opacidade de 0 a 1. */
  opacidade?: number;
  zonas?: Zona[];
};

export type Modelo = {
  slug: string;
  nome: string;
  estilo: string;
  /** Estilo para o convite impresso; define o preço (data/estilos.ts). */
  categoria: EstiloId;
  formato: FormatoModelo;
  layout: LayoutModelo;
  /** Aparece na faixa da coleção da página inicial. */
  destaque?: boolean;
  cores: {
    fundo: string;
    nome: string;
    moldura: string;
    /** Flores e pormenores; por omissão, a cor da moldura. */
    flor?: string;
  };
  exemplo: {
    noivos: [string, string];
    data: string; // AAAA-MM-DD
    hora: string; // HH:MM
    local: string;
  };
  /** Fundo escuro: o texto secundário do cartão deve ser claro. */
  escuro: boolean;
  /** Modelos criados no admin com arte própria. */
  arte?: ArteModelo;
};

export const modelos: Modelo[] = [
  {
    slug: "hortensia-azul",
    nome: "Hortênsia Azul",
    estilo: "Arco com hortênsias em aguarela, azul suave",
    categoria: "romantico",
    formato: "digital",
    layout: "arco-flores",
    destaque: true,
    cores: { fundo: "#F6F9FC", nome: "#3F5F80", moldura: "#9DB7D3", flor: "#A9C4E2" },
    exemplo: { noivos: ["Leonor", "Miguel"], data: "2027-05-22", local: "Cascais", hora: "16:00" },
    escuro: false,
  },
  {
    slug: "pessego-em-flor",
    nome: "Pêssego em Flor",
    estilo: "Arco com flores cor de pêssego e folhagem",
    categoria: "romantico",
    formato: "digital",
    layout: "arco-flores",
    destaque: true,
    cores: { fundo: "#FFF8F3", nome: "#94492E", moldura: "#E2A98A", flor: "#F0B49A" },
    exemplo: { noivos: ["Matilde", "Gonçalo"], data: "2027-06-05", local: "Óbidos", hora: "15:00" },
    escuro: false,
  },
  {
    slug: "linha-pura",
    nome: "Linha Pura",
    estilo: "Minimalista, arco recortado e raminho rosa",
    categoria: "moderno",
    formato: "digital",
    layout: "recorte",
    cores: { fundo: "#F3EFEB", nome: "#7A5E4C", moldura: "#E3D7CC", flor: "#D4A9B5" },
    exemplo: { noivos: ["Clara", "Henrique"], data: "2027-04-17", local: "Porto", hora: "16:30" },
    escuro: false,
  },
  {
    slug: "marmore-dourado",
    nome: "Mármore Dourado",
    estilo: "Mármore claro com veios dourados, nomes caligráficos",
    categoria: "elegante",
    formato: "digital",
    layout: "marmore",
    destaque: true,
    cores: { fundo: "#F7F3EC", nome: "#86642A", moldura: "#CBB081", flor: "#D8C29A" },
    exemplo: { noivos: ["Joana", "Ricardo"], data: "2027-09-25", local: "Sintra", hora: "17:00" },
    escuro: false,
  },
  {
    slug: "monograma-oliveira",
    nome: "Monograma & Oliveira",
    estilo: "Iniciais grandes, ramo de oliveira e selo",
    categoria: "elegante",
    formato: "ambos",
    layout: "monograma",
    destaque: true,
    cores: { fundo: "#F4F1EA", nome: "#3F4A3A", moldura: "#A7B09A", flor: "#8C9A78" },
    exemplo: { noivos: ["Alice", "Eduardo"], data: "2027-06-26", local: "Alentejo", hora: "18:00" },
    escuro: false,
  },
  {
    slug: "moldura-real",
    nome: "Moldura Real",
    estilo: "Clássico, moldura dourada com cantos ornamentados",
    categoria: "elegante",
    formato: "impresso",
    layout: "moldura",
    destaque: true,
    cores: { fundo: "#FBF6EC", nome: "#8E6A2C", moldura: "#C9A15A", flor: "#E8D7BC" },
    exemplo: { noivos: ["Sara", "Diogo"], data: "2027-05-15", local: "Coimbra", hora: "15:30" },
    escuro: false,
  },
  {
    slug: "acrilico-floral",
    nome: "Acrílico Floral",
    estilo: "Placa translúcida com rosas bordô",
    categoria: "luxo",
    formato: "impresso",
    layout: "acrilico",
    destaque: true,
    cores: { fundo: "#E9EDEF", nome: "#4E3A3C", moldura: "#FFFFFF", flor: "#8E2C3A" },
    exemplo: { noivos: ["Helena", "Vasco"], data: "2027-11-13", local: "Lisboa", hora: "18:30" },
    escuro: false,
  },
  {
    slug: "faixa-de-seda",
    nome: "Faixa de Seda",
    estilo: "Faixa de tecido marfim com selo de cera dourado",
    categoria: "luxo",
    formato: "impresso",
    layout: "faixa",
    destaque: true,
    cores: { fundo: "#F3EEE6", nome: "#6B5A44", moldura: "#CDB78F", flor: "#C9A15A" },
    exemplo: { noivos: ["Rita", "Bernardo"], data: "2027-07-10", local: "Arrábida", hora: "17:30" },
    escuro: false,
  },
  {
    slug: "onda-de-papel",
    nome: "Onda de Papel",
    estilo: "Papel em camadas com recorte ondulado",
    categoria: "luxo",
    formato: "impresso",
    layout: "onda",
    destaque: true,
    cores: { fundo: "#F1E8DC", nome: "#6E4F34", moldura: "#C7A57A", flor: "#B98A5E" },
    exemplo: { noivos: ["Mariana", "Pedro"], data: "2027-10-09", local: "Douro", hora: "16:00" },
    escuro: false,
  },
  {
    slug: "papel-artesanal",
    nome: "Papel Artesanal",
    estilo: "Margens rasgadas à mão, tons de linho",
    categoria: "rustico",
    formato: "impresso",
    layout: "deckle",
    cores: { fundo: "#EFE6DA", nome: "#5E4634", moldura: "#B99A7A", flor: "#9C7B5C" },
    exemplo: { noivos: ["Beatriz", "Tomás"], data: "2027-09-04", local: "Monsaraz", hora: "17:00" },
    escuro: false,
  },
];

/** O modelo existe no formato pedido? */
export function temFormato(m: Modelo, f: "digital" | "impresso"): boolean {
  return m.formato === "ambos" || m.formato === f;
}

export function getModelo(slug: string): Modelo | undefined {
  return modelos.find((m) => m.slug === slug);
}
