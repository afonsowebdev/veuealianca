"use client"

// Caminho "Site do casamento" do /criar. Primeiro três perguntas (os nomes, a data e o modelo),
// depois o editor por partes (EditorSite), que abre por cima da página.
// Guarda o site no browser (lib/site.ts, CHAVE_SITE) a cada mudança; as fotografias e a música
// carregada ficam só enquanto a página está aberta. Ainda não há contas nem pagamentos:
// no fim o pedido segue por email.
import * as React from "react"
import type { CSSProperties } from "react"
import { pt } from "@/content/pt"
import { temFormato, type Modelo } from "@/data/modelos"
import { planosCasamento } from "@/data/planos"
import { todosOsModelos, useModelos } from "@/lib/modelos-admin"
import { InviteMock } from "@/components/ovs/InviteMock"
import EditorSite, { type FicheiroMusica, type Foto } from "@/components/ovs/EditorSite"
import { CHAVE_SITE, lerSite, progresso, siteInicial, type Site } from "@/lib/site"

const S = pt.site.paginas.criar.site
const K = S.comecar

export default function CriarSite({ onOutroFormato }: { onOutroFormato: () => void }) {
  const todos = useModelos()
  const modelos = todos.filter((m) => temFormato(m, "digital"))
  const [site, setSite] = React.useState<Site>()
  const [pronto, setPronto] = React.useState(false)
  const [editor, setEditor] = React.useState(false)
  const [fotoCapa, setFotoCapa] = React.useState<Foto>()
  const [fotos, setFotos] = React.useState<Foto[]>([])
  const [ficheiroMusica, setFicheiroMusica] = React.useState<FicheiroMusica>()
  // formulário de começar
  const [nome1, setNome1] = React.useState("")
  const [nome2, setNome2] = React.useState("")
  const [data, setData] = React.useState("")
  const [hora, setHora] = React.useState("")
  const [slug, setSlug] = React.useState<string>()
  const [plano, setPlano] = React.useState<string>()
  const [tentou, setTentou] = React.useState(false)
  const voltarA = React.useRef<HTMLElement | null>(null)

  // lê o site guardado e o que vem no link (?modelo, ?plano)
  React.useEffect(() => {
    const lista = todosOsModelos().filter((m) => temFormato(m, "digital"))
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
  fotosRef.current = [...fotos, ...(fotoCapa ? [fotoCapa] : [])]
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
      <div className="ovs-wrap ovs-criar sc-comecar">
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
          <button type="button" className="sc-outro" onClick={onOutroFormato}>
            {K.outroFormato}
          </button>
        </section>
        <aside className="ovs-criar-aside" aria-hidden="true">
          <div className="ovs-opcao-art ovs-aside-art" style={{ "--t1": modeloSite.cores.fundo, "--t2": modeloSite.cores.moldura } as CSSProperties}>
            <InviteMock
              modelo={modeloSite}
              dados={{
                nome1: site.nome1 || modeloSite.exemplo.noivos[0],
                nome2: site.nome2 || modeloSite.exemplo.noivos[1],
                data: site.data || modeloSite.exemplo.data,
                hora: site.hora || modeloSite.exemplo.hora,
                local: site.locais.cerimonia.nome || modeloSite.exemplo.local,
              }}
            />
          </div>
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
            ficheiroMusica={ficheiroMusica}
            setFicheiroMusica={setFicheiroMusica}
            onSair={fecharEditor}
          />
        ) : null}
      </div>
    )
  }

  // ——— começar ———
  const erro = tentou ? (!nome1.trim() || !nome2.trim() ? K.erroNomes : !slug && modelos.length !== 1 ? K.erroModelo : undefined) : undefined
  const escolhido = modelos.find((m) => m.slug === slug)
  return (
    <div className="ovs-wrap ovs-criar sc-comecar">
      <form className="ovs-criar-main" onSubmit={comecar} aria-labelledby="sc-comecar-h" noValidate>
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{pt.site.paginas.criar.formato.digital.nome}</span>
        </p>
        <h2 id="sc-comecar-h" className="ovs-criar-h">
          {K.h}
        </h2>
        <div className="ovs-form">
          <p className="ovs-grupo-ajuda">{K.texto}</p>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="sc-n1">{K.nome1}</label>
              <input id="sc-n1" value={nome1} onChange={(e) => setNome1(e.target.value)} autoComplete="off" aria-invalid={tentou && !nome1.trim() ? true : undefined} />
            </div>
            <div className="ovs-campo">
              <label htmlFor="sc-n2">{K.nome2}</label>
              <input id="sc-n2" value={nome2} onChange={(e) => setNome2(e.target.value)} autoComplete="off" aria-invalid={tentou && !nome2.trim() ? true : undefined} />
            </div>
          </div>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="sc-data">{K.data}</label>
              <input id="sc-data" type="date" value={data} onChange={(e) => setData(e.target.value)} aria-describedby="sc-data-ajuda" />
            </div>
            <div className="ovs-campo">
              <label htmlFor="sc-hora">{K.hora}</label>
              <input id="sc-hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} aria-describedby="sc-data-ajuda" />
            </div>
          </div>
          <p id="sc-data-ajuda" className="ovs-grupo-ajuda">
            {K.dataAjuda}
          </p>
          <fieldset className="ovs-grupo">
            <legend>{K.modelo}</legend>
            <p className="ovs-grupo-ajuda">{modelos.length ? K.modeloAjuda : K.semModelos}</p>
            <div className="ovs-opcoes ovs-opcoes-3" role="radiogroup" aria-label={K.modelo}>
              {modelos.map((m: Modelo) => (
                <label key={m.slug} className="ovs-opcao ovs-opcao-modelo sc-modelo" data-on={slug === m.slug ? "" : undefined}>
                  <span className="ovs-opcao-art" style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as CSSProperties} aria-hidden="true">
                    <InviteMock modelo={m} dados={nome1.trim() && nome2.trim() ? { nome1, nome2, data: data || m.exemplo.data, hora: hora || m.exemplo.hora, local: m.exemplo.local } : undefined} />
                  </span>
                  <span className="ovs-opcao-sel">
                    <input type="radio" name="sc-modelo" checked={slug === m.slug} onChange={() => setSlug(m.slug)} />
                    <span className="ovs-opcao-t">{m.nome}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <p className="ovs-erro" role="alert">
          {erro}
        </p>
        <div className="ovs-criar-nav">
          <button type="button" className="ovs-btn ovs-btn-line" onClick={onOutroFormato}>
            {pt.site.paginas.criar.voltar}
          </button>
          <button type="submit" className="ovs-btn ovs-btn-dark">
            {K.abrir}
          </button>
        </div>
      </form>
      {escolhido ? (
        <aside className="ovs-criar-aside" aria-hidden="true">
          <div className="ovs-opcao-art ovs-aside-art" style={{ "--t1": escolhido.cores.fundo, "--t2": escolhido.cores.moldura } as CSSProperties}>
            <InviteMock
              modelo={escolhido}
              dados={{
                nome1: nome1.trim() || escolhido.exemplo.noivos[0],
                nome2: nome2.trim() || escolhido.exemplo.noivos[1],
                data: data || escolhido.exemplo.data,
                hora: hora || escolhido.exemplo.hora,
                local: escolhido.exemplo.local,
              }}
            />
          </div>
        </aside>
      ) : null}
    </div>
  )
}
