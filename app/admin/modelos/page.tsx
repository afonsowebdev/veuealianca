import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import AdminModelos from "@/components/ovs/AdminModelos"
import { pt } from "@/content/pt"

const P = pt.site.paginas.admin

// Página interna: fora dos motores de busca e sem ligação no menu.
export const metadata: Metadata = { title: P.titulo, description: P.descricao, robots: { index: false, follow: false } }

export default function AdminModelosPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "cabecalho", soCapa: true }} sections={["slot"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <AdminModelos />
      </section>
    </VeuSite>
  )
}
