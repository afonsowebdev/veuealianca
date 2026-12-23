// Modelo «Véu». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/detalhes-veu.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "detalhes-veu",
  nome: "Véu",
  tema: "detalhes",
  cores: { fundo: "#F7F6F8", alt: "#ECEAEE", tinta: "#232226", suave: "#5A5760", destaque: "#625D68" },
  letras: { nomes: "pinyon-script", titulos: "bodoni-moda", texto: "inter" },
  frase: { texto: "Por baixo do véu, o mesmo olhar do primeiro dia." },
  desenho: {},
}
