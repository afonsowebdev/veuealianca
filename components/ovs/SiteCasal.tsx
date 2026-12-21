"use client"

// O site do casal (o que o convidado abre pelo link): envelope com selo, capa com o convite,
// boas-vindas, história, programa, locais, código de vestuário, alojamento, galeria, presentes,
// perguntas e confirmação de presença. Em português ou inglês, à escolha do convidado.
// No editor (/criar) aparece ao lado do painel, com um botão "Editar" em cada parte.
// Nada sai da página: os mapas não abrem e as respostas não são gravadas (ainda não há back-end).
import * as React from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import { pt } from "@/content/pt"
import type { Modelo } from "@/data/modelos"
import { menus, type MenuId } from "@/data/personalizar"
import { InviteMock } from "@/components/ovs/InviteMock"
import { estiloConvite, faltam } from "@/lib/convite"
import { horaPt, ibanBonito, inicial, ordenarMomentos, visivel, type ParteId, type Site } from "@/lib/site"

const S = pt.site.paginas.criar.site
const EX = S.exemplos

export type Lingua = "pt" | "en"
type Rotulos = (typeof S.convidado)[Lingua]

export type MusicaSite = { nome: string; src?: string; tocarAoAbrir: boolean }

type Props = {
  site: Site
  modelo: Modelo
  modo: "editor" | "convidado"
  lingua: Lingua
  onLingua: (l: Lingua) => void
  fotoCapa?: string
  fotos?: string[]
  musica?: MusicaSite
  /** Só no editor: abre a parte no painel. */
  onEditar?: (id: ParteId) => void
}

const dataLonga = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso + "T12:00:00Z"),
  )
const dataCurta = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))

export default function SiteCasal({ site, modelo, modo, lingua, onLingua, fotoCapa, fotos = [], musica, onEditar }: Props) {
  const L = S.convidado[lingua]
  const convidado = modo === "convidado"
  const [estado, setEstado] = React.useState<"fechado" | "abrir" | "aberto">(convidado ? "fechado" : "aberto")
  const [aTocar, setATocar] = React.useState(false)
  const audio = React.useRef<HTMLAudioElement>(null)
  const raiz = React.useRef<HTMLDivElement>(null)

  const e = estiloConvite(modelo, site.pers)
  const vars = {
    "--cv-fundo": e.fundo,
    "--cv-nome": e.nome,
    "--cv-moldura": e.moldura,
    "--cv-flor": e.flor,
    "--cv-letra": e.letra,
    "--cv-estilo": e.italico ? "italic" : "normal",
    "--cv-escala": e.escala,
    "--cv-titulos": e.titulos,
    "--cv-escala-titulos": e.escalaTitulos,
    "--cv-titulos-estilo": e.italicoTitulos ? "italic" : "normal",
    "--cv-texto": e.texto,
    "--cv-escala-texto": e.escalaTexto,
  } as CSSProperties

  // o que falta escrever mostra o exemplo do modelo (como na pré-visualização do convite)
  const n1 = site.nome1.trim() || modelo.exemplo.noivos[0]
  const n2 = site.nome2.trim() || modelo.exemplo.noivos[1]
  const data = site.data || modelo.exemplo.data
  const hora = site.hora || modelo.exemplo.hora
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

  const bloco = (id: ParteId, nome: string, conteudo: React.ReactNode, className = "") =>
    visivel(site, id) ? (
      <section key={id} className={`cv-bloco sc-bloco ${className}`} data-parte={id} aria-label={nome}>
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
    <div ref={raiz} className="sc-site" style={vars} lang={lingua === "en" ? "en" : "pt-PT"} data-modo={modo}>
      {musica?.src ? <audio ref={audio} src={musica.src} loop preload="none" /> : null}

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

      {estado === "aberto" ? (
        <div className="cv-convite sc-convite">
          {/* ——— capa ——— */}
          <section className="cv-capa sc-capa" data-parte="capa" aria-label={S.partes.capa.nome}>
            {!convidado && onEditar ? (
              <button type="button" className="sc-editar" onClick={() => onEditar("capa")}>
                {S.editor.editar}
                <span className="ovs-sr">: {S.partes.capa.nome}</span>
              </button>
            ) : null}
            <p className="cv-h">{L.vamosCasar}</p>
            {fotoCapa ? (
              <div className="cv-foto">
                <Image src={fotoCapa} alt="" fill sizes="(max-width: 480px) 80vw, 340px" unoptimized />
              </div>
            ) : null}
            <div className="cv-cartao">
              <InviteMock
                modelo={modelo}
                grande
                dados={{ nome1: n1, nome2: n2, data, hora, local: site.locais.cerimonia.nome.trim() || modelo.exemplo.local }}
                estilo={{ nome: e.nome, moldura: e.moldura, letra: e.letra, italico: e.italico, escala: e.escala }}
              />
            </div>
            <p className="sc-data">
              {dataLonga(data, L.locale)} · {horaPt(hora)}
            </p>
            {site.contagem ? <Contagem data={data} hora={hora} L={L} /> : null}
          </section>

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

          {bloco("confirmacao", S.partes.confirmacao.nome, <Confirmacao site={site} L={L} />, "cv-rsvp")}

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

/* ———————————————————————————————— partes ———————————————————————————————— */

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

function Confirmacao({ site, L }: { site: Site; L: Rotulos }) {
  const c = site.confirmacao
  const [vem, setVem] = React.useState<boolean>()
  const [pessoas, setPessoas] = React.useState(c.acompanhante ? 2 : 1)
  const [menu, setMenu] = React.useState<MenuId>("carne")
  const [enviado, setEnviado] = React.useState(false)
  const id = React.useId()
  const max = c.acompanhante ? 2 : 1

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
      <p className="cv-saudacao sc-saudacao">{L.saudacao}</p>
      <p className="cv-lugares">{L.lugares}</p>
      {c.dataLimite ? <p>{L.rsvpAte(dataCurta(c.dataLimite, L.locale))}</p> : null}
      <form
        className="cv-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (vem != null) setEnviado(true)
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
                <input id={id + "a"} />
              </>
            ) : null}
            {c.musica ? (
              <>
                <label htmlFor={id + "m"}>{L.pedidoMusica}</label>
                <input id={id + "m"} />
              </>
            ) : null}
          </>
        ) : null}
        <label htmlFor={id + "x"}>{L.mensagem}</label>
        <textarea id={id + "x"} rows={3} />
        <button type="submit" className="cv-btn" disabled={vem == null}>
          {L.enviar}
        </button>
      </form>
      {c.contacto.trim() ? <p className="cv-nota">{L.rsvpContacto(c.contacto.trim())}</p> : null}
    </div>
  )
}
