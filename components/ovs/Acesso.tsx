"use client"

// Formulários de acesso à conta (entrar e recuperar a palavra-passe).
// Ainda sem back-end: validam e explicam que o acesso fica disponível em breve.
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { pt, simulacao as SIM } from "@/content/pt"
import { lerSimulacao, mudarSimulacao, simulacaoAtiva } from "@/lib/simulacao"

const E = pt.site.paginas.entrar
const R = pt.site.paginas.recuperar
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())

export function FormEntrar() {
  const [email, setEmail] = React.useState("")
  const [pass, setPass] = React.useState("")
  const [ver, setVer] = React.useState(false)
  const [estado, setEstado] = React.useState<"" | "erro" | "email" | "breve" | "errado" | "semConta">("")
  const router = useRouter()

  const submeter = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !pass) return setEstado("erro")
    if (!emailOk(email)) return setEstado("email")
    if (!simulacaoAtiva) return setEstado("breve")
    // simulação (lib/simulacao.ts): a conta criada ao publicar; a palavra-passe não se guarda, basta ter 8 caracteres
    const sim = lerSimulacao()
    if (!sim) return setEstado("semConta")
    if (sim.conta.email !== email.trim().toLowerCase() || pass.length < 8) return setEstado("errado")
    mudarSimulacao((s) => ({ ...s, sessao: true }))
    router.push("/painel")
  }

  return (
    <div className="ovs-wrap ovs-auth">
      <form className="ovs-bloco ovs-form" onSubmit={submeter} noValidate>
        <div className="ovs-campo">
          <label htmlFor="ent-email">{E.email}</label>
          <input
            id="ent-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={(estado === "erro" && !email.trim()) || estado === "email" ? true : undefined}
          />
        </div>
        <div className="ovs-campo">
          <label htmlFor="ent-pass">{E.palavraPasse}</label>
          <div className="ovs-pass">
            <input
              id="ent-pass"
              type={ver ? "text" : "password"}
              autoComplete="current-password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              aria-invalid={estado === "erro" && !pass ? true : undefined}
            />
            <button type="button" className="ovs-pass-ver" onClick={() => setVer((v) => !v)} aria-pressed={ver}>
              {ver ? E.esconder : E.mostrar}
            </button>
          </div>
          <Link className="ovs-auth-link" href="/recuperar">
            {E.esqueci}
          </Link>
        </div>
        <p className="ovs-erro" role="alert">
          {estado === "erro" ? E.erro : estado === "email" ? E.emailInvalido : estado === "errado" ? SIM.entrar.errado : estado === "semConta" ? SIM.entrar.semConta : ""}
        </p>
        {estado === "breve" ? (
          <p className="ovs-aviso" role="status">
            {E.emBreve} <Link href="/painel">{E.verPainel}</Link>
          </p>
        ) : null}
        <button type="submit" className="ovs-btn ovs-btn-dark ovs-auth-btn">
          {E.entrar}
        </button>
      </form>
      <div className="ovs-bloco ovs-auth-sem">
        <h2 className="ovs-opcao-t">{E.semConta}</h2>
        <p className="ovs-grupo-ajuda">{E.semContaTexto}</p>
        <div className="ovs-actions">
          <Link className="ovs-btn ovs-btn-line" href="/criar">
            {E.criar}
          </Link>
          <Link className="ovs-btn ovs-btn-line" href="/painel">
            {E.verPainel}
          </Link>
        </div>
        {/* acesso da equipa; quando houver contas, só aparece a quem for admin */}
        <Link className="ovs-auth-link ovs-auth-admin" href="/admin">
          {E.admin}
        </Link>
      </div>
    </div>
  )
}

export function FormRecuperar() {
  const [email, setEmail] = React.useState("")
  const [estado, setEstado] = React.useState<"" | "erro" | "enviado">("")

  const submeter = (e: React.FormEvent) => {
    e.preventDefault()
    setEstado(emailOk(email) ? "enviado" : "erro")
  }

  return (
    <div className="ovs-wrap ovs-auth">
      <form className="ovs-bloco ovs-form" onSubmit={submeter} noValidate>
        <div className="ovs-campo">
          <label htmlFor="rec-email">{R.email}</label>
          <input id="rec-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={estado === "erro" ? true : undefined} />
        </div>
        <p className="ovs-erro" role="alert">
          {estado === "erro" ? R.erro : ""}
        </p>
        {estado === "enviado" ? (
          <p className="ovs-aviso" role="status">
            {R.enviado(email.trim())}
          </p>
        ) : null}
        <button type="submit" className="ovs-btn ovs-btn-dark ovs-auth-btn">
          {R.enviar}
        </button>
        <Link className="ovs-auth-link" href="/entrar">
          {R.voltar}
        </Link>
      </form>
    </div>
  )
}
