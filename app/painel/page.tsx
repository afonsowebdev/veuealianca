import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import Painel from "@/components/ovs/Painel"
import { pt } from "@/content/pt"
import { contaExemplo } from "@/data/painel-exemplo"

const P = pt.site.paginas.painel

export const metadata: Metadata = { title: P.titulo, description: P.descricao, robots: { index: false } }

export default function PainelPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title(contaExemplo.nomes), text: P.text, video: "cabecalho", soCapa: true }} sections={["slot"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <Painel />
      </section>
    </VeuSite>
  )
}
