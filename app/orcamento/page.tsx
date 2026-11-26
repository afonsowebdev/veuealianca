import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import PedidoOrcamento from "@/components/ovs/PedidoOrcamento"
import { pt } from "@/content/pt"

const P = pt.site.paginas.orcamento

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function OrcamentoPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "livro" }} sections={["slot", "faq"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <PedidoOrcamento />
      </section>
    </VeuSite>
  )
}
