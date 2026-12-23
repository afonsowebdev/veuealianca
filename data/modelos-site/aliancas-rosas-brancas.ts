// Modelo «Rosas Brancas». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/aliancas-rosas-brancas.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "aliancas-rosas-brancas",
  nome: "Rosas Brancas",
  tema: "aliancas",
  cores: { fundo: "#FCF7F2", alt: "#F6ECE5", tinta: "#2E1418", suave: "#5A4446", destaque: "#6E1A2C" },
  letras: { nomes: "caligrafica", titulos: "cormorant", texto: "eb-garamond" },
  frase: { texto: "Entre pétalas brancas, prometemos um ao outro o resto das nossas vidas." },
  desenho: { cabecalho: "menu", pagina: "landing" },
}
