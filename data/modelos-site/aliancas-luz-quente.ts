// Modelo «Luz Quente». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/aliancas-luz-quente.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "aliancas-luz-quente",
  nome: "Luz Quente",
  tema: "aliancas",
  escuro: true,
  cores: { fundo: "#17110F", alt: "#221917", tinta: "#F2E6DF", suave: "#C9B6AD", destaque: "#D3A28C" },
  letras: { nomes: "great-vibes", titulos: "playfair-display", texto: "eb-garamond" },
  frase: { texto: "Amor é fogo que arde sem se ver.", autor: "Luís de Camões" },
  desenho: {},
}
