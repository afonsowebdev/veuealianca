"use client"

// O site do casal (o que o convidado abre pelo link): envelope com selo, topo com o vídeo do modelo
// (ou a fotografia de capa), boas-vindas, história, programa, locais, código de vestuário, alojamento,
// galeria, presentes, perguntas e confirmação de presença. Em português ou inglês, à escolha do convidado.
// O aspeto vem do modelo (data/modelos-site.ts) com o que os noivos mudaram (lib/site.ts, estiloSite).
// O site adapta-se à largura de onde está (moldura do editor, ecrã do convidado), não à do browser.
// No editor (/criar) aparece ao lado do painel, com um botão "Editar" em cada parte.
// Nada sai da página: os mapas não abrem e as respostas não são gravadas (ainda não há back-end).
import * as React from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import { pt, simulacao as SIM } from "@/content/pt"
import { Bx, type Boxicone } from "@/components/ovs/Boxicons"
import { desenhoDe, exemploSite, videoModelo, type ModeloSite } from "@/data/modelos-site"
import { menus, type MenuId } from "@/data/personalizar"
import { faltam } from "@/lib/convite"
import type { Resposta } from "@/lib/simulacao"
import { contentor, escala, rolarAte } from "@/lib/rolar"
import { useContribuicoes, useEscolhas, valorNumero, type Escolha, type FormaOferta } from "@/lib/presentes"
import { quotasPresente } from "@/data/presentes"
import { useConfirmacoes } from "@/lib/confirmacoes"
import { ePartilhaVideo, enviarFicheiros, limitesPartilha, type ResultadoEnvio } from "@/lib/partilha"
import QRCode from "qrcode"
import { dominio, estiloSite, horaPt, ibanBonito, inicial, ordenarMomentos, urlSegura, visivel, type ParteId, type Site } from "@/lib/site"

const S = pt.site.paginas.criar.site
const EX = S.exemplos

export type Lingua = "pt" | "en"
type Rotulos = (typeof S.convidado)[Lingua]

/** A melodia do site: youtubeId toca através do leitor do YouTube (data/melodias.ts ou a ligação dos noivos). */
export type MusicaSite = { nome: string; src?: string; youtubeId?: string; tocarAoAbrir: boolean }

type Props = {
  site: Site
  modelo: ModeloSite
  modo: "editor" | "convidado"
  lingua: Lingua
  onLingua: (l: Lingua) => void
  fotoCapa?: string
  fotos?: string[]
  /** Fotografias de «A nossa história» (a primeira em arco, a segunda em polaroide); sem elas, as da galeria. */
  fotosHistoria?: (string | undefined)[]
  musica?: MusicaSite
  /** Só no editor: abre a parte no painel. */
  onEditar?: (id: ParteId) => void
  /** Link pessoal de um convidado: o nome, os lugares e o que fazer com a resposta. */
  convite?: ConviteSite
  /** Os noivos a ver o site publicado: mostra a confirmação, mas sem formulário. */
  previa?: boolean
}

export type ConviteSite = { nome: string; lugares: number; resposta?: Resposta; onResponder: (r: Resposta) => void }

const dataLonga = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso + "T12:00:00Z"),
  )
/** Ligação para o contacto dos noivos: email, telefone ou, se não for nenhum, sem destino. */
const hrefContacto = (c: string) => {
  if (/@/.test(c)) return `mailto:${c}`
  const n = c.replace(/[^\d+]/g, "")
  return n.length >= 9 ? `tel:${n}` : undefined
}
/** As partes da data, separadas, para o bloco de data do topo (página em secções). */
const partesData = (iso: string, locale: string) => {
  const d = new Date(iso + "T12:00:00Z")
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" }).format(d)
  return { semana: f({ weekday: "long" }), dia: f({ day: "numeric" }), mes: f({ month: "long" }), ano: f({ year: "numeric" }) }
}
const dataCurta = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))


export default function SiteCasal({
  site,
  modelo,
  modo,
  lingua,
  onLingua,
  fotoCapa,
  fotos = [],
  fotosHistoria = [],
  musica,
  onEditar,
  convite,
  previa,
}: Props) {
  const L = S.convidado[lingua]
  const convidado = modo === "convidado"
  const [aTocar, setATocar] = React.useState(false)
  const audio = React.useRef<HTMLAudioElement>(null)
  const raiz = React.useRef<HTMLDivElement>(null)

  // tema claro/escuro automático: segue o aparelho de quem abre (só nos modelos com paleta escura)
  const [tema, setTema] = React.useState<"claro" | "escuro">("claro")
  React.useEffect(() => {
    if (!modelo.coresEscuras) return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const ver = () => setTema(mq.matches ? "escuro" : "claro")
    ver()
    mq.addEventListener("change", ver)
    return () => mq.removeEventListener("change", ver)
  }, [modelo.coresEscuras])
  const temTema = !!modelo.coresEscuras
  const e = estiloSite(modelo, site.pers, temTema ? tema : "claro")
  // desenho próprio do modelo (data/modelos-site/<slug>.ts) e estilos só dele (styles/modelos/<slug>.css, por data-modelo)
  const d = desenhoDe(modelo)
  // --sc-*: cores do site; --cv-*: as mesmas, para as partes partilhadas com a pré-visualização (overstory.css)
  const vars = {
    "--sc-fundo": e.fundo,
    "--sc-alt": e.alt,
    "--sc-tinta": e.tinta,
    "--sc-suave": e.suave,
    "--sc-destaque": e.destaque,
    "--cv-fundo": e.fundo,
    "--cv-nome": e.destaque,
    "--cv-moldura": e.destaque,
    "--cv-letra": e.nomes.familia,
    "--cv-estilo": e.nomes.italico ? "italic" : "normal",
    "--cv-escala": e.nomes.escala,
    "--cv-titulos": e.titulos.familia,
    "--cv-escala-titulos": e.titulos.escala,
    "--cv-titulos-estilo": "normal",
    "--cv-texto": e.texto.familia,
    "--cv-escala-texto": e.texto.escala,
    "--sc-veu": d.veu,
  } as CSSProperties

  // o que falta escrever mostra o exemplo (igual em todos os modelos)
  const n1 = site.nome1.trim() || EX.nomes[0]
  const n2 = site.nome2.trim() || EX.nomes[1]
  const data = site.data || exemploSite.data
  const hora = site.hora || exemploSite.hora
  const cerimonia = { nome: site.locais.cerimonia.nome.trim() || EX.localCerimonia, morada: site.locais.cerimonia.morada.trim() }
  const copo = { nome: site.locais.copo.nome.trim(), morada: site.locais.copo.morada.trim() }
  const monograma = `${inicial(n1, site.inicial1)} & ${inicial(n2, site.inicial2)}`

  const tocar = (sim: boolean) => {
    setATocar(sim)
    const a = audio.current
    if (!a) return
    if (sim) a.play().catch(() => setATocar(false))
    else a.pause()
  }


  // as secções visíveis alternam entre o fundo e o fundo alternativo
  let n = 0
  const bloco = (id: ParteId, nome: string, conteudo: React.ReactNode, className = "") =>
    visivel(site, id) ? (
      <section key={id} className={`cv-bloco sc-bloco ${className}`} data-parte={id} data-alt={n++ % 2 ? "" : undefined} aria-label={nome}>
        {!convidado && onEditar ? (
          <button type="button" className="sc-editar" onClick={() => onEditar(id)}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg>
            {S.editor.editar}
            <span className="ovs-sr">: {S.partes[id].nome}</span>
          </button>
        ) : null}
        {conteudo}
      </section>
    ) : null

  const momentos = ordenarMomentos(site.programa.momentos).filter((m) => m.hora || m.titulo.trim())
  const sugestoes = site.alojamento.sugestoes.filter((x) => x.nome.trim())
  const perguntas = site.perguntas.itens.filter((x) => x.p.trim())
  const temPresentes = site.presentes.mbway.trim() || site.presentes.iban.trim()

  return (
    <div
      ref={raiz}
      className="sc-site"
      style={vars}
      lang={lingua === "en" ? "en" : "pt-PT"}
      data-modo={modo}
      data-escuro={e.escuro ? "" : undefined}
      data-modelo={modelo.slug}
      data-topo={d.topo}
      data-cantos={d.cantos}
      data-titulos={d.titulos}
      data-texto={d.texto}
      data-cabecalho={d.cabecalho}
      data-pagina={d.pagina}
      data-centro={d.centro}
      data-tema={temTema ? tema : undefined}
    >
      <MarcaFundo />
      {musica?.src ? <audio ref={audio} src={musica.src} loop preload="none" /> : null}

      {d.cabecalho === "menu" ? (
        <CabecalhoMenu
          raiz={raiz}
          site={site}
          L={L}
          lingua={lingua}
          onLingua={onLingua}
          iniciais={[inicial(n1, site.inicial1), inicial(n2, site.inicial2)]}
          nomes={`${n1} & ${n2}`}
          aberto
          landing={d.pagina === "landing"}
          centrado={d.pagina === "landing" && d.centro === "aberto"}
          cartoes={d.pagina === "landing" && d.cartoes}
          flor={modelo.ornamentos?.rodape}
        />
      ) : (
      <header className="sc-topo">
        <span className="sc-mono" aria-hidden="true">
          {monograma}
        </span>
        <div className="sc-lingua" role="group" aria-label={L.lingua}>
          {(["pt", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lingua === l} onClick={() => onLingua(l)} lang={l === "en" ? "en" : "pt-PT"}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
      )}

      {d.pagina === "landing" ? (
        <PaginaLanding
          site={site}
          modelo={modelo}
          L={L}
          convidado={convidado}
          onEditar={onEditar}
          fotoCapa={fotoCapa}
          fotos={fotos}
          fotosHistoria={fotosHistoria}
          convite={convite}
          previa={previa}
          nomes={[n1, n2]}
          iniciais={[inicial(n1, site.inicial1), inicial(n2, site.inicial2)]}
          data={data}
          hora={hora}
          cerimonia={cerimonia}
          copo={copo}
          raiz={raiz}
        />
      ) : (
        <div className="cv-convite sc-convite">
          {/* ——— capa: vídeo do modelo (ou a fotografia dos noivos) em ecrã inteiro ——— */}
          <section className="sc-hero" data-parte="capa" aria-label={S.partes.capa.nome}>
            {!convidado && onEditar ? (
              <button type="button" className="sc-editar" onClick={() => onEditar("capa")}>
                {S.editor.editar}
                <span className="ovs-sr">: {S.partes.capa.nome}</span>
              </button>
            ) : null}
            <div className="sc-hero-media" aria-hidden="true">
              <CapaMedia site={site} modelo={modelo} fotoCapa={fotoCapa} sizes="100vw" />
            </div>
            <div className="sc-hero-t">
              <p className="sc-hero-k">{L.vamosCasar}</p>
              <h1 className="sc-hero-n">
                {n1} <em>&amp;</em> {n2}
              </h1>
              <p className="sc-hero-d">
                {dataLonga(data, L.locale)} · {horaPt(hora)}
              </p>
            </div>
          </section>
          {site.contagem ? (
            <section className="sc-faixa" aria-label={L.contagem}>
              <Contagem data={data} hora={hora} L={L} />
            </section>
          ) : null}

          {bloco(
            "boasVindas",
            S.partes.boasVindas.nome,
            <>
              {site.boasVindas.titulo.trim() ? <h2 className="sc-h2">{site.boasVindas.titulo.trim()}</h2> : null}
              <div className="cv-texto">
                <p>{site.boasVindas.texto.trim()}</p>
              </div>
              <p className="sc-assina">
                {n1} <em>&amp;</em> {n2}
              </p>
            </>,
          )}

          {bloco(
            "historia",
            S.partes.historia.nome,
            <>
              <h3 className="cv-h">{L.historia}</h3>
              {site.historia.titulo.trim() ? <h2 className="sc-h2">{site.historia.titulo.trim()}</h2> : null}
              <p className="sc-p">{site.historia.texto.trim()}</p>
            </>,
          )}

          {bloco(
            "programa",
            S.partes.programa.nome,
            <>
              <h3 className="cv-h">{L.programa}</h3>
              <ol className="cv-prog sc-prog">
                {momentos.map((m) => (
                  <li key={m.id}>
                    <b>{horaPt(m.hora)}</b>
                    <span>
                      {m.titulo}
                      {m.local.trim() ? <small>{m.local.trim()}</small> : null}
                    </span>
                  </li>
                ))}
              </ol>
            </>,
          )}

          {bloco(
            "locais",
            S.partes.locais.nome,
            <Locais
              L={L}
              lista={
                site.locais.mesmoLocal || !copo.nome
                  ? [{ t: site.locais.mesmoLocal ? `${L.cerimonia} · ${L.copo}` : L.cerimonia, ...cerimonia }]
                  : [
                      { t: L.cerimonia, ...cerimonia },
                      { t: L.copo, ...copo },
                    ]
              }
            />,
          )}

          {bloco(
            "vestuario",
            S.partes.vestuario.nome,
            <>
              <h3 className="cv-h">{L.vestuario}</h3>
              <p className="sc-p">{site.vestuario.texto.trim()}</p>
            </>,
          )}

          {bloco(
            "alojamento",
            S.partes.alojamento.nome,
            <>
              <h3 className="cv-h">{L.alojamento}</h3>
              {site.alojamento.texto.trim() ? <p className="sc-p">{site.alojamento.texto.trim()}</p> : null}
              {sugestoes.length ? (
                <ul className="sc-cartoes">
                  {sugestoes.map((x) => (
                    <li key={x.id} className="cv-local">
                      <p className="cv-local-n">{x.nome}</p>
                      {x.texto.trim() ? <p className="cv-local-m">{x.texto.trim()}</p> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </>,
          )}

          {bloco(
            "galeria",
            S.partes.galeria.nome,
            <>
              <h3 className="cv-h">{L.galeria}</h3>
              {fotos.length ? (
                <ul className="sc-galeria">
                  {fotos.map((f, i) => (
                    <li key={f}>
                      <Image src={f} alt="" fill sizes="(max-width: 480px) 45vw, 200px" unoptimized />
                      <span className="ovs-sr">{i + 1}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sc-vazio">{L.galeriaVazia}</p>
              )}
            </>,
          )}

          {bloco(
            "presentes",
            S.partes.presentes.nome,
            <>
              <h3 className="cv-h">{L.presentes}</h3>
              {site.presentes.texto.trim() ? <p className="sc-p">{site.presentes.texto.trim()}</p> : null}
              {temPresentes ? (
                <div className="sc-cartoes">
                  {site.presentes.mbway.trim() ? <Copiar L={L} rotulo={L.mbway} valor={site.presentes.mbway.trim()} /> : null}
                  {site.presentes.iban.trim() ? (
                    <Copiar
                      L={L}
                      rotulo={L.iban}
                      valor={ibanBonito(site.presentes.iban)}
                      copia={site.presentes.iban.replace(/\s+/g, "").toUpperCase()}
                      nota={site.presentes.titular.trim() ? `${L.titular}: ${site.presentes.titular.trim()}` : undefined}
                    />
                  ) : null}
                </div>
              ) : null}
            </>,
          )}

          {bloco(
            "partilha",
            S.partes.partilha.nome,
            <>
              <h3 className="cv-h">{L.landing.partilhaT}</h3>
              <PartilhaFotos site={site} L={L} convidado={convidado} quem={convite?.nome} />
            </>,
          )}

          {bloco(
            "perguntas",
            S.partes.perguntas.nome,
            <>
              <h3 className="cv-h">{L.perguntas}</h3>
              <div className="sc-perguntas">
                {perguntas.map((x) => (
                  <details key={x.id}>
                    <summary>{x.p}</summary>
                    <p>{x.r}</p>
                  </details>
                ))}
              </div>
            </>,
          )}

          {bloco("confirmacao", S.partes.confirmacao.nome, <Confirmacao site={site} L={L} convite={convite} previa={previa} />, "cv-rsvp")}

          <footer className="cv-fim">
            <p className="cv-fim-nomes">
              {n1} <em>&amp;</em> {n2}
            </p>
          </footer>
        </div>
      )}

      {convidado && musica ? (
        <button
          type="button"
          className="cv-musica"
          aria-pressed={aTocar}
          onClick={() => tocar(!aTocar)}
          aria-label={(aTocar ? L.musicaDesligar : L.musicaLigar) + " · " + musica.nome}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="16.5" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            {aTocar ? null : <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
          </svg>
        </button>
      ) : null}
    </div>
  )
}

/* ———————————————————————— página em secções (desenho.pagina = "landing") ————————————————————————
   O desenho que o Francisco entregou para o Rosas Brancas (11 partes). Os mesmos dados e as mesmas partes
   do site (data-parte), noutra disposição. Onde ainda não há fotografia fica um espaço reservado (com o nome
   só no editor). Os ornamentos (raminhos, folhas, flores, envelope) são desenhados aqui. Estilos: .lp-* em
   site-casal.css; o dourado vem de --lp-ouro (styles/modelos/<slug>.css). */

type Icone = Boxicone

/** Ícones da página: Boxicons (components/ovs/Boxicons.tsx). */
const Ic = ({ i, t = 22 }: { i: Icone; t?: number }) => <Bx i={i} t={t} className="lp-ic" />

/** Ramo de folhas grande, ao lado da história. */
const Ramo = () => (
  <svg className="lp-ramo" viewBox="0 0 200 260" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M40 250C70 190 96 120 170 20" />
    {[
      [58, 214, -1], [70, 190, 1], [80, 166, -1], [93, 142, 1], [104, 118, -1], [118, 94, 1], [131, 72, -1], [146, 50, 1], [158, 34, -1],
    ].map(([x, y, l]) => (
      <g key={`${x}-${y}`}>
        <path
          d={l < 0 ? `M${x} ${y}c-26-2-40-16-44-34 22 2 38 14 44 34z` : `M${x} ${y}c24-8 36-24 36-42-20 6-34 20-36 42z`}
          fill="currentColor"
          fillOpacity=".14"
        />
        <path d={l < 0 ? `M${x} ${y}c-14-8-26-18-36-28` : `M${x} ${y}c12-12 20-24 28-36`} strokeWidth=".7" />
      </g>
    ))}
  </svg>
)

/** Ramo de flores pequenas brancas (faixa de confirmação). */
const Flores = () => {
  const p: [number, number, number][] = [
    [40, 30, 9], [66, 22, 7], [88, 40, 10], [54, 58, 8], [112, 26, 7], [104, 64, 9], [76, 82, 7], [130, 50, 8], [48, 96, 7], [126, 90, 9], [96, 110, 7], [140, 120, 8], [70, 128, 6],
  ]
  return (
    <svg className="lp-flores" viewBox="0 0 170 160" aria-hidden="true">
      <g stroke="color-mix(in oklab,var(--lp-ouro) 70%,transparent)" strokeWidth=".8" fill="none">
        {p.map(([x, y]) => (
          <path key={`h${x}-${y}`} d={`M${x} ${y}Q${(x + 160) / 2} ${(y + 170) / 2 - 10} 160 165`} />
        ))}
      </g>
      {p.map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-r * 0.45} rx={r * 0.32} ry={r * 0.5} transform={`rotate(${a})`} fill="#fffaf3" />
          ))}
          <circle r={r * 0.22} fill="var(--lp-ouro)" />
        </g>
      ))}
    </svg>
  )
}

/** O envelope com selo de cera da faixa de confirmação. */
const EnvelopeSelo = () => (
  <svg className="lp-envelope" viewBox="0 0 240 170" aria-hidden="true">
    <g transform="rotate(-14 120 85)">
      <rect x="22" y="26" width="196" height="122" rx="5" fill="#f8efe4" />
      <path d="M22 148l78-62M218 148l-78-62" fill="none" stroke="#e3d3bf" strokeWidth="1.2" />
      <path d="M22 30l98 72 98-72" fill="#fbf4ea" stroke="#e3d3bf" strokeWidth="1.2" />
      <circle cx="120" cy="100" r="19" fill="var(--lp-ouro)" />
      <circle cx="120" cy="100" r="14" fill="none" stroke="color-mix(in oklab,#000 18%,var(--lp-ouro))" strokeWidth="1.2" />
      <path d="M120 108s-7-4.4-7-9.6a3.8 3.8 0 0 1 7-2.4 3.8 3.8 0 0 1 7 2.4c0 5.2-7 9.6-7 9.6z" fill="color-mix(in oklab,#000 22%,var(--lp-ouro))" />
    </g>
  </svg>
)

/** O ícone de cada momento do programa, pelo título. */
const iconeMomento = (t: string): Icone => {
  const x = t.toLowerCase()
  if (/cerim|igreja|ceremony|church/.test(x)) return "aliancas"
  if (/foto|photo/.test(x)) return "camara"
  if (/cocktail|rece[cç]|boas-vindas|welcome|drinks|brinde/.test(x)) return "copos"
  if (/jantar|almo[cç]o|dinner|lunch|copo-d/.test(x)) return "talheres"
  if (/bolo|pista|festa|dan[cç]|m[uú]sica|party|dance|cake/.test(x)) return "musica"
  return "relogio"
}

/** Espaço reservado para uma fotografia que os noivos ainda não puseram. */
const Reservado = ({ nome, icone, mostrar }: { nome: string; icone: Icone; mostrar: boolean }) => (
  <span className="lp-reservado" aria-hidden="true">
    <Ic i={icone} t={28} />
    {mostrar ? <small>{nome}</small> : null}
  </span>
)

/** A data do cartão do topo (Luz Quente) como num convite: dia da semana, o dia em grande, o mês e o ano, e a hora. */
function DataCartao({ data, hora, locale }: { data: string; hora: string; locale: string }) {
  const d = new Date(`${data}T12:00:00`)
  if (Number.isNaN(d.getTime())) return null
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o).format(d)
  return (
    <p className="lpc-data">
      <span className="lpc-data-sem">{f({ weekday: "long" })}</span>
      <span className="lpc-data-linha">
        <span>{f({ month: "long" })}</span>
        <strong>{f({ day: "numeric" })}</strong>
        <span>{f({ year: "numeric" })}</span>
      </span>
      {hora ? <span className="lpc-data-hora">{hora}</span> : null}
    </p>
  )
}

function ContagemCartao({ data, hora, L }: { data: string; hora: string; L: Rotulos }) {
  const [agora, setAgora] = React.useState<number>()
  React.useEffect(() => {
    setAgora(Date.now())
    const id = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  if (agora == null) return <div className="lp-contagem" aria-hidden="true" />
  const f = faltam(data, hora, agora)
  if (f.passou) return <p className="lp-contagem lp-contagem-fim">{L.jaFoi}</p>
  const segundos = Math.floor(((new Date(`${data}T${hora || "12:00"}:00`).getTime() - agora) / 1000) % 60)
  const dois = (n: number) => String(n).padStart(2, "0")
  return (
    <div
      className="lp-contagem"
      role="timer"
      aria-label={`${L.contagem}: ${f.dias} ${L.dias}, ${f.horas} ${L.horas}, ${f.minutos} ${L.minutos}`}
    >
      <p className="lp-contagem-k" aria-hidden="true">
        {L.contagem}
      </p>
      <p className="lp-contagem-dias" aria-hidden="true">
        <strong>{f.dias}</strong>
        <span>{L.dias}</span>
      </p>
      <span className="lp-contagem-sep" aria-hidden="true">
        <Ic i="coracao" t={11} />
      </span>
      <dl className="lp-contagem-resto" aria-hidden="true">
        {(
          [
            [dois(f.horas), L.horas],
            [dois(f.minutos), L.minutos],
            [dois(Math.max(0, segundos)), L.landing.segundos],
          ] as const
        ).map(([n, r]) => (
          <div key={r}>
            <dd>{n}</dd>
            <dt>{r}</dt>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Só endereços http(s) das próprias redes: um «javascript:» escrito no campo nunca chega a um link. */
const HOSTS_REDES = { instagram: ["instagram.com"], facebook: ["facebook.com", "fb.com"], youtube: ["youtube.com", "youtu.be"] } as const
function urlRede(k: keyof typeof HOSTS_REDES, v: string): string | undefined {
  try {
    const u = new URL(v.trim())
    if (u.protocol !== "https:" && u.protocol !== "http:") return undefined
    const h = u.hostname.toLowerCase().replace(/\.$/, "")
    return HOSTS_REDES[k].some((d) => h === d || h.endsWith("." + d)) ? u.href : undefined
  } catch {
    return undefined
  }
}

const ROMANOS = ["I", "II", "III", "IV"]

/** Fotografia de flores decorativa (ornamentos do modelo); entra com um efeito quando aparece no ecrã (data-entrar). */
const Orn = ({ src, className, de = "baixo" }: { src?: string; className: string; de?: "baixo" | "direita" | "esquerda" | "cima" }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={"lp-orn " + className} src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" data-entrar={de} />
  ) : null

/** Pétalas que caem sem parar no topo: posição na largura (%), largura (px), duração da queda (s), atraso (s, negativo
    para já estarem a meio do caminho ao abrir) e balanço lateral (px). */
const PETALAS_TOPO: [number, number, number, number, number][] = [
  [3, 26, 13, -2, 40],
  [10, 20, 16, -9, -30],
  [17, 32, 12, -5, 50],
  [24, 18, 18, -13, -24],
  [31, 24, 14, -1, 36],
  [39, 22, 17, -11, -44],
  [47, 30, 13, -7, 30],
  [55, 18, 19, -3, -36],
  [62, 28, 15, -12, 46],
  [69, 20, 16, -6, -28],
  [76, 34, 12, -10, 38],
  [83, 22, 18, -4, -42],
  [90, 26, 14, -8, 32],
  [96, 18, 17, -14, -26],
]

/** Visor da galeria: ecrã inteiro (dentro do aparelho também), setas, teclado, deslizar e miniaturas. */
function Visor({ fotos, i, setI, T }: { fotos: string[]; i: number; setI: (i: number | null) => void; T: Rotulos["landing"] }) {
  const raiz = React.useRef<HTMLDivElement>(null)
  const fechar = React.useRef<HTMLButtonElement>(null)
  const toque = React.useRef<number | null>(null)
  const n = fotos.length
  // direção da última mudança, para a fotografia nova entrar do lado certo
  const [dir, setDir] = React.useState<"seg" | "ant" | "">("")
  const ir = (d: number) => (setDir(d > 0 ? "seg" : "ant"), setI((i + d + n) % n))
  const saltar = (k: number) => (setDir(k > i ? "seg" : "ant"), setI(k))

  // a miniatura aberta fica sempre ao centro da fita. A posição calcula-se pelas medidas finais (--mini-w, --mini-wa, gap),
  // sem esperar que as miniaturas acabem de mudar de tamanho: a fita anda ao mesmo tempo que a fotografia
  const fita = React.useRef<HTMLOListElement>(null)
  React.useLayoutEffect(() => {
    const f = fita.current
    const primeira = f?.firstElementChild as HTMLElement | null
    if (!f || !primeira) return
    const cs = getComputedStyle(f)
    const w = parseFloat(cs.getPropertyValue("--mini-w")) || 38
    const wa = parseFloat(cs.getPropertyValue("--mini-wa")) || 60
    const gap = parseFloat(cs.columnGap) || 6
    const alvo = primeira.offsetLeft + i * (w + gap) + wa / 2 - f.clientWidth / 2
    f.scrollTo({ left: alvo, behavior: f.dataset.pronta ? "smooth" : "auto" })
    f.dataset.pronta = "1"
  }, [i])

  // carrega já as vizinhas, para a troca ser imediata
  React.useEffect(() => {
    if (n < 2) return
    ;[fotos[(i + 1) % n], fotos[(i - 1 + n) % n]].forEach((src) => {
      const im = new window.Image()
      im.src = src
    })
  }, [i, n, fotos])

  React.useEffect(() => {
    const antes = document.activeElement as HTMLElement | null
    fechar.current?.focus()
    // a página por trás não rola enquanto o visor está aberto
    const sc = (raiz.current?.closest("[data-scroll]") as HTMLElement | null) ?? document.documentElement
    const ov = sc.style.overflow
    sc.style.overflow = "hidden"
    return () => {
      sc.style.overflow = ov
      antes?.focus?.()
    }
  }, [])

  React.useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null)
      else if (e.key === "ArrowRight") {
        setDir("seg")
        setI((i + 1) % n)
      } else if (e.key === "ArrowLeft") {
        setDir("ant")
        setI((i - 1 + n) % n)
      }
      else if (e.key === "Tab" && raiz.current) {
        const f = Array.from(raiz.current.querySelectorAll<HTMLElement>("button"))
        const p = f[0], u = f[f.length - 1]
        if (e.shiftKey && document.activeElement === p) {
          e.preventDefault()
          u.focus()
        } else if (!e.shiftKey && document.activeElement === u) {
          e.preventDefault()
          p.focus()
        }
      } else return
      if (e.key !== "Tab") e.preventDefault()
    }
    window.addEventListener("keydown", tecla)
    return () => window.removeEventListener("keydown", tecla)
  }, [i, n, setI])

  return (
    <div className="lp-visor-ancora">
      <div ref={raiz} className="lp-visor" role="dialog" aria-modal="true" aria-label={T.visor}>
        {/* o fundo é a própria fotografia, muito desfocada e escurecida; muda com ela */}
        <div key={fotos[i]} className="lp-visor-fundo" aria-hidden="true" style={{ backgroundImage: `url("${fotos[i]}")` }} />
        <div className="lp-visor-topo">
          <p className="lp-visor-n" aria-live="polite">
            <em>{String(i + 1).padStart(2, "0")}</em>
            <span aria-hidden="true" />
            {String(n).padStart(2, "0")}
          </p>
          <button ref={fechar} type="button" className="lp-visor-fechar" onClick={() => setI(null)} aria-label={T.visorFechar}>
            <Bx i="fechar" />
          </button>
        </div>
        <figure
          className="lp-visor-foto"
          onPointerDown={(e) => (toque.current = e.clientX)}
          onPointerUp={(e) => {
            const d = toque.current === null ? 0 : e.clientX - toque.current
            toque.current = null
            if (Math.abs(d) > 40) ir(d < 0 ? 1 : -1)
          }}
        >
          <Image key={fotos[i]} src={fotos[i]} alt="" fill sizes="90vw" unoptimized data-dir={dir || undefined} draggable={false} />
        </figure>
        {n > 1 ? (
          <>
            <button type="button" className="lp-visor-seta" data-lado="ant" onClick={() => ir(-1)} aria-label={T.visorAnterior}>
              <Bx i="seta" />
            </button>
            <button type="button" className="lp-visor-seta" data-lado="seg" onClick={() => ir(1)} aria-label={T.visorSeguinte}>
              <Bx i="seta" />
            </button>
          </>
        ) : null}
        <div className="lp-visor-base">
          {n > 1 ? (
            <ol ref={fita} className="lp-visor-mini">
              {fotos.map((f, k) => (
                <li key={f}>
                  <button type="button" onClick={() => saltar(k)} aria-label={T.visorIr(k + 1)} aria-current={k === i || undefined}>
                    <Image src={f} alt="" fill sizes="64px" unoptimized />
                  </button>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PaginaLanding({
  site,
  modelo,
  L,
  convidado,
  onEditar,
  fotoCapa,
  fotos,
  fotosHistoria,
  convite,
  previa,
  nomes,
  iniciais,
  data,
  hora,
  cerimonia,
  copo,
  raiz,
}: {
  site: Site
  modelo: ModeloSite
  L: Rotulos
  convidado: boolean
  onEditar?: (id: ParteId) => void
  fotoCapa?: string
  fotos: string[]
  fotosHistoria: (string | undefined)[]
  convite?: ConviteSite
  previa?: boolean
  nomes: [string, string]
  iniciais: [string, string]
  data: string
  hora: string
  cerimonia: { nome: string; morada: string }
  copo: { nome: string; morada: string }
  raiz: React.RefObject<HTMLDivElement>
}) {
  const T = L.landing
  const orn = modelo.ornamentos
  // efeito de entrada: cada [data-entrar] ganha data-visto quando aparece no ecrã (também dentro dos aparelhos)
  React.useEffect(() => {
    const r = raiz.current
    if (!r) return
    const els = Array.from(r.querySelectorAll<HTMLElement>("[data-entrar]:not([data-visto])"))
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-visto", ""))
      return
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((x) => {
          if (!x.isIntersecting) return
          x.target.setAttribute("data-visto", "")
          io.unobserve(x.target)
        }),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
  const [historiaToda, setHistoriaToda] = React.useState(false)
  const [rsvpAberto, setRsvpAberto] = React.useState(!!convite?.resposta)
  // abrir com suavidade: monta, no fotograma seguinte abre (a altura cresce e a carta sobe); ao fechar, recolhe e só depois desmonta
  const [rsvpMontado, setRsvpMontado] = React.useState(rsvpAberto)
  const [rsvpFase, setRsvpFase] = React.useState<"fechado" | "a-abrir" | "aberto">(rsvpAberto ? "aberto" : "fechado")
  const rsvpPrimeira = React.useRef(true)
  React.useEffect(() => {
    if (rsvpPrimeira.current) {
      rsvpPrimeira.current = false
      return
    }
    let t = 0
    let f = 0
    if (rsvpAberto) {
      setRsvpMontado(true)
      f = requestAnimationFrame(() => {
        f = requestAnimationFrame(() => setRsvpFase("a-abrir"))
      })
      t = window.setTimeout(() => setRsvpFase("aberto"), 900)
    } else {
      setRsvpFase("fechado")
      t = window.setTimeout(() => setRsvpMontado(false), 700)
    }
    return () => {
      cancelAnimationFrame(f)
      window.clearTimeout(t)
    }
  }, [rsvpAberto])
  const [notaMapa, setNotaMapa] = React.useState(false)
  const reservar = !convidado
  // desenho em cartões (Luz Quente): a lista de presentes e as sugestões de alojamento abrem por baixo dos cartões
  const cartoes = desenhoDe(modelo).cartoes
  const [presentesAberto, setPresentesAberto] = React.useState(false)
  const [alojAberto, setAlojAberto] = React.useState(false)
  // desenho em cartões: o separador aberto (confirmação, presentes, vestuário, alojamento)
  type Aba = "confirmacao" | "presentes" | "vestuario" | "alojamento"
  const [aba, setAba] = React.useState<Aba>("confirmacao")
  const abaRefs = React.useRef<Partial<Record<Aba, HTMLButtonElement | null>>>({})
  React.useEffect(() => {
    const r = raiz.current
    if (!r) return
    const ver = (e: Event) => {
      const x = (e as CustomEvent<string>).detail
      if (x === "confirmacao" || x === "presentes" || x === "vestuario" || x === "alojamento") setAba(x)
    }
    r.addEventListener("va-parte", ver)
    return () => r.removeEventListener("va-parte", ver)
  }, [raiz])
  const [visor, setVisor] = React.useState<number | null>(null)

  const ir = (id: string) => {
    const r = raiz.current
    if (!r) return
    const topo = r.querySelector<HTMLElement>(".sc-topo")
    rolarAte(r, r.querySelector<HTMLElement>(`[data-parte="${id}"]`), topo?.offsetHeight ?? 0)
  }
  const confirmar = () => {
    setRsvpAberto(true)
    ir("confirmacao")
  }
  const abrirRsvp = () => {
    const abrir = !rsvpAberto
    setRsvpAberto(abrir)
    if (abrir)
      window.setTimeout(() => {
        const r = raiz.current
        if (!r) return
        const topo = r.querySelector<HTMLElement>(".sc-topo")
        rolarAte(r, r.querySelector<HTMLElement>(".lp-form-abre"), (topo?.offsetHeight ?? 0) + 24)
      }, 160)
  }
  const abrirPresentes = () => {
    if (desenhoDe(modelo).cartoes) setPresentesAberto(true)
    ir("presentes")
  }
  // o QR code das fotos abre o site com #fotos: desce até à secção de enviar
  React.useEffect(() => {
    if (window.location.hash !== "#fotos") return
    const t = window.setTimeout(() => ir("partilha"), 700)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir
  }, [])
  // «Confirmar presença» do cabeçalho também abre o formulário
  React.useEffect(() => {
    const r = raiz.current
    if (!r) return
    const abrir = () => setRsvpAberto(true)
    r.addEventListener("va-confirmar", abrir)
    return () => r.removeEventListener("va-confirmar", abrir)
  }, [raiz])

  const editar = (id: ParteId) =>
    !convidado && onEditar ? (
      <button type="button" className="sc-editar" onClick={() => onEditar(id)}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
        {S.editor.editar}
        <span className="ovs-sr">: {S.partes[id].nome}</span>
      </button>
    ) : null

  const ver = (id: ParteId) => visivel(site, id)
  const momentos = ordenarMomentos(site.programa.momentos).filter((m) => m.hora || m.titulo.trim())
  const sugestoes = site.alojamento.sugestoes.filter((x) => x.nome.trim())
  const perguntas = site.perguntas.itens.filter((x) => x.p.trim())
  const desejos = site.presentes.itens.filter((x) => x.nome.trim())
  const objetos = desejos.filter((x) => !x.lua)
  const { escolhas, eu, escolher, anular } = useEscolhas(site.endereco || "exemplo")
  // já confirmou? (com link pessoal, a resposta do convite; na demonstração, a deste aparelho)
  const confMinha = useConfirmacoes(site.endereco || "exemplo").minha
  const confirmado = !previa && !!(convite ? convite.resposta : confMinha)
  // os presentes só se escolhem depois de responder (na pré-visualização dos noivos fica tudo aberto)
  const trancado = !previa && !confirmado
  const { registar } = useContribuicoes(site.endereco || "exemplo")
  const mb = site.presentes.mbway.trim()
  const iban = site.presentes.iban.replace(/\s+/g, "").toUpperCase()
  const bic = site.presentes.bic.trim().toUpperCase()
  const express = site.presentes.express.trim()
  const titular = site.presentes.titular.trim() ? `${L.titular}: ${site.presentes.titular.trim()}` : undefined
  const temDinheiro = !!(mb || iban || express)
  const locais =
    site.locais.mesmoLocal || !copo.nome
      ? [{ t: T.localK, ...cerimonia }]
      : [
          { t: L.cerimonia, ...cerimonia },
          { t: L.copo, ...copo },
        ]
  const historia = site.historia.texto.trim()
  const historiaCurta = historia.length > 220 && !historiaToda ? historia.slice(0, historia.lastIndexOf(" ", 200)) + "…" : historia
  const atalhos = (
    [
      ["historia", "coracao"],
      ["programa", "calendario"],
      ["locais", "local"],
      ["vestuario", "cabide"],
      ["alojamento", "cama"],
      ["galeria", "galeria"],
      ["presentes", "presente"],
      ["perguntas", "pergunta"],
    ] as const
  ).filter(([id]) => ver(id))
  const cores = ["var(--sc-destaque)", "color-mix(in oklab,var(--lp-ouro) 70%,var(--sc-alt))", "color-mix(in oklab,var(--sc-alt) 70%,var(--sc-destaque) 8%)"]
  const c = site.confirmacao
  const redes = (
    [
      ["instagram", urlRede("instagram", c.instagram)],
      ["facebook", urlRede("facebook", c.facebook)],
      ["youtube", urlRede("youtube", c.youtube)],
    ] as const
  ).filter((r): r is readonly [(typeof r)[0], string] => !!r[1])

  const kicker = (t: string, linhas: "ambas" | "esquerda" | "nenhuma" = "nenhuma") => (
    <p className="lp-k" data-linhas={linhas === "nenhuma" ? undefined : linhas}>
      {t}
    </p>
  )

  const formRsvp = rsvpMontado || confirmado ? (
            <div className="lp-form-abre" data-fase={confirmado ? "aberto" : rsvpFase}>
              <div className="lp-form-abre-i">
                <div className="lp-form cv-rsvp" data-confirmado={confirmado || undefined}>
                  {previa ? (
                    <Confirmacao site={site} L={L} convite={convite} previa={previa} />
                  ) : (
                    <ConfirmacaoCarta site={site} L={L} convite={convite} envelope={orn?.envelopeResposta} />
                  )}
                </div>
              </div>
            </div>
          ) : null
  const blocoPresentes = ver("presentes") ? (
        <section className="lp-sec lp-presentes" data-parte="presentes" aria-label={S.partes.presentes.nome}>
          {editar("presentes")}
          <div className="lp-oferta">
            <div className="lp-oferta-foto" data-entrar="esquerda" aria-hidden="true">
              <Image
                src={fotos[2] ?? fotos[0] ?? videoModelo(modelo.slug).capa}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 60vw"
                unoptimized
              />
            </div>
            <div className="lp-oferta-cartao" data-entrar="direita">
              <Orn src={orn?.presentes} className="lp-orn-presentes" de="direita" />
              <span className="lp-presentes-medalha" aria-hidden="true">
                <Ic i="presente" t={22} />
              </span>
              {kicker(T.presentesK, "ambas")}
              <h2 className="lp-h2">{T.presentesT}</h2>
              {site.presentes.texto.trim() ? <p className="lp-p">{site.presentes.texto.trim()}</p> : null}
              {temDinheiro ? (
                <dl className="lp-oferta-dados">
                  {mb ? <Dado L={L} rotulo={L.mbway} icone="telemovel" valor={mb} /> : null}
                  {iban ? <Dado L={L} rotulo={L.iban} icone="transferencia" valor={ibanBonito(iban)} copia={iban} nota={titular} /> : null}
                  {iban && bic ? <Dado L={L} rotulo={T.bic} icone="globo" valor={bic} nota={T.bicNota} /> : null}
                  {express ? <Dado L={L} rotulo={T.express} icone="telemovel" valor={express} /> : null}
                </dl>
              ) : (
                <p className="lp-p lp-aviso" role="status">
                  {T.presentesVazio}
                </p>
              )}
              <p className="lp-direto">
                <Ic i="escudo" t={16} />
                {T.direto}
              </p>
            </div>
          </div>

          {desejos.length ? (
            <div className="lp-desejos">
              <Orn src={orn?.petalas?.[1]} className="lp-orn-desejos" de="cima" />
              <p className="lp-desejos-k">
                <span aria-hidden="true" />
                {T.desejosK}
                <span aria-hidden="true" />
              </p>
              {objetos.length ? (
                <p className="lp-desejos-conta" aria-live="polite">
                  {T.porEscolher(objetos.filter((x) => !x.oferecido && !escolhas[x.id]).length, objetos.length)}
                </p>
              ) : null}
              {trancado ? (
                <div className="lp-primeiro" role="note">
                  <span className="lp-primeiro-ic" aria-hidden="true">
                    <Ic i="cadeado" t={18} />
                  </span>
                  <div>
                    <p className="lp-primeiro-t">{T.primeiroT}</p>
                    <p className="lp-primeiro-p">{T.primeiroTexto}</p>
                  </div>
                  <button type="button" className="lp-b lp-b-cheio lp-primeiro-b" onClick={confirmar}>
                    <Ic i="check" t={16} />
                    {T.primeiroB}
                  </button>
                </div>
              ) : null}
              <ul className="lp-desejos-l">
                {desejos.map((x, i) => (
                  <Desejo
                    key={x.id}
                    L={L}
                    dados={{ mb, iban, titular }}
                    item={x}
                    i={i}
                    convidado={convidado}
                    escolha={escolhas[x.id]}
                    minha={!!escolhas[x.id] && escolhas[x.id].aparelho === eu}
                    onEscolher={(nome, forma, mensagem) => escolher(x.id, nome, forma, mensagem)}
                    onAnular={() => anular(x.id)}
                    trancado={trancado}
                    onConfirmar={confirmar}
                    lua={
                      x.lua ? (
                        <ContribuirLua L={L} dados={{ mb, iban, titular }} onRegistar={(c) => registar({ ...c, item: x.id })} />
                      ) : null
                    }
                  />
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null

  return (
    <div className="cv-convite sc-convite lp" data-cartoes={cartoes ? "" : undefined}>
      {visor !== null && fotos.length ? <Visor fotos={fotos} i={Math.min(visor, fotos.length - 1)} setI={setVisor} T={T} /> : null}
      {/* 2 · topo */}
      {cartoes ? (
        <section className="lp-hero lpc-hero" data-parte="capa" aria-label={S.partes.capa.nome}>
          {editar("capa")}
          <div className="lpc-hero-media" aria-hidden="true">
            <CapaMedia site={site} modelo={modelo} fotoCapa={fotoCapa} sizes="100vw" />
          </div>
          {orn?.petalas?.length ? (
            <div className="lp-petalas" aria-hidden="true" data-entrar="">
              {PETALAS_TOPO.map(([x, w, dur, atraso, balanco], i) => (
                <span
                  key={i}
                  className="lp-petala"
                  style={
                    {
                      left: `${x}%`,
                      "--w": `${w}px`,
                      "--dur": `${dur}s`,
                      "--atraso": `${atraso}s`,
                      "--balanco": `${balanco}px`,
                    } as CSSProperties
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={orn.petalas![i % orn.petalas!.length]} alt="" decoding="async" />
                </span>
              ))}
            </div>
          ) : null}
          <div className="lpc-hero-in">
            <div className="lpc-hero-t">
              {kicker(L.vamosCasar, "ambas")}
              <h1 className="lp-nomes">
                {nomes[0]} <em>&amp;</em> {nomes[1]}
              </h1>
              <span className="lp-coracao" aria-hidden="true">
                <Ic i="coracao" t={18} />
              </span>
              {ver("boasVindas") ? (
                <p className="lp-hero-p" data-parte="boasVindas">
                  {site.boasVindas.texto.trim()}
                </p>
              ) : null}
              <div className="lp-botoes">
                {ver("confirmacao") ? (
                  <button type="button" className="lp-b lpc-b-branco" onClick={confirmar}>
                    <Ic i="check" t={18} />
                    {T.botoes.confirmar}
                  </button>
                ) : null}
                {ver("presentes") ? (
                  <button type="button" className="lp-b lpc-b-vidro" onClick={abrirPresentes}>
                    <Ic i="presente" t={18} />
                    {T.botoes.presentes}
                  </button>
                ) : null}
              </div>
            </div>
            {/* o cartão de vidro: data, hora, local (com o mapa) e a contagem */}
            <aside className="lpc-info" data-parte="locais" aria-label={S.partes.locais.nome}>
              {orn?.rodape ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="lpc-info-ramo lpc-info-rosas" src={orn.rodape} alt="" aria-hidden="true" decoding="async" />
              ) : null}
              {data ? <DataCartao data={data} hora={horaPt(hora)} locale={L.locale} /> : null}
              <ul className="lpc-info-l">
                {ver("locais")
                  ? locais.map((l) => (
                      <li key={l.t}>
                        <Ic i="local" t={22} />
                        <span>
                          {locais.length > 1 ? <small>{l.t}</small> : null}
                          {l.nome}
                          {l.morada ? <small>{l.morada}</small> : null}
                          <button type="button" className="lpc-info-mapa" onClick={() => setNotaMapa(true)}>
                            {L.landing.cartoes.verMapa}
                          </button>
                        </span>
                      </li>
                    ))
                  : null}
              </ul>
              <p className="cv-nota lpc-info-nota" role="status">
                {notaMapa ? L.mapasNota : null}
              </p>
              {site.contagem ? (
                <div className="lpc-faltam">
                  <p className="lpc-faltam-k">
                    <span aria-hidden="true" />
                    {L.landing.cartoes.faltam}
                    <span aria-hidden="true" />
                  </p>
                  <ContagemCartao data={data} hora={hora} L={L} />
                </div>
              ) : null}
            </aside>
          </div>
        </section>
      ) : (
        <section className="lp-hero" data-parte="capa" aria-label={S.partes.capa.nome}>
          {editar("capa")}
          <div className="lp-hero-media" aria-hidden="true">
            <CapaMedia site={site} modelo={modelo} fotoCapa={fotoCapa} sizes="70vw" />
          </div>
          {orn?.petalas?.length ? (
            <div className="lp-petalas" aria-hidden="true" data-entrar="">
              {PETALAS_TOPO.map(([x, w, dur, atraso, balanco], i) => (
                <span
                  key={i}
                  className="lp-petala"
                  style={
                    {
                      left: `${x}%`,
                      "--w": `${w}px`,
                      "--dur": `${dur}s`,
                      "--atraso": `${atraso}s`,
                      "--balanco": `${balanco}px`,
                    } as CSSProperties
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={orn.petalas![i % orn.petalas!.length]} alt="" decoding="async" />
                </span>
              ))}
            </div>
          ) : null}
          <div className="lp-hero-t">
            {kicker(L.vamosCasar, "ambas")}
            <h1 className="lp-nomes">
              {nomes[0]} <em>&amp;</em> {nomes[1]}
            </h1>
            <span className="lp-coracao" aria-hidden="true">
              <Ic i="coracao" t={15} />
            </span>
            {ver("boasVindas") ? (
              <p className="lp-hero-p" data-parte="boasVindas">
                {site.boasVindas.texto.trim()}
              </p>
            ) : null}
            {/* data como nos convites impressos: dia da semana | dia | hora, e o mês e o ano por baixo */}
            <div className="lp-data" role="group" aria-label={`${dataLonga(data, L.locale)}, ${horaPt(hora)}`}>
              <div className="lp-data-linha" aria-hidden="true">
                <span className="lp-data-lado">{partesData(data, L.locale).semana}</span>
                <span className="lp-data-dia">{partesData(data, L.locale).dia}</span>
                <span className="lp-data-lado">
                  {T.as} {horaPt(hora)}
                </span>
              </div>
              <p className="lp-data-mes" aria-hidden="true">
                {partesData(data, L.locale).mes} <i>·</i> {partesData(data, L.locale).ano}
              </p>
            </div>
            <p className="lp-hero-local">
              <Ic i="local" t={16} />
              {cerimonia.nome}
            </p>
            <div className="lp-botoes">
              {ver("confirmacao") ? (
                <button type="button" className="lp-b lp-b-cheio" onClick={confirmar}>
                  <Ic i="check" t={18} />
                  {T.botoes.confirmar}
                </button>
              ) : null}
              {ver("presentes") ? (
                <button type="button" className="lp-b lp-b-linha" onClick={() => ir("presentes")}>
                  <Ic i="presente" t={18} />
                  {T.botoes.presentes}
                </button>
              ) : null}
            </div>
            {site.contagem ? (
              <div className="lp-hero-contagem">
                <ContagemCartao data={data} hora={hora} L={L} />
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* 3 · atalhos */}
      {atalhos.length ? (
        <nav className="lp-convite-nav" aria-label={T.atalhos} style={{ "--lp-n": atalhos.length } as CSSProperties}>
          {/* em cima, ao centro: um arco com as alianças, ladeado por dois raminhos e por fios dourados */}
          <div className="lp-convite-nav-topo" aria-hidden="true">
            <span className="lp-convite-nav-fio" />
            {orn?.rodape ? <img className="lp-convite-nav-ramo" src={orn.rodape} alt="" /> : null}
            <span className="lp-convite-nav-arco">
              <svg viewBox="0 0 48 32" width="44" height="30" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="17" cy="18" r="11" />
                <circle cx="31" cy="18" r="11" />
                <path d="M31 4.2 33 2 35 4.2 33 6.4Z" fill="currentColor" strokeWidth="1" />
              </svg>
            </span>
            {orn?.rodape ? <img className="lp-convite-nav-ramo" data-lado="d" src={orn.rodape} alt="" /> : null}
            <span className="lp-convite-nav-fio" data-lado="d" />
          </div>
          <ul>
            {atalhos.map(([id, i]) => (
              <li key={id}>
                <button type="button" onClick={() => ir(id)}>
                  <Ic i={i} t={26} />
                  <span>{T.atalho[id]}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {/* 4 · a nossa história (no desenho em cartões: fotografia e texto num cartão) */}
      {ver("historia") && cartoes ? (
        <section className="lp-sec lpc-historia" data-parte="historia" aria-label={S.partes.historia.nome}>
          {editar("historia")}
          {/* a fotografia com um canto em arco, sobre um fundo pêssego desencontrado e com um filete fino à volta */}
          <div className="lpc-historia-album">
            <span className="lpc-historia-fundo" aria-hidden="true" />
            {orn?.historia ? <Orn src={orn.historia} className="lpc-historia-rosas" de="direita" /> : null}
            <div className="lpc-historia-foto">
              {(fotosHistoria[0] ?? fotos[0]) ? (
                <Image src={(fotosHistoria[0] ?? fotos[0])!} alt="" fill sizes="(max-width: 899px) 92vw, 620px" unoptimized />
              ) : (
                <Reservado nome={T.fotoCasal} icone="casal" mostrar={reservar} />
              )}
            </div>
          </div>
          <div className="lpc-historia-t">
            {kicker(T.historiaK, "esquerda")}
            <h2 className="lp-h2">{site.historia.titulo.trim() || L.historia}</h2>
            <span className="lpc-historia-aspas" aria-hidden="true">
              &ldquo;
            </span>
            <p className="lp-p">{historiaCurta}</p>
            <p className="lpc-historia-assin">
              <span>
                {nomes[0]} <em>&amp;</em> {nomes[1]}
              </span>
              {data ? <small>{dataCurta(data, L.locale)}</small> : null}
            </p>
            {historia.length > 220 ? (
              <button type="button" className="lp-b lpc-b-linha" aria-expanded={historiaToda} onClick={() => setHistoriaToda((v) => !v)}>
                {historiaToda ? T.historiaMenos : T.historiaMais}
                <Ic i="seta" t={17} />
              </button>
            ) : null}
          </div>
        </section>
      ) : null}
      {ver("historia") && !cartoes ? (
        <section className="lp-sec lp-historia" data-parte="historia" aria-label={S.partes.historia.nome}>
          {editar("historia")}
          {/* um «&» enorme e ténue por trás, como marca de água */}
          <span className="lp-historia-marca" aria-hidden="true">
            &amp;
          </span>
          {/* álbum: a fotografia em arco, uma segunda em polaroide por cima do canto, rosas e pétalas soltas */}
          <div className="lp-historia-fotos">
            <div className="lp-arco-moldura">
              <div className="lp-arco">
                {(fotosHistoria[0] ?? fotos[0]) ? (
                  <Image src={(fotosHistoria[0] ?? fotos[0])!} alt="" fill sizes="(max-width: 700px) 90vw, 460px" unoptimized />
                ) : (
                  <Reservado nome={T.fotoCasal} icone="coracao" mostrar={reservar} />
                )}
              </div>
            </div>
            <div className="lp-polaroide" data-entrar="direita">
              <div className="lp-polaroide-f">
                {(fotosHistoria[1] ?? fotos[1]) ? (
                  <Image src={(fotosHistoria[1] ?? fotos[1])!} alt="" fill sizes="220px" unoptimized />
                ) : (
                  <Reservado nome={T.fotoCasal} icone="camara" mostrar={reservar} />
                )}
              </div>
            </div>
            {orn?.historia ? <Orn src={orn.historia} className="lp-orn-historia" de="esquerda" /> : null}
            {orn?.petalas?.length
              ? [0, 1, 2].map((k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={k}
                    className={`lp-historia-petala lp-historia-petala-${k}`}
                    src={orn.petalas![(k + 1) % orn.petalas!.length]}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    data-entrar="cima"
                  />
                ))
              : null}
          </div>
          <div className="lp-historia-t">
            {kicker(T.historiaK, "esquerda")}
            <h2 className="lp-h2">{site.historia.titulo.trim() || L.historia}</h2>
            <p className="lp-p lp-capitular">{historiaCurta}</p>
            {historia.length > 220 ? (
              <button type="button" className="lp-b lp-b-borda" aria-expanded={historiaToda} onClick={() => setHistoriaToda((v) => !v)}>
                {historiaToda ? T.historiaMenos : T.historiaMais}
                <Ic i="seta" t={17} />
              </button>
            ) : null}
            <p className="lp-assinatura">
              {nomes[0]} <em>&amp;</em> {nomes[1]}
            </p>
          </div>
          {orn ? null : <Ramo />}
        </section>
      ) : null}

      {/* galeria (se estiver ligada): uma fotografia em destaque, as outras em mosaico; tocar abre o visor */}
      {ver("galeria") ? (
        <section className="lp-sec lp-galeria" data-parte="galeria" aria-label={S.partes.galeria.nome}>
          {editar("galeria")}
          {orn?.galeria ? (
            <>
              <Orn src={orn.galeria[0]} className="lp-orn-galeria" de="esquerda" />
              <Orn src={orn.galeria[1]} className="lp-orn-galeria lp-orn-galeria-2" de="direita" />
            </>
          ) : null}
          <div className="lp-galeria-cab">
            {kicker(L.galeria, "ambas")}
            <h2 className="lp-h2">{T.galeriaT}</h2>
            <p className="lp-galeria-sub">{T.galeriaTexto}</p>
          </div>
          {fotos.length ? (
            <>
              <ul className="lp-mosaico" data-n={Math.min(fotos.length, 5)}>
                {fotos.slice(0, 5).map((f, i) => (
                  <li key={f} data-entrar="baixo" style={{ transitionDelay: `${i * 0.12}s` }}>
                    <button type="button" onClick={() => setVisor(i)} aria-label={T.galeriaAbrir(i + 1, fotos.length)} data-n={String(i + 1).padStart(2, "0")}>
                      <Image src={f} alt="" fill sizes={i ? "(max-width: 899px) 45vw, 420px" : "(max-width: 899px) 92vw, 820px"} unoptimized />
                      <span className="lp-mosaico-lupa" aria-hidden="true">
                        <Bx i="mais" />
                      </span>
                      {i === 0 ? (
                        <span className="lp-mosaico-legenda" aria-hidden="true">
                          <b>
                            {nomes[0]} <em>&amp;</em> {nomes[1]}
                          </b>
                          {site.data ? <small>{dataCurta(site.data, L.locale)}</small> : null}
                        </span>
                      ) : null}
                      {i === 4 && fotos.length > 5 ? (
                        <span className="lp-mosaico-mais" aria-hidden="true">
                          +{fotos.length - 5}
                          <small>{T.galeriaMais(fotos.length - 5)}</small>
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
              {fotos.length > 1 ? (
                <button type="button" className="lp-b lp-b-linha lp-galeria-todas" onClick={() => setVisor(0)}>
                  <Bx i="galeria" />
                  {T.galeriaTodas(fotos.length)}
                </button>
              ) : null}
            </>
          ) : reservar ? (
            <ul className="lp-mosaico" data-n={5} aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i}>
                  <span className="lp-mosaico-vazio">
                    <Reservado nome={T.fotoGaleria} icone="camara" mostrar />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lp-p">{L.galeriaVazia}</p>
          )}
        </section>
      ) : null}

      {/* 5 · programa */}
      {ver("programa") ? (
        <section className="lp-sec lp-programa" data-parte="programa" aria-label={S.partes.programa.nome}>
          {editar("programa")}
          <Orn src={orn?.programa} className="lp-orn-programa" />
          {kicker(T.programaK, "ambas")}
          <h2 className="lp-h2">{T.programaT}</h2>
          <ol className="lp-linha">
            {momentos.map((m) => (
              <li key={m.id}>
                <span className="lp-linha-ic">
                  <Ic i={iconeMomento(m.titulo)} t={28} />
                </span>
                <b>{horaPt(m.hora)}</b>
                <span>{m.titulo}</span>
                {m.local.trim() ? <small>{m.local.trim()}</small> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 6 e 7 · locais e vestuário, lado a lado */}
      {!cartoes && (ver("locais") || ver("vestuario")) ? (
        <div
          className="lp-par"
          data-so={ver("locais") && ver("vestuario") ? undefined : ""}
          style={{ "--lp-n": ver("locais") ? locais.length : 0 } as CSSProperties}
        >
          <header className="lp-par-cab">
            {kicker(T.parK, "ambas")}
            <h2 className="lp-h2">{T.parT}</h2>
          </header>
          {ver("locais") ? (
            <section className="lp-locais" data-parte="locais" aria-label={S.partes.locais.nome}>
              {editar("locais")}
              {locais.map((l, i) => (
                <article key={l.t} className="lp-local lp-ed" data-inverso={i % 2 ? "" : undefined}>
                  <div className="lp-janela">
                    <Reservado nome={T.fotoLocal} icone="local" mostrar={reservar} />
                  </div>
                  <div className="lp-local-t lp-ed-t">
                    <p className="lp-ed-k">
                      <span className="lp-ed-num">{ROMANOS[i]}</span>
                      {l.t}
                    </p>
                    <h3 className="lp-local-n">{l.nome}</h3>
                    {l.morada ? <p className="lp-local-m">{l.morada}</p> : null}
                    <p className="lp-ed-meta">
                      <Ic i="calendario" t={16} />
                      {dataLonga(data, L.locale)}
                      {i === 0 ? (
                        <>
                          <i aria-hidden="true">·</i>
                          <Ic i="relogio" t={16} />
                          {horaPt(hora)}
                        </>
                      ) : null}
                    </p>
                    <button type="button" className="lp-b lp-b-linha lp-local-b" onClick={() => setNotaMapa(true)}>
                      <Ic i="local" t={17} />
                      {T.verMapa}
                    </button>
                  </div>
                </article>
              ))}
              <p className="cv-nota lp-nota" role="status">
                {notaMapa ? L.mapasNota : null}
              </p>
            </section>
          ) : null}
          {ver("vestuario") ? (
            <section
              className="lp-vestuario lp-ed"
              data-inverso={ver("locais") && locais.length % 2 ? "" : undefined}
              data-parte="vestuario"
              aria-label={S.partes.vestuario.nome}
            >
              {editar("vestuario")}
              <div className="lp-janela lp-vestuario-img">
                <Reservado nome={T.fotoVestuario} icone="cabide" mostrar={reservar} />
              </div>
              <div className="lp-vestuario-t lp-ed-t">
                <p className="lp-ed-k">
                  <span className="lp-ed-num">{ROMANOS[ver("locais") ? locais.length : 0]}</span>
                  {T.vestuarioK}
                </p>
                <h3 className="lp-h3">{T.vestuarioT}</h3>
                <p className="lp-p">{site.vestuario.texto.trim()}</p>
                <ul className="lp-cores" aria-hidden="true">
                  {cores.map((x) => (
                    <li key={x} style={{ background: x }} />
                  ))}
                </ul>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* alojamento (se estiver ligado) */}
      {!cartoes && ver("alojamento") ? (
        <section className="lp-sec lp-alojamento" data-parte="alojamento" aria-label={S.partes.alojamento.nome}>
          {editar("alojamento")}
          <div className="lp-aloj-cab">
            <span className="lp-aloj-medalha" aria-hidden="true">
              <Ic i="cama" t={22} />
            </span>
            {kicker(T.alojamentoK, "esquerda")}
            <h2 className="lp-h2">{L.alojamento}</h2>
            {site.alojamento.texto.trim() ? <p className="lp-p">{site.alojamento.texto.trim()}</p> : null}
            <Orn src={orn?.alojamento} className="lp-orn-alojamento" de="esquerda" />
          </div>
          {sugestoes.length ? (
            <ol className="lp-bilhetes">
              {sugestoes.map((x, i) => (
                <li key={x.id} className="lp-bilhete" data-entrar="direita" style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span className="lp-bilhete-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="lp-bilhete-t">
                    <p className="lp-bilhete-n">{x.nome}</p>
                    {x.texto.trim() ? <p className="lp-bilhete-p">{x.texto.trim()}</p> : null}
                  </div>
                  <span className="lp-bilhete-ic" aria-hidden="true">
                    <Ic i="cama" t={20} />
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ) : null}

      {/* 8 · presentes (no desenho em cartões, abre por baixo do cartão) */}
      {cartoes ? null : blocoPresentes}

      {cartoes ? (
        <>
          {/* um só cartão com separadores: Confirmação · Presentes · Vestuário · Alojamento */}
          {(() => {
            const abas = (["confirmacao", "presentes", "vestuario", "alojamento"] as const).filter((x) => ver(x))
            if (!abas.length) return null
            const atual: Aba = abas.includes(aba) ? aba : abas[0]
            const nome: Record<Aba, string> = {
              confirmacao: S.partes.confirmacao.nome,
              presentes: T.presentesT,
              vestuario: T.vestuarioT,
              alojamento: L.alojamento,
            }
            const rotulo: Record<Aba, string> = {
              confirmacao: L.landing.botoes.confirmar,
              presentes: L.landing.navCurta.presentes,
              vestuario: L.landing.navCurta.vestuario,
              alojamento: L.landing.navCurta.alojamento,
            }
            const icone: Record<Aba, Icone> = { confirmacao: "envelope", presentes: "presente", vestuario: "cabide", alojamento: "cama" }
            const teclas = (e: React.KeyboardEvent, k: number) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
              const n = e.key === "Home" ? 0 : e.key === "End" ? abas.length - 1 : d ? (k + d + abas.length) % abas.length : -1
              if (n < 0) return
              e.preventDefault()
              setAba(abas[n])
              abaRefs.current[abas[n]]?.focus()
            }
            return (
              <section className="lp-sec lpc-abas-sec" aria-label={L.landing.cartoes.janelasT}>
                <header className="lpc-janelas-cab">
                  {kicker(L.landing.cartoes.janelasK, "ambas")}
                  <h2 className="lp-h2">{L.landing.cartoes.janelasT}</h2>
                </header>
                <div className="lpc-abas">
                  <div className="lpc-abas-l" role="tablist" aria-label={L.landing.cartoes.janelasT}>
                    {abas.map((x, k) => (
                      <button
                        key={x}
                        ref={(el) => {
                          abaRefs.current[x] = el
                        }}
                        type="button"
                        role="tab"
                        id={`lpc-aba-${x}`}
                        aria-controls={`lpc-painel-${x}`}
                        aria-selected={atual === x}
                        tabIndex={atual === x ? 0 : -1}
                        data-parte={x}
                        onClick={() => setAba(x)}
                        onKeyDown={(e) => teclas(e, k)}
                      >
                        <Ic i={icone[x]} t={20} />
                        <span>{rotulo[x]}</span>
                      </button>
                    ))}
                  </div>
                  <div className="lpc-abas-p" role="tabpanel" id={`lpc-painel-${atual}`} aria-labelledby={`lpc-aba-${atual}`} key={atual}>
                    {editar(atual)}
                    <div className="lpc-abas-t">
                      <h3 className="lpc-janela-h">{atual === "confirmacao" ? L.landing.cartoes.rsvpT : nome[atual]}</h3>
                      {atual === "confirmacao" ? (
                        <>
                          <p>{L.landing.cartoes.rsvpSub}</p>
                          <dl className="lpc-abas-dl">
                            {c.dataLimite ? (
                              <div>
                                <dt>{L.landing.cartoes.prazoK}</dt>
                                <dd>{L.landing.cartoes.prazo(dataLonga(c.dataLimite, L.locale))}</dd>
                              </div>
                            ) : null}
                            <div>
                              <dt>{L.landing.cartoes.lugaresK}</dt>
                              <dd>{convite ? L.landing.cartoes.lugares(convite.lugares) : L.landing.cartoes.lugaresSem}</dd>
                            </div>
                            {c.menus || c.alergias ? (
                              <div>
                                <dt>{L.landing.cartoes.restricoesK}</dt>
                                <dd>{L.landing.cartoes.restricoes}</dd>
                              </div>
                            ) : null}
                          </dl>
                          {confirmado ? null : (
                            <button type="button" className="lp-b lpc-b-bordo" aria-expanded={rsvpAberto} onClick={abrirRsvp}>
                              {rsvpAberto ? T.rsvpFechar : T.botoes.confirmar}
                              <Ic i="seta" t={17} />
                            </button>
                          )}
                        </>
                      ) : null}
                      {atual === "presentes" ? (
                        <>
                          {site.presentes.texto.trim() ? <p>{site.presentes.texto.trim()}</p> : null}
                          <button type="button" className="lp-b lpc-b-bordo" aria-expanded={presentesAberto} onClick={() => setPresentesAberto((v) => !v)}>
                            {presentesAberto ? L.landing.cartoes.presentesFechar : L.landing.cartoes.presentesVer}
                            <Ic i="seta" t={17} />
                          </button>
                        </>
                      ) : null}
                      {atual === "vestuario" ? (
                        <>
                          <p>{site.vestuario.texto.trim()}</p>
                          <ul className="lp-cores" aria-hidden="true">
                            {cores.map((cor) => (
                              <li key={cor} style={{ background: cor }} />
                            ))}
                          </ul>
                        </>
                      ) : null}
                      {atual === "alojamento" ? (
                        <>
                          {site.alojamento.texto.trim() ? <p>{site.alojamento.texto.trim()}</p> : null}
                          {sugestoes.length ? (
                            <button type="button" className="lp-b lpc-b-bordo" aria-expanded={alojAberto} onClick={() => setAlojAberto((v) => !v)}>
                              {alojAberto ? L.landing.cartoes.alojamentoFechar : L.landing.cartoes.alojamentoVer}
                              <Ic i="seta" t={17} />
                            </button>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                    {/* à direita, um medalhão em arco com o ícone e o número do separador */}
                    <div className="lpc-abas-arco" aria-hidden="true">
                      <span className="lpc-abas-num">{String(abas.indexOf(atual) + 1).padStart(2, "0")}</span>
                      <Ic i={icone[atual]} t={54} />
                      <span className="lpc-abas-de">
                        {abas.indexOf(atual) + 1} / {abas.length}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            )
          })()}
          {ver("confirmacao") ? <div className="lpc-abre">{formRsvp}</div> : null}
          {presentesAberto ? blocoPresentes : null}
          {alojAberto && sugestoes.length ? (
            <ol className="lp-bilhetes lpc-sugestoes">
              {sugestoes.map((x, i) => (
                <li key={x.id} className="lp-bilhete">
                  <span className="lp-bilhete-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="lp-bilhete-t">
                    <p className="lp-bilhete-n">{x.nome}</p>
                    {x.texto.trim() ? <p className="lp-bilhete-p">{x.texto.trim()}</p> : null}
                  </div>
                  <span className="lp-bilhete-ic" aria-hidden="true">
                    <Ic i="cama" t={20} />
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      ) : null}

      {/* 9 · faixa de confirmação, com o formulário por baixo */}
      {!cartoes && ver("confirmacao") ? (
        <section className="lp-rsvp" data-parte="confirmacao" aria-label={S.partes.confirmacao.nome}>
          {editar("confirmacao")}
          {/* depois de confirmar, a faixa sai e fica só o agradecimento */}
          {confirmado ? null : (
            <div className="lp-faixa">
              <Orn src={orn?.faixaFundo} className="lp-orn-faixa-fundo" de="cima" />
              {orn?.envelope ? <Orn src={orn.envelope} className="lp-orn-envelope" de="esquerda" /> : <EnvelopeSelo />}
              <div className="lp-faixa-t">
                {kicker(T.rsvpK, "ambas")}
                <h2 className="lp-faixa-h">{T.rsvpT}</h2>
                <p className="lp-p">{T.rsvpTexto}</p>
              </div>
              <button
                type="button"
                className="lp-b lp-b-branco"
                aria-expanded={rsvpAberto}
                onClick={() => {
                  const abrir = !rsvpAberto
                  setRsvpAberto(abrir)
                  // ao abrir, a página desce devagar até à carta, enquanto ela se abre
                  if (abrir)
                    window.setTimeout(() => {
                      const r = raiz.current
                      if (!r) return
                      const topo = r.querySelector<HTMLElement>(".sc-topo")
                      rolarAte(r, r.querySelector<HTMLElement>(".lp-form-abre"), (topo?.offsetHeight ?? 0) + 24)
                    }, 160)
                }}
              >
                <Ic i="check" t={18} />
                {rsvpAberto ? T.rsvpFechar : T.rsvpAbrir}
                <Ic i="seta" t={17} />
              </button>
              {orn?.faixa ? <Orn src={orn.faixa} className="lp-orn-faixa" de="direita" /> : <Flores />}
            </div>
          )}
          {formRsvp}
        </section>
      ) : null}

      {/* 9b · fotos e vídeos dos convidados (só os noivos os veem) */}
      {ver("partilha") ? (
        <section className="lp-sec lp-partilha" data-parte="partilha" aria-label={S.partes.partilha.nome}>
          {editar("partilha")}
          {kicker(T.partilhaK, "ambas")}
          <h2 className="lp-h2">{T.partilhaT}</h2>
          <PartilhaFotos site={site} L={L} convidado={convidado} quem={convite?.nome} />
        </section>
      ) : null}

      {/* 10 · perguntas frequentes */}
      {ver("perguntas") ? (
        <section className="lp-sec lp-perguntas" data-parte="perguntas" aria-label={S.partes.perguntas.nome}>
          {editar("perguntas")}
          <Orn src={orn?.perguntas} className="lp-orn-perguntas" de="cima" />
          <div className="lp-perguntas-t">
            {kicker(T.perguntasK)}
            <h2 className="lp-h2">{T.perguntasT}</h2>
            <span className="lp-perguntas-filete" aria-hidden="true" />
            <p className="lp-p">{T.perguntasTexto}</p>
            {site.confirmacao.contacto.trim() ? (
              <a className="lp-faq-contacto" href={hrefContacto(site.confirmacao.contacto.trim())}>
                <span className="lp-faq-contacto-ic" aria-hidden="true">
                  <Ic i="balao" t={20} />
                </span>
                <span>
                  <small>{T.perguntasContactoK}</small>
                  <b>{site.confirmacao.contacto.trim()}</b>
                </span>
              </a>
            ) : null}
          </div>
          <ol className="lp-faq">
            {perguntas.map((x, i) => (
              <li key={x.id}>
                <details>
                  <summary>
                    <span className="lp-faq-n" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="lp-faq-p">{x.p}</span>
                    <span className="lp-faq-mais" aria-hidden="true" />
                  </summary>
                  <p>{x.r}</p>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* 11 · rodapé */}
      <footer className="lp-rodape">
        {orn?.petalas?.length ? (
          <div className="lp-petalas lp-petalas-rodape" aria-hidden="true" data-entrar="">
            {PETALAS_TOPO.filter((_, i) => i % 2 === 0).map(([x, w, dur, atraso, balanco], i) => (
              <span
                key={i}
                className="lp-petala"
                style={
                  {
                    left: `${x}%`,
                    "--w": `${Math.round(w * 2.6)}px`,
                    "--dur": `${dur + 4}s`,
                    "--atraso": `${atraso}s`,
                    "--balanco": `${balanco}px`,
                  } as CSSProperties
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={orn.petalas![i % orn.petalas!.length]} alt="" decoding="async" loading="lazy" />
              </span>
            ))}
          </div>
        ) : null}
        <Orn src={orn?.rodape} className="lp-orn-rodape" de="esquerda" />
        <Orn src={orn?.rodape} className="lp-orn-rodape lp-orn-rodape-2" de="direita" />
        <div className="lp-rodape-mono" role="img" aria-label={`${nomes[0]} & ${nomes[1]}`}>
          <span className="lp-rodape-linha" aria-hidden="true" />
          <p aria-hidden="true">
            {iniciais[0]}
            <em>&amp;</em>
            {iniciais[1]}
          </p>
          <span className="lp-rodape-linha" aria-hidden="true" />
        </div>
        <p className="lp-rodape-nomes">
          {nomes[0]} <em>&amp;</em> {nomes[1]}
        </p>
        {modelo.frase ? (
          <figure className="lp-rodape-frase">
            <blockquote>«{modelo.frase.texto}»</blockquote>
            {modelo.frase.autor ? <figcaption>— {modelo.frase.autor}</figcaption> : null}
          </figure>
        ) : null}
        <ul className="lp-rodape-dados">
          <li>
            <Ic i="calendario" t={17} />
            {dataCurta(data, L.locale)}
          </li>
          <li aria-hidden="true" className="lp-rodape-losango" />
          <li>
            <Ic i="local" t={17} />
            {cerimonia.nome}
          </li>
        </ul>
        {redes.length ? (
          <ul className="lp-redes" aria-label={T.redes}>
            {redes.map(([k, u]) => (
              <li key={k}>
                {convidado ? (
                  <a href={u} target="_blank" rel="noopener noreferrer" aria-label={S.campos[k]}>
                    <Ic i={k} t={20} />
                  </a>
                ) : (
                  // no editor nada sai da página
                  <span title={S.campos[k]}>
                    <Ic i={k} t={20} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="lp-rodape-fim">
          <span className="lp-rodape-ate">{T.rodapeAte}</span>
          <button type="button" className="lp-rodape-topo" onClick={() => raiz.current && rolarAte(raiz.current, null, 0)}>
            {T.voltarTopo}
            <span className="lp-rodape-topo-ic" aria-hidden="true">
              <Ic i="seta" t={15} />
            </span>
          </button>
        </div>
      </footer>
    </div>
  )
}

/* ———————————————————————————————— partes ———————————————————————————————— */

/**
 * Vídeo do topo: 1920px em ecrãs largos, 1280px nos outros; sem som e em ciclo.
 * Até carregar (e sempre, com "reduzir movimento") fica a imagem de capa.
 */
/**
 * O vídeo do topo. Só carrega quando aparece no ecrã e pára quando sai (a página dos modelos tem vários);
 * escolhe a versão pela largura a que é mostrado (dentro de um aparelho reduzido chega a de 1280px).
 */
/** O topo do site: a fotografia dos noivos (com o enquadramento de cada aparelho) ou um dos vídeos do sistema. */
function CapaMedia({ site, modelo, fotoCapa, sizes }: { site: Site; modelo: ModeloSite; fotoCapa?: string; sizes: string }) {
  const c = site.capa
  if (fotoCapa && c.tipo === "foto")
    return (
      <Image
        className="sc-capa-foto"
        src={fotoCapa}
        alt=""
        fill
        sizes={sizes}
        unoptimized
        style={
          {
            "--cx-pc": `${c.pc.x}%`,
            "--cy-pc": `${c.pc.y}%`,
            "--cz-pc": c.pc.zoom,
            "--cx-tel": `${c.tel.x}%`,
            "--cy-tel": `${c.tel.y}%`,
            "--cz-tel": c.tel.zoom,
          } as CSSProperties
        }
      />
    )
  // só os vídeos do próprio modelo (um rascunho antigo com outro vídeo volta ao do modelo)
  const slug = c.video && (modelo.videosCapa ?? []).includes(c.video) ? c.video : modelo.slug
  return <VideoModelo key={slug} slug={slug} />
}

function VideoModelo({ slug }: { slug: string }) {
  const v = videoModelo(slug)
  const caixa = React.useRef<HTMLSpanElement>(null)
  const video = React.useRef<HTMLVideoElement>(null)
  const [src, setSrc] = React.useState<string>()
  const [visivel, setVisivel] = React.useState(false)
  React.useEffect(() => {
    const el = caixa.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => {
      setVisivel(e.isIntersecting)
      if (e.isIntersecting)
        setSrc((s) => s ?? (e.boundingClientRect.width * Math.min(window.devicePixelRatio || 1, 2) > 1600 ? v.grande : v.pequeno))
    })
    io.observe(el)
    return () => io.disconnect()
  }, [v.grande, v.pequeno])
  React.useEffect(() => {
    const el = video.current
    if (!el) return
    if (visivel) el.play().catch(() => {})
    else el.pause()
  }, [visivel, src])
  return (
    <span ref={caixa} className="sc-hero-video">
      {/* eslint-disable-next-line @next/next/no-img-element -- a capa ocupa o fundo e é substituída pelo vídeo */}
      <img src={v.capa} alt="" />
      {src ? <video ref={video} src={src} poster={v.capa} muted loop playsInline preload="auto" /> : null}
    </span>
  )
}

function Contagem({ data, hora, L }: { data: string; hora: string; L: Rotulos }) {
  const [agora, setAgora] = React.useState<number>()
  React.useEffect(() => {
    setAgora(Date.now())
    const id = window.setInterval(() => setAgora(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  if (agora == null) return null
  const f = faltam(data, hora, agora)
  if (f.passou) return <p className="sc-p">{L.jaFoi}</p>
  return (
    <div className="sc-contagem">
      <p className="cv-h">{L.contagem}</p>
      <dl className="cv-contagem">
        {(
          [
            [f.dias, L.dias],
            [f.horas, L.horas],
            [f.minutos, L.minutos],
          ] as const
        ).map(([n, r]) => (
          <div key={r}>
            <dt>{r}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Locais({ L, lista }: { L: Rotulos; lista: { t: string; nome: string; morada: string }[] }) {
  const [nota, setNota] = React.useState(false)
  return (
    <>
      <h3 className="cv-h">{L.locais}</h3>
      <div className="cv-locais">
        {lista.map((l) => (
          <div key={l.t} className="cv-local">
            <p className="cv-local-t">{l.t}</p>
            <p className="cv-local-n">{l.nome}</p>
            {l.morada ? <p className="cv-local-m">{l.morada}</p> : null}
            {/* aqui nada sai da página: os botões só explicam o que fazem no site publicado */}
            <div className="cv-local-b">
              <button type="button" onClick={() => setNota(true)}>
                {L.googleMaps}
              </button>
              <button type="button" onClick={() => setNota(true)}>
                {L.waze}
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="cv-nota" role="status">
        {nota ? L.mapasNota : null}
      </p>
    </>
  )
}

/** Um presente da lista: fotografia, nome, valor e «Oferecer». Escolhido por alguém, fica bloqueado para os outros.
 *  Escolher abre o cartão em largura inteira, em dois passos (como oferecer · quem oferece) e uma confirmação.
 *  A lua de mel nunca bloqueia: tem a sua própria contribuição em dinheiro. */
function Desejo({
  L,
  item: x,
  i,
  convidado,
  escolha,
  minha,
  dados,
  onEscolher,
  onAnular,
  trancado,
  onConfirmar,
  lua,
}: {
  L: Rotulos
  item: Site["presentes"]["itens"][number]
  i: number
  convidado: boolean
  escolha?: Escolha
  minha: boolean
  dados: { mb: string; iban: string; titular?: string }
  onEscolher: (nome: string, forma: FormaOferta, mensagem: string) => boolean
  onAnular: () => void
  /** Ainda sem resposta à confirmação: em vez de «Oferecer», leva à confirmação. */
  trancado?: boolean
  onConfirmar?: () => void
  lua: React.ReactNode
}) {
  const T = L.landing
  const [passo, setPasso] = React.useState<0 | 1 | 2 | 3>(0) // 0 fechado · 1 como · 2 quem · 3 reservado
  const [forma, setForma] = React.useState<FormaOferta>("loja")
  const [nome, setNome] = React.useState("")
  const [mensagem, setMensagem] = React.useState("")
  const [erroNome, setErroNome] = React.useState(false)
  const [ocupado, setOcupado] = React.useState(false)
  const id = React.useId()
  const cartao = React.useRef<HTMLLIElement>(null)
  const titulo = React.useRef<HTMLElement>(null)
  const foto = urlSegura(x.foto)
  const link = urlSegura(x.link)
  const n = x.nome.trim()
  const valor = x.valor.trim()
  const temDinheiro = !!(dados.mb || dados.iban)
  const bloqueado = !x.lua && (x.oferecido || (!!escolha && !minha))
  const aberto = passo > 0
  const estado = x.lua ? "lua" : aberto ? "aberto" : minha ? "meu" : bloqueado ? "bloqueado" : "livre"

  // ao abrir ou mudar de passo, o foco vai para o título do passo (leitores de ecrã e teclado)
  React.useEffect(() => {
    if (passo > 0) titulo.current?.focus({ preventScroll: true })
    if (passo === 1) cartao.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" })
  }, [passo])

  const lojaLink = (classe: string, texto?: string) =>
    link ? (
      convidado ? (
        <a className={classe} href={link} target="_blank" rel="noopener noreferrer">
          <Ic i="externo" t={15} />
          {texto ? <span>{texto}</span> : null}
          <span className="ovs-sr">
            {texto ? "" : `${T.verPresente}: ${n}`} ({T.novaJanela})
          </span>
        </a>
      ) : (
        <span className={classe} title={T.lojaNota}>
          <Ic i="externo" t={15} />
          {texto ? <span>{texto}</span> : null}
        </span>
      )
    ) : null

  const dadosDinheiro = temDinheiro ? (
    <dl className="lp-oferta-dados">
      {dados.mb ? <Dado L={L} rotulo={L.mbway} icone="telemovel" valor={dados.mb} /> : null}
      {dados.iban ? (
        <Dado L={L} rotulo={L.iban} icone="transferencia" valor={ibanBonito(dados.iban)} copia={dados.iban} nota={dados.titular} />
      ) : null}
    </dl>
  ) : (
    <p className="lp-desejo-nota">{T.semDadosDinheiro}</p>
  )

  const fechar = () => {
    setPasso(0)
    setErroNome(false)
  }

  return (
    <li ref={cartao} className="lp-desejo" data-estado={estado} data-entrar="baixo" style={{ transitionDelay: `${(i % 4) * 0.08}s` }}>
      <div className="lp-desejo-foto">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagem escolhida pelos noivos (loja ou nossa)
          <img src={foto} alt="" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="lp-desejo-sem">
            <Ic i="presente" t={28} />
          </span>
        )}
        {x.lua ? <span className="lp-desejo-selo">{T.luaK}</span> : null}
        {bloqueado ? (
          <span className="lp-desejo-carimbo" aria-hidden="true">
            <Ic i="presente" t={20} />
            <span>{T.jaEscolhido}</span>
          </span>
        ) : null}
        {passo === 3 ? (
          <span className="lp-desejo-carimbo" data-meu="" aria-hidden="true">
            <Ic i="coracao" t={20} />
            <span>{T.escolhidoPorVos}</span>
          </span>
        ) : null}
        {aberto ? null : lojaLink("lp-desejo-loja")}
      </div>

      <div className="lp-desejo-t">
        {aberto ? <p className="lp-desejo-passo">{passo < 3 ? T.passoDe(passo, 2) : T.oferecerT}</p> : null}
        <h3 className="lp-desejo-n">{n}</h3>
        {x.lua ? (
          <p className="lp-desejo-nota">{T.luaTexto}</p>
        ) : valor ? (
          <p className="lp-desejo-valor">
            <span aria-hidden="true" />
            {valor}
            <span aria-hidden="true" />
          </p>
        ) : null}
        {bloqueado ? <span className="ovs-sr">{T.jaEscolhido}</span> : null}

        {trancado && (estado === "lua" || estado === "livre") ? (
          <button type="button" className="lp-desejo-b" data-primeiro="" onClick={onConfirmar}>
            <Ic i="cadeado" t={15} />
            {T.primeiroCartao}
          </button>
        ) : estado === "lua" ? (
          lua
        ) : passo === 1 ? (
          <fieldset className="lp-formas">
            <legend ref={titulo as React.RefObject<HTMLLegendElement>} tabIndex={-1}>
              {T.comoOferecer}
            </legend>
            {(
              [
                ["loja", T.formaLoja, T.formaLojaTexto, "presente"],
                ["dinheiro", T.formaDinheiro, T.formaDinheiroTexto(valor), "transferencia"],
              ] as const
            ).map(([f, t, d, ic]) => (
              <label key={f} className="lp-forma" data-escolhida={forma === f || undefined}>
                <input type="radio" name={`${id}-forma`} value={f} checked={forma === f} onChange={() => setForma(f)} />
                <span className="lp-forma-ic" aria-hidden="true">
                  <Ic i={ic} t={20} />
                </span>
                <span className="lp-forma-t">
                  <b>{t}</b>
                  <small>{d}</small>
                </span>
              </label>
            ))}
            <div className="lp-desejo-acoes">
              <button type="button" className="lp-desejo-b" onClick={fechar}>
                {T.cancelar}
              </button>
              <button type="button" className="lp-desejo-b" data-cheio="" onClick={() => setPasso(2)}>
                {T.continuar}
                <Ic i="seta" t={16} />
              </button>
            </div>
          </fieldset>
        ) : passo === 2 ? (
          <form
            className="lp-desejo-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              if (!nome.trim()) return setErroNome(true)
              const ok = onEscolher(nome, forma, mensagem)
              setOcupado(!ok)
              setPasso(ok ? 3 : 0)
            }}
          >
            <h4 ref={titulo as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="lp-desejo-pergunta">
              {T.quemOferece}
            </h4>
            <p className="lp-desejo-resumo">
              <Ic i={forma === "loja" ? "presente" : "transferencia"} t={15} />
              {T.resumoForma(forma)}
              <button type="button" onClick={() => setPasso(1)}>
                {T.voltar}
              </button>
            </p>
            <label htmlFor={`${id}-n`}>{T.nomeObrigatorio}</label>
            <input
              id={`${id}-n`}
              value={nome}
              maxLength={60}
              autoComplete="name"
              required
              aria-invalid={erroNome || undefined}
              aria-describedby={`${id}-na`}
              onChange={(e) => (setNome(e.target.value), setErroNome(false))}
            />
            <small id={`${id}-na`} className="lp-desejo-ajuda" role={erroNome ? "alert" : undefined}>
              {erroNome ? T.nomeFalta : T.nomeAjuda}
            </small>
            <label htmlFor={`${id}-m`}>{T.mensagemOpcional}</label>
            <textarea id={`${id}-m`} rows={2} maxLength={400} value={mensagem} onChange={(e) => setMensagem(e.target.value)} />
            <div className="lp-desejo-acoes">
              <button type="button" className="lp-desejo-b" onClick={() => setPasso(1)}>
                {T.voltar}
              </button>
              <button type="submit" className="lp-desejo-b" data-cheio="">
                <Ic i="check" t={16} />
                {T.confirmarEscolha}
              </button>
            </div>
          </form>
        ) : passo === 3 ? (
          <div className="lp-desejo-feito" role="status">
            <h4 ref={titulo as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="lp-desejo-pergunta">
              {T.reservadoT}
            </h4>
            <p className="lp-desejo-nota">{T.reservadoTexto}</p>
            {forma === "loja" ? (
              <>
                <p className="lp-desejo-proximo">{T.proximoLoja}</p>
                {lojaLink("lp-desejo-b", T.abrirLoja)}
              </>
            ) : (
              <>
                <p className="lp-desejo-proximo">{T.proximoDinheiro(valor)}</p>
                {dadosDinheiro}
              </>
            )}
            <div className="lp-desejo-acoes">
              <button type="button" className="lp-desejo-anular" onClick={() => (onAnular(), fechar())}>
                {T.anular}
              </button>
              <button type="button" className="lp-desejo-b" data-cheio="" onClick={fechar}>
                {T.pronto}
              </button>
            </div>
          </div>
        ) : estado === "meu" ? (
          <div className="lp-desejo-meu" role="status">
            <p>
              <Ic i="check" t={16} />
              {T.escolhidoPorVos}
            </p>
            {escolha ? <p className="lp-desejo-nota">{T.resumoForma(escolha.forma ?? "loja")}</p> : null}
            <button type="button" className="lp-desejo-anular" onClick={onAnular}>
              {T.anular}
            </button>
          </div>
        ) : estado === "bloqueado" ? (
          <button type="button" className="lp-desejo-b" disabled>
            {T.jaEscolhido}
          </button>
        ) : (
          <button type="button" className="lp-desejo-b" data-cheio="" onClick={() => (setOcupado(false), setPasso(1))}>
            <Ic i="presente" t={16} />
            {T.oferecer}
          </button>
        )}
        {ocupado && estado === "bloqueado" ? (
          <p className="lp-desejo-nota" role="status">
            {T.ofertaOcupada}
          </p>
        ) : null}
      </div>
    </li>
  )
}

/** Contribuir em dinheiro para a lua de mel: valor (quotas ou outro), MB Way ou transferência com os dados,
 *  e «Já enviei» com nome e mensagem. O dinheiro vai diretamente para os noivos; aqui só fica o registo. */
function ContribuirLua({
  L,
  dados,
  onRegistar,
}: {
  L: Rotulos
  dados: { mb: string; iban: string; titular?: string }
  onRegistar: (c: { valor: number; nome: string; mensagem: string }) => void
}) {
  const T = L.landing
  const [fase, setFase] = React.useState<"fechado" | "aberto" | "feito">("fechado")
  const [quota, setQuota] = React.useState<number | "outro">(quotasPresente[1])
  const [outro, setOutro] = React.useState("")
  const metodos = (
    [
      ["mbway", T.metodoMbway, "telemovel", !!dados.mb],
      ["iban", T.metodoIban, "transferencia", !!dados.iban],
    ] as const
  ).filter((m) => m[3])
  const [metodo, setMetodo] = React.useState<string>(metodos[0]?.[0] ?? "mbway")
  const [nome, setNome] = React.useState("")
  const [mensagem, setMensagem] = React.useState("")
  const [erro, setErro] = React.useState(false)
  const id = React.useId()
  const fmt = (v: number) =>
    new Intl.NumberFormat(L.locale, { style: "currency", currency: "EUR", maximumFractionDigits: v % 1 ? 2 : 0 }).format(v)
  const n = quota === "outro" ? valorNumero(outro) : quota
  const atual = metodos.find((m) => m[0] === metodo) ?? metodos[0]

  if (fase === "feito")
    return (
      <div className="lp-contrib" data-fase="feito">
        <p className="lp-contrib-obrigado" role="status">
          <Ic i="coracao" t={18} />
          {T.obrigado}
        </p>
        <button type="button" className="lp-desejo-b" onClick={() => setFase("aberto")}>
          {T.outraVez}
        </button>
      </div>
    )
  if (fase === "fechado")
    return (
      <div className="lp-contrib">
        <button type="button" className="lp-desejo-b" data-cheio="" aria-expanded={false} onClick={() => setFase("aberto")}>
          <Ic i="coracao" t={16} />
          {T.contribuir}
        </button>
      </div>
    )
  return (
    <form
      className="lp-contrib"
      data-fase="aberto"
      onSubmit={(e) => {
        e.preventDefault()
        if (!(n > 0)) return setErro(true)
        onRegistar({ valor: n, nome, mensagem })
        setFase("feito")
        setNome("")
        setMensagem("")
      }}
    >
      <fieldset className="lp-quotas">
        <legend>{T.contribuirT}</legend>
        {quotasPresente.map((q) => (
          <button key={q} type="button" className="lp-quota" aria-pressed={quota === q} onClick={() => (setQuota(q), setErro(false))}>
            {fmt(q)}
          </button>
        ))}
        <button type="button" className="lp-quota" aria-pressed={quota === "outro"} onClick={() => setQuota("outro")}>
          {T.outroValor}
        </button>
      </fieldset>
      {quota === "outro" ? (
        <label className="lp-outro" htmlFor={`${id}-v`}>
          <span className="ovs-sr">{T.valorEscrito}</span>
          <span aria-hidden="true">€</span>
          <input
            id={`${id}-v`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={outro}
            autoFocus
            aria-invalid={erro || undefined}
            onChange={(e) => (setOutro(e.target.value.replace(/[^\d.,]/g, "").slice(0, 7)), setErro(false))}
          />
        </label>
      ) : null}
      {erro ? (
        <p className="lp-desejo-nota" role="alert">
          {T.semValor}
        </p>
      ) : null}

      {metodos.length && atual ? (
        <>
          <div className="lp-metodos" role="radiogroup" aria-label={T.comoEnviar}>
            {metodos.map((m) => (
              <button
                key={m[0]}
                type="button"
                role="radio"
                aria-checked={atual[0] === m[0]}
                className="lp-metodo"
                onClick={() => setMetodo(m[0])}
              >
                <Ic i={m[2]} t={16} />
                {m[1]}
              </button>
            ))}
          </div>
          {n > 0 ? <p className="lp-contrib-enviar">{T.enviarValor(fmt(n))}</p> : null}
          <dl className="lp-oferta-dados">
            {atual[0] === "mbway" ? (
              <Dado L={L} rotulo={L.mbway} icone="telemovel" valor={dados.mb} />
            ) : (
              <Dado L={L} rotulo={L.iban} icone="transferencia" valor={ibanBonito(dados.iban)} copia={dados.iban} nota={dados.titular} />
            )}
          </dl>
        </>
      ) : (
        <p className="lp-desejo-nota">{T.semDadosDinheiro}</p>
      )}

      <label className="ovs-sr" htmlFor={`${id}-n`}>
        {T.vossoNomeC}
      </label>
      <input
        id={`${id}-n`}
        className="lp-contrib-campo"
        value={nome}
        maxLength={60}
        autoComplete="name"
        placeholder={T.vossoNomeC}
        onChange={(e) => setNome(e.target.value)}
      />
      <label className="ovs-sr" htmlFor={`${id}-m`}>
        {T.mensagem}
      </label>
      <textarea
        id={`${id}-m`}
        className="lp-contrib-campo"
        rows={2}
        value={mensagem}
        maxLength={400}
        placeholder={T.mensagem}
        onChange={(e) => setMensagem(e.target.value)}
      />
      <p className="lp-direto">
        <Ic i="escudo" t={16} />
        {T.direto}
      </p>
      <div className="lp-desejo-acoes">
        <button type="submit" className="lp-desejo-b" data-cheio="">
          <Ic i="check" t={16} />
          {T.jaEnviei}
        </button>
        <button type="button" className="lp-desejo-b" onClick={() => setFase("fechado")}>
          {T.fechar}
        </button>
      </div>
    </form>
  )
}

/** Um dado para oferecer (MB Way, IBAN…): rótulo, valor grande e «Copiar». Nada passa por nós. */
function Dado({
  L,
  rotulo,
  icone,
  valor,
  copia,
  nota,
}: {
  L: Rotulos
  rotulo: string
  icone: Icone
  valor: string
  copia?: string
  nota?: string
}) {
  const [feito, setFeito] = React.useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(copia ?? valor)
      setFeito(true)
      window.setTimeout(() => setFeito(false), 2000)
    } catch {
      // sem acesso à área de transferência: o valor continua à vista para copiar à mão
    }
  }
  return (
    <div className="lp-dado">
      <dt>
        <Ic i={icone} t={15} />
        {rotulo}
      </dt>
      <dd>
        <span className="lp-dado-v">{valor}</span>
        {nota ? <span className="lp-dado-nota">{nota}</span> : null}
      </dd>
      <dd className="lp-dado-b">
        <button type="button" onClick={copiar} data-feito={feito || undefined}>
          {feito ? <Ic i="check" t={15} /> : null}
          {feito ? L.copiado : L.copiar}
          <span className="ovs-sr"> {rotulo}</span>
        </button>
        <span className="ovs-sr" role="status">
          {feito ? L.copiado : ""}
        </span>
      </dd>
    </div>
  )
}

function Copiar({ L, rotulo, valor, copia, nota }: { L: Rotulos; rotulo: string; valor: string; copia?: string; nota?: string }) {
  const [feito, setFeito] = React.useState(false)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(copia ?? valor)
      setFeito(true)
      window.setTimeout(() => setFeito(false), 2000)
    } catch {
      // sem acesso à área de transferência: o valor continua à vista para copiar à mão
    }
  }
  return (
    <div className="cv-local sc-copiar">
      <p className="cv-local-t">{rotulo}</p>
      <p className="sc-valor">{valor}</p>
      {nota ? <p className="cv-local-m">{nota}</p> : null}
      <div className="cv-local-b">
        <button type="button" onClick={copiar}>
          {feito ? L.copiado : L.copiar}
          <span className="ovs-sr"> {rotulo}</span>
        </button>
      </div>
      <span className="ovs-sr" role="status">
        {feito ? L.copiado : ""}
      </span>
    </div>
  )
}

/** Confirmação de presença em forma de carta (página em secções): «Vão estar connosco?» em dois cartões,
 *  quantos vêm (− n +), o menu e os detalhes; ao enviar, a carta entra no envelope e aparece o agradecimento. */
function ConfirmacaoCarta({ site, L, convite, envelope }: { site: Site; L: Rotulos; convite?: ConviteSite; envelope?: string }) {
  const T = L.landing
  const c = site.confirmacao
  const conf = useConfirmacoes(site.endereco || "exemplo")
  // com link pessoal, a resposta é a do convite; sem ele (demonstração), a deste aparelho
  const fechada = convite ? convite.resposta : conf.minha
  const r0 = fechada
  const [vem, setVem] = React.useState<boolean | undefined>(r0?.vem)
  const [estado, setEstado] = React.useState<"solteiro" | "casado" | undefined>(r0?.estado)
  const [nome, setNome] = React.useState(r0?.nome ?? "")
  const [conjuge, setConjuge] = React.useState(r0?.conjuge ?? "")
  const [comCriancas, setComCriancas] = React.useState<boolean | undefined>(r0?.criancas ? r0.criancas.length > 0 : undefined)
  const [criancas, setCriancas] = React.useState<{ nome: string; idade: string }[]>(
    r0?.criancas?.length ? r0.criancas : [{ nome: "", idade: "" }],
  )
  const [menu, setMenu] = React.useState<MenuId>(r0?.menu ?? "carne")
  const [alergias, setAlergias] = React.useState(r0?.alergias ?? "")
  const [pedido, setPedido] = React.useState(r0?.musica ?? "")
  const [mensagem, setMensagem] = React.useState(r0?.mensagem ?? "")
  const [fase, setFase] = React.useState<"carta" | "a-enviar">("carta")
  const [verErros, setVerErros] = React.useState(false)
  const [repetido, setRepetido] = React.useState(false)
  const id = React.useId()
  const titulo = React.useRef<HTMLHeadingElement>(null)
  const form = React.useRef<HTMLFormElement>(null)

  const mostrarFim = !!fechada && fase !== "a-enviar"
  React.useEffect(() => {
    if (mostrarFim && fase === "carta" && enviouAgora.current) titulo.current?.focus({ preventScroll: true })
  }, [mostrarFim, fase])
  const enviouAgora = React.useRef(false)

  const casado = vem && estado === "casado"
  const levaCriancas = !!(casado && c.criancas && comCriancas)
  const listaCriancas = levaCriancas ? criancas : []
  const adultos = vem ? (casado ? 2 : 1) : 0

  // o que falta preencher (só se mostra depois de tentarem enviar)
  const falta = {
    vem: vem == null,
    estado: !!vem && !estado,
    nome: vem != null && !nome.trim(),
    conjuge: !!casado && !conjuge.trim(),
    comCriancas: !!casado && c.criancas && comCriancas == null,
    criancas: listaCriancas.map((k) => ({ nome: !k.nome.trim(), idade: !k.idade.trim() })),
  }
  const temFalta =
    falta.vem || falta.estado || falta.nome || falta.conjuge || falta.comCriancas || falta.criancas.some((k) => k.nome || k.idade)
  const erro = (f: boolean) => verErros && f

  const mudarCrianca = (i: number, k: "nome" | "idade", v: string) => setCriancas((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const contar = (n: number) =>
    setCriancas((l) => (n > l.length ? [...l, ...Array.from({ length: n - l.length }, () => ({ nome: "", idade: "" }))] : l.slice(0, n)))

  const enviar = () => {
    if (temFalta) {
      setVerErros(true)
      // leva o foco ao primeiro campo por preencher
      window.setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-falta] input')?.focus(), 0)
      return
    }
    const nomes = [nome, casado ? conjuge : ""]
    if (conf.jaConfirmou(nomes)) {
      setRepetido(true)
      return
    }
    const resposta: Resposta = {
      vem: !!vem,
      pessoas: adultos + listaCriancas.length,
      estado: vem ? estado : undefined,
      nome: nome.trim(),
      conjuge: casado ? conjuge.trim() : "",
      criancas: listaCriancas.map((k) => ({ nome: k.nome.trim(), idade: k.idade.trim() })),
      menu: vem && c.menus ? menu : undefined,
      alergias: vem && c.alergias ? alergias.trim() : "",
      musica: vem && c.musica ? pedido.trim() : "",
      mensagem: mensagem.trim(),
      em: new Date().toISOString(),
    }
    const calmo = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const guardar = () => {
      if (!conf.registar(resposta, nomes, !convite)) return setRepetido(true)
      convite?.onResponder(resposta)
      enviouAgora.current = true
      setFase("carta")
    }
    if (calmo) return guardar()
    setFase("a-enviar")
    window.setTimeout(guardar, 1500)
  }

  if (mostrarFim && fechada) {
    const adultosF = fechada.vem ? (fechada.estado === "casado" ? 2 : 1) : 0
    const criancasF = fechada.criancas?.length ?? 0
    return (
      <div className="lp-carta-fim" aria-live="polite">
        {envelope ? (
          // eslint-disable-next-line @next/next/no-img-element -- fotografia do envelope, decorativa
          <img className="lp-carta-envelope" src={envelope} alt="" />
        ) : null}
        <p className="lp-k" data-linhas="ambas">
          {T.cartaK}
        </p>
        <h3 ref={titulo} tabIndex={-1} className="lp-carta-h">
          {T.obrigadoT}
        </h3>
        <p className="lp-p">{fechada.vem ? L.obrigadoSim : L.obrigadoNao}</p>
        <p className="lp-carta-resumo">
          <Ic i={fechada.vem ? "check" : "coracao"} t={16} />
          {T.resumo(fechada.vem, adultosF, criancasF, fechada.vem && fechada.menu ? L.menus[fechada.menu] : undefined)}
        </p>
        <p className="lp-carta-fechada">
          <Ic i="cadeado" t={15} />
          <span>{c.contacto.trim() ? T.respostaFechadaContacto(c.contacto.trim()) : T.respostaFechada}</span>
        </p>
        {!convite ? (
          <>
            <p className="lp-carta-nota">{T.demoNota}</p>
            <button
              type="button"
              className="lp-carta-b"
              data-linha=""
              onClick={() => {
                conf.recomecar()
                enviouAgora.current = false
                setVem(undefined)
                setEstado(undefined)
                setVerErros(false)
                setRepetido(false)
              }}
            >
              {T.recomecarDemo}
            </button>
          </>
        ) : null}
      </div>
    )
  }

  // duas escolhas grandes (vem, estado civil, crianças)
  const escolha = <V extends string | boolean>(
    nomeGrupo: string,
    atual: V | undefined,
    mudar: (v: V) => void,
    ops: readonly (readonly [V, string, string | null, Icone])[],
    pequeno?: boolean,
  ) => (
    <div className="lp-carta-vem" data-pequeno={pequeno || undefined}>
      {ops.map(([v, t, d, ic]) => (
        <label key={String(v)} className="lp-carta-op" data-escolhida={atual === v || undefined}>
          <input type="radio" name={`${id}-${nomeGrupo}`} checked={atual === v} onChange={() => mudar(v)} />
          <span className="lp-carta-op-ic" aria-hidden="true">
            <Ic i={ic} t={pequeno ? 18 : 22} />
          </span>
          <span className="lp-carta-op-t">
            <b>{t}</b>
            {d ? <small>{d}</small> : null}
          </span>
        </label>
      ))}
    </div>
  )
  const aviso = (f: boolean) =>
    erro(f) ? (
      <p className="lp-carta-erro" role="alert">
        {T.escolhaFalta}
      </p>
    ) : null
  const campo = (
    rotulo: string,
    valor: string,
    mudar: (v: string) => void,
    f: boolean,
    extra?: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <label className="lp-carta-campo" data-falta={erro(f) || undefined}>
      <span>{rotulo}</span>
      <input
        value={valor}
        maxLength={80}
        aria-invalid={erro(f) || undefined}
        onChange={(e) => (mudar(e.target.value), setRepetido(false))}
        {...extra}
      />
      {erro(f) ? <em className="lp-carta-falta">{T.campoFalta}</em> : null}
    </label>
  )

  return (
    <div className="lp-carta-palco" data-fase={fase}>
      <form
        ref={form}
        className="lp-carta"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          enviar()
        }}
      >
        <header className="lp-carta-cab">
          <p className="lp-k" data-linhas="ambas">
            {T.cartaK}
          </p>
          <h3 className="lp-carta-titulo">{T.cartaT}</h3>
          {c.dataLimite ? (
            <p className="lp-carta-info">
              <span>
                <Ic i="calendario" t={14} />
                {L.rsvpAte(dataCurta(c.dataLimite, L.locale))}
              </span>
            </p>
          ) : null}
        </header>

        {/* 1 · vem ou não */}
        <fieldset className="lp-carta-grupo">
          <legend className="lp-carta-q">{T.vemT}</legend>
          {escolha("vem", vem, (v) => setVem(v), [
            [true, T.simT, T.simTexto, "check"],
            [false, T.naoT, T.naoTexto, "fechar"],
          ] as const)}
          {aviso(falta.vem)}
        </fieldset>

        {/* 2 · solteiro ou casado */}
        {vem ? (
          <fieldset className="lp-carta-grupo lp-carta-passo">
            <legend className="lp-carta-q">{T.estadoT}</legend>
            {escolha("estado", estado, (v) => setEstado(v), [
              ["solteiro", T.solteiroT, T.solteiroTexto, "pessoa"],
              ["casado", T.casadoT, T.casadoTexto, "casal"],
            ] as const)}
            {aviso(falta.estado)}
          </fieldset>
        ) : null}

        {/* 3 · os nomes (e as crianças, se forem casados) */}
        {vem === false || (vem && estado) ? (
          <fieldset className="lp-carta-grupo lp-carta-passo">
            <legend className="lp-carta-q">{vem ? T.quemT : T.quemRespondeT}</legend>
            <div className="lp-carta-campos">
              {campo(T.seuNome, nome, setNome, falta.nome, { autoComplete: "name" })}
              {casado ? campo(T.conjugeNome, conjuge, setConjuge, falta.conjuge) : null}
            </div>
          </fieldset>
        ) : null}

        {casado && c.criancas ? (
          <fieldset className="lp-carta-grupo lp-carta-passo">
            <legend className="lp-carta-q">{T.criancasT}</legend>
            {escolha(
              "criancas",
              comCriancas,
              (v) => setComCriancas(v),
              [
                [true, T.criancasSim, null, "check"],
                [false, T.criancasNao, null, "fechar"],
              ] as const,
              true,
            )}
            {aviso(falta.comCriancas)}
            {comCriancas ? (
              <div className="lp-carta-criancas">
                <p className="lp-carta-sub" id={`${id}-quantas`}>
                  {T.quantasT}
                </p>
                <div className="lp-carta-conta" role="group" aria-labelledby={`${id}-quantas`}>
                  <button type="button" aria-label={T.menos} disabled={criancas.length <= 1} onClick={() => contar(criancas.length - 1)}>
                    <Ic i="menos" t={18} />
                  </button>
                  <output aria-live="polite">{criancas.length}</output>
                  <button type="button" aria-label={T.mais} disabled={criancas.length >= 8} onClick={() => contar(criancas.length + 1)}>
                    <Ic i="mais" t={18} />
                  </button>
                </div>
                <ol className="lp-carta-lista">
                  {criancas.map((k, i) => (
                    <li key={i}>
                      <span className="lp-carta-n">{T.criancaN(i + 1)}</span>
                      {campo(T.criancaNome, k.nome, (v) => mudarCrianca(i, "nome", v), !!falta.criancas[i]?.nome)}
                      {campo(
                        T.criancaIdade,
                        k.idade,
                        (v) => mudarCrianca(i, "idade", v.replace(/[^\d]/g, "").slice(0, 2)),
                        !!falta.criancas[i]?.idade,
                        { inputMode: "numeric", className: "lp-carta-idade" },
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </fieldset>
        ) : null}

        {/* 4 · o resto: menu, alergias e música */}
        {vem && estado ? (
          <div className="lp-carta-mais">
            {c.menus ? (
              <fieldset className="lp-carta-grupo">
                <legend className="lp-carta-q">{T.menuT}</legend>
                <div className="lp-carta-menus">
                  {menus.map((m) => (
                    <label key={m} className="lp-carta-menu" data-escolhida={menu === m || undefined}>
                      <input type="radio" name={`${id}-menu`} checked={menu === m} onChange={() => setMenu(m)} />
                      <Ic i="talheres" t={16} />
                      {L.menus[m]}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            {c.alergias || c.musica ? (
              <div className="lp-carta-grupo lp-carta-campos">
                <p className="lp-carta-q">{T.detalhesT}</p>
                {c.alergias ? (
                  <label className="lp-carta-campo">
                    <span>{L.alergias}</span>
                    <input value={alergias} maxLength={200} onChange={(e) => setAlergias(e.target.value)} />
                  </label>
                ) : null}
                {c.musica ? (
                  <label className="lp-carta-campo">
                    <span>
                      <Ic i="musica" t={14} />
                      {L.pedidoMusica}
                    </span>
                    <input value={pedido} maxLength={120} onChange={(e) => setPedido(e.target.value)} />
                  </label>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {vem === false || (vem && estado) ? (
          <label className="lp-carta-campo lp-carta-msg">
            <span>{L.mensagem}</span>
            <textarea rows={3} maxLength={600} value={mensagem} onChange={(e) => setMensagem(e.target.value)} />
          </label>
        ) : null}

        <div className="lp-carta-fim-b">
          {repetido ? (
            <p className="lp-carta-erro" role="alert">
              {T.jaConfirmado}
            </p>
          ) : null}
          {verErros && temFalta ? (
            <p className="lp-carta-erro" role="alert">
              {T.faltamCampos}
            </p>
          ) : null}
          <button type="submit" className="lp-carta-b" disabled={fase === "a-enviar"}>
            <Ic i="envelope" t={18} />
            {fase === "a-enviar" ? T.aEnviar : T.enviarCarta}
          </button>
          {c.contacto.trim() ? <p className="lp-carta-nota">{L.rsvpContacto(c.contacto.trim())}</p> : null}
        </div>
      </form>
      {envelope ? (
        // eslint-disable-next-line @next/next/no-img-element -- fotografia do envelope, decorativa
        <img className="lp-carta-envelope-voo" src={envelope} alt="" aria-hidden="true" />
      ) : null}
    </div>
  )
}

function Confirmacao({ site, L, convite, previa }: { site: Site; L: Rotulos; convite?: ConviteSite; previa?: boolean }) {
  const c = site.confirmacao
  const r0 = convite?.resposta
  // com link pessoal, os lugares vêm da lista dos noivos; sem ele, é o exemplo do editor
  const max = convite ? Math.max(1, convite.lugares) : c.acompanhante ? 2 : 1
  const [vem, setVem] = React.useState<boolean | undefined>(r0?.vem)
  const [pessoas, setPessoas] = React.useState(r0?.pessoas || max)
  const [menu, setMenu] = React.useState<MenuId>(r0?.menu ?? "carne")
  const [alergias, setAlergias] = React.useState(r0?.alergias ?? "")
  const [pedido, setPedido] = React.useState(r0?.musica ?? "")
  const [mensagem, setMensagem] = React.useState(r0?.mensagem ?? "")
  const [enviado, setEnviado] = React.useState(!!r0)
  const id = React.useId()
  const saudacao = convite ? L.ola(convite.nome) : L.saudacao
  const lugares = convite ? L.lugaresN(convite.lugares) : L.lugares

  if (previa)
    return (
      <div className="sc-rsvp">
        <h3 className="cv-h">{L.rsvp}</h3>
        {c.dataLimite ? <p>{L.rsvpAte(dataCurta(c.dataLimite, L.locale))}</p> : null}
        <p className="cv-nota">{SIM.convite.previa}</p>
      </div>
    )

  if (enviado)
    return (
      <div aria-live="polite" className="sc-rsvp">
        <h3 className="cv-h">{L.rsvp}</h3>
        <p className="cv-obrigado">{vem ? L.obrigadoSim : L.obrigadoNao}</p>
        {convite ? <p className="cv-nota">{L.landing.respostaFechada}</p> : <p className="cv-nota">{L.obrigadoNota}</p>}
      </div>
    )

  return (
    <div className="sc-rsvp">
      <h3 className="cv-h">{L.rsvp}</h3>
      <p className="cv-saudacao sc-saudacao">{saudacao}</p>
      <p className="cv-lugares">{lugares}</p>
      {c.dataLimite ? <p>{L.rsvpAte(dataCurta(c.dataLimite, L.locale))}</p> : null}
      <form
        className="cv-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (vem == null) return
          convite?.onResponder({
            vem,
            pessoas: vem ? pessoas : 0,
            menu: vem && c.menus ? menu : undefined,
            alergias: vem && c.alergias ? alergias.trim() : "",
            musica: vem && c.musica ? pedido.trim() : "",
            mensagem: mensagem.trim(),
            em: new Date().toISOString(),
          })
          setEnviado(true)
        }}
      >
        <fieldset>
          <legend>{L.vem}</legend>
          <div className="cv-escolha">
            <button type="button" aria-pressed={vem === true} onClick={() => setVem(true)}>
              {L.sim}
            </button>
            <button type="button" aria-pressed={vem === false} onClick={() => setVem(false)}>
              {L.nao}
            </button>
          </div>
        </fieldset>
        {vem ? (
          <>
            {max > 1 ? (
              <>
                <label htmlFor={id + "p"}>{L.pessoas}</label>
                <input
                  id={id + "p"}
                  type="number"
                  min={1}
                  max={max}
                  value={pessoas}
                  onChange={(ev) => setPessoas(Math.min(max, Math.max(1, Number(ev.target.value) || 1)))}
                />
              </>
            ) : null}
            {c.menus ? (
              <fieldset>
                <legend>{L.menu}</legend>
                <div className="cv-escolha">
                  {menus.map((m) => (
                    <button key={m} type="button" aria-pressed={menu === m} onClick={() => setMenu(m)}>
                      {L.menus[m]}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}
            {c.alergias ? (
              <>
                <label htmlFor={id + "a"}>{L.alergias}</label>
                <input id={id + "a"} value={alergias} onChange={(ev) => setAlergias(ev.target.value)} />
              </>
            ) : null}
            {c.musica ? (
              <>
                <label htmlFor={id + "m"}>{L.pedidoMusica}</label>
                <input id={id + "m"} value={pedido} onChange={(ev) => setPedido(ev.target.value)} />
              </>
            ) : null}
          </>
        ) : null}
        <label htmlFor={id + "x"}>{L.mensagem}</label>
        <textarea id={id + "x"} rows={3} value={mensagem} onChange={(ev) => setMensagem(ev.target.value)} />
        <button type="submit" className="cv-btn" disabled={vem == null}>
          {L.enviar}
        </button>
      </form>
      {c.contacto.trim() ? <p className="cv-nota">{L.rsvpContacto(c.contacto.trim())}</p> : null}
    </div>
  )
}

/* ——————————————————————— cabeçalho com menu (desenho.cabecalho = "menu") ——————————————————————— */

// Secções que podem ir para o menu, pela ordem em que aparecem no site.
const SECOES_MENU = ["programa", "locais", "historia", "galeria", "alojamento", "vestuario", "presentes", "perguntas"] as const

function CabecalhoMenu({
  raiz,
  site,
  L,
  lingua,
  onLingua,
  iniciais,
  nomes,
  aberto,
  landing,
  centrado,
  cartoes,
  flor,
}: {
  raiz: React.RefObject<HTMLDivElement>
  site: Site
  L: Rotulos
  lingua: Lingua
  onLingua: (l: Lingua) => void
  iniciais: [string, string]
  nomes: string
  aberto: boolean
  /** Página em secções: as ligações do desenho (Início, A Nossa História, Cerimónia…) e a secção em que se está sublinhada. */
  landing?: boolean
  /** Topo «aberto»: cabeçalho simétrico, com o monograma ao centro e metade das ligações de cada lado. */
  centrado?: boolean
  /** Desenho em cartões: «Confirmar Presença» em botão à direita (fora das ligações) e as línguas lado a lado. */
  cartoes?: boolean
  /** Ramo de flores do modelo, no fundo do menu do telemóvel. */
  flor?: string
}) {
  const N = L.nav
  const NL = L.landing.nav
  const [menu, setMenu] = React.useState(false)
  const topo = React.useRef<HTMLElement>(null)
  const botao = React.useRef<HTMLButtonElement>(null)
  const painel = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const secoes = SECOES_MENU.filter((x) => visivel(site, x))
  // na página em secções: [parte, rótulo]; "capa" é o início
  const NC = L.landing.navCurta
  const itens: [string, string][] = landing && cartoes
    ? // desenho em cartões: todas as secções, pela ordem em que aparecem na página (confirmar é o botão)
      (
        [
          ["capa", NL.inicio],
          ["locais", NL.locais],
          ["historia", NC.historia],
          ["galeria", NC.galeria],
          ["programa", NC.programa],
          ["presentes", NC.presentes],
          ["vestuario", NC.vestuario],
          ["alojamento", NC.alojamento],
          ["partilha", NC.partilha],
          ["perguntas", NL.perguntas],
        ] as [string, string][]
      ).filter(([x]) => x === "capa" || visivel(site, x as ParteId))
    : landing
    ? (
        [
          ["capa", NL.inicio],
          ["historia", NL.historia],
          ["programa", NL.cerimonia],
          ["locais", NL.locais],
          ["presentes", NL.presentes],
          ["confirmacao", NL.confirmar],
          ["perguntas", NL.perguntas],
        ] as [string, string][]
      ).filter(([x]) => x === "capa" || (visivel(site, x as ParteId) && !(cartoes && x === "confirmacao")))
    : secoes.map((x) => [x, N[x]])
  const chaves = itens.map(([x]) => x).join()
  // cabeçalho centrado: sem «Início» (o símbolo ao centro já leva ao início), para ficar o mesmo número de cada lado
  const lados = itens.filter(([x]) => x !== "capa")
  const [atual, setAtual] = React.useState("capa")
  const escolhida = React.useRef("")
  const [rolado, setRolado] = React.useState(false)

  // a secção em que se está (a última cujo topo já passou por baixo do cabeçalho)
  React.useEffect(() => {
    const r = raiz.current
    if (!landing || !aberto || !r) return
    const c = contentor(r)
    const alvo: HTMLElement | Window = c ?? window
    const lista = chaves.split(",")
    const ver = () => {
      const k = escala(c)
      // ainda sem tamanho (o aparelho mede-se depois de montar): tudo parece no topo; espera-se pela medida
      if (!k || !r.getBoundingClientRect().height) return
      const limite = (topo.current?.getBoundingClientRect().bottom ?? 0) + 24 * k
      // a secção cujo topo passou por último (a mais abaixo na página), qualquer que seja a ordem das ligações
      let a = "capa"
      let melhor = -Infinity
      for (const x of lista) {
        const el = r.querySelector<HTMLElement>(`[data-parte="${x}"]`)
        const t = el?.getBoundingClientRect().top
        // duas secções lado a lado (cartões na mesma linha): fica a que se escolheu no menu
        if (t != null && t <= limite && (t > melhor + 40 * k || (Math.abs(t - melhor) <= 40 * k && (x === escolhida.current || (t > melhor && a !== escolhida.current))))) {
          a = x
          melhor = t
        }
      }
      setAtual(a)
      setRolado((c ? c.scrollTop : window.scrollY) > 8 * k)
    }
    ver()
    alvo.addEventListener("scroll", ver, { passive: true })
    // quando o aparelho ganha o tamanho (ou muda), volta a ver
    const ro = new ResizeObserver(ver)
    ro.observe(r)
    return () => {
      alvo.removeEventListener("scroll", ver)
      ro.disconnect()
    }
  }, [landing, aberto, raiz, chaves])

  const ir = (parte?: string) => {
    escolhida.current = parte ?? ""
    // se já se está na linha dessa secção (cartões lado a lado), não há scroll: marca-se logo
    if (landing && parte && parte !== "confirmacao") setAtual(parte)
    setMenu(false)
    const r = raiz.current
    if (!r) return
    if (parte === "confirmacao") r.dispatchEvent(new Event("va-confirmar"))
    if (parte) r.dispatchEvent(new CustomEvent("va-parte", { detail: parte }))
    rolarAte(r, parte && parte !== "capa" ? r.querySelector<HTMLElement>(`[data-parte="${parte}"]`) : null, topo.current?.offsetHeight ?? 0)
  }

  // fechado, o menu fica fora do teclado e dos leitores de ecrã (inert ainda não é uma prop do React 18)
  React.useEffect(() => {
    const el = painel.current
    if (!el) return
    if (menu) el.removeAttribute("inert")
    else el.setAttribute("inert", "")
  }, [menu, aberto])

  // menu aberto: Esc fecha e o foco fica dentro dele; ao fechar volta ao botão
  React.useEffect(() => {
    if (!menu) return
    // o foco vai para o próprio menu (sem contorno à vista); o Tab segue para a primeira ligação
    painel.current?.focus({ preventScroll: true })
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false)
        botao.current?.focus()
      }
      if (e.key !== "Tab" || !painel.current) return
      const f = Array.from(painel.current.querySelectorAll<HTMLElement>("a,button"))
      if (!f.length) return
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === painel.current)) {
        e.preventDefault()
        f[f.length - 1].focus()
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault()
        f[0].focus()
      }
    }
    document.addEventListener("keydown", tecla)
    return () => document.removeEventListener("keydown", tecla)
  }, [menu])

  const ligacoes = (onde: string, lista = itens) => (
    <ul className={onde === "sc-menu-l" ? onde : "sc-nav-l " + onde}>
      {lista.map(([x, t]) => (
        <li key={x}>
          <a
            href={`#${x}`}
            aria-current={landing && atual === x ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault()
              ir(x)
            }}
          >
            {t}
          </a>
        </li>
      ))}
    </ul>
  )

  // Na página em secções: um só botão com o globo e a língua atual; cada clique troca para a outra.
  const linguas = landing && !cartoes ? (
    <button
      type="button"
      className="sc-lingua-troca"
      aria-label={L.landing.linguaTrocar}
      onClick={() => onLingua(lingua === "pt" ? "en" : "pt")}
    >
      <Bx i="globo" t={17} />
      <span aria-hidden="true">{lingua.toUpperCase()}</span>
    </button>
  ) : (
    <div className="sc-lingua" role="group" aria-label={L.lingua} data-lingua={lingua}>
      {(["pt", "en"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lingua === l} onClick={() => onLingua(l)} lang={l === "en" ? "en" : "pt-PT"}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )

  const confirmar = (onde: string) =>
    visivel(site, "confirmacao") ? (
      <a
        className={"sc-nav-cta " + onde}
        href="#confirmacao"
        onClick={(e) => {
          e.preventDefault()
          ir("confirmacao")
        }}
      >
        {landing && !cartoes ? <Bx i="check" t={16} /> : null}
        {landing ? NL.confirmar : N.confirmar}
        {cartoes ? <Bx i="check" t={16} /> : null}
      </a>
    ) : null

  return (
    <header
      ref={topo}
      className="sc-topo sc-topo-menu"
      data-menu={menu ? "" : undefined}
      data-centrado={centrado ? "" : undefined}
      data-rolado={rolado ? "" : undefined}
    >
      <a
        className="sc-logo"
        href="#inicio"
        onClick={(e) => {
          e.preventDefault()
          ir()
        }}
      >
        <span className="ovs-sr">
          {nomes} · {N.inicio}
        </span>
        <span aria-hidden="true">
          {iniciais[0]}
          <em>&amp;</em>
          {iniciais[1]}
        </span>
        {/* página em secções: no meio, o símbolo da Véu & Aliança (também no telemóvel) */}
        {landing ? (
          <Image className="sc-logo-simbolo" src="/brand/simbolo-mais-curto-ouro.png" alt="" width={56} height={56} sizes="56px" />
        ) : null}
      </a>

      {aberto && centrado ? (
        <nav className="sc-nav sc-nav-dividida" aria-label={N.rotulo}>
          {ligacoes("sc-nav-largo sc-nav-l-e", lados.slice(0, Math.ceil(lados.length / 2)))}
          {ligacoes("sc-nav-largo sc-nav-l-d", lados.slice(Math.ceil(lados.length / 2)))}
        </nav>
      ) : aberto ? (
        <nav className="sc-nav" aria-label={N.rotulo}>
          {ligacoes("sc-nav-largo")}
        </nav>
      ) : null}

      <div className="sc-topo-d">
        <span className="sc-nav-largo">{linguas}</span>
        {landing ? <span className="sc-topo-lingua">{linguas}</span> : null}
        {aberto && (!landing || cartoes) ? confirmar("sc-nav-largo") : null}
        {aberto && (itens.length || visivel(site, "confirmacao")) ? (
          <button
            ref={botao}
            type="button"
            className="sc-burger"
            aria-expanded={menu}
            aria-controls={id}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="ovs-sr">{menu ? N.fechar : N.abrir}</span>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        ) : (
          <span className="sc-nav-estreito">{linguas}</span>
        )}
      </div>

      {/* menu lateral (telemóvel): abre da direita, por cima do site */}
      {aberto ? (
        <>
          <div className="sc-menu-fundo" aria-hidden="true" onClick={() => setMenu(false)} />
          <div ref={painel} id={id} className="sc-menu" role="dialog" aria-modal="true" aria-label={N.rotulo} tabIndex={-1}>
            <div className="sc-menu-cab">
              {landing ? null : (
                <p className="sc-menu-mono" aria-hidden="true">
                  {iniciais[0]}
                  <em>&amp;</em>
                  {iniciais[1]}
                </p>
              )}
              {landing && site.data ? <p className="sc-menu-data">{dataCurta(site.data, L.locale)}</p> : null}
            </div>
            <nav aria-label={N.rotulo}>{ligacoes("sc-menu-l")}</nav>
            {confirmar("sc-menu-cta")}
            <div className="sc-menu-p">
              {linguas}
            </div>
            {landing && flor ? (
              // eslint-disable-next-line @next/next/no-img-element -- ramo decorativo do modelo
              <img className="sc-menu-flor" src={flor} alt="" aria-hidden="true" loading="lazy" />
            ) : null}
          </div>
        </>
      ) : null}
    </header>
  )
}

/** Fotos dos convidados: escolhem fotografias e vídeos (ou, no computador, leem o QR code para enviar do telemóvel).
 *  Nunca se mostra o que foi enviado (nem o próprio): só a confirmação. Os noivos veem e descarregam no painel. */
function PartilhaFotos({ site, L, convidado, quem: quemInicial }: { site: Site; L: Rotulos; convidado: boolean; quem?: string }) {
  const T = L.landing
  const [quem, setQuem] = React.useState(quemInicial ?? "")
  const [fase, setFase] = React.useState<"escolher" | "a-enviar" | "feito" | "erro">("escolher")
  const [n, setN] = React.useState(0)
  const [res, setRes] = React.useState<ResultadoEnvio | null>(null)
  const [qr, setQr] = React.useState("")
  const entrada = React.useRef<HTMLInputElement>(null)
  const estado = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  // o QR code leva ao site no telemóvel: no link do convidado, o próprio link; no editor, o endereço do site
  React.useEffect(() => {
    const url = convidado ? `${window.location.origin}${window.location.pathname}#fotos` : `https://${site.endereco}.${dominio}/#fotos`
    let vivo = true
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#2F2E26", light: "#00000000" } })
      .then((svg) => vivo && setQr(svg))
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [convidado, site.endereco])

  const enviar = async (lista: FileList | null) => {
    const fs = lista ? Array.from(lista) : []
    if (!fs.length) return
    setN(fs.length)
    setFase("a-enviar")
    try {
      // no editor e nas páginas dos modelos só se mostra como fica: nada é guardado
      const r = convidado
        ? await enviarFicheiros(site.endereco, fs, quem)
        : {
            aceites: fs.length,
            fotos: fs.filter((f) => !ePartilhaVideo(f.type)).length,
            videos: fs.filter((f) => ePartilhaVideo(f.type)).length,
            recusados: [],
          }
      setRes(r)
      setFase(r.aceites ? "feito" : "erro")
    } catch {
      setRes(null)
      setFase("erro")
    }
    if (entrada.current) entrada.current.value = ""
    requestAnimationFrame(() => estado.current?.focus())
  }

  return (
    <div className="lp-partilha-c">
      <p className="lp-p lp-partilha-texto">{site.partilha?.texto || EX.partilha}</p>
      <div className="lp-partilha-g">
        <div className="lp-partilha-envio">
          {fase === "feito" && res ? (
            <div ref={estado} tabIndex={-1} className="lp-partilha-feito" role="status">
              <span className="lp-partilha-ic" aria-hidden="true">
                <Ic i="check" t={26} />
              </span>
              <p className="lp-partilha-ft">{T.partilhaObrigadoT}</p>
              <p className="lp-partilha-fp">{T.partilhaObrigado(res.fotos, res.videos)}</p>
              {res.recusados.length ? <p className="lp-partilha-aviso">{T.partilhaRecusados(res.recusados.length)}</p> : null}
              <button type="button" className="lp-b lp-b-linha" onClick={() => setFase("escolher")}>
                <Ic i="enviar" t={18} />
                {T.partilhaMais}
              </button>
            </div>
          ) : fase === "a-enviar" ? (
            <div ref={estado} tabIndex={-1} className="lp-partilha-feito" role="status" aria-live="polite">
              <span className="lp-partilha-roda" aria-hidden="true" />
              <p className="lp-partilha-fp">{T.partilhaAEnviar(n)}</p>
            </div>
          ) : (
            <>
              <label className="lp-partilha-nome" htmlFor={`${id}-q`}>
                {T.partilhaQuem}
              </label>
              <input id={`${id}-q`} className="lp-partilha-input" value={quem} maxLength={80} autoComplete="name" onChange={(e) => setQuem(e.target.value)} />
              <label className="lp-partilha-zona">
                <input
                  ref={entrada}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="ovs-sr"
                  onChange={(e) => enviar(e.target.files)}
                />
                <span className="lp-partilha-ic" aria-hidden="true">
                  <Ic i="enviar" t={30} />
                </span>
                <span className="lp-partilha-b">{T.partilhaEscolher}</span>
                <small>{T.partilhaLimites(limitesPartilha.fotoMB, limitesPartilha.videoMB, limitesPartilha.porEnvio)}</small>
              </label>
              {fase === "erro" ? (
                <p ref={estado} tabIndex={-1} className="lp-partilha-aviso" role="alert">
                  {res?.recusados.length ? T.partilhaRecusados(res.recusados.length) : T.partilhaErro}
                </p>
              ) : null}
            </>
          )}
        </div>
        {qr ? (
          <div className="lp-partilha-qr">
            <span className="lp-partilha-qr-img" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="lp-partilha-qr-t">
              <Ic i="qr" t={18} />
              {T.partilhaQrT}
            </p>
            <p className="lp-partilha-qr-p">{T.partilhaQrTexto}</p>
          </div>
        ) : null}
      </div>
      <p className="lp-partilha-privado">
        <Ic i="cadeado" t={15} />
        {T.partilhaPrivado}
      </p>
    </div>
  )
}

/** A marca da Véu & Aliança como fundo fixo de cada site: só o símbolo, muito leve, ficam no meio do ecrã
 *  enquanto o site desce (sticky, porque dentro dos aparelhos o «fixed» não fica preso ao ecrã). */
function MarcaFundo() {
  return (
    <div className="sc-marca" aria-hidden="true">
      <div className="sc-marca-i">
        <Image className="sc-marca-simbolo" src="/brand/simbolo-mais-curto-ouro.png" alt="" width={560} height={560} sizes="560px" />
      </div>
    </div>
  )
}
