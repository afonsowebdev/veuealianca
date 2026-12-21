import type { Metadata } from "next"
import Link from "next/link"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.sobre

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function SobrePage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, video: "sobre" }} sections={["slot", "processo", "cta"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <div className="ovs-wrap ovs-sobre">
          {P.paragrafos.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <div className="ovs-actions">
            <Link className="ovs-btn ovs-btn-dark" href="/criar">
              {P.criar}
            </Link>
            <Link className="ovs-btn ovs-btn-line" href="/orcamento">
              {P.orcamento}
            </Link>
          </div>
        </div>
        <ul className="ovs-wrap ovs-contact-grid ovs-sobre-valores">
          {P.compromissos.map((t, i) => (
            <li key={t} className="ovs-contact">
              <span className="ovs-kicker-n" aria-hidden="true">
                ( {String(i + 1).padStart(2, "0")} )
              </span>
              <p>{t}</p>
            </li>
          ))}
        </ul>
      </section>
    </VeuSite>
  )
}
