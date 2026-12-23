// Confirmações de presença (só front-end, até haver servidor).
// Regra: cada convidado (ou casal) confirma uma única vez. Depois de enviada, a resposta fica fechada;
// para mudar alguma coisa, falam com os noivos. Quando houver back-end, esta regra passa a ser verificada
// no servidor (uma Rsvp por convite e nomes únicos por casamento) e este ficheiro deixa de ser preciso.
"use client"

import * as React from "react"
import type { Resposta } from "@/lib/simulacao"
import { aparelho } from "@/lib/presentes"

const CHAVE = "va-confirmacoes-v1"
const AVISO = "va-confirmacoes"

type Registo = { resposta: Resposta; nomes: string[]; aparelho: string }
type Guardado = Record<string, Registo[]>

const ler = (): Guardado => {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "{}")
    return v && typeof v === "object" ? v : {}
  } catch {
    return {}
  }
}

/** Nome sem acentos, maiúsculas nem espaços a mais, para comparar «João Silva» com «joao  silva». */
export const nomeNormal = (n: string) =>
  n
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()

/** As confirmações de um site: a deste aparelho, se houver, e a verificação de nomes repetidos. */
export function useConfirmacoes(site: string) {
  const [lista, setLista] = React.useState<Registo[]>([])
  const [eu, setEu] = React.useState("")
  React.useEffect(() => {
    setEu(aparelho())
    const atualizar = () => setLista(ler()[site] ?? [])
    atualizar()
    const ouvir = (e: StorageEvent) => e.key === CHAVE && atualizar()
    window.addEventListener("storage", ouvir)
    window.addEventListener(AVISO, atualizar)
    return () => {
      window.removeEventListener("storage", ouvir)
      window.removeEventListener(AVISO, atualizar)
    }
  }, [site])

  const minha = eu ? lista.find((r) => r.aparelho === eu)?.resposta : undefined

  /** Algum destes nomes já confirmou neste casamento? */
  const jaConfirmou = (nomes: string[]) => {
    const n = nomes.map(nomeNormal).filter(Boolean)
    return lista.some((r) => r.nomes.some((x) => n.includes(x)))
  }

  /** Guarda a resposta; devolve false se um destes nomes (ou, sem link pessoal, este aparelho) já tinha confirmado. */
  const registar = (resposta: Resposta, nomes: string[], porAparelho = true) => {
    const atual = ler()[site] ?? []
    const n = nomes.map(nomeNormal).filter(Boolean)
    if (atual.some((r) => (porAparelho && r.aparelho === aparelho()) || r.nomes.some((x) => n.includes(x)))) return false
    const novo = [...atual, { resposta, nomes: n, aparelho: aparelho() }]
    localStorage.setItem(CHAVE, JSON.stringify({ ...ler(), [site]: novo }))
    setLista(novo)
    window.dispatchEvent(new Event(AVISO))
    return true
  }

  /** Só na demonstração dos modelos: apaga a resposta deste aparelho para se poder experimentar outra vez. */
  const recomecar = () => {
    const novo = (ler()[site] ?? []).filter((r) => r.aparelho !== aparelho())
    localStorage.setItem(CHAVE, JSON.stringify({ ...ler(), [site]: novo }))
    setLista(novo)
    window.dispatchEvent(new Event(AVISO))
  }

  return { minha, jaConfirmou, registar, recomecar }
}
