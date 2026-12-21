import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.comoFunciona

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function ComoFuncionaPage() {
  return (
    <VeuSite
      header={{ kicker: P.kicker, title: P.title, text: P.text, video: "comoFunciona" }}
      sections={["processo", "servicos", "faq", "cta"]}
    />
  )
}
