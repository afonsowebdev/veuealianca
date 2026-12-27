// Fotografias e vídeos que os convidados enviam no dia do casamento (parte «Fotos dos convidados»).
// Regra: só os noivos os veem e descarregam (no painel). O site do convidado nunca mostra o que outros enviaram,
// nem mesmo o que o próprio enviou: só a confirmação de que chegou.
//
// Por agora, sem back-end, ficam neste browser (IndexedDB, onde cabem vídeos). Quando houver servidor, os ficheiros
// vão para um armazenamento privado (Cloudflare R2 ou Cloudinary) e só a conta dos noivos recebe links de descarga,
// temporários e assinados; os convidados só têm permissão para enviar.

export const limitesPartilha = {
  /** Tamanho máximo de cada fotografia e de cada vídeo, em MB. */
  fotoMB: 25,
  videoMB: 500,
  /** Ficheiros por envio. */
  porEnvio: 30,
}

export type FicheiroPartilha = {
  id: string
  /** Endereço do site do casal (um álbum por casamento). */
  site: string
  nome: string
  tipo: string
  tamanho: number
  /** Nome de quem enviou (opcional). */
  quem: string
  em: number
  blob: Blob
}

export type ResultadoEnvio = { aceites: number; fotos: number; videos: number; recusados: { nome: string; motivo: "tipo" | "tamanho" | "limite" }[] }

const BD = "va-partilha-v1"
const LOJA = "ficheiros"
/** Avisa o painel (noutro separador) de que chegaram ficheiros novos. */
const CANAL = "va-partilha"

const abrir = () =>
  new Promise<IDBDatabase>((ok, erro) => {
    const r = indexedDB.open(BD, 1)
    r.onupgradeneeded = () => {
      const loja = r.result.createObjectStore(LOJA, { keyPath: "id" })
      loja.createIndex("site", "site")
    }
    r.onsuccess = () => ok(r.result)
    r.onerror = () => erro(r.error)
  })

const eFoto = (t: string) => t.startsWith("image/")
const eVideo = (t: string) => t.startsWith("video/")

export async function enviarFicheiros(site: string, ficheiros: File[], quem: string): Promise<ResultadoEnvio> {
  const res: ResultadoEnvio = { aceites: 0, fotos: 0, videos: 0, recusados: [] }
  const validos: File[] = []
  for (const f of ficheiros) {
    if (!eFoto(f.type) && !eVideo(f.type)) res.recusados.push({ nome: f.name, motivo: "tipo" })
    else if (f.size > (eVideo(f.type) ? limitesPartilha.videoMB : limitesPartilha.fotoMB) * 1024 * 1024)
      res.recusados.push({ nome: f.name, motivo: "tamanho" })
    else if (validos.length >= limitesPartilha.porEnvio) res.recusados.push({ nome: f.name, motivo: "limite" })
    else validos.push(f)
  }
  if (!validos.length) return res
  const bd = await abrir()
  await new Promise<void>((ok, erro) => {
    const tx = bd.transaction(LOJA, "readwrite")
    const loja = tx.objectStore(LOJA)
    for (const f of validos) {
      const item: FicheiroPartilha = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        site,
        nome: f.name,
        tipo: f.type,
        tamanho: f.size,
        quem: quem.trim().slice(0, 80),
        em: Date.now(),
        blob: f,
      }
      loja.put(item)
      if (eVideo(f.type)) res.videos++
      else res.fotos++
    }
    tx.oncomplete = () => ok()
    tx.onerror = () => erro(tx.error)
  })
  bd.close()
  res.aceites = validos.length
  try {
    new BroadcastChannel(CANAL).postMessage(site)
  } catch {}
  return res
}

/** Só para o painel dos noivos. */
export async function listarFicheiros(site: string): Promise<FicheiroPartilha[]> {
  const bd = await abrir()
  const lista = await new Promise<FicheiroPartilha[]>((ok, erro) => {
    const r = bd.transaction(LOJA).objectStore(LOJA).index("site").getAll(site)
    r.onsuccess = () => ok(r.result as FicheiroPartilha[])
    r.onerror = () => erro(r.error)
  })
  bd.close()
  return lista.sort((a, b) => b.em - a.em)
}

export async function apagarFicheiro(id: string) {
  const bd = await abrir()
  await new Promise<void>((ok, erro) => {
    const tx = bd.transaction(LOJA, "readwrite")
    tx.objectStore(LOJA).delete(id)
    tx.oncomplete = () => ok()
    tx.onerror = () => erro(tx.error)
  })
  bd.close()
}

/** Chama `f` sempre que chegam ficheiros novos a este site (também vindos de outro separador). */
export function aoChegar(site: string, f: () => void) {
  let canal: BroadcastChannel | undefined
  try {
    canal = new BroadcastChannel(CANAL)
    canal.onmessage = (e) => e.data === site && f()
  } catch {}
  return () => canal?.close()
}

export const ePartilhaVideo = eVideo
