"use client"

// Caminho "Site do casamento" do /criar. Primeiro três perguntas (os nomes, a data e o modelo),
// depois o editor por partes (EditorSite), que abre por cima da página.
// Guarda o site no browser (lib/site.ts, CHAVE_SITE) a cada mudança; as fotografias e a música
// carregada ficam só enquanto a página está aberta. Ainda não há contas nem pagamentos:
// no fim o pedido segue por email.
import * as React from "react"
import type { CSSProperties } from "react"
import { pt } from "@/content/pt"
import { exemploSite, modelosSite as modelos, temasSite, type TemaSite } from "@/data/modelos-site"
import { planosCasamento } from "@/data/planos"
import EditorSite, { type FicheiroMusica, type Foto } from "@/components/ovs/EditorSite"
import { Cena } from "@/components/ovs/ModelosSite"
import EscolhaData from "@/components/ovs/EscolhaData"
import EscolhaHora from "@/components/ovs/EscolhaHora"
import { CHAVE_SITE, horaPt, lerSite, progresso, siteInicial, type Site } from "@/lib/site"

const S = pt.site.paginas.criar.site
const K = S.comecar
const G = pt.site.paginas.modelos.galeria

/** Horas da cerimónia, de meia em meia hora (das 8h00 às 22h00); a hora exata acerta-se no editor. */
const HORAS = Array.from({ length: (22 - 8) * 2 + 1 }, (_, i) => {
  const m = 8 * 60 + i * 30
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
})

const emData = (iso: string) => new Date(iso + "T12:00:00Z")
/** «12 de junho de 2027» */
const dataExtenso = (iso: string) => new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(emData(iso))
/** «sábado» */
const diaSemana = (iso: string) => new Intl.DateTimeFormat("pt-PT", { weekday: "long", timeZone: "UTC" }).format(emData(iso))



export default function CriarSite() {
  const [site, setSite] = React.useState<Site>()
  const [pronto, setPronto] = React.useState(false)
  const [editor, setEditor] = React.useState(false)
  const [fotoCapa, setFotoCapa] = React.useState<Foto>()
  const [fotos, setFotos] = React.useState<Foto[]>([])
  // «A nossa história»: [principal, segunda]
  const [fotosHistoria, setFotosHistoria] = React.useState<(Foto | undefined)[]>([])
  const [ficheiroMusica, setFicheiroMusica] = React.useState<FicheiroMusica>()
  // formulário de começar
  const [nome1, setNome1] = React.useState("")
  const [nome2, setNome2] = React.useState("")
  const [data, setData] = React.useState("")
  const [hora, setHora] = React.useState("")
  const [slug, setSlug] = React.useState<string>()
  const [plano, setPlano] = React.useState<string>()
  const [tentou, setTentou] = React.useState(false)
  const [tema, setTema] = React.useState<TemaSite | "todos">("todos")
  // os 12 sites de exemplo mostram os nomes à medida que se escrevem, sem atrasar o que se escreve
  const dadosAdiados = React.useDeferredValue(React.useMemo(() => ({ nome1, nome2, data, hora }), [nome1, nome2, data, hora]))
  const voltarA = React.useRef<HTMLElement | null>(null)

  // lê o site guardado e o que vem no link (?modelo, ?plano)
  React.useEffect(() => {
    const lista = modelos
    const q = new URLSearchParams(window.location.search)
    const m = q.get("modelo")
    const pl = q.get("plano")
    let s: Site | undefined
    try {
      s = lerSite(JSON.parse(localStorage.getItem(CHAVE_SITE) ?? "null"))
    } catch {
      // rascunho estragado: começa-se de novo
    }
    if (s && !lista.some((x) => x.slug === s!.modelo)) s = { ...s, modelo: lista[0]?.slug ?? s.modelo }
    if (s && planosCasamento.some((p) => p.id === pl)) s = { ...s, plano: pl as Site["plano"] }
    setSite(s)
    if (m && lista.some((x) => x.slug === m)) setSlug(m)
    if (pl) setPlano(pl)
    setPronto(true)
  }, [])

  React.useEffect(() => {
    if (!pronto) return
    try {
      if (site) localStorage.setItem(CHAVE_SITE, JSON.stringify(site))
      else localStorage.removeItem(CHAVE_SITE)
    } catch {
      // sem espaço ou modo privado: o editor continua a funcionar
    }
  }, [pronto, site])

  // liberta as fotografias da memória quando a página fecha
  const fotosRef = React.useRef<Foto[]>([])
  fotosRef.current = [...fotos, ...(fotoCapa ? [fotoCapa] : []), ...fotosHistoria.filter((f): f is Foto => !!f)]
  React.useEffect(() => () => fotosRef.current.forEach((f) => URL.revokeObjectURL(f.url)), [])

  const mudarFotoCapa = (f?: Foto) => {
    if (fotoCapa) URL.revokeObjectURL(fotoCapa.url)
    setFotoCapa(f)
  }

  const mudar = React.useCallback((f: (s: Site) => Site) => setSite((s) => (s ? f(s) : s)), [])

  const abrirEditor = () => {
    voltarA.current = document.activeElement as HTMLElement | null
    setEditor(true)
  }
  const fecharEditor = () => {
    setEditor(false)
    window.setTimeout(() => voltarA.current?.focus(), 0)
  }

  const comecar = (e: React.FormEvent) => {
    e.preventDefault()
    const m = slug ?? (modelos.length === 1 ? modelos[0].slug : undefined)
    if (!nome1.trim() || !nome2.trim() || !m) return setTentou(true)
    let s = siteInicial(m, nome1.trim(), nome2.trim(), data, hora)
    if (planosCasamento.some((p) => p.id === plano)) s = { ...s, plano: plano as Site["plano"] }
    setSite(s)
    abrirEditor()
  }

  const recomecar = () => {
    if (!window.confirm(K.confirmarRecomecar)) return
    fotos.forEach((f) => URL.revokeObjectURL(f.url))
    setFotos([])
    fotosHistoria.forEach((f) => f && URL.revokeObjectURL(f.url))
    setFotosHistoria([])
    mudarFotoCapa(undefined)
    setFicheiroMusica(undefined)
    setSite(undefined)
    setTentou(false)
  }

  if (!pronto) return null

  const modeloSite = site ? modelos.find((m) => m.slug === site.modelo) : undefined

  // ——— já há um site guardado ———
  if (site && modeloSite) {
    const prog = progresso(site, fotos.length)
    return (
      <div className="ovs-wrap ovs-criar sc-continuar">
        <section className="ovs-criar-main" aria-labelledby="sc-continuar-h">
          <p className="ovs-kicker">
            <span className="ovs-kicker-n">( ✦ )</span>
            <span>{pt.site.paginas.criar.formato.digital.nome}</span>
          </p>
          <h2 id="sc-continuar-h" className="ovs-criar-h">
            {K.continuarH}
          </h2>
          <p className="ovs-grupo-ajuda">{K.continuarTexto(prog.prontas, prog.total)}</p>
          <div className="ovs-actions">
            <button type="button" className="ovs-btn ovs-btn-dark" onClick={abrirEditor}>
              {K.continuar}
            </button>
            <button type="button" className="ovs-btn ovs-btn-line" onClick={recomecar}>
              {K.recomecar}
            </button>
          </div>
        </section>
        <aside className="ovs-criar-aside sc-aside" aria-hidden="true" style={{ "--mo-cor": modeloSite.cores.destaque } as CSSProperties}>
          <p className="sc-aside-n">{modeloSite.nome}</p>
          <Cena modelo={modeloSite} i={modelos.indexOf(modeloSite)} estatico dados={site} />
        </aside>
        {editor ? (
          <EditorSite
            site={site}
            mudar={mudar}
            modelo={modeloSite}
            modelos={modelos}
            fotoCapa={fotoCapa}
            setFotoCapa={mudarFotoCapa}
            fotos={fotos}
            setFotos={setFotos}
            fotosHistoria={fotosHistoria}
            setFotoHistoria={(i, f) =>
              setFotosHistoria((l) => {
                const n = [...l]
                if (n[i]) URL.revokeObjectURL(n[i]!.url)
                n[i] = f
                return n
              })
            }
            ficheiroMusica={ficheiroMusica}
            setFicheiroMusica={setFicheiroMusica}
            onSair={fecharEditor}
          />
        ) : null}
      </div>
    )
  }

  // ——— começar: nomes e data numa faixa, os modelos em toda a largura, a barra para abrir o editor ———
  const erro = tentou ? (!nome1.trim() || !nome2.trim() ? K.erroNomes : !slug && modelos.length !== 1 ? K.erroModelo : undefined) : undefined
  const escolhido = modelos.find((m) => m.slug === slug)
  return (
    <form className="ovs-wrap sc-comecar" onSubmit={comecar} aria-labelledby="sc-comecar-h" noValidate>
      <div className="sc-comecar-topo">
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{pt.site.paginas.criar.formato.digital.nome}</span>
        </p>
        <h2 id="sc-comecar-h" className="ovs-criar-h">
          {K.h}
        </h2>
        <p className="ovs-grupo-ajuda">{K.texto}</p>
      </div>

      <div className="sc-campos" onClick={(e) => {
          // carregar em qualquer ponto da coluna vai para o campo (na data, abre o calendário)
          const el = (e.target as HTMLElement).querySelector?.<HTMLElement>("input, select, .ec-campo")
          if (el?.classList.contains("ec-campo")) el.click()
          else el?.focus()
        }}>
        <div className="ovs-campo">
          <label htmlFor="sc-n1">{K.nome1}</label>
          <input id="sc-n1" placeholder={S.exemplos.nomes[0]} value={nome1} onChange={(e) => setNome1(e.target.value)} autoComplete="off" aria-invalid={tentou && !nome1.trim() ? true : undefined} />
        </div>
        <div className="ovs-campo">
          <label htmlFor="sc-n2">{K.nome2}</label>
          <input id="sc-n2" placeholder={S.exemplos.nomes[1]} value={nome2} onChange={(e) => setNome2(e.target.value)} autoComplete="off" aria-invalid={tentou && !nome2.trim() ? true : undefined} />
        </div>
        <div className="ovs-campo sc-campo-data">
          <label htmlFor="sc-data">
            {K.data}
            {data ? <span className="sc-dia"> · {diaSemana(data)}</span> : null}
          </label>
          <EscolhaData id="sc-data" valor={data} onMudar={setData} descricao="sc-data-ajuda">
            <span className="sc-valor" data-vazio={data ? undefined : ""}>
              {data ? dataExtenso(data) : K.escolherDia}
            </span>
          </EscolhaData>
          {data ? (
            <button type="button" className="sc-limpar" onClick={() => setData("")} aria-label={K.limparData} title={K.limparData}>
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.4" fill="none" />
              </svg>
            </button>
          ) : null}
        </div>
        <div className="ovs-campo sc-campo-hora">
          <label htmlFor="sc-hora">{K.hora}</label>
          <EscolhaHora id="sc-hora" valor={hora} onMudar={setHora} horas={HORAS} descricao="sc-data-ajuda">
            <span className="sc-valor" data-vazio={hora ? undefined : ""}>
              {horaPt(hora || exemploSite.hora)}
            </span>
          </EscolhaHora>
        </div>
      </div>
      <p id="sc-data-ajuda" className="ovs-grupo-ajuda sc-campos-ajuda">
        {K.dataAjuda}
      </p>

      <fieldset className="sc-escolha">
        <legend className="ovs-criar-h sc-escolha-h">{K.modelo}</legend>
        <p className="ovs-grupo-ajuda">{modelos.length ? K.modeloAjuda : K.semModelos}</p>
        <div className="mo-tabs sc-filtro" role="group" aria-label={G.filtro}>
          {(["todos", ...temasSite.map((t) => t.id)] as const).map((t) => (
            <button key={t} type="button" className="mo-tab" aria-pressed={tema === t} onClick={() => setTema(t)}>
              {t === "todos" ? G.todos : temasSite.find((x) => x.id === t)?.nome}
              <sup className="mo-tab-n">{t === "todos" ? modelos.length : modelos.filter((m) => m.tema === t).length}</sup>
            </button>
          ))}
        </div>
        <div className="mo-grelha sc-opcoes" role="radiogroup" aria-label={K.modelo}>
          {modelos
            .filter((m) => tema === "todos" || m.tema === tema)
            .map((m) => (
              <label key={m.slug} className="mo-cartao sc-opcao" data-on={slug === m.slug ? "" : undefined} style={{ "--mo-cor": m.cores.destaque } as CSSProperties}>
                <input type="radio" name="sc-modelo" value={m.slug} checked={slug === m.slug} onChange={() => setSlug(m.slug)} />
                <Cena modelo={m} i={modelos.indexOf(m)} estatico dados={dadosAdiados} />
                <span className="mo-info">
                  <span>
                    <span className="mo-tema">{temasSite.find((t) => t.id === m.tema)?.nome}</span>
                    <span className="mo-nome">{m.nome}</span>
                  </span>
                  <span className="mo-cores" aria-hidden="true">
                    {[m.cores.fundo, m.cores.destaque, m.cores.tinta].map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                </span>
              </label>
            ))}
        </div>
      </fieldset>

      <div className="sc-barra">
        <div className="sc-barra-resumo">
          {erro ? (
            <p className="ovs-erro" role="alert">
              {erro}
            </p>
          ) : (
            <>
              <p className="sc-barra-modelo">{escolhido ? escolhido.nome : K.semEscolha}</p>
              <p className="sc-barra-nomes">{nome1.trim() && nome2.trim() ? `${nome1.trim()} & ${nome2.trim()}` : K.faltamNomes}</p>
            </>
          )}
        </div>
        <button type="submit" className="ovs-btn ovs-btn-dark">
          {K.abrir}
        </button>
      </div>
    </form>
  )
}
