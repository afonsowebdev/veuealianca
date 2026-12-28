"use client"

// Editor do site do casal. Abre por cima do /criar, em ecrã inteiro: o site ao lado (tal como o
// convidado o vê) e o painel com as partes. No telemóvel o painel é uma folha que sobe e desce.
// Cada parte tem um estado (pronta, por rever, por preencher ou escondida), pode ser escondida
// sem se apagar nada e é marcada como pronta pelos noivos. Tudo fica guardado no browser
// (CriarSite trata disso); as fotografias só enquanto a página está aberta.
// "Ver como convidado" mostra o site com o envelope; "Publicar" mostra o resumo, o plano e o pedido.
import * as React from "react"
import SimularPagamento from "@/components/ovs/SimularPagamento"
import { simulacaoAtiva } from "@/lib/simulacao"
import type { CSSProperties } from "react"
import Image from "next/image"
import { pt } from "@/content/pt"
import { temasSite, videoModelo, type ModeloSite } from "@/data/modelos-site"
import { planosCasamento } from "@/data/planos"
import { categoriasMelodias, melodia, melodiasDe } from "@/data/melodias"
import { coresDestaque, letras, letrasTexto, letrasTitulos } from "@/data/personalizar"
import { letraNomes, letraTexto, letraTitulos, nomeLetra } from "@/data/fontes"
import { euros } from "@/lib/impresso"
import EscolhaLetra from "@/components/ovs/EscolhaLetra"
import Aparelho from "@/components/ovs/Dispositivo"
import { Bx, type Boxicone } from "@/components/ovs/Boxicons"
import { mockupPadrao } from "@/data/mockups"
import SiteCasal, { type Lingua, type MusicaSite } from "@/components/ovs/SiteCasal"
import {
  aspetos,
  dominio,
  enderecoDeNomes,
  erroEndereco,
  estadoParte,
  estiloSite,
  falta,
  fotoMaxMB,
  galeriaMax,
  grupos,
  horaPt,
  novoId,
  partes,
  podePublicar,
  progresso,
  visivel,
  enquadramentoPadrao,
  type AspetoId,
  type Enquadramento,
  type ParteId,
  type Site,
  type TipoMusica,
  codigoYoutube,
} from "@/lib/site"

const C = pt.site.paginas.criar
const S = C.site
const E = S.editor
const F = S.campos
const PB = S.publicar

export type Foto = { url: string; nome: string }

/** Como se vê o site ao lado do painel. Começa no computador; em ecrãs estreitos é sempre o telemóvel. */
type Dispositivo = "computador" | "telemovel"

type Vista = { tipo: "lista" } | { tipo: "parte"; id: ParteId } | { tipo: "aspeto"; id: AspetoId } | { tipo: "publicar" }

type Props = {
  site: Site
  mudar: (f: (s: Site) => Site) => void
  modelo: ModeloSite
  modelos: ModeloSite[]
  fotoCapa?: Foto
  setFotoCapa: (f?: Foto) => void
  fotos: Foto[]
  setFotos: (f: (x: Foto[]) => Foto[]) => void
  fotosHistoria: (Foto | undefined)[]
  setFotoHistoria: (i: number, f?: Foto) => void
  onSair: () => void
}

const dataLonga = (iso: string) =>
  iso ? new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z")) : ""

export default function EditorSite(p: Props) {
  const { site, modelo } = p
  const [vista, setVista] = React.useState<Vista>({ tipo: "lista" })
  const [convidado, setConvidado] = React.useState(false)
  const [lingua, setLingua] = React.useState<Lingua>("pt")
  const [dispositivo, setDispositivo] = React.useState<Dispositivo>("computador")
  const largo = useLargo()
  const ver: Dispositivo = largo ? dispositivo : "telemovel"
  const [painel, setPainel] = React.useState(true)
  const raiz = React.useRef<HTMLDivElement>(null)
  const ecra = React.useRef<HTMLDivElement>(null)
  const titulo = React.useRef<HTMLHeadingElement>(null)
  const corpoPainel = React.useRef<HTMLDivElement>(null)
  const onSair = p.onSair

  const nFotos = p.fotos.length
  const prog = progresso(site, nFotos)

  // a página por trás não desliza; Tab fica dentro do editor; Esc volta um passo atrás
  React.useEffect(() => {
    const html = document.documentElement
    const antes = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = antes
    }
  }, [])

  React.useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        if (convidado) setConvidado(false)
        else if (vista.tipo !== "lista") setVista({ tipo: "lista" })
        return
      }
      if (ev.key !== "Tab" || !raiz.current) return
      const f = Array.from(
        raiz.current.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),textarea,select,a[href],summary,[tabindex]:not([tabindex="-1"])'),
      ).filter((x) => x.offsetParent !== null)
      if (!f.length) return
      if (ev.shiftKey && document.activeElement === f[0]) {
        ev.preventDefault()
        f[f.length - 1].focus()
      } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) {
        ev.preventDefault()
        f[0].focus()
      }
    }
    document.addEventListener("keydown", tecla)
    return () => document.removeEventListener("keydown", tecla)
  }, [convidado, vista.tipo])

  // ao mudar de vista: o painel volta ao topo, o foco vai para o título e o site mostra a parte
  React.useEffect(() => {
    corpoPainel.current?.scrollTo({ top: 0 })
    titulo.current?.focus({ preventScroll: true })
    if (vista.tipo !== "parte" || !ecra.current) return
    const alvo = ecra.current.querySelector<HTMLElement>(`[data-parte="${vista.id}"]`)
    if (!alvo) return
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // o cabeçalho do site fica colado em cima: a parte aparece logo abaixo dele
    const cabecalho = ecra.current.querySelector<HTMLElement>(".sc-topo")?.offsetHeight ?? 0
    // no telemóvel o aparelho pode estar reduzido (transform): as medidas no ecrã dividem-se pela escala
    const k = ecra.current.getBoundingClientRect().height / ecra.current.offsetHeight || 1
    const topo = (alvo.getBoundingClientRect().top - ecra.current.getBoundingClientRect().top) / k + ecra.current.scrollTop - cabecalho - 12
    ecra.current.scrollTo({ top: topo, behavior: reduzir ? "auto" : "smooth" })
  }, [vista])

  const abrirParte = (id: ParteId) => {
    setVista({ tipo: "parte", id })
    setPainel(true)
  }

  // a melodia que o site toca: a da biblioteca ou a ligação do YouTube dos noivos (com a confirmação de direitos)
  const musicaSite: MusicaSite | undefined = (() => {
    if (site.musica.tipo === "biblioteca") {
      const m = melodia(site.musica.faixa)
      return m?.youtubeId ? { nome: `${m.titulo} · ${m.artista}`, youtubeId: m.youtubeId, tocarAoAbrir: site.musica.tocarAoAbrir } : undefined
    }
    const id = site.musica.tipo === "propria" && site.musica.direitos ? codigoYoutube(site.musica.link) : undefined
    return id ? { nome: C.digital.tipos.propria, youtubeId: id, tocarAoAbrir: site.musica.tocarAoAbrir } : undefined
  })()

  const nomes = [site.nome1.trim(), site.nome2.trim()].filter(Boolean).join(" & ")

  const siteProps = {
    site,
    modelo,
    lingua,
    onLingua: setLingua,
    fotoCapa: p.fotoCapa?.url,
    fotos: p.fotos.map((f) => f.url),
    fotosHistoria: [p.fotosHistoria[0]?.url, p.fotosHistoria[1]?.url],
    musica: musicaSite,
  }

  return (
    <div className="ed" ref={raiz} role="dialog" aria-modal="true" aria-label={`${E.rotulo} · ${nomes}`}>
      <header className="ed-barra">
        <button type="button" className="ed-sair" onClick={convidado ? () => setConvidado(false) : onSair}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {convidado ? E.voltarEditor : E.sair}
        </button>
        {largo && (vista.tipo !== "publicar" || convidado) ? (
          <div className="ed-seg ed-dispositivo" role="group" aria-label={E.verEm}>
            {(["computador", "telemovel"] as const).map((d) => (
              <button key={d} type="button" aria-pressed={dispositivo === d} onClick={() => setDispositivo(d)} title={E[d]}>
                {d === "computador" ? (
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                    <rect x="3" y="4.5" width="18" height="12" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M8.5 20h7M12 16.5V20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                    <rect x="7" y="3" width="10" height="18" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M11 18h2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                )}
                <span>{E[d]}</span>
              </button>
            ))}
          </div>
        ) : null}
        <p className="ed-estado">
          <span className="ed-rascunho">{E.rascunho}</span>
          <span>{E.progresso(prog.prontas, prog.total)}</span>
        </p>
        <div className="ed-acoes">
          {!convidado ? (
            <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ed-so-largo" onClick={() => setConvidado(true)}>
              {E.verConvidado}
            </button>
          ) : null}
          {vista.tipo === "publicar" && !convidado ? (
            <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => setVista({ tipo: "lista" })}>
              {E.partes}
            </button>
          ) : (
            <button
              type="button"
              className="ovs-btn ovs-btn-dark ovs-btn-sm"
              onClick={() => {
                setConvidado(false)
                setVista({ tipo: "publicar" })
              }}
            >
              {E.publicar}
            </button>
          )}
        </div>
      </header>

      {convidado ? (
        <div className="ed-convidado" data-dispositivo={ver}>
          <Moldura dispositivo={ver} endereco={`${site.endereco}.${dominio}`} modelo={modelo} pers={site.pers} simular={largo} convidado>
            <SiteCasal {...siteProps} modo="convidado" />
          </Moldura>
        </div>
      ) : vista.tipo === "publicar" ? (
        <div className="ed-publicar" data-scroll>
          <Publicar {...p} nFotos={nFotos} titulo={titulo} irPara={(v) => setVista(v)} />
        </div>
      ) : (
        <div className="ed-corpo" data-painel={painel ? "aberto" : "fechado"}>
          <div className="ed-site" data-dispositivo={ver}>
            <Moldura dispositivo={ver} endereco={`${site.endereco}.${dominio}`} modelo={modelo} pers={site.pers} simular={largo} ecra={ecra}>
              <SiteCasal {...siteProps} modo="editor" onEditar={abrirParte} />
            </Moldura>
          </div>
          <aside className="ed-painel" aria-label={E.partes}>
            <button type="button" className="ed-pega" aria-expanded={painel} onClick={() => setPainel((x) => !x)}>
              <span className="ed-pega-barra" aria-hidden="true" />
              <span>{painel ? E.fecharPainel : E.abrirPainel}</span>
              <small>{E.progresso(prog.prontas, prog.total)}</small>
            </button>
            <div className="ed-painel-corpo" ref={corpoPainel} data-scroll>
              {vista.tipo === "lista" ? (
                <Lista {...p} nFotos={nFotos} titulo={titulo} abrirParte={abrirParte} abrirAspeto={(id) => setVista({ tipo: "aspeto", id })} verConvidado={() => setConvidado(true)} />
              ) : vista.tipo === "parte" ? (
                <Parte {...p} id={vista.id} nFotos={nFotos} titulo={titulo} irPara={setVista} />
              ) : (
                <Aspeto {...p} id={vista.id} titulo={titulo} irPara={setVista} />
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

/* ———————————————————————————————— moldura do site ———————————————————————————————— */

/** Ecrã largo o suficiente para mostrar o site como num computador (ao lado do painel). */
function useLargo() {
  const [largo, setLargo] = React.useState(true)
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)")
    const f = () => setLargo(mq.matches)
    f()
    mq.addEventListener("change", f)
    return () => mq.removeEventListener("change", f)
  }, [])
  return largo
}

/**
 * O site dentro de um aparelho (mockups de data/mockups.ts): MacBook no computador, iPhone no telemóvel.
 * O site é desenhado à largura real do aparelho e reduzido para caber, sem mudar a disposição.
 * Num ecrã estreito (telemóvel a sério) não há aparelho: o site ocupa o ecrã.
 */
function Moldura({
  dispositivo,
  endereco,
  modelo,
  pers,
  ecra,
  convidado,
  simular,
  children,
}: {
  dispositivo: Dispositivo
  endereco: string
  modelo: ModeloSite
  pers: Site["pers"]
  ecra?: React.RefObject<HTMLDivElement>
  convidado?: boolean
  /** Desenhar o aparelho (só em ecrãs largos; num telemóvel a sério o site ocupa o ecrã). */
  simular: boolean
  children: React.ReactNode
}) {
  if (!simular)
    return (
      <div className={"ed-ecra" + (convidado ? " ed-ecra-convidado" : "")} ref={ecra} data-scroll>
        {children}
      </div>
    )
  const e = estiloSite(modelo, pers)
  return (
    <Aparelho key={dispositivo} aparelho={mockupPadrao[dispositivo]} endereco={endereco} fundo={e.fundo} tinta={e.tinta} ajuste="caber" ecra={ecra}>
      {children}
    </Aparelho>
  )
}

/* ———————————————————————————————— lista de partes ———————————————————————————————— */

type Titulo = { titulo: React.RefObject<HTMLHeadingElement> }

function Lista(
  p: Props & Titulo & { nFotos: number; abrirParte: (id: ParteId) => void; abrirAspeto: (id: AspetoId) => void; verConvidado: () => void },
) {
  const { site, nFotos } = p
  const prog = progresso(site, nFotos)
  const resumoAspeto: Record<AspetoId, string> = {
    modelo: p.modelo.nome,
    cores: C.personalizar.cores[site.pers.cor],
    letras: nomeLetra(letraNomes(site.pers.letra ?? p.modelo.letras.nomes), C.personalizar.letras),
    musica:
      site.musica.tipo === "nenhuma"
        ? C.digital.tipos.nenhuma
        : site.musica.tipo === "biblioteca"
          ? (melodia(site.musica.faixa)?.titulo ?? C.digital.tipos.biblioteca)
          : C.digital.tipos.propria,
  }
  const est = estiloSite(p.modelo, site.pers)
  const letraN = letraNomes(site.pers.letra ?? p.modelo.letras.nomes)
  // a próxima parte a tratar: a primeira por preencher; se não houver, a primeira por rever
  const estados = partes.map((x) => ({ id: x.id, e: estadoParte(site, x.id, nFotos) }))
  const proxima = estados.find((x) => x.e === "porPreencher") ?? estados.find((x) => x.e === "porRever")
  return (
    <div className="ed-lista">
      <header className="ed-cab">
        <p className="ed-cab-k">{E.oVossoSite}</p>
        <h2 className="ed-h" ref={p.titulo} tabIndex={-1}>
          {[site.nome1.trim(), site.nome2.trim()].filter(Boolean).join(" & ")}
        </h2>
        <p className="ed-endereco">
          <Bx i="globo" t={14} />
          {site.endereco || "…"}.{dominio}
        </p>
      </header>
      <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ed-so-estreito" onClick={p.verConvidado}>
        {E.verConvidado}
      </button>

      {/* progresso: uma régua com um traço por parte, na cor do estado de cada uma */}
      <div className="ed-progresso">
        <p className="ed-progresso-n">
          <b>{prog.prontas}</b>
          <span>{E.progresso(prog.prontas, prog.total).replace(/^\d+\s/, "")}</span>
        </p>
        <ol className="ed-regua" role="progressbar" aria-valuemin={0} aria-valuemax={prog.total} aria-valuenow={prog.prontas} aria-label={E.progresso(prog.prontas, prog.total)}>
          {estados.map((x) => (
            <li key={x.id} data-estado={x.e} title={`${S.partes[x.id].nome}: ${E.estados[x.e]}`} />
          ))}
        </ol>
        <div className="ed-progresso-pe">
          <p>{E.soVos}</p>
          {proxima ? (
            <button type="button" className="ed-progresso-b" onClick={() => p.abrirParte(proxima.id)}>
              {E.aSeguir(S.partes[proxima.id].nome)}
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <p className="ed-progresso-ok">{E.tudoPronto}</p>
          )}
        </div>
      </div>

      <h3 className="ed-grupo-h">{E.grupos.aspeto}</h3>
      <ul className="ed-aspetos">
        {aspetos.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => p.abrirAspeto(id)} data-aspeto={id}>
              <span className="ed-aspeto-v" aria-hidden="true">
                {id === "modelo" ? (
                  <Image src={videoModelo(p.modelo.slug).capa} alt="" fill sizes="120px" />
                ) : id === "cores" ? (
                  <>
                    <i style={{ background: est.fundo }} />
                    <i style={{ background: est.destaque }} />
                    <i style={{ background: est.tinta }} />
                  </>
                ) : id === "letras" ? (
                  <em style={{ fontFamily: letraN.familia, fontStyle: letraN.italico ? "italic" : "normal" }}>Aa</em>
                ) : (
                  <Bx i="musica" t={22} />
                )}
              </span>
              <span className="ed-item-n">{S.aspeto[id].nome}</span>
              <span className="ed-item-d">{resumoAspeto[id]}</span>
            </button>
          </li>
        ))}
      </ul>

      {grupos.map((g) => (
        <React.Fragment key={g}>
          <h3 className="ed-grupo-h">{E.grupos[g]}</h3>
          <ul className="ed-itens">
            {partes
              .filter((x) => x.grupo === g)
              .map((x) => {
                const est = estadoParte(site, x.id, nFotos)
                return (
                  <li key={x.id}>
                    <button type="button" onClick={() => p.abrirParte(x.id)} data-estado={est}>
                      <span className="ed-item-ic" aria-hidden="true">
                        <Bx i={iconeParte[x.id]} t={18} />
                      </span>
                      <span className="ed-item-n">
                        {S.partes[x.id].nome}
                        <span className="ed-selo" data-estado={est}>
                          {E.estados[est]}
                        </span>
                      </span>
                      <span className="ed-item-d">{resumoParte(site, x.id, nFotos)}</span>
                      <svg className="ed-seta" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                        <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </li>
                )
              })}
          </ul>
        </React.Fragment>
      ))}
      <p className="ovs-grupo-ajuda ed-nota">{S.textosNota}</p>
    </div>
  )
}

/** Ícone de cada parte na lista do editor. */
const iconeParte: Record<ParteId, Boxicone> = {
  capa: "camara",
  boasVindas: "balao",
  programa: "calendario",
  locais: "local",
  confirmacao: "envelope",
  alojamento: "cama",
  vestuario: "cabide",
  presentes: "presente",
  perguntas: "pergunta",
  partilha: "enviar",
  historia: "coracao",
  galeria: "galeria",
}

/** Uma linha sobre o que já está em cada parte. */
function resumoParte(s: Site, id: ParteId, nFotos: number): string {
  const curto = (t: string, n = 60) => (t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t)
  switch (id) {
    case "capa":
      return [[s.nome1, s.nome2].filter((x) => x.trim()).join(" & "), dataLonga(s.data)].filter(Boolean).join(" · ") || S.partes.capa.desc
    case "boasVindas":
      return curto(s.boasVindas.texto.trim()) || S.partes.boasVindas.desc
    case "programa": {
      const m = s.programa.momentos.filter((x) => x.hora && x.titulo.trim())
      return m.length ? m.map((x) => `${horaPt(x.hora)} ${x.titulo}`).slice(0, 3).join(" · ") : S.partes.programa.desc
    }
    case "locais":
      return [s.locais.cerimonia.nome, s.locais.mesmoLocal ? "" : s.locais.copo.nome].filter((x) => x.trim()).join(" · ") || S.partes.locais.desc
    case "galeria":
      return nFotos ? F.nFotos(nFotos) : S.partes.galeria.desc
    default:
      return S.partes[id].desc
  }
}

/* ———————————————————————————————— uma parte ———————————————————————————————— */

function Campo({ id, rotulo, ajuda, erro, children }: { id: string; rotulo: string; ajuda?: React.ReactNode; erro?: string; children: React.ReactNode }) {
  return (
    <div className="ovs-campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {erro || ajuda ? (
        <small id={id + "-ajuda"} className={erro ? "ovs-erro" : undefined}>
          {erro ?? ajuda}
        </small>
      ) : null}
    </div>
  )
}

/** Atributos de um campo de texto ligado a uma parte do site. */
const ligado = (valor: string, mudar: (v: string) => void, id: string, comAjuda = false) => ({
  id,
  value: valor,
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => mudar(e.target.value),
  "aria-describedby": comAjuda ? id + "-ajuda" : undefined,
})

function Parte(p: Props & Titulo & { id: ParteId; nFotos: number; irPara: (v: Vista) => void }) {
  const { site, mudar, id, nFotos } = p
  const info = partes.find((x) => x.id === id)!
  const n = partes.findIndex((x) => x.id === id)
  const est = estadoParte(site, id, nFotos)
  const faltaAlgo = visivel(site, id) && falta(site, id, nFotos)
  const seguinte = partes[n + 1]?.id

  const concluir = () => {
    mudar((s) => ({ ...s, feitas: { ...s.feitas, [id]: true } }))
    p.irPara(seguinte ? { tipo: "parte", id: seguinte } : { tipo: "lista" })
  }

  const mostrar = (v: boolean) => mudar((s) => ({ ...s, [id]: { ...(s[id as keyof Site] as object), mostrar: v } }) as Site)

  return (
    <div className="ed-parte">
      <button type="button" className="ed-voltar" onClick={() => p.irPara({ tipo: "lista" })}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {E.todas}
      </button>
      <div className="ed-parte-topo">
        <p className="ed-grupo-k">{E.grupos[info.grupo]}</p>
        <h2 className="ed-h" ref={p.titulo} tabIndex={-1}>
          {S.partes[id].nome}
        </h2>
        <p className="ed-parte-d">{S.partes[id].desc}</p>
        <p className="ed-selo" data-estado={est}>
          {E.estados[est]}
        </p>
        <ol className="ed-segmentos" aria-hidden="true">
          {partes.map((x, i) => (
            <li key={x.id} data-on={i === n ? "" : undefined} data-pronta={estadoParte(site, x.id, nFotos) === "pronta" ? "" : undefined} />
          ))}
        </ol>
        <p className="ed-parte-n">{E.parteN(n + 1, partes.length)}</p>
      </div>

      {info.escondivel ? (
        <fieldset className="ed-mostrar">
          <legend>{E.mostrarH}</legend>
          <p className="ovs-grupo-ajuda">{E.mostrarAjuda}</p>
          <div className="ed-seg" role="group" aria-label={E.mostrarH}>
            <button type="button" aria-pressed={visivel(site, id)} onClick={() => mostrar(true)}>
              {E.mostrar}
            </button>
            <button type="button" aria-pressed={!visivel(site, id)} onClick={() => mostrar(false)}>
              {E.esconder}
            </button>
          </div>
        </fieldset>
      ) : null}

      {visivel(site, id) ? (
        <div className="ovs-form ed-form">
          {!site.feitas[id] && id !== "capa" && id !== "locais" && id !== "confirmacao" && id !== "galeria" ? (
            <p className="ed-aviso">{E.exemploAviso}</p>
          ) : null}
          <FormParte {...p} />
        </div>
      ) : null}

      <footer className="ed-rodape">
        <span className="ed-guardado">{site.feitas[id] && !faltaAlgo ? E.jaPronta : E.guardado}</span>
        <button type="button" className="ovs-btn ovs-btn-dark ovs-btn-sm" onClick={concluir} disabled={faltaAlgo} aria-describedby={faltaAlgo ? "ed-falta" : undefined}>
          {seguinte ? E.concluirSeguinte : E.concluir}
        </button>
        {faltaAlgo ? (
          <span id="ed-falta" className="ovs-sr">
            {E.estados.porPreencher}
          </span>
        ) : null}
      </footer>
    </div>
  )
}

function FormParte(p: Props & { id: ParteId; nFotos: number }) {
  const { site, mudar, id } = p
  switch (id) {
    case "capa":
      return <FormCapa {...p} />
    case "boasVindas":
      return (
        <>
          <Campo id="ed-bv-t" rotulo={F.tituloOpcional}>
            <input {...ligado(site.boasVindas.titulo, (v) => mudar((s) => ({ ...s, boasVindas: { ...s.boasVindas, titulo: v } })), "ed-bv-t")} />
          </Campo>
          <Campo id="ed-bv" rotulo={F.mensagem}>
            <textarea rows={6} {...ligado(site.boasVindas.texto, (v) => mudar((s) => ({ ...s, boasVindas: { ...s.boasVindas, texto: v } })), "ed-bv")} />
          </Campo>
        </>
      )
    case "programa":
      return <FormPrograma {...p} />
    case "locais":
      return <FormLocais {...p} />
    case "confirmacao":
      return <FormConfirmacao {...p} />
    case "alojamento":
      return <FormAlojamento {...p} />
    case "vestuario":
      return (
        <Campo id="ed-ve" rotulo={F.texto}>
          <textarea rows={4} {...ligado(site.vestuario.texto, (v) => mudar((s) => ({ ...s, vestuario: { ...s.vestuario, texto: v } })), "ed-ve")} />
        </Campo>
      )
    case "partilha":
      return (
        <>
          <Campo id="ed-pa" rotulo={F.texto}>
            <textarea rows={3} {...ligado(site.partilha.texto, (v) => mudar((s) => ({ ...s, partilha: { ...s.partilha, texto: v } })), "ed-pa")} />
          </Campo>
          <p className="ovs-grupo-ajuda ed-nota">{S.partilhaNota}</p>
        </>
      )
    case "presentes":
      return <FormPresentes {...p} />
    case "perguntas":
      return <FormPerguntas {...p} />
    case "historia":
      return (
        <>
          <Campo id="ed-hi-t" rotulo={F.tituloOpcional}>
            <input {...ligado(site.historia.titulo, (v) => mudar((s) => ({ ...s, historia: { ...s.historia, titulo: v } })), "ed-hi-t")} />
          </Campo>
          <Campo id="ed-hi" rotulo={F.texto}>
            <textarea rows={7} {...ligado(site.historia.texto, (v) => mudar((s) => ({ ...s, historia: { ...s.historia, texto: v } })), "ed-hi")} />
          </Campo>
          <fieldset className="ed-sub">
            <legend>{F.historiaFotosH}</legend>
            <p className="ovs-grupo-ajuda">{F.historiaFotosAjuda}</p>
            {[F.historiaFoto1, F.historiaFoto2].map((rot, i) => (
              <CampoFoto key={i} id={`ed-hi-f${i}`} rotulo={rot} foto={p.fotosHistoria[i]} onFoto={(f) => p.setFotoHistoria(i, f)} />
            ))}
          </fieldset>
        </>
      )
    case "galeria":
      return <FormGaleria {...p} />
  }
}

function FormCapa({ site, mudar, fotoCapa, setFotoCapa, modelo, modelos }: Props) {
  const erroEnd = erroEndereco(site.endereco)
  const nome = (k: "nome1" | "nome2") => (v: string) =>
    mudar((s) => {
      const n = { ...s, [k]: v }
      return { ...n, endereco: s.enderecoManual ? s.endereco : enderecoDeNomes(n.nome1, n.nome2) }
    })
  return (
    <>
      <div className="ovs-campos">
        <Campo id="ed-n1" rotulo={F.nome1}>
          <input {...ligado(site.nome1, nome("nome1"), "ed-n1")} autoComplete="off" aria-invalid={!site.nome1.trim() || undefined} />
        </Campo>
        <Campo id="ed-n2" rotulo={F.nome2}>
          <input {...ligado(site.nome2, nome("nome2"), "ed-n2")} autoComplete="off" aria-invalid={!site.nome2.trim() || undefined} />
        </Campo>
      </div>
      <fieldset className="ed-sub">
        <legend>{F.iniciais}</legend>
        <p className="ovs-grupo-ajuda">{F.iniciaisAjuda}</p>
        <div className="ovs-campos">
          <Campo id="ed-i1" rotulo={F.inicial1}>
            <input maxLength={2} placeholder={site.nome1.trim().charAt(0).toUpperCase()} {...ligado(site.inicial1, (v) => mudar((s) => ({ ...s, inicial1: v })), "ed-i1")} />
          </Campo>
          <Campo id="ed-i2" rotulo={F.inicial2}>
            <input maxLength={2} placeholder={site.nome2.trim().charAt(0).toUpperCase()} {...ligado(site.inicial2, (v) => mudar((s) => ({ ...s, inicial2: v })), "ed-i2")} />
          </Campo>
        </div>
      </fieldset>
      <div className="ovs-campos">
        <Campo id="ed-data" rotulo={F.data}>
          <input type="date" {...ligado(site.data, (v) => mudar((s) => ({ ...s, data: v })), "ed-data")} aria-invalid={!site.data || undefined} />
        </Campo>
        <Campo id="ed-hora" rotulo={F.hora}>
          <input type="time" {...ligado(site.hora, (v) => mudar((s) => ({ ...s, hora: v })), "ed-hora")} aria-invalid={!site.hora || undefined} />
        </Campo>
      </div>
      <label className="ovs-caixa">
        <input type="checkbox" checked={site.contagem} onChange={(e) => mudar((s) => ({ ...s, contagem: e.target.checked }))} />
        <span>{F.contagem}</span>
      </label>
      <EscolhaCapa site={site} mudar={mudar} fotoCapa={fotoCapa} setFotoCapa={setFotoCapa} modelo={modelo} modelos={modelos} />
      <Campo id="ed-end" rotulo={F.endereco} ajuda={F.enderecoAjuda} erro={erroEnd ? F.enderecoErros[erroEnd] : undefined}>
        <div className="ed-endereco-campo">
          <input
            id="ed-end"
            value={site.endereco}
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={40}
            aria-describedby="ed-end-ajuda ed-end-aviso"
            aria-invalid={!!erroEnd || undefined}
            onChange={(e) => {
              const v = e.target.value.toLowerCase().replace(/\s+/g, "-")
              mudar((s) => ({ ...s, endereco: v, enderecoManual: true }))
            }}
          />
          <span aria-hidden="true">.{dominio}</span>
        </div>
      </Campo>
      <p id="ed-end-aviso" className="ed-aviso">
        {F.enderecoAviso} {F.enderecoLivre}
      </p>
      {site.enderecoManual ? (
        <button
          type="button"
          className="ovs-btn ovs-btn-line ovs-btn-sm ed-auto"
          onClick={() => mudar((s) => ({ ...s, enderecoManual: false, endereco: enderecoDeNomes(s.nome1, s.nome2) }))}
        >
          {F.enderecoDosNomes}
        </button>
      ) : null}
    </>
  )
}

/** Um campo para uma fotografia: miniatura, escolher e remover. A fotografia fica só no browser. */
function CampoFoto({ id, rotulo, ajuda, foto, onFoto }: { id: string; rotulo: string; ajuda?: string; foto?: Foto; onFoto: (f?: Foto) => void }) {
  const [erro, setErro] = React.useState<string>()
  const escolher = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    if (!f.type.startsWith("image/")) return setErro(F.fotoTipo)
    if (f.size > fotoMaxMB * 1024 * 1024) return setErro(F.fotoGrande(fotoMaxMB))
    setErro(undefined)
    onFoto({ url: URL.createObjectURL(f), nome: f.name })
  }
  return (
    <Campo id={id} rotulo={rotulo} ajuda={ajuda ?? F.fotoAjuda(fotoMaxMB)} erro={erro}>
      <div className="ovs-foto">
        {foto ? (
          <span className="ovs-foto-mini">
            <Image src={foto.url} alt="" fill sizes="64px" unoptimized />
          </span>
        ) : null}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={escolher} aria-describedby={`${id}-ajuda`} />
        {foto ? (
          <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => onFoto(undefined)}>
            {F.fotoRemover}
          </button>
        ) : null}
      </div>
    </Campo>
  )
}

/** O topo do site: um dos vídeos do sistema ou a fotografia dos noivos, com o enquadramento de cada aparelho. */
function EscolhaCapa({
  site,
  mudar,
  fotoCapa,
  setFotoCapa,
  modelo,
  modelos,
}: Pick<Props, "site" | "mudar" | "fotoCapa" | "setFotoCapa" | "modelo" | "modelos">) {
  const c = site.capa
  const id = React.useId()
  const tipo = (t: "video" | "foto") => mudar((s) => ({ ...s, capa: { ...s.capa, tipo: t } }))
  // só os vídeos deste modelo: o dele e os que o ficheiro do modelo juntar em videosCapa
  const opcoes = [modelo.slug, ...(modelo.videosCapa ?? []).filter((v) => v !== modelo.slug)]
  const video = c.video && opcoes.includes(c.video) ? c.video : modelo.slug
  return (
    <fieldset className="ed-sub ed-capa">
      <legend>{F.capaH}</legend>
      <p className="ovs-grupo-ajuda">{F.capaAjuda}</p>
      <div className="ed-capa-tipos" role="radiogroup" aria-label={F.capaH}>
        {(
          [
            ["video", F.capaVideo, F.capaVideoTexto],
            ["foto", F.capaFoto, F.capaFotoTexto],
          ] as const
        ).map(([t, n, d]) => (
          <label key={t} className="ed-capa-tipo" data-escolhido={c.tipo === t || undefined}>
            <input type="radio" name={`${id}-tipo`} checked={c.tipo === t} onChange={() => tipo(t)} />
            <b>{n}</b>
            <small>{d}</small>
          </label>
        ))}
      </div>

      {c.tipo === "video" ? (
        <div className="ed-capa-videos" role="radiogroup" aria-label={F.capaVideosH}>
          {opcoes.map((slug) => {
            const v = videoModelo(slug)
            const m = { slug, nome: modelos.find((x) => x.slug === slug)?.nome ?? modelo.nome }
            const sel = video === m.slug
            return (
              <label key={m.slug} className="ed-capa-video" data-escolhido={sel || undefined}>
                <input
                  type="radio"
                  name={`${id}-video`}
                  checked={sel}
                  onChange={() => mudar((s) => ({ ...s, capa: { ...s.capa, video: m.slug === modelo.slug ? "" : m.slug } }))}
                />
                <span className="ed-capa-video-img">
                  <Image src={v.capa} alt="" fill sizes="140px" />
                </span>
                <span className="ed-capa-video-n">
                  {m.nome}
                  {m.slug === modelo.slug ? <small> · {F.capaDoModelo}</small> : null}
                </span>
              </label>
            )
          })}
        </div>
      ) : (
        <>
          <CampoFoto
            id="ed-foto"
            rotulo={F.fotoCapa}
            ajuda={`${F.fotoCapaAjuda} ${F.fotoAjuda(fotoMaxMB)}`}
            foto={fotoCapa}
            onFoto={(f) => {
              setFotoCapa(f)
              if (f) tipo("foto")
            }}
          />
          {fotoCapa ? <Enquadrar site={site} mudar={mudar} foto={fotoCapa} /> : <p className="ed-aviso">{F.semFotoAinda}</p>}
        </>
      )}
    </fieldset>
  )
}

/** Arrastar a fotografia (ou usar as setas) para escolher o que fica à vista, em cada aparelho, e aproximar. */
function Enquadrar({ site, mudar, foto }: Pick<Props, "site" | "mudar"> & { foto: Foto }) {
  const [aparelho, setAparelho] = React.useState<"pc" | "tel">("pc")
  const e = site.capa[aparelho]
  const caixa = React.useRef<HTMLDivElement>(null)
  const arrasto = React.useRef<{ x: number; y: number; e: Enquadramento } | null>(null)
  const por = (n: Partial<Enquadramento>) =>
    mudar((s) => {
      const a = { ...s.capa[aparelho], ...n }
      a.x = Math.min(100, Math.max(0, a.x))
      a.y = Math.min(100, Math.max(0, a.y))
      a.zoom = Math.min(3, Math.max(1, a.zoom))
      return { ...s, capa: { ...s.capa, [aparelho]: a } }
    })
  const mover = (ev: React.PointerEvent) => {
    const a = arrasto.current
    const el = caixa.current
    if (!a || !el) return
    const r = el.getBoundingClientRect()
    // arrastar para a direita mostra mais do lado esquerdo da fotografia
    por({ x: a.e.x - ((ev.clientX - a.x) / r.width) * 100 / a.e.zoom, y: a.e.y - ((ev.clientY - a.y) / r.height) * 100 / a.e.zoom })
  }
  const tecla = (ev: React.KeyboardEvent) => {
    const passo = ev.shiftKey ? 10 : 2
    const d: Record<string, Partial<Enquadramento>> = {
      ArrowLeft: { x: e.x + passo },
      ArrowRight: { x: e.x - passo },
      ArrowUp: { y: e.y + passo },
      ArrowDown: { y: e.y - passo },
    }
    if (!d[ev.key]) return
    ev.preventDefault()
    por(d[ev.key])
  }
  return (
    <div className="ed-enq">
      <p className="ed-enq-h">{F.posicaoH}</p>
      <p className="ovs-grupo-ajuda">{F.posicaoAjuda}</p>
      <div className="ed-enq-abas" role="tablist">
        {(
          [
            ["pc", F.aparelhoPc],
            ["tel", F.aparelhoTel],
          ] as const
        ).map(([a, t]) => (
          <button key={a} type="button" role="tab" aria-selected={aparelho === a} onClick={() => setAparelho(a)}>
            {t}
          </button>
        ))}
      </div>
      <div
        ref={caixa}
        className="ed-enq-caixa"
        data-aparelho={aparelho}
        tabIndex={0}
        role="application"
        aria-label={F.posicaoTeclado}
        onKeyDown={tecla}
        onPointerDown={(ev) => {
          ;(ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId)
          arrasto.current = { x: ev.clientX, y: ev.clientY, e }
        }}
        onPointerMove={mover}
        onPointerUp={() => (arrasto.current = null)}
        onPointerCancel={() => (arrasto.current = null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- pré-visualização local (blob) */}
        <img
          src={foto.url}
          alt=""
          draggable={false}
          style={{ objectPosition: `${e.x}% ${e.y}%`, transform: `scale(${e.zoom})`, transformOrigin: `${e.x}% ${e.y}%` }}
        />
        <span className="ed-enq-grelha" aria-hidden="true" />
      </div>
      <div className="ed-enq-zoom">
        <label htmlFor={`ed-enq-z-${aparelho}`}>{F.aproximar}</label>
        <input id={`ed-enq-z-${aparelho}`} type="range" min={1} max={3} step={0.05} value={e.zoom} onChange={(ev) => por({ zoom: Number(ev.target.value) })} />
        <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => por({ ...enquadramentoPadrao })}>
          {F.repor}
        </button>
      </div>
    </div>
  )
}

/** Botões de remover, subir e descer de um item de uma lista. */
function AcoesItem({ rotulo, i, total, onRemover, onMover }: { rotulo: string; i: number; total: number; onRemover: () => void; onMover: (d: -1 | 1) => void }) {
  return (
    <div className="ed-item-acoes">
      <button type="button" onClick={() => onMover(-1)} disabled={i === 0} aria-label={`${E.subir}: ${rotulo}`}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" onClick={() => onMover(1)} disabled={i === total - 1} aria-label={`${E.descer}: ${rotulo}`}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" onClick={onRemover} aria-label={`${E.remover}: ${rotulo}`}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}

function mover<T>(l: T[], i: number, d: -1 | 1): T[] {
  const j = i + d
  if (j < 0 || j >= l.length) return l
  const n = [...l]
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

function FormPrograma({ site, mudar }: Props) {
  const m = site.programa.momentos
  const set = (f: (x: typeof m) => typeof m) => mudar((s) => ({ ...s, programa: { ...s.programa, momentos: f(s.programa.momentos) } }))
  return (
    <>
      <p className="ovs-grupo-ajuda">{F.momentosAjuda}</p>
      <ol className="ed-lista-itens">
        {m.map((x, i) => (
          <li key={x.id} className="ed-cartao">
            <div className="ed-cartao-topo">
              <b>{F.momento(i + 1)}</b>
              <AcoesItem
                rotulo={F.momento(i + 1)}
                i={i}
                total={m.length}
                onMover={(d) => set((l) => mover(l, i, d))}
                onRemover={() => set((l) => l.filter((y) => y.id !== x.id))}
              />
            </div>
            <div className="ed-campos-hora">
              <Campo id={`ed-m-h-${x.id}`} rotulo={F.momentoHora}>
                <input type="time" {...ligado(x.hora, (v) => set((l) => l.map((y) => (y.id === x.id ? { ...y, hora: v } : y))), `ed-m-h-${x.id}`)} />
              </Campo>
              <Campo id={`ed-m-t-${x.id}`} rotulo={F.momentoTitulo}>
                <input {...ligado(x.titulo, (v) => set((l) => l.map((y) => (y.id === x.id ? { ...y, titulo: v } : y))), `ed-m-t-${x.id}`)} />
              </Campo>
            </div>
            <Campo id={`ed-m-l-${x.id}`} rotulo={F.momentoLocal}>
              <input {...ligado(x.local, (v) => set((l) => l.map((y) => (y.id === x.id ? { ...y, local: v } : y))), `ed-m-l-${x.id}`)} />
            </Campo>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="ovs-btn ovs-btn-line ovs-btn-sm ed-mais"
        onClick={() => set((l) => [...l, { id: novoId(), hora: "", titulo: "", local: l[l.length - 1]?.local ?? "" }])}
      >
        + {F.novoMomento}
      </button>
    </>
  )
}

function FormLocais({ site, mudar }: Props) {
  const set = (k: "cerimonia" | "copo", c: "nome" | "morada") => (v: string) =>
    mudar((s) => ({ ...s, locais: { ...s.locais, [k]: { ...s.locais[k], [c]: v } } }))
  return (
    <>
      <fieldset className="ed-sub">
        <legend>{F.cerimonia}</legend>
        <Campo id="ed-ce-n" rotulo={F.local}>
          <input {...ligado(site.locais.cerimonia.nome, set("cerimonia", "nome"), "ed-ce-n")} aria-invalid={!site.locais.cerimonia.nome.trim() || undefined} />
        </Campo>
        <Campo id="ed-ce-m" rotulo={F.morada} ajuda={F.moradaAjuda}>
          <input {...ligado(site.locais.cerimonia.morada, set("cerimonia", "morada"), "ed-ce-m", true)} autoComplete="street-address" />
        </Campo>
      </fieldset>
      <label className="ovs-caixa">
        <input type="checkbox" checked={site.locais.mesmoLocal} onChange={(e) => mudar((s) => ({ ...s, locais: { ...s.locais, mesmoLocal: e.target.checked } }))} />
        <span>{F.mesmoLocal}</span>
      </label>
      {!site.locais.mesmoLocal ? (
        <fieldset className="ed-sub">
          <legend>{F.copo}</legend>
          <Campo id="ed-co-n" rotulo={F.local}>
            <input {...ligado(site.locais.copo.nome, set("copo", "nome"), "ed-co-n")} />
          </Campo>
          <Campo id="ed-co-m" rotulo={F.morada}>
            <input {...ligado(site.locais.copo.morada, set("copo", "morada"), "ed-co-m")} />
          </Campo>
        </fieldset>
      ) : null}
    </>
  )
}

function FormConfirmacao({ site, mudar }: Props) {
  const c = site.confirmacao
  const set = (k: keyof typeof c) => (v: boolean | string) => mudar((s) => ({ ...s, confirmacao: { ...s.confirmacao, [k]: v } }))
  return (
    <>
      <p className="ed-aviso">{F.soNaLista}</p>
      <fieldset className="ed-sub">
        <legend>{F.perguntar}</legend>
        {(["acompanhante", "criancas", "menus", "alergias", "musica"] as const).map((k) => (
          <label key={k} className="ovs-caixa">
            <input type="checkbox" checked={c[k]} onChange={(e) => set(k)(e.target.checked)} />
            <span>{F[k === "musica" ? "pedidoMusica" : k]}</span>
          </label>
        ))}
      </fieldset>
      <div className="ovs-campos">
        <Campo id="ed-cf-d" rotulo={F.dataLimite} ajuda={F.dataLimiteAjuda}>
          <input type="date" max={site.data || undefined} {...ligado(c.dataLimite, (v) => set("dataLimite")(v), "ed-cf-d", true)} />
        </Campo>
        <Campo id="ed-cf-c" rotulo={F.contacto} ajuda={F.contactoAjuda}>
          <input {...ligado(c.contacto, (v) => set("contacto")(v), "ed-cf-c", true)} />
        </Campo>
      </div>
      <fieldset className="ed-sub">
        <legend>{F.redes}</legend>
        <p className="ovs-grupo-ajuda">{F.redesAjuda}</p>
        {(["instagram", "facebook", "youtube"] as const).map((k) => (
          <Campo key={k} id={`ed-cf-${k}`} rotulo={F[k]}>
            <input type="url" inputMode="url" placeholder={F.redesExemplo[k]} {...ligado(c[k], (v) => set(k)(v), `ed-cf-${k}`, true)} />
          </Campo>
        ))}
      </fieldset>
    </>
  )
}

function FormAlojamento({ site, mudar }: Props) {
  const l = site.alojamento.sugestoes
  const set = (f: (x: typeof l) => typeof l) => mudar((s) => ({ ...s, alojamento: { ...s.alojamento, sugestoes: f(s.alojamento.sugestoes) } }))
  return (
    <>
      <Campo id="ed-al" rotulo={F.texto}>
        <textarea rows={3} {...ligado(site.alojamento.texto, (v) => mudar((s) => ({ ...s, alojamento: { ...s.alojamento, texto: v } })), "ed-al")} />
      </Campo>
      <ol className="ed-lista-itens">
        {l.map((x, i) => (
          <li key={x.id} className="ed-cartao">
            <div className="ed-cartao-topo">
              <b>{F.sugestao(i + 1)}</b>
              <AcoesItem rotulo={F.sugestao(i + 1)} i={i} total={l.length} onMover={(d) => set((y) => mover(y, i, d))} onRemover={() => set((y) => y.filter((z) => z.id !== x.id))} />
            </div>
            <Campo id={`ed-su-n-${x.id}`} rotulo={F.sugestaoNome}>
              <input {...ligado(x.nome, (v) => set((y) => y.map((z) => (z.id === x.id ? { ...z, nome: v } : z))), `ed-su-n-${x.id}`)} />
            </Campo>
            <Campo id={`ed-su-t-${x.id}`} rotulo={F.sugestaoTexto}>
              <input {...ligado(x.texto, (v) => set((y) => y.map((z) => (z.id === x.id ? { ...z, texto: v } : z))), `ed-su-t-${x.id}`)} />
            </Campo>
          </li>
        ))}
      </ol>
      <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ed-mais" onClick={() => set((y) => [...y, { id: novoId(), nome: "", texto: "" }])}>
        + {F.novaSugestao}
      </button>
    </>
  )
}

function FormPresentes({ site, mudar }: Props) {
  const pr = site.presentes;
  const set =
    (k: "texto" | "mbway" | "iban" | "titular" | "bic" | "express") =>
    (v: string) =>
      mudar((s) => ({ ...s, presentes: { ...s.presentes, [k]: v } }));
  const l = pr.itens;
  const setItens = (f: (x: typeof l) => typeof l) =>
    mudar((s) => ({
      ...s,
      presentes: { ...s.presentes, itens: f(s.presentes.itens) },
    }));
  const setItem =
    (id: string, k: "nome" | "valor" | "link" | "foto") => (v: string) =>
      setItens((y) => y.map((z) => (z.id === id ? { ...z, [k]: v } : z)));
  const marcar = (id: string, k: "lua" | "oferecido", v: boolean) =>
    setItens((y) => y.map((z) => (z.id === id ? { ...z, [k]: v, ...(k === "lua" && v ? { oferecido: false } : {}) } : z)));
  const semDados = !pr.mbway.trim() && !pr.iban.trim();
  return (
    <>
      <Campo id="ed-pr" rotulo={F.texto}>
        <textarea rows={3} {...ligado(pr.texto, set("texto"), "ed-pr")} />
      </Campo>

      <fieldset className="ed-sub">
        <legend>{F.presentesListaT}</legend>
        <ol className="ed-lista-itens">
          {l.map((x, i) => (
            <li key={x.id} className="ed-cartao">
              <div className="ed-cartao-topo">
                <b>{F.presenteItem(i + 1)}</b>
                <AcoesItem
                  rotulo={F.presenteItem(i + 1)}
                  i={i}
                  total={l.length}
                  onMover={(d) => setItens((y) => mover(y, i, d))}
                  onRemover={() =>
                    setItens((y) => y.filter((z) => z.id !== x.id))
                  }
                />
              </div>
              <Campo id={`ed-pi-n-${x.id}`} rotulo={F.presenteNome}>
                <input
                  {...ligado(x.nome, setItem(x.id, "nome"), `ed-pi-n-${x.id}`)}
                />
              </Campo>
              <Campo id={`ed-pi-v-${x.id}`} rotulo={F.presenteValor}>
                <input
                  inputMode="decimal"
                  {...ligado(
                    x.valor,
                    setItem(x.id, "valor"),
                    `ed-pi-v-${x.id}`,
                  )}
                />
              </Campo>
              <Campo id={`ed-pi-l-${x.id}`} rotulo={F.presenteLink}>
                <input
                  type="url"
                  inputMode="url"
                  spellCheck={false}
                  placeholder="https://"
                  {...ligado(x.link, setItem(x.id, "link"), `ed-pi-l-${x.id}`)}
                />
              </Campo>
              <Campo
                id={`ed-pi-f-${x.id}`}
                rotulo={F.presenteFoto}
                ajuda={F.presenteFotoAjuda}
              >
                <input
                  type="url"
                  inputMode="url"
                  spellCheck={false}
                  placeholder="https://"
                  {...ligado(x.foto, setItem(x.id, "foto"), `ed-pi-f-${x.id}`)}
                />
              </Campo>
              <label className="ovs-caixa">
                <input type="checkbox" checked={x.lua} onChange={(e) => marcar(x.id, "lua", e.target.checked)} />
                <span>{F.presenteLua}</span>
              </label>
              {!x.lua ? (
                <label className="ovs-caixa">
                  <input type="checkbox" checked={x.oferecido} onChange={(e) => marcar(x.id, "oferecido", e.target.checked)} />
                  <span>{F.presenteOferecido}</span>
                </label>
              ) : null}
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="ovs-btn ovs-btn-line ovs-btn-sm ed-mais"
          onClick={() =>
            setItens((y) => [
              ...y,
              { id: novoId(), nome: "", valor: "", link: "", foto: "", lua: false, oferecido: false },
            ])
          }
        >
          + {F.novoPresente}
        </button>
      </fieldset>

      <fieldset className="ed-sub">
        <legend>{F.presentesDinheiroT}</legend>
        <p className="ed-aviso">{F.presentesAjuda}</p>
        <Campo id="ed-pr-m" rotulo={F.mbway} ajuda={F.mbwayAjuda}>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...ligado(pr.mbway, set("mbway"), "ed-pr-m", true)}
          />
        </Campo>
        <Campo id="ed-pr-i" rotulo={F.iban}>
          <input
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="PT50 0000 0000 0000 0000 0000 0"
            {...ligado(pr.iban, set("iban"), "ed-pr-i")}
          />
        </Campo>
        <Campo id="ed-pr-t" rotulo={F.titular}>
          <input
            autoComplete="name"
            {...ligado(pr.titular, set("titular"), "ed-pr-t")}
          />
        </Campo>
        <Campo id="ed-pr-b" rotulo={F.bic} ajuda={F.bicAjuda}>
          <input
            autoCapitalize="characters"
            spellCheck={false}
            {...ligado(pr.bic, set("bic"), "ed-pr-b")}
          />
        </Campo>
        <Campo id="ed-pr-e" rotulo={F.express} ajuda={F.expressAjuda}>
          <input
            type="tel"
            inputMode="tel"
            {...ligado(pr.express, set("express"), "ed-pr-e", true)}
          />
        </Campo>
      </fieldset>
      {semDados ? <p className="ovs-grupo-ajuda">{F.presentesFalta}</p> : null}
    </>
  );
}

function FormPerguntas({ site, mudar }: Props) {
  const l = site.perguntas.itens
  const set = (f: (x: typeof l) => typeof l) => mudar((s) => ({ ...s, perguntas: { ...s.perguntas, itens: f(s.perguntas.itens) } }))
  return (
    <>
      <ol className="ed-lista-itens">
        {l.map((x, i) => (
          <li key={x.id} className="ed-cartao">
            <div className="ed-cartao-topo">
              <b>{F.pergunta(i + 1)}</b>
              <AcoesItem rotulo={F.pergunta(i + 1)} i={i} total={l.length} onMover={(d) => set((y) => mover(y, i, d))} onRemover={() => set((y) => y.filter((z) => z.id !== x.id))} />
            </div>
            <Campo id={`ed-pe-p-${x.id}`} rotulo={F.perguntaP}>
              <input {...ligado(x.p, (v) => set((y) => y.map((z) => (z.id === x.id ? { ...z, p: v } : z))), `ed-pe-p-${x.id}`)} />
            </Campo>
            <Campo id={`ed-pe-r-${x.id}`} rotulo={F.perguntaR}>
              <textarea rows={2} {...ligado(x.r, (v) => set((y) => y.map((z) => (z.id === x.id ? { ...z, r: v } : z))), `ed-pe-r-${x.id}`)} />
            </Campo>
          </li>
        ))}
      </ol>
      <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ed-mais" onClick={() => set((y) => [...y, { id: novoId(), p: "", r: "" }])}>
        + {F.novaPergunta}
      </button>
    </>
  )
}

function FormGaleria({ fotos, setFotos }: Props) {
  const [erro, setErro] = React.useState<string>()
  const escolher = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lista = Array.from(e.target.files ?? [])
    e.target.value = ""
    const boas = lista.filter((f) => f.type.startsWith("image/") && f.size <= fotoMaxMB * 1024 * 1024)
    const cabem = Math.max(0, galeriaMax - fotos.length)
    if (boas.length < lista.length) setErro(F.fotoGrande(fotoMaxMB))
    else if (boas.length > cabem) setErro(F.fotosMax(galeriaMax))
    else setErro(undefined)
    const novas = boas.slice(0, cabem).map((f) => ({ url: URL.createObjectURL(f), nome: f.name }))
    if (novas.length) setFotos((x) => [...x, ...novas])
  }
  return (
    <>
      <Campo id="ed-ga" rotulo={F.fotos} ajuda={F.fotosAjuda(galeriaMax, fotoMaxMB)} erro={erro}>
        <input id="ed-ga" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={escolher} aria-describedby="ed-ga-ajuda" disabled={fotos.length >= galeriaMax} />
      </Campo>
      {fotos.length ? (
        <ul className="ed-fotos">
          {fotos.map((f, i) => (
            <li key={f.url}>
              <Image src={f.url} alt="" fill sizes="96px" unoptimized />
              <button
                type="button"
                aria-label={F.fotoRemoverN(i + 1)}
                onClick={() => {
                  URL.revokeObjectURL(f.url)
                  setFotos((x) => x.filter((y) => y.url !== f.url))
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="ed-aviso">{E.semFotos}</p>
    </>
  )
}

/* ———————————————————————————————— aspeto ———————————————————————————————— */

function Aspeto(p: Props & Titulo & { id: AspetoId; irPara: (v: Vista) => void }) {
  const { site, mudar, id } = p
  const P = C.personalizar
  return (
    <div className="ed-parte">
      <button type="button" className="ed-voltar" onClick={() => p.irPara({ tipo: "lista" })}>
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {E.todas}
      </button>
      <div className="ed-parte-topo">
        <p className="ed-grupo-k">{E.grupos.aspeto}</p>
        <h2 className="ed-h" ref={p.titulo} tabIndex={-1}>
          {S.aspeto[id].nome}
        </h2>
        <p className="ed-parte-d">{S.aspeto[id].desc}</p>
      </div>
      <div className="ed-seg ed-abas" role="group" aria-label={E.grupos.aspeto}>
        {aspetos.map((a) => (
          <button key={a} type="button" aria-pressed={a === id} onClick={() => p.irPara({ tipo: "aspeto", id: a })}>
            {S.aspeto[a].nome}
          </button>
        ))}
      </div>

      <div className="ovs-form ed-form">
        {id === "modelo" ? (
          <div role="radiogroup" aria-label={S.aspeto.modelo.nome} className="ed-temas">
            {temasSite.map((t) => (
              <fieldset key={t.id} className="ed-sub">
                <legend>{t.nome}</legend>
                <div className="ed-modelos">
                  {p.modelos
                    .filter((m) => m.tema === t.id)
                    .map((m) => (
                      <CartaoModelo key={m.slug} modelo={m} nome="ed-modelo" on={site.modelo === m.slug} onEscolher={() => mudar((s) => ({ ...s, modelo: m.slug }))} />
                    ))}
                </div>
              </fieldset>
            ))}
          </div>
        ) : null}

        {id === "cores" ? (
          <div className="ovs-cores" role="radiogroup" aria-label={P.cor}>
            {coresDestaque.map((c) => (
              <label
                key={c.id}
                className="ovs-cor"
                style={{ "--c1": (p.modelo.escuro ? c.escuro : c.moldura) ?? p.modelo.cores.destaque, "--c2": (p.modelo.escuro ? c.escuro : c.nome) ?? p.modelo.cores.destaque } as CSSProperties}
              >
                <input type="radio" name="ed-cor" checked={site.pers.cor === c.id} onChange={() => mudar((s) => ({ ...s, pers: { ...s.pers, cor: c.id } }))} />
                <i aria-hidden="true" />
                {P.cores[c.id]}
              </label>
            ))}
          </div>
        ) : null}

        {id === "letras" ? (
          <>
            <EscolhaLetra
              legenda={P.letra}
              nome="ed-letra"
              lista={letras}
              valor={site.pers.letra ?? p.modelo.letras.nomes}
              nomes={P.letras}
              onMudar={(v) => mudar((s) => ({ ...s, pers: { ...s.pers, letra: v } }))}
            />
            <EscolhaLetra
              legenda={P.letraTitulos}
              ajuda={P.letraTitulosAjuda}
              nome="ed-letra-titulos"
              lista={letrasTitulos}
              valor={site.pers.letraTitulos ?? p.modelo.letras.titulos}
              nomes={P.letras}
              onMudar={(v) => mudar((s) => ({ ...s, pers: { ...s.pers, letraTitulos: v } }))}
            />
            <EscolhaLetra
              legenda={P.letraTexto}
              ajuda={P.letraTextoAjuda}
              nome="ed-letra-texto"
              lista={letrasTexto}
              valor={site.pers.letraTexto ?? p.modelo.letras.texto}
              nomes={P.letras}
              onMudar={(v) => mudar((s) => ({ ...s, pers: { ...s.pers, letraTexto: v } }))}
            />
            {site.pers.letra || site.pers.letraTitulos || site.pers.letraTexto ? (
              <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ed-mais" onClick={() => mudar((s) => ({ ...s, pers: { cor: s.pers.cor } }))}>
                {E.letrasDoModelo}
              </button>
            ) : null}
          </>
        ) : null}

        {id === "musica" ? <FormMusica {...p} /> : null}
      </div>

      <footer className="ed-rodape">
        <span className="ed-guardado">{E.guardado}</span>
        <button type="button" className="ovs-btn ovs-btn-dark ovs-btn-sm" onClick={() => p.irPara({ tipo: "lista" })}>
          {E.todas}
        </button>
      </footer>
    </div>
  )
}

function FormMusica({ site, mudar }: Props) {
  const D = C.digital
  const mu = site.musica
  const set = (m: Partial<Site["musica"]>) => mudar((s) => ({ ...s, musica: { ...s.musica, ...m } }))
  // pré-escuta: o leitor do YouTube só carrega quando se carrega em «Ouvir» (um de cada vez)
  const [ouvir, setOuvir] = React.useState<string>()
  const proprio = codigoYoutube(mu.link)
  const leitor = (id: string, titulo: string) => (
    <div className="ed-yt">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
        title={D.ouvirRotulo(titulo)}
        allow="autoplay; encrypted-media; picture-in-picture"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
  return (
    <>
      <p className="ovs-grupo-ajuda">
        {D.semCusto} {D.youtube}
      </p>
      <div className="ovs-escolhas" role="radiogroup" aria-label={D.musica}>
        {(Object.keys(D.tipos) as TipoMusica[]).map((t) => (
          <label key={t} className="ovs-chip">
            <input type="radio" name="ed-tipo-musica" checked={mu.tipo === t} onChange={() => set({ tipo: t })} />
            {D.tipos[t]}
          </label>
        ))}
      </div>
      {mu.tipo === "biblioteca" ? (
        <div className="ed-melodias" role="radiogroup" aria-label={D.biblioteca}>
          {categoriasMelodias.map((c) => (
            <section key={c.id} className="ed-melodias-c" aria-label={c.nome}>
              <h4>{c.nome}</h4>
              <ul>
                {melodiasDe(c.id).map((m) => (
                  <li key={m.id} className="ed-melodia" data-escolhida={mu.faixa === m.id ? "" : undefined} data-indisponivel={m.youtubeId ? undefined : ""}>
                    <label>
                      <input type="radio" name="ed-faixa" disabled={!m.youtubeId} checked={mu.faixa === m.id} onChange={() => set({ faixa: m.id })} />
                      <span>
                        <b>{m.titulo}</b>
                        <small>
                          {m.artista} · {m.youtubeId ? m.descricao : D.emBreve}
                        </small>
                      </span>
                    </label>
                    {m.youtubeId ? (
                      <button
                        type="button"
                        className="ed-melodia-ouvir"
                        aria-expanded={ouvir === m.id}
                        aria-label={`${ouvir === m.id ? D.parar : D.ouvir}: ${m.titulo}`}
                        onClick={() => setOuvir((o) => (o === m.id ? undefined : m.id))}
                      >
                        <Bx i={ouvir === m.id ? "fechar" : "musica"} t={16} />
                        {ouvir === m.id ? D.parar : D.ouvir}
                      </button>
                    ) : null}
                    {ouvir === m.id && m.youtubeId ? leitor(m.youtubeId, m.titulo) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}
      {mu.tipo === "propria" ? (
        <>
          <div className="ovs-campo">
            <label htmlFor="ed-mus">{D.link}</label>
            <input
              id="ed-mus"
              type="url"
              inputMode="url"
              value={mu.link}
              placeholder="https://www.youtube.com/watch?v=…"
              onChange={(e) => set({ link: e.target.value })}
              aria-describedby="ed-mus-ajuda"
              aria-invalid={mu.link.trim() && !proprio ? true : undefined}
            />
            <small id="ed-mus-ajuda" className={mu.link.trim() && !proprio ? "ovs-erro" : undefined}>
              {mu.link.trim() && !proprio ? D.linkErro : D.linkAjuda}
            </small>
          </div>
          {proprio ? leitor(proprio, D.tipos.propria) : null}
          <label className="ovs-caixa">
            <input type="checkbox" checked={mu.direitos} onChange={(e) => set({ direitos: e.target.checked })} />
            <span>{D.direitos}</span>
          </label>
        </>
      ) : null}
      {mu.tipo !== "nenhuma" ? (
        <label className="ovs-caixa">
          <input type="checkbox" checked={mu.tocarAoAbrir} onChange={(e) => set({ tocarAoAbrir: e.target.checked })} />
          <span>
            {D.tocarAoAbrir}
            <small>{D.tocarAjuda}</small>
          </span>
        </label>
      ) : null}
    </>
  )
}

/* ———————————————————————————————— publicar ———————————————————————————————— */

function Publicar(p: Props & Titulo & { nFotos: number; irPara: (v: Vista) => void }) {
  const { site, mudar, nFotos } = p
  const plano = planosCasamento.find((x) => x.id === site.plano) ?? planosCasamento[0]
  const prog = progresso(site, nFotos)
  const pode = podePublicar(site, nFotos)
  const porRever = partes.filter((x) => estadoParte(site, x.id, nFotos) !== "pronta" && visivel(site, x.id))
  const escondidas = partes.filter((x) => !visivel(site, x.id))
  const nomes = [site.nome1.trim(), site.nome2.trim()].filter(Boolean).join(" e ")
  const P = C.personalizar

  const linhas: [string, string][] = [
    [PB.linhas.endereco, `${site.endereco}.${dominio}`],
    [PB.linhas.modelo, p.modelo.nome],
    [PB.linhas.plano, `${plano.nome} · ${euros(plano.preco * 100)}`],
    [PB.linhas.casamento, [`${site.nome1} & ${site.nome2}`, dataLonga(site.data), horaPt(site.hora)].filter((x) => x.trim()).join(" · ")],
    [PB.linhas.cerimonia, [site.locais.cerimonia.nome, site.locais.cerimonia.morada].filter((x) => x.trim()).join(", ")],
    ...(!site.locais.mesmoLocal && site.locais.copo.nome.trim()
      ? ([[PB.linhas.copo, [site.locais.copo.nome, site.locais.copo.morada].filter((x) => x.trim()).join(", ")]] as [string, string][])
      : []),
    [PB.linhas.cor, P.cores[site.pers.cor]],
    [
      PB.linhas.letras,
      [
        nomeLetra(letraNomes(site.pers.letra ?? p.modelo.letras.nomes), P.letras),
        nomeLetra(letraTitulos(site.pers.letraTitulos ?? p.modelo.letras.titulos), P.letras),
        nomeLetra(letraTexto(site.pers.letraTexto ?? p.modelo.letras.texto), P.letras),
      ].join(" · "),
    ],
    [
      PB.linhas.musica,
      site.musica.tipo === "nenhuma"
        ? C.digital.tipos.nenhuma
        : `${site.musica.tipo === "biblioteca" ? (melodia(site.musica.faixa)?.titulo ?? "—") : C.digital.tipos.propria} · ${
            site.musica.tocarAoAbrir ? C.resumo.tocaAoAbrir : C.resumo.tocaNoBotao
          }`,
    ],
    [PB.linhas.partes, E.progresso(prog.prontas, prog.total)],
    ...(escondidas.length ? ([[PB.linhas.escondidas, escondidas.map((x) => S.partes[x.id].nome).join(", ")]] as [string, string][]) : []),
  ]

  const corpo = [
    PB.emailAbertura,
    "",
    ...linhas.filter(([, b]) => b.trim()).map(([a, b]) => `${a}: ${b}`),
    `${PB.total}: ${euros(plano.preco * 100)}`,
    "",
    PB.emailFecho(nomes),
  ].join("\n")
  const mailto = `mailto:${pt.marca.email}?subject=${encodeURIComponent(PB.assunto(nomes))}&body=${encodeURIComponent(corpo)}`

  return (
    <div className="ed-pub">
      <p className="ovs-kicker">
        <span className="ovs-kicker-n">( ✦ )</span>
        <span>{E.publicar}</span>
      </p>
      <h2 className="ovs-criar-h" ref={p.titulo} tabIndex={-1}>
        {PB.h}
      </h2>
      <p className="ovs-grupo-ajuda">{PB.texto}</p>

      <section className="ed-pub-bloco" aria-labelledby="ed-pub-end">
        <h3 id="ed-pub-end">{PB.endereco}</h3>
        <p className="ed-pub-url">
          {site.endereco}.{dominio}
        </p>
        <p className="ovs-grupo-ajuda">{F.enderecoAviso}</p>
        <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => p.irPara({ tipo: "parte", id: "capa" })}>
          {PB.mudarEndereco}
        </button>
      </section>

      <section className="ed-pub-bloco" aria-labelledby="ed-pub-partes">
        <h3 id="ed-pub-partes">{PB.partesH}</h3>
        <p>{E.progresso(prog.prontas, prog.total)}</p>
        {!pode ? (
          <p className="ovs-erro" role="alert">
            {PB.obrigatorioFalta}
          </p>
        ) : porRever.length ? (
          <p className="ovs-grupo-ajuda">{PB.faltamPartes(porRever.length)}</p>
        ) : (
          <p className="ovs-grupo-ajuda">{PB.tudoPronto}</p>
        )}
        {porRever.length ? (
          <ul className="ed-pub-partes">
            {porRever.map((x) => {
              const est = estadoParte(site, x.id, nFotos)
              return (
                <li key={x.id}>
                  <button type="button" onClick={() => p.irPara({ tipo: "parte", id: x.id })}>
                    {S.partes[x.id].nome}
                    <span className="ed-selo" data-estado={est}>
                      {E.estados[est]}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </section>

      <fieldset className="ed-pub-bloco ed-planos">
        <legend>{PB.planoH}</legend>
        {planosCasamento.map((x) => (
          <label key={x.id} className="ed-plano" data-on={site.plano === x.id ? "" : undefined}>
            <input type="radio" name="ed-plano" checked={site.plano === x.id} onChange={() => mudar((s) => ({ ...s, plano: x.id }))} />
            <span className="ed-plano-c">
              <span className="ed-plano-n">{x.nome}</span>
              <span className="ed-plano-d">{x.descricao}</span>
              {site.plano === x.id ? (
                <ul className="ed-plano-i">
                  {x.inclui.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              ) : null}
            </span>
            <span className="ed-plano-p">
              {euros(x.preco * 100)}
              <small>{PB.umaVez}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <section className="ed-pub-bloco" aria-label={C.resumo.h}>
        <dl className="ovs-conta-l">
          {linhas
            .filter(([, b]) => b.trim())
            .map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
        </dl>
        <p className="ovs-total">
          <span>
            {PB.total} <small>· {PB.umaVez}</small>
          </span>
          <b>{euros(plano.preco * 100)}</b>
        </p>
        {simulacaoAtiva ? (
          <SimularPagamento site={site} valor={euros(plano.preco * 100)} pode={pode} />
        ) : (
          <>
            <div className="ovs-actions">
              <button type="button" className="ovs-btn ovs-btn-dark" disabled aria-describedby="ed-pagar-nota">
                {PB.pagar}
              </button>
              {pode ? (
                <a className="ovs-btn ovs-btn-line" href={mailto}>
                  {PB.enviarEmail}
                </a>
              ) : null}
            </div>
            <p id="ed-pagar-nota" className="ovs-grupo-ajuda">
              {PB.pagarEmBreve}
            </p>
          </>
        )}
      </section>
    </div>
  )
}

/* ———————————————————————————————— modelo ———————————————————————————————— */

/** Cartão de um modelo de site: a imagem do vídeo, o nome e as cores. Usado no editor e no /criar. */
export function CartaoModelo({ modelo, nome, on, onEscolher }: { modelo: ModeloSite; nome: string; on: boolean; onEscolher: () => void }) {
  const c = modelo.cores
  return (
    <label className="ed-modelo" data-on={on ? "" : undefined}>
      <input type="radio" name={nome} checked={on} onChange={onEscolher} />
      <span className="ed-modelo-art" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- imagem de capa do vídeo, já pequena */}
        <img src={videoModelo(modelo.slug).capa} alt="" loading="lazy" />
      </span>
      <span className="ed-modelo-n">{modelo.nome}</span>
      <span className="ed-modelo-cores" aria-hidden="true">
        {[c.fundo, c.tinta, c.destaque].map((x) => (
          <i key={x} style={{ background: x }} />
        ))}
      </span>
    </label>
  )
}
