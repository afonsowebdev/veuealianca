"use client"

// Fluxo para criar o convite: formato (digital ou impresso) → modelo → detalhes
// (quantidade e portes, ou plano e música) → informações do casamento → resumo.
// Ainda não grava nada: o pedido segue por email até haver back-end e pagamentos.
import * as React from "react"
import Link from "next/link"
import type { CSSProperties } from "react"
import { pt } from "@/content/pt"
import { modelos, type Modelo } from "@/data/modelos"
import { getEstilo, estilos } from "@/data/estilos"
import { origemEnvio, zonaDoCodigoPostal } from "@/data/portes"
import { planosCasamento, type Plano } from "@/data/planos"
import { musicas, musicaPropriaMaxMB } from "@/data/musicas"
import { calcularImpresso, euros } from "@/lib/impresso"
import { InviteMock } from "@/components/ovs/InviteMock"

const T = pt.site.paginas.criar

type Formato = "digital" | "impresso"
type TipoMusica = "biblioteca" | "propria" | "nenhuma"

type Info = {
  nome1: string
  nome2: string
  data: string
  hora: string
  cerimoniaLocal: string
  cerimoniaMorada: string
  copoLocal: string
  copoMorada: string
  texto: string
  rsvpData: string
  rsvpContacto: string
  programa: string
  dress: string
  alojamento: string
}

const infoVazia: Info = {
  nome1: "",
  nome2: "",
  data: "",
  hora: "",
  cerimoniaLocal: "",
  cerimoniaMorada: "",
  copoLocal: "",
  copoMorada: "",
  texto: "",
  rsvpData: "",
  rsvpContacto: "",
  programa: "",
  dress: "",
  alojamento: "",
}

const obrigatorios: (keyof Info)[] = ["nome1", "nome2", "data", "hora", "cerimoniaLocal"]
const quantidadesRapidas = [50, 80, 100, 150, 200]
const totalPassos = T.passos.length

/** Preço por convite mais baixo de um estilo (o do último escalão). */
const desdeEstilo = (m: Modelo) => {
  const e = getEstilo(m.categoria).escaloes
  return e[e.length - 1].precoCentimos
}
const desdeImpresso = Math.min(...estilos.map((e) => e.escaloes[e.escaloes.length - 1].precoCentimos))
const desdeDigital = Math.min(...planosCasamento.map((p) => p.preco)) * 100

export default function CriarConvite() {
  const [passo, setPasso] = React.useState(0)
  const [maxPasso, setMaxPasso] = React.useState(0)
  const [tentou, setTentou] = React.useState(false)
  const [formato, setFormato] = React.useState<Formato>()
  const [slug, setSlug] = React.useState<string>()
  const [quantidade, setQuantidade] = React.useState("100")
  const [cp, setCp] = React.useState("")
  const [planoId, setPlanoId] = React.useState<Plano["id"]>(planosCasamento.find((p) => p.destaque)?.id ?? planosCasamento[0].id)
  const [tipoMusica, setTipoMusica] = React.useState<TipoMusica>("biblioteca")
  const [faixa, setFaixa] = React.useState<string>()
  const [ficheiro, setFicheiro] = React.useState<{ nome: string; erro?: string }>()
  const [direitos, setDireitos] = React.useState(false)
  const [tocarAoAbrir, setTocarAoAbrir] = React.useState(true)
  const [info, setInfo] = React.useState<Info>(infoVazia)
  const tituloRef = React.useRef<HTMLHeadingElement>(null)
  const primeiraVez = React.useRef(true)

  // ?modelo=slug e ?formato=impresso vindos da página de um modelo ou de um link
  React.useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const p = planosCasamento.find((x) => x.id === q.get("plano"))
    const f = p ? "digital" : q.get("formato")
    const m = q.get("modelo")
    const temFormato = f === "digital" || f === "impresso"
    const temModelo = !!m && modelos.some((x) => x.slug === m)
    if (temFormato) setFormato(f)
    if (temModelo) setSlug(m)
    if (p) setPlanoId(p.id)
    // salta os passos que já vêm escolhidos no link
    const inicio = temFormato ? (temModelo ? 2 : 1) : 0
    setPasso(inicio)
    setMaxPasso(inicio)
  }, [])

  // ao mudar de passo, o foco vai para o título do passo (leitores de ecrã e teclado)
  React.useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false
      return
    }
    const h = tituloRef.current
    if (!h) return
    h.focus({ preventScroll: true })
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const topo = h.getBoundingClientRect().top + window.scrollY - 140
    if (window.scrollY > topo) window.scrollTo({ top: topo, behavior: reduzir ? "auto" : "smooth" })
  }, [passo])

  const modelo = modelos.find((m) => m.slug === slug)
  const plano = planosCasamento.find((p) => p.id === planoId)
  const q = Number.parseInt(quantidade, 10)
  const conta = formato === "impresso" && modelo ? calcularImpresso(modelo.categoria, q, cp) : undefined
  const minimo = modelo ? getEstilo(modelo.categoria).escaloes[0].desde : estilos[0].escaloes[0].desde
  const cpValido = !!zonaDoCodigoPostal(cp)

  const total =
    formato === "impresso" ? conta?.totalCentimos : formato === "digital" && plano ? plano.preco * 100 : undefined

  // erros de cada passo (só aparecem depois de tentar continuar)
  const erroPasso = (n: number): string | undefined => {
    if (n === 0 && !formato) return T.formato.erro
    if (n === 1 && !modelo) return T.modelo.erro
    if (n === 2 && formato === "impresso") {
      if (!conta) return T.impresso.abaixo(minimo)
      if (!cpValido) return T.impresso.cpInvalido
    }
    if (n === 2 && formato === "digital") {
      if (tipoMusica === "biblioteca" && !faixa) return T.digital.erroBiblioteca
      if (tipoMusica === "propria" && (!ficheiro || ficheiro.erro || !direitos)) return T.digital.erroPropria
    }
    if (n === 3 && obrigatorios.some((k) => !info[k].trim())) return T.info.erro
    return undefined
  }
  const erro = tentou ? erroPasso(passo) : undefined

  const irPara = (n: number) => {
    setTentou(false)
    setPasso(n)
  }
  const continuar = () => {
    if (erroPasso(passo)) {
      setTentou(true)
      return
    }
    const n = Math.min(passo + 1, totalPassos - 1)
    setMaxPasso((m) => Math.max(m, n))
    irPara(n)
  }

  const campo = (k: keyof Info) => ({
    id: "cv-" + k,
    value: info[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setInfo((i) => ({ ...i, [k]: e.target.value })),
    "aria-invalid": tentou && obrigatorios.includes(k) && !info[k].trim() ? true : undefined,
  })

  const escolherFicheiro = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return setFicheiro(undefined)
    if (!f.type.startsWith("audio/")) return setFicheiro({ nome: f.name, erro: T.digital.ficheiroTipo })
    if (f.size > musicaPropriaMaxMB * 1024 * 1024) return setFicheiro({ nome: f.name, erro: T.digital.ficheiroGrande(musicaPropriaMaxMB) })
    setFicheiro({ nome: f.name })
  }

  const textoMusica = () => {
    if (tipoMusica === "nenhuma") return T.digital.tipos.nenhuma
    const nome = tipoMusica === "biblioteca" ? musicas.find((m) => m.id === faixa)?.nome : ficheiro?.nome
    if (!nome) return "—"
    return `${nome} · ${tocarAoAbrir ? T.resumo.tocaAoAbrir : T.resumo.tocaNoBotao}`
  }

  const nomeFormato = formato ? T.formato[formato].nome : ""

  const linhasResumo = (): [string, string][] => {
    const l: [string, string][] = []
    if (formato) l.push([T.resumo.formato, nomeFormato])
    if (modelo) l.push([T.resumo.modelo, modelo.nome])
    if (formato === "impresso" && modelo) {
      l.push([T.resumo.estilo, getEstilo(modelo.categoria).nome])
      if (conta) {
        l.push([T.resumo.quantidade, String(conta.quantidade)])
        l.push([T.resumo.precoUn, euros(conta.escalao.precoCentimos)])
        l.push([T.resumo.subtotal, euros(conta.subtotalCentimos)])
        l.push([T.resumo.portes, conta.portesCentimos != null ? euros(conta.portesCentimos) : T.resumo.portesPendente])
      }
    }
    if (formato === "digital" && plano) {
      l.push([T.resumo.plano, `${plano.nome} · ${euros(plano.preco * 100)}`])
      l.push([T.resumo.musica, textoMusica()])
    }
    return l
  }

  const corpoEmail = () => {
    const linhas = linhasResumo().map(([a, b]) => `${a}: ${b}`)
    if (total != null) linhas.push(`${T.resumo.total}: ${euros(total)}`)
    linhas.push("", `${T.resumo.casamento}:`)
    const rotulos: Record<keyof Info, string> = {
      nome1: T.info.nome1,
      nome2: T.info.nome2,
      data: T.info.data,
      hora: T.info.hora,
      cerimoniaLocal: `${T.info.cerimonia} · ${T.info.local}`,
      cerimoniaMorada: `${T.info.cerimonia} · ${T.info.morada}`,
      copoLocal: `${T.info.copo} · ${T.info.local}`,
      copoMorada: `${T.info.copo} · ${T.info.morada}`,
      texto: T.info.texto,
      rsvpData: T.info.rsvpData,
      rsvpContacto: T.info.rsvpContacto,
      programa: T.info.programa,
      dress: T.info.dress,
      alojamento: T.info.alojamento,
    }
    for (const k of Object.keys(rotulos) as (keyof Info)[]) if (info[k].trim()) linhas.push(`${rotulos[k]}: ${info[k].trim()}`)
    if (formato === "impresso" && cp) linhas.push(`${T.impresso.cp}: ${cp}`)
    return linhas.join("\n")
  }

  const mailto = () =>
    `mailto:${pt.marca.email}?subject=${encodeURIComponent(T.resumo.assunto(nomeFormato, modelo?.nome ?? ""))}&body=${encodeURIComponent(corpoEmail())}`

  // ——— passos ———

  const passoFormato = (
    <div className="ovs-opcoes">
      {(["digital", "impresso"] as const).map((f) => (
        <button key={f} type="button" className="ovs-opcao" aria-pressed={formato === f} onClick={() => setFormato(f)}>
          <span className="ovs-opcao-t">{T.formato[f].nome}</span>
          <span className="ovs-opcao-d">{T.formato[f].texto}</span>
          <span className="ovs-opcao-p">
            {T.formato.desde} {f === "digital" ? euros(desdeDigital) : `${euros(desdeImpresso)} ${T.formato.porConvite}`}
          </span>
        </button>
      ))}
    </div>
  )

  const passoModelo = (
    <div className="ovs-opcoes ovs-opcoes-3">
      {modelos.map((m) => (
        <div key={m.slug} className="ovs-opcao ovs-opcao-modelo" data-on={slug === m.slug ? "" : undefined}>
          <div className="ovs-opcao-art" style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as CSSProperties}>
            <InviteMock modelo={m} />
          </div>
          <button type="button" className="ovs-opcao-sel" aria-pressed={slug === m.slug} onClick={() => setSlug(m.slug)}>
            <span className="ovs-opcao-t">{m.nome}</span>
            <span className="ovs-opcao-d">
              {T.modelo.estilo}: {getEstilo(m.categoria).nome}
            </span>
            {formato === "impresso" ? (
              <span className="ovs-opcao-p">
                {T.formato.desde} {euros(desdeEstilo(m))} {T.formato.porConvite}
              </span>
            ) : null}
          </button>
          <Link className="ovs-opcao-link" href={`/modelos/${m.slug}`} target="_blank">
            {T.modelo.ver}
            <span className="ovs-sr"> · {m.nome}</span>
          </Link>
        </div>
      ))}
    </div>
  )

  const estiloAtual = modelo ? getEstilo(modelo.categoria) : undefined
  const proximoTotal = conta?.proximo ? conta.proximo.desde * conta.proximo.precoCentimos : undefined

  const passoImpresso = (
    <div className="ovs-form">
      <div className="ovs-campo">
        <label htmlFor="cv-quantidade">{T.impresso.quantidade}</label>
        <input
          id="cv-quantidade"
          type="number"
          inputMode="numeric"
          min={minimo}
          step={1}
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          aria-describedby="cv-quantidade-ajuda"
          aria-invalid={tentou && !conta ? true : undefined}
        />
        <small id="cv-quantidade-ajuda">{T.impresso.minimo(minimo)}</small>
      </div>
      <div className="ovs-escolhas" role="group" aria-label={T.impresso.rapidos}>
        {quantidadesRapidas.map((n) => (
          <button key={n} type="button" className="ovs-chip" aria-pressed={q === n} onClick={() => setQuantidade(String(n))}>
            {n}
          </button>
        ))}
      </div>

      {estiloAtual ? (
        <div className="ovs-escaloes">
          <p className="ovs-escaloes-h">
            {T.impresso.escaloes}: <b>{estiloAtual.nome}</b>
          </p>
          <ul>
            {estiloAtual.escaloes.map((e) => (
              <li key={e.desde} data-on={conta?.escalao.desde === e.desde ? "" : undefined}>
                <span>{T.impresso.aPartirDe(e.desde)}</span>
                <b>{euros(e.precoCentimos)}</b>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {conta?.proximo ? (
        <p className="ovs-aviso" aria-live="polite">
          {proximoTotal != null && proximoTotal < conta.subtotalCentimos
            ? T.impresso.poupam(conta.proximo.desde, euros(conta.subtotalCentimos - proximoTotal))
            : T.impresso.proximo(conta.proximo.desde, euros(conta.proximo.precoCentimos))}
        </p>
      ) : null}

      <div className="ovs-campo">
        <label htmlFor="cv-cp">{T.impresso.cp}</label>
        <input
          id="cv-cp"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="0000-000"
          maxLength={8}
          value={cp}
          onChange={(e) => setCp(e.target.value)}
          aria-describedby="cv-cp-ajuda"
          aria-invalid={tentou && conta && !cpValido ? true : undefined}
        />
        <small id="cv-cp-ajuda">
          {cpValido ? `${T.impresso.zona}: ${zonaDoCodigoPostal(cp)!.nome}` : T.impresso.cpAjuda(origemEnvio)}
        </small>
      </div>
    </div>
  )

  const passoDigital = (
    <div className="ovs-form">
      <fieldset className="ovs-grupo">
        <legend>{T.digital.plano}</legend>
        <div className="ovs-opcoes ovs-opcoes-3">
          {planosCasamento.map((p) => (
            <button key={p.id} type="button" className="ovs-opcao" aria-pressed={planoId === p.id} onClick={() => setPlanoId(p.id)}>
              <span className="ovs-opcao-t">{p.nome}</span>
              <span className="ovs-opcao-d">{p.descricao}</span>
              <span className="ovs-opcao-p">{euros(p.preco * 100)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="ovs-grupo">
        <legend>{T.digital.musica}</legend>
        <p className="ovs-grupo-ajuda">{T.digital.semCusto}</p>
        <div className="ovs-escolhas" role="radiogroup" aria-label={T.digital.musica}>
          {(Object.keys(T.digital.tipos) as TipoMusica[]).map((t) => (
            <label key={t} className="ovs-chip">
              <input type="radio" name="cv-tipo-musica" checked={tipoMusica === t} onChange={() => setTipoMusica(t)} />
              {T.digital.tipos[t]}
            </label>
          ))}
        </div>

        {tipoMusica === "biblioteca" ? (
          <div className="ovs-faixas" role="radiogroup" aria-label={T.digital.biblioteca}>
            {musicas.map((m) => (
              <label key={m.id} className="ovs-faixa">
                <input type="radio" name="cv-faixa" checked={faixa === m.id} onChange={() => setFaixa(m.id)} />
                <span>
                  <b>{m.nome}</b>
                  <small>
                    {m.ambiente}
                    {m.src ? null : ` · ${T.digital.emBreve}`}
                  </small>
                </span>
                {m.src ? <audio controls preload="none" src={m.src} aria-label={`${T.digital.ouvir}: ${m.nome}`} /> : null}
              </label>
            ))}
          </div>
        ) : null}

        {tipoMusica === "propria" ? (
          <div className="ovs-form">
            <div className="ovs-campo">
              <label htmlFor="cv-ficheiro">{T.digital.carregar}</label>
              <input
                id="cv-ficheiro"
                type="file"
                accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/*"
                onChange={escolherFicheiro}
                aria-describedby="cv-ficheiro-ajuda"
                aria-invalid={ficheiro?.erro ? true : undefined}
              />
              <small id="cv-ficheiro-ajuda" className={ficheiro?.erro ? "ovs-erro" : undefined}>
                {ficheiro?.erro ?? T.digital.formatos(musicaPropriaMaxMB)}
              </small>
            </div>
            <label className="ovs-caixa">
              <input type="checkbox" checked={direitos} onChange={(e) => setDireitos(e.target.checked)} />
              <span>{T.digital.direitos}</span>
            </label>
          </div>
        ) : null}

        {tipoMusica !== "nenhuma" ? (
          <label className="ovs-caixa">
            <input type="checkbox" checked={tocarAoAbrir} onChange={(e) => setTocarAoAbrir(e.target.checked)} />
            <span>
              {T.digital.tocarAoAbrir}
              <small>{T.digital.tocarAjuda}</small>
            </span>
          </label>
        ) : null}
      </fieldset>
    </div>
  )

  const marcaObrigatorio = <span className="ovs-obrig"> ({T.obrigatorio})</span>

  const passoInfo = (
    <div className="ovs-form">
      <p className="ovs-grupo-ajuda">{T.info.ajuda}</p>
      <fieldset className="ovs-grupo">
        <legend>{T.info.nomes}</legend>
        <div className="ovs-campos">
          <div className="ovs-campo">
            <label htmlFor="cv-nome1">
              {T.info.nome1}
              {marcaObrigatorio}
            </label>
            <input {...campo("nome1")} autoComplete="given-name" required />
          </div>
          <div className="ovs-campo">
            <label htmlFor="cv-nome2">
              {T.info.nome2}
              {marcaObrigatorio}
            </label>
            <input {...campo("nome2")} required />
          </div>
        </div>
      </fieldset>
      <fieldset className="ovs-grupo">
        <legend>{T.info.quando}</legend>
        <div className="ovs-campos">
          <div className="ovs-campo">
            <label htmlFor="cv-data">
              {T.info.data}
              {marcaObrigatorio}
            </label>
            <input {...campo("data")} type="date" required />
          </div>
          <div className="ovs-campo">
            <label htmlFor="cv-hora">
              {T.info.hora}
              {marcaObrigatorio}
            </label>
            <input {...campo("hora")} type="time" required />
          </div>
        </div>
      </fieldset>
      <fieldset className="ovs-grupo">
        <legend>{T.info.cerimonia}</legend>
        <div className="ovs-campos">
          <div className="ovs-campo">
            <label htmlFor="cv-cerimoniaLocal">
              {T.info.local}
              {marcaObrigatorio}
            </label>
            <input {...campo("cerimoniaLocal")} required />
          </div>
          <div className="ovs-campo">
            <label htmlFor="cv-cerimoniaMorada">{T.info.morada}</label>
            <input {...campo("cerimoniaMorada")} />
          </div>
        </div>
      </fieldset>
      <fieldset className="ovs-grupo">
        <legend>{T.info.copo}</legend>
        <div className="ovs-campos">
          <div className="ovs-campo">
            <label htmlFor="cv-copoLocal">{T.info.local}</label>
            <input {...campo("copoLocal")} />
          </div>
          <div className="ovs-campo">
            <label htmlFor="cv-copoMorada">{T.info.morada}</label>
            <input {...campo("copoMorada")} />
          </div>
        </div>
      </fieldset>
      <fieldset className="ovs-grupo">
        <legend>{T.info.texto}</legend>
        <div className="ovs-campo">
          <label htmlFor="cv-texto" className="ovs-sr">
            {T.info.texto}
          </label>
          <textarea {...campo("texto")} rows={4} aria-describedby="cv-texto-ajuda" />
          <small id="cv-texto-ajuda">{T.info.textoAjuda}</small>
        </div>
      </fieldset>
      <fieldset className="ovs-grupo">
        <legend>{T.info.rsvp}</legend>
        <div className="ovs-campos">
          <div className="ovs-campo">
            <label htmlFor="cv-rsvpData">{T.info.rsvpData}</label>
            <input {...campo("rsvpData")} type="date" />
          </div>
          <div className="ovs-campo">
            <label htmlFor="cv-rsvpContacto">{T.info.rsvpContacto}</label>
            <input {...campo("rsvpContacto")} aria-describedby="cv-rsvp-ajuda" />
            <small id="cv-rsvp-ajuda">{T.info.rsvpContactoAjuda}</small>
          </div>
        </div>
      </fieldset>
      {formato === "digital" ? (
        <fieldset className="ovs-grupo">
          <legend>{T.info.digitalExtra}</legend>
          <div className="ovs-campo">
            <label htmlFor="cv-programa">{T.info.programa}</label>
            <textarea {...campo("programa")} rows={4} aria-describedby="cv-programa-ajuda" />
            <small id="cv-programa-ajuda">{T.info.programaAjuda}</small>
          </div>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="cv-dress">{T.info.dress}</label>
              <input {...campo("dress")} />
            </div>
            <div className="ovs-campo">
              <label htmlFor="cv-alojamento">{T.info.alojamento}</label>
              <input {...campo("alojamento")} />
            </div>
          </div>
          <p className="ovs-grupo-ajuda">{T.info.fotos}</p>
        </fieldset>
      ) : null}
    </div>
  )

  const passoResumo = (
    <div className="ovs-form">
      <dl className="ovs-conta-l">
        {linhasResumo().map(([a, b]) => (
          <div key={a}>
            <dt>{a}</dt>
            <dd>{b}</dd>
          </div>
        ))}
        <div>
          <dt>{T.resumo.casamento}</dt>
          <dd>
            {info.nome1} &amp; {info.nome2}
            {info.data ? ` · ${new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(info.data + "T12:00:00Z"))}` : null}
            {info.hora ? ` · ${info.hora.replace(":", "h")}` : null}
            {info.cerimoniaLocal ? ` · ${info.cerimoniaLocal}` : null}
          </dd>
        </div>
      </dl>
      {total != null ? (
        <p className="ovs-total">
          <span>{T.resumo.total}</span>
          <b>{euros(total)}</b>
        </p>
      ) : null}
      <div className="ovs-actions">
        <button type="button" className="ovs-btn ovs-btn-dark" disabled aria-describedby="cv-pagar-nota">
          {T.resumo.pagar}
        </button>
        <a className="ovs-btn ovs-btn-line" href={mailto()}>
          {T.resumo.enviarEmail}
        </a>
      </div>
      <p id="cv-pagar-nota" className="ovs-grupo-ajuda">
        {T.resumo.pagarEmBreve}
      </p>
    </div>
  )

  const conteudo = [passoFormato, passoModelo, formato === "impresso" ? passoImpresso : passoDigital, passoInfo, passoResumo][passo]
  const titulos = [T.formato.h, T.modelo.h, formato === "impresso" ? T.impresso.h : T.digital.h, T.info.h, T.resumo.h]

  return (
    <div className="ovs-wrap ovs-criar">
      <div className="ovs-criar-main">
        <nav aria-label={T.passosLabel}>
          <ol className="ovs-passos">
            {T.passos.map((nome, i) => (
              <li key={nome}>
                <button
                  type="button"
                  className="ovs-passo"
                  aria-current={i === passo ? "step" : undefined}
                  data-feito={i !== passo && i <= maxPasso ? "" : undefined}
                  disabled={i > maxPasso}
                  onClick={() => irPara(i)}
                >
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {nome}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <section aria-labelledby="cv-titulo">
          <p className="ovs-kicker">
            <span className="ovs-kicker-n">( {String(passo + 1).padStart(2, "0")} )</span>
            <span>{T.passoN(passo + 1, totalPassos)}</span>
          </p>
          <h2 id="cv-titulo" ref={tituloRef} tabIndex={-1} className="ovs-criar-h">
            {titulos[passo]}
          </h2>
          {conteudo}
          <p className="ovs-erro" role="alert">
            {erro}
          </p>
          {passo < totalPassos - 1 && (total != null || conta) ? (
            <p className="ovs-total ovs-total-movel" aria-hidden="true">
              <span>{total != null ? T.resumo.total : T.resumo.subtotal}</span>
              <b>{euros(total ?? conta!.subtotalCentimos)}</b>
            </p>
          ) : null}
          <div className="ovs-criar-nav">
            {passo > 0 ? (
              <button type="button" className="ovs-btn ovs-btn-line" onClick={() => irPara(passo - 1)}>
                {T.voltar}
              </button>
            ) : (
              <span />
            )}
            {passo < totalPassos - 1 ? (
              <button type="button" className="ovs-btn ovs-btn-dark" onClick={continuar}>
                {T.continuar}
              </button>
            ) : null}
          </div>
        </section>
      </div>

      <aside className="ovs-criar-aside" aria-label={T.resumo.aside}>
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{T.resumo.aside}</span>
        </p>
        {modelo ? (
          <div className="ovs-opcao-art ovs-aside-art" style={{ "--t1": modelo.cores.fundo, "--t2": modelo.cores.moldura } as CSSProperties}>
            <InviteMock modelo={modelo} />
          </div>
        ) : null}
        {formato ? (
          <dl className="ovs-conta-l">
            {linhasResumo().map(([a, b]) => (
              <div key={a}>
                <dt>{a}</dt>
                <dd>{b}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="ovs-grupo-ajuda">{T.resumo.vazio}</p>
        )}
        {total != null ? (
          <p className="ovs-total" aria-live="polite">
            <span>{T.resumo.total}</span>
            <b>{euros(total)}</b>
          </p>
        ) : null}
      </aside>
    </div>
  )
}
