// Dados de um convite a ser criado no editor e funções de apoio à pré-visualização.
// Quando houver back-end, este é o formato que se grava (Invitation no modelo de dados).

import type { Modelo } from "@/data/modelos"
import { coresDestaque, seccoes, type CorId, type SeccaoId } from "@/data/personalizar"
import {
  letraNomes,
  letraNomesInicial,
  letraTexto,
  letraTextoInicial,
  letraTitulos,
  letraTitulosInicial,
  type LetraId,
  type LetraTextoId,
  type LetraTitulosId,
} from "@/data/fontes"

export type InfoConvite = {
  nome1: string
  nome2: string
  data: string // AAAA-MM-DD
  hora: string // HH:MM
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

export const infoVazia: InfoConvite = {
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

export type Personalizacao = {
  cor: CorId
  /** Letra dos nomes. */
  letra: LetraId
  /** Letra dos títulos (locais, contagem, horas, frase do convite). */
  letraTitulos: LetraTitulosId
  /** Letra do texto corrido. */
  letraTexto: LetraTextoId
  seccoes: Record<SeccaoId, boolean>
}

export const personalizacaoInicial: Personalizacao = {
  cor: "modelo",
  letra: letraNomesInicial,
  letraTitulos: letraTitulosInicial,
  letraTexto: letraTextoInicial,
  seccoes: Object.fromEntries(seccoes.map((s) => [s, true])) as Record<SeccaoId, boolean>,
}

/** O que o convite mostra: o que os noivos escreveram e, no que falta, o exemplo do modelo. */
export function comExemplo(info: InfoConvite, m: Modelo) {
  return {
    nome1: info.nome1.trim() || m.exemplo.noivos[0],
    nome2: info.nome2.trim() || m.exemplo.noivos[1],
    data: info.data || m.exemplo.data,
    hora: info.hora || m.exemplo.hora,
    local: info.cerimoniaLocal.trim() || m.exemplo.local,
  }
}

/** Cores e letra finais para o desenho do convite. */
export function estiloConvite(m: Modelo, p: Pick<Personalizacao, "cor" | "letra"> & Partial<Pick<Personalizacao, "letraTitulos" | "letraTexto">>) {
  const c = coresDestaque.find((x) => x.id === p.cor)
  // um id que já não exista (rascunho antigo) volta à letra de omissão
  const l = letraNomes(p.letra)
  const t = letraTitulos(p.letraTitulos)
  const x = letraTexto(p.letraTexto)
  return {
    fundo: m.cores.fundo,
    nome: c?.nome ?? m.cores.nome,
    moldura: c?.moldura ?? m.cores.moldura,
    flor: m.cores.flor ?? m.cores.moldura,
    letra: l.familia,
    italico: l.italico,
    escala: l.escala,
    titulos: t.familia,
    escalaTitulos: t.escala,
    italicoTitulos: "temItalico" in t && t.temItalico,
    texto: x.familia,
    escalaTexto: x.escala,
  }
}

/** "15h30 Cerimónia" ou "15:30 - Cerimónia" → { hora: "15h30", titulo: "Cerimónia" }. */
export function lerPrograma(texto: string): { hora: string; titulo: string }[] {
  return texto
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(\d{1,2})\s*[h:.]\s*(\d{2})?\s*[-–·:]?\s*(.*)$/i)
      if (!m) return { hora: "", titulo: l }
      return { hora: `${m[1]}h${m[2] ?? "00"}`, titulo: m[3] || "" }
    })
}

/** Tempo que falta até à data e hora do casamento (hora de Lisboa aproximada pelo browser). */
export function faltam(data: string, hora: string, agora = Date.now()) {
  const alvo = new Date(`${data}T${hora || "12:00"}:00`).getTime()
  const ms = Math.max(0, alvo - agora)
  return {
    dias: Math.floor(ms / 86_400_000),
    horas: Math.floor((ms / 3_600_000) % 24),
    minutos: Math.floor((ms / 60_000) % 60),
    passou: alvo <= agora,
  }
}
