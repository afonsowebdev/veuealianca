"use client"

// Os modelos de site (data/modelos-site.ts) apresentados dentro dos mockups dos aparelhos (data/mockups.ts):
// a grelha de /modelos e a página de cada modelo (/modelos/[slug]). O site lá dentro é o mesmo que o
// convidado vê (SiteCasal), com os nomes e a data de exemplo.
import * as React from "react"
import type { CSSProperties } from "react"
import Link from "next/link"
import { pt } from "@/content/pt"
import { modelosSite, temasSite, type ModeloSite, type TemaSite } from "@/data/modelos-site"
import { mockupPadrao, mockupsDe } from "@/data/mockups"
import { nomeLetra } from "@/data/fontes"
import { estiloSite, siteInicial } from "@/lib/site"
import Aparelho from "@/components/ovs/Dispositivo"
import SiteCasal, { type Lingua } from "@/components/ovs/SiteCasal"

const G = pt.site.paginas.modelos.galeria
const D = pt.site.paginas.modelo.site
const NOMES_LETRAS = pt.site.paginas.criar.personalizar.letras

const computadores = mockupsDe("computador")
/** Cada modelo num computador diferente, para a grelha não ficar repetida; o telemóvel é sempre o iPhone 18 Pro Max. */
const aparelhosDe = (i: number) => ({ pc: computadores[i % computadores.length].id, tel: mockupPadrao.telemovel })

const criarCom = (slug: string) => `/criar?formato=digital&modelo=${slug}`
const enderecoExemplo = (m: ModeloSite) => `${siteInicial(m.slug, pt.site.paginas.criar.site.exemplos.nomes[0], pt.site.paginas.criar.site.exemplos.nomes[1]).endereco}.veuealianca.pt`

/** Os dados que os noivos já escreveram no /criar (nomes, data e hora); sem eles fica o exemplo. */
export type DadosCena = { nome1?: string; nome2?: string; data?: string; hora?: string }

/** O site de exemplo do modelo, como o convidado o vê. */
function SiteExemplo({ modelo, dados }: { modelo: ModeloSite; dados?: DadosCena }) {
  const { nome1 = "", nome2 = "", data = "", hora = "" } = dados ?? {}
  const site = React.useMemo(() => {
    const s = siteInicial(modelo.slug, nome1.trim(), nome2.trim(), data, hora)
    return { ...s, presentes: { ...s.presentes, ...pt.site.paginas.criar.site.exemplos.presentesDemo } }
  }, [modelo.slug, nome1, nome2, data, hora])
  const [lingua, setLingua] = React.useState<Lingua>("pt")
  return <SiteCasal site={site} modelo={modelo} modo="editor" lingua={lingua} onLingua={setLingua} />
}

/** Computador com o telemóvel à frente, no canto. */
export function Cena({ modelo, i, estatico, dados }: { modelo: ModeloSite; i: number; estatico?: boolean; dados?: DadosCena }) {
  const e = estiloSite(modelo, { cor: "modelo" })
  const a = aparelhosDe(i)
  const proprio = dados?.nome1?.trim() && dados?.nome2?.trim() ? siteInicial(modelo.slug, dados.nome1.trim(), dados.nome2.trim()).endereco : undefined
  const endereco = proprio ? `${proprio}.veuealianca.pt` : enderecoExemplo(modelo)
  return (
    <div className="mo-cena" role="img" aria-label={G.cena(modelo.nome)}>
      <Aparelho aparelho={a.pc} endereco={endereco} fundo={e.fundo} tinta={e.tinta} estatico={estatico} className="mo-pc">
        <SiteExemplo modelo={modelo} dados={dados} />
      </Aparelho>
      <Aparelho aparelho={a.tel} fundo={e.fundo} tinta={e.tinta} estatico={estatico} className="mo-tel">
        <SiteExemplo modelo={modelo} dados={dados} />
      </Aparelho>
    </div>
  )
}

function Cores({ modelo }: { modelo: ModeloSite }) {
  return (
    <span className="mo-cores" aria-hidden="true">
      {[modelo.cores.fundo, modelo.cores.destaque, modelo.cores.tinta].map((c) => (
        <i key={c} style={{ background: c }} />
      ))}
    </span>
  )
}

/* ———————————————————————————————— /modelos ———————————————————————————————— */

export default function GaleriaModelos() {
  const [tema, setTema] = React.useState<TemaSite | "todos">("todos")
  const lista = tema === "todos" ? modelosSite : modelosSite.filter((m) => m.tema === tema)
  return (
    <section className="ovs-sec mo" aria-label={pt.site.paginas.modelos.titulo}>
      <div className="ovs-wrap">
        <div className="mo-tabs" role="group" aria-label={G.filtro}>
          {(["todos", ...temasSite.map((t) => t.id)] as const).map((t) => (
            <button key={t} type="button" className="mo-tab" aria-pressed={tema === t} onClick={() => setTema(t)}>
              {t === "todos" ? G.todos : temasSite.find((x) => x.id === t)?.nome}
              <sup className="mo-tab-n">{t === "todos" ? modelosSite.length : modelosSite.filter((m) => m.tema === t).length}</sup>
            </button>
          ))}
        </div>
        <ul className="mo-grelha" aria-live="polite">
          {lista.map((m) => (
            <li key={m.slug} className="mo-cartao" style={{ "--mo-cor": m.cores.destaque } as CSSProperties}>
              <Cena modelo={m} i={modelosSite.indexOf(m)} estatico />
              <div className="mo-info">
                <div>
                  <p className="mo-tema">{temasSite.find((t) => t.id === m.tema)?.nome}</p>
                  <h2 className="mo-nome">
                    <Link href={`/modelos/${m.slug}`} className="mo-link">
                      {m.nome}
                    </Link>
                  </h2>
                </div>
                <Cores modelo={m} />
              </div>
              <div className="mo-acoes">
                <span className="ovs-btn ovs-btn-line ovs-btn-sm" aria-hidden="true">
                  {G.ver}
                </span>
                <Link href={criarCom(m.slug)} className="ovs-btn ovs-btn-dark ovs-btn-sm mo-criar">
                  {G.criar}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mo-nota">{G.nota}</p>
      </div>
    </section>
  )
}

/* ———————————————————————————————— /modelos/[slug] ———————————————————————————————— */

export function ModeloSiteDetalhe({ slug }: { slug: string }) {
  const i = Math.max(0, modelosSite.findIndex((m) => m.slug === slug))
  const m = modelosSite[i]
  const ant = modelosSite[(i - 1 + modelosSite.length) % modelosSite.length]
  const seg = modelosSite[(i + 1) % modelosSite.length]
  const e = estiloSite(m, { cor: "modelo" })
  const a = aparelhosDe(i)
  const tema = temasSite.find((t) => t.id === m.tema)?.nome ?? ""
  return (
    <section className="ovs-sec mo mo-detalhe" aria-label={m.nome}>
      <div className="ovs-wrap">
        <p className="mo-dica">{D.experimentem}</p>
        <div className="mo-palco">
          <figure className="mo-palco-pc">
            <Aparelho aparelho={a.pc} endereco={enderecoExemplo(m)} fundo={e.fundo} tinta={e.tinta} rotulo={D.computador}>
              <SiteExemplo modelo={m} />
            </Aparelho>
            <figcaption>{D.computador}</figcaption>
          </figure>
          <figure className="mo-palco-tel">
            <Aparelho aparelho={a.tel} fundo={e.fundo} tinta={e.tinta} rotulo={D.telemovel}>
              <SiteExemplo modelo={m} />
            </Aparelho>
            <figcaption>{D.telemovel}</figcaption>
          </figure>
        </div>

        <div className="mo-ficha">
          <div>
            <p className="mo-ficha-t">{D.texto(tema)}</p>
            <div className="mo-ficha-acoes">
              <Link href={criarCom(m.slug)} className="ovs-btn ovs-btn-dark">
                {D.criar}
              </Link>
              <Link href="/modelos" className="ovs-btn ovs-btn-line">
                {D.todos}
              </Link>
            </div>
          </div>
          <div>
            <h2 className="mo-ficha-h">{D.cores}</h2>
            <ul className="mo-paleta">
              {(Object.keys(D.nomesCores) as (keyof typeof D.nomesCores)[]).map((k) => (
                <li key={k}>
                  <i style={{ background: m.cores[k] } as CSSProperties} aria-hidden="true" />
                  <span>{D.nomesCores[k]}</span>
                  <code>{m.cores[k].toUpperCase()}</code>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mo-ficha-h">{D.letras}</h2>
            <dl className="mo-letras">
              {(
                [
                  ["nomes", e.nomes],
                  ["titulos", e.titulos],
                  ["texto", e.texto],
                ] as const
              ).map(([k, l]) => (
                <div key={k}>
                  <dt>{D.nomesLetras[k]}</dt>
                  <dd style={{ fontFamily: l.familia, fontStyle: l.italico ? "italic" : undefined }}>{nomeLetra(l, NOMES_LETRAS)}</dd>
                </div>
              ))}
            </dl>
            <p className="mo-ficha-nota">{D.podemMudar}</p>
          </div>
        </div>

        <nav className="mo-vizinhos" aria-label={pt.site.paginas.modelos.titulo}>
          <Link href={`/modelos/${ant.slug}`} className="ovs-work-link">
            <span aria-hidden="true">←</span> {D.anterior}: {ant.nome}
          </Link>
          <Link href={`/modelos/${seg.slug}`} className="ovs-work-link">
            {D.seguinte}: {seg.nome} <span aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>
    </section>
  )
}
