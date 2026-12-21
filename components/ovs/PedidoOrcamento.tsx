"use client"

// Formulário de pedido de orçamento. Sem back-end por agora: valida e abre o email
// já escrito para ola@veuealianca.pt. Mais tarde passa a gravar o pedido.
import * as React from "react"
import Link from "next/link"
import { pt } from "@/content/pt"
import { modelos } from "@/data/modelos"

const T = pt.site.paginas.orcamento
const C = T.campos

type Formato = keyof typeof C.formatos
type Dados = { nomes: string; email: string; telemovel: string; data: string; local: string; modelo: string; quantidade: string; notas: string }

const vazio: Dados = { nomes: "", email: "", telemovel: "", data: "", local: "", modelo: "", quantidade: "", notas: "" }
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())

export default function PedidoOrcamento() {
  const [d, setD] = React.useState<Dados>(vazio)
  const [formato, setFormato] = React.useState<Formato>("impresso")
  const [rgpd, setRgpd] = React.useState(false)
  const [tentou, setTentou] = React.useState(false)
  const [pronto, setPronto] = React.useState(false)

  React.useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("modelo")
    if (m && modelos.some((x) => x.slug === m)) setD((v) => ({ ...v, modelo: m }))
  }, [])

  const falta = { nomes: !d.nomes.trim(), email: !emailOk(d.email), rgpd: !rgpd }
  const invalido = falta.nomes || falta.email || falta.rgpd

  const campo = (k: keyof Dados) => ({
    id: "orc-" + k,
    name: k,
    value: d[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setD((v) => ({ ...v, [k]: e.target.value })),
  })

  const nomeModelo = (slug: string) =>
    slug === "medida" ? C.modeloMedida : modelos.find((m) => m.slug === slug)?.nome ?? C.modeloNaoSei

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    setTentou(true)
    if (invalido) return
    const linhas = [
      `${T.emailAbertura}\n`,
      `${C.nomes}: ${d.nomes.trim()}`,
      `${C.email}: ${d.email.trim()}`,
      d.telemovel.trim() && `${C.telemovel}: ${d.telemovel.trim()}`,
      d.data && `${C.data}: ${d.data}`,
      d.local.trim() && `${C.local}: ${d.local.trim()}`,
      `${C.formato}: ${C.formatos[formato]}`,
      `${C.modelo}: ${nomeModelo(d.modelo)}`,
      d.quantidade && `${C.quantidade}: ${d.quantidade}`,
      d.notas.trim() && `\n${C.notas}:\n${d.notas.trim()}`,
      `\n${T.emailFecho(d.nomes.trim())}`,
    ].filter(Boolean)
    window.location.href = `mailto:${pt.marca.email}?subject=${encodeURIComponent(T.assunto(d.nomes.trim()))}&body=${encodeURIComponent(linhas.join("\n"))}`
    setPronto(true)
  }

  const obrig = <span className="ovs-obrig"> ({T.obrigatorio})</span>
  const erro = tentou && invalido ? (falta.email && d.email.trim() ? T.emailInvalido : T.erro) : ""

  return (
    <div className="ovs-wrap ovs-criar">
      <form className="ovs-criar-main ovs-form" onSubmit={enviar} noValidate>
        <fieldset className="ovs-grupo">
          <legend>{C.contacto}</legend>
          <div className="ovs-campo">
            <label htmlFor="orc-nomes">
              {C.nomes}
              {obrig}
            </label>
            <input {...campo("nomes")} autoComplete="name" required aria-invalid={tentou && falta.nomes ? true : undefined} />
          </div>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="orc-email">
                {C.email}
                {obrig}
              </label>
              <input {...campo("email")} type="email" autoComplete="email" required aria-invalid={tentou && falta.email ? true : undefined} />
            </div>
            <div className="ovs-campo">
              <label htmlFor="orc-telemovel">{C.telemovel}</label>
              <input {...campo("telemovel")} type="tel" autoComplete="tel" />
            </div>
          </div>
        </fieldset>

        <fieldset className="ovs-grupo">
          <legend>{C.casamento}</legend>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="orc-data">{C.data}</label>
              <input {...campo("data")} type="date" />
            </div>
            <div className="ovs-campo">
              <label htmlFor="orc-local">{C.local}</label>
              <input {...campo("local")} autoComplete="address-level2" />
            </div>
          </div>
        </fieldset>

        <fieldset className="ovs-grupo">
          <legend>{C.formato}</legend>
          <div className="ovs-escolhas" role="radiogroup" aria-label={C.formato}>
            {(Object.keys(C.formatos) as Formato[]).map((f) => (
              <label key={f} className="ovs-chip">
                <input type="radio" name="orc-formato" checked={formato === f} onChange={() => setFormato(f)} />
                {C.formatos[f]}
              </label>
            ))}
          </div>
          <div className="ovs-campos">
            <div className="ovs-campo">
              <label htmlFor="orc-modelo">{C.modelo}</label>
              <select {...campo("modelo")}>
                <option value="">{C.modeloNaoSei}</option>
                {modelos.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.nome}
                  </option>
                ))}
                <option value="medida">{C.modeloMedida}</option>
              </select>
            </div>
            <div className="ovs-campo">
              <label htmlFor="orc-quantidade">{C.quantidade}</label>
              <input {...campo("quantidade")} type="number" inputMode="numeric" min={1} step={1} />
            </div>
          </div>
          <div className="ovs-campo">
            <label htmlFor="orc-notas">{C.notas}</label>
            <textarea {...campo("notas")} rows={5} aria-describedby="orc-notas-ajuda" />
            <small id="orc-notas-ajuda">{C.notasAjuda}</small>
          </div>
        </fieldset>

        <label className="ovs-caixa">
          <input type="checkbox" checked={rgpd} onChange={(e) => setRgpd(e.target.checked)} aria-invalid={tentou && falta.rgpd ? true : undefined} />
          <span>
            {C.rgpd}
            {obrig}
            <small>
              <Link href="/privacidade">{C.privacidade}</Link>
            </small>
          </span>
        </label>

        <p className="ovs-erro" role="alert">
          {erro}
        </p>
        {pronto && !invalido ? (
          <p className="ovs-aviso" role="status">
            {T.pronto} <a href={"mailto:" + pt.marca.email}>{pt.marca.email}</a>.
          </p>
        ) : null}
        <div className="ovs-actions">
          <button type="submit" className="ovs-btn ovs-btn-dark">
            {T.enviar}
          </button>
        </div>
      </form>

      <aside className="ovs-criar-aside" aria-label={T.aside.h}>
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{T.kicker}</span>
        </p>
        <p className="ovs-grupo-ajuda">{T.aside.prazo}</p>
        <h2 className="ovs-opcao-t">{T.aside.h}</h2>
        <p className="ovs-grupo-ajuda">{T.aside.texto}</p>
        <Link className="ovs-btn ovs-btn-line" href="/criar">
          {T.aside.botao}
        </Link>
        <p className="ovs-grupo-ajuda">
          {T.aside.email} <a href={"mailto:" + pt.marca.email}>{pt.marca.email}</a>.
        </p>
      </aside>
    </div>
  )
}
