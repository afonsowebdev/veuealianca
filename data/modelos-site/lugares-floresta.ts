// Modelo «Floresta». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/lugares-floresta.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "lugares-floresta",
  nome: "Floresta",
  tema: "lugares",
  cores: { fundo: "#EEF2E8", alt: "#DFE7D5", tinta: "#1E2717", suave: "#46523C", destaque: "#3F5A2C" },
  letras: { nomes: "tangerine", titulos: "italiana", texto: "eb-garamond" },
  frase: { texto: "Perdemo-nos um no outro e encontrámos o caminho de casa." },
  desenho: {},
}
