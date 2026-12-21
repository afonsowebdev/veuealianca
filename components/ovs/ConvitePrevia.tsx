"use client"

// Pré-visualização do convite tal como o convidado o vê: envelope com selo que se abre,
// convite com contagem decrescente, programa, locais, dress code, alojamento e confirmação
// de presença. Abre numa janela por cima do /criar (nada sai da página e nada é gravado).
// Quando houver back-end, o mesmo conteúdo serve a página do convidado em /c/[codigo].
import * as React from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import { pt } from "@/content/pt"
import type { Modelo } from "@/data/modelos"
import { menus, type MenuId } from "@/data/personalizar"
import { InviteMock } from "@/components/ovs/InviteMock"
import { comExemplo, estiloConvite, faltam, lerPrograma, type InfoConvite, type Personalizacao } from "@/lib/convite"

const T = pt.site.paginas.criar.previa

export type MusicaPrevia = { nome: string; src?: string; tocarAoAbrir: boolean }

type Props = {
  modelo: Modelo
  info: InfoConvite
  pers: Personalizacao
  formato: "digital" | "impresso"
  foto?: string
  musica?: MusicaPrevia
  onFechar: () => void
}

const dataLonga = (iso: string) =>
  new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))

export default function ConvitePrevia({ modelo, info, pers, formato, foto, musica, onFechar }: Props) {
  const dialogo = React.useRef<HTMLDivElement>(null)
  const fecharRef = React.useRef<HTMLButtonElement>(null)
  const ecra = React.useRef<HTMLDivElement>(null)
  const audio = React.useRef<HTMLAudioElement>(null)
  const digital = formato === "digital"
  const [estado, setEstado] = React.useState<"fechado" | "abrir" | "aberto">(digital ? "fechado" : "aberto")
  const [aTocar, setATocar] = React.useState(false)

  const v = comExemplo(info, modelo)
  const e = estiloConvite(modelo, pers)
  const sec = pers.seccoes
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

  // foco no botão de fechar, Esc fecha, Tab fica dentro da janela; a página por trás não desliza
  React.useEffect(() => {
    const antes = document.activeElement as HTMLElement | null
    fecharRef.current?.focus()
    const html = document.documentElement
    const overflow = html.style.overflow
    html.style.overflow = "hidden"
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onFechar()
      if (ev.key !== "Tab" || !dialogo.current) return
      const f = dialogo.current.querySelectorAll<HTMLElement>('button:not([disabled]),input,textarea,select,[href],[tabindex]:not([tabindex="-1"])')
      if (!f.length) return
      const primeiro = f[0]
      const ultimo = f[f.length - 1]
      if (ev.shiftKey && document.activeElement === primeiro) {
        ev.preventDefault()
        ultimo.focus()
      } else if (!ev.shiftKey && document.activeElement === ultimo) {
        ev.preventDefault()
        primeiro.focus()
      }
    }
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("keydown", tecla)
      html.style.overflow = overflow
      antes?.focus()
    }
  }, [onFechar])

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
      ecra.current?.scrollTo({ top: 0 })
    }, 1250)
  }

  const prog = lerPrograma(info.programa)
  const temLocais = !!(info.cerimoniaLocal || info.copoLocal || v.local)

  return (
    <div className="ovs-previa" ref={dialogo} role="dialog" aria-modal="true" aria-labelledby="cv-previa-t">
      <div className="ovs-previa-bar">
        <div>
          <p id="cv-previa-t" className="ovs-previa-t">
            {T.titulo} · {modelo.nome}
          </p>
          <p className="ovs-previa-nota">{digital ? T.nota : T.notaImpresso}</p>
        </div>
        <button ref={fecharRef} type="button" className="ovs-previa-x" onClick={onFechar} aria-label={T.fechar}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="ovs-previa-ecra" ref={ecra} style={vars} data-formato={formato}>
        {musica?.src ? <audio ref={audio} src={musica.src} loop preload="none" /> : null}

        {/* ——— envelope (só digital) ——— */}
        {digital && estado !== "aberto" ? (
          <div className="cv-entrada" data-estado={estado}>
            <p className="cv-saudacao">{T.saudacao}</p>
            <p className="cv-lugares">{T.lugares}</p>
            <div className="cv-env" aria-hidden="true">
              <div className="cv-env-carta">
                <span className="cv-env-carta-nomes">
                  {v.nome1} <em>&amp;</em> {v.nome2}
                </span>
              </div>
              <div className="cv-env-corpo" />
              <div className="cv-env-aba" />
            </div>
            <button type="button" className="cv-selo" onClick={abrirEnvelope} disabled={estado === "abrir"}>
              <span className="ovs-sr">{T.abrirEnvelope}</span>
              <span className="cv-selo-i" aria-hidden="true">
                {(v.nome1.charAt(0) + v.nome2.charAt(0)).toUpperCase()}
              </span>
            </button>
            <p className="cv-dica">{T.dica}</p>
          </div>
        ) : null}

        {/* ——— convite ——— */}
        {estado === "aberto" ? (
          <div className="cv-convite">
            <section className="cv-capa">
              {foto && digital ? (
                <div className="cv-foto">
                  <Image src={foto} alt="" fill sizes="(max-width: 480px) 80vw, 340px" unoptimized />
                </div>
              ) : null}
              <div className="cv-cartao">
                <InviteMock
                  modelo={modelo}
                  grande
                  dados={v}
                  estilo={{ nome: e.nome, moldura: e.moldura, letra: e.letra, italico: e.italico, escala: e.escala }}
                />
              </div>
            </section>

            {digital && sec.texto && info.texto.trim() ? (
              <section className="cv-bloco cv-texto">
                <p>{info.texto.trim()}</p>
              </section>
            ) : !digital && info.texto.trim() ? (
              <section className="cv-bloco cv-texto">
                <p>{info.texto.trim()}</p>
              </section>
            ) : null}

            {digital && sec.contagem ? <Contagem data={v.data} hora={v.hora} /> : null}

            {digital && sec.programa && prog.length ? (
              <section className="cv-bloco">
                <h3 className="cv-h">{T.programa}</h3>
                <ol className="cv-prog">
                  {prog.map((p, i) => (
                    <li key={i}>
                      <b>{p.hora}</b>
                      <span>{p.titulo}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {digital && sec.locais && temLocais ? <Locais info={info} localExemplo={v.local} /> : null}

            {digital && sec.dress && info.dress.trim() ? (
              <section className="cv-bloco">
                <h3 className="cv-h">{T.dress}</h3>
                <p>{info.dress.trim()}</p>
              </section>
            ) : null}

            {digital && sec.alojamento && info.alojamento.trim() ? (
              <section className="cv-bloco">
                <h3 className="cv-h">{T.alojamento}</h3>
                <p>{info.alojamento.trim()}</p>
              </section>
            ) : null}

            {digital && sec.confirmacao ? <Confirmacao rsvpData={info.rsvpData} rsvpContacto={info.rsvpContacto} /> : null}

            <footer className="cv-fim">
              <p className="cv-fim-nomes">
                {v.nome1} <em>&amp;</em> {v.nome2}
              </p>
              <p className="cv-fim-marca">{pt.marca.nome}</p>
            </footer>
          </div>
        ) : null}

        {digital && musica && estado === "aberto" ? (
          <button
            type="button"
            className="cv-musica"
            aria-pressed={aTocar}
            onClick={() => tocar(!aTocar)}
            aria-label={(aTocar ? T.musicaDesligar : T.musicaLigar) + " · " + musica.nome}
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
    </div>
  )
}

/* ———————————————————————————————— partes ———————————————————————————————— */

function Contagem({ data, hora }: { data: string; hora: string }) {
  const [agora, setAgora] = React.useState<number>()
  React.useEffect(() => {
    setAgora(Date.now())
    const id = window.setInterval(() => setAgora(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  if (agora == null) return null
  const f = faltam(data, hora, agora)
  return (
    <section className="cv-bloco">
      {f.passou ? (
        <p>{T.jaFoi}</p>
      ) : (
        <>
          <h3 className="cv-h">{T.contagem}</h3>
          <dl className="cv-contagem">
            {(
              [
                [f.dias, T.dias],
                [f.horas, T.horas],
                [f.minutos, T.minutos],
              ] as const
            ).map(([n, r]) => (
              <div key={r}>
                <dt>{r}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}

function Locais({ info, localExemplo }: { info: InfoConvite; localExemplo: string }) {
  const [nota, setNota] = React.useState(false)
  const lista = [
    { t: T.cerimonia, local: info.cerimoniaLocal.trim() || localExemplo, morada: info.cerimoniaMorada.trim() },
    ...(info.copoLocal.trim() ? [{ t: T.copo, local: info.copoLocal.trim(), morada: info.copoMorada.trim() }] : []),
  ]
  return (
    <section className="cv-bloco">
      <h3 className="cv-h">{T.locais}</h3>
      <div className="cv-locais">
        {lista.map((l) => (
          <div key={l.t} className="cv-local">
            <p className="cv-local-t">{l.t}</p>
            <p className="cv-local-n">{l.local}</p>
            {l.morada ? <p className="cv-local-m">{l.morada}</p> : null}
            {/* na pré-visualização nada sai da página: os botões só explicam o que fazem */}
            <div className="cv-local-b">
              <button type="button" onClick={() => setNota(true)}>
                {T.googleMaps}
              </button>
              <button type="button" onClick={() => setNota(true)}>
                {T.waze}
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="cv-nota" role="status">
        {nota ? T.mapasNota : null}
      </p>
    </section>
  )
}

function Confirmacao({ rsvpData, rsvpContacto }: { rsvpData: string; rsvpContacto: string }) {
  const [vem, setVem] = React.useState<boolean>()
  const [pessoas, setPessoas] = React.useState(2)
  const [menu, setMenu] = React.useState<MenuId>("carne")
  const [enviado, setEnviado] = React.useState(false)
  const id = React.useId()

  if (enviado)
    return (
      <section className="cv-bloco cv-rsvp" aria-live="polite">
        <h3 className="cv-h">{T.rsvp}</h3>
        <p className="cv-obrigado">{vem ? T.obrigadoSim : T.obrigadoNao}</p>
        <p className="cv-nota">{T.obrigadoNota}</p>
        <button type="button" className="cv-btn cv-btn-linha" onClick={() => setEnviado(false)}>
          {T.responderDeNovo}
        </button>
      </section>
    )

  return (
    <section className="cv-bloco cv-rsvp">
      <h3 className="cv-h">{T.rsvp}</h3>
      {rsvpData ? <p>{T.rsvpAte(dataLonga(rsvpData))}</p> : null}
      <form
        className="cv-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (vem != null) setEnviado(true)
        }}
      >
        <fieldset>
          <legend>{T.vem}</legend>
          <div className="cv-escolha">
            <button type="button" aria-pressed={vem === true} onClick={() => setVem(true)}>
              {T.sim}
            </button>
            <button type="button" aria-pressed={vem === false} onClick={() => setVem(false)}>
              {T.nao}
            </button>
          </div>
        </fieldset>
        {vem ? (
          <>
            <label htmlFor={id + "p"}>{T.pessoas}</label>
            <input id={id + "p"} type="number" min={1} max={2} value={pessoas} onChange={(e) => setPessoas(Number(e.target.value))} />
            <fieldset>
              <legend>{T.menu}</legend>
              <div className="cv-escolha">
                {menus.map((m) => (
                  <button key={m} type="button" aria-pressed={menu === m} onClick={() => setMenu(m)}>
                    {T.menus[m]}
                  </button>
                ))}
              </div>
            </fieldset>
            <label htmlFor={id + "a"}>{T.alergias}</label>
            <input id={id + "a"} />
            <label htmlFor={id + "m"}>{T.pedidoMusica}</label>
            <input id={id + "m"} />
          </>
        ) : null}
        <label htmlFor={id + "x"}>{T.mensagem}</label>
        <textarea id={id + "x"} rows={3} />
        <button type="submit" className="cv-btn" disabled={vem == null}>
          {T.enviar}
        </button>
      </form>
      {rsvpContacto ? <p className="cv-nota">{T.rsvpContacto(rsvpContacto)}</p> : null}
    </section>
  )
}
