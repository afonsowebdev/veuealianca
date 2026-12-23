// Scroll dentro do site do casal, que pode estar numa moldura de aparelho (reduzida), no editor ou na janela.
// O scroll suave do browser não anda dentro das molduras, por isso a animação é feita aqui.

/** O que faz scroll ao elemento: a moldura do aparelho, o editor ou `null` (a própria janela). */
export function contentor(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY
    if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p
  }
  return null
}

/** Quanto o contentor está reduzido no ecrã (1 fora dos aparelhos). */
export const escala = (c: HTMLElement | null) => (c ? c.getBoundingClientRect().height / c.offsetHeight || 1 : 1)

/** Leva `alvo` até `folga` pontos abaixo do topo do que faz scroll (ou ao topo, sem alvo). */
export function rolarAte(raiz: HTMLElement, alvo: HTMLElement | null, folga = 0) {
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const c = contentor(raiz)
  let de: number, para: number, mover: (y: number) => void
  if (!c) {
    de = window.scrollY
    para = alvo ? alvo.getBoundingClientRect().top + window.scrollY - folga : 0
    mover = (y) => window.scrollTo(0, y)
  } else {
    const k = escala(c)
    de = c.scrollTop
    para = alvo ? (alvo.getBoundingClientRect().top - c.getBoundingClientRect().top) / k + c.scrollTop - folga : 0
    mover = (y) => (c.scrollTop = y)
  }
  if (reduzir) return mover(para)
  const t0 = performance.now()
  const dur = Math.min(1400, 450 + Math.abs(para - de) * 0.22)
  const passo = (t: number) => {
    const x = Math.min(1, (t - t0) / dur)
    mover(de + (para - de) * (1 - Math.pow(1 - x, 3)))
    if (x < 1) requestAnimationFrame(passo)
  }
  requestAnimationFrame(passo)
}
