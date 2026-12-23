import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import PainelSite from "@/components/ovs/PainelSite"
import { pt, simulacao as SIM } from "@/content/pt"

const P = pt.site.paginas.painel

export const metadata: Metadata = { title: P.titulo, description: P.descricao, robots: { index: false } }

export default function PainelPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: SIM.painel.cabecalho, text: SIM.painel.cabecalhoTexto, video: "cabecalho", soCapa: true }} sections={["slot"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <PainelSite />
      </section>
    </VeuSite>
  )
}
