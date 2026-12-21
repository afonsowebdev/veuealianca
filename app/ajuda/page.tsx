import type { Metadata } from "next"
import VeuSite from "@/components/ovs/VeuSite"
import { pt } from "@/content/pt"

const P = pt.site.paginas.ajuda

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function AjudaPage() {
  return <VeuSite header={{ kicker: P.kicker, title: P.title, text: P.text, video: "contactosAjuda" }} sections={["faq", "processo", "cta"]} faqMais />
}
