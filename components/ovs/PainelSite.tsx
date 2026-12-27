"use client"

// Painel dos noivos (/painel), com o site publicado na simulação (lib/simulacao.ts):
// os números, os convidados com o link pessoal de cada um (WhatsApp, copiar, abrir), as respostas
// em tempo real e a exportação para Excel. Sem servidor: tudo fica neste browser.
import * as React from "react"
import Link from "next/link"
import { simulacao as SIM, pt } from "@/content/pt"
import { dominio } from "@/lib/site"
import QRCode from "qrcode"
import { aoChegar, apagarFicheiro, ePartilhaVideo, listarFicheiros, type FicheiroPartilha } from "@/lib/partilha"
import { planosCasamento } from "@/data/planos"
import { faltam } from "@/lib/convite"
import {
  contas,
  estadoConvidado,
  gravarSimulacao,
  mudarSimulacao,
  novoCodigo,
  simulacaoAtiva,
  useSimulacao,
  type Convidado,
  type EstadoConvidado,
} from "@/lib/simulacao"

const T = SIM.painel
const MENUS = pt.site.paginas.criar.site.convidado.pt.menus
type Filtro = keyof typeof T.filtros

const dataPt = (iso: string, horas = false) =>
  new Intl.DateTimeFormat("pt-PT", horas ? { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(iso),
  )

export default function PainelSite() {
  const sim = useSimulacao()
  const [nome, setNome] = React.useState("")
  const [lugares, setLugares] = React.useState(2)
  const [telefone, setTelefone] = React.useState("")
  const [erro, setErro] = React.useState(false)
  const [filtro, setFiltro] = React.useState<Filtro>("todos")
  const [copiado, setCopiado] = React.useState("")
  const [origem, setOrigem] = React.useState("")
  React.useEffect(() => setOrigem(window.location.origin), [])

  if (!simulacaoAtiva) return <Aviso texto={T.emBreve} />
  if (sim === undefined) return null
  if (!sim)
    return (
      <Aviso texto={T.semSite} ajuda={T.semSiteTexto}>
        <Link className="ovs-btn ovs-btn-dark" href="/criar">
          {T.criar}
        </Link>
      </Aviso>
    )
  if (!sim.sessao)
    return (
      <Aviso texto={T.semSessao}>
        <Link className="ovs-btn ovs-btn-dark" href="/entrar">
          {T.entrar}
        </Link>
      </Aviso>
    )

  const site = sim.site
  const noivos = `${site.nome1.trim()} & ${site.nome2.trim()}`
  const plano = planosCasamento.find((p) => p.id === sim.plano) ?? planosCasamento[0]
  const n = contas(sim.convidados)
  const dias = site.data ? faltam(site.data, site.hora || "12:00").dias : undefined
  const link = (c: Convidado) => `${origem}/c/${c.codigo}`
  const wa = (c: Convidado, texto: string) => {
    const tel = c.telefone.replace(/\D/g, "")
    return `https://wa.me/${tel ? (tel.length === 9 ? "351" + tel : tel) : ""}?text=${encodeURIComponent(texto)}`
  }
  const mudarConvidado = (codigo: string, f: (c: Convidado) => Convidado) =>
    mudarSimulacao((s) => ({ ...s, convidados: s.convidados.map((c) => (c.codigo === codigo ? f(c) : c)) }))
  const enviado = (codigo: string) => mudarConvidado(codigo, (c) => (c.enviado ? c : { ...c, enviado: new Date().toISOString() }))

  const acrescentar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nome.trim()) return setErro(true)
    setErro(false)
    mudarSimulacao((s) => ({
      ...s,
      convidados: [{ codigo: novoCodigo(s.convidados.map((c) => c.codigo)), nome: nome.trim(), lugares, telefone: telefone.trim() }, ...s.convidados],
    }))
    setNome("")
    setTelefone("")
    setLugares(2)
  }

  const copiar = async (c: Convidado) => {
    try {
      await navigator.clipboard.writeText(link(c))
      setCopiado(c.codigo)
      window.setTimeout(() => setCopiado(""), 1800)
    } catch {
      /* sem permissão para copiar: o link continua visível na linha */
    }
  }

  const exportar = () => {
    const linhas = [
      T.colunas,
      ...sim.convidados.map((c) => [
        c.nome,
        String(c.lugares),
        T.estados[estadoConvidado(c)],
        c.resposta?.vem ? String(c.resposta.pessoas) : "",
        [c.resposta?.nome, c.resposta?.conjuge].filter(Boolean).join(" e "),
        (c.resposta?.criancas ?? []).map((k) => `${k.nome} (${k.idade})`).join(", "),
        c.resposta?.menu ? MENUS[c.resposta.menu] : "",
        c.resposta?.alergias ?? "",
        c.resposta?.musica ?? "",
        c.resposta?.mensagem ?? "",
        link(c),
      ]),
    ]
    const csv = "﻿" + linhas.map((l) => l.map((x) => `"${x.replace(/"/g, '""')}"`).join(";")).join("\r\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    a.download = `convidados-${site.endereco}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const passa = (c: Convidado) => {
    const e = estadoConvidado(c)
    return filtro === "todos" || (filtro === "vem" ? e === "vem" : filtro === "naoVem" ? e === "naoVem" : !c.resposta)
  }
  const lista = sim.convidados.filter(passa)
  const respostas = sim.convidados.filter((c) => c.resposta).sort((a, b) => (b.resposta!.em > a.resposta!.em ? 1 : -1))

  return (
    <div className="ovs-wrap ps">
      <p className="ps-aviso">{SIM.aviso}</p>

      {/* ——— o site ——— */}
      <section className="ps-topo" aria-labelledby="ps-nomes">
        <div>
          <h2 id="ps-nomes" className="ps-nomes">
            {noivos}
          </h2>
          <p className="ps-url">
            {site.endereco}.{dominio}
          </p>
          <p className="ps-meta">
            {T.publicado(dataPt(sim.pago))} · {T.plano(plano.nome)}
            {dias != null && dias > 0 ? ` · ${T.faltam(dias)}` : ""}
          </p>
        </div>
        <div className="ps-acoes">
          <a className="ovs-btn ovs-btn-dark ovs-btn-sm" href="/c/noivos" target="_blank" rel="noreferrer">
            {T.verSite}
          </a>
          <Link className="ovs-btn ovs-btn-line ovs-btn-sm" href="/criar">
            {T.editar}
          </Link>
          <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => mudarSimulacao((s) => ({ ...s, sessao: false }))}>
            {T.sair}
          </button>
        </div>
      </section>

      {/* ——— números ——— */}
      <section aria-label={T.respostasH}>
        <dl className="ps-numeros">
          {(
            [
              ["convidados", n.convidados],
              ["lugares", n.lugares],
              ["pessoas", n.pessoas],
              ["naoVem", n.naoVem],
              ["porResponder", n.porResponder],
            ] as [keyof typeof T.numeros, number][]
          ).map(([k, v]) => (
            <div key={k} data-k={k}>
              <dt>{T.numeros[k]}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="ps-vivo">
          <span aria-hidden="true" />
          {T.aoVivo}
        </p>
      </section>

      <div className="ps-grelha">
        {/* ——— convidados ——— */}
        <section className="ps-bloco" aria-labelledby="ps-conv">
          <div className="ps-bloco-t">
            <h2 id="ps-conv">{T.convidadosH}</h2>
            {sim.convidados.length ? (
              <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={exportar}>
                {T.exportar}
              </button>
            ) : null}
          </div>

          <form className="ps-novo" onSubmit={acrescentar} noValidate aria-labelledby="ps-novo-h">
            <h3 id="ps-novo-h">{T.novoH}</h3>
            <div className="ps-novo-c">
              <div className="ovs-campo ps-novo-nome">
                <label htmlFor="ps-nome">{T.nome}</label>
                <input
                  id="ps-nome"
                  value={nome}
                  placeholder={T.nomeExemplo}
                  onChange={(e) => setNome(e.target.value)}
                  aria-invalid={erro || undefined}
                  aria-describedby="ps-nome-a"
                />
              </div>
              <div className="ovs-campo">
                <label htmlFor="ps-lug">{T.lugaresCampo}</label>
                <input id="ps-lug" type="number" min={1} max={12} value={lugares} onChange={(e) => setLugares(Math.min(12, Math.max(1, Number(e.target.value) || 1)))} />
              </div>
              <div className="ovs-campo">
                <label htmlFor="ps-tel">{T.telefone}</label>
                <input id="ps-tel" type="tel" inputMode="tel" autoComplete="off" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
              </div>
              <button type="submit" className="ovs-btn ovs-btn-dark">
                {T.acrescentar}
              </button>
            </div>
            <p id="ps-nome-a" className={erro ? "ovs-erro" : "ovs-grupo-ajuda"} role={erro ? "alert" : undefined}>
              {erro ? T.erroNome : T.nomeAjuda}
            </p>
          </form>

          {sim.convidados.length ? (
            <>
              <div className="mo-tabs ps-filtro" role="group" aria-label={T.convidadosH}>
                {(Object.keys(T.filtros) as Filtro[]).map((f) => (
                  <button key={f} type="button" className="mo-tab" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                    {T.filtros[f]}
                  </button>
                ))}
              </div>
              <ul className="ps-lista">
                {lista.map((c) => {
                  const e = estadoConvidado(c)
                  return (
                    <li key={c.codigo}>
                      <div className="ps-quem">
                        <b>{c.nome}</b>
                        <span>
                          {T.lugaresDe(c.lugares)}
                          {c.resposta?.vem ? ` · ${T.pessoasVem(c.resposta.pessoas)}` : ""}
                        </span>
                        <code>/c/{c.codigo}</code>
                      </div>
                      <Selo estado={e} />
                      <div className="ps-linha-acoes">
                        {c.resposta ? null : (
                          <a
                            className="ovs-btn ovs-btn-line ovs-btn-sm"
                            href={wa(c, (c.enviado ? T.lembreteWhatsapp : T.mensagemWhatsapp)(c.nome, noivos, link(c)))}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => enviado(c.codigo)}
                          >
                            {c.enviado ? T.lembrete : T.whatsapp}
                          </a>
                        )}
                        <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => copiar(c)}>
                          {copiado === c.codigo ? T.copiado : T.copiar}
                        </button>
                        <a className="ovs-btn ovs-btn-line ovs-btn-sm" href={`/c/${c.codigo}`} target="_blank" rel="noreferrer">
                          {T.abrir}
                        </a>
                        {!c.enviado ? (
                          <button type="button" className="ps-link" onClick={() => enviado(c.codigo)}>
                            {T.marcarEnviado}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="ps-link"
                          onClick={() => mudarSimulacao((s) => ({ ...s, convidados: s.convidados.filter((x) => x.codigo !== c.codigo) }))}
                        >
                          {T.remover}
                          <span className="ovs-sr">: {c.nome}</span>
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <p className="ps-vazio">{T.vazio}</p>
          )}
        </section>

        {/* ——— respostas ——— */}
        <section className="ps-bloco" aria-labelledby="ps-resp" aria-live="polite">
          <div className="ps-bloco-t">
            <h2 id="ps-resp">{T.respostasH}</h2>
          </div>
          {respostas.length ? (
            <ul className="ps-respostas">
              {respostas.map((c) => {
                const r = c.resposta!
                return (
                  <li key={c.codigo}>
                    <div className="ps-resp-t">
                      <b>{c.nome}</b>
                      <Selo estado={r.vem ? "vem" : "naoVem"} />
                    </div>
                    <p className="ps-meta">
                      {T.respondeu(dataPt(r.em, true))}
                      {r.vem ? ` · ${T.pessoasVem(r.pessoas)}` : ""}
                    </p>
                    <dl>
                      {r.nome ? (
                        <div>
                          <dt>{T.quemVem}</dt>
                          <dd>{[r.nome, r.conjuge].filter(Boolean).join(" e ")}</dd>
                        </div>
                      ) : null}
                      {r.criancas?.length ? (
                        <div>
                          <dt>{T.criancas}</dt>
                          <dd>{r.criancas.map((k) => T.criancaIdade(k.nome, k.idade)).join(", ")}</dd>
                        </div>
                      ) : null}
                      {r.menu ? (
                        <div>
                          <dt>{T.menu}</dt>
                          <dd>{MENUS[r.menu]}</dd>
                        </div>
                      ) : null}
                      {r.alergias ? (
                        <div>
                          <dt>{T.alergias}</dt>
                          <dd>{r.alergias}</dd>
                        </div>
                      ) : null}
                      {r.musica ? (
                        <div>
                          <dt>{T.musica}</dt>
                          <dd>{r.musica}</dd>
                        </div>
                      ) : null}
                      {r.mensagem ? (
                        <div>
                          <dt>{T.mensagem}</dt>
                          <dd>«{r.mensagem}»</dd>
                        </div>
                      ) : null}
                    </dl>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="ps-vazio">{T.semRespostas}</p>
          )}
        </section>
      </div>

      <FotosConvidados site={site.endereco} />

      <p className="ps-fim">
        <button
          type="button"
          className="ps-link"
          onClick={() => {
            if (window.confirm(T.terminarConfirmar)) gravarSimulacao(null)
          }}
        >
          {T.terminar}
        </button>
      </p>
    </div>
  )
}

function Selo({ estado }: { estado: EstadoConvidado }) {
  return (
    <span className="ps-selo" data-e={estado}>
      {T.estados[estado]}
    </span>
  )
}

function Aviso({ texto, ajuda, children }: { texto: string; ajuda?: string; children?: React.ReactNode }) {
  return (
    <div className="ovs-wrap ps ps-sem">
      <p className="ps-sem-t">{texto}</p>
      {ajuda ? <p className="ovs-grupo-ajuda">{ajuda}</p> : null}
      {children}
    </div>
  )
}

/** Fotos e vídeos que os convidados enviaram (lib/partilha.ts): só aqui se veem e descarregam. */
function FotosConvidados({ site }: { site: string }) {
  const [lista, setLista] = React.useState<FicheiroPartilha[]>([])
  const [urls, setUrls] = React.useState<Record<string, string>>({})
  const [qr, setQr] = React.useState("")

  React.useEffect(() => {
    let vivo = true
    const ler = () => listarFicheiros(site).then((l) => vivo && setLista(l.sort((a, b) => b.em - a.em)))
    ler()
    const parar = aoChegar(site, ler)
    return () => {
      vivo = false
      parar()
    }
  }, [site])

  // um endereço temporário por ficheiro, libertado quando o ficheiro sai da lista
  React.useEffect(() => {
    const novos: Record<string, string> = {}
    for (const f of lista) novos[f.id] = urls[f.id] ?? URL.createObjectURL(f.blob)
    for (const id of Object.keys(urls)) if (!novos[id]) URL.revokeObjectURL(urls[id])
    setUrls(novos)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista])
  React.useEffect(() => () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)), []) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    QRCode.toString(`https://${site}.${dominio}/#fotos`, { type: "svg", margin: 2, errorCorrectionLevel: "M" }).then(setQr)
  }, [site])

  const fotos = lista.filter((f) => !ePartilhaVideo(f.tipo)).length
  const videos = lista.length - fotos

  const descarregar = (f: FicheiroPartilha) => {
    const a = document.createElement("a")
    a.href = urls[f.id] ?? URL.createObjectURL(f.blob)
    a.download = f.nome
    a.click()
  }
  const tudo = async () => {
    for (const f of lista) {
      descarregar(f)
      await new Promise((r) => setTimeout(r, 350))
    }
  }
  const qrFicheiro = () => {
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([qr], { type: "image/svg+xml" }))
    a.download = `qr-fotos-${site}.svg`
    a.click()
  }

  return (
    <section className="ps-bloco ps-fotos" aria-labelledby="ps-fotos" aria-live="polite">
      <div className="ps-bloco-t">
        <h2 id="ps-fotos">{T.fotosH}</h2>
        {lista.length ? (
          <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={tudo}>
            {T.fotosTudo}
          </button>
        ) : null}
      </div>
      <div className="ps-fotos-cab">
        <p className="ps-meta">
          {T.fotosTexto}
          {lista.length ? ` ${T.fotosResumo(fotos, videos)}.` : ""}
        </p>
        <div className="ps-fotos-qr">
          {qr ? <span className="ps-fotos-qr-i" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} /> : null}
          <div>
            <button type="button" className="ps-link" onClick={qrFicheiro}>
              {T.fotosQr}
            </button>
            <p className="ps-meta">{T.fotosQrAjuda}</p>
          </div>
        </div>
      </div>
      {lista.length ? (
        <ul className="ps-fotos-l">
          {lista.map((f) => (
            <li key={f.id}>
              <div className="ps-fotos-m">
                {urls[f.id] ? (
                  ePartilhaVideo(f.tipo) ? (
                    <video src={urls[f.id]} controls preload="metadata" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={urls[f.id]} alt={f.nome} loading="lazy" />
                  )
                ) : null}
              </div>
              <p className="ps-meta">
                {T.fotosDe(f.quem)} · {dataPt(new Date(f.em).toISOString(), true)}
              </p>
              <div className="ps-linha-acoes">
                <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => descarregar(f)}>
                  {T.fotosDescarregar}
                </button>
                <button
                  type="button"
                  className="ps-link"
                  onClick={async () => {
                    if (!window.confirm(T.fotosApagarConfirmar)) return
                    await apagarFicheiro(f.id)
                    setLista((l) => l.filter((x) => x.id !== f.id))
                  }}
                >
                  {T.fotosApagar}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ps-vazio">{T.fotosVazio}</p>
      )}
    </section>
  )
}
