// Modelo «Jardim». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/lugares-jardim.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "lugares-jardim",
  nome: "Jardim",
  tema: "lugares",
  cores: { fundo: "#F4F3EC", alt: "#E7E6D8", tinta: "#2C3020", suave: "#565A46", destaque: "#5C6830" },
  letras: { nomes: "alex-brush", titulos: "bodoni-moda", texto: "inter" },
  frase: { texto: "O amor tudo sofre, tudo crê, tudo espera, tudo suporta.", autor: "1 Coríntios 13, 7" },
  desenho: {},
}
