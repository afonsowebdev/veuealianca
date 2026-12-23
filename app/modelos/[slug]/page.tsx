import type { Metadata } from "next"
import { notFound } from "next/navigation"
import VeuSite from "@/components/ovs/VeuSite"
import { ModeloSiteDetalhe } from "@/components/ovs/ModelosSite"
import { pt } from "@/content/pt"
import { modelosSite, temasSite, videoModelo } from "@/data/modelos-site"

const P = pt.site.paginas.modelo

export const dynamicParams = false

export function generateStaticParams() {
  return modelosSite.map((m) => ({ slug: m.slug }))
}

const procurar = (slug: string) => modelosSite.find((m) => m.slug === slug)

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const m = procurar(params.slug)
  if (!m) return { title: pt.site.paginas.modelos.titulo }
  return { title: m.nome, description: P.site.texto(temasSite.find((t) => t.id === m.tema)?.nome ?? "") }
}

export default function ModeloPage({ params }: { params: { slug: string } }) {
  const m = procurar(params.slug)
  if (!m) notFound()
  const tema = temasSite.find((t) => t.id === m.tema)?.nome
  // o topo da página mostra o vídeo do próprio modelo (o mesmo que abre o site dos noivos)
  const v = videoModelo(m.slug)
  return (
    <VeuSite header={{ kicker: tema ?? P.kicker, title: m.nome, frase: m.frase, video: { src: v.grande, poster: v.capa } }} sections={["slot", "cta"]}>
      <ModeloSiteDetalhe slug={m.slug} />
    </VeuSite>
  )
}
