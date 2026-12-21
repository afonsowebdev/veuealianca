// Tema automático: claro de dia, escuro à noite, pela hora do nascer e do pôr do sol
// em Portugal continental (Lisboa), mês a mês. Os noivos podem fixar "claro" ou "escuro"
// no rodapé; a escolha fica guardada no browser.

export type PreferenciaTema = "auto" | "light" | "dark"
export const CHAVE_TEMA = "va-tema"

// nascer e pôr do sol aproximados em Lisboa, em minutos desde a meia-noite (hora legal), de janeiro a dezembro
const NASCER = [7 * 60 + 50, 7 * 60 + 30, 6 * 60 + 50, 7 * 60 + 5, 6 * 60 + 30, 6 * 60 + 12, 6 * 60 + 25, 6 * 60 + 52, 7 * 60 + 18, 7 * 60 + 45, 7 * 60 + 18, 7 * 60 + 45]
const POR = [17 * 60 + 35, 18 * 60 + 10, 18 * 60 + 40, 20 * 60 + 10, 20 * 60 + 38, 21 * 60 + 2, 21 * 60 + 0, 20 * 60 + 30, 19 * 60 + 42, 18 * 60 + 55, 17 * 60 + 30, 17 * 60 + 15]

/** Claro entre o nascer e o pôr do sol de hoje em Lisboa; escuro no resto do tempo. */
export function temaPelaHora(agora = new Date()): "light" | "dark" {
  const partes = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", month: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(agora)
  const n = (t: string) => Number(partes.find((p) => p.type === t)?.value ?? 0)
  const mes = n("month") - 1
  const minutos = n("hour") * 60 + n("minute")
  return minutos >= NASCER[mes] && minutos < POR[mes] ? "light" : "dark"
}

export function lerPreferencia(): PreferenciaTema {
  try {
    const v = localStorage.getItem(CHAVE_TEMA)
    return v === "light" || v === "dark" ? v : "auto"
  } catch {
    return "auto"
  }
}

export function guardarPreferencia(p: PreferenciaTema) {
  try {
    if (p === "auto") localStorage.removeItem(CHAVE_TEMA)
    else localStorage.setItem(CHAVE_TEMA, p)
  } catch {
    // modo privado: a escolha vale só nesta visita
  }
}
