// Modelo «Pétalas». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/lugares-petalas.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "lugares-petalas",
  nome: "Pétalas",
  tema: "lugares",
  cores: { fundo: "#FAF3EE", alt: "#F2E5DC", tinta: "#3A2F28", suave: "#6A5A50", destaque: "#8A5047" },
  letras: { nomes: "great-vibes", titulos: "cormorant", texto: "inter" },
  frase: { texto: "Em cada pétala, um dia contigo. Em todas, um para sempre." },
  desenho: {},
}
