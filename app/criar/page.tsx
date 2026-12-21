import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import CriarConvite from "@/components/ovs/CriarConvite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.criar

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function CriarPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "criar", baixo: true }} sections={["slot", "faq"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <CriarConvite />
      </section>
    </VeuSite>
  )
}
