import type { Metadata } from "next"
import Link from "next/link"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.contactos

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function ContactosPage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "contactosAjuda" }} sections={["slot", "faq", "cta"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <div className="ovs-wrap ovs-contact-grid">
          <article className="ovs-contact">
            <p className="ovs-kicker">
              <span className="ovs-kicker-n">( 01 )</span>
              <span>{P.email}</span>
            </p>
            <h2>{pt.marca.email}</h2>
            <p>{P.emailTexto}</p>
            <a className="ovs-btn ovs-btn-dark" href={"mailto:" + pt.marca.email}>
              {pt.marca.email}
            </a>
          </article>
          <article className="ovs-contact">
            <p className="ovs-kicker">
              <span className="ovs-kicker-n">( 02 )</span>
              <span>{P.instagram}</span>
            </p>
            <h2>{pt.marca.instagram}</h2>
            <p>{P.instagramTexto}</p>
            <a className="ovs-btn ovs-btn-line" href={pt.marca.instagramUrl} target="_blank" rel="noopener noreferrer">
              {P.seguir}
            </a>
          </article>
          <article className="ovs-contact">
            <p className="ovs-kicker">
              <span className="ovs-kicker-n">( 03 )</span>
              <span>{pt.site.precos.profissional.kicker}</span>
            </p>
            <h2>{P.profissionais}</h2>
            <p>{P.profissionaisTexto}</p>
            <Link className="ovs-btn ovs-btn-line" href="/precos">
              {pt.site.ui.precos}
            </Link>
          </article>
        </div>
      </section>
    </VeuSite>
  )
}
