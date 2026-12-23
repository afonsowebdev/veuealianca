"use client"

// O site do casal dentro de um aparelho (MacBook ou iPhone), a partir dos mockups em public/mockups/.
// O site é desenhado à largura real do aparelho (data/mockups.ts, larguraSite) e reduzido por inteiro
// para caber no ecrã do mockup, por isso a disposição é a mesma do aparelho verdadeiro.
// A forma do ecrã (cantos, notch, Dynamic Island) vem da máscara <id>-ecra.png; o aparelho fica por cima.
import * as React from "react"
import type { CSSProperties } from "react"
import { alturaEcra, barraAparelho, esticar, larguraSite, mockup } from "@/data/mockups"

type Props = {
  /** id de um mockup de data/mockups.ts */
  aparelho: string
  /** Endereço mostrado na barra do browser (computador). */
  endereco?: string
  /** Cores da barra de estado do telemóvel (as do site). */
  fundo?: string
  tinta?: string
  /** "caber": o maior possível dentro do pai (largura e altura); "largura": ocupa a largura do pai. */
  ajuste?: "caber" | "largura"
  /** Só para ver: sem foco, cliques nem leitores de ecrã lá dentro (cartões da página dos modelos). */
  estatico?: boolean
  /** O elemento que faz scroll ao site (para o editor ir até uma parte). */
  ecra?: React.RefObject<HTMLDivElement>
  rotulo?: string
  className?: string
  children: React.ReactNode
}

export default function Dispositivo({ aparelho, endereco, fundo = "#fff", tinta = "#111", ajuste = "largura", estatico, ecra, rotulo, className, children }: Props) {
  const m = mockup(aparelho)
  const W = m.imagem[0]
  // o iPhone 18 Pro Max estica o mockup para o ecrã ter 440 × 956 pontos
  const H = m.imagem[1] * esticar(m)
  const L = larguraSite[m.tipo]
  const A = alturaEcra(m)
  const barra = barraAparelho[m.tipo]

  const caixa = React.useRef<HTMLDivElement>(null)
  const vidro = React.useRef<HTMLDivElement>(null)
  const [k, setK] = React.useState(0)
  const [largura, setLargura] = React.useState<number>()

  // escala do site = largura do ecrã do mockup / largura do site
  React.useEffect(() => {
    const el = vidro.current
    if (!el) return
    const medir = () => setK(el.clientWidth / L)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [L])

  // "caber": o aparelho tem a maior largura que deixa caber a altura no pai
  React.useEffect(() => {
    if (ajuste !== "caber") return
    const pai = caixa.current?.parentElement
    if (!pai) return
    const medir = () => {
      const cs = getComputedStyle(pai)
      const w = pai.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const h = pai.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      setLargura(Math.max(120, Math.min(w, (h * W) / H)))
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(pai)
    return () => ro.disconnect()
  }, [ajuste, W, H])

  // inert ainda não é uma prop do React 18
  React.useEffect(() => {
    const el = caixa.current
    if (!el) return
    if (estatico) el.setAttribute("inert", "")
    else el.removeAttribute("inert")
  }, [estatico])

  const estilo: CSSProperties = { aspectRatio: `${W} / ${H}`, width: ajuste === "caber" ? largura ?? 0 : undefined }

  return (
    <div
      ref={caixa}
      className={"dp" + (className ? " " + className : "")}
      data-tipo={m.tipo}
      data-estatico={estatico ? "" : undefined}
      style={estilo}
      role={rotulo ? "group" : undefined}
      aria-label={rotulo}
    >
      {m.vetor ? <IphoneCorpo /> : null}
      <div className="dp-mascara" style={m.vetor ? undefined : { WebkitMaskImage: `url(/mockups/${m.id}-ecra.png)`, maskImage: `url(/mockups/${m.id}-ecra.png)` }}>
        <div
          ref={vidro}
          className={"dp-vidro" + (m.vetor ? " dp-vidro-vetor" : "")}
          style={{ left: `${m.ecra.x}%`, top: `${m.ecra.y}%`, width: `${m.ecra.l}%`, height: `${m.ecra.a}%`, background: fundo, color: tinta }}
        >
          <div className="dp-vista" style={{ width: L, height: A, transform: `scale(${k})`, visibility: k ? undefined : "hidden" }}>
            {m.tipo === "computador" ? (
              <div className="dp-browser" style={{ height: barra }} aria-hidden="true">
                <i />
                <i />
                <i />
                {endereco ? <span className="dp-url">{endereco}</span> : null}
              </div>
            ) : (
              <div className="dp-estado" style={{ height: barra }} aria-hidden="true">
                <span>9:41</span>
                <span className="dp-icones">
                  <svg viewBox="0 0 18 12" width="18" height="12">
                    <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
                    <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
                    <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
                    <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
                  </svg>
                  <svg viewBox="0 0 27 13" width="27" height="13">
                    <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4" />
                    <rect x="2" y="2" width="20" height="9" rx="2.2" fill="currentColor" />
                    <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" fill="currentColor" opacity=".45" />
                  </svg>
                </span>
              </div>
            )}
            <div
              className="dp-site"
              ref={ecra}
              data-scroll
              tabIndex={estatico ? -1 : undefined}
              style={
                // telemóvel: a barra de estado fica por cima do site (o topo do site chega ao cimo do ecrã);
                // --dp-topo diz ao cabeçalho do site onde parar, logo abaixo dela
                { "--sc-alto": `${A - barra - 58}px`, "--dp-topo": m.tipo === "telemovel" ? `${barra}px` : undefined } as CSSProperties
              }
            >
              {children}
            </div>
            {m.tipo === "telemovel" ? <i className="dp-casa" aria-hidden="true" /> : null}
          </div>
        </div>
      </div>
      {m.vetor ? (
        <i className="dp-ilha" aria-hidden="true" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- moldura do aparelho por cima do site, ao tamanho do pai
        <img className="dp-aparelho" src={`/mockups/${m.id}.png`} alt="" draggable={false} />
      )}
    </div>
  )
}

/** O corpo do iPhone 18 Pro Max (aro em titânio, botões laterais), por trás do ecrã. */
function IphoneCorpo() {
  return (
    <span className="dp-iphone" aria-hidden="true">
      <i className="dp-botao dp-botao-acao" />
      <i className="dp-botao dp-botao-vol1" />
      <i className="dp-botao dp-botao-vol2" />
      <i className="dp-botao dp-botao-ligar" />
      <i className="dp-botao dp-botao-camara" />
    </span>
  )
}
