import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import { ModeloDetalhe } from "@/components/ovs/ModeloDetalhe"
import ModeloLocal from "@/components/ovs/ModeloLocal"
import { pt } from "@/content/pt"
import { getModelo, modelos } from "@/data/modelos"

const P = pt.site.paginas.modelo

export function generateStaticParams() {
  return modelos.map((m) => ({ slug: m.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const m = getModelo(params.slug)
  if (!m) return { title: pt.site.paginas.modelos.titulo }
  return { title: m.nome, description: `${pt.site.paginas.modelos.titulo}: ${m.nome}. ${m.estilo}.` }
}

export default function ModeloPage({ params }: { params: { slug: string } }) {
  const m = getModelo(params.slug)
  // modelos criados no admin: por agora só existem no browser, por isso lêem-se lá
  if (!m)
    return (
      <VeuSite header={{ kicker: P.kicker, title: pt.site.paginas.modelos.titulo, video: "cabecalho" }} sections={["slot", "colecao", "cta"]}>
        <ModeloLocal slug={params.slug} />
      </VeuSite>
    )

  return (
    <VeuSite header={{ kicker: P.kicker, title: m.nome, text: m.estilo, video: "cabecalho" }} sections={["slot", "colecao", "cta"]}>
      <ModeloDetalhe m={m} />
    </VeuSite>
  )
}
