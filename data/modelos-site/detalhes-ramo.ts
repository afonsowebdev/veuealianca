// Modelo «Ramo». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/detalhes-ramo.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "detalhes-ramo",
  nome: "Ramo",
  tema: "detalhes",
  cores: { fundo: "#FAF6F0", alt: "#F0E9DD", tinta: "#34301F", suave: "#625C48", destaque: "#4F6390" },
  letras: { nomes: "allura", titulos: "playfair-display", texto: "josefin-sans" },
  frase: { texto: "De todas as flores que colhemos, a mais bonita foi escolhermo-nos." },
  desenho: {},
}
