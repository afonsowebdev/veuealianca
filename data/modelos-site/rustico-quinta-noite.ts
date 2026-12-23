// Modelo «Quinta à Noite». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/rustico-quinta-noite.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "rustico-quinta-noite",
  nome: "Quinta à Noite",
  tema: "rusticos",
  escuro: true,
  cores: { fundo: "#12100C", alt: "#1D1A14", tinta: "#EFE6D6", suave: "#BFB29E", destaque: "#E2B866" },
  letras: { nomes: "monsieur-la-doulaise", titulos: "cinzel", texto: "inter" },
  frase: { texto: "Debaixo das mesmas estrelas, escolhemo-nos para sempre." },
  desenho: {},
}
