"use client"

// Fluxo para criar: primeiro o formato. "Site do casamento" segue para o editor do site
// (CriarSite + EditorSite). "Convites em papel" segue aqui: modelo → quantidade e portes →
// personalizar (informações, cores e letras, com o convite a mudar ao vivo) → resumo.
// A pré-visualização abre por cima da página (ConvitePrevia); nada sai do /criar.
// Ainda não grava no servidor: o rascunho fica no browser e o pedido segue por email
// até haver back-end e pagamentos.
import * as React from "react"
import type { CSSProperties } from "react"
import { pt } from "@/content/pt"
import { temFormato as modeloTemFormato, type Modelo } from "@/data/modelos"
import { todosOsModelos, useModelos } from "@/lib/modelos-admin"
import { getEstilo, estilos } from "@/data/estilos"
import { origemEnvio, zonaDoCodigoPostal } from "@/data/portes"
import { planosCasamento } from "@/data/planos"
import { calcularImpresso, euros } from "@/lib/impresso"
import { InviteMock } from "@/components/ovs/InviteMock"
import ConvitePrevia from "@/components/ovs/ConvitePrevia"
import CriarSite from "@/components/ovs/CriarSite"
import EscolhaLetra from "@/components/ovs/EscolhaLetra"
import { coresDestaque, letras, letrasTexto, letrasTitulos } from "@/data/personalizar"
import { letraNomes, letraTexto, letraTitulos, nomeLetra } from "@/data/fontes"
import {
  comExemplo,
  estiloConvite,
  infoVazia,
  personalizacaoInicial,
  type InfoConvite,
  type Personalizacao,
} from "@/lib/convite"

const T = pt.site.paginas.criar
const P = T.personalizar

type Formato = "digital" | "impresso"

type Info = InfoConvite

/** Chave do rascunho no browser (localStorage). Mudar o sufixo se o formato dos dados mudar. */
const CHAVE_RASCUNHO = "va-criar-rascunho-v1"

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
  const modelos = useModelos()
  const [passo, setPasso] = React.useState(0)
  const [maxPasso, setMaxPasso] = React.useState(0)
  const [tentou, setTentou] = React.useState(false)
  const [formato, setFormato] = React.useState<Formato>()
  const [slug, setSlug] = React.useState<string>()
  const [quantidade, setQuantidade] = React.useState("100")
  const [cp, setCp] = React.useState("")
  const [info, setInfo] = React.useState<Info>(infoVazia)
  const [pers, setPers] = React.useState<Personalizacao>(personalizacaoInicial)
  // pré-visualização aberta: com o modelo escolhido ("atual") ou com o exemplo de outro modelo
  const [previa, setPrevia] = React.useState<{ slug: string; exemplo: boolean }>()
  // só se grava o rascunho depois de o ler (senão o estado vazio inicial apagava-o)
  const [pronto, setPronto] = React.useState(false)
  const tituloRef = React.useRef<HTMLHeadingElement>(null)
  const primeiraVez = React.useRef(true)

  // ?modelo=slug e ?formato=impresso vindos da página de um modelo ou de um link
  React.useEffect(() => {
    // 1) rascunho guardado neste browser
    let rPasso = 0
    let rMax = 0
    // inclui os modelos publicados no admin, que o useModelos ainda não trouxe
    const modelos = todosOsModelos()
    try {
      const r = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO) ?? "null")
      if (r && typeof r === "object") {
        if (r.formato === "digital" || r.formato === "impresso") setFormato(r.formato)
        if (typeof r.slug === "string" && modelos.some((m) => m.slug === r.slug)) setSlug(r.slug)
        if (typeof r.quantidade === "string") setQuantidade(r.quantidade)
        if (typeof r.cp === "string") setCp(r.cp)
        if (r.info && typeof r.info === "object") setInfo({ ...infoVazia, ...r.info })
        if (r.pers && typeof r.pers === "object")
          setPers({ ...personalizacaoInicial, ...r.pers, seccoes: { ...personalizacaoInicial.seccoes, ...r.pers.seccoes } })
        rMax = Math.min(Number(r.maxPasso) || 0, totalPassos - 1)
        rPasso = Math.min(Number(r.passo) || 0, rMax)
      }
    } catch {
      // rascunho estragado: ignora-se
    }
    setPronto(true)
    // 2) o link (?formato, ?modelo, ?plano) tem prioridade sobre o rascunho;
    //    o site do casamento lê ?modelo e ?plano no CriarSite
    const q = new URLSearchParams(window.location.search)
    const p = planosCasamento.find((x) => x.id === q.get("plano"))
    const f = p ? "digital" : q.get("formato")
    const m = q.get("modelo")
    const temFormato = f === "digital" || f === "impresso"
    // o modelo só conta se existir no formato escolhido
    const temModelo = f === "impresso" && !!m && modelos.some((x) => x.slug === m && modeloTemFormato(x, f))
    if (temFormato) setFormato(f)
    if (temModelo) setSlug(m)
    // salta os passos que já vêm escolhidos no link
    const inicio = temFormato ? (temModelo ? 2 : 1) : 0
    setPasso(temFormato ? inicio : rPasso)
    setMaxPasso(Math.max(inicio, rMax))
  }, [])

  // guarda o rascunho a cada mudança (a fotografia não: fica só enquanto a página está aberta)
  React.useEffect(() => {
    if (!pronto) return
    const r = { formato, slug, quantidade, cp, info, pers, passo, maxPasso }
    try {
      localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(r))
    } catch {
      // sem espaço ou modo privado: o editor continua a funcionar
    }
  }, [pronto, formato, slug, quantidade, cp, info, pers, passo, maxPasso])

  const recomecar = () => {
    if (!window.confirm(T.rascunho.confirmarRecomecar)) return
    localStorage.removeItem(CHAVE_RASCUNHO)
    setFormato(undefined)
    setSlug(undefined)
    setQuantidade("100")
    setCp("")
    setInfo(infoVazia)
    setPers(personalizacaoInicial)
    setMaxPasso(0)
    irPara(0)
  }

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

  // cada formato mostra só os seus modelos; se o modelo escolhido não existe no novo formato, limpa-se
  const modelosDoFormato = formato ? modelos.filter((m) => modeloTemFormato(m, formato)) : modelos
  React.useEffect(() => {
    if (formato && slug && !modelos.some((m) => m.slug === slug && modeloTemFormato(m, formato))) setSlug(undefined)
  }, [formato, slug, modelos])
  const modelo = modelos.find((m) => m.slug === slug)
  const q = Number.parseInt(quantidade, 10)
  const conta = formato === "impresso" && modelo ? calcularImpresso(modelo.categoria, q, cp) : undefined
  const minimo = modelo ? getEstilo(modelo.categoria).escaloes[0].desde : estilos[0].escaloes[0].desde
  const cpValido = !!zonaDoCodigoPostal(cp)

  const total = formato === "impresso" ? conta?.totalCentimos : undefined

  // erros de cada passo (só aparecem depois de tentar continuar)
  const erroPasso = (n: number): string | undefined => {
    if (n === 0 && !formato) return T.formato.erro
    if (n === 1 && !modelo) return T.modelo.erro
    if (n === 2 && formato === "impresso") {
      if (!conta) return T.impresso.abaixo(minimo)
      if (!cpValido) return T.impresso.cpInvalido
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
    if (modelo && maxPasso >= 3) {
      l.push([T.resumo.cor, P.cores[pers.cor]])
      l.push([T.resumo.letra, nomeLetra(letraNomes(pers.letra), P.letras)])
      l.push([T.resumo.letraTitulos, nomeLetra(letraTitulos(pers.letraTitulos), P.letras)])
      l.push([T.resumo.letraTexto, nomeLetra(letraTexto(pers.letraTexto), P.letras)])
    }
    return l
  }

  const corpoEmail = () => {
    const linhas = [T.resumo.emailAbertura, "", ...linhasResumo().map(([a, b]) => `${a}: ${b}`)]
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
    linhas.push("", T.resumo.emailFecho([info.nome1, info.nome2].map((x) => x.trim()).filter(Boolean).join(" e ")))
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
      {modelosDoFormato.map((m) => (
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
          <button type="button" className="ovs-opcao-link" onClick={() => setPrevia({ slug: m.slug, exemplo: true })}>
            {T.modelo.ver}
            <span className="ovs-sr"> · {m.nome}</span>
          </button>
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

  const marcaObrigatorio = <span className="ovs-obrig"> ({T.obrigatorio})</span>

  const passoInfo = (
    <div className="ovs-form">
      <p className="ovs-grupo-ajuda">{T.info.ajuda}</p>
      <fieldset className="ovs-grupo">
        <legend>{P.cor}</legend>
        <p className="ovs-grupo-ajuda">{P.corAjuda}</p>
        <div className="ovs-cores" role="radiogroup" aria-label={P.cor}>
          {coresDestaque.map((c) => (
            <label
              key={c.id}
              className="ovs-cor"
              style={{ "--c1": c.moldura ?? modelo?.cores.moldura, "--c2": c.nome ?? modelo?.cores.nome } as CSSProperties}
            >
              <input type="radio" name="cv-cor" checked={pers.cor === c.id} onChange={() => setPers((x) => ({ ...x, cor: c.id }))} />
              <i aria-hidden="true" />
              {P.cores[c.id]}
            </label>
          ))}
        </div>
      </fieldset>
      <EscolhaLetra
        legenda={P.letra}
        nome="cv-letra"
        lista={letras}
        valor={pers.letra}
        nomes={P.letras}
        onMudar={(id) => setPers((x) => ({ ...x, letra: id }))}
      />
      <EscolhaLetra
        legenda={P.letraTitulos}
        ajuda={P.letraTitulosAjuda}
        nome="cv-letra-titulos"
        lista={letrasTitulos}
        valor={pers.letraTitulos}
        nomes={P.letras}
        onMudar={(id) => setPers((x) => ({ ...x, letraTitulos: id }))}
      />
      <EscolhaLetra
        legenda={P.letraTexto}
        ajuda={P.letraTextoAjuda}
        nome="cv-letra-texto"
        lista={letrasTexto}
        valor={pers.letraTexto}
        nomes={P.letras}
        onMudar={(id) => setPers((x) => ({ ...x, letraTexto: id }))}
      />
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

  const estiloAtivo = modelo ? estiloConvite(modelo, pers) : undefined
  const previaModelo = previa ? modelos.find((m) => m.slug === previa.slug) : undefined
  const fecharPrevia = React.useCallback(() => setPrevia(undefined), [])

  const conteudo = [passoFormato, passoModelo, passoImpresso, passoInfo, passoResumo][passo]
  const titulos = [T.formato.h, T.modelo.h, T.impresso.h, T.info.h, T.resumo.h]

  // o site do casamento tem o seu próprio caminho: começar e editor por partes
  if (formato === "digital" && passo > 0) return <CriarSite onOutroFormato={() => irPara(0)} />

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
          <>
            <div className="ovs-opcao-art ovs-aside-art" style={{ "--t1": modelo.cores.fundo, "--t2": modelo.cores.moldura } as CSSProperties}>
              <InviteMock modelo={modelo} dados={comExemplo(info, modelo)} estilo={estiloAtivo} />
            </div>
            <button type="button" className="ovs-btn ovs-btn-dark ovs-aside-previa" onClick={() => setPrevia({ slug: modelo.slug, exemplo: false })}>
              {T.previa.abrir}
            </button>
          </>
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
        {formato ? (
          <p className="ovs-rascunho">
            <span>{T.rascunho.guardado}</span>
            <button type="button" onClick={recomecar}>
              {T.rascunho.recomecar}
            </button>
          </p>
        ) : null}
      </aside>

      {previaModelo ? (
        <ConvitePrevia
          modelo={previaModelo}
          info={previa?.exemplo ? infoVazia : info}
          pers={previa?.exemplo ? personalizacaoInicial : pers}
          formato="impresso"
          onFechar={fecharPrevia}
        />
      ) : null}
    </div>
  )
}
