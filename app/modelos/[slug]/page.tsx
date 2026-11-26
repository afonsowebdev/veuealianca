import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import VeuSite from "@/components/ovs/VeuSite"
import { InviteMock } from "@/components/ovs/InviteMock"
import { pt } from "@/content/pt"
import { getModelo, modelos } from "@/data/modelos"
import { blocoData } from "@/lib/datas"

const P = pt.site.paginas.modelo

export function generateStaticParams() {
  return modelos.map((m) => ({ slug: m.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const m = getModelo(params.slug)
  if (!m) return {}
  return { title: m.nome, description: `${pt.site.paginas.modelos.titulo}: ${m.nome}. ${m.estilo}.` }
}

export default function ModeloPage({ params }: { params: { slug: string } }) {
  const m = getModelo(params.slug)
  if (!m) notFound()
  const d = blocoData(m.exemplo.data, m.exemplo.hora)
  const cores = [
    { rotulo: P.fundo, cor: m.cores.fundo },
    { rotulo: P.nome, cor: m.cores.nome },
    { rotulo: P.moldura, cor: m.cores.moldura },
  ]

  return (
    <VeuSite header={{ kicker: P.kicker, title: m.nome, text: m.estilo, video: "cabecalho" }} sections={["slot", "colecao", "cta"]}>
      <section className="ovs-sec" aria-label={m.nome}>
        <div className="ovs-wrap ovs-modelo">
          <div className="ovs-modelo-art" style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as CSSProperties}>
            <InviteMock modelo={m} grande />
          </div>
          <div className="ovs-modelo-info">
            <dl>
              <div>
                <dt>{P.estilo}</dt>
                <dd>{m.estilo}</dd>
              </div>
              <div>
                <dt>{P.cores}</dt>
                <dd>
                  <span className="ovs-swatches">
                    {cores.map((c) => (
                      <span key={c.rotulo}>
                        <i style={{ "--sw": c.cor } as CSSProperties} />
                        {c.rotulo}
                      </span>
                    ))}
                  </span>
                </dd>
              </div>
              <div>
                <dt>{P.exemplo}</dt>
                <dd>
                  {m.exemplo.noivos[0]} &amp; {m.exemplo.noivos[1]} · {d.diaSemana}, {d.dia} de {d.mes} de {d.ano} · {m.exemplo.local}
                </dd>
              </div>
            </dl>
            <div>
              <p className="ovs-kicker">
                <span className="ovs-kicker-n">( ✦ )</span>
                <span>{P.inclui}</span>
              </p>
              <ul className="ovs-check">
                {P.incluiLista.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="ovs-actions">
              <Link className="ovs-btn ovs-btn-dark" href={`/criar?modelo=${m.slug}`}>
                {P.escolher}
              </Link>
              <Link className="ovs-btn ovs-btn-line" href="/precos">
                {P.verPrecos}
              </Link>
              <Link className="ovs-btn ovs-btn-line" href="/modelos">
                {P.outros}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </VeuSite>
  )
}
