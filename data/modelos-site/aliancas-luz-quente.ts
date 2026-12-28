// Modelo «Luz Quente». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/aliancas-luz-quente.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "aliancas-luz-quente",
  nome: "Luz Quente",
  tema: "aliancas",
  // 28/12/2026: desenho de página em secções a partir da referência do Francisco (topo escuro com as mãos e as
  // alianças, marfim rosado, bordô e pêssego). Contraste AA: tinta 15,6:1, suave 8:1, bordô 9,5:1 sobre o fundo.
  cores: { fundo: "#FBF4EB", alt: "#F5E8DA", tinta: "#2E1418", suave: "#5E4446", destaque: "#7B1830" },
  // 28/12/2026: as mesmas fotografias de rosas e pétalas brancas do Rosas Brancas (sem desenhos feitos por IA)
  ornamentos: {
    petalas: [1, 2, 3, 4].map((n) => `/modelos-site/rosas-brancas/petala-${n}.webp`),
    programa: "/modelos-site/rosas-brancas/arranjo-rosas-jasmim.webp",
    presentes: "/modelos-site/rosas-brancas/flores-rosas.webp",
    historia: "/modelos-site/rosas-brancas/duas-rosas-1.webp",
    alojamento: "/modelos-site/rosas-brancas/duas-rosas-2.webp",
    perguntas: "/modelos-site/rosas-brancas/petalas-caindo.webp",
    rodape: "/modelos-site/rosas-brancas/ramo-rosas-botoes.webp",
  },
  letras: { nomes: "caligrafica", titulos: "playfair-display", texto: "eb-garamond" },
  frase: { texto: "Assim, eles já não são dois, mas uma só carne. Portanto, o que Deus uniu, ninguém separe.", autor: "Mateus 19,6" },
  desenho: { cabecalho: "menu", pagina: "landing", cartoes: true },
}
