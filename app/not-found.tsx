import Link from "next/link"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

export default function NotFound() {
  const t = pt.naoEncontrado
  return (
    <VeuSite header={{ kicker: "404", title: t.texto }} sections={["slot"]}>
      <section className="ovs-sec">
        <div className="ovs-wrap ovs-actions">
          <Link className="ovs-btn ovs-btn-dark" href="/">
            {t.voltar}
          </Link>
        </div>
      </section>
    </VeuSite>
  )
}
