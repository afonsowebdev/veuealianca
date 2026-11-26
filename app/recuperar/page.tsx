import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import { FormRecuperar } from "@/components/ovs/Acesso"
import { pt } from "@/content/pt"

const P = pt.site.paginas.recuperar

export const metadata: Metadata = { title: P.titulo, description: P.descricao, robots: { index: false } }

export default function RecuperarPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "livro" }} sections={["slot"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <FormRecuperar />
      </section>
    </VeuSite>
  )
}
