"use client"

// Simulação do site pago (só no computador do Francisco, com `npm run dev`; desligada no site público).
// Não há servidor: a conta, o site publicado, os convidados e as respostas ficam no localStorage deste browser.
// Um convidado que responde noutro separador aparece logo no painel (evento "storage").
// Quando houver back-end, estes tipos são a base das tabelas Guest e Rsvp.
import * as React from "react"
import type { MenuId } from "@/data/personalizar"
import type { Site } from "@/lib/site"

/** Só em desenvolvimento: no site público não há pagamento a fingir. */
export const simulacaoAtiva = process.env.NODE_ENV !== "production"

export const CHAVE_SIMULACAO = "va-simulacao-v1"

export type Resposta = {
  vem: boolean
  pessoas: number
  menu?: MenuId
  alergias: string
  musica: string
  mensagem: string
  /** Na carta de resposta: quem responde, se vem a dois e as crianças. */
  estado?: "solteiro" | "casado"
  nome?: string
  conjuge?: string
  criancas?: { nome: string; idade: string }[]
  /** ISO, quando respondeu. */
  em: string
}

export type Convidado = {
  codigo: string
  nome: string
  lugares: number
  telefone: string
  enviado?: string
  aberto?: string
  resposta?: Resposta
}

export type Simulacao = {
  conta: { email: string; criada: string }
  sessao: boolean
  /** O site como estava quando se pagou (as edições seguintes no /criar atualizam-no). */
  site: Site
  plano: string
  pago: string
  convidados: Convidado[]
}

export const lerSimulacao = (): Simulacao | null => {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SIMULACAO) ?? "null")
    return s && s.conta && s.site && Array.isArray(s.convidados) ? (s as Simulacao) : null
  } catch {
    return null
  }
}

export const gravarSimulacao = (s: Simulacao | null) => {
  if (s) localStorage.setItem(CHAVE_SIMULACAO, JSON.stringify(s))
  else localStorage.removeItem(CHAVE_SIMULACAO)
  // o evento "storage" só chega aos outros separadores; este também precisa de saber
  window.dispatchEvent(new Event("va-simulacao"))
}

export const mudarSimulacao = (f: (s: Simulacao) => Simulacao) => {
  const s = lerSimulacao()
  if (s) gravarSimulacao(f(s))
}

/** A simulação, sempre atualizada (também quando muda noutro separador). `undefined` enquanto carrega. */
export function useSimulacao() {
  const [s, setS] = React.useState<Simulacao | null | undefined>(undefined)
  React.useEffect(() => {
    const ler = () => setS(lerSimulacao())
    ler()
    const noutro = (e: StorageEvent) => {
      if (e.key === CHAVE_SIMULACAO || e.key === null) ler()
    }
    window.addEventListener("storage", noutro)
    window.addEventListener("va-simulacao", ler)
    return () => {
      window.removeEventListener("storage", noutro)
      window.removeEventListener("va-simulacao", ler)
    }
  }, [])
  return s
}

/** Código do link pessoal: 6 letras e números, sem os que se confundem (0/O, 1/I/L). */
export const novoCodigo = (usados: string[]) => {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789"
  for (;;) {
    const c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => abc[n % abc.length]).join("")
    if (!usados.includes(c)) return c
  }
}

export type EstadoConvidado = "porEnviar" | "enviado" | "aberto" | "vem" | "naoVem"

export const estadoConvidado = (c: Convidado): EstadoConvidado =>
  c.resposta ? (c.resposta.vem ? "vem" : "naoVem") : c.aberto ? "aberto" : c.enviado ? "enviado" : "porEnviar"

export const contas = (cs: Convidado[]) => {
  const vem = cs.filter((c) => c.resposta?.vem)
  return {
    convidados: cs.length,
    lugares: cs.reduce((t, c) => t + c.lugares, 0),
    pessoas: vem.reduce((t, c) => t + (c.resposta?.pessoas ?? 0), 0),
    vem: vem.length,
    naoVem: cs.filter((c) => c.resposta && !c.resposta.vem).length,
    porResponder: cs.filter((c) => !c.resposta).length,
    porEnviar: cs.filter((c) => !c.enviado).length,
  }
}
