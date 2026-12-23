// Modelo «Arco de Madeira». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/rustico-arco-madeira.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "rustico-arco-madeira",
  nome: "Arco de Madeira",
  tema: "rusticos",
  cores: { fundo: "#F3F6F8", alt: "#E3EAEF", tinta: "#24302F", suave: "#4E5C5B", destaque: "#4A6A88" },
  letras: { nomes: "italianno", titulos: "marcellus", texto: "josefin-sans" },
  frase: { texto: "Que não seja imortal, posto que é chama, mas que seja infinito enquanto dure.", autor: "Vinicius de Moraes" },
  desenho: {},
}
