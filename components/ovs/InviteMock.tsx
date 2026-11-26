import type { CSSProperties } from "react"
import type { Modelo } from "@/data/modelos"
import { blocoData } from "@/lib/datas"
import { pt } from "@/content/pt"

/**
 * Miniatura de um convite da coleção: moldura em arco, nomes, bloco de data e
 * selo. As cores vêm do modelo (data/modelos.ts). Serve nos cartões da coleção
 * e na página de cada modelo (`grande`).
 */
export function InviteMock({ modelo, grande = false }: { modelo: Modelo; grande?: boolean }) {
  const d = blocoData(modelo.exemplo.data, modelo.exemplo.hora)
  const style = {
    "--iv-fundo": modelo.cores.fundo,
    "--iv-nome": modelo.cores.nome,
    "--iv-moldura": modelo.cores.moldura,
  } as CSSProperties

  return (
    <div className={"ovs-invite" + (grande ? " ovs-invite-xl" : "")} data-mock data-escuro={modelo.escuro ? "" : undefined} style={style} aria-hidden="true">
      <div className="ovs-invite-arco">
        <p className="ovs-invite-k">{modelo.nome}</p>
        <p className="ovs-invite-nomes">
          {modelo.exemplo.noivos[0]}
          <em>&amp;</em>
          {modelo.exemplo.noivos[1]}
        </p>
        <p className="ovs-invite-data">
          <span>{d.diaSemana}</span>
          <b>{d.dia}</b>
          <span>
            {pt.envelope.as} {d.hora}
          </span>
        </p>
        <p className="ovs-invite-k">
          {d.mes} {d.ano} · {modelo.exemplo.local}
        </p>
      </div>
      <span className="ovs-invite-selo" />
    </div>
  )
}
