// Catálogo dos modelos do site do casamento: um ficheiro por modelo, nesta pasta.
// Para mudar um modelo, edita-se só o seu ficheiro (e styles/modelos/<slug>.css); os outros não mudam.
// A ordem desta lista é a ordem em que aparecem no site.
import { desenhoPadrao, type DesenhoSite, type ModeloSite } from "./tipos"
import { modelo as aliancasRosasBrancas } from "./aliancas-rosas-brancas"
import { modelo as aliancasLuzQuente } from "./aliancas-luz-quente"
import { modelo as aliancasCaixaMusgo } from "./aliancas-caixa-musgo"
import { modelo as rusticoCeleiro } from "./rustico-celeiro"
import { modelo as rusticoArcoMadeira } from "./rustico-arco-madeira"
import { modelo as rusticoQuintaNoite } from "./rustico-quinta-noite"
import { modelo as lugaresJardim } from "./lugares-jardim"
import { modelo as lugaresFloresta } from "./lugares-floresta"
import { modelo as lugaresPetalas } from "./lugares-petalas"
import { modelo as detalhesVeu } from "./detalhes-veu"
import { modelo as detalhesRamo } from "./detalhes-ramo"
import { modelo as detalhesLacreVerde } from "./detalhes-lacre-verde"

export * from "./tipos"

export const modelosSite: ModeloSite[] = [
  aliancasRosasBrancas,
  aliancasLuzQuente,
  aliancasCaixaMusgo,
  rusticoCeleiro,
  rusticoArcoMadeira,
  rusticoQuintaNoite,
  lugaresJardim,
  lugaresFloresta,
  lugaresPetalas,
  detalhesVeu,
  detalhesRamo,
  detalhesLacreVerde,
]

/** O desenho completo de um modelo (as opções dele por cima das comuns). */
export const desenhoDe = (m: ModeloSite): DesenhoSite => ({ ...desenhoPadrao, ...m.desenho })

/** Data e hora de exemplo, enquanto os noivos não escrevem as suas (os nomes estão em content/pt.ts). */
export const exemploSite = { data: "2027-06-12", hora: "16:00" }

export const modeloSite = (slug?: string): ModeloSite => modelosSite.find((m) => m.slug === slug) ?? modelosSite[0]

/** Ficheiros do vídeo de um modelo. */
export const videoModelo = (slug: string) => ({
  grande: `/videos/modelos/${slug}-1920.mp4`,
  pequeno: `/videos/modelos/${slug}-1280.mp4`,
  capa: `/videos/modelos/${slug}-capa.jpg`,
})
