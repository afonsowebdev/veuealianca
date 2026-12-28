// O site do casal tal como se cria no editor (/criar, caminho "Site do casamento").
// Quando houver back-end, este é o formato que se grava (Event + Invitation) e a base de
// `ana-e-joao.veuealianca.pt`. Por agora fica no localStorage, sem as fotografias.

import { pt } from "@/content/pt"
import { planosCasamento, type Plano } from "@/data/planos"
import { modelosSite, modeloSite, type ModeloSite } from "@/data/modelos-site"
import { coresDestaque, type CorId } from "@/data/personalizar"
import {
  letraNomes,
  letrasNomes,
  letraTexto,
  letrasTexto,
  letraTitulos,
  letrasTitulos,
  type LetraId,
  type LetraTextoId,
  type LetraTitulosId,
} from "@/data/fontes"

const EX = pt.site.paginas.criar.site.exemplos

/** Chave do rascunho no browser. Mudar o sufixo se o formato dos dados mudar. */
export const CHAVE_SITE = "va-site-rascunho-v2"

/** Fotografias: limites (ficam só no dispositivo até haver back-end). */
export const fotoMaxMB = 8
export const galeriaMax = 12

export type Momento = { id: string; hora: string; titulo: string; local: string }
export type Sugestao = { id: string; nome: string; texto: string }
/** Um presente da lista de desejos: nome, valor (texto livre, por exemplo «120 €»), ligação para a loja e fotografia (endereço).
 *  `lua`: é a lua de mel (vários convidados contribuem, nunca fica bloqueado).
 *  `oferecido`: os noivos marcaram-no como já oferecido (fica bloqueado no site). */
export type PresenteItem = { id: string; nome: string; valor: string; link: string; foto: string; lua: boolean; oferecido: boolean }
export type Pergunta = { id: string; p: string; r: string }
export type Local = { nome: string; morada: string }
export type TipoMusica = "biblioteca" | "propria" | "nenhuma"

/** Aspeto escolhido pelos noivos. Sem valor, fica o do modelo (trocar de modelo muda-o também). */
export type PersSite = { cor: CorId; letra?: LetraId; letraTitulos?: LetraTitulosId; letraTexto?: LetraTextoId }

export type Site = {
  /** Modelo (slug de data/modelos-site.ts). */
  modelo: string
  nome1: string
  nome2: string
  inicial1: string
  inicial2: string
  data: string // AAAA-MM-DD
  hora: string // HH:MM
  contagem: boolean
  /** Parte antes de ".veuealianca.pt". */
  endereco: string
  /** Se os noivos mudaram o endereço à mão (senão acompanha os nomes). */
  enderecoManual: boolean
  boasVindas: { mostrar: boolean; titulo: string; texto: string }
  programa: { mostrar: boolean; momentos: Momento[] }
  locais: { cerimonia: Local; copo: Local; mesmoLocal: boolean }
  confirmacao: {
    acompanhante: boolean
    /** Os convidados casados podem indicar crianças (quantas, nome e idade). */
    criancas: boolean
    menus: boolean
    alergias: boolean
    musica: boolean
    dataLimite: string
    contacto: string
    /** Redes dos noivos (opcional): aparecem no rodapé dos modelos que as mostram. */
    instagram: string
    facebook: string
    youtube: string
  }
  alojamento: { mostrar: boolean; texto: string; sugestoes: Sugestao[] }
  vestuario: { mostrar: boolean; texto: string }
  presentes: {
    mostrar: boolean
    texto: string
    /** Lista de desejos (fotografia, nome, valor e ligação para a loja). */
    itens: PresenteItem[]
    mbway: string
    iban: string
    titular: string
    /** BIC/SWIFT, para transferências do estrangeiro. */
    bic: string
    /** Número do Multicaixa Express (Angola). */
    express: string
  }
  perguntas: { mostrar: boolean; itens: Pergunta[] }
  /** Fotografias e vídeos que os convidados enviam no dia: só os noivos os veem e descarregam (no painel). */
  partilha: { mostrar: boolean; texto: string }
  historia: { mostrar: boolean; titulo: string; texto: string }
  galeria: { mostrar: boolean }
  /** O topo: um dos vídeos do sistema (o do modelo, se vazio) ou a fotografia dos noivos, com o enquadramento
      de cada aparelho (a fotografia em si fica só no browser enquanto a página está aberta). */
  capa: { tipo: "video" | "foto"; video: string; pc: Enquadramento; tel: Enquadramento }
  pers: PersSite
  /** faixa: id da melodia (data/melodias.ts); link: ligação do YouTube dos noivos («A nossa música»). */
  musica: { tipo: TipoMusica; faixa?: string; link: string; tocarAoAbrir: boolean; direitos: boolean }
  plano: Plano["id"]
  /** Partes que os noivos marcaram como prontas. */
  feitas: Partial<Record<ParteId, boolean>>
}

/** Onde fica o centro da fotografia (0–100 %, como o object-position) e quanto se aproxima (1 = sem aproximar). */
export type Enquadramento = { x: number; y: number; zoom: number }
export const enquadramentoPadrao: Enquadramento = { x: 50, y: 50, zoom: 1 }

/* ——————————————————————— partes ——————————————————————— */

export type ParteId =
  | "capa"
  | "boasVindas"
  | "programa"
  | "locais"
  | "confirmacao"
  | "alojamento"
  | "vestuario"
  | "presentes"
  | "perguntas"
  | "partilha"
  | "historia"
  | "galeria"
export type GrupoId = "essencial" | "convidados" | "vos"
export type AspetoId = "modelo" | "cores" | "letras" | "musica"
export type EstadoParte = "pronta" | "porRever" | "porPreencher" | "escondida"

/** Ordem no editor. `escondivel`: se os noivos podem tirar a parte do site. */
export const partes: { id: ParteId; grupo: GrupoId; escondivel: boolean }[] = [
  { id: "capa", grupo: "essencial", escondivel: false },
  { id: "boasVindas", grupo: "essencial", escondivel: true },
  { id: "programa", grupo: "essencial", escondivel: true },
  { id: "locais", grupo: "essencial", escondivel: false },
  { id: "confirmacao", grupo: "essencial", escondivel: false },
  { id: "alojamento", grupo: "convidados", escondivel: true },
  { id: "vestuario", grupo: "convidados", escondivel: true },
  { id: "presentes", grupo: "convidados", escondivel: true },
  { id: "perguntas", grupo: "convidados", escondivel: true },
  { id: "partilha", grupo: "convidados", escondivel: true },
  { id: "historia", grupo: "vos", escondivel: true },
  { id: "galeria", grupo: "vos", escondivel: true },
]
export const grupos: GrupoId[] = ["essencial", "convidados", "vos"]
export const aspetos: AspetoId[] = ["modelo", "cores", "letras", "musica"]

/** Partes sem as quais não se publica. */
export const obrigatorias: ParteId[] = ["capa", "locais"]

export function visivel(s: Site, id: ParteId): boolean {
  switch (id) {
    case "boasVindas":
    case "programa":
    case "alojamento":
    case "vestuario":
    case "presentes":
    case "perguntas":
    case "historia":
    case "galeria":
      return s[id].mostrar
    // sites guardados antes de existir esta parte (27/12/2026) também a mostram
    case "partilha":
      return s.partilha?.mostrar ?? true
    default:
      return true
  }
}

/** Falta alguma coisa essencial nesta parte? `nFotos`: fotografias da galeria carregadas. */
export function falta(s: Site, id: ParteId, nFotos = 0): boolean {
  const v = (x: string) => !x.trim()
  switch (id) {
    case "capa":
      return v(s.nome1) || v(s.nome2) || v(s.data) || v(s.hora) || !!erroEndereco(s.endereco)
    case "boasVindas":
      return v(s.boasVindas.texto)
    case "programa":
      return !s.programa.momentos.some((m) => m.hora && m.titulo.trim())
    case "locais":
      return v(s.locais.cerimonia.nome)
    case "confirmacao":
      return false
    case "alojamento":
      return v(s.alojamento.texto) && !s.alojamento.sugestoes.some((x) => x.nome.trim())
    case "vestuario":
      return v(s.vestuario.texto)
    case "presentes":
      return v(s.presentes.mbway) && v(s.presentes.iban)
    case "perguntas":
      return !s.perguntas.itens.some((x) => x.p.trim() && x.r.trim())
    case "partilha":
      return false
    case "historia":
      return v(s.historia.texto)
    case "galeria":
      return nFotos === 0
  }
}

export function estadoParte(s: Site, id: ParteId, nFotos = 0): EstadoParte {
  if (!visivel(s, id)) return "escondida"
  if (falta(s, id, nFotos)) return "porPreencher"
  return s.feitas[id] ? "pronta" : "porRever"
}

/** Partes prontas entre as que aparecem no site. */
export function progresso(s: Site, nFotos = 0) {
  const vis = partes.filter((p) => visivel(s, p.id))
  return { prontas: vis.filter((p) => estadoParte(s, p.id, nFotos) === "pronta").length, total: vis.length }
}

export function podePublicar(s: Site, nFotos = 0) {
  return obrigatorias.every((id) => !falta(s, id, nFotos))
}

/* ——————————————————————— endereço ——————————————————————— */

export const dominio = "veuealianca.pt"

/** Endereços que não podem ser de um casal (páginas e serviços da Véu & Aliança). */
const reservados = new Set([
  "www", "app", "api", "admin", "painel", "entrar", "conta", "criar", "modelos", "precos", "exemplos", "ajuda",
  "contactos", "sobre", "orcamento", "privacidade", "termos", "recuperar", "mail", "email", "ola", "apoio", "blog",
  "loja", "static", "assets", "cdn", "demo", "exemplo", "teste", "veuealianca", "veu", "alianca",
])

/** "Inês Côrte-Real" e "João" → "ines-corte-real-e-joao". */
export function enderecoDeNomes(n1: string, n2: string): string {
  const limpo = (x: string) =>
    x
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  const a = limpo(n1)
  const b = limpo(n2)
  return [a, b].filter(Boolean).join("-e-").slice(0, 40).replace(/-+$/, "")
}

export function erroEndereco(e: string): "curto" | "invalido" | "reservado" | undefined {
  if (e.length < 3 || e.length > 40) return "curto"
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(e) || e.includes("--")) return "invalido"
  if (reservados.has(e)) return "reservado"
  return undefined
}

/* ——————————————————————— criar e ler ——————————————————————— */

export const novoId = () => Math.random().toString(36).slice(2, 9)

/** Primeira letra visível de um nome (para o monograma). */
export const inicial = (nome: string, manual: string) => (manual.trim() || nome.trim().charAt(0)).toUpperCase()

export function siteInicial(modelo: string, nome1 = "", nome2 = "", data = "", hora = ""): Site {
  const plano = planosCasamento.find((p) => p.destaque)?.id ?? planosCasamento[0].id
  return {
    modelo,
    nome1,
    nome2,
    inicial1: "",
    inicial2: "",
    data,
    hora,
    contagem: true,
    endereco: enderecoDeNomes(nome1, nome2),
    enderecoManual: false,
    boasVindas: { mostrar: true, titulo: EX.boasVindasTitulo, texto: EX.boasVindas },
    programa: {
      mostrar: true,
      momentos: EX.momentos.map((m) => ({ id: novoId(), hora: m.hora, titulo: m.titulo, local: "" })),
    },
    locais: { cerimonia: { nome: "", morada: "" }, copo: { nome: "", morada: "" }, mesmoLocal: false },
    confirmacao: { acompanhante: true, criancas: true, menus: true, alergias: true, musica: true, dataLimite: "", contacto: "", instagram: "", facebook: "", youtube: "" },
    alojamento: { mostrar: true, texto: EX.alojamento, sugestoes: EX.sugestoes.map((x) => ({ id: novoId(), ...x })) },
    vestuario: { mostrar: true, texto: EX.vestuario },
    presentes: {
      mostrar: true,
      texto: EX.presentes,
      itens: EX.presentesItens.map((x) => ({ id: novoId(), link: "", lua: false, oferecido: false, ...x })),
      mbway: "",
      iban: "",
      titular: "",
      bic: "",
      express: "",
    },
    perguntas: { mostrar: true, itens: EX.perguntas.map((x) => ({ id: novoId(), ...x })) },
    partilha: { mostrar: true, texto: EX.partilha },
    historia: { mostrar: true, titulo: EX.historiaTitulo, texto: EX.historia },
    galeria: { mostrar: false },
    capa: { tipo: "video", video: "", pc: { ...enquadramentoPadrao }, tel: { ...enquadramentoPadrao } },
    pers: { cor: "modelo" },
    musica: { tipo: "nenhuma", link: "", tocarAoAbrir: true, direitos: false },
    plano,
    feitas: {},
  }
}

const obj = (x: unknown): Record<string, unknown> => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const lista = <T>(x: unknown, f: (o: Record<string, unknown>) => T): T[] | undefined => (Array.isArray(x) ? x.map((i) => f(obj(i))) : undefined)
const txt = (x: unknown, d = "") => (typeof x === "string" ? x : d)
const sim = (x: unknown, d: boolean) => (typeof x === "boolean" ? x : d)

/** Lê um rascunho guardado, completando o que faltar (rascunhos antigos continuam a abrir). */
const limite = (v: unknown, a: number, b: number, d: number) => (typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : d)
const enquadramento = (x: unknown): Enquadramento => {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>
  return { x: limite(o.x, 0, 100, 50), y: limite(o.y, 0, 100, 50), zoom: limite(o.zoom, 1, 3, 1) }
}

export function lerSite(raw: unknown): Site | undefined {
  const r = obj(raw)
  if (typeof r.modelo !== "string") return undefined
  const b = siteInicial(modelosSite.some((m) => m.slug === r.modelo) ? r.modelo : modelosSite[0].slug)
  const bv = obj(r.boasVindas)
  const pg = obj(r.programa)
  const lc = obj(r.locais)
  const cf = obj(r.confirmacao)
  const al = obj(r.alojamento)
  const ve = obj(r.vestuario)
  const pr = obj(r.presentes)
  const pe = obj(r.perguntas)
  const pa = obj(r.partilha)
  const hi = obj(r.historia)
  const ca = obj(r.capa)
  const ga = obj(r.galeria)
  const mu = obj(r.musica)
  const local = (x: unknown): Local => ({ nome: txt(obj(x).nome), morada: txt(obj(x).morada) })
  const pers = obj(r.pers)
  return {
    ...b,
    nome1: txt(r.nome1),
    nome2: txt(r.nome2),
    inicial1: txt(r.inicial1).slice(0, 2),
    inicial2: txt(r.inicial2).slice(0, 2),
    data: txt(r.data),
    hora: txt(r.hora),
    contagem: sim(r.contagem, true),
    endereco: txt(r.endereco, b.endereco),
    enderecoManual: sim(r.enderecoManual, false),
    boasVindas: { mostrar: sim(bv.mostrar, true), titulo: txt(bv.titulo, b.boasVindas.titulo), texto: txt(bv.texto, b.boasVindas.texto) },
    programa: {
      mostrar: sim(pg.mostrar, true),
      momentos: lista(pg.momentos, (m) => ({ id: txt(m.id) || novoId(), hora: txt(m.hora), titulo: txt(m.titulo), local: txt(m.local) })) ?? b.programa.momentos,
    },
    locais: { cerimonia: local(lc.cerimonia), copo: local(lc.copo), mesmoLocal: sim(lc.mesmoLocal, false) },
    confirmacao: {
      acompanhante: sim(cf.acompanhante, true),
      criancas: sim(cf.criancas, true),
      menus: sim(cf.menus, true),
      alergias: sim(cf.alergias, true),
      musica: sim(cf.musica, true),
      dataLimite: txt(cf.dataLimite),
      contacto: txt(cf.contacto),
      instagram: txt(cf.instagram),
      facebook: txt(cf.facebook),
      youtube: txt(cf.youtube),
    },
    alojamento: {
      mostrar: sim(al.mostrar, true),
      texto: txt(al.texto, b.alojamento.texto),
      sugestoes: lista(al.sugestoes, (x) => ({ id: txt(x.id) || novoId(), nome: txt(x.nome), texto: txt(x.texto) })) ?? b.alojamento.sugestoes,
    },
    vestuario: { mostrar: sim(ve.mostrar, true), texto: txt(ve.texto, b.vestuario.texto) },
    presentes: {
      mostrar: sim(pr.mostrar, true),
      texto: txt(pr.texto, b.presentes.texto),
      itens:
        lista(pr.itens, (x) => ({
          id: txt(x.id) || novoId(),
          nome: txt(x.nome),
          valor: txt(x.valor),
          link: txt(x.link),
          foto: txt(x.foto),
          lua: sim(x.lua, false),
          oferecido: sim(x.oferecido, false),
        })) ?? b.presentes.itens,
      mbway: txt(pr.mbway),
      iban: txt(pr.iban),
      titular: txt(pr.titular),
      bic: txt(pr.bic),
      express: txt(pr.express),
    },
    perguntas: {
      mostrar: sim(pe.mostrar, true),
      itens: lista(pe.itens, (x) => ({ id: txt(x.id) || novoId(), p: txt(x.p), r: txt(x.r) })) ?? b.perguntas.itens,
    },
    partilha: { mostrar: sim(pa.mostrar, true), texto: txt(pa.texto, b.partilha.texto) },
    historia: { mostrar: sim(hi.mostrar, true), titulo: txt(hi.titulo, b.historia.titulo), texto: txt(hi.texto, b.historia.texto) },
    galeria: { mostrar: sim(ga.mostrar, false) },
    capa: {
      tipo: ca.tipo === "foto" ? "foto" : "video",
      video: txt(ca.video),
      pc: enquadramento(ca.pc),
      tel: enquadramento(ca.tel),
    },
    pers: {
      cor: coresDestaque.find((c) => c.id === pers.cor)?.id ?? "modelo",
      letra: letrasNomes.find((l) => l.id === pers.letra)?.id,
      letraTitulos: letrasTitulos.find((l) => l.id === pers.letraTitulos)?.id,
      letraTexto: letrasTexto.find((l) => l.id === pers.letraTexto)?.id,
    },
    musica: {
      tipo: mu.tipo === "biblioteca" || mu.tipo === "propria" ? mu.tipo : "nenhuma",
      faixa: typeof mu.faixa === "string" ? mu.faixa : undefined,
      link: typeof mu.link === "string" ? mu.link.slice(0, 300) : "",
      tocarAoAbrir: sim(mu.tocarAoAbrir, true),
      direitos: sim(mu.direitos, false),
    },
    plano: planosCasamento.some((p) => p.id === r.plano) ? (r.plano as Plano["id"]) : b.plano,
    feitas: Object.fromEntries(Object.entries(obj(r.feitas)).filter(([, v]) => v === true)) as Site["feitas"],
  }
}

/** Ordena os momentos por hora (os sem hora ficam no fim). */
export const ordenarMomentos = (m: Momento[]) => [...m].sort((a, b) => (a.hora || "99") < (b.hora || "99") ? -1 : (a.hora || "99") > (b.hora || "99") ? 1 : 0)

/** "16:00" → "16h00". */
/** «16:00» → «16h00»; «08:30» → «8h30». */
/** Só endereços http(s): um «javascript:» escrito num campo nunca chega a um link nem a uma imagem. */
export function urlSegura(v: string): string | undefined {
  const t = v.trim()
  if (!t) return undefined
  // imagens nossas (por exemplo /modelos-site/presentes/…): caminho local, nunca «//outro-sítio»
  if (/^\/[\w-]/.test(t)) return t
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`)
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : undefined
  } catch {
    return undefined
  }
}

export const horaPt = (h: string) => (h ? h.replace(":", "h").replace(/^0(\d)/, "$1") : "")

/** Formata IBAN em grupos de 4. */
export const ibanBonito = (i: string) => i.replace(/\s+/g, "").toUpperCase().replace(/(.{4})/g, "$1 ").trim()

/* ——————————————————————— aspeto ——————————————————————— */

/** Cores e letras do site: as do modelo, com o que os noivos mudaram por cima. */
export function estiloSite(m: ModeloSite, p: PersSite, tema: "claro" | "escuro" = "claro") {
  const c = coresDestaque.find((x) => x.id === p.cor)
  const nomesL = letraNomes(p.letra ?? m.letras.nomes)
  // tema escuro escolhido pelo convidado: a paleta escura do modelo, com a versão clara da cor de destaque dos noivos
  if (tema === "escuro" && m.coresEscuras) {
    const destaqueE = c?.escuro ?? m.coresEscuras.destaque
    return { ...m.coresEscuras, destaque: destaqueE, escuro: true, nomes: nomesL, titulos: letraTitulos(p.letraTitulos ?? m.letras.titulos), texto: letraTexto(p.letraTexto ?? m.letras.texto) }
  }
  const destaque = (m.escuro ? c?.escuro : c?.nome) ?? m.cores.destaque
  const nomes = letraNomes(p.letra ?? m.letras.nomes)
  const titulos = letraTitulos(p.letraTitulos ?? m.letras.titulos)
  const texto = letraTexto(p.letraTexto ?? m.letras.texto)
  return { ...m.cores, destaque, escuro: !!m.escuro, nomes, titulos, texto }
}

export { modeloSite }

/** O código de um vídeo do YouTube a partir de uma ligação (watch?v=, youtu.be/, embed/, shorts/) ou do próprio código. */
export function codigoYoutube(t: string): string | undefined {
  const x = t.trim()
  if (/^[\w-]{11}$/.test(x)) return x
  const m = x.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)
  return m?.[1]
}
