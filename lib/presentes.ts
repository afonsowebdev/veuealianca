// Presentes escolhidos pelos convidados (só front-end, até haver servidor).
// Cada escolha fica guardada neste aparelho, por site; quando houver back-end, passa a ser a tabela Gift/Reserva
// e a regra «um presente só pode ser escolhido uma vez» passa a ser verificada no servidor.
"use client"

import * as React from "react"

const CHAVE = "va-presentes-v1"
const CHAVE_APARELHO = "va-aparelho-v1"
/** Avisa as outras cópias do site na mesma página (por exemplo, o computador e o telemóvel do editor). */
const AVISO = "va-presentes"
const avisar = () => window.dispatchEvent(new Event(AVISO))

/** forma: «loja» = compram e levam no dia; «dinheiro» = transferem o valor aos noivos. */
export type FormaOferta = "loja" | "dinheiro"
export type Escolha = { nome: string; mensagem: string; forma: FormaOferta; quando: number; aparelho: string }
type Guardado = Record<string, Record<string, Escolha>>

const ler = (): Guardado => {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "{}")
    return v && typeof v === "object" ? v : {}
  } catch {
    return {}
  }
}

/** Um identificador ao acaso deste aparelho: só serve para o convidado poder anular a sua própria escolha. */
export function aparelho() {
  let a = localStorage.getItem(CHAVE_APARELHO)
  if (!a) {
    a = Math.random().toString(36).slice(2, 10)
    localStorage.setItem(CHAVE_APARELHO, a)
  }
  return a
}

/** As escolhas de um site (pelo endereço), com «escolher» e «anular». Atualiza-se noutras abas (evento storage). */
export function useEscolhas(site: string) {
  const [escolhas, setEscolhas] = React.useState<Record<string, Escolha>>({})
  const [eu, setEu] = React.useState("")
  React.useEffect(() => {
    setEu(aparelho())
    const atualizar = () => setEscolhas(ler()[site] ?? {})
    atualizar()
    const ouvir = (e: StorageEvent) => e.key === CHAVE && atualizar()
    window.addEventListener("storage", ouvir)
    window.addEventListener(AVISO, atualizar)
    return () => {
      window.removeEventListener("storage", ouvir)
      window.removeEventListener(AVISO, atualizar)
    }
  }, [site])

  const gravar = (f: (x: Record<string, Escolha>) => Record<string, Escolha>) => {
    const tudo = ler()
    const novo = f(tudo[site] ?? {})
    localStorage.setItem(CHAVE, JSON.stringify({ ...tudo, [site]: novo }))
    setEscolhas(novo)
    avisar()
  }
  /** Devolve false se outra pessoa o escolheu entretanto. */
  const escolher = (id: string, nome: string, forma: FormaOferta, mensagem = "") => {
    if (ler()[site]?.[id]) {
      setEscolhas(ler()[site] ?? {})
      return false
    }
    gravar((x) => ({
      ...x,
      [id]: { nome: nome.trim().slice(0, 60), mensagem: mensagem.trim().slice(0, 400), forma, quando: Date.now(), aparelho: eu || aparelho() },
    }))
    return true
  }
  const anular = (id: string) =>
    gravar((x) => {
      const resto = { ...x }
      delete resto[id]
      return resto
    })
  return { escolhas, eu, escolher, anular }
}

// Contribuições em dinheiro (lua de mel). O dinheiro vai diretamente para os noivos; aqui só fica o registo
// «quem, quanto e a mensagem», para os noivos saberem e agradecerem. Mesmo esquema: neste aparelho, até haver servidor.
const CHAVE_CONTRIB = "va-contribuicoes-v1"

export type Contribuicao = { id: string; item: string; valor: number; nome: string; mensagem: string; quando: number }
type GuardadoC = Record<string, Contribuicao[]>

const lerC = (): GuardadoC => {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CONTRIB) ?? "{}")
    return v && typeof v === "object" ? v : {}
  } catch {
    return {}
  }
}

export function useContribuicoes(site: string) {
  const [lista, setLista] = React.useState<Contribuicao[]>([])
  React.useEffect(() => {
    const atualizar = () => setLista(lerC()[site] ?? [])
    atualizar()
    const ouvir = (e: StorageEvent) => e.key === CHAVE_CONTRIB && atualizar()
    window.addEventListener("storage", ouvir)
    window.addEventListener(AVISO, atualizar)
    return () => {
      window.removeEventListener("storage", ouvir)
      window.removeEventListener(AVISO, atualizar)
    }
  }, [site])
  const registar = (c: Omit<Contribuicao, "id" | "quando">) => {
    const tudo = lerC()
    const nova: Contribuicao = {
      ...c,
      nome: c.nome.trim().slice(0, 60),
      mensagem: c.mensagem.trim().slice(0, 400),
      id: Math.random().toString(36).slice(2, 10),
      quando: Date.now(),
    }
    const l = [...(tudo[site] ?? []), nova]
    localStorage.setItem(CHAVE_CONTRIB, JSON.stringify({ ...tudo, [site]: l }))
    setLista(l)
    avisar()
  }
  return { contribuicoes: lista, registar }
}

/** «3 500 €» → 3500 (para a meta da lua de mel). */
export const valorNumero = (t: string) => {
  const n = Number(t.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."))
  return Number.isFinite(n) && n > 0 ? n : 0
}
