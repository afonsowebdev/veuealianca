"use client"

// Escolher a data num calendário próprio (o campo de data do browser não abre da mesma forma em todos).
// O valor é ISO (aaaa-mm-dd). Teclado: setas mudam o dia, Page Up/Down o mês, Enter escolhe, Esc fecha.
import * as React from "react"
import { pt } from "@/content/pt"

const T = pt.site.paginas.criar.site.comecar.calendario

const iso = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
const deIso = (s: string) => new Date(s + "T00:00:00Z")
const hojeUtc = () => {
  const h = new Date()
  return new Date(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()))
}
const somarDias = (d: Date, n: number) => new Date(d.getTime() + n * 864e5)
const somarMeses = (d: Date, n: number) => {
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1))
  const ultimo = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate()
  return new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), Math.min(d.getUTCDate(), ultimo)))
}
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-PT", { ...o, timeZone: "UTC" })
const fMes = fmt({ month: "long", year: "numeric" })
const fLonga = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })
const fSemana = fmt({ weekday: "narrow" })

type Props = {
  id: string
  valor: string
  onMudar: (v: string) => void
  /** O texto mostrado no campo (a data por extenso ou o convite a escolher). */
  children: React.ReactNode
  descricao?: string
}

export default function EscolhaData({ id, valor, onMudar, children, descricao }: Props) {
  const [aberto, setAberto] = React.useState(false)
  const hoje = React.useMemo(hojeUtc, [])
  const [foco, setFoco] = React.useState<Date>(() => (valor ? deIso(valor) : hoje))
  const caixa = React.useRef<HTMLDivElement>(null)
  const botao = React.useRef<HTMLButtonElement>(null)
  const grelha = React.useRef<HTMLDivElement>(null)
  const dialogo = React.useId()

  const abrir = () => {
    setFoco(valor ? deIso(valor) : hoje)
    setAberto(true)
  }
  const fechar = (devolver = true) => {
    setAberto(false)
    if (devolver) botao.current?.focus()
  }
  const escolher = (d: Date) => {
    onMudar(iso(d))
    fechar()
  }

  // fecha ao carregar fora
  React.useEffect(() => {
    if (!aberto) return
    const f = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) fechar(false)
    }
    document.addEventListener("pointerdown", f)
    return () => document.removeEventListener("pointerdown", f)
  }, [aberto])

  // o foco segue o dia ativo
  React.useEffect(() => {
    if (aberto) grelha.current?.querySelector<HTMLButtonElement>(`[data-dia="${iso(foco)}"]`)?.focus()
  }, [aberto, foco])

  // semanas do mês (a começar à segunda-feira)
  const inicioMes = new Date(Date.UTC(foco.getUTCFullYear(), foco.getUTCMonth(), 1))
  const recuo = (inicioMes.getUTCDay() + 6) % 7
  const primeiro = somarDias(inicioMes, -recuo)
  const dias = Array.from({ length: 42 }, (_, i) => somarDias(primeiro, i))
  const semanas = Array.from({ length: 6 }, (_, i) => dias.slice(i * 7, i * 7 + 7)).filter((s) => s.some((d) => d.getUTCMonth() === foco.getUTCMonth()))
  const cabecalho = dias.slice(0, 7)

  const tecla = (e: React.KeyboardEvent) => {
    const mapa: Record<string, () => Date> = {
      ArrowLeft: () => somarDias(foco, -1),
      ArrowRight: () => somarDias(foco, 1),
      ArrowUp: () => somarDias(foco, -7),
      ArrowDown: () => somarDias(foco, 7),
      PageUp: () => somarMeses(foco, -1),
      PageDown: () => somarMeses(foco, 1),
      Home: () => somarDias(foco, -((foco.getUTCDay() + 6) % 7)),
      End: () => somarDias(foco, 6 - ((foco.getUTCDay() + 6) % 7)),
    }
    if (e.key === "Escape") {
      e.preventDefault()
      fechar()
    } else if (mapa[e.key]) {
      e.preventDefault()
      setFoco(mapa[e.key]())
    }
  }

  return (
    <div className="ec" ref={caixa}>
      <button
        ref={botao}
        id={id}
        type="button"
        className="ec-campo"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        aria-controls={aberto ? dialogo : undefined}
        aria-describedby={descricao}
        onClick={() => (aberto ? fechar() : abrir())}
      >
        {children}
      </button>
      {aberto ? (
        <div id={dialogo} className="ec-pop" role="dialog" aria-modal="false" aria-label={T.titulo} onKeyDown={tecla}>
          <div className="ec-topo">
            <button type="button" className="ec-seta" onClick={() => setFoco(somarMeses(foco, -1))} aria-label={T.anterior}>
              <svg viewBox="0 0 8 12" width="8" height="12" aria-hidden="true">
                <path d="M6.5 1L1.5 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <p className="ec-mes" aria-live="polite">
              {fMes.format(foco)}
            </p>
            <button type="button" className="ec-seta" onClick={() => setFoco(somarMeses(foco, 1))} aria-label={T.seguinte}>
              <svg viewBox="0 0 8 12" width="8" height="12" aria-hidden="true">
                <path d="M1.5 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>
          <div className="ec-semana" aria-hidden="true">
            {cabecalho.map((d) => (
              <span key={d.getTime()}>{fSemana.format(d)}</span>
            ))}
          </div>
          <div className="ec-dias" ref={grelha}>
            {semanas.flat().map((d) => {
              const v = iso(d)
              const fora = d.getUTCMonth() !== foco.getUTCMonth()
              const passado = d < hoje
              return (
                <button
                  key={v}
                  type="button"
                  className="ec-dia"
                  data-dia={v}
                  data-fora={fora ? "" : undefined}
                  data-hoje={v === iso(hoje) ? "" : undefined}
                  aria-pressed={v === valor}
                  aria-label={fLonga.format(d)}
                  tabIndex={v === iso(foco) ? 0 : -1}
                  disabled={passado}
                  onClick={() => escolher(d)}
                >
                  {d.getUTCDate()}
                </button>
              )
            })}
          </div>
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
                {T.semData}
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
