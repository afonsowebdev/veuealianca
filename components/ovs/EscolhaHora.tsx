"use client"

// Escolher a hora num painel pequeno com as horas em grelha (a lista do browser herda a letra grande
// do campo e ocupa o ecrã todo no macOS). Valor "HH:MM". Teclado: setas movem, Enter escolhe, Esc fecha.
import * as React from "react"
import { pt } from "@/content/pt"
import { horaPt } from "@/lib/site"

const T = pt.site.paginas.criar.site.comecar.relogio
const COLUNAS = 4

type Props = {
  id: string
  valor: string
  onMudar: (v: string) => void
  horas: string[]
  children: React.ReactNode
  descricao?: string
}

export default function EscolhaHora({ id, valor, onMudar, horas, children, descricao }: Props) {
  const [aberto, setAberto] = React.useState(false)
  const [foco, setFoco] = React.useState(0)
  const caixa = React.useRef<HTMLDivElement>(null)
  const botao = React.useRef<HTMLButtonElement>(null)
  const grelha = React.useRef<HTMLDivElement>(null)
  const painel = React.useId()

  const abrir = () => {
    const i = horas.indexOf(valor)
    setFoco(i >= 0 ? i : Math.max(0, horas.indexOf("16:00")))
    setAberto(true)
  }
  const fechar = (devolver = true) => {
    setAberto(false)
    if (devolver) botao.current?.focus()
  }

  React.useEffect(() => {
    if (!aberto) return
    const f = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) fechar(false)
    }
    document.addEventListener("pointerdown", f)
    return () => document.removeEventListener("pointerdown", f)
  }, [aberto])

  React.useEffect(() => {
    if (aberto) grelha.current?.querySelectorAll<HTMLButtonElement>("button")[foco]?.focus()
  }, [aberto, foco])

  const tecla = (e: React.KeyboardEvent) => {
    const passo: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUNAS, ArrowDown: COLUNAS }
    if (e.key === "Escape") {
      e.preventDefault()
      fechar()
    } else if (e.key in passo) {
      e.preventDefault()
      setFoco((f) => Math.min(horas.length - 1, Math.max(0, f + passo[e.key])))
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault()
      setFoco(e.key === "Home" ? 0 : horas.length - 1)
    }
  }

  return (
    <div className="ec" ref={caixa}>
      <button
        ref={botao}
        id={id}
        type="button"
        className="ec-campo ec-campo-hora"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-controls={aberto ? painel : undefined}
        aria-describedby={descricao}
        onClick={() => (aberto ? fechar() : abrir())}
      >
        {children}
        <svg className="ec-chevron" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {aberto ? (
        <div id={painel} className="ec-pop ec-pop-hora" role="dialog" aria-modal="false" aria-label={T.titulo} onKeyDown={tecla}>
          <p className="ec-mes">{T.titulo}</p>
          <div className="ec-horas" ref={grelha}>
            {horas.map((h, i) => (
              <button
                key={h}
                type="button"
                className="ec-hora"
                aria-pressed={h === valor}
                tabIndex={i === foco ? 0 : -1}
                onClick={() => {
                  onMudar(h)
                  fechar()
                }}
              >
                {horaPt(h)}
              </button>
            ))}
          </div>
          <p className="ec-nota">{T.nota}</p>
          <div className="ec-rodape">
            {valor ? (
              <button
                type="button"
                className="ec-texto"
                onClick={() => {
                  onMudar("")
                  fechar()
                }}
              >
                {T.semHora}
              </button>
            ) : (
              <span />
            )}
            <button type="button" className="ec-texto" onClick={() => fechar()}>
              {T.fechar}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
