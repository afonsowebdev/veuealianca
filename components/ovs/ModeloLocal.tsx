"use client"

import Link from "next/link"
import { pt } from "@/content/pt"
import { ModeloDetalhe } from "@/components/ovs/ModeloDetalhe"
import { useModelosAdmin } from "@/lib/modelos-admin"
import * as React from "react"

/** Página de um modelo publicado no admin (guardado no browser até haver back-end). */
export default function ModeloLocal({ slug }: { slug: string }) {
  const lista = useModelosAdmin()
  const [lido, setLido] = React.useState(false)
  React.useEffect(() => setLido(true), [])
  const m = lista.find((x) => x.slug === slug && x.estado === "publicado")
  if (m) return <ModeloDetalhe m={m} titulo />
  if (!lido) return null
  return (
    <section className="ovs-sec" aria-label={pt.naoEncontrado.titulo}>
      <div className="ovs-wrap">
        <p className="ovs-grupo-ajuda">{pt.site.paginas.modelo.naoEncontrado}</p>
        <Link className="ovs-btn ovs-btn-line" href="/modelos">
          {pt.site.paginas.modelo.outros}
        </Link>
      </div>
    </section>
  )
}
