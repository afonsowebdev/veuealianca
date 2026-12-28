"use client"

// O que o convidado vê no link pessoal (/c/<codigo>): o site do casal com o envelope, «Olá, <nome>»,
// os lugares reservados e a confirmação, que vai para o painel dos noivos (lib/simulacao.ts).
// /c/noivos é a pré-visualização dos noivos: o mesmo site, sem formulário de confirmação.
import * as React from "react"
import { simulacao as SIM } from "@/content/pt"
import { modeloSite } from "@/data/modelos-site"
import { melodia } from "@/data/melodias"
import { codigoYoutube } from "@/lib/site"
import SiteCasal, { type Lingua, type MusicaSite } from "@/components/ovs/SiteCasal"
import { mudarSimulacao, useSimulacao, type Resposta } from "@/lib/simulacao"

export default function ConviteConvidado({ codigo }: { codigo: string }) {
  const sim = useSimulacao()
  const [lingua, setLingua] = React.useState<Lingua>("pt")
  const previa = codigo === "noivos"
  const convidado = sim?.convidados.find((c) => c.codigo === codigo)
  const existe = !!convidado

  // regista que o convite foi aberto (uma vez)
  React.useEffect(() => {
    if (!existe) return
    mudarSimulacao((s) => ({
      ...s,
      convidados: s.convidados.map((c) => (c.codigo === codigo && !c.aberto ? { ...c, aberto: new Date().toISOString() } : c)),
    }))
  }, [existe, codigo])

  if (sim === undefined) return null
  if (!sim || (!previa && !convidado))
    return (
      <main className="cc-nada">
        <h1>{SIM.convite.naoExiste}</h1>
        <p>{SIM.convite.naoExisteTexto}</p>
      </main>
    )

  const site = sim.site
  // a melodia escolhida no editor (da biblioteca, ou a ligação do YouTube dos noivos com a confirmação de direitos)
  const m = site.musica.tipo === "biblioteca" ? melodia(site.musica.faixa) : undefined
  const proprio = site.musica.tipo === "propria" && site.musica.direitos ? codigoYoutube(site.musica.link ?? "") : undefined
  const musica: MusicaSite | undefined = m?.youtubeId
    ? { nome: `${m.titulo} · ${m.artista}`, youtubeId: m.youtubeId, tocarAoAbrir: site.musica.tocarAoAbrir }
    : proprio
      ? { nome: "", youtubeId: proprio, tocarAoAbrir: site.musica.tocarAoAbrir }
      : undefined

  // cada convite confirma uma só vez: uma resposta que já existe não é substituída
  const responder = (r: Resposta) =>
    mudarSimulacao((s) => ({
      ...s,
      convidados: s.convidados.map((c) => (c.codigo === codigo && !c.resposta ? { ...c, resposta: r } : c)),
    }))

  return (
    <main className="cc-pagina" data-scroll>
      <SiteCasal
        site={site}
        modelo={modeloSite(site.modelo)}
        modo="convidado"
        lingua={lingua}
        onLingua={setLingua}
        musica={musica}
        previa={previa}
        convite={convidado ? { nome: convidado.nome, lugares: convidado.lugares, resposta: convidado.resposta, onResponder: responder } : undefined}
      />
    </main>
  )
}
