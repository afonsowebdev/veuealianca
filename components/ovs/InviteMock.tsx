import type { CSSProperties, PointerEvent as PointerEventReact, ReactNode } from "react"
import type { LayoutModelo, Modelo, Zona, ZonaId } from "@/data/modelos"
import { letras } from "@/data/personalizar"
import { blocoData } from "@/lib/datas"
import { pt } from "@/content/pt"

/**
 * Miniatura de um convite da coleção: nomes, bloco de data e selo, com o desenho
 * do modelo (`layout` em data/modelos.ts). As cores vêm do modelo. Serve nos cartões
 * da coleção, no /criar, no painel e na página de cada modelo (`grande`).
 * Todos os desenhos são originais e feitos aqui, em SVG e CSS.
 */
/** Dados do convite a mostrar em vez do exemplo do modelo (editor do /criar). */
export type DadosMock = { nome1: string; nome2: string; data: string; hora: string; local: string }
/** Cores e letra escolhidas no editor; por omissão, as do modelo. */
export type EstiloMock = { nome: string; moldura: string; letra?: string; italico?: boolean; escala?: number }
/** Só no admin: as zonas de texto podem ser arrastadas no convite. */
export type EditarZonas = { ativa?: ZonaId; onEscolher: (id: ZonaId) => void; onMover: (id: ZonaId, x: number, y: number) => void }

export function InviteMock({
  modelo,
  grande = false,
  dados,
  estilo,
  editar,
}: {
  modelo: Modelo
  grande?: boolean
  dados?: DadosMock
  estilo?: EstiloMock
  editar?: EditarZonas
}) {
  const ex = modelo.exemplo
  const v = dados ?? { nome1: ex.noivos[0], nome2: ex.noivos[1], data: ex.data, hora: ex.hora, local: ex.local }
  const d = blocoData(v.data, v.hora)
  const layout: LayoutModelo = modelo.layout ?? "arco"
  const style = {
    "--iv-fundo": modelo.cores.fundo,
    "--iv-nome": estilo?.nome ?? modelo.cores.nome,
    "--iv-moldura": estilo?.moldura ?? modelo.cores.moldura,
    "--iv-flor": modelo.cores.flor ?? modelo.cores.moldura,
    ...(estilo?.letra ? { "--iv-letra": estilo.letra, "--iv-estilo": estilo.italico ? "italic" : "normal", "--iv-escala": estilo.escala ?? 1 } : null),
  } as CSSProperties
  const a = v.nome1
  const b = v.nome2
  const arte = modelo.arte
  const soArte = arte?.modo === "fundo"

  return (
    <div
      className={"ovs-invite" + (grande ? " ovs-invite-xl" : "")}
      data-mock
      data-layout={soArte ? "arte" : layout}
      data-arte={arte ? arte.modo : undefined}
      data-editar={editar ? "" : undefined}
      data-escuro={modelo.escuro ? "" : undefined}
      style={style}
      aria-hidden="true"
    >
      {/* a folha mantém a proporção do convite; o fundo à volta pode ocupar o cartão inteiro */}
      <div className="ovs-invite-folha" data-folha>
        {soArte ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- arte carregada no admin (data URL) */}
            <img className="ovs-invite-arte" src={arte.src} alt="" draggable={false} />
            {(arte.zonas ?? []).filter((z) => z.visivel).map((z) => (
              <ZonaTexto key={z.id} zona={z} a={a} b={b} d={d} local={v.local} editar={editar} />
            ))}
          </>
        ) : (
          <>
        {layout === "onda" || layout === "deckle" ? <span className="ovs-invite-papel" style={{ clipPath: borda(layout) }} /> : null}
        {layout === "onda" ? <span className="ovs-invite-papel ovs-invite-papel-tras" style={{ clipPath: borda("onda", 1.7) }} /> : null}
        <Deco layout={layout} iniciais={(a.charAt(0) + b.charAt(0)).toUpperCase()} />
        {arte?.modo === "camada" ? (
          // eslint-disable-next-line @next/next/no-img-element -- arte carregada no admin (data URL)
          <img className="ovs-invite-camada" src={arte.src} alt="" draggable={false} style={{ opacity: arte.opacidade ?? 1 }} />
        ) : null}
        <div className="ovs-invite-arco">
          <p className="ovs-invite-k">{modelo.nome}</p>
          <p className="ovs-invite-nomes">
            {a}
            <em>&amp;</em>
            {b}
          </p>
          <p className="ovs-invite-data">
            <span>{d.diaSemana}</span>
            <b>{d.dia}</b>
            <span>
              {pt.envelope.as} {d.hora}
            </span>
          </p>
          <p className="ovs-invite-k">
            {d.mes} {d.ano} · {v.local}
          </p>
        </div>
        <span className="ovs-invite-selo" />
          </>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ arte própria */

type Bloco = ReturnType<typeof blocoData>

/** Uma zona de texto por cima da arte. No admin pode ser arrastada. */
function ZonaTexto({
  zona,
  a,
  b,
  d,
  local,
  editar,
}: {
  zona: Zona
  a: string
  b: string
  d: Bloco
  local: string
  editar?: EditarZonas
}) {
  const l = letras.find((x) => x.id === zona.letra) ?? letras[0]
  const style = {
    left: zona.x + "%",
    top: zona.y + "%",
    width: zona.largura + "%",
    fontSize: zona.tamanho * l.escala + "cqw",
    textAlign: zona.alinhar,
    color: zona.cor ?? "var(--iv-nome)",
    // na arte própria a letra é a que foi escolhida no admin (faz parte do desenho)
    fontFamily: l.familia,
    fontStyle: l.italico ? "italic" : "normal",
  } as CSSProperties

  const mover = (e: PointerEventReact<HTMLDivElement>) => {
    if (!editar || !(e.buttons & 1)) return
    const folha = e.currentTarget.parentElement!.getBoundingClientRect()
    const x = Math.min(100, Math.max(0, ((e.clientX - folha.left) / folha.width) * 100))
    const y = Math.min(100, Math.max(0, ((e.clientY - folha.top) / folha.height) * 100))
    editar.onMover(zona.id, Math.round(x * 2) / 2, Math.round(y * 2) / 2)
  }

  return (
    <div
      className="ovs-invite-zona"
      data-zona={zona.id}
      data-ativa={editar?.ativa === zona.id ? "" : undefined}
      style={style}
      onPointerDown={
        editar
          ? (e) => {
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              editar.onEscolher(zona.id)
            }
          : undefined
      }
      onPointerMove={editar ? mover : undefined}
    >
      {zona.id === "texto" ? (zona.texto ?? "") : null}
      {zona.id === "nomes" ? (
        <>
          {a} <em>&amp;</em> {b}
        </>
      ) : null}
      {zona.id === "data" ? (
        <>
          <span className="ovs-zona-linha">
            {d.diaSemana} <i>|</i> <b>{d.dia}</b> <i>|</i> {pt.envelope.as} {d.hora}
          </span>
          <span className="ovs-zona-linha">
            {d.mes} {d.ano}
          </span>
        </>
      ) : null}
      {zona.id === "local" ? local : null}
    </div>
  )
}

/* ------------------------------------------------------------ ornamentos */

// uma flor em aguarela: pétalas translúcidas à volta de um miolo
function Flor({ x, y, r, rot = 0 }: { x: number; y: number; r: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((ang) => (
        <ellipse key={ang} className="iv-petala" cx="0" cy={-r * 0.55} rx={r * 0.48} ry={r * 0.62} transform={`rotate(${ang})`} />
      ))}
      <circle className="iv-miolo" r={r * 0.22} />
    </g>
  )
}

// folha simples, apontada na direção `rot`
function Folha({ x, y, s, rot }: { x: number; y: number; s: number; rot: number }) {
  // arredondado: o servidor e o browser diferem nas últimas casas do seno e o React avisa na consola
  return <path className="iv-folha" transform={`translate(${+x.toFixed(3)} ${+y.toFixed(3)}) rotate(${rot}) scale(${s})`} d="M0 0C3-5 9-6 14-4C10 1 4 3 0 0Z" />
}

// ramo: um caule curvo com folhas alternadas
function Ramo({ x, y, s = 1, rot = 0, folhas = 6 }: { x: number; y: number; s?: number; rot?: number; folhas?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path className="iv-caule" d="M0 0C4-10 6-22 4-36" />
      {Array.from({ length: folhas }, (_, i) => {
        const t = (i + 1) / (folhas + 1)
        const px = 4 * t + Math.sin(t * 3) * 1.5
        const py = -36 * t
        return <Folha key={i} x={px} y={py} s={0.55 + (1 - t) * 0.25} rot={i % 2 ? -150 + t * 20 : -30 - t * 20} />
      })}
    </g>
  )
}

function Ramalhete({ x, y, s = 1, rot = 0 }: { x: number; y: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Folha x={-2} y={2} s={1} rot={160} />
      <Folha x={2} y={0} s={0.9} rot={20} />
      <Folha x={0} y={-3} s={0.8} rot={-80} />
      <Flor x={0} y={0} r={9} rot={12} />
      <Flor x={11} y={6} r={6} rot={40} />
      <Flor x={-9} y={8} r={5} rot={-20} />
      <circle className="iv-botao" cx="13" cy="-6" r="2.2" />
      <circle className="iv-botao" cx="-12" cy="-3" r="1.8" />
    </g>
  )
}

// flor de canto para molduras: pequeno arabesco
function Canto({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path className="iv-linha" d="M0 14V3Q0 0 3 0H14M4 18V7Q4 4 7 4H18" />
      <path className="iv-linha" d="M7 7C10 10 12 10 15 8M7 7C10 10 10 12 8 15" />
      <circle className="iv-ponto" cx="7" cy="7" r="1.2" />
    </g>
  )
}

function Deco({ layout, iniciais }: { layout: LayoutModelo; iniciais: string }) {
  let conteudo: ReactNode = null
  switch (layout) {
    case "arco-flores":
      conteudo = (
        <>
          <Ramalhete x={84} y={14} s={1.05} rot={18} />
          <Ramalhete x={14} y={128} s={0.95} rot={-160} />
          <Ramo x={92} y={36} s={0.55} rot={200} folhas={4} />
        </>
      )
      break
    case "recorte":
      conteudo = (
        <>
          <Ramo x={90} y={132} s={1.15} rot={-8} folhas={7} />
          <Ramo x={94} y={96} s={0.7} rot={14} folhas={5} />
          <g className="iv-bagas">
            {[
              [86, 92],
              [90, 86],
              [84, 80],
              [91, 70],
            ].map(([cx, cy]) => (
              <circle key={cx + "-" + cy} cx={cx} cy={cy} r="1.4" />
            ))}
          </g>
        </>
      )
      break
    case "monograma":
      conteudo = (
        <>
          <text className="iv-monograma" x="50" y="70" textAnchor="middle">
            {iniciais.charAt(0)}
            <tspan dx="-4" dy="10">
              {iniciais.charAt(1)}
            </tspan>
          </text>
          <Ramo x={50} y={132} s={0.8} rot={-62} folhas={6} />
          <Ramo x={50} y={132} s={0.8} rot={62} folhas={6} />
        </>
      )
      break
    case "marmore":
      conteudo = (
        <g className="iv-veios">
          <path d="M-5 22C18 30 26 18 44 26S70 40 106 30" />
          <path d="M-5 58C14 50 30 66 48 58S80 46 106 60" />
          <path d="M-5 104C20 96 34 112 58 102S86 92 106 100" />
          <path className="iv-veio-fino" d="M10 0C16 20 8 34 22 52" />
          <path className="iv-veio-fino" d="M78 140C70 122 84 110 74 90" />
          {/* nos cartões em ecrã cheio os veios continuam para os lados */}
          <g className="iv-so-cheio">
            <path d="M-160 40C-120 20-80 34-40 22S-12 18-5 22" />
            <path d="M106 30C140 22 170 44 210 30S250 20 280 34" />
            <path d="M-170 100C-130 120-80 96-40 112S-14 108-5 104" />
            <path d="M106 100C150 88 180 118 230 102S270 96 290 108" />
          </g>
        </g>
      )
      break
    case "moldura":
      conteudo = (
        <>
          <Canto x={9} y={9} rot={0} />
          <Canto x={91} y={9} rot={90} />
          <Canto x={91} y={131} rot={180} />
          <Canto x={9} y={131} rot={270} />
          <Ramalhete x={10} y={12} s={0.7} rot={-30} />
          <Ramalhete x={90} y={128} s={0.7} rot={150} />
        </>
      )
      break
    case "acrilico":
      conteudo = (
        <>
          <path className="iv-brilho" d="M58 -2L102 -2L102 40Z" />
          <Ramalhete x={12} y={12} s={1.15} rot={-20} />
          <Ramo x={4} y={44} s={0.7} rot={150} folhas={4} />
          <Flor x={92} y={130} r={6} rot={30} />
        </>
      )
      break
    case "faixa":
      conteudo = (
        <>
          <rect className="iv-faixa" x="-2" y="121" width="104" height="12" />
          <path className="iv-faixa-dobra" d="M-2 121H102M-2 133H102" />
          {/* nos cartões em ecrã cheio a faixa atravessa o cartão todo */}
          <g className="iv-so-cheio">
            <rect className="iv-faixa" x="-300" y="121" width="700" height="12" />
            <path className="iv-faixa-dobra" d="M-300 121H400M-300 133H400" />
          </g>
        </>
      )
      break
    case "onda":
      conteudo = (
        <>
          <Ramo x={88} y={136} s={1} rot={-20} folhas={6} />
          <Flor x={84} y={110} r={6} rot={10} />
          <Flor x={92} y={118} r={4} rot={50} />
        </>
      )
      break
    case "deckle":
      conteudo = (
        <>
          <Ramo x={12} y={136} s={0.9} rot={10} folhas={6} />
          <Ramo x={20} y={138} s={0.6} rot={-14} folhas={4} />
        </>
      )
      break
    default:
      return null
  }
  return (
    <svg className="ovs-invite-deco" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
      {conteudo}
    </svg>
  )
}

/* ----------------------------------------------------- recorte do papel */

// contorno do papel em clip-path: "onda" tem as margens onduladas; "deckle", rasgadas à mão.
// Determinístico (sem Math.random), para o servidor e o browser darem o mesmo desenho.
function borda(tipo: "onda" | "deckle", desvio = 0): string {
  const pts: string[] = []
  const n = 36
  const off = (i: number) => {
    if (tipo === "onda") return 2.2 + 2.2 * Math.sin(i * 0.9 + desvio)
    const v = Math.sin(i * 12.9898 + desvio * 7.1) * 43758.5453
    return 0.4 + (v - Math.floor(v)) * 1.6
  }
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${off(i).toFixed(2)}%`)
  for (let i = 0; i <= n; i++) pts.push(`${(100 - off(i + 40) * 0.72).toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`)
  for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${(100 - off(i + 80)).toFixed(2)}%`)
  for (let i = n; i >= 0; i--) pts.push(`${(off(i + 120) * 0.72).toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`)
  return `polygon(${pts.join(",")})`
}
