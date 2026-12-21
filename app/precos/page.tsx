import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.precos

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function PrecosPage() {
  return (
    <VeuSite
      header={{ kicker: P.kicker, title: P.title, text: P.text, video: "precos" }}
      sections={["precos", "servicos", "faq", "cta"]}
      planos="todos"
    />
  )
}
