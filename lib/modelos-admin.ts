"use client"

// Modelos criados no admin (/admin/modelos). Até haver back-end ficam guardados neste browser
// (localStorage); os publicados juntam-se à coleção de data/modelos.ts em /modelos, na página
// inicial e no /criar. Quando houver base de dados, só este ficheiro muda: o formato é o mesmo.
import * as React from "react"
import { modelos as modelosBase, type Modelo, type Zona, type ZonaId } from "@/data/modelos"

export type OrigemModelo = "desenho" | "arte" | "misto"
export type EstadoModelo = "rascunho" | "publicado"

export type ModeloAdmin = Modelo & {
  origem: OrigemModelo
  estado: EstadoModelo
  /** ISO 8601 */
  atualizadoEm: string
}

/** Mudar o sufixo se o formato dos dados mudar. */
const CHAVE = "va-admin-modelos-v1"
const EVENTO = "va-admin-modelos"

export function lerModelosAdmin(): ModeloAdmin[] {
  if (typeof window === "undefined") return []
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "[]")
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

/** Devolve false se o browser não tiver espaço (imagens grandes). */
export function guardarModelosAdmin(lista: ModeloAdmin[]): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista))
  } catch {
    return false
  }
  window.dispatchEvent(new Event(EVENTO))
  return true
}

/** Lista dos modelos do admin, sempre atualizada (também entre separadores). */
export function useModelosAdmin(): ModeloAdmin[] {
  const [lista, setLista] = React.useState<ModeloAdmin[]>([])
  React.useEffect(() => {
    const ler = () => setLista(lerModelosAdmin())
    ler()
    const aoMudar = (e: Event) => {
      if (e instanceof StorageEvent && e.key !== CHAVE) return
      ler()
    }
    window.addEventListener(EVENTO, ler)
    window.addEventListener("storage", aoMudar)
    return () => {
      window.removeEventListener(EVENTO, ler)
      window.removeEventListener("storage", aoMudar)
    }
  }, [])
  return lista
}

/** Coleção completa para o site: os modelos base e, a seguir, os publicados no admin. */
export function useModelos(): Modelo[] {
  const admin = useModelosAdmin()
  return React.useMemo(() => {
    const publicados = admin.filter((m) => m.estado === "publicado")
    return publicados.length ? [...modelosBase, ...publicados] : modelosBase
  }, [admin])
}

/** O mesmo que useModelos, lido de uma vez (para efeitos que correm antes de a lista chegar). */
export function todosOsModelos(): Modelo[] {
  return [...modelosBase, ...lerModelosAdmin().filter((m) => m.estado === "publicado")]
}

/** Endereço a partir do nome, sem repetir os que já existem. */
export function criarSlug(nome: string, ocupados: string[]): string {
  const base =
    nome
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " e ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "modelo"
  let s = base
  for (let i = 2; ocupados.includes(s); i++) s = `${base}-${i}`
  return s
}

export const slugsBase = modelosBase.map((m) => m.slug)

/** Zonas de texto iniciais para um modelo com arte própria. */
export function zonasIniciais(): Zona[] {
  const z = (id: ZonaId, y: number, tamanho: number, extra?: Partial<Zona>): Zona => ({
    id,
    visivel: true,
    x: 50,
    y,
    largura: 76,
    tamanho,
    alinhar: "center",
    letra: id === "nomes" ? "caligrafica" : "classica",
    ...extra,
  })
  return [z("texto", 30, 3.6), z("nomes", 44, 11), z("data", 62, 3.8), z("local", 74, 3.6)]
}

/** Fundo escuro? Decide a cor do texto secundário (contraste). */
export function eEscuro(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return false
  const n = parseInt(m[1], 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 0.36
}

/**
 * Lê uma imagem e reduz-a para caber no browser: lado maior até 1600px, em WebP
 * (mantém a transparência). SVG fica como está.
 */
export async function lerImagem(ficheiro: File, ladoMax = 1600): Promise<string> {
  const url = await new Promise<string>((ok, falha) => {
    const r = new FileReader()
    r.onload = () => ok(String(r.result))
    r.onerror = () => falha(r.error)
    r.readAsDataURL(ficheiro)
  })
  if (ficheiro.type === "image/svg+xml") return url
  const img = await new Promise<HTMLImageElement>((ok, falha) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = falha
    i.src = url
  })
  const k = Math.min(1, ladoMax / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement("canvas")
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height)
  const webp = c.toDataURL("image/webp", 0.86)
  // browsers sem WebP devolvem PNG: aí usa-se o mais pequeno dos dois
  return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/png")
}
