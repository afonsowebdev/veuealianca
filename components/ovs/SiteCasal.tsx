"use client"

// O site do casal (o que o convidado abre pelo link): envelope com selo, topo com o vídeo do modelo
// (ou a fotografia de capa), boas-vindas, história, programa, locais, código de vestuário, alojamento,
// galeria, presentes, perguntas e confirmação de presença. Em português ou inglês, à escolha do convidado.
// O aspeto vem do modelo (data/modelos-site.ts) com o que os noivos mudaram (lib/site.ts, estiloSite).
// O site adapta-se à largura de onde está (moldura do editor, ecrã do convidado), não à do browser.
// No editor (/criar) aparece ao lado do painel, com um botão "Editar" em cada parte.
// Nada sai da página: os mapas não abrem e as respostas não são gravadas (ainda não há back-end).
import * as React from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import { pt, simulacao as SIM } from "@/content/pt"
import { desenhoDe, exemploSite, videoModelo, type ModeloSite } from "@/data/modelos-site"
import { menus, type MenuId } from "@/data/personalizar"
import { faltam } from "@/lib/convite"
import type { Resposta } from "@/lib/simulacao"
import { contentor, escala, rolarAte } from "@/lib/rolar"
import { estiloSite, horaPt, ibanBonito, inicial, ordenarMomentos, visivel, type ParteId, type Site } from "@/lib/site"

const S = pt.site.paginas.criar.site
const EX = S.exemplos

export type Lingua = "pt" | "en"
type Rotulos = (typeof S.convidado)[Lingua]

export type MusicaSite = { nome: string; src?: string; tocarAoAbrir: boolean }

type Props = {
  site: Site
  modelo: ModeloSite
  modo: "editor" | "convidado"
  lingua: Lingua
  onLingua: (l: Lingua) => void
  fotoCapa?: string
  fotos?: string[]
  musica?: MusicaSite
  /** Só no editor: abre a parte no painel. */
  onEditar?: (id: ParteId) => void
  /** Link pessoal de um convidado: o nome, os lugares e o que fazer com a resposta. */
  convite?: ConviteSite
  /** Os noivos a ver o site publicado: mostra a confirmação, mas sem formulário. */
  previa?: boolean
}

export type ConviteSite = { nome: string; lugares: number; resposta?: Resposta; onResponder: (r: Resposta) => void }

const dataLonga = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso + "T12:00:00Z"),
  )
const dataCurta = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))

export default function SiteCasal({ site, modelo, modo, lingua, onLingua, fotoCapa, fotos = [], musica, onEditar, convite, previa }: Props) {
  const L = S.convidado[lingua]
  const convidado = modo === "convidado"
  const [estado, setEstado] = React.useState<"fechado" | "abrir" | "aberto">(convidado ? "fechado" : "aberto")
  const [aTocar, setATocar] = React.useState(false)
  const audio = React.useRef<HTMLAudioElement>(null)
  const raiz = React.useRef<HTMLDivElement>(null)

  const e = estiloSite(modelo, site.pers)
  // desenho próprio do modelo (data/modelos-site/<slug>.ts) e estilos só dele (styles/modelos/<slug>.css, por data-modelo)
  const d = desenhoDe(modelo)
  // --sc-*: cores do site; --cv-*: as mesmas, para as partes partilhadas com a pré-visualização (overstory.css)
  const vars = {
    "--sc-fundo": e.fundo,
    "--sc-alt": e.alt,
    "--sc-tinta": e.tinta,
    "--sc-suave": e.suave,
    "--sc-destaque": e.destaque,
    "--cv-fundo": e.fundo,
    "--cv-nome": e.destaque,
    "--cv-moldura": e.destaque,
    "--cv-letra": e.nomes.familia,
    "--cv-estilo": e.nomes.italico ? "italic" : "normal",
    "--cv-escala": e.nomes.escala,
    "--cv-titulos": e.titulos.familia,
    "--cv-escala-titulos": e.titulos.escala,
    "--cv-titulos-estilo": "normal",
    "--cv-texto": e.texto.familia,
    "--cv-escala-texto": e.texto.escala,
    "--sc-veu": d.veu,
  } as CSSProperties

  // o que falta escrever mostra o exemplo (igual em todos os modelos)
  const n1 = site.nome1.trim() || EX.nomes[0]
  const n2 = site.nome2.trim() || EX.nomes[1]
  const data = site.data || exemploSite.data
  const hora = site.hora || exemploSite.hora
  const cerimonia = { nome: site.locais.cerimonia.nome.trim() || EX.localCerimonia, morada: site.locais.cerimonia.morada.trim() }
  const copo = { nome: site.locais.copo.nome.trim(), morada: site.locais.copo.morada.trim() }
  const monograma = `${inicial(n1, site.inicial1)} & ${inicial(n2, site.inicial2)}`

  const tocar = (sim: boolean) => {
    setATocar(sim)
    const a = audio.current
    if (!a) return
    if (sim) a.play().catch(() => setATocar(false))
    else a.pause()
  }

  const abrirEnvelope = () => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (musica?.tocarAoAbrir) tocar(true)
    if (reduzir) return setEstado("aberto")
    setEstado("abrir")
    window.setTimeout(() => {
      setEstado("aberto")
      raiz.current?.closest<HTMLElement>("[data-scroll]")?.scrollTo({ top: 0 })
    }, 1250)
  }

  // as secções visíveis alternam entre o fundo e o fundo alternativo
  let n = 0
  const bloco = (id: ParteId, nome: string, conteudo: React.ReactNode, className = "") =>
    visivel(site, id) ? (
      <section key={id} className={`cv-bloco sc-bloco ${className}`} data-parte={id} data-alt={n++ % 2 ? "" : undefined} aria-label={nome}>
        {!convidado && onEditar ? (
          <button type="button" className="sc-editar" onClick={() => onEditar(id)}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg>
            {S.editor.editar}
            <span className="ovs-sr">: {S.partes[id].nome}</span>
          </button>
        ) : null}
        {conteudo}
      </section>
    ) : null

  const momentos = ordenarMomentos(site.programa.momentos).filter((m) => m.hora || m.titulo.trim())
  const sugestoes = site.alojamento.sugestoes.filter((x) => x.nome.trim())
  const perguntas = site.perguntas.itens.filter((x) => x.p.trim())
  const temPresentes = site.presentes.mbway.trim() || site.presentes.iban.trim()

  return (
    <div ref={raiz} className="sc-site" style={vars} lang={lingua === "en" ? "en" : "pt-PT"} data-modo={modo} data-escuro={e.escuro ? "" : undefined}
      data-modelo={modelo.slug} data-topo={d.topo} data-cantos={d.cantos} data-titulos={d.titulos} data-texto={d.texto} data-cabecalho={d.cabecalho} data-pagina={d.pagina}>
      {musica?.src ? <audio ref={audio} src={musica.src} loop preload="none" /> : null}

      {d.cabecalho === "menu" ? (
        <CabecalhoMenu
          raiz={raiz}
          site={site}
          L={L}
          lingua={lingua}
          onLingua={onLingua}
          iniciais={[inicial(n1, site.inicial1), inicial(n2, site.inicial2)]}
          nomes={`${n1} & ${n2}`}
          aberto={estado === "aberto"}
          landing={d.pagina === "landing"}
        />
      ) : (
      <header className="sc-topo">
        <span className="sc-mono" aria-hidden="true">
          {monograma}
        </span>
        <div className="sc-lingua" role="group" aria-label={L.lingua}>
          {(["pt", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lingua === l} onClick={() => onLingua(l)} lang={l === "en" ? "en" : "pt-PT"}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
      )}

      {/* ——— entrada: envelope (só para o convidado) ——— */}
      {convidado && estado !== "aberto" ? (
        <div className="cv-entrada sc-entrada" data-estado={estado}>
          <p className="cv-saudacao">{L.saudacao}</p>
          <p className="cv-lugares">{L.lugares}</p>
          <div className="cv-env" aria-hidden="true">
            <div className="cv-env-carta">
              <span className="cv-env-carta-nomes">
                {n1} <em>&amp;</em> {n2}
              </span>
            </div>
            <div className="cv-env-corpo" />
            <div className="cv-env-aba" />
          </div>
          <button type="button" className="cv-selo" onClick={abrirEnvelope} disabled={estado === "abrir"}>
            <span className="ovs-sr">{L.abrirEnvelope}</span>
            <span className="cv-selo-i" aria-hidden="true">
              {inicial(n1, site.inicial1) + inicial(n2, site.inicial2)}
            </span>
          </button>
          <p className="cv-dica">{L.dica}</p>
        </div>
      ) : null}

      {estado === "aberto" && d.pagina === "landing" ? (
        <PaginaLanding
          site={site}
          modelo={modelo}
          L={L}
          convidado={convidado}
          onEditar={onEditar}
          fotoCapa={fotoCapa}
          fotos={fotos}
          convite={convite}
          previa={previa}
          nomes={[n1, n2]}
          iniciais={[inicial(n1, site.inicial1), inicial(n2, site.inicial2)]}
          data={data}
          hora={hora}
          cerimonia={cerimonia}
          copo={copo}
          raiz={raiz}
        />
      ) : estado === "aberto" ? (
        <div className="cv-convite sc-convite">
          {/* ——— capa: vídeo do modelo (ou a fotografia dos noivos) em ecrã inteiro ——— */}
          <section className="sc-hero" data-parte="capa" aria-label={S.partes.capa.nome}>
            {!convidado && onEditar ? (
              <button type="button" className="sc-editar" onClick={() => onEditar("capa")}>
                {S.editor.editar}
                <span className="ovs-sr">: {S.partes.capa.nome}</span>
              </button>
            ) : null}
            <div className="sc-hero-media" aria-hidden="true">
              {fotoCapa ? <Image src={fotoCapa} alt="" fill sizes="100vw" unoptimized /> : <VideoModelo key={modelo.slug} slug={modelo.slug} />}
            </div>
            <div className="sc-hero-t">
              <p className="sc-hero-k">{L.vamosCasar}</p>
              <h1 className="sc-hero-n">
                {n1} <em>&amp;</em> {n2}
              </h1>
              <p className="sc-hero-d">
                {dataLonga(data, L.locale)} · {horaPt(hora)}
              </p>
            </div>
          </section>
          {site.contagem ? (
            <section className="sc-faixa" aria-label={L.contagem}>
              <Contagem data={data} hora={hora} L={L} />
            </section>
          ) : null}

          {bloco(
            "boasVindas",
            S.partes.boasVindas.nome,
            <>
              {site.boasVindas.titulo.trim() ? <h2 className="sc-h2">{site.boasVindas.titulo.trim()}</h2> : null}
              <div className="cv-texto">
                <p>{site.boasVindas.texto.trim()}</p>
              </div>
              <p className="sc-assina">
                {n1} <em>&amp;</em> {n2}
              </p>
            </>,
          )}

          {bloco(
            "historia",
            S.partes.historia.nome,
            <>
              <h3 className="cv-h">{L.historia}</h3>
              {site.historia.titulo.trim() ? <h2 className="sc-h2">{site.historia.titulo.trim()}</h2> : null}
              <p className="sc-p">{site.historia.texto.trim()}</p>
            </>,
          )}

          {bloco(
            "programa",
            S.partes.programa.nome,
            <>
              <h3 className="cv-h">{L.programa}</h3>
              <ol className="cv-prog sc-prog">
                {momentos.map((m) => (
                  <li key={m.id}>
                    <b>{horaPt(m.hora)}</b>
                    <span>
                      {m.titulo}
                      {m.local.trim() ? <small>{m.local.trim()}</small> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </>,
          )}

          {bloco(
            "locais",
            S.partes.locais.nome,
            <Locais
              L={L}
              lista={
                site.locais.mesmoLocal || !copo.nome
                  ? [{ t: site.locais.mesmoLocal ? `${L.cerimonia} · ${L.copo}` : L.cerimonia, ...cerimonia }]
                  : [
                      { t: L.cerimonia, ...cerimonia },
                      { t: L.copo, ...copo },
                    ]
              }
            />,
          )}

          {bloco(
            "vestuario",
            S.partes.vestuario.nome,
            <>
              <h3 className="cv-h">{L.vestuario}</h3>
              <p className="sc-p">{site.vestuario.texto.trim()}</p>
            </>,
          )}

          {bloco(
            "alojamento",
            S.partes.alojamento.nome,
            <>
              <h3 className="cv-h">{L.alojamento}</h3>
              {site.alojamento.texto.trim() ? <p className="sc-p">{site.alojamento.texto.trim()}</p> : null}
              {sugestoes.length ? (
                <ul className="sc-cartoes">
                  {sugestoes.map((x) => (
                    <li key={x.id} className="cv-local">
                      <p className="cv-local-n">{x.nome}</p>
                      {x.texto.trim() ? <p className="cv-local-m">{x.texto.trim()}</p> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </>,
          )}

          {bloco(
            "galeria",
            S.partes.galeria.nome,
            <>
              <h3 className="cv-h">{L.galeria}</h3>
              {fotos.length ? (
                <ul className="sc-galeria">
                  {fotos.map((f, i) => (
                    <li key={f}>
                      <Image src={f} alt="" fill sizes="(max-width: 480px) 45vw, 200px" unoptimized />
                      <span className="ovs-sr">{i + 1}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sc-vazio">{L.galeriaVazia}</p>
              )}
            </>,
          )}

          {bloco(
            "presentes",
            S.partes.presentes.nome,
            <>
              <h3 className="cv-h">{L.presentes}</h3>
              {site.presentes.texto.trim() ? <p className="sc-p">{site.presentes.texto.trim()}</p> : null}
              {temPresentes ? (
                <div className="sc-cartoes">
                  {site.presentes.mbway.trim() ? <Copiar L={L} rotulo={L.mbway} valor={site.presentes.mbway.trim()} /> : null}
                  {site.presentes.iban.trim() ? (
                    <Copiar
                      L={L}
                      rotulo={L.iban}
                      valor={ibanBonito(site.presentes.iban)}
                      copia={site.presentes.iban.replace(/\s+/g, "").toUpperCase()}
                      nota={site.presentes.titular.trim() ? `${L.titular}: ${site.presentes.titular.trim()}` : undefined}
                    />
                  ) : null}
                </div>
              ) : null}
            </>,
          )}

          {bloco(
            "perguntas",
            S.partes.perguntas.nome,
            <>
              <h3 className="cv-h">{L.perguntas}</h3>
              <div className="sc-perguntas">
                {perguntas.map((x) => (
                  <details key={x.id}>
                    <summary>{x.p}</summary>
                    <p>{x.r}</p>
                  </details>
                ))}
              </div>
            </>,
          )}

          {bloco("confirmacao", S.partes.confirmacao.nome, <Confirmacao site={site} L={L} convite={convite} previa={previa} />, "cv-rsvp")}

          <footer className="cv-fim">
            <p className="cv-fim-nomes">
              {n1} <em>&amp;</em> {n2}
            </p>
            <p className="cv-fim-marca">{pt.marca.nome}</p>
          </footer>
        </div>
      ) : null}

      {convidado && musica && estado === "aberto" ? (
        <button
          type="button"
          className="cv-musica"
          aria-pressed={aTocar}
          onClick={() => tocar(!aTocar)}
          aria-label={(aTocar ? L.musicaDesligar : L.musicaLigar) + " · " + musica.nome}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="16.5" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            {aTocar ? null : <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
          </svg>
        </button>
      ) : null}
    </div>
  )
}

/* ———————————————————————— página em secções (desenho.pagina = "landing") ————————————————————————
   O desenho que o Francisco entregou para o Rosas Brancas (11 partes). Os mesmos dados e as mesmas partes
   do site (data-parte), noutra disposição. Onde ainda não há fotografia fica um espaço reservado (com o nome
   só no editor). Os ornamentos (raminhos, folhas, flores, envelope) são desenhados aqui. Estilos: .lp-* em
   site-casal.css; o dourado vem de --lp-ouro (styles/modelos/<slug>.css). */

type Icone =
  | "coracao" | "calendario" | "local" | "cabide" | "presente" | "pergunta" | "relogio" | "check" | "seta"
  | "aliancas" | "camara" | "copos" | "talheres" | "musica" | "cama" | "galeria" | "envelope" | "balao"
  | "instagram" | "facebook" | "youtube"

const TRACOS: Record<Icone, React.ReactNode> = {
  coracao: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  calendario: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  local: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </>
  ),
  cabide: <path d="M12 7.5a2 2 0 1 1 2-2c0 1-.9 1.4-2 2.2v1.2L3.5 15a1.2 1.2 0 0 0 .7 2.2h15.6a1.2 1.2 0 0 0 .7-2.2L12 8.9" />,
  presente: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z" />
    </>
  ),
  pergunta: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.5M12 16.6v.1" />
    </>
  ),
  balao: (
    <>
      <path d="M4 11.5C4 7.4 7.6 4.5 12 4.5s8 2.9 8 7-3.6 7-8 7c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4A6.6 6.6 0 0 1 4 11.5z" />
      <path d="M10.2 9.8a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.3M12 14.6v.1" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  check: <path d="M5 12.5l4.2 4L19 7" />,
  seta: <path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" />,
  aliancas: (
    <>
      <circle cx="9" cy="14" r="5" />
      <circle cx="15" cy="14" r="5" />
      <path d="M10.5 5.5l1.5-2 1.5 2" />
    </>
  ),
  camara: (
    <>
      <path d="M4 8.5h3.5L9 6h6l1.5 2.5H20v10H4z" />
      <circle cx="12" cy="13.2" r="3.3" />
    </>
  ),
  copos: <path d="M6 4h5l-.5 5a2 2 0 0 1-4 0zM8.5 11v8M6.5 19h4M13.5 4h5L18 9a2 2 0 0 1-4 0zM16 11v8M14 19h4" />,
  talheres: <path d="M7 3.5v7a2 2 0 0 0 2 2V20M11 3.5v7a2 2 0 0 1-2 2M9 3.5v6M16.5 20V3.5c-2 1.5-3 4-3 7h3" />,
  musica: (
    <>
      <path d="M9 18V6l10-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  cama: <path d="M3.5 18.5V6.5M3.5 14h17v4.5M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5M6 11.5a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 0 0-3.6 0" />,
  galeria: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M3.5 16l5-5 4 4 2.5-2.5 5.5 5.5" />
      <circle cx="15.5" cy="9" r="1.5" />
    </>
  ),
  envelope: (
    <>
      <rect x="3.5" y="6" width="17" height="12.5" rx="1.5" />
      <path d="M3.5 7l8.5 6.5L20.5 7" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <path d="M16.6 7.4v.1" />
    </>
  ),
  facebook: <path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.4 1.4-1.4h1.5V4.6c-.3 0-1.2-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2H8.2V13h2.4v7" />,
  youtube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.5" />
      <path d="M10.5 9.5v5l4.3-2.5z" />
    </>
  ),
}

const Ic = ({ i, t = 22 }: { i: Icone; t?: number }) => (
  <svg className="lp-ic" viewBox="0 0 24 24" width={t} height={t} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {TRACOS[i]}
  </svg>
)

/** Raminho dourado (por baixo das iniciais, no canto do cartão da contagem). */
const Raminho = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 80 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
    <path d="M6 30c16-2 38-8 68-24" />
    {[14, 24, 34, 44, 54, 64].map((x, i) => {
      const y = 29 - i * 4
      return (
        <g key={x}>
          <path d={`M${x} ${y}c-3-6-1-10 4-12-1 6-2 9-4 12z`} fill="currentColor" fillOpacity=".18" />
          <path d={`M${x + 2} ${y - 1}c5 2 9 1 11-3-5-1-8 0-11 3z`} fill="currentColor" fillOpacity=".18" />
        </g>
      )
    })}
  </svg>
)

/** Ramo de folhas grande, ao lado da história. */
const Ramo = () => (
  <svg className="lp-ramo" viewBox="0 0 200 260" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M40 250C70 190 96 120 170 20" />
    {[
      [58, 214, -1], [70, 190, 1], [80, 166, -1], [93, 142, 1], [104, 118, -1], [118, 94, 1], [131, 72, -1], [146, 50, 1], [158, 34, -1],
    ].map(([x, y, l]) => (
      <g key={`${x}-${y}`}>
        <path
          d={l < 0 ? `M${x} ${y}c-26-2-40-16-44-34 22 2 38 14 44 34z` : `M${x} ${y}c24-8 36-24 36-42-20 6-34 20-36 42z`}
          fill="currentColor"
          fillOpacity=".14"
        />
        <path d={l < 0 ? `M${x} ${y}c-14-8-26-18-36-28` : `M${x} ${y}c12-12 20-24 28-36`} strokeWidth=".7" />
      </g>
    ))}
  </svg>
)

/** Ramo de flores pequenas brancas (faixa de confirmação). */
const Flores = () => {
  const p: [number, number, number][] = [
    [40, 30, 9], [66, 22, 7], [88, 40, 10], [54, 58, 8], [112, 26, 7], [104, 64, 9], [76, 82, 7], [130, 50, 8], [48, 96, 7], [126, 90, 9], [96, 110, 7], [140, 120, 8], [70, 128, 6],
  ]
  return (
    <svg className="lp-flores" viewBox="0 0 170 160" aria-hidden="true">
      <g stroke="color-mix(in oklab,var(--lp-ouro) 70%,transparent)" strokeWidth=".8" fill="none">
        {p.map(([x, y]) => (
          <path key={`h${x}-${y}`} d={`M${x} ${y}Q${(x + 160) / 2} ${(y + 170) / 2 - 10} 160 165`} />
        ))}
      </g>
      {p.map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-r * 0.45} rx={r * 0.32} ry={r * 0.5} transform={`rotate(${a})`} fill="#fffaf3" />
          ))}
          <circle r={r * 0.22} fill="var(--lp-ouro)" />
        </g>
      ))}
    </svg>
  )
}

/** O envelope com selo de cera da faixa de confirmação. */
const EnvelopeSelo = () => (
  <svg className="lp-envelope" viewBox="0 0 240 170" aria-hidden="true">
    <g transform="rotate(-14 120 85)">
      <rect x="22" y="26" width="196" height="122" rx="5" fill="#f8efe4" />
      <path d="M22 148l78-62M218 148l-78-62" fill="none" stroke="#e3d3bf" strokeWidth="1.2" />
      <path d="M22 30l98 72 98-72" fill="#fbf4ea" stroke="#e3d3bf" strokeWidth="1.2" />
      <circle cx="120" cy="100" r="19" fill="var(--lp-ouro)" />
      <circle cx="120" cy="100" r="14" fill="none" stroke="color-mix(in oklab,#000 18%,var(--lp-ouro))" strokeWidth="1.2" />
      <path d="M120 108s-7-4.4-7-9.6a3.8 3.8 0 0 1 7-2.4 3.8 3.8 0 0 1 7 2.4c0 5.2-7 9.6-7 9.6z" fill="color-mix(in oklab,#000 22%,var(--lp-ouro))" />
    </g>
  </svg>
)

/** O ícone de cada momento do programa, pelo título. */
const iconeMomento = (t: string): Icone => {
  const x = t.toLowerCase()
  if (/cerim|igreja|ceremony|church/.test(x)) return "aliancas"
  if (/foto|photo/.test(x)) return "camara"
  if (/cocktail|rece[cç]|boas-vindas|welcome|drinks|brinde/.test(x)) return "copos"
  if (/jantar|almo[cç]o|dinner|lunch|copo-d/.test(x)) return "talheres"
  if (/bolo|pista|festa|dan[cç]|m[uú]sica|party|dance|cake/.test(x)) return "musica"
  return "relogio"
}

/** Espaço reservado para uma fotografia que os noivos ainda não puseram. */
const Reservado = ({ nome, icone, mostrar }: { nome: string; icone: Icone; mostrar: boolean }) => (
  <span className="lp-reservado" aria-hidden="true">
    <Ic i={icone} t={28} />
    {mostrar ? <small>{nome}</small> : null}
  </span>
)

function ContagemCartao({ data, hora, L }: { data: string; hora: string; L: Rotulos }) {
  const [agora, setAgora] = React.useState<number>()
  React.useEffect(() => {
    setAgora(Date.now())
    const id = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  if (agora == null) return <div className="lp-contagem" aria-hidden="true" />
  const f = faltam(data, hora, agora)
  if (f.passou) return <p className="lp-contagem lp-contagem-fim">{L.jaFoi}</p>
  const segundos = Math.floor(((new Date(`${data}T${hora || "12:00"}:00`).getTime() - agora) / 1000) % 60)
  const dois = (n: number) => String(n).padStart(2, "0")
  return (
    <div className="lp-contagem" role="timer" aria-label={`${L.contagem}: ${f.dias} ${L.dias}, ${f.horas} ${L.horas}, ${f.minutos} ${L.minutos}`}>
      <Raminho className="lp-raminho lp-contagem-ramo" />
      <p className="lp-contagem-t">
        <Ic i="calendario" t={17} />
        {L.contagem}
      </p>
      <dl>
        {(
          [
            [String(f.dias), L.dias],
            [dois(f.horas), L.horas],
            [dois(f.minutos), L.minutos],
            [dois(Math.max(0, segundos)), L.landing.segundos],
          ] as const
        ).map(([n, r]) => (
          <div key={r}>
            <dd>{n}</dd>
            <dt>{r}</dt>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Só endereços http(s) das próprias redes: um «javascript:» escrito no campo nunca chega a um link. */
const HOSTS_REDES = { instagram: ["instagram.com"], facebook: ["facebook.com", "fb.com"], youtube: ["youtube.com", "youtu.be"] } as const
function urlRede(k: keyof typeof HOSTS_REDES, v: string): string | undefined {
  try {
    const u = new URL(v.trim())
    if (u.protocol !== "https:" && u.protocol !== "http:") return undefined
    const h = u.hostname.toLowerCase().replace(/\.$/, "")
    return HOSTS_REDES[k].some((d) => h === d || h.endsWith("." + d)) ? u.href : undefined
  } catch {
    return undefined
  }
}

function PaginaLanding({
  site,
  modelo,
  L,
  convidado,
  onEditar,
  fotoCapa,
  fotos,
  convite,
  previa,
  nomes,
  iniciais,
  data,
  hora,
  cerimonia,
  copo,
  raiz,
}: {
  site: Site
  modelo: ModeloSite
  L: Rotulos
  convidado: boolean
  onEditar?: (id: ParteId) => void
  fotoCapa?: string
  fotos: string[]
  convite?: ConviteSite
  previa?: boolean
  nomes: [string, string]
  iniciais: [string, string]
  data: string
  hora: string
  cerimonia: { nome: string; morada: string }
  copo: { nome: string; morada: string }
  raiz: React.RefObject<HTMLDivElement>
}) {
  const T = L.landing
  const [historiaToda, setHistoriaToda] = React.useState(false)
  const [presentesAbertos, setPresentesAbertos] = React.useState(false)
  const [rsvpAberto, setRsvpAberto] = React.useState(!!convite?.resposta)
  const [notaMapa, setNotaMapa] = React.useState(false)
  const reservar = !convidado

  const ir = (id: string) => {
    const r = raiz.current
    if (!r) return
    const topo = r.querySelector<HTMLElement>(".sc-topo")
    rolarAte(r, r.querySelector<HTMLElement>(`[data-parte="${id}"]`), topo?.offsetHeight ?? 0)
  }
  const confirmar = () => {
    setRsvpAberto(true)
    ir("confirmacao")
  }
  // «Confirmar presença» do cabeçalho também abre o formulário
  React.useEffect(() => {
    const r = raiz.current
    if (!r) return
    const abrir = () => setRsvpAberto(true)
    r.addEventListener("va-confirmar", abrir)
    return () => r.removeEventListener("va-confirmar", abrir)
  }, [raiz])

  const editar = (id: ParteId) =>
    !convidado && onEditar ? (
      <button type="button" className="sc-editar" onClick={() => onEditar(id)}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
        {S.editor.editar}
        <span className="ovs-sr">: {S.partes[id].nome}</span>
      </button>
    ) : null

  const ver = (id: ParteId) => visivel(site, id)
  const momentos = ordenarMomentos(site.programa.momentos).filter((m) => m.hora || m.titulo.trim())
  const sugestoes = site.alojamento.sugestoes.filter((x) => x.nome.trim())
  const perguntas = site.perguntas.itens.filter((x) => x.p.trim())
  const temPresentes = site.presentes.mbway.trim() || site.presentes.iban.trim()
  const locais =
    site.locais.mesmoLocal || !copo.nome
      ? [{ t: T.localK, ...cerimonia }]
      : [
          { t: L.cerimonia, ...cerimonia },
          { t: L.copo, ...copo },
        ]
  const historia = site.historia.texto.trim()
  const historiaCurta = historia.length > 220 && !historiaToda ? historia.slice(0, historia.lastIndexOf(" ", 200)) + "…" : historia
  const atalhos = (
    [
      ["historia", "coracao"],
      ["programa", "calendario"],
      ["locais", "local"],
      ["vestuario", "cabide"],
      ["alojamento", "cama"],
      ["galeria", "galeria"],
      ["presentes", "presente"],
      ["perguntas", "pergunta"],
    ] as const
  ).filter(([id]) => ver(id))
  const cores = ["var(--sc-destaque)", "color-mix(in oklab,var(--lp-ouro) 70%,var(--sc-alt))", "color-mix(in oklab,var(--sc-alt) 70%,var(--sc-destaque) 8%)"]
  const c = site.confirmacao
  const redes = (
    [
      ["instagram", urlRede("instagram", c.instagram)],
      ["facebook", urlRede("facebook", c.facebook)],
      ["youtube", urlRede("youtube", c.youtube)],
    ] as const
  ).filter((r): r is readonly [(typeof r)[0], string] => !!r[1])

  const kicker = (t: string, linhas: "ambas" | "esquerda" | "nenhuma" = "nenhuma") => (
    <p className="lp-k" data-linhas={linhas === "nenhuma" ? undefined : linhas}>
      {t}
    </p>
  )

  return (
    <div className="cv-convite sc-convite lp">
      {/* 2 · topo */}
      <section className="lp-hero" data-parte="capa" aria-label={S.partes.capa.nome}>
        {editar("capa")}
        <div className="lp-hero-media" aria-hidden="true">
          {fotoCapa ? <Image src={fotoCapa} alt="" fill sizes="70vw" unoptimized /> : <VideoModelo key={modelo.slug} slug={modelo.slug} />}
        </div>
        <div className="lp-hero-t">
          {kicker(L.vamosCasar, "ambas")}
          <h1 className="lp-nomes">
            {nomes[0]} <em>&amp;</em> {nomes[1]}
          </h1>
          <span className="lp-coracao" aria-hidden="true">
            <Ic i="coracao" t={15} />
          </span>
          {ver("boasVindas") ? (
            <p className="lp-hero-p" data-parte="boasVindas">
              {site.boasVindas.texto.trim()}
            </p>
          ) : null}
          <ul className="lp-hero-dados">
            <li>
              <Ic i="calendario" t={18} />
              {dataLonga(data, L.locale)}
            </li>
            <li>
              <Ic i="relogio" t={18} />
              {horaPt(hora)}
            </li>
            <li>
              <Ic i="local" t={18} />
              {cerimonia.nome}
            </li>
          </ul>
          <div className="lp-botoes">
            {ver("confirmacao") ? (
              <button type="button" className="lp-b lp-b-cheio" onClick={confirmar}>
                <Ic i="check" t={18} />
                {T.botoes.confirmar}
              </button>
            ) : null}
            {ver("presentes") ? (
              <button type="button" className="lp-b lp-b-linha" onClick={() => ir("presentes")}>
                <Ic i="presente" t={18} />
                {T.botoes.presentes}
              </button>
            ) : null}
          </div>
        </div>
        {site.contagem ? (
          <div className="lp-hero-contagem">
            <ContagemCartao data={data} hora={hora} L={L} />
          </div>
        ) : null}
      </section>

      {/* 3 · atalhos */}
      {atalhos.length ? (
        <nav className="lp-atalhos" aria-label={T.atalhos} style={{ "--lp-n": atalhos.length } as CSSProperties}>
          <ul>
            {atalhos.map(([id, i]) => (
              <li key={id}>
                <button type="button" onClick={() => ir(id)}>
                  <Ic i={i} t={30} />
                  <span>{T.atalho[id]}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {/* 4 · a nossa história */}
      {ver("historia") ? (
        <section className="lp-sec lp-historia" data-parte="historia" aria-label={S.partes.historia.nome}>
          {editar("historia")}
          <div className="lp-arco-moldura">
            <div className="lp-arco">
              {fotos[0] ? <Image src={fotos[0]} alt="" fill sizes="(max-width: 700px) 90vw, 520px" unoptimized /> : <Reservado nome={T.fotoCasal} icone="coracao" mostrar={reservar} />}
            </div>
          </div>
          <div className="lp-historia-t">
            {kicker(T.historiaK, "esquerda")}
            <h2 className="lp-h2">{site.historia.titulo.trim() || L.historia}</h2>
            <p className="lp-p">{historiaCurta}</p>
            {historia.length > 220 ? (
              <button type="button" className="lp-b lp-b-borda" aria-expanded={historiaToda} onClick={() => setHistoriaToda((v) => !v)}>
                {historiaToda ? T.historiaMenos : T.historiaMais}
                <Ic i="seta" t={17} />
              </button>
            ) : null}
          </div>
          <Ramo />
        </section>
      ) : null}

      {/* galeria (se estiver ligada) */}
      {ver("galeria") ? (
        <section className="lp-sec lp-galeria" data-parte="galeria" aria-label={S.partes.galeria.nome}>
          {editar("galeria")}
          {kicker(L.galeria, "ambas")}
          {fotos.length ? (
            <ul className="sc-galeria">
              {fotos.map((f, i) => (
                <li key={f}>
                  <Image src={f} alt="" fill sizes="(max-width: 480px) 45vw, 260px" unoptimized />
                  <span className="ovs-sr">{i + 1}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lp-p">{L.galeriaVazia}</p>
          )}
        </section>
      ) : null}

      {/* 5 · programa */}
      {ver("programa") ? (
        <section className="lp-sec lp-programa" data-parte="programa" aria-label={S.partes.programa.nome}>
          {editar("programa")}
          {kicker(T.programaK, "ambas")}
          <h2 className="lp-h2">{T.programaT}</h2>
          <ol className="lp-linha">
            {momentos.map((m) => (
              <li key={m.id}>
                <span className="lp-linha-ic">
                  <Ic i={iconeMomento(m.titulo)} t={28} />
                </span>
                <b>{horaPt(m.hora)}</b>
                <span>{m.titulo}</span>
                {m.local.trim() ? <small>{m.local.trim()}</small> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 6 e 7 · locais e vestuário, lado a lado */}
      {ver("locais") || ver("vestuario") ? (
        <div className="lp-par" data-so={ver("locais") && ver("vestuario") ? undefined : ""}>
          {ver("locais") ? (
            <section className="lp-locais" data-parte="locais" aria-label={S.partes.locais.nome}>
              {editar("locais")}
              {locais.map((l) => (
                <article key={l.t} className="lp-local">
                  <Reservado nome={T.fotoLocal} icone="local" mostrar={reservar} />
                  <div className="lp-local-t">
                    <Ic i="local" t={26} />
                    <p className="lp-local-k">{l.t}</p>
                    <h3 className="lp-local-n">{l.nome}</h3>
                    {l.morada ? <p className="lp-local-m">{l.morada}</p> : null}
                  </div>
                  <button type="button" className="lp-b lp-b-vidro" onClick={() => setNotaMapa(true)}>
                    <Ic i="local" t={17} />
                    {T.verMapa}
                  </button>
                </article>
              ))}
              <p className="cv-nota lp-nota" role="status">
                {notaMapa ? L.mapasNota : null}
              </p>
            </section>
          ) : null}
          {ver("vestuario") ? (
            <section className="lp-vestuario" data-parte="vestuario" aria-label={S.partes.vestuario.nome}>
              {editar("vestuario")}
              <div className="lp-vestuario-t">
                {kicker(T.vestuarioK)}
                <h3 className="lp-h3">{T.vestuarioT}</h3>
                <p className="lp-p">{site.vestuario.texto.trim()}</p>
                <ul className="lp-cores" aria-hidden="true">
                  {cores.map((x) => (
                    <li key={x} style={{ background: x }} />
                  ))}
                </ul>
              </div>
              <div className="lp-vestuario-img">
                <Reservado nome={T.fotoVestuario} icone="cabide" mostrar={reservar} />
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* alojamento (se estiver ligado) */}
      {ver("alojamento") ? (
        <section className="lp-sec lp-alojamento" data-parte="alojamento" aria-label={S.partes.alojamento.nome}>
          {editar("alojamento")}
          {kicker(T.alojamentoK, "ambas")}
          <h2 className="lp-h2">{L.alojamento}</h2>
          {site.alojamento.texto.trim() ? <p className="lp-p">{site.alojamento.texto.trim()}</p> : null}
          {sugestoes.length ? (
            <ul className="lp-cartoes">
              {sugestoes.map((x) => (
                <li key={x.id}>
                  <Ic i="cama" t={24} />
                  <p className="lp-cartao-n">{x.nome}</p>
                  {x.texto.trim() ? <p className="lp-p">{x.texto.trim()}</p> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {/* 8 · presentes */}
      {ver("presentes") ? (
        <section className="lp-sec lp-presentes" data-parte="presentes" aria-label={S.partes.presentes.nome}>
          {editar("presentes")}
          <div className="lp-presentes-img">
            <Reservado nome={T.fotoPresentes} icone="presente" mostrar={reservar} />
          </div>
          <div className="lp-presentes-t">
            {kicker(T.presentesK, "ambas")}
            <h2 className="lp-h2">{T.presentesT}</h2>
            {site.presentes.texto.trim() ? <p className="lp-p">{site.presentes.texto.trim()}</p> : null}
            {presentesAbertos ? (
              temPresentes ? (
                <div className="lp-dados">
                  {site.presentes.mbway.trim() ? <Copiar L={L} rotulo={L.mbway} valor={site.presentes.mbway.trim()} /> : null}
                  {site.presentes.iban.trim() ? (
                    <Copiar
                      L={L}
                      rotulo={L.iban}
                      valor={ibanBonito(site.presentes.iban)}
                      copia={site.presentes.iban.replace(/\s+/g, "").toUpperCase()}
                      nota={site.presentes.titular.trim() ? `${L.titular}: ${site.presentes.titular.trim()}` : undefined}
                    />
                  ) : null}
                </div>
              ) : (
                <p className="lp-p lp-aviso" role="status">
                  {T.presentesVazio}
                </p>
              )
            ) : null}
          </div>
          <button type="button" className="lp-b lp-b-cheio lp-presentes-b" aria-expanded={presentesAbertos} onClick={() => setPresentesAbertos((v) => !v)}>
            <Ic i="presente" t={18} />
            {presentesAbertos ? T.presentesMenos : T.presentesMais}
            <Ic i="seta" t={17} />
          </button>
        </section>
      ) : null}

      {/* 9 · faixa de confirmação, com o formulário por baixo */}
      {ver("confirmacao") ? (
        <section className="lp-rsvp" data-parte="confirmacao" aria-label={S.partes.confirmacao.nome}>
          {editar("confirmacao")}
          <div className="lp-faixa">
            <EnvelopeSelo />
            <div className="lp-faixa-t">
              {kicker(T.rsvpK, "ambas")}
              <h2 className="lp-faixa-h">{T.rsvpT}</h2>
              <p className="lp-p">{T.rsvpTexto}</p>
            </div>
            <button type="button" className="lp-b lp-b-branco" aria-expanded={rsvpAberto} onClick={() => setRsvpAberto((v) => !v)}>
              <Ic i="check" t={18} />
              {rsvpAberto ? T.rsvpFechar : T.rsvpAbrir}
              <Ic i="seta" t={17} />
            </button>
            <Flores />
          </div>
          {rsvpAberto ? (
            <div className="lp-form cv-rsvp">
              <Confirmacao site={site} L={L} convite={convite} previa={previa} />
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 10 · perguntas frequentes */}
      {ver("perguntas") ? (
        <section className="lp-sec lp-perguntas" data-parte="perguntas" aria-label={S.partes.perguntas.nome}>
          {editar("perguntas")}
          <div className="lp-perguntas-t">
            <span className="lp-perguntas-ic">
              <Ic i="balao" t={44} />
            </span>
            <div>
              {kicker(T.perguntasK)}
              <h2 className="lp-h2">{T.perguntasT}</h2>
            </div>
          </div>
          <div className="lp-acordeao">
            {perguntas.map((x) => (
              <details key={x.id}>
                <summary>{x.p}</summary>
                <p>{x.r}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {/* 11 · rodapé */}
      <footer className="lp-rodape">
        <div className="lp-rodape-mono" aria-label={`${nomes[0]} & ${nomes[1]}`}>
          <p>
            {iniciais[0]}
            <em>&amp;</em>
            {iniciais[1]}
          </p>
          <Raminho className="lp-raminho" />
        </div>
        {modelo.frase ? (
          <figure className="lp-rodape-frase">
            <blockquote>«{modelo.frase.texto}»</blockquote>
            {modelo.frase.autor ? <figcaption>{modelo.frase.autor}</figcaption> : null}
          </figure>
        ) : (
          <span />
        )}
        <ul className="lp-rodape-dados">
          <li>
            <Ic i="calendario" t={18} />
            {dataCurta(data, L.locale)}
          </li>
          <li>
            <Ic i="local" t={18} />
            {cerimonia.nome}
          </li>
        </ul>
        {redes.length ? (
          <ul className="lp-redes" aria-label={T.redes}>
            {redes.map(([k, u]) => (
              <li key={k}>
                {convidado ? (
                  <a href={u} target="_blank" rel="noopener noreferrer" aria-label={S.campos[k]}>
                    <Ic i={k} t={20} />
                  </a>
                ) : (
                  // no editor nada sai da página
                  <span title={S.campos[k]}>
                    <Ic i={k} t={20} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </footer>
    </div>
  )
}

/* ———————————————————————————————— partes ———————————————————————————————— */

/**
 * Vídeo do topo: 1920px em ecrãs largos, 1280px nos outros; sem som e em ciclo.
 * Até carregar (e sempre, com "reduzir movimento") fica a imagem de capa.
 */
/**
 * O vídeo do topo. Só carrega quando aparece no ecrã e pára quando sai (a página dos modelos tem vários);
 * escolhe a versão pela largura a que é mostrado (dentro de um aparelho reduzido chega a de 1280px).
 */
function VideoModelo({ slug }: { slug: string }) {
  const v = videoModelo(slug)
  const caixa = React.useRef<HTMLSpanElement>(null)
  const video = React.useRef<HTMLVideoElement>(null)
  const [src, setSrc] = React.useState<string>()
  const [visivel, setVisivel] = React.useState(false)
  React.useEffect(() => {
    const el = caixa.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => {
      setVisivel(e.isIntersecting)
      if (e.isIntersecting)
        setSrc((s) => s ?? (e.boundingClientRect.width * Math.min(window.devicePixelRatio || 1, 2) > 1600 ? v.grande : v.pequeno))
    })
    io.observe(el)
    return () => io.disconnect()
  }, [v.grande, v.pequeno])
  React.useEffect(() => {
    const el = video.current
    if (!el) return
    if (visivel) el.play().catch(() => {})
    else el.pause()
  }, [visivel, src])
  return (
    <span ref={caixa} className="sc-hero-video">
      {/* eslint-disable-next-line @next/next/no-img-element -- a capa ocupa o fundo e é substituída pelo vídeo */}
      <img src={v.capa} alt="" />
      {src ? <video ref={video} src={src} poster={v.capa} muted loop playsInline preload="auto" /> : null}
    </span>
  )
}

function Contagem({ data, hora, L }: { data: string; hora: string; L: Rotulos }) {
  const [agora, setAgora] = React.useState<number>()
  React.useEffect(() => {
    setAgora(Date.now())
    const id = window.setInterval(() => setAgora(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  if (agora == null) return null
  const f = faltam(data, hora, agora)
  if (f.passou) return <p className="sc-p">{L.jaFoi}</p>
  return (
    <div className="sc-contagem">
      <p className="cv-h">{L.contagem}</p>
      <dl className="cv-contagem">
        {(
          [
            [f.dias, L.dias],
            [f.horas, L.horas],
            [f.minutos, L.minutos],
          ] as const
        ).map(([n, r]) => (
          <div key={r}>
            <dt>{r}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Locais({ L, lista }: { L: Rotulos; lista: { t: string; nome: string; morada: string }[] }) {
  const [nota, setNota] = React.useState(false)
  return (
    <>
      <h3 className="cv-h">{L.locais}</h3>
      <div className="cv-locais">
        {lista.map((l) => (
          <div key={l.t} className="cv-local">
            <p className="cv-local-t">{l.t}</p>
            <p className="cv-local-n">{l.nome}</p>
            {l.morada ? <p className="cv-local-m">{l.morada}</p> : null}
            {/* aqui nada sai da página: os botões só explicam o que fazem no site publicado */}
            <div className="cv-local-b">
              <button type="button" onClick={() => setNota(true)}>
                {L.googleMaps}
              </button>
              <button type="button" onClick={() => setNota(true)}>
                {L.waze}
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="cv-nota" role="status">
        {nota ? L.mapasNota : null}
      </p>
    </>
  )
}

function Copiar({ L, rotulo, valor, copia, nota }: { L: Rotulos; rotulo: string; valor: string; copia?: string; nota?: string }) {
  const [feito, setFeito] = React.useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(copia ?? valor)
      setFeito(true)
      window.setTimeout(() => setFeito(false), 2000)
    } catch {
      // sem acesso à área de transferência: o valor continua à vista para copiar à mão
    }
  }
  return (
    <div className="cv-local sc-copiar">
      <p className="cv-local-t">{rotulo}</p>
      <p className="sc-valor">{valor}</p>
      {nota ? <p className="cv-local-m">{nota}</p> : null}
      <div className="cv-local-b">
        <button type="button" onClick={copiar}>
          {feito ? L.copiado : L.copiar}
          <span className="ovs-sr"> {rotulo}</span>
        </button>
      </div>
      <span className="ovs-sr" role="status">
        {feito ? L.copiado : ""}
      </span>
    </div>
  )
}

function Confirmacao({ site, L, convite, previa }: { site: Site; L: Rotulos; convite?: ConviteSite; previa?: boolean }) {
  const c = site.confirmacao
  const r0 = convite?.resposta
  // com link pessoal, os lugares vêm da lista dos noivos; sem ele, é o exemplo do editor
  const max = convite ? Math.max(1, convite.lugares) : c.acompanhante ? 2 : 1
  const [vem, setVem] = React.useState<boolean | undefined>(r0?.vem)
  const [pessoas, setPessoas] = React.useState(r0?.pessoas || max)
  const [menu, setMenu] = React.useState<MenuId>(r0?.menu ?? "carne")
  const [alergias, setAlergias] = React.useState(r0?.alergias ?? "")
  const [pedido, setPedido] = React.useState(r0?.musica ?? "")
  const [mensagem, setMensagem] = React.useState(r0?.mensagem ?? "")
  const [enviado, setEnviado] = React.useState(!!r0)
  const id = React.useId()
  const saudacao = convite ? L.ola(convite.nome) : L.saudacao
  const lugares = convite ? L.lugaresN(convite.lugares) : L.lugares

  if (previa)
    return (
      <div className="sc-rsvp">
        <h3 className="cv-h">{L.rsvp}</h3>
        {c.dataLimite ? <p>{L.rsvpAte(dataCurta(c.dataLimite, L.locale))}</p> : null}
        <p className="cv-nota">{SIM.convite.previa}</p>
      </div>
    )

  if (enviado)
    return (
      <div aria-live="polite" className="sc-rsvp">
        <h3 className="cv-h">{L.rsvp}</h3>
        <p className="cv-obrigado">{vem ? L.obrigadoSim : L.obrigadoNao}</p>
        <p className="cv-nota">{L.obrigadoNota}</p>
        <button type="button" className="cv-btn cv-btn-linha" onClick={() => setEnviado(false)}>
          {L.responderDeNovo}
        </button>
      </div>
    )

  return (
    <div className="sc-rsvp">
      <h3 className="cv-h">{L.rsvp}</h3>
      <p className="cv-saudacao sc-saudacao">{saudacao}</p>
      <p className="cv-lugares">{lugares}</p>
      {c.dataLimite ? <p>{L.rsvpAte(dataCurta(c.dataLimite, L.locale))}</p> : null}
      <form
        className="cv-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (vem == null) return
          convite?.onResponder({
            vem,
            pessoas: vem ? pessoas : 0,
            menu: vem && c.menus ? menu : undefined,
            alergias: vem && c.alergias ? alergias.trim() : "",
            musica: vem && c.musica ? pedido.trim() : "",
            mensagem: mensagem.trim(),
            em: new Date().toISOString(),
          })
          setEnviado(true)
        }}
      >
        <fieldset>
          <legend>{L.vem}</legend>
          <div className="cv-escolha">
            <button type="button" aria-pressed={vem === true} onClick={() => setVem(true)}>
              {L.sim}
            </button>
            <button type="button" aria-pressed={vem === false} onClick={() => setVem(false)}>
              {L.nao}
            </button>
          </div>
        </fieldset>
        {vem ? (
          <>
            {max > 1 ? (
              <>
                <label htmlFor={id + "p"}>{L.pessoas}</label>
                <input
                  id={id + "p"}
                  type="number"
                  min={1}
                  max={max}
                  value={pessoas}
                  onChange={(ev) => setPessoas(Math.min(max, Math.max(1, Number(ev.target.value) || 1)))}
                />
              </>
            ) : null}
            {c.menus ? (
              <fieldset>
                <legend>{L.menu}</legend>
                <div className="cv-escolha">
                  {menus.map((m) => (
                    <button key={m} type="button" aria-pressed={menu === m} onClick={() => setMenu(m)}>
                      {L.menus[m]}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}
            {c.alergias ? (
              <>
                <label htmlFor={id + "a"}>{L.alergias}</label>
                <input id={id + "a"} value={alergias} onChange={(ev) => setAlergias(ev.target.value)} />
              </>
            ) : null}
            {c.musica ? (
              <>
                <label htmlFor={id + "m"}>{L.pedidoMusica}</label>
                <input id={id + "m"} value={pedido} onChange={(ev) => setPedido(ev.target.value)} />
              </>
            ) : null}
          </>
        ) : null}
        <label htmlFor={id + "x"}>{L.mensagem}</label>
        <textarea id={id + "x"} rows={3} value={mensagem} onChange={(ev) => setMensagem(ev.target.value)} />
        <button type="submit" className="cv-btn" disabled={vem == null}>
          {L.enviar}
        </button>
      </form>
      {c.contacto.trim() ? <p className="cv-nota">{L.rsvpContacto(c.contacto.trim())}</p> : null}
    </div>
  )
}

/* ——————————————————————— cabeçalho com menu (desenho.cabecalho = "menu") ——————————————————————— */

// Secções que podem ir para o menu, pela ordem em que aparecem no site.
const SECOES_MENU = ["programa", "locais", "historia", "galeria", "alojamento", "vestuario", "presentes", "perguntas"] as const

function CabecalhoMenu({
  raiz,
  site,
  L,
  lingua,
  onLingua,
  iniciais,
  nomes,
  aberto,
  landing,
}: {
  raiz: React.RefObject<HTMLDivElement>
  site: Site
  L: Rotulos
  lingua: Lingua
  onLingua: (l: Lingua) => void
  iniciais: [string, string]
  nomes: string
  aberto: boolean
  /** Página em secções: as ligações do desenho (Início, A Nossa História, Cerimónia…) e a secção em que se está sublinhada. */
  landing?: boolean
}) {
  const N = L.nav
  const NL = L.landing.nav
  const [menu, setMenu] = React.useState(false)
  const topo = React.useRef<HTMLElement>(null)
  const botao = React.useRef<HTMLButtonElement>(null)
  const painel = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const secoes = SECOES_MENU.filter((x) => visivel(site, x))
  // na página em secções: [parte, rótulo]; "capa" é o início
  const itens: [string, string][] = landing
    ? (
        [
          ["capa", NL.inicio],
          ["historia", NL.historia],
          ["programa", NL.cerimonia],
          ["locais", NL.locais],
          ["presentes", NL.presentes],
          ["confirmacao", NL.confirmar],
          ["perguntas", NL.perguntas],
        ] as [string, string][]
      ).filter(([x]) => x === "capa" || visivel(site, x as ParteId))
    : secoes.map((x) => [x, N[x]])
  const chaves = itens.map(([x]) => x).join()
  const [atual, setAtual] = React.useState("capa")

  // a secção em que se está (a última cujo topo já passou por baixo do cabeçalho)
  React.useEffect(() => {
    const r = raiz.current
    if (!landing || !aberto || !r) return
    const c = contentor(r)
    const alvo: HTMLElement | Window = c ?? window
    const lista = chaves.split(",")
    const ver = () => {
      const k = escala(c)
      const limite = (topo.current?.getBoundingClientRect().bottom ?? 0) + 24 * k
      let a = "capa"
      for (const x of lista) {
        const el = r.querySelector<HTMLElement>(`[data-parte="${x}"]`)
        if (el && el.getBoundingClientRect().top <= limite) a = x
      }
      setAtual(a)
    }
    ver()
    alvo.addEventListener("scroll", ver, { passive: true })
    return () => alvo.removeEventListener("scroll", ver)
  }, [landing, aberto, raiz, chaves])

  const ir = (parte?: string) => {
    setMenu(false)
    const r = raiz.current
    if (!r) return
    if (parte === "confirmacao") r.dispatchEvent(new Event("va-confirmar"))
    rolarAte(r, parte && parte !== "capa" ? r.querySelector<HTMLElement>(`[data-parte="${parte}"]`) : null, topo.current?.offsetHeight ?? 0)
  }

  // fechado, o menu fica fora do teclado e dos leitores de ecrã (inert ainda não é uma prop do React 18)
  React.useEffect(() => {
    const el = painel.current
    if (!el) return
    if (menu) el.removeAttribute("inert")
    else el.setAttribute("inert", "")
  }, [menu, aberto])

  // menu aberto: Esc fecha e o foco fica dentro dele; ao fechar volta ao botão
  React.useEffect(() => {
    if (!menu) return
    painel.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true })
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false)
        botao.current?.focus()
      }
      if (e.key !== "Tab" || !painel.current) return
      const f = Array.from(painel.current.querySelectorAll<HTMLElement>("a,button"))
      if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault()
        f[f.length - 1].focus()
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault()
        f[0].focus()
      }
    }
    document.addEventListener("keydown", tecla)
    return () => document.removeEventListener("keydown", tecla)
  }, [menu])

  const ligacoes = (onde: string) => (
    <ul className={onde === "sc-menu-l" ? onde : "sc-nav-l " + onde}>
      {itens.map(([x, t]) => (
        <li key={x}>
          <a
            href={`#${x}`}
            aria-current={landing && atual === x ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault()
              ir(x)
            }}
          >
            {t}
          </a>
        </li>
      ))}
    </ul>
  )

  const linguas = (
    <div className="sc-lingua" role="group" aria-label={L.lingua}>
      {(["pt", "en"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lingua === l} onClick={() => onLingua(l)} lang={l === "en" ? "en" : "pt-PT"}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )

  const confirmar = (onde: string) =>
    visivel(site, "confirmacao") ? (
      <a
        className={"sc-nav-cta " + onde}
        href="#confirmacao"
        onClick={(e) => {
          e.preventDefault()
          ir("confirmacao")
        }}
      >
        {landing ? (
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
        {landing ? NL.confirmar : N.confirmar}
      </a>
    ) : null

  return (
    <header ref={topo} className="sc-topo sc-topo-menu" data-menu={menu ? "" : undefined}>
      <a
        className="sc-logo"
        href="#inicio"
        onClick={(e) => {
          e.preventDefault()
          ir()
        }}
      >
        <span className="ovs-sr">
          {nomes} · {N.inicio}
        </span>
        <span aria-hidden="true">
          {iniciais[0]}
          <em>&amp;</em>
          {iniciais[1]}
        </span>
        {landing ? <Raminho className="lp-raminho sc-logo-ramo" /> : null}
      </a>

      {aberto ? (
        <nav className="sc-nav" aria-label={N.rotulo}>
          {ligacoes("sc-nav-largo")}
        </nav>
      ) : null}

      <div className="sc-topo-d">
        <span className="sc-nav-largo">{linguas}</span>
        {aberto ? confirmar("sc-nav-largo") : null}
        {aberto && (itens.length || visivel(site, "confirmacao")) ? (
          <button
            ref={botao}
            type="button"
            className="sc-burger"
            aria-expanded={menu}
            aria-controls={id}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="ovs-sr">{menu ? N.fechar : N.abrir}</span>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        ) : (
          <span className="sc-nav-estreito">{linguas}</span>
        )}
      </div>

      {/* menu lateral (telemóvel): abre da direita, por cima do site */}
      {aberto ? (
        <>
          <div className="sc-menu-fundo" aria-hidden="true" onClick={() => setMenu(false)} />
          <div ref={painel} id={id} className="sc-menu" role="dialog" aria-modal="true" aria-label={N.rotulo}>
            <p className="sc-menu-mono" aria-hidden="true">
              {iniciais[0]}
              <em>&amp;</em>
              {iniciais[1]}
            </p>
            <nav aria-label={N.rotulo}>{ligacoes("sc-menu-l")}</nav>
            {confirmar("sc-menu-cta")}
            <div className="sc-menu-p">{linguas}</div>
          </div>
        </>
      ) : null}
    </header>
  )
}
