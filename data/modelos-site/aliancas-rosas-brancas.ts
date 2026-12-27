// Modelo «Rosas Brancas». Tudo o que se muda aqui vale só para este modelo.
// - cores e letras: o aspeto base (os noivos podem trocar a cor de destaque e as letras no editor);
// - desenho: opções prontas (ver DesenhoSite em ./tipos.ts); sem desenho, fica o aspeto comum;
// - o resto (formas, espaços, ornamentos): styles/modelos/aliancas-rosas-brancas.css
import type { ModeloSite } from "./tipos"

export const modelo: ModeloSite = {
  slug: "aliancas-rosas-brancas",
  nome: "Rosas Brancas",
  tema: "aliancas",
  cores: { fundo: "#F7F5EE", alt: "#EEEBE0", tinta: "#2F2E26", suave: "#5E5C50", destaque: "#7A5E26" },
  // tema escuro: castanho-moca quente (não muito escuro), marfim e dourado claro; contraste AA (texto ≥ 6,4:1)
  coresEscuras: { fundo: "#3A352E", alt: "#453F36", tinta: "#F6F0E4", suave: "#D6CCB9", destaque: "#E3C892" },
  // fotografias de rosas e pétalas brancas (originais em rosas-brancas-png/, versões leves em public/modelos-site/rosas-brancas/)
  ornamentos: {
    petalas: [1, 2, 3, 4].map((n) => `/modelos-site/rosas-brancas/petala-${n}.webp`),
    programa: "/modelos-site/rosas-brancas/arranjo-rosas-jasmim.webp",
    presentes: "/modelos-site/rosas-brancas/flores-rosas.webp",
    // fita e lacre em champanhe dourado (23/12/2026: saíram a fita rosa e o lacre vermelho, fora da paleta)
    envelope: "/modelos-site/rosas-brancas/envelope-fita-ouro.webp",
    envelopeResposta: "/modelos-site/rosas-brancas/envelope-lacre-ouro.webp",
    historia: "/modelos-site/rosas-brancas/duas-rosas-1.webp",
    alojamento: "/modelos-site/rosas-brancas/duas-rosas-2.webp",
    faixa: "/modelos-site/rosas-brancas/buque-rosas-brancas.webp",
    faixaFundo: "/modelos-site/rosas-brancas/petalas-espalhadas.webp",
    perguntas: "/modelos-site/rosas-brancas/petalas-caindo.webp",
    rodape: "/modelos-site/rosas-brancas/ramo-rosas-botoes.webp",
  },
  letras: { nomes: "caligrafica", titulos: "cormorant", texto: "eb-garamond" },
  frase: { texto: "Entre pétalas brancas, prometemos um ao outro o resto das nossas vidas." },
  desenho: { cabecalho: "menu", pagina: "landing", centro: "aberto" },
}
