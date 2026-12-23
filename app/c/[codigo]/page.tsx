import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ConviteConvidado from "@/components/ovs/ConviteConvidado"
import { simulacaoAtiva } from "@/lib/simulacao"

// O site do casal que o convidado abre pelo link pessoal. Por agora só existe na simulação (lib/simulacao.ts);
// fora do Google e sem cabeçalho nem rodapé do Véu & Aliança.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function ConvitePage({ params }: { params: { codigo: string } }) {
  if (!simulacaoAtiva) notFound()
  return <ConviteConvidado codigo={params.codigo} />
}
