"use client"

// Painel do cliente (/painel): pedidos, estado, prova, informações, pagamentos,
// convidados e quem tem acesso. Por agora usa data/painel-exemplo.ts e as ações
// só mudam o ecrã (não gravam nada).
import * as React from "react"
import Link from "next/link"
import { pt } from "@/content/pt"
import { getModelo } from "@/data/modelos"
import { planos } from "@/data/planos"
import { estadosDigital, estadosImpresso } from "@/data/estados"
import { contaExemplo, type Pedido } from "@/data/painel-exemplo"
import { euros } from "@/lib/impresso"
import { InviteMock } from "@/components/ovs/InviteMock"

const T = pt.site.paginas.painel
const F = pt.site.paginas.criar.formato
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())
const hoje = () => new Date().toISOString().slice(0, 10)
const dataCurta = (iso: string) => new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))
const dataLonga = (iso: string) => new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"))

const listaEstados = (p: Pedido) => (p.formato === "impresso" ? estadosImpresso : estadosDigital) as { id: string; nome: string }[]
const nomeEstado = (p: Pedido) => listaEstados(p).find((e) => e.id === p.estado)?.nome ?? p.estado

function Bloco({ titulo, children, id }: { titulo: string; children: React.ReactNode; id: string }) {
  return (
    <section className="ovs-bloco" aria-labelledby={id}>
      <h2 id={id} className="ovs-bloco-h">
        {titulo}
      </h2>
      {children}
    </section>
  )
}

export default function Painel() {
  const [pedidos, setPedidos] = React.useState<Pedido[]>(contaExemplo.pedidos)
  const [codigo, setCodigo] = React.useState(contaExemplo.pedidos[0].codigo)
  const [modo, setModo] = React.useState<"" | "confirmar" | "alterar" | "alteracoesEnviadas">("")
  const [comentario, setComentario] = React.useState("")
  const [erroComentario, setErroComentario] = React.useState(false)
  const [acessos, setAcessos] = React.useState(contaExemplo.acessos.map((a) => ({ ...a, pendente: false })))
  const [emailConvite, setEmailConvite] = React.useState("")
  const [erroConvite, setErroConvite] = React.useState(false)

  const p = pedidos.find((x) => x.codigo === codigo) ?? pedidos[0]
  const modelo = getModelo(p.modelo)
  const estados = listaEstados(p)
  const atual = estados.findIndex((e) => e.id === p.estado)
  const provaAprovada = p.formato === "impresso" && estadosImpresso.findIndex((e) => e.id === p.estado) >= estadosImpresso.findIndex((e) => e.id === "prova_aprovada")

  const escolher = (c: string) => {
    setCodigo(c)
    setModo("")
  }

  const aprovar = () => {
    setPedidos((ps) =>
      ps.map((x) =>
        x.codigo === p.codigo && x.formato === "impresso"
          ? { ...x, estado: "prova_aprovada", historico: [...x.historico, { estado: "prova_aprovada", data: hoje() }] }
          : x,
      ),
    )
    setModo("")
  }

  const enviarAlteracoes = (e: React.FormEvent) => {
    e.preventDefault()
    if (!comentario.trim()) return setErroComentario(true)
    setErroComentario(false)
    setComentario("")
    setModo("alteracoesEnviadas")
  }

  const convidar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!emailOk(emailConvite)) return setErroConvite(true)
    setErroConvite(false)
    setAcessos((a) => [...a, { nome: emailConvite.trim(), email: emailConvite.trim(), papel: T.acesso.pendente, pendente: true }])
    setEmailConvite("")
  }

  const descricao = p.formato === "impresso" ? T.quantidade(p.quantidade) : planos.find((x) => x.id === p.plano)?.nome ?? ""

  return (
    <div className="ovs-wrap">
      <p className="ovs-aviso ovs-painel-aviso" role="note">
        {T.exemplo}
      </p>
      <div className="ovs-painel">
        <aside className="ovs-painel-lado">
          <nav className="ovs-bloco" aria-labelledby="pn-pedidos">
            <h2 id="pn-pedidos" className="ovs-bloco-h">
              {T.pedidos}
            </h2>
            <ul className="ovs-pedidos">
              {pedidos.map((x) => (
                <li key={x.codigo}>
                  <button type="button" className="ovs-pedido" aria-pressed={x.codigo === p.codigo} onClick={() => escolher(x.codigo)}>
                    <span className="ovs-pedido-c">{x.codigo}</span>
                    <span className="ovs-pedido-t">
                      {F[x.formato].nome} · {getModelo(x.modelo)?.nome}
                    </span>
                    <span className="ovs-estado" data-formato={x.formato}>
                      {nomeEstado(x)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <Bloco titulo={T.acesso.h} id="pn-acesso">
            <p className="ovs-grupo-ajuda">{T.acesso.texto}</p>
            <ul className="ovs-acessos">
              {acessos.map((a) => (
                <li key={a.email}>
                  <span className="ovs-avatar-i" aria-hidden="true">
                    {a.nome.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <b>{a.nome}</b>
                    <small>{a.pendente ? a.papel : `${a.email} · ${a.papel}`}</small>
                  </span>
                </li>
              ))}
            </ul>
            {acessos.length < 2 ? (
              <form className="ovs-form ovs-convite-form" onSubmit={convidar} noValidate>
                <div className="ovs-campo">
                  <label htmlFor="pn-convite">{T.acesso.convidar}</label>
                  <input id="pn-convite" type="email" autoComplete="off" value={emailConvite} onChange={(e) => setEmailConvite(e.target.value)} aria-invalid={erroConvite ? true : undefined} aria-describedby="pn-convite-erro" />
                  <small id="pn-convite-erro" className="ovs-erro" role="alert">
                    {erroConvite ? T.acesso.erro : ""}
                  </small>
                </div>
                <button type="submit" className="ovs-btn ovs-btn-line">
                  {T.acesso.enviar}
                </button>
              </form>
            ) : null}
          </Bloco>
        </aside>

        <div className="ovs-painel-main">
          <section className="ovs-bloco ovs-pedido-topo" aria-labelledby="pn-titulo">
            <div>
              <p className="ovs-kicker">
                <span className="ovs-kicker-n">( {p.codigo} )</span>
                <span>{T.pedidoDe(dataLonga(p.criadoEm))}</span>
              </p>
              <h2 id="pn-titulo" className="ovs-criar-h">
                {F[p.formato].nome} · {modelo?.nome}
              </h2>
              <dl className="ovs-conta-l">
                <div>
                  <dt>{T.estadoAtual}</dt>
                  <dd>
                    <span className="ovs-estado" data-formato={p.formato}>
                      {nomeEstado(p)}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>{p.formato === "impresso" ? pt.site.paginas.criar.resumo.quantidade : pt.site.paginas.criar.resumo.plano}</dt>
                  <dd>{descricao}</dd>
                </div>
                <div>
                  <dt>{T.total}</dt>
                  <dd>{euros(p.totalCentimos)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <Bloco titulo={T.historico} id="pn-historico">
            <ol className="ovs-linha" style={{ "--n": estados.length } as React.CSSProperties}>
              {estados.map((e, i) => {
                const mov = p.historico.find((h) => h.estado === e.id)
                const estado = i < atual ? "feito" : i === atual ? "atual" : "futuro"
                return (
                  <li key={e.id} data-estado={estado} aria-current={estado === "atual" ? "step" : undefined}>
                    <span className="ovs-linha-ponto" aria-hidden="true" />
                    <span className="ovs-linha-t">{e.nome}</span>
                    <span className="ovs-linha-d">{mov ? dataCurta(mov.data) : ""}</span>
                  </li>
                )
              })}
            </ol>
          </Bloco>

          {p.formato === "impresso" && (p.estado === "prova_enviada" || p.estado === "prova_aprovada") && modelo ? (
            <Bloco titulo={T.prova.h} id="pn-prova">
              <div className="ovs-prova">
                <div className="ovs-opcao-art ovs-prova-art" style={{ "--t1": modelo.cores.fundo, "--t2": modelo.cores.moldura } as React.CSSProperties}>
                  <InviteMock modelo={modelo} />
                </div>
                <div className="ovs-form">
                  {p.estado === "prova_aprovada" ? (
                    <p className="ovs-aviso" role="status">
                      {T.prova.aprovada}
                    </p>
                  ) : (
                    <>
                      <p className="ovs-grupo-ajuda">{T.prova.texto}</p>
                      {modo === "alteracoesEnviadas" ? (
                        <p className="ovs-aviso" role="status">
                          {T.prova.alteracoesEnviadas}
                        </p>
                      ) : null}
                      {modo === "confirmar" ? (
                        <div className="ovs-aviso" role="alertdialog" aria-labelledby="pn-confirmar">
                          <p id="pn-confirmar">{T.prova.confirmar}</p>
                          <div className="ovs-actions">
                            <button type="button" className="ovs-btn ovs-btn-dark" onClick={aprovar}>
                              {T.prova.sim}
                            </button>
                            <button type="button" className="ovs-btn ovs-btn-line" onClick={() => setModo("")}>
                              {T.prova.cancelar}
                            </button>
                          </div>
                        </div>
                      ) : modo === "alterar" ? (
                        <form className="ovs-form" onSubmit={enviarAlteracoes} noValidate>
                          <div className="ovs-campo">
                            <label htmlFor="pn-alteracoes">{T.prova.comentarios}</label>
                            <textarea id="pn-alteracoes" rows={4} value={comentario} onChange={(e) => setComentario(e.target.value)} aria-describedby="pn-alteracoes-ajuda" aria-invalid={erroComentario ? true : undefined} />
                            <small id="pn-alteracoes-ajuda" className={erroComentario ? "ovs-erro" : undefined}>
                              {erroComentario ? T.prova.erroComentarios : T.prova.comentariosAjuda}
                            </small>
                          </div>
                          <div className="ovs-actions">
                            <button type="submit" className="ovs-btn ovs-btn-dark">
                              {T.prova.enviarAlteracoes}
                            </button>
                            <button type="button" className="ovs-btn ovs-btn-line" onClick={() => setModo("")}>
                              {T.prova.cancelar}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="ovs-actions">
                          <button type="button" className="ovs-btn ovs-btn-dark" onClick={() => setModo("confirmar")}>
                            {T.prova.aprovar}
                          </button>
                          <button type="button" className="ovs-btn ovs-btn-line" onClick={() => setModo("alterar")}>
                            {T.prova.alterar}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Bloco>
          ) : null}

          {p.formato === "digital" ? (
            <Bloco titulo={T.convidados.h} id="pn-convidados">
              {(() => {
                const c = p.convidados
                const sem = c.total - c.confirmados - c.recusaram
                const partes = [
                  { n: c.confirmados, t: T.convidados.confirmados, k: "sim" },
                  { n: c.recusaram, t: T.convidados.recusaram, k: "nao" },
                  { n: sem, t: T.convidados.semResposta, k: "falta" },
                ]
                return (
                  <>
                    <p className="ovs-grupo-ajuda">{T.convidados.deTotal(c.confirmados + c.recusaram, c.total)}</p>
                    <div className="ovs-barra" role="img" aria-label={partes.map((x) => `${x.t}: ${x.n}`).join(", ")}>
                      {partes.map((x) => (
                        <i key={x.k} data-k={x.k} style={{ flexGrow: x.n }} />
                      ))}
                    </div>
                    <ul className="ovs-numeros">
                      {partes.map((x) => (
                        <li key={x.k} data-k={x.k}>
                          <b>{x.n}</b>
                          <span>{x.t}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="ovs-actions">
                      <button type="button" className="ovs-btn ovs-btn-dark" disabled title={T.emBreve}>
                        {T.convidados.gerir}
                      </button>
                      <button type="button" className="ovs-btn ovs-btn-line" disabled title={T.emBreve}>
                        {T.convidados.lembrete}
                      </button>
                    </div>
                  </>
                )
              })()}
            </Bloco>
          ) : null}

          <Bloco titulo={T.info.h} id="pn-info">
            <dl className="ovs-conta-l">
              <div>
                <dt>{T.info.nomes}</dt>
                <dd>{p.info.nomes}</dd>
              </div>
              <div>
                <dt>{T.info.data}</dt>
                <dd>
                  {dataLonga(p.info.data)} · {p.info.hora.replace(":", "h")}
                </dd>
              </div>
              <div>
                <dt>{T.info.cerimonia}</dt>
                <dd>{p.info.cerimonia}</dd>
              </div>
              <div>
                <dt>{T.info.copo}</dt>
                <dd>{p.info.copo}</dd>
              </div>
            </dl>
            <p className="ovs-grupo-ajuda">{provaAprovada ? T.info.bloqueado : p.formato === "impresso" ? T.info.impresso : T.info.digital}</p>
            <div className="ovs-actions">
              <button type="button" className="ovs-btn ovs-btn-line" disabled title={provaAprovada ? T.info.bloqueado : T.emBreve}>
                {T.info.editar}
              </button>
            </div>
          </Bloco>

          <Bloco titulo={T.pagamentos.h} id="pn-pagamentos">
            <div className="ovs-tabela-wrap">
              <table className="ovs-tabela">
                <thead>
                  <tr>
                    <th scope="col">{T.pagamentos.data}</th>
                    <th scope="col">{T.pagamentos.descricao}</th>
                    <th scope="col">{T.pagamentos.valor}</th>
                    <th scope="col">{T.pagamentos.estado}</th>
                    <th scope="col">{T.pagamentos.fatura}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.pagamentos.map((g) => (
                    <tr key={g.data + g.descricao}>
                      <td>{dataCurta(g.data)}</td>
                      <td>{g.descricao}</td>
                      <td>{euros(g.valorCentimos)}</td>
                      <td>
                        <span className="ovs-estado" data-pago={g.pago ? "" : undefined}>
                          {g.pago ? T.pagamentos.pago : T.pagamentos.porPagar}
                        </span>
                      </td>
                      <td>
                        {g.fatura ? (
                          <button type="button" className="ovs-link-btn" disabled title={T.emBreve}>
                            {T.pagamentos.descarregar} <span className="ovs-sr">{g.fatura}</span>
                            <small aria-hidden="true">{g.fatura}</small>
                          </button>
                        ) : (
                          <Link className="ovs-btn ovs-btn-dark" href="#">
                            {T.pagamentos.pagar}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Bloco>
        </div>
      </div>
    </div>
  )
}
