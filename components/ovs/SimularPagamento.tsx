"use client"

// Simulação do pagamento no fim do editor (só com `npm run dev`): cria a conta (email e palavra-passe),
// "paga" sem pedir dados nenhuns e publica o site neste browser. Depois o painel (/painel) e os links
// pessoais (/c/<codigo>) funcionam com este site. Ver lib/simulacao.ts.
import * as React from "react"
import Link from "next/link"
import { simulacao as SIM } from "@/content/pt"
import { gravarSimulacao, mudarSimulacao, useSimulacao } from "@/lib/simulacao"
import type { Site } from "@/lib/site"

const T = SIM.publicar
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())
type Forma = keyof typeof T.formas

export default function SimularPagamento({ site, valor, pode }: { site: Site; valor: string; pode: boolean }) {
  const sim = useSimulacao()
  const [aberto, setAberto] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [pass, setPass] = React.useState("")
  const [forma, setForma] = React.useState<Forma>("mbway")
  const [erro, setErro] = React.useState<"" | "email" | "pass">("")
  const [feito, setFeito] = React.useState<"" | "publicado" | "atualizado">("")
  const id = React.useId()

  const mesmoSite = sim && sim.site.endereco === site.endereco

  if (feito === "publicado")
    return (
      <div className="sp-feito" role="status">
        <h3>{T.feitoH}</h3>
        <p>{T.feitoTexto}</p>
        <Link className="ovs-btn ovs-btn-dark" href="/painel">
          {T.irPainel}
        </Link>
      </div>
    )

  if (mesmoSite)
    return (
      <div className="sp-feito">
        <p>{T.jaPublicado}</p>
        <div className="ovs-actions">
          <button
            type="button"
            className="ovs-btn ovs-btn-line"
            onClick={() => {
              mudarSimulacao((s) => ({ ...s, site }))
              setFeito("atualizado")
            }}
          >
            {T.atualizar}
          </button>
          <Link className="ovs-btn ovs-btn-dark" href="/painel">
            {T.irPainel}
          </Link>
        </div>
        {feito === "atualizado" ? (
          <p className="ovs-grupo-ajuda" role="status">
            {T.atualizado}
          </p>
        ) : null}
      </div>
    )

  if (!aberto)
    return (
      <button type="button" className="ovs-btn ovs-btn-dark" disabled={!pode} onClick={() => setAberto(true)}>
        {T.botao}
      </button>
    )

  const pagar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!emailOk(email)) return setErro("email")
    if (pass.length < 8) return setErro("pass")
    const agora = new Date().toISOString()
    // a palavra-passe não se guarda: na simulação basta o email certo e 8 caracteres
    gravarSimulacao({ conta: { email: email.trim().toLowerCase(), criada: agora }, sessao: true, site, plano: site.plano, pago: agora, convidados: [] })
    setFeito("publicado")
  }

  return (
    <form className="sp-form" onSubmit={pagar} noValidate>
      <h3>{T.h}</h3>
      <p className="ovs-grupo-ajuda">{T.texto}</p>
      <div className="ovs-campo">
        <label htmlFor={id + "e"}>{T.email}</label>
        <input id={id + "e"} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={erro === "email" || undefined} />
      </div>
      <div className="ovs-campo">
        <label htmlFor={id + "p"}>{T.pass}</label>
        <input
          id={id + "p"}
          type="password"
          autoComplete="new-password"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          aria-invalid={erro === "pass" || undefined}
          aria-describedby={id + "pa"}
        />
        <p id={id + "pa"} className="ovs-grupo-ajuda">
          {T.passAjuda}
        </p>
      </div>
      <fieldset className="sp-formas">
        <legend>{T.pagamento}</legend>
        {(Object.keys(T.formas) as Forma[]).map((f) => (
          <label key={f} data-on={forma === f ? "" : undefined}>
            <input type="radio" name={id + "f"} checked={forma === f} onChange={() => setForma(f)} />
            {T.formas[f]}
          </label>
        ))}
      </fieldset>
      {erro ? (
        <p className="ovs-erro" role="alert">
          {erro === "email" ? T.erroEmail : T.erroPass}
        </p>
      ) : null}
      <div className="ovs-actions">
        <button type="submit" className="ovs-btn ovs-btn-dark">
          {T.confirmar(valor)}
        </button>
        <button type="button" className="ovs-btn ovs-btn-line" onClick={() => setAberto(false)}>
          {T.cancelar}
        </button>
      </div>
      <p className="ovs-grupo-ajuda">{SIM.aviso}</p>
    </form>
  )
}
