import type { Metadata } from "next"
import Link from "next/link"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.sobre

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function SobrePage() {
  return (
    <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "jardim" }} sections={["slot", "processo", "cta"]}>
      <section className="ovs-sec" aria-label={P.titulo}>
        <div className="ovs-wrap ovs-sobre">
          <div className="ovs-sobre-hist">
            <h2>{P.historia.h}</h2>
            <div className="ovs-prose">
              {P.historia.paragrafos.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="ovs-actions">
              <Link className="ovs-btn ovs-btn-dark" href="/criar">
                {P.criar}
              </Link>
              <Link className="ovs-btn ovs-btn-line" href="/orcamento">
                {P.orcamento}
              </Link>
            </div>
          </div>
          <article className="ovs-contact ovs-sobre-fundador">
            <p className="ovs-kicker">
              <span className="ovs-kicker-n">( ✦ )</span>
              <span>{P.fundador.kicker}</span>
            </p>
            <h2>{P.fundador.nome}</h2>
            <p className="ovs-sobre-papel">{P.fundador.papel}</p>
            <p>{P.fundador.texto}</p>
          </article>
        </div>
        <div className="ovs-wrap ovs-contact-grid ovs-sobre-valores">
          {P.valores.itens.map((v, i) => (
            <article key={v.t} className="ovs-contact">
              <p className="ovs-kicker">
                <span className="ovs-kicker-n">( {String(i + 1).padStart(2, "0")} )</span>
                <span>{P.valores.kicker}</span>
              </p>
              <h2>{v.t}</h2>
              <p>{v.d}</p>
            </article>
          ))}
        </div>
      </section>
    </VeuSite>
  )
}
