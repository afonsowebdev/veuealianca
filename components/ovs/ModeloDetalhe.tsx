import type { CSSProperties } from "react"
import Link from "next/link"
import { InviteMock } from "@/components/ovs/InviteMock"
import { pt } from "@/content/pt"
import { temFormato, type Modelo } from "@/data/modelos"
import { blocoData } from "@/lib/datas"

const P = pt.site.paginas.modelo

/** Corpo da página de um modelo (/modelos/[slug]); serve aos da coleção e aos criados no admin. */
export function ModeloDetalhe({ m, titulo = false }: { m: Modelo; titulo?: boolean }) {
  const d = blocoData(m.exemplo.data, m.exemplo.hora)
  const cores = [
    { rotulo: P.fundo, cor: m.cores.fundo },
    { rotulo: P.nome, cor: m.cores.nome },
    ...(m.arte?.modo === "fundo" ? [] : [{ rotulo: P.moldura, cor: m.cores.moldura }]),
  ]

  return (
    <section className="ovs-sec" aria-label={m.nome}>
      <div className="ovs-wrap ovs-modelo">
        <div className="ovs-modelo-art" style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as CSSProperties}>
          <InviteMock modelo={m} grande />
        </div>
        <div className="ovs-modelo-info">
          {titulo ? <h2 className="ovs-criar-h">{m.nome}</h2> : null}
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
          {(["digital", "impresso"] as const).filter((f) => temFormato(m, f)).map((f) => (
            <div key={f}>
              <p className="ovs-kicker">
                <span className="ovs-kicker-n">( ✦ )</span>
                <span>{P.inclui[f]}</span>
              </p>
              <ul className="ovs-check">
                {P.incluiLista[f].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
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
  )
}
