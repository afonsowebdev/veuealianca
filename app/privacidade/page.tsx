import type { Metadata } from "next"
import { LegalPage } from "@/components/ovs/LegalPage"
import { pt } from "@/content/pt"

const P = pt.site.paginas.privacidade

export const metadata: Metadata = { title: P.titulo, description: P.descricao }

export default function PrivacidadePage() {
  return <LegalPage pagina={P} />
}
