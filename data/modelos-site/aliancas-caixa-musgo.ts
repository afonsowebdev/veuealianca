// Modelo «Caixa de Musgo». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/aliancas-caixa-musgo.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "aliancas-caixa-musgo",
  nome: "Caixa de Musgo",
  tema: "aliancas",
  cores: { fundo: "#F1EEE4", alt: "#E5E2D2", tinta: "#23261A", suave: "#525540", destaque: "#7E5236" },
  letras: { nomes: "allura", titulos: "cormorant", texto: "eb-garamond" },
  frase: { texto: "Guardámos o melhor de nós numa promessa pequena, do tamanho de um anel." },
  desenho: {},
}
