// Modelo «Celeiro». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/rustico-celeiro.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "rustico-celeiro",
  nome: "Celeiro",
  tema: "rusticos",
  cores: { fundo: "#F6EFE2", alt: "#EDE1CC", tinta: "#3B2416", suave: "#6A4E3A", destaque: "#88501E" },
  letras: { nomes: "parisienne", titulos: "forum", texto: "josefin-sans" },
  frase: { texto: "Uma mesa comprida, as pessoas que amamos e um sim que dura a vida inteira." },
  desenho: {},
}
