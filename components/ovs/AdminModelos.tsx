"use client"

// Admin dos modelos de convite: lista, criar, editar, duplicar, publicar e apagar.
// Três maneiras de criar um modelo: a partir de um desenho da coleção (InviteMock), com arte
// própria e zonas de texto arrastáveis, ou misto (desenho com a arte por cima).
// Até haver back-end, tudo fica neste browser (lib/modelos-admin.ts).
import * as React from "react"
import Link from "next/link"
import type { CSSProperties } from "react"
import { pt } from "@/content/pt"
import type { FormatoModelo, LayoutModelo, Modelo, Zona, ZonaId } from "@/data/modelos"
import { estilos, type EstiloId } from "@/data/estilos"
import { letras } from "@/data/personalizar"
import { nomeLetra } from "@/data/fontes"
import { InviteMock } from "@/components/ovs/InviteMock"
import ConvitePrevia from "@/components/ovs/ConvitePrevia"
import { infoVazia, personalizacaoInicial } from "@/lib/convite"
import {
  criarSlug,
  eEscuro,
  guardarModelosAdmin,
  lerImagem,
  slugsBase,
  useModelosAdmin,
  zonasIniciais,
  type ModeloAdmin,
  type OrigemModelo,
} from "@/lib/modelos-admin"

const A = pt.site.paginas.admin
const E = A.editor

const origens: OrigemModelo[] = ["desenho", "arte", "misto"]
const formatos: FormatoModelo[] = ["digital", "impresso", "ambos"]
const layouts = Object.keys(E.layouts) as LayoutModelo[]
const alinhamentos = ["left", "center", "right"] as const

function novoModelo(origem: OrigemModelo): ModeloAdmin {
  return {
    slug: "",
    nome: "",
    estilo: "",
    categoria: "romantico",
    formato: "digital",
    layout: "arco-flores",
    destaque: false,
    cores: { fundo: "#FBF7F0", nome: "#6E1A2C", moldura: "#C9A15A", flor: "#E2C688" },
    exemplo: { noivos: ["Inês", "Tiago"], data: "2027-06-19", hora: "16:00", local: "Sintra" },
    escuro: false,
    origem,
    estado: "rascunho",
    atualizadoEm: "",
  }
}

const dataCurta = (iso: string) =>
  iso ? new Intl.DateTimeFormat("pt-PT", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Lisbon" }).format(new Date(iso)) : ""

export default function AdminModelos() {
  const lista = useModelosAdmin()
  const [aEditar, setAEditar] = React.useState<ModeloAdmin>()
  const [aviso, setAviso] = React.useState("")
  const topo = React.useRef<HTMLDivElement>(null)

  const abrir = (m: ModeloAdmin) => {
    setAviso("")
    setAEditar(m)
    requestAnimationFrame(() => topo.current?.scrollIntoView({ block: "start" }))
  }

  const gravar = (nova: ModeloAdmin[]) => guardarModelosAdmin(nova)

  const alternarPublicado = (m: ModeloAdmin) => {
    const estado = m.estado === "publicado" ? "rascunho" : "publicado"
    gravar(lista.map((x) => (x.slug === m.slug ? { ...x, estado, atualizadoEm: new Date().toISOString() } : x)))
  }

  const duplicar = (m: ModeloAdmin) => {
    const nome = `${m.nome} (cópia)`
    const slug = criarSlug(nome, [...slugsBase, ...lista.map((x) => x.slug)])
    gravar([...lista, { ...m, nome, slug, estado: "rascunho", destaque: false, atualizadoEm: new Date().toISOString() }])
  }

  const apagar = (m: ModeloAdmin) => {
    if (!window.confirm(A.acoes.confirmarApagar(m.nome))) return
    gravar(lista.filter((x) => x.slug !== m.slug))
  }

  if (aEditar) {
    return (
      <div ref={topo}>
        <Editor
          inicial={aEditar}
          lista={lista}
          onFechar={(msg) => {
            setAEditar(undefined)
            setAviso(msg ?? "")
          }}
        />
      </div>
    )
  }

  return (
    <div className="ovs-wrap ovs-admin" ref={topo}>
      <p className="ovs-aviso">{A.aviso}</p>
      <p className="ovs-admin-ok" role="status">
        {aviso}
      </p>

      <h2 className="ovs-criar-h">{A.novo}</h2>
      <div className="ovs-opcoes ovs-opcoes-3">
        {origens.map((o) => (
          <button key={o} type="button" className="ovs-opcao ovs-admin-origem" onClick={() => abrir(novoModelo(o))}>
            <span className="ovs-opcao-t">{A.origens[o]}</span>
            <span className="ovs-opcao-d">{A.origensAjuda[o]}</span>
          </button>
        ))}
      </div>

      <h2 className="ovs-criar-h">{A.lista}</h2>
      {lista.length === 0 ? (
        <p className="ovs-grupo-ajuda">{A.vazio}</p>
      ) : (
        <ul className="ovs-admin-lista">
          {lista.map((m) => (
            <li key={m.slug} className="ovs-admin-item">
              <div className="ovs-opcao-art" style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as CSSProperties}>
                <InviteMock modelo={m} />
              </div>
              <div className="ovs-admin-info">
                <p className="ovs-admin-nome">{m.nome}</p>
                <p className="ovs-admin-etiquetas">
                  <span data-estado={m.estado}>{A.estados[m.estado]}</span>
                  <span>{A.origens[m.origem]}</span>
                  <span>{E.formatos[m.formato]}</span>
                </p>
                <p className="ovs-grupo-ajuda">
                  {A.atualizado}: {dataCurta(m.atualizadoEm)}
                </p>
                <div className="ovs-admin-acoes">
                  <button type="button" className="ovs-btn ovs-btn-dark ovs-btn-sm" onClick={() => abrir(m)}>
                    {A.acoes.editar}
                  </button>
                  <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => alternarPublicado(m)}>
                    {m.estado === "publicado" ? A.acoes.despublicar : A.acoes.publicar}
                  </button>
                  <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm" onClick={() => duplicar(m)}>
                    {A.acoes.duplicar}
                  </button>
                  {m.estado === "publicado" ? (
                    <Link className="ovs-btn ovs-btn-line ovs-btn-sm" href={"/modelos/" + m.slug}>
                      {A.acoes.ver}
                    </Link>
                  ) : null}
                  <button type="button" className="ovs-btn ovs-btn-line ovs-btn-sm ovs-admin-apagar" onClick={() => apagar(m)}>
                    {A.acoes.apagar}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ editor */

function Editor({ inicial, lista, onFechar }: { inicial: ModeloAdmin; lista: ModeloAdmin[]; onFechar: (msg?: string) => void }) {
  const [base, setBase] = React.useState(inicial)
  const [origem, setOrigem] = React.useState<OrigemModelo>(inicial.origem)
  // a arte e as zonas guardam-se à parte para não se perderem ao trocar de origem
  const [src, setSrc] = React.useState(inicial.arte?.src ?? "")
  const [opacidade, setOpacidade] = React.useState(inicial.arte?.opacidade ?? 1)
  const [zonas, setZonas] = React.useState<Zona[]>(
    () => inicial.arte?.zonas ?? zonasIniciais().map((z) => (z.id === "texto" ? { ...z, texto: E.fraseExemplo } : z)),
  )
  const [ativa, setAtiva] = React.useState<ZonaId>("nomes")
  const [aLer, setALer] = React.useState(false)
  const [erro, setErro] = React.useState("")
  const [previa, setPrevia] = React.useState(false)
  const tituloRef = React.useRef<HTMLHeadingElement>(null)
  const fecharPrevia = React.useCallback(() => setPrevia(false), [])

  React.useEffect(() => {
    tituloRef.current?.focus()
  }, [])

  const modelo: ModeloAdmin = {
    ...base,
    origem,
    escuro: eEscuro(base.cores.fundo),
    arte:
      origem === "desenho" || !src
        ? undefined
        : origem === "arte"
          ? { modo: "fundo", src, zonas }
          : { modo: "camada", src, opacidade },
  }

  const mudar = <K extends keyof ModeloAdmin>(k: K, v: ModeloAdmin[K]) => setBase((b) => ({ ...b, [k]: v }))
  const mudarCor = (k: keyof Modelo["cores"], v: string) => setBase((b) => ({ ...b, cores: { ...b.cores, [k]: v } }))
  const mudarExemplo = (k: "data" | "hora" | "local", v: string) => setBase((b) => ({ ...b, exemplo: { ...b.exemplo, [k]: v } }))
  const mudarNoivo = (i: 0 | 1, v: string) =>
    setBase((b) => {
      const n: [string, string] = [...b.exemplo.noivos]
      n[i] = v
      return { ...b, exemplo: { ...b.exemplo, noivos: n } }
    })
  const mudarZona = (id: ZonaId, p: Partial<Zona>) => setZonas((zs) => zs.map((z) => (z.id === id ? { ...z, ...p } : z)))

  const carregar = async (f: File | undefined) => {
    if (!f) return
    setErro("")
    setALer(true)
    try {
      setSrc(await lerImagem(f))
    } catch {
      setErro(E.erroImagem)
    } finally {
      setALer(false)
    }
  }

  const guardar = (publicar: boolean) => {
    if (!base.nome.trim()) return setErro(E.erroNome)
    if (origem !== "desenho" && !src) return setErro(E.erroArte)
    const outros = lista.filter((x) => x.slug !== inicial.slug)
    const slug = inicial.slug || criarSlug(base.nome, [...slugsBase, ...outros.map((x) => x.slug)])
    const final: ModeloAdmin = {
      ...modelo,
      slug,
      nome: base.nome.trim(),
      estilo: base.estilo.trim() || A.origens[origem],
      estado: publicar ? "publicado" : inicial.estado,
      atualizadoEm: new Date().toISOString(),
    }
    const nova = inicial.slug ? lista.map((x) => (x.slug === inicial.slug ? final : x)) : [...lista, final]
    if (!guardarModelosAdmin(nova)) return setErro(E.erroEspaco)
    onFechar(publicar ? E.publicado : E.guardado)
  }

  const zona = zonas.find((z) => z.id === ativa)!
  const cor = (k: keyof Modelo["cores"], rotulo: string) => (
    <div className="ovs-campo ovs-admin-cor">
      <label htmlFor={"am-cor-" + k}>{rotulo}</label>
      <input id={"am-cor-" + k} type="color" value={base.cores[k] ?? base.cores.moldura} onChange={(e) => mudarCor(k, e.target.value)} />
    </div>
  )
  const deslizador = (rotulo: string, k: "x" | "y" | "largura" | "tamanho", min: number, max: number, passo: number, unidade = "%") => (
    <div className="ovs-campo ovs-admin-desl">
      <label htmlFor={"am-z-" + k}>
        {rotulo} <output htmlFor={"am-z-" + k}>{zona[k] + unidade}</output>
      </label>
      <input id={"am-z-" + k} type="range" min={min} max={max} step={passo} value={zona[k]} onChange={(e) => mudarZona(ativa, { [k]: Number(e.target.value) })} />
    </div>
  )

  return (
    <div className="ovs-wrap ovs-criar ovs-admin-editor">
      <div className="ovs-criar-main">
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{A.kicker}</span>
        </p>
        <h2 ref={tituloRef} tabIndex={-1} className="ovs-criar-h">
          {inicial.slug ? `${E.editar}: ${inicial.nome}` : E.criar}
        </h2>

        <div className="ovs-form">
          <fieldset className="ovs-grupo">
            <legend>{E.origem}</legend>
            <div className="ovs-escolhas" role="radiogroup" aria-label={E.origem}>
              {origens.map((o) => (
                <label key={o} className="ovs-chip">
                  <input type="radio" name="am-origem" checked={origem === o} onChange={() => setOrigem(o)} />
                  {A.origens[o]}
                </label>
              ))}
            </div>
            <p className="ovs-grupo-ajuda">{A.origensAjuda[origem]}</p>
          </fieldset>

          <fieldset className="ovs-grupo">
            <legend>{E.dados}</legend>
            <div className="ovs-campos">
              <div className="ovs-campo">
                <label htmlFor="am-nome">{E.nome}</label>
                <input id="am-nome" value={base.nome} onChange={(e) => mudar("nome", e.target.value)} required />
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-desc">{E.descricao}</label>
                <input id="am-desc" value={base.estilo} onChange={(e) => mudar("estilo", e.target.value)} aria-describedby="am-desc-ajuda" />
                <small id="am-desc-ajuda">{E.descricaoAjuda}</small>
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-formato">{E.formato}</label>
                <select id="am-formato" value={base.formato} onChange={(e) => mudar("formato", e.target.value as FormatoModelo)}>
                  {formatos.map((f) => (
                    <option key={f} value={f}>
                      {E.formatos[f]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-cat">{E.categoria}</label>
                <select id="am-cat" value={base.categoria} onChange={(e) => mudar("categoria", e.target.value as EstiloId)}>
                  {estilos.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="ovs-caixa">
              <input type="checkbox" checked={!!base.destaque} onChange={(e) => mudar("destaque", e.target.checked)} />
              <span>{E.destaque}</span>
            </label>
          </fieldset>

          {origem !== "desenho" ? (
            <fieldset className="ovs-grupo">
              <legend>{E.arte}</legend>
              <p className="ovs-grupo-ajuda">{origem === "arte" ? E.arteFundoAjuda : E.arteCamadaAjuda}</p>
              <div className="ovs-foto">
                <label className="ovs-btn ovs-btn-line ovs-btn-sm">
                  {src ? E.trocar : E.carregar}
                  <input
                    type="file"
                    className="ovs-sr"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => {
                      carregar(e.target.files?.[0])
                      e.target.value = ""
                    }}
                  />
                </label>
                {aLer ? <span className="ovs-grupo-ajuda">{E.aCarregar}</span> : null}
              </div>
              {origem === "misto" ? (
                <div className="ovs-campo ovs-admin-desl">
                  <label htmlFor="am-opac">
                    {E.opacidade} <output htmlFor="am-opac">{Math.round(opacidade * 100)}%</output>
                  </label>
                  <input id="am-opac" type="range" min={0.1} max={1} step={0.05} value={opacidade} onChange={(e) => setOpacidade(Number(e.target.value))} />
                </div>
              ) : null}
            </fieldset>
          ) : null}

          {origem !== "arte" ? (
            <fieldset className="ovs-grupo">
              <legend>{E.desenho}</legend>
              <div className="ovs-escolhas" role="radiogroup" aria-label={E.desenho}>
                {layouts.map((l) => (
                  <label key={l} className="ovs-chip">
                    <input type="radio" name="am-layout" checked={base.layout === l} onChange={() => mudar("layout", l)} />
                    {E.layouts[l]}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          <fieldset className="ovs-grupo">
            <legend>{E.cores}</legend>
            <div className="ovs-admin-cores">
              {cor("fundo", E.corFundo)}
              {cor("nome", E.corNome)}
              {origem !== "arte" ? cor("moldura", E.corMoldura) : null}
              {origem !== "arte" ? cor("flor", E.corFlor) : null}
            </div>
          </fieldset>

          {origem === "arte" ? (
            <fieldset className="ovs-grupo">
              <legend>{E.zonas}</legend>
              <p className="ovs-grupo-ajuda">{E.zonasAjuda}</p>
              <div className="ovs-escolhas" role="radiogroup" aria-label={E.zonas}>
                {zonas.map((z) => (
                  <label key={z.id} className="ovs-chip" data-oculta={z.visivel ? undefined : ""}>
                    <input type="radio" name="am-zona" checked={ativa === z.id} onChange={() => setAtiva(z.id)} />
                    {E.zonasNomes[z.id]}
                  </label>
                ))}
              </div>
              <div className="ovs-admin-zona">
                <label className="ovs-caixa">
                  <input type="checkbox" checked={zona.visivel} onChange={(e) => mudarZona(ativa, { visivel: e.target.checked })} />
                  <span>{E.mostrar}</span>
                </label>
                {zona.id === "texto" ? (
                  <div className="ovs-campo">
                    <label htmlFor="am-frase">{E.fraseFixa}</label>
                    <input id="am-frase" value={zona.texto ?? ""} placeholder={E.fraseExemplo} onChange={(e) => mudarZona("texto", { texto: e.target.value })} />
                  </div>
                ) : null}
                <div className="ovs-campos">
                  {deslizador(E.posX, "x", 0, 100, 0.5)}
                  {deslizador(E.posY, "y", 0, 100, 0.5)}
                  {deslizador(E.largura, "largura", 20, 100, 1)}
                  {deslizador(E.tamanho, "tamanho", 1.5, 20, 0.1, "")}
                </div>
                <div className="ovs-campo">
                  <span className="ovs-admin-rot">{E.alinhar}</span>
                  <div className="ovs-escolhas" role="radiogroup" aria-label={E.alinhar}>
                    {alinhamentos.map((al) => (
                      <label key={al} className="ovs-chip">
                        <input type="radio" name="am-alinhar" checked={zona.alinhar === al} onChange={() => mudarZona(ativa, { alinhar: al })} />
                        {E.alinhamentos[al]}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="ovs-campo">
                  <span className="ovs-admin-rot">{E.letra}</span>
                  <div className="ovs-escolhas" role="radiogroup" aria-label={E.letra}>
                    {letras.map((l) => (
                      <label key={l.id} className="ovs-chip">
                        <input type="radio" name="am-letra" checked={zona.letra === l.id} onChange={() => mudarZona(ativa, { letra: l.id })} />
                        <span className="ovs-letra-ex" style={{ fontFamily: l.familia, fontStyle: l.italico ? "italic" : "normal" }} aria-hidden="true">
                          Aa
                        </span>
                        {nomeLetra(l, pt.site.paginas.criar.personalizar.letras)}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="ovs-campos">
                  <div className="ovs-campo ovs-admin-cor">
                    <label htmlFor="am-z-cor">{E.corTexto}</label>
                    <input
                      id="am-z-cor"
                      type="color"
                      value={zona.cor ?? base.cores.nome}
                      disabled={!zona.cor}
                      onChange={(e) => mudarZona(ativa, { cor: e.target.value })}
                    />
                  </div>
                  <label className="ovs-caixa">
                    <input type="checkbox" checked={!zona.cor} onChange={(e) => mudarZona(ativa, { cor: e.target.checked ? undefined : base.cores.nome })} />
                    <span>{E.corDoModelo}</span>
                  </label>
                </div>
              </div>
            </fieldset>
          ) : null}

          <fieldset className="ovs-grupo">
            <legend>{E.exemplo}</legend>
            <p className="ovs-grupo-ajuda">{E.exemploAjuda}</p>
            <div className="ovs-campos">
              <div className="ovs-campo">
                <label htmlFor="am-n1">{E.noivo1}</label>
                <input id="am-n1" value={base.exemplo.noivos[0]} onChange={(e) => mudarNoivo(0, e.target.value)} />
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-n2">{E.noivo2}</label>
                <input id="am-n2" value={base.exemplo.noivos[1]} onChange={(e) => mudarNoivo(1, e.target.value)} />
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-data">{E.data}</label>
                <input id="am-data" type="date" value={base.exemplo.data} onChange={(e) => mudarExemplo("data", e.target.value)} />
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-hora">{E.hora}</label>
                <input id="am-hora" type="time" value={base.exemplo.hora} onChange={(e) => mudarExemplo("hora", e.target.value)} />
              </div>
              <div className="ovs-campo">
                <label htmlFor="am-local">{E.local}</label>
                <input id="am-local" value={base.exemplo.local} onChange={(e) => mudarExemplo("local", e.target.value)} />
              </div>
            </div>
          </fieldset>

          <p className="ovs-erro" role="alert">
            {erro}
          </p>
          <div className="ovs-actions">
            <button type="button" className="ovs-btn ovs-btn-dark" onClick={() => guardar(true)}>
              {E.publicar}
            </button>
            <button type="button" className="ovs-btn ovs-btn-line" onClick={() => guardar(false)}>
              {E.guardar}
            </button>
            <button type="button" className="ovs-btn ovs-btn-line" onClick={() => onFechar()}>
              {E.cancelar}
            </button>
          </div>
        </div>
      </div>

      <aside className="ovs-criar-aside ovs-admin-aside" aria-label={E.vista}>
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( ✦ )</span>
          <span>{E.vista}</span>
        </p>
        <div className="ovs-admin-vista" style={{ "--t1": base.cores.fundo, "--t2": base.cores.moldura } as CSSProperties}>
          {origem === "arte" && !src ? (
            <div className="ovs-admin-semarte">{E.arteFundoAjuda}</div>
          ) : (
            <InviteMock
              modelo={modelo}
              grande
              editar={origem === "arte" ? { ativa, onEscolher: setAtiva, onMover: (id, x, y) => mudarZona(id, { x, y }) } : undefined}
            />
          )}
        </div>
        <button type="button" className="ovs-btn ovs-btn-dark ovs-aside-previa" onClick={() => setPrevia(true)} disabled={origem === "arte" && !src}>
          {E.previa}
        </button>
      </aside>

      {previa ? (
        <ConvitePrevia
          modelo={modelo}
          info={infoVazia}
          pers={personalizacaoInicial}
          formato={base.formato === "impresso" ? "impresso" : "digital"}
          onFechar={fecharPrevia}
        />
      ) : null}
    </div>
  )
}
