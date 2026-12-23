// Modelo «Lacre Verde». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/detalhes-lacre-verde.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "detalhes-lacre-verde",
  nome: "Lacre Verde",
  tema: "detalhes",
  cores: { fundo: "#EDF0EC", alt: "#DEE4DD", tinta: "#1F2A24", suave: "#4A5750", destaque: "#2F5D45" },
  letras: { nomes: "parisienne", titulos: "cinzel", texto: "eb-garamond" },
  frase: { texto: "Põe-me como selo sobre o teu coração, porque o amor é forte como a morte.", autor: "Cântico dos Cânticos 8, 6" },
  desenho: {},
}
