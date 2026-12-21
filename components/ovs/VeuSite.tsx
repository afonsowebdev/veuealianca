"use client"

// Esqueleto de todas as páginas públicas da Véu & Aliança, com o visual
// "Overstory" (MIT, Kedhareswer Naidu) copiado tal como está: copas de árvores
// vistas de baixo, subida pelo scroll, manifesto, índice, galeria horizontal,
// árvore que cresce, excertos, preços, perguntas, final e rodapé.
//
// Os textos vêm de content/pt.ts e os dados de data/. Os estilos estão em
// styles/overstory.css (todos os seletores começam por .ovs-).
// As animações usam GSAP + ScrollTrigger sobre palcos CSS sticky.
import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { pt } from "@/content/pt"
import { temFormato, type Modelo } from "@/data/modelos"
import { useModelos } from "@/lib/modelos-admin"
import { planos as todosPlanos, planosCasamento } from "@/data/planos"
import { InviteMock } from "@/components/ovs/InviteMock"
import { topoSequencia, videos, type VideoFundo as VideoFundoT, type VideoId } from "@/data/videos"
import GetStartedButton from "@/components/ui/get-started-button"
import { guardarPreferencia, lerPreferencia, temaPelaHora, type PreferenciaTema } from "@/lib/tema"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
  // cada página só tem algumas secções: alvos em falta são normais, não avisar
  gsap.config({ nullTargetWarn: false })
}

const SIMBOLO = "/brand/simbolo-ouro.png"

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

export type OvsLink = { label: string; href?: string }

export type OvsMark = "watch" | "slash" | "scribe" | "knot" | "venn" | "leaf" | "papel" | "envelope" | "telemovel" | "confirmar" | "aliancas"

export type OvsLogo = { name: string; mark?: OvsMark; type?: "sans" | "serif" | "heavy" }

export type OvsStat = { value: number; prefix?: string; suffix?: string; decimals?: number; label: string }

export type OvsServiceArt = "papel" | "brand" | "product" | "site" | "code" | "system"

export type OvsService = { title: string; text: string; tags: string[]; time: string; art?: OvsServiceArt }

export type OvsMock = "dashboard" | "chat" | "doc" | "mobile"

export type OvsCase = {
  client: string
  mark?: OvsMark
  kind: string
  title: string
  metric: string
  metricLabel: string
  year: string
  mock?: OvsMock
  /** Two colours for the card's backdrop. */
  tint?: [string, string]
  href?: string
}

export type OvsStep = { name: string; when: string; title: string; text: string }

export type OvsQuote = { quote: string; name: string; role: string; mark?: OvsMark }

export type OvsPlan = {
  name: string
  /** Monthly price, or the fixed price when `unit` is not "/mo". `null` prints "Custom". */
  price: number | null
  /** Price per month when the quarterly switch is on. */
  quarterly?: number
  unit?: string
  text: string
  features: string[]
  cta: string
  /** Para onde leva o botão do plano. */
  href: string
  featured?: boolean
  badge?: string
}

export type OvsFaq = { q: string; a: string }

export type OvsSeason = "summer" | "autumn" | "blossom"

type Rgb = number[]

export type OvsPalette = { shadow: Rgb; mid: Rgb; lit: Rgb; glow: Rgb; twig: Rgb; accent: string; soft: string; shape: number }

const SEASONS = {
  summer: { shadow: [20, 38, 12], mid: [74, 114, 22], lit: [170, 202, 56], glow: [228, 240, 140], twig: [42, 38, 26], accent: "#3d6a12", soft: "#c4dc52", shape: 0.42 },
  autumn: { shadow: [46, 20, 10], mid: [146, 62, 18], lit: [224, 138, 36], glow: [252, 210, 116], twig: [46, 30, 22], accent: "#a5451a", soft: "#f1b24a", shape: 0.5 },
  blossom: { shadow: [92, 44, 64], mid: [192, 102, 138], lit: [242, 176, 200], glow: [255, 230, 238], twig: [56, 38, 42], accent: "#a33a64", soft: "#f3b1c9", shape: 0.66 },
}

const SKIES = {
  light: { stops: [[0, [100, 150, 208]], [0.55, [166, 202, 233]], [1, [212, 228, 241]]], sun: [0.56, 0.28, 255, 255, 250, 0.62], cloud: [255, 255, 255, 0.9], haze: [194, 216, 236], stars: 0, leaf: 1 },
  dark: { stops: [[0, [8, 14, 34]], [0.55, [26, 40, 84]], [1, [74, 60, 108]]], sun: [0.5, 0.92, 240, 150, 112, 0.42], cloud: [150, 140, 196, 0.32], haze: [34, 46, 84], stars: 1, leaf: 0.36 },
}

/** Four depth layers, far to near. `reach` is where the leaves start, in units of the half-box ellipse. */
const LAYERS = [
  { reach: 0.6, band: 0.52, leaf: 0.011, twigs: 9, masses: 170, per: 26, haze: 0.44, blur: 0.5, res: 1.25 },
  { reach: 0.72, band: 0.58, leaf: 0.016, twigs: 8, masses: 135, per: 26, haze: 0.22, blur: 0, res: 1.25 },
  { reach: 0.86, band: 0.66, leaf: 0.023, twigs: 7, masses: 105, per: 24, haze: 0.08, blur: 0, res: 1 },
  { reach: 1.02, band: 0.86, leaf: 0.036, twigs: 6, masses: 82, per: 22, haze: 0, blur: 2.2, res: 0.8 },
]

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

function noise2(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const h = (i: number, j: number) => hash(i * 57.0 + j * 131.0)
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v)
}

function fbm(x: number, y: number) {
  let s = 0
  let a = 0.5
  let f = 1
  for (let i = 0; i < 5; i++) {
    s += a * noise2(x * f, y * f)
    f *= 2.03
    a *= 0.5
  }
  return s / 0.96875
}

/** The radii of the box ellipse the canopy is measured in. Phones get a taller hole. */
function ellipse(w: number, h: number) {
  return { rx: Math.max(w / 2, h * 0.34), ry: h / 2 }
}

/** Normalised distance from the centre: 0 at the middle, 1 on the ellipse. */
function distAt(x: number, y: number, w: number, h: number) {
  const e = ellipse(w, h)
  const dx = (x - w / 2) / e.rx
  const dy = (y - h / 2) / e.ry
  return Math.sqrt(dx * dx + dy * dy)
}

/** Where a layer's leaves begin at an angle: a lobed ring, different per seed, coherent across layers. */
function reachAt(theta: number, layer: number, seed: number) {
  const p1 = hash(seed + 1) * 6.283
  const p2 = hash(seed + 2) * 6.283
  const p3 = hash(seed + 3) * 6.283
  const base = LAYERS[layer].reach
  return base * (1 + 0.13 * Math.sin(3 * theta + p1 + layer * 0.55) + 0.08 * Math.sin(5 * theta + p2 - layer * 0.9) + 0.05 * Math.sin(8 * theta + p3 + layer * 1.7))
}

export type OvsLeaf = { x: number; y: number; s: number; a: number; l: number }
export type OvsTwig = { p: number[]; w: number }

/** Every branch and leaf of one layer, for a box of w by h. Deterministic for a seed. */
function canopyPlan(w: number, h: number, layer: number, seed: number) {
  const spec = LAYERS[layer]
  const rand = mulberry32(seed * 977 + layer * 7919 + 13)
  const gauss = () => (rand() + rand() + rand() - 1.5) / 0.75
  // leaves keep a minimum size, so a phone's canopy reads as dense as a desktop's
  const u = Math.max(Math.sqrt(w * h), 1000)
  const leafPx = spec.leaf * u
  const cx = w / 2
  const cy = h / 2
  const area = clamp((w * h) / (1612 * 1008), 0.62, 1.35)
  const twigs = [] as OvsTwig[]
  const clusters = [] as { x: number; y: number; r: number; n: number; d: number }[]
  // budgets: a phone gets a lighter forest than a wide screen
  const branchCap = Math.round(spec.masses * area * 0.9)
  let forks = 0

  const thetaOf = (x: number, y: number) => {
    const e = ellipse(w, h)
    return Math.atan2((y - cy) / e.ry, (x - cx) / e.rx)
  }

  // branches reach in from beyond the frame and end in clusters at the hole's edge
  const grow = (x: number, y: number, dir: number, width: number, depth: number) => {
    const pts = [x, y]
    const step = u * 0.028
    let px = x
    let py = y
    let a = dir
    const stopAt = reachAt(thetaOf(x, y), layer, seed) + 0.02 + rand() * 0.08
    for (let i = 0; i < 60; i++) {
      a += (rand() - 0.5) * 0.32
      const toC = Math.atan2(cy - py, cx - px)
      let diff = toC - a
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      a += diff * 0.08
      px += Math.cos(a) * step
      py += Math.sin(a) * step
      pts.push(px, py)
      const d = distAt(px, py, w, h)
      const here = reachAt(thetaOf(px, py), layer, seed)
      if (d < here + spec.band * 0.75 && i % 2 === 0 && clusters.length < branchCap) clusters.push({ x: px + gauss() * leafPx, y: py + gauss() * leafPx, r: leafPx * (1.9 + rand() * 1.2), n: Math.round(spec.per * (0.7 + rand() * 0.5)), d })
      if (depth < 2 && i > 3 && forks < spec.twigs * 2 && rand() < 0.16 && ++forks) grow(px, py, a + (rand() < 0.5 ? -1 : 1) * (0.45 + rand() * 0.4), width * 0.55, depth + 1)
      if (d < Math.min(stopAt, here + 0.04)) break
    }
    clusters.push({ x: px, y: py, r: leafPx * 2.8, n: Math.round(spec.per * 1.4), d: distAt(px, py, w, h) })
    twigs.push({ p: pts, w: width })
  }

  for (let i = 0; i < spec.twigs; i++) {
    const t = (i / spec.twigs) * Math.PI * 2 + rand() * 0.5
    const e = ellipse(w, h)
    const sx = cx + Math.cos(t) * e.rx * 1.55
    const sy = cy + Math.sin(t) * e.ry * 1.55
    grow(sx, sy, Math.atan2(cy - sy, cx - sx) + (rand() - 0.5) * 0.7, leafPx * (0.42 + rand() * 0.2), 0)
  }

  // masses fill the band behind the branches, with noise-shaped gaps of sky
  const want = Math.round(spec.masses * area)
  const off = hash(seed + layer) * 100
  for (let tries = 0, got = 0; got < want && tries < want * 30; tries++) {
    const x = rand() * w
    const y = rand() * h
    const d = distAt(x, y, w, h)
    const r = reachAt(thetaOf(x, y), layer, seed)
    if (d < r || d > r + spec.band) continue
    const gap = fbm(x / (u * 0.12) + off, y / (u * 0.12) - off)
    const nearEdge = 1 - (d - r) / spec.band
    if (gap < 0.36 + nearEdge * 0.12) continue
    clusters.push({ x, y, r: leafPx * (1.9 + rand() * 1.6), n: Math.round(spec.per * (0.8 + rand() * 0.5)), d })
    got++
  }

  // outer clusters first, so the sunlit edge of the hole sits on top
  clusters.sort((p, q) => q.d - p.d)
  const leaves = [] as OvsLeaf[]
  for (const c of clusters) {
    const r = reachAt(thetaOf(c.x, c.y), layer, seed)
    const depthIn = clamp((c.d - r) / spec.band, 0, 1)
    const tx = cx - c.x
    const ty = cy - c.y
    const tl = Math.hypot(tx, ty) || 1
    const group = [] as OvsLeaf[]
    for (let k = 0; k < c.n; k++) {
      const ox = gauss() * c.r * 0.55
      const oy = gauss() * c.r * 0.55
      const ol = Math.hypot(ox, oy) || 1
      const toward = (ox * tx + oy * ty) / (ol * tl)
      const l = 0.5 + 0.28 * toward * Math.min(1, ol / c.r) + (rand() - 0.5) * 0.36 - depthIn * (0.3 + layer * 0.07) + 0.08
      group.push({ x: c.x + ox, y: c.y + oy, s: leafPx * (0.72 + rand() * 0.6), a: Math.atan2(oy, ox) + (rand() - 0.5) * 1.3, l: clamp(l, 0, 1) })
    }
    group.sort((p, q) => p.l - q.l)
    for (const g of group) leaves.push(g)
  }
  return { twigs, leaves }
}

/** Shadow to mid to sunlit to glowing, then hazed toward the sky for depth. */
function leafColor(p: OvsPalette, l: number, haze: Rgb, hazeAmt: number, dim: number) {
  let c: Rgb
  if (l < 0.45) c = mix(p.shadow, p.mid, l / 0.45)
  else if (l < 0.86) c = mix(p.mid, p.lit, (l - 0.45) / 0.41)
  else c = mix(p.lit, p.glow, (l - 0.86) / 0.14)
  c = c.map((v) => v * dim)
  return mix(c, haze, hazeAmt)
}

function mix(a: Rgb, b: Rgb, t: number) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

const rgb = (c: Rgb, a = 1) => "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")"

function skyAt(stops: (number | Rgb)[][], t: number) {
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]
    const b = stops[i]
    if (t <= (b[0] as number)) return mix(a[1] as Rgb, b[1] as Rgb, (t - (a[0] as number)) / ((b[0] as number) - (a[0] as number)))
  }
  return stops[stops.length - 1][1] as Rgb
}

function formatNumber(v: number, decimals = 0) {
  return new Intl.NumberFormat("pt-PT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v)
}

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())

/** Splits the manifesto into words and inline pictures: "[team]" and "[chart]". */
function manifestoParts(text: string) {
  return text.split(/\s+/).filter(Boolean).map((t) => {
    const m = t.match(/^\[(team|chart|leaf)\]$/)
    return m ? { pic: m[1], word: "" } : { pic: "", word: t }
  })
}

/** Which step of the process a 0..1 progress is in. */
function stepAt(progress: number, count: number) {
  return clamp(Math.floor(progress * count), 0, count - 1)
}
// #endregion logic

/* ------------------------------------------------------------------ canvas */

function drawSky(cv: HTMLCanvasElement, w: number, h: number, scheme: "light" | "dark", seed: number) {
  const S = SKIES[scheme]
  const k = 0.32
  const W = Math.max(8, Math.round(w * k))
  const H = Math.max(8, Math.round(h * k))
  cv.width = W
  cv.height = H
  const ctx = cv.getContext("2d")
  if (!ctx) return
  const img = ctx.createImageData(W, H)
  const off = hash(seed) * 50
  const [sx, sy, sr, sg, sb, sa] = S.sun
  for (let y = 0; y < H; y++) {
    const base = skyAt(S.stops, y / (H - 1))
    for (let x = 0; x < W; x++) {
      let c = base
      const dx = x / W - sx
      const dy = (y / H - sy) * (h / w)
      const g = Math.exp(-(dx * dx + dy * dy) * 9) * sa
      c = mix(c, [sr, sg, sb], g)
      const n = fbm(x / (W * 0.16) + off, y / (H * 0.2) - off * 0.5)
      const wisp = fbm(x / (W * 0.05) - off, y / (H * 0.07) + off)
      const cloud = smoothstep(0.5, 0.82, n * 0.8 + wisp * 0.25) * S.cloud[3]
      c = mix(c, [S.cloud[0], S.cloud[1], S.cloud[2]], cloud)
      if (S.stars && hash(x * 13.1 + y * 71.7 + seed) > 0.9965) c = mix(c, [255, 250, 240], 0.75 * (1 - y / H))
      const i = (y * W + x) * 4
      img.data[i] = c[0]
      img.data[i + 1] = c[1]
      img.data[i + 2] = c[2]
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}

function drawLayer(cv: HTMLCanvasElement, w: number, h: number, layer: number, seed: number, pal: OvsPalette, scheme: "light" | "dark") {
  const spec = LAYERS[layer]
  const S = SKIES[scheme]
  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.6) * spec.res
  const W = Math.max(4, Math.round(w * dpr))
  const H = Math.max(4, Math.round(h * dpr))
  const plan = canopyPlan(w, h, layer, seed)
  const target = spec.blur > 0 ? document.createElement("canvas") : cv
  target.width = W
  target.height = H
  const ctx = target.getContext("2d")
  if (!ctx) return
  ctx.clearRect(0, 0, W, H)
  const hazeAmt = spec.haze * (scheme === "dark" ? 0.7 : 1)
  // branches
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.strokeStyle = rgb(mix(pal.twig.map((v) => v * (scheme === "dark" ? 0.5 : 1)), S.haze, hazeAmt))
  for (const t of plan.twigs) {
    const n = t.p.length / 2
    for (let i = 1; i < n; i++) {
      ctx.lineWidth = Math.max(0.6, t.w * (1 - (i / n) * 0.8)) * dpr
      ctx.beginPath()
      ctx.moveTo(t.p[(i - 1) * 2] * dpr, t.p[(i - 1) * 2 + 1] * dpr)
      ctx.lineTo(t.p[i * 2] * dpr, t.p[i * 2 + 1] * dpr)
      ctx.stroke()
    }
  }
  // leaves
  const shape = pal.shape
  const vein = layer >= 2
  for (const f of plan.leaves) {
    const c = Math.cos(f.a) * dpr
    const s = Math.sin(f.a) * dpr
    ctx.setTransform(c, s, -s, c, f.x * dpr, f.y * dpr)
    const L = f.s * 0.5
    const Wd = f.s * shape
    ctx.fillStyle = rgb(leafColor(pal, f.l, S.haze, hazeAmt, S.leaf))
    ctx.beginPath()
    ctx.moveTo(-L, 0)
    ctx.quadraticCurveTo(0, -Wd, L, 0)
    ctx.quadraticCurveTo(0, Wd, -L, 0)
    ctx.fill()
    if (f.l > 0.72) {
      ctx.fillStyle = rgb(leafColor(pal, Math.min(1, f.l + 0.16), S.haze, hazeAmt, S.leaf), 0.7)
      ctx.beginPath()
      ctx.moveTo(-L * 0.55, 0)
      ctx.quadraticCurveTo(0, -Wd * 0.5, L * 0.7, 0)
      ctx.quadraticCurveTo(0, Wd * 0.5, -L * 0.55, 0)
      ctx.fill()
    }
    if (vein && f.s > 14) {
      ctx.strokeStyle = rgb(leafColor(pal, f.l * 0.55, S.haze, hazeAmt, S.leaf), 0.55)
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(-L * 0.9, 0)
      ctx.lineTo(L * 0.8, 0)
      ctx.stroke()
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (target !== cv) {
    cv.width = W
    cv.height = H
    const out = cv.getContext("2d")
    if (!out) return
    out.filter = "blur(" + spec.blur * dpr + "px)"
    out.drawImage(target, 0, 0)
    out.filter = "none"
  }
}

type CanopyProps = {
  seed: number
  scheme: "light" | "dark"
  palette: OvsPalette
  lazy?: boolean
  onReady?: () => void
  className?: string
}

/** The generated view up through the trees: a sky and four leaf layers, each nested for pointer, scroll and sway. */
function Canopy({ seed, scheme, palette, lazy, onReady, className }: CanopyProps) {
  const box = React.useRef(null as HTMLDivElement | null)
  const sky = React.useRef(null as HTMLCanvasElement | null)
  const layers = React.useRef([] as (HTMLCanvasElement | null)[])
  const ready = React.useRef(onReady)
  ready.current = onReady

  React.useEffect(() => {
    const el = box.current
    if (!el) return
    let size = { w: 0, h: 0 }
    let job = 0
    let alive = true
    let seen = !lazy
    let drawn = false
    const draw = () => {
      cancelAnimationFrame(job)
      const w = el.clientWidth
      const h = el.clientHeight
      if (w < 2 || h < 2) return
      size = { w, h }
      // one canvas per frame, so the main thread never stalls for long
      const work = [
        () => sky.current && drawSky(sky.current, w, h, scheme, seed),
        ...LAYERS.map((_, i) => () => {
          const cv = layers.current[i]
          // the layer box is larger than the stage (see .ovs-layer), so plan for its own size
          if (cv && cv.parentElement) drawLayer(cv, cv.parentElement.clientWidth, cv.parentElement.clientHeight, i, seed, palette, scheme)
        }),
      ]
      let i = 0
      const next = () => {
        if (!alive) return
        try {
          work[i]()
        } catch {
          /* a canvas that cannot draw leaves the CSS sky behind it */
        }
        i++
        if (i < work.length) job = requestAnimationFrame(next)
        else {
          drawn = true
          el.setAttribute("data-drawn", "")
          ready.current?.()
        }
      }
      job = requestAnimationFrame(next)
    }
    const ro = new ResizeObserver(() => {
      if (!seen) return
      const w = el.clientWidth
      const h = el.clientHeight
      // mobile toolbars change the height by a little; do not regrow the forest for that
      if (drawn && Math.abs(w - size.w) < 40 && Math.abs(h - size.h) < 140) return
      draw()
    })
    ro.observe(el)
    let io: IntersectionObserver | null = null
    if (lazy) {
      io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting) && !seen) {
            seen = true
            draw()
          }
        },
        { rootMargin: "900px 0px" },
      )
      io.observe(el)
    } else draw()
    return () => {
      alive = false
      cancelAnimationFrame(job)
      ro.disconnect()
      io?.disconnect()
    }
  }, [seed, scheme, palette, lazy])

  return (
    <div ref={box} className={"ovs-canopy " + (className || "")} aria-hidden="true">
      <div className="ovs-skybox" data-sky>
        <canvas ref={sky} className="ovs-cv ovs-skycv" />
      </div>
      {LAYERS.map((_, i) => (
        <div key={i} className="ovs-layer" data-layer={i}>
          <div className="ovs-zoom" data-zoom={i}>
            <div className={"ovs-sway ovs-sway-" + i}>
              <canvas ref={(c) => { layers.current[i] = c }} className="ovs-cv" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------- marks */

function Mark({ kind, uid }: { kind?: OvsMark; uid: string }) {
  const common = { className: "ovs-svg", viewBox: "0 0 24 24", "aria-hidden": true as const }
  const linha = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }
  switch (kind) {
    /* ícones de linha dos destaques do topo */
    case "papel": // convite impresso: cartão com canto dobrado e linhas de texto
      return (
        <svg {...common}>
          <path {...linha} d="M6 2.8h8.6L19 7.2v14H6z" />
          <path {...linha} d="M14.4 2.8v4.6H19M9 12h7M9 15h7M9 18h4.5" />
        </svg>
      )
    case "envelope": // envelope com nota musical
      return (
        <svg {...common}>
          <rect {...linha} x="2.5" y="5" width="15" height="11" rx="1.5" />
          <path {...linha} d="m2.8 5.6 7.2 5.6 7.2-5.6" />
          <path {...linha} d="M21 9.5v9" />
          <circle {...linha} cx="19.2" cy="18.6" r="1.8" />
          <path {...linha} d="M21 9.5c.2 1.3 1 2 2 2.4" />
        </svg>
      )
    case "telemovel": // pagamento no telemóvel
      return (
        <svg {...common}>
          <rect {...linha} x="6" y="2" width="12" height="20" rx="2.6" />
          <path {...linha} d="M10.5 18.6h3" />
          <path {...linha} d="M14.2 8.4a2.9 2.9 0 1 0 0 4.2M9.4 9.7h3.6M9.4 11.3h3.6" />
        </svg>
      )
    case "confirmar": // confirmação de presença
      return (
        <svg {...common}>
          <circle {...linha} cx="12" cy="12" r="9.4" />
          <path {...linha} d="m7.8 12.3 2.8 2.8 5.6-6" />
        </svg>
      )
    case "aliancas": // duas alianças entrelaçadas
      return (
        <svg {...common}>
          <circle {...linha} cx="9" cy="13.5" r="6" />
          <circle {...linha} cx="15" cy="13.5" r="6" />
          <path {...linha} d="m13.4 4.2 1.6-2 1.6 2-1.6 1.6z" />
        </svg>
      )
    case "watch":
      return (
        <svg {...common} viewBox="0 0 30 24">
          <path fill="currentColor" d="M1 4.5h5.4l3.2 9.6 3.1-9.6h4.6l3.1 9.6 3.2-9.6H29L22.6 20h-4.4L15 10.6 11.8 20H7.4z" />
        </svg>
      )
    case "slash":
      return (
        <svg {...common}>
          <defs>
            <mask id={uid + "sl"}>
              <rect width="24" height="24" fill="#fff" />
              <path d="M16.2 7.6c-.9-1-2.3-1.6-4-1.6-2.2 0-3.8 1.1-3.8 2.8 0 1.8 1.6 2.4 3.8 2.9 2.3.5 3.9 1.2 3.9 3.1 0 1.8-1.7 3.1-4 3.1-1.8 0-3.3-.7-4.3-1.9" fill="none" stroke="#000" strokeWidth="2.6" strokeLinecap="round" />
            </mask>
          </defs>
          <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="currentColor" mask={"url(#" + uid + "sl)"} />
        </svg>
      )
    case "scribe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16.6 9.2A5.2 5.2 0 1 0 17 14.6M12 12h5.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case "knot":
      return (
        <svg {...common}>
          <path fill="currentColor" d="M12 1.5c2.7 2.8 2.7 5.8 0 8.6-2.7-2.8-2.7-5.8 0-8.6zm0 12.4c2.7 2.8 2.7 5.8 0 8.6-2.7-2.8-2.7-5.8 0-8.6zM1.5 12c2.8-2.7 5.8-2.7 8.6 0-2.8 2.7-5.8 2.7-8.6 0zm12.4 0c2.8-2.7 5.8-2.7 8.6 0-2.8 2.7-5.8 2.7-8.6 0z" />
        </svg>
      )
    case "venn":
      return (
        <svg {...common} viewBox="0 0 34 24">
          <path d="M10 3.5 18.5 12 10 20.5 1.5 12zM24 3.5 32.5 12 24 20.5 15.5 12z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path fill="currentColor" d="M20 3.5C11 3.6 4.5 8.4 4.5 15c0 1.8.5 3.4 1.4 4.6L3.6 22l1.1 1 2.3-2.3c1.3.9 2.9 1.4 4.6 1.4 6.6 0 9.6-7.6 8.4-18.6zM9 17.6c2.4-3.6 5-6.1 8.3-8.2-2.6 2.6-4.9 5.3-7.2 9z" />
        </svg>
      )
  }
}

/** O símbolo da Véu & Aliança (public/brand/simbolo-ouro.png). Decorativo: o nome em texto identifica a marca. */
function BrandMark() {
  return <Image src={SIMBOLO} alt="" width={64} height={64} className="ovs-brandmark" />
}

function Logo({ logo, uid }: { logo: OvsLogo; uid: string }) {
  return (
    <span className={"ovs-logo ovs-logo-" + (logo.type || "sans")}>
      <Mark kind={logo.mark} uid={uid} />
      <span>{logo.name}</span>
    </span>
  )
}

/* -------------------------------------------------------------- word morph */

// a plain space inside an inline-block letter collapses to nothing
const NBSP = String.fromCharCode(160)
// a palavra já não é condensada (Poppins); manter igual ao scaleX de .ovs-morph-word
const CONDENSE = 1

function WordMorph({ words, still }: { words: string[]; still: boolean }) {
  const [i, setI] = React.useState(0)
  const box = React.useRef(null as HTMLSpanElement | null)
  const word = React.useRef(null as HTMLSpanElement | null)
  const paused = React.useRef(false)
  const first = React.useRef(true)

  // a palavra é escrita e apagada letra a letra, devagar, como numa máquina de escrever;
  // o espaço da palavra abre e fecha com cada letra, antes de ela aparecer, para nunca pisar o "em"
  const folgaDe = (w: HTMLElement) => parseFloat(getComputedStyle(w).fontSize) * 0.06
  const fimDe = (ch: HTMLElement | undefined) => (ch ? ch.offsetLeft + ch.offsetWidth : 0)

  useIso(() => {
    const b = box.current
    const w = word.current
    if (!b || !w) return
    const folga = folgaDe(w)
    const letras = Array.from(w.children) as HTMLElement[]
    if (first.current || still) {
      first.current = false
      b.style.width = w.offsetWidth * CONDENSE + folga + "px"
      return
    }
    letras.forEach((ch) => (ch.style.opacity = "0"))
    b.style.width = folga + "px"
    const tl = gsap.timeline({ delay: 0.35 })
    let t = 0
    letras.forEach((ch) => {
      tl.call(
        () => {
          b.style.width = fimDe(ch) + folga + "px"
          gsap.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "power1.out" })
        },
        undefined,
        t,
      )
      // ritmo de quem escreve com calma: um pouco irregular
      t += 0.12 + Math.random() * 0.07
    })
    return () => {
      tl.kill()
      gsap.killTweensOf(letras)
    }
  }, [i, still])

  React.useEffect(() => {
    if (still || words.length < 2) return
    let tl: gsap.core.Timeline | null = null
    const t = window.setInterval(() => {
      const w = word.current
      const b = box.current
      if (paused.current || !w || !b || document.hidden || tl?.isActive()) return
      const folga = folgaDe(w)
      const letras = Array.from(w.children) as HTMLElement[]
      // apagar: da última letra para a primeira, um pouco mais depressa do que a escrever
      tl = gsap.timeline({ onComplete: () => setI((v) => (v + 1) % words.length) })
      letras
        .slice()
        .reverse()
        .forEach((ch, k) => {
          tl!.call(
            () => {
              gsap.to(ch, {
                opacity: 0,
                duration: 0.14,
                ease: "power1.in",
                onComplete: () => {
                  b.style.width = ch.offsetLeft + folga + "px"
                },
              })
            },
            undefined,
            k * 0.075,
          )
        })
      tl.to({}, { duration: 0.4 })
    }, 5600)
    return () => {
      window.clearInterval(t)
      tl?.kill()
    }
  }, [still, words.length])

  // resize with the font (it scales with the viewport)
  React.useEffect(() => {
    const ro = new ResizeObserver(() => {
      const w = word.current
      if (!box.current || !w) return
      const visiveis = (Array.from(w.children) as HTMLElement[]).filter((c) => c.style.opacity !== "0")
      box.current.style.width = fimDe(visiveis[visiveis.length - 1]) * CONDENSE + folgaDe(w) + "px"
    })
    if (word.current) ro.observe(word.current)
    return () => ro.disconnect()
  }, [i])

  return (
    <span className="ovs-morph" ref={box} onPointerEnter={() => (paused.current = true)} onPointerLeave={() => (paused.current = false)}>
      <span className="ovs-morph-word" ref={word} key={i}>
        {Array.from(words[i] || "").map((ch, k) => (
          <span key={k} className="ovs-ch">
            {ch === " " ? NBSP : ch}
          </span>
        ))}
      </span>
    </span>
  )
}

/* ---------------------------------------------------------- little pieces */

function Split({ text, className, as = "h2" }: { text: string; className?: string; as?: "h2" | "h3" | "p" }) {
  const Tag = as
  const words = text.split(" ")
  return (
    <Tag className={className} data-split>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="ovs-w">
            <span data-w>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  )
}

function Kicker({ n, text }: { n: string; text: string }) {
  return (
    <p className="ovs-kicker" data-rv>
      <span className="ovs-kicker-n">( {n} )</span>
      <span>{text}</span>
    </p>
  )
}

function Arrow() {
  return (
    <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Um botão que se inclina para o ponteiro. */
function Magnet({ children, className, onClick, href, label }: { children: React.ReactNode; className: string; onClick?: (e: React.MouseEvent) => void; href: string; label?: string }) {
  const ref = React.useRef(null as HTMLAnchorElement | null)
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType !== "mouse") return
    const r = el.getBoundingClientRect()
    gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.4, ease: "power3.out" })
  }
  const leave = () => {
    if (ref.current) gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.45)" })
  }
  return (
    <Link ref={ref} href={href} className={className} onClick={onClick} onPointerMove={move} onPointerLeave={leave} aria-label={label}>
      {children}
    </Link>
  )
}

/* ------------------------------------------------------- service previews */

function ServiceArt({ art }: { art?: OvsServiceArt }) {
  switch (art) {
    case "papel":
      // convite impresso: cartão com moldura em arco e selo de cera, sobre o envelope
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="var(--ovs-mist)" />
          <g transform="rotate(-6 92 90)">
            <rect x="34" y="40" width="116" height="84" rx="4" fill="#E4D3BD" />
            <path d="M34 40l58 46 58-46" fill="none" stroke="#C9A15A" strokeWidth="1.2" opacity="0.7" />
          </g>
          <g transform="rotate(4 150 80)">
            <rect x="104" y="20" width="96" height="124" rx="3" fill="#FFFDF8" stroke="var(--ovs-line)" />
            <path d="M118 132V62a34 34 0 0 1 68 0v70z" fill="none" stroke="#C9A15A" strokeWidth="1.3" />
            <rect x="134" y="70" width="36" height="5" rx="2.5" fill="#7A5A22" opacity="0.75" />
            <rect x="140" y="82" width="24" height="4" rx="2" fill="#C9A15A" opacity="0.7" />
            <rect x="130" y="100" width="44" height="3" rx="1.5" fill="#5A4446" opacity="0.35" />
            <rect x="136" y="108" width="32" height="3" rx="1.5" fill="#5A4446" opacity="0.35" />
          </g>
          <circle cx="94" cy="118" r="15" fill="#6E1A2C" />
          <circle cx="94" cy="118" r="10" fill="none" stroke="#E2C688" strokeWidth="1.2" opacity="0.8" />
        </svg>
      )
    case "brand":
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="var(--ovs-card)" />
          <rect x="18" y="18" width="96" height="124" rx="10" fill="var(--ovs-accent)" />
          <image href={SIMBOLO} x="30" y="44" width="72" height="72" />
          {["var(--ovs-soft)", "var(--ovs-ink)", "var(--ovs-mist)", "var(--ovs-accent)"].map((c, i) => (
            <rect key={i} x={128 + (i % 2) * 50} y={18 + Math.floor(i / 2) * 50} width="42" height="42" rx="8" fill={c} stroke="var(--ovs-line)" />
          ))}
          <text x="128" y="138" fontSize="26" fontFamily="Georgia, serif" fill="var(--ovs-ink)">Aa</text>
          <text x="170" y="138" fontSize="26" fontWeight="700" fill="var(--ovs-ink)">Aa</text>
        </svg>
      )
    case "product":
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="var(--ovs-card)" />
          <rect x="16" y="16" width="62" height="128" rx="8" fill="var(--ovs-mist)" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="26" y={30 + i * 20} width={i === 1 ? 42 : 34} height="8" rx="4" fill={i === 1 ? "var(--ovs-accent)" : "var(--ovs-line)"} />)}
          <rect x="90" y="16" width="134" height="40" rx="8" fill="var(--ovs-mist)" />
          <rect x="100" y="28" width="60" height="8" rx="4" fill="var(--ovs-ink)" />
          <rect x="100" y="40" width="90" height="6" rx="3" fill="var(--ovs-line)" />
          <rect x="90" y="66" width="64" height="78" rx="8" fill="var(--ovs-soft)" />
          <rect x="160" y="66" width="64" height="78" rx="8" fill="var(--ovs-mist)" />
          <path d="M98 128c10-18 20-6 30-22s18-6 20-14" fill="none" stroke="var(--ovs-accent)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="192" cy="104" r="20" fill="none" stroke="var(--ovs-accent)" strokeWidth="6" strokeDasharray="80 200" strokeLinecap="round" />
        </svg>
      )
    case "site":
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="var(--ovs-card)" />
          <rect x="12" y="12" width="216" height="136" rx="10" fill="var(--ovs-mist)" />
          {[0, 1, 2].map((i) => <circle key={i} cx={24 + i * 10} cy="23" r="3" fill="var(--ovs-line)" />)}
          <rect x="12" y="32" width="216" height="1" fill="var(--ovs-line)" />
          <rect x="62" y="54" width="116" height="12" rx="6" fill="var(--ovs-ink)" />
          <rect x="82" y="72" width="76" height="12" rx="6" fill="var(--ovs-accent)" />
          <rect x="94" y="94" width="52" height="16" rx="8" fill="var(--ovs-ink)" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={36 + i * 46} y="122" width="32" height="8" rx="4" fill="var(--ovs-line)" />)}
        </svg>
      )
    case "code":
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="#0f1a12" />
          {[
            [18, 40, "#c4dc52"], [64, 60, "#8fb7d9"], [18, 30, "#e6b765"], [52, 90, "#c4dc52"], [52, 50, "#d9e3cf"], [18, 70, "#8fb7d9"], [36, 44, "#e6b765"], [18, 20, "#d9e3cf"],
          ].map((r, i) => (
            <rect key={i} x={(r[0] as number) + 14} y={22 + i * 15} width={r[1] as number} height="7" rx="3.5" fill={r[2] as string} opacity="0.85" />
          ))}
          <rect x="160" y="110" width="64" height="30" rx="8" fill="#1c2c1f" />
          <circle cx="174" cy="125" r="4" fill="#9be15d" />
          <rect x="184" y="121" width="30" height="8" rx="4" fill="#d9e3cf" opacity="0.6" />
        </svg>
      )
    default:
      return (
        <svg className="ovs-svg" viewBox="0 0 240 160" aria-hidden="true">
          <rect width="240" height="160" rx="14" fill="var(--ovs-card)" />
          <rect x="16" y="16" width="60" height="22" rx="11" fill="var(--ovs-ink)" />
          <rect x="84" y="16" width="60" height="22" rx="11" fill="none" stroke="var(--ovs-ink)" strokeWidth="1.5" />
          <rect x="152" y="16" width="72" height="22" rx="11" fill="var(--ovs-accent)" />
          <rect x="16" y="48" width="44" height="24" rx="12" fill="var(--ovs-mist)" />
          <circle cx="48" cy="60" r="9" fill="var(--ovs-accent)" />
          <rect x="70" y="52" width="16" height="16" rx="4" fill="var(--ovs-accent)" />
          <path d="M73 60l3 3 6-6" stroke="#fff" strokeWidth="2" fill="none" />
          <rect x="96" y="54" width="128" height="12" rx="6" fill="var(--ovs-mist)" />
          <rect x="96" y="54" width="70" height="12" rx="6" fill="var(--ovs-soft)" />
          <rect x="16" y="84" width="100" height="60" rx="10" fill="var(--ovs-mist)" />
          <rect x="124" y="84" width="100" height="60" rx="10" fill="var(--ovs-mist)" />
          <rect x="28" y="98" width="50" height="8" rx="4" fill="var(--ovs-ink)" />
          <rect x="28" y="112" width="76" height="6" rx="3" fill="var(--ovs-line)" />
          <rect x="136" y="98" width="40" height="8" rx="4" fill="var(--ovs-ink)" />
          <rect x="136" y="112" width="70" height="6" rx="3" fill="var(--ovs-line)" />
        </svg>
      )
  }
}

/* -------------------------------------------------------------- the tree */

function GrowingTree({ seed }: { seed: number }) {
  const crown = React.useMemo(() => {
    const r = mulberry32(seed + 404)
    return Array.from({ length: 46 }, () => {
      const a = r() * Math.PI * 2
      const d = Math.sqrt(r())
      // arredondado: o servidor e o browser têm de gerar exatamente os mesmos números
      const k = (v: number) => Math.round(v * 100) / 100
      return { x: k(182 + Math.cos(a) * d * 128), y: k(132 + Math.sin(a) * d * 86), r: k(10 + r() * 16), l: k(r()) }
    })
  }, [seed])
  const tips = [
    [[96, 332], [262, 306]],
    [[70, 214], [292, 186], [122, 270]],
  ]
  return (
    <svg className="ovs-svg ovs-tree" viewBox="0 0 360 540" aria-hidden="true">
      <circle data-sun cx="300" cy="70" r="26" fill="var(--ovs-soft)" opacity="0.8" />
      <ellipse cx="180" cy="508" rx="130" ry="12" fill="var(--ovs-line)" />
      <g fill="none" stroke="var(--ovs-bark)" strokeLinecap="round">
        <path data-grow="0" pathLength={1} strokeWidth="9" d="M180 506 C 176 440, 188 380, 180 320 S 172 200, 182 120" />
        <path data-grow="1" pathLength={1} strokeWidth="4.5" d="M181 386 C 152 366, 122 354, 96 332" />
        <path data-grow="1" pathLength={1} strokeWidth="4.5" d="M180 356 C 210 340, 238 326, 262 306" />
        <path data-grow="2" pathLength={1} strokeWidth="3.5" d="M178 262 C 140 244, 104 238, 70 214" />
        <path data-grow="2" pathLength={1} strokeWidth="3.5" d="M182 232 C 220 216, 262 208, 292 186" />
        <path data-grow="2" pathLength={1} strokeWidth="3" d="M180 300 C 160 292, 140 286, 122 270" />
      </g>
      <g data-leaves="0">
        <path d="M180 470c-18-2-30-12-32-26 16 0 28 8 32 26z" fill="var(--ovs-accent)" />
        <path d="M181 462c16-6 30-4 38 8-14 6-28 4-38-8z" fill="var(--ovs-soft)" />
      </g>
      {tips.map((set, s) => (
        <g data-leaves={s + 1} key={s}>
          {set.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="17" fill="var(--ovs-accent)" />
              <circle cx={x + 9} cy={y - 8} r="12" fill="var(--ovs-soft)" />
              <circle cx={x - 10} cy={y - 5} r="9" fill="var(--ovs-leaf2)" />
            </g>
          ))}
        </g>
      ))}
      <g data-leaves="3">
        {crown.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.l > 0.66 ? "var(--ovs-soft)" : c.l > 0.33 ? "var(--ovs-leaf2)" : "var(--ovs-accent)"} opacity={0.82 + c.l * 0.18} />
        ))}
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------- the page */

function Price({ value, currency, still }: { value: number; currency: string; still: boolean }) {
  const ref = React.useRef(null as HTMLSpanElement | null)
  const last = React.useRef(value)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const from = last.current
    last.current = value
    if (still || from === value) {
      el.textContent = formatNumber(value) + " " + currency
      return
    }
    const o = { v: from }
    const t = gsap.to(o, { v: value, duration: 0.7, ease: "expo.out", onUpdate: () => (el.textContent = formatNumber(Math.round(o.v)) + " " + currency) })
    return () => {
      t.kill()
    }
  }, [value, currency, still])
  return <span ref={ref}>{formatNumber(value) + " " + currency}</span>
}

function Clock({ timeZone }: { timeZone: string }) {
  const [t, setT] = React.useState("")
  React.useEffect(() => {
    let f: Intl.DateTimeFormat
    try {
      f = new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone })
    } catch {
      f = new Intl.DateTimeFormat("pt-PT", { hour: "2-digit", minute: "2-digit" })
    }
    const tick = () => setT(f.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15000)
    return () => window.clearInterval(id)
  }, [timeZone])
  return <time>{t || "--:--"}</time>
}

/* ------------------------------------------------------------- vídeo do topo */

/**
 * Vídeo de fundo com as mesmas camadas da fotografia do design, para a subida,
 * o zoom do cabeçalho e a descida do final funcionarem igual. Só toca quando
 * está perto do ecrã; com "reduzir movimento" fica parado na capa.
 */
function VideoFundo({ video, still, lazy = false, onReady, onFail }: { video: VideoFundoT | VideoFundoT[]; still: boolean; lazy?: boolean; onReady?: () => void; onFail?: () => void }) {
  const lista = Array.isArray(video) ? video : [video]
  const varios = lista.length > 1
  const box = React.useRef(null as HTMLDivElement | null)
  const refs = React.useRef([] as (HTMLVideoElement | null)[])
  const [ativo, setAtivo] = React.useState(0)
  const ativoRef = React.useRef(0)
  ativoRef.current = ativo
  const visivel = React.useRef(false)
  const cbs = React.useRef({ onReady, onFail })
  cbs.current = { onReady, onFail }

  React.useEffect(() => {
    const v = refs.current[0]
    if (!v) return
    // o vídeo pode ter carregado antes de o React ligar os eventos
    if (v.error) cbs.current.onFail?.()
    else if (v.readyState >= 2) cbs.current.onReady?.()
  }, [])

  // só toca o vídeo ativo, e só quando está perto do ecrã
  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const todos = () => refs.current.filter(Boolean) as HTMLVideoElement[]
    if (still) {
      todos().forEach((v) => v.pause())
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        visivel.current = es.some((e) => e.isIntersecting)
        const v = refs.current[ativoRef.current]
        if (visivel.current) v?.play().catch(() => undefined)
        else todos().forEach((x) => x.pause())
      },
      { rootMargin: "300px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [still])

  // sequência: perto do fim do vídeo ativo, o seguinte começa e os dois cruzam-se
  const FUNDIDO = 1.1
  const aoAvancar = (i: number) => (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (!varios || still || i !== ativoRef.current) return
    const v = e.currentTarget
    if (!v.duration || v.duration - v.currentTime > FUNDIDO) return
    const n = (i + 1) % lista.length
    const prox = refs.current[n]
    if (!prox) return
    prox.currentTime = 0
    if (visivel.current) prox.play().catch(() => undefined)
    ativoRef.current = n
    setAtivo(n)
  }

  return (
    <div ref={box} className={"ovs-canopy ovs-photo ovs-video" + (varios ? " ovs-video-seq" : "")} data-photo aria-hidden="true">
      <div className="ovs-layer" data-layer={0}>
        <div className="ovs-zoom" data-zoom={0}>
          <div className="ovs-sway ovs-sway-p">
            {lista.map((vd, i) => (
              <video
                key={vd.src}
                ref={(el) => {
                  refs.current[i] = el
                }}
                className="ovs-cv ovs-pcv"
                data-on={!varios || i === ativo ? "" : undefined}
                src={vd.src}
                poster={vd.poster}
                muted
                loop={!varios}
                playsInline
                // o primeiro carrega logo; os outros só quando estão quase a entrar
                preload={lazy ? "none" : i === 0 || i === (ativo + 1) % lista.length ? "auto" : "none"}
                onTimeUpdate={varios ? aoAvancar(i) : undefined}
                onEnded={varios ? (e) => e.currentTarget.pause() : undefined}
                onLoadedData={i === 0 ? () => cbs.current.onReady?.() : undefined}
                onError={i === 0 ? () => cbs.current.onFail?.() : undefined}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="ovs-layer ovs-fore" data-layer={1}>
        <div className="ovs-zoom" data-zoom={1} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ a página */

export type VeuSecao = "problemas" | "manifesto" | "servicos" | "colecao" | "grelha" | "processo" | "excertos" | "precos" | "faq" | "slot" | "cta"

export interface VeuSiteProps {
  /** Cabeçalho de página. Sem ele, o topo é o das copas (página inicial). */
  header?: { kicker: string; title: string; text?: string; video?: VideoId }
  /** Secções por ordem. "slot" é onde entram os `children`. */
  sections: VeuSecao[]
  children?: React.ReactNode
  /** "todos" mostra também o plano Profissional. */
  planos?: "casamento" | "todos"
  /** Junta as perguntas extra da página de ajuda. */
  faqMais?: boolean
}

const S = pt.site
const BRAND = pt.marca.nome
const EMAIL = pt.marca.email
const SEASON: OvsSeason = "summer"
const SEED = 7
const HEIGHT = "100svh"

const isExternal = (href: string) => /^https?:/.test(href)

function SmartLink({ href, className, children, onClick, ...rest }: { href: string; className?: string; children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; [k: string]: unknown }) {
  if (href.startsWith("#") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={className} onClick={onClick} {...rest}>
        {children}
      </a>
    )
  }
  if (isExternal(href)) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  )
}

const initials = (name: string) =>
  name.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).slice(0, 2).join("")

export default function VeuSite({ header, sections, children, planos = "casamento", faqMais = false }: VeuSiteProps) {
  const uid = "ovs" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const root = React.useRef(null as HTMLDivElement | null)
  const pathname = usePathname()
  const pal = SEASONS[SEASON]
  const H = S.hero
  const words = [...H.words]
  const isHome = !header

  const [scheme, setScheme] = React.useState("light" as "light" | "dark")
  // preferência do tema: "auto" segue a hora do dia; "light"/"dark" ficam fixos (escolha no rodapé)
  const [preferencia, setPreferencia] = React.useState<PreferenciaTema>("auto")
  const [still, setStill] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const [videoFail, setVideoFail] = React.useState(false)
  const media = isHome && !videoFail ? "video" : null
  const [active, setActive] = React.useState("")
  const [svcOpen, setSvcOpen] = React.useState(-1)
  const [svcHover, setSvcHover] = React.useState(0)
  const [faqOpen, setFaqOpen] = React.useState(0)
  const [quote, setQuote] = React.useState(0)
  const [quotePaused, setQuotePaused] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [mail, setMail] = React.useState("")
  const [mailState, setMailState] = React.useState("idle" as "idle" | "sending" | "done" | "error" | "invalid")
  const [caseIdx, setCaseIdx] = React.useState(0)
  const [filtro, setFiltro] = React.useState<"todos" | "digital" | "impresso">("todos")
  // coleção base mais os modelos publicados no admin
  const modelos = useModelos()
  const filtrados = filtro === "todos" ? modelos : modelos.filter((m) => temFormato(m, filtro))
  // faixa da página inicial: só os modelos em destaque; o filtro vive na grelha de /modelos
  const naFaixa = modelos.filter((m) => m.destaque)
  // ?formato=digital|impresso vindo das ligações da página inicial
  React.useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("formato")
    if (f === "digital" || f === "impresso") setFiltro(f)
  }, [])
  // a grelha muda de altura: o ScrollTrigger tem de voltar a medir
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [filtro, modelos.length])
  const heroIn = React.useRef(null as null | (() => void))
  const heroReady = React.useRef(false)
  const gust = React.useRef(null as null | ((x: number) => void))

  // tema: lê a escolha guardada; em "auto" segue o nascer e o pôr do sol e volta a ver a cada minuto
  React.useEffect(() => {
    setPreferencia(lerPreferencia())
  }, [])
  React.useEffect(() => {
    if (preferencia !== "auto") {
      setScheme(preferencia)
      return
    }
    const apply = () => setScheme(temaPelaHora())
    apply()
    const id = window.setInterval(apply, 60_000)
    return () => window.clearInterval(id)
  }, [preferencia])
  const escolherTema = (p: PreferenciaTema) => {
    setPreferencia(p)
    guardarPreferencia(p)
  }

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setStill(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  const go = React.useCallback((href?: string) => (e?: React.MouseEvent) => {
    if (!href || !href.startsWith("#") || href.length < 2) return
    const el = root.current?.querySelector('[data-sec="' + href.slice(1) + '"]')
    if (!el) return
    e?.preventDefault()
    setMenu(false)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
  }, [])

  // fecha o menu do telemóvel ao mudar de página
  React.useEffect(() => setMenu(false), [pathname])

  // header: fica sempre fixo ao fazer scroll, com fundo sólido ao sair do topo; a ligação ativa segue a secção
  React.useEffect(() => {
    const r = root.current
    if (!r) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        const top = r.getBoundingClientRect().top + y
        r.toggleAttribute("data-solid", y > top + 40)
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.sec || "")
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    r.querySelectorAll("[data-sec]").forEach((s) => io.observe(s))
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  // menu do telemóvel: Escape fecha, o foco entra e volta
  const menuBtn = React.useRef(null as HTMLButtonElement | null)
  const sheet = React.useRef(null as HTMLDivElement | null)
  React.useEffect(() => {
    if (!menu) return
    const first = sheet.current?.querySelector("a,button") as HTMLElement | null
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false)
        menuBtn.current?.focus()
      }
      if (e.key === "Tab" && sheet.current) {
        const f = Array.from(sheet.current.querySelectorAll("a,button")) as HTMLElement[]
        if (!f.length) return
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault()
          f[f.length - 1].focus()
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault()
          f[0].focus()
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menu])

  /* ------------------------------------------------ a história do scroll */
  useIso(() => {
    const r = root.current
    if (!r) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 820px)", fine: "(hover: hover) and (pointer: fine)" }, (c) => {
        const { motion, wide, fine } = c.conditions as { motion: boolean; wide: boolean; fine: boolean }
        const q = gsap.utils.selector(r)
        const heroEl = q("[data-hero]")[0] as HTMLElement | undefined
        const undo = [] as (() => void)[]

        if (!motion) {
          r.setAttribute("data-still", "")
          heroIn.current = null
          return () => r.removeAttribute("data-still")
        }

        gsap.fromTo(q(".ovs-nav-in"), { y: -28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", delay: 0.2 })

        /* cabeçalho das páginas interiores: as palavras sobem e as copas fecham-se */
        const ph = q("[data-phead]")[0] as HTMLElement | undefined
        if (ph) {
          gsap.fromTo(ph.querySelectorAll(".ovs-line > span"), { yPercent: 115, rotate: 2.5 }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.12, ease: "expo.out", delay: 0.25 })
          gsap.fromTo(ph.querySelectorAll(".ovs-phead-k, .ovs-phead-text"), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: "expo.out", delay: 0.5 })
          gsap.fromTo(ph.querySelectorAll("[data-layer]"), { autoAlpha: 0, scale: (i: number) => 1.35 + i * 0.2, rotate: (i: number) => (i % 2 ? -5 : 5) }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 2.4, stagger: 0.12, ease: "expo.out" })
          gsap.to(ph.querySelectorAll("[data-zoom]"), { scale: (i: number) => 1.15 + i * 0.12, ease: "none", scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } })
        }

        if (heroEl) {
          const heroLayers = q("[data-hero] [data-layer]") as HTMLElement[]
          const heroZoom = q("[data-hero] [data-zoom]") as HTMLElement[]
          const photoMode = !!heroEl.querySelector("[data-photo]")

          /* 1. chegada: as palavras sobem e as árvores fecham-se à volta do céu */
          const intro = gsap.timeline({ defaults: { ease: "expo.out" } })
          intro
            .fromTo(q("[data-hero] .ovs-hero-marca"), { y: 18, autoAlpha: 0, filter: "blur(8px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 1.3, clearProps: "filter" }, 0.15)
            .fromTo(q("[data-hero] .ovs-line > span"), { yPercent: 115, rotate: 2.5 }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.12 }, 0.3)
            .fromTo(q("[data-hero] .ovs-trusted"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.9)
            .fromTo(q("[data-hero] .ovs-logos .ovs-logo"), { y: 22, autoAlpha: 0, filter: "blur(8px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 1.1, stagger: 0.07, clearProps: "filter" }, 1.0)
            .fromTo(q("[data-hero] .ovs-cue"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.6)
          gsap.set(heroLayers, { autoAlpha: 0 })
          if (!photoMode) gsap.set(q("[data-hero] [data-sky]"), { scale: 1.08 })
          let entered = false
          heroIn.current = () => {
            if (entered) return
            entered = true
            if (photoMode) {
              gsap.set(heroLayers[1], { autoAlpha: 1 })
              gsap.fromTo(heroLayers[0], { autoAlpha: 0, scale: 1.24, rotate: -4, filter: "blur(18px) brightness(1.25)" }, { autoAlpha: 1, scale: 1, rotate: 0, filter: "blur(0px) brightness(1)", duration: 2.9, ease: "expo.out", clearProps: "filter" })
              return
            }
            gsap.to(q("[data-hero] [data-sky]"), { scale: 1, duration: 2.6, ease: "expo.out" })
            gsap.fromTo(heroLayers, { autoAlpha: 0, scale: (i: number) => 1.45 + i * 0.28, rotate: (i: number) => (i % 2 ? -6 : 6) }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 2.6, stagger: 0.14, ease: "expo.out" })
          }
          if (heroReady.current) heroIn.current()

          /* 2. subida: o scroll leva-nos pelas camadas até ao céu aberto */
          const rise = gsap.timeline({ scrollTrigger: { trigger: heroEl, start: "top top", end: "bottom bottom", scrub: 0.9 } })
          const zs = [1.55, 1.95, 2.6, 3.6]
          const rs = [2, -3, 5, -9]
          if (photoMode) {
            rise
              .to(heroZoom[0], { scale: 2.5, rotate: 6, ease: "power2.in", duration: 1 }, 0)
              .fromTo(heroZoom[1], { scale: 1.04, opacity: 0 }, { scale: 3.6, opacity: 1, ease: "power2.in", duration: 0.7 }, 0.04)
              .to(heroZoom[1], { opacity: 0, ease: "none", duration: 0.25 }, 0.74)
          } else {
            heroZoom.forEach((z, i) => rise.to(z, { scale: zs[i], rotate: rs[i], ease: "power2.in", duration: 1 }, 0))
            rise.to(q("[data-hero] [data-sky] canvas"), { scale: 1.22, ease: "none", duration: 1 }, 0)
          }
          rise
            .to(q("[data-hero] .ovs-copy"), { y: () => -window.innerHeight * 0.16, scale: 0.92, autoAlpha: 0, filter: "blur(10px)", ease: "power1.in", duration: 0.5 }, 0.05)
            .to(q("[data-hero] .ovs-cue"), { autoAlpha: 0, duration: 0.1 }, 0)
            .fromTo(q("[data-hero] .ovs-veil"), { yPercent: 50 }, { yPercent: -50, ease: "power1.inOut", duration: 0.55 }, 0.45)
            .fromTo(q("[data-hero] .ovs-above"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.62)

          /* paralaxe com o ponteiro e uma rajada ao clicar */
          if (fine) {
            const depth = photoMode ? [16, 48] : [8, 14, 24, 40]
            const xs = heroLayers.map((l) => gsap.quickTo(l, "x", { duration: 1.4, ease: "power3.out" }))
            const ys = heroLayers.map((l) => gsap.quickTo(l, "y", { duration: 1.4, ease: "power3.out" }))
            const cx = gsap.quickTo(q("[data-hero] .ovs-copy"), "x", { duration: 1.6, ease: "power3.out" })
            const onMove = (e: PointerEvent) => {
              const b = heroEl.getBoundingClientRect()
              const nx = (e.clientX - b.left) / b.width - 0.5
              const ny = (e.clientY - b.top) / window.innerHeight - 0.5
              heroLayers.forEach((_, i) => {
                xs[i](-nx * depth[i])
                ys[i](-ny * depth[i] * 0.7)
              })
              cx(nx * 6)
            }
            heroEl.addEventListener("pointermove", onMove)
            undo.push(() => heroEl.removeEventListener("pointermove", onMove))
          }
          gust.current = (x: number) => {
            const dir = x < 0.5 ? 1 : -1
            heroLayers.forEach((l, i) => {
              gsap.timeline()
                .to(l, { rotate: dir * (0.6 + i * 0.5), duration: 0.35 + i * 0.05, ease: "power2.out" })
                .to(l, { rotate: 0, duration: 1.6, ease: "elastic.out(1,0.35)" })
            })
            const burst = q("[data-hero] [data-fall='burst']") as HTMLElement[]
            burst.forEach((leaf, i) => {
              const b = heroEl.getBoundingClientRect()
              gsap.killTweensOf(leaf)
              gsap.fromTo(
                leaf,
                { x: b.width * (0.15 + Math.random() * 0.7), y: -40, rotate: Math.random() * 360, autoAlpha: 1 },
                { x: "+=" + (dir * (80 + Math.random() * 220)), y: window.innerHeight * (0.7 + Math.random() * 0.5), rotate: "+=" + (220 + Math.random() * 300), duration: 3.2 + Math.random() * 2, delay: i * 0.06, ease: "power1.in", onComplete: () => { gsap.set(leaf, { autoAlpha: 0 }) } },
              )
            })
          }
          undo.push(() => (gust.current = null))

          /* folhas a cair, sempre algumas no ar */
          const falling = q("[data-hero] [data-fall='idle']") as HTMLElement[]
          const fall = (leaf: HTMLElement, delay: number) => {
            const b = heroEl.getBoundingClientRect()
            gsap.fromTo(
              leaf,
              { x: b.width * Math.random(), y: -60, rotate: Math.random() * 360, autoAlpha: 0.9 },
              { y: window.innerHeight + 60, x: "+=" + (Math.random() * 240 - 120), rotate: "+=" + (Math.random() * 540 - 270), duration: 11 + Math.random() * 8, delay, ease: "none", onComplete: () => fall(leaf, Math.random() * 3) },
            )
          }
          falling.forEach((l, i) => fall(l, 1.6 + i * 2.4))
          q("[data-fall] > *").forEach((inner: Element, i: number) => gsap.to(inner, { rotateX: 70, rotateY: 30, x: i % 2 ? 16 : -16, duration: 1.4 + (i % 3) * 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" }))
        }

        /* 3. títulos e blocos aparecem quando chegam */
        q("[data-split]").forEach((h: Element) => {
          gsap.fromTo(h.querySelectorAll("[data-w]"), { yPercent: 115, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.045, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } })
        })
        const rv = q("[data-rv]") as HTMLElement[]
        gsap.set(rv, { autoAlpha: 0, y: 34 })
        ScrollTrigger.batch(rv, { start: "top 90%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", overwrite: true }) })

        /* 4. o manifesto lê-se a si próprio */
        const man = q("[data-manifesto]")[0]
        if (man) {
          gsap.fromTo(man.querySelectorAll("[data-mw]"), { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: man, start: "top 78%", end: "bottom 45%", scrub: true } })
          gsap.fromTo(man.querySelectorAll(".ovs-pic"), { scale: 0, rotate: -12 }, { scale: 1, rotate: 0, ease: "back.out(2)", duration: 0.9, stagger: 0.2, scrollTrigger: { trigger: man, start: "top 60%", once: true } })
        }
        q("[data-count]").forEach((el: Element) => {
          const e = el as HTMLElement
          const to = Number(e.dataset.count)
          const dec = Number(e.dataset.dec || 0)
          const show = (v: number) => (e.textContent = (e.dataset.pre || "") + formatNumber(v, dec) + (e.dataset.suf || ""))
          /* já visível (ou acima) ao carregar, ou valor 0: mostra logo o valor final, sem animar */
          if (to === 0 || e.getBoundingClientRect().top < window.innerHeight * 0.88) return show(to)
          const o = { v: 0 }
          show(0)
          const tw = gsap.to(o, { v: to, duration: 2.2, ease: "expo.out", paused: true, onUpdate: () => show(o.v), onComplete: () => show(to) })
          ScrollTrigger.create({ trigger: e, start: "top 88%", once: true, onEnter: () => tw.play() })
          /* segurança: se o ScrollTrigger não disparar, o número final aparece na mesma */
          window.setTimeout(() => { if (!tw.isActive() && tw.progress() === 0 && e.getBoundingClientRect().top < window.innerHeight) tw.play() }, 1500)
        })
        q(".ovs-stat-rule").forEach((el: Element) => gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 90%", once: true } }))

        /* 5. serviços: as linhas desenham-se, a pré-visualização segue o cursor */
        const list = q(".ovs-svc-list")[0] as HTMLElement | undefined
        if (list) gsap.fromTo(q(".ovs-svc-row"), { "--ovs-rule": 0 }, { "--ovs-rule": 1, duration: 1.4, stagger: 0.08, ease: "expo.inOut", scrollTrigger: { trigger: list, start: "top 85%", once: true } })
        const prev = q(".ovs-svc-prev")[0] as HTMLElement | undefined
        if (fine && list && prev) {
          const px = gsap.quickTo(prev, "x", { duration: 0.6, ease: "power3.out" })
          const py = gsap.quickTo(prev, "y", { duration: 0.6, ease: "power3.out" })
          const pr = gsap.quickTo(prev, "rotate", { duration: 0.8, ease: "power3.out" })
          let lx = 0
          const mv = (e: PointerEvent) => {
            const b = list.getBoundingClientRect()
            const x = e.clientX - b.left
            px(x + 28)
            py(e.clientY - b.top - 90)
            pr(clamp((x - lx) * 0.6, -10, 10))
            lx = x
          }
          const en = () => gsap.to(prev, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out" })
          const lv = () => gsap.to(prev, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: "power3.in" })
          gsap.set(prev, { autoAlpha: 0, scale: 0.6 })
          list.addEventListener("pointermove", mv)
          list.addEventListener("pointerenter", en)
          list.addEventListener("pointerleave", lv)
          undo.push(() => {
            list.removeEventListener("pointermove", mv)
            list.removeEventListener("pointerenter", en)
            list.removeEventListener("pointerleave", lv)
          })
        }

        /* 6. coleção: faixa horizontal em ecrãs largos, cartões que se inclinam com a velocidade */
        const workEl = q("[data-work]")[0] as HTMLElement | undefined
        const track = q("[data-track]")[0] as HTMLElement | undefined
        const stage = q("[data-workstage]")[0] as HTMLElement | undefined
        if (wide && workEl && track && stage) {
          workEl.setAttribute("data-h", "")
          const dist = () => Math.max(0, track.scrollWidth - stage.clientWidth)
          const fit = () => {
            workEl.style.height = stage.offsetHeight + dist() + "px"
          }
          fit()
          ScrollTrigger.addEventListener("refreshInit", fit)
          const cards = q("[data-track] [data-card]") as HTMLElement[]
          const skew = gsap.quickTo(cards, "skewX", { duration: 0.5, ease: "power3.out" })
          const slide = gsap.to(track, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: workEl,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.7,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                skew(clamp(s.getVelocity() / -260, -6, 6))
                setCaseIdx(stepAt(s.progress, cards.length))
                const bar = q("[data-bar]")[0] as HTMLElement | undefined
                if (bar) bar.style.transform = "scaleX(" + s.progress + ")"
              },
              onLeave: () => skew(0),
              onLeaveBack: () => skew(0),
            },
          })
          cards.forEach((card) => {
            const m = card.querySelector("[data-folha]") ?? card.querySelector("[data-mock]")
            if (m) gsap.fromTo(m, { xPercent: 12, rotate: 2 }, { xPercent: -12, rotate: -2, ease: "none", scrollTrigger: { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true } })
          })
          undo.push(() => {
            ScrollTrigger.removeEventListener("refreshInit", fit)
            workEl.removeAttribute("data-h")
            workEl.style.height = ""
          })
        }

        /* 7. processo: a árvore cresce com os passos */
        const proc = q("[data-process]")[0] as HTMLElement | undefined
        if (proc) {
          const grow = gsap.timeline({ scrollTrigger: { trigger: proc.querySelector(".ovs-steps"), start: "top 65%", end: "bottom 70%", scrub: 0.8 } })
          gsap.set(proc.querySelectorAll("[data-grow]"), { strokeDasharray: 1, strokeDashoffset: 1 })
          gsap.set(proc.querySelectorAll("[data-leaves] > *"), { scale: 0, transformOrigin: "50% 50%" })
          for (let s = 0; s < 4; s++) {
            const stems = proc.querySelectorAll('[data-grow="' + s + '"]')
            if (stems.length) grow.to(stems, { strokeDashoffset: 0, duration: 1, ease: "none" }, s)
            grow.to(proc.querySelectorAll('[data-leaves="' + s + '"] > *'), { scale: 1, duration: 0.7, stagger: s === 3 ? 0.01 : 0.12, ease: "back.out(2.2)" }, s + 0.45)
          }
          grow.fromTo(proc.querySelector("[data-sun]"), { attr: { cy: 210 } }, { attr: { cy: 70 }, duration: 4, ease: "none" }, 0)
          proc.querySelectorAll(".ovs-step").forEach((st) => ScrollTrigger.create({ trigger: st, start: "top 62%", end: "bottom 62%", toggleClass: { targets: st, className: "ovs-on" } }))
        }

        /* 8. final: voltamos a descer para as árvores */
        const fin = q("[data-fin]")[0] as HTMLElement | undefined
        if (fin) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: fin, start: "top 75%", end: "bottom bottom", scrub: 0.9 } })
          tl.fromTo(fin.querySelector(".ovs-window"), { "--ovs-wi": "9%", "--ovs-wr": "40px" }, { "--ovs-wi": "0%", "--ovs-wr": "0px", ease: "power2.inOut", duration: 0.6 }, 0)
          const fz = fin.querySelectorAll("[data-zoom]")
          const from = [1.5, 1.9, 2.5, 3.4]
          fz.forEach((z, i) => tl.fromTo(z, { scale: from[i], rotate: i % 2 ? 6 : -6 }, { scale: 1, rotate: 0, ease: "power3.out", duration: 0.9 }, 0))
          tl.fromTo(fin.querySelector(".ovs-fin-copy"), { autoAlpha: 0, y: 60, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out" }, 0.45)
        }

        /* 9. rodapé: o nome sobe letra a letra */
        const wm = q("[data-wordmark]")[0]
        if (wm) gsap.fromTo(wm.querySelectorAll("span"), { yPercent: 105 }, { yPercent: 0, duration: 1.4, stagger: 0.05, ease: "expo.out", scrollTrigger: { trigger: wm, start: "top 98%", once: true } })

        return () => {
          heroIn.current = null
          undo.forEach((f) => f())
        }
      })
    }, r)
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(raf)
      ctx.revert()
    }
    // a história monta-se uma vez (e outra só se o vídeo falhar e der lugar às copas geradas)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media])

  const onHeroReady = React.useCallback(() => {
    heroReady.current = true
    heroIn.current?.()
  }, [])

  // excertos: as palavras sobem a cada mudança
  useIso(() => {
    if (still || !root.current) return
    const ws = root.current.querySelectorAll("[data-quote] [data-qw]")
    const t = gsap.fromTo(ws, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.02, ease: "expo.out" })
    return () => {
      t.kill()
    }
  }, [quote, still])

  const copyEmail = () => {
    const done = () => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    }
    if (navigator.clipboard) navigator.clipboard.writeText(EMAIL).then(done, done)
    else done()
  }

  // Newsletter: ainda sem back-end, simula o envio.
  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isEmail(mail)) {
      setMailState("invalid")
      return
    }
    setMailState("sending")
    await new Promise((r) => window.setTimeout(r, 700))
    setMailState("done")
    setMail("")
  }

  const toTop = () => root.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" })

  const qs = S.excertos.items
  const curQuote = qs[quote % qs.length]
  const svcItems = S.servicos.items as unknown as OvsService[]
  const faqItems = faqMais ? [...S.faq.items, ...S.faq.mais] : [...S.faq.items]
  const plans: OvsPlan[] = planosCasamento.map((p) => ({
    name: p.nome,
    price: p.preco,
    unit: S.precos.porCasamento,
    text: p.descricao,
    features: p.inclui,
    cta: S.precos.escolher(p.nome),
    href: `/criar?formato=digital&plano=${p.id}`,
    featured: p.destaque,
    badge: p.destaque ? S.precos.destaque : undefined,
  }))
  const pro = planos === "todos" ? todosPlanos.find((p) => p.periodo === "mes") : undefined
  const isActive = (href: string) => (href.startsWith("#") ? active === href.slice(1) : pathname === href || pathname.startsWith(href + "/"))
  const style = {
    "--ovs-h": HEIGHT,
    "--ovs-accent": pal.accent,
    "--ovs-soft": pal.soft,
  } as React.CSSProperties

  // o menu divide-se em dois grupos, um de cada lado do logótipo ("Descobrir" e "Apoio");
  // no header usa-se o nome curto e ficam de fora as ligações só do menu do telemóvel
  const doHeader = (g: (typeof S.menu)[number]) => g.links.filter((l) => !l.soMenu).map((l) => ({ label: l.curto ?? l.label, href: l.href }))
  const linksEsquerda = doHeader(S.menu[0])
  const linksDireita = doHeader(S.menu[1])
  const totalMenu = S.menu.reduce((n, g) => n + g.links.length, 0)
  const navLink = (lista: readonly { label: string; href: string }[], label: string) => (
    <nav className="ovs-links" aria-label={label}>
      {lista.map((l) => (
        <Link key={l.label} href={l.href} data-on={isActive(l.href) ? "" : undefined} aria-current={isActive(l.href) ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  )

  // numeração dos kickers: ( 01 ), ( 02 )... pela ordem em que aparecem
  let n = 0
  const nextN = () => String(++n).padStart(2, "0")

  const filtroBotoes = (
    <div className="ovs-filtro" role="group" aria-label={S.colecao.filtroLabel}>
      {(["todos", "digital", "impresso"] as const).map((f) => (
        <button key={f} type="button" className="ovs-filtro-b" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
          {S.colecao.filtros[f]}
          <span className="ovs-filtro-n">{f === "todos" ? modelos.length : modelos.filter((m) => temFormato(m, f)).length}</span>
        </button>
      ))}
    </div>
  )

  const modelCard = (m: Modelo, i: number) => (
    <article key={m.slug} className="ovs-card" data-card style={{ "--t1": m.cores.fundo, "--t2": m.cores.moldura } as React.CSSProperties}>
      <Link href={"/modelos/" + m.slug} className="ovs-card-link" aria-label={m.nome + ": " + m.exemplo.noivos.join(" & ")}>
        <div className="ovs-card-art">
          <span className="ovs-card-sun" />
          <span className="ovs-card-formato" data-formato={m.formato}>
            {S.colecao.formatoEtiqueta[m.formato]}
          </span>
          <InviteMock modelo={m} />
        </div>
        <div className="ovs-card-meta">
          <p className="ovs-card-client">
            <Mark kind={(["leaf", "knot", "watch", "scribe", "venn", "slash"] as OvsMark[])[i % 6]} uid={uid + "m" + i} />
            {m.nome}
            <span>{m.estilo}</span>
          </p>
          <h3 className="ovs-card-title">
            {S.colecao.exemplo}: {m.exemplo.noivos[0]} & {m.exemplo.noivos[1]}
          </h3>
          <p className="ovs-card-metric">
            <b>{m.exemplo.data.slice(8, 10) + "." + m.exemplo.data.slice(5, 7)}</b>
            <span>
              {m.exemplo.data.slice(0, 4)} · {m.exemplo.local}
            </span>
          </p>
        </div>
      </Link>
    </article>
  )

  const renderSection = (sec: VeuSecao, key: number) => {
    switch (sec) {
      case "slot":
        return <React.Fragment key={key}>{children}</React.Fragment>

      case "problemas": {
        const kn = nextN()
        const T = S.problemas
        return (
          <section key={key} className="ovs-sec ovs-problemas" data-sec="problemas" aria-labelledby={uid + "pb"}>
            <div className="ovs-wrap">
              <Kicker n={kn} text={T.kicker} />
              <div id={uid + "pb"}>
                <Split text={T.title} className="ovs-h2 ovs-h2-wide" />
              </div>
              <ul className="ovs-prob-l">
                {T.items.map((x) => (
                  <li key={x.p} className="ovs-prob" data-rv>
                    <h3 className="ovs-prob-p">{x.p}</h3>
                    <p className="ovs-prob-s">{x.s}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )
      }

      case "manifesto": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-sec ovs-manifesto" data-sec="about" aria-label={S.ui.sobre}>
            <div className="ovs-wrap">
              <Kicker n={kn} text={S.manifesto.kicker} />
              <p className="ovs-man" data-manifesto>
                {manifestoParts(S.manifesto.text).map((p, i) =>
                  p.pic ? (
                    <span key={i} className={"ovs-pic ovs-pic-" + p.pic} aria-hidden="true">
                      {p.pic === "team" ? (
                        <>
                          {S.manifesto.iniciais.map((t) => (
                            <i key={t}>
                              <b>{t}</b>
                            </i>
                          ))}
                        </>
                      ) : p.pic === "chart" ? (
                        <svg className="ovs-svg" viewBox="0 0 80 40">
                          <path d="M4 34 L20 26 L32 30 L48 16 L60 20 L76 6" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="76" cy="6" r="4" fill="currentColor" />
                        </svg>
                      ) : (
                        <BrandMark />
                      )}
                    </span>
                  ) : (
                    <React.Fragment key={i}>
                      <span data-mw>{p.word}</span>{" "}
                    </React.Fragment>
                  ),
                )}
              </p>
              <dl className="ovs-stats">
                {S.stats.map((s: OvsStat) => (
                  <div key={s.label} className="ovs-stat" data-rv>
                    <span className="ovs-stat-rule" />
                    <dd data-count={s.value} data-dec={s.decimals || 0} data-pre={s.prefix || ""} data-suf={s.suffix || ""}>
                      {(s.prefix || "") + formatNumber(s.value, s.decimals || 0) + (s.suffix || "")}
                    </dd>
                    <dt>{s.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )
      }

      case "servicos": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-sec ovs-services" data-sec="services" aria-labelledby={uid + "svc"}>
            <div className="ovs-wrap">
              <div className="ovs-head">
                <div>
                  <Kicker n={kn} text={S.servicos.kicker} />
                  <span id={uid + "svc"}>
                    <Split text={S.servicos.title} className="ovs-h2" />
                  </span>
                </div>
                <p className="ovs-lede" data-rv>
                  {S.servicos.text}
                </p>
              </div>
              <div className="ovs-svc-list" onPointerLeave={() => setSvcHover(svcOpen >= 0 ? svcOpen : 0)}>
                <div className="ovs-svc-prev" aria-hidden="true">
                  {svcItems.map((s, i) => (
                    <div key={i} className="ovs-svc-art" data-on={i === svcHover ? "" : undefined}>
                      <ServiceArt art={s.art} />
                    </div>
                  ))}
                </div>
                {svcItems.map((s, i) => {
                  const open = svcOpen === i
                  return (
                    <div key={s.title} className="ovs-svc-row" data-open={open ? "" : undefined} onPointerEnter={() => setSvcHover(i)}>
                      <h3 className="ovs-svc-h">
                        <button type="button" aria-expanded={open} aria-controls={uid + "svc" + i} onClick={() => setSvcOpen(open ? -1 : i)} onFocus={() => setSvcHover(i)}>
                          <span className="ovs-svc-n">0{i + 1}</span>
                          <span className="ovs-svc-t">{s.title}</span>
                          <span className="ovs-svc-time">{s.time}</span>
                          <span className="ovs-plus" aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={uid + "svc" + i} className="ovs-fold" role="region" aria-label={s.title}>
                        <div>
                          <div className="ovs-svc-body">
                            <p>{s.text}</p>
                            <ul>
                              {s.tags.map((t) => (
                                <li key={t}>{t}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )
      }

      case "colecao": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-work" data-work data-sec="work" aria-labelledby={uid + "wk"}>
            <div className="ovs-work-stage" data-workstage>
              <div className="ovs-wrap ovs-work-head">
                <div>
                  <Kicker n={kn} text={S.colecao.kicker} />
                  <span id={uid + "wk"}>
                    <Split text={S.colecao.title} className="ovs-h2" />
                  </span>
                  <p className="ovs-work-text">{S.colecao.text}</p>
                  <p className="ovs-work-links">
                    {(["digital", "impresso"] as const).map((f) => (
                      <Link key={f} href={"/modelos?formato=" + f} className="ovs-work-link">
                        {S.colecao.verFormato[f]}
                        <span className="ovs-filtro-n">{modelos.filter((m) => temFormato(m, f)).length}</span>
                        <Arrow />
                      </Link>
                    ))}
                  </p>
                </div>
                <div className="ovs-work-meter" aria-hidden="true">
                  <span className="ovs-work-count">
                    {String(Math.min(caseIdx, naFaixa.length - 1) + 1).padStart(2, "0")} / {String(naFaixa.length).padStart(2, "0")}
                  </span>
                  <span className="ovs-work-track">
                    <i data-bar />
                  </span>
                </div>
              </div>
              <div className="ovs-track" data-track>
                {naFaixa.map(modelCard)}
                <article className="ovs-card ovs-card-next" data-card>
                  <Link href={S.cta.href} className="ovs-card-link">
                    <BrandMark />
                    <span className="ovs-card-next-t">{S.colecao.next}</span>
                    <span className="ovs-btn ovs-btn-dark">
                      {S.colecao.nextBotao} <Arrow />
                    </span>
                  </Link>
                </article>
              </div>
            </div>
          </section>
        )
      }

      case "grelha":
        return (
          <section key={key} className="ovs-sec ovs-grelha" data-sec="modelos" aria-label={S.paginas.modelos.titulo}>
            <div className="ovs-wrap">
              {filtroBotoes}
              <div className="ovs-grid" aria-live="polite">
                {filtrados.map(modelCard)}
              </div>
            </div>
          </section>
        )

      case "processo": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-sec ovs-process" data-process data-sec="process" aria-labelledby={uid + "pr"}>
            <div className="ovs-wrap">
              <Kicker n={kn} text={S.processo.kicker} />
              <span id={uid + "pr"}>
                <Split text={S.processo.title} className="ovs-h2 ovs-h2-wide" />
              </span>
              <div className="ovs-proc-grid">
                <div className="ovs-tree-col">
                  <div className="ovs-tree-stick">
                    <GrowingTree seed={SEED} />
                  </div>
                </div>
                <ol className="ovs-steps">
                  {S.processo.steps.map((s, i) => (
                    <li key={s.name} className="ovs-step">
                      <p className="ovs-step-k">
                        <span>0{i + 1}</span>
                        <b>{s.name}</b>
                        <em>{s.when}</em>
                      </p>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )
      }

      case "excertos":
        return (
          <section key={key} className="ovs-shade" data-sec="quotes" aria-label={S.excertos.rotulo} onPointerEnter={() => setQuotePaused(true)} onPointerLeave={() => setQuotePaused(false)} onFocus={() => setQuotePaused(true)} onBlur={() => setQuotePaused(false)}>
            <div className="ovs-dapple" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="ovs-wrap ovs-quote-wrap">
              <p className="ovs-kicker ovs-kicker-light" data-rv>
                <span className="ovs-kicker-n">( ✦ )</span>
                <span>{S.excertos.kicker}</span>
              </p>
              <figure className="ovs-quote" data-quote aria-live="polite">
                <blockquote>
                  <p>
                    {curQuote.quote.split(" ").map((w, i) => (
                      <React.Fragment key={quote + "-" + i}>
                        <span className="ovs-w">
                          <span data-qw>{w}</span>
                        </span>{" "}
                      </React.Fragment>
                    ))}
                  </p>
                </blockquote>
                <figcaption>
                  <span className="ovs-avatar">{initials(curQuote.name)}</span>
                  <span>
                    <b>{curQuote.name}</b>
                    <span>{curQuote.role}</span>
                  </span>
                  <span className="ovs-quote-mark">
                    <Mark kind={curQuote.mark as OvsMark} uid={uid + "q"} />
                  </span>
                </figcaption>
              </figure>
              <div className="ovs-quote-nav">
                <button type="button" className="ovs-round" aria-label={S.ui.excertoAnterior} onClick={() => setQuote((v) => (v - 1 + qs.length) % qs.length)}>
                  <svg className="ovs-svg" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M13 8H3m4-4L3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div className="ovs-dots">
                  {qs.map((qq, i) => (
                    <button key={qq.name} type="button" aria-label={S.ui.excertoN(i + 1, qs.length)} aria-current={i === quote ? "true" : undefined} onClick={() => setQuote(i)}>
                      {i === quote ? <i key={quote} data-paused={quotePaused ? "" : undefined} onAnimationEnd={() => setQuote((v) => (v + 1) % qs.length)} /> : null}
                    </button>
                  ))}
                </div>
                <button type="button" className="ovs-round" aria-label={S.ui.excertoSeguinte} onClick={() => setQuote((v) => (v + 1) % qs.length)}>
                  <Arrow />
                </button>
              </div>
            </div>
          </section>
        )

      case "precos": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-sec ovs-pricing" data-sec="pricing" aria-labelledby={uid + "pc"}>
            <div className="ovs-wrap">
              <div className="ovs-head">
                <div>
                  <Kicker n={kn} text={S.precos.kicker} />
                  <span id={uid + "pc"}>
                    <Split text={S.precos.title} className="ovs-h2" />
                  </span>
                </div>
                <div className="ovs-head-side" data-rv>
                  <p className="ovs-lede">{S.precos.text}</p>
                </div>
              </div>
              <div className="ovs-plans">
                {plans.map((p) => (
                  <div
                    key={p.name}
                    className="ovs-plan"
                    data-featured={p.featured ? "" : undefined}
                    data-rv
                    onPointerMove={(e) => {
                      if (still || e.pointerType !== "mouse") return
                      const b = e.currentTarget.getBoundingClientRect()
                      gsap.to(e.currentTarget, { rotateY: ((e.clientX - b.left) / b.width - 0.5) * 7, rotateX: -((e.clientY - b.top) / b.height - 0.5) * 7, duration: 0.5, ease: "power3.out", transformPerspective: 900 })
                      e.currentTarget.style.setProperty("--mx", e.clientX - b.left + "px")
                      e.currentTarget.style.setProperty("--my", e.clientY - b.top + "px")
                    }}
                    onPointerLeave={(e) => gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.9, ease: "elastic.out(1,0.5)" })}
                  >
                    {p.featured ? <span className="ovs-plan-ring" aria-hidden="true" /> : null}
                    <div className="ovs-plan-in">
                      <p className="ovs-plan-name">
                        {p.name}
                        {p.badge ? <span>{p.badge}</span> : null}
                      </p>
                      <p className="ovs-plan-price">
                        {p.price === null ? <span>{S.ui.sobConsulta}</span> : <Price value={p.price} currency="€" still={still} />}
                        {p.price !== null ? <small>{p.unit}</small> : null}
                      </p>
                      <p className="ovs-plan-text">{p.text}</p>
                      <ul>
                        {p.features.map((f) => (
                          <li key={f}>
                            <svg className="ovs-svg" viewBox="0 0 16 16" aria-hidden="true">
                              <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Link href={p.href} className={"ovs-btn " + (p.featured ? "ovs-btn-lime" : "ovs-btn-line")}>
                        {p.cta} <Arrow />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              {pro ? (
                <div className="ovs-pro" data-rv>
                  <div>
                    <p className="ovs-kicker">
                      <span className="ovs-kicker-n">( ✦ )</span>
                      <span>{S.precos.profissional.kicker}</span>
                    </p>
                    <h3 className="ovs-pro-t">{S.precos.profissional.title}</h3>
                    <p className="ovs-pro-d">{pro.descricao}</p>
                  </div>
                  <ul>
                    {pro.inclui.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <div className="ovs-pro-end">
                    <p className="ovs-plan-price">
                      <Price value={pro.preco} currency="€" still />
                      <small>{S.precos.porMes}</small>
                    </p>
                    <Link href="/contactos" className="ovs-btn ovs-btn-dark">
                      {S.precos.profissional.botao} <Arrow />
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        )
      }

      case "faq": {
        const kn = nextN()
        return (
          <section key={key} className="ovs-sec ovs-faq" data-sec="faq" aria-labelledby={uid + "fq"}>
            <div className="ovs-wrap ovs-faq-grid">
              <div>
                <Kicker n={kn} text={S.faq.kicker} />
                <span id={uid + "fq"}>
                  <Split text={S.faq.title} className="ovs-h2" />
                </span>
                <div className="ovs-faq-card" data-rv>
                  <p>{S.faq.text}</p>
                  <button type="button" className="ovs-btn ovs-btn-line" onClick={copyEmail}>
                    <span aria-live="polite">{copied ? S.ui.copiadoLongo : EMAIL}</span>
                  </button>
                </div>
              </div>
              <div className="ovs-acc">
                {faqItems.map((f, i) => {
                  const open = faqOpen === i
                  return (
                    <div key={f.q} className="ovs-acc-item" data-open={open ? "" : undefined} data-rv>
                      <h3>
                        <button type="button" aria-expanded={open} aria-controls={uid + "fa" + i} onClick={() => setFaqOpen(open ? -1 : i)}>
                          {f.q}
                          <span className="ovs-plus" aria-hidden="true" />
                        </button>
                      </h3>
                      <div id={uid + "fa" + i} className="ovs-fold" role="region" aria-label={f.q}>
                        <div>
                          <p>{f.a}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )
      }

      case "cta":
        return (
          <section key={key} className="ovs-fin" data-fin data-sec="contact" aria-labelledby={uid + "cta"}>
            <div className="ovs-fin-stage">
              <div className="ovs-window">
                <VideoFundo video={videos.final} still={still} lazy />
                <div className="ovs-fin-copy">
                  <h2 id={uid + "cta"} className="ovs-fin-h">
                    {S.cta.title}
                  </h2>
                  <p>{S.cta.text}</p>
                  <div className="ovs-fin-actions">
                    <Magnet className="ovs-btn ovs-btn-dark ovs-btn-xl" href={S.cta.href}>
                      <span>{S.cta.button}</span>
                      <Arrow />
                    </Magnet>
                    <button type="button" className="ovs-btn ovs-btn-glass ovs-btn-xl" onClick={copyEmail}>
                      <span aria-live="polite">{copied ? S.ui.copiado : EMAIL}</span>
                      <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                        {copied ? <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> : <path d="M5.5 5.5V3.5h7v7h-2M3.5 5.5h7v7h-7z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />}
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )
    }
  }

  return (
    <div ref={root} className={"ovs-root" + (isHome ? "" : " ovs-inner")} data-scheme={scheme} data-season={SEASON} data-photo={media ? "" : undefined} data-menu={menu ? "" : undefined} style={style}>
      <a className="ovs-skip" href={"#" + uid + "main"}>
        {S.ui.saltar}
      </a>

      {/* ---------------------------------------------------------- menu */}
      <header className="ovs-nav">
        <div className="ovs-nav-in">
          <div className="ovs-nav-start">
            <button ref={menuBtn} type="button" className="ovs-icon-btn ovs-burger" aria-expanded={menu} aria-controls={uid + "menu"} aria-label={S.ui.menu} onClick={() => setMenu((m) => !m)}>
              <span />
              <span />
            </button>
            <Link
              className="ovs-icon-btn ovs-conta-btn"
              href={S.conta.href}
              aria-label={S.conta.label}
              title={S.conta.label}
              data-on={pathname === "/entrar" || pathname === "/recuperar" || pathname.startsWith("/painel") ? "" : undefined}
            >
              <svg className="ovs-svg" viewBox="0 0 24 24" aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <circle cx="12" cy="8.2" r="3.8" />
                  <path d="M4.5 20.2c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4" />
                </g>
              </svg>
            </Link>
            {/* traço fino que separa os botões (tema e conta) das ligações */}
            <span className="ovs-nav-sep" aria-hidden="true" />
            {navLink(linksEsquerda, S.ui.navegacao)}
          </div>
          <Link className="ovs-brand" href="/" aria-label={pt.marca.nome} onClick={(e) => { if (pathname === "/") { e.preventDefault(); toTop() } }}>
            <BrandMark />
          </Link>
          <div className="ovs-nav-end">
            {navLink(linksDireita, S.ui.navegacaoMais)}
            <span className="ovs-nav-sep" aria-hidden="true" />
            <GetStartedButton className="ovs-nav-criar" label={S.ui.criar} href={S.ui.criarHref} />
          </div>
        </div>
      </header>
      <div id={uid + "menu"} ref={sheet} className="ovs-sheet" role="dialog" aria-modal="true" aria-label={S.ui.menu} data-open={menu ? "" : undefined} hidden={!menu}>
        <nav className="ovs-sheet-nav" aria-label={S.ui.navegacao}>
          {S.menu.map((g, gi) => {
            const antes = S.menu.slice(0, gi).reduce((n, x) => n + x.links.length, 0)
            return (
              <div key={g.titulo} className="ovs-sheet-grupo">
                <p className="ovs-sheet-grupo-t" id={uid + "mg" + gi} style={{ "--i": antes } as React.CSSProperties}>
                  {g.titulo}
                </p>
                <ul aria-labelledby={uid + "mg" + gi}>
                  {g.links.map((l, i) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="ovs-sheet-link"
                        onClick={() => setMenu(false)}
                        data-on={isActive(l.href) ? "" : undefined}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        style={{ "--i": antes + i } as React.CSSProperties}
                      >
                        <span className="ovs-sheet-n">{String(antes + i + 1).padStart(2, "0")}</span>
                        <span className="ovs-sheet-t">{l.label}</span>
                        <Arrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>
        <div className="ovs-sheet-acoes" style={{ "--i": totalMenu } as React.CSSProperties}>
          <Link href={S.conta.href} className="ovs-sheet-conta" onClick={() => setMenu(false)}>
            <svg className="ovs-svg" viewBox="0 0 24 24" aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <circle cx="12" cy="8.2" r="3.8" />
                <path d="M4.5 20.2c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4" />
              </g>
            </svg>
            {S.conta.label}
          </Link>
          <GetStartedButton className="ovs-sheet-criar" label={S.ui.criar} href={S.ui.criarHref} onClick={() => setMenu(false)} />
        </div>
        <p className="ovs-sheet-contacto" style={{ "--i": totalMenu + 1 } as React.CSSProperties}>
          <a href={"mailto:" + pt.marca.email}>{pt.marca.email}</a>
          <a href={pt.marca.instagramUrl} target="_blank" rel="noreferrer">{pt.marca.instagram}</a>
        </p>
      </div>

      <main id={uid + "main"}>
        {isHome ? (
          /* ---------------------------------------------------------- topo */
          <section className="ovs-hero" data-hero data-sec="top" aria-label={S.ui.introducao}>
            <div
              className="ovs-stage"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a,button")) return
                const b = e.currentTarget.getBoundingClientRect()
                gust.current?.((e.clientX - b.left) / b.width)
              }}
            >
              {media === "video" ? (
                <VideoFundo video={topoSequencia.map((id) => videos[id])} still={still} onReady={onHeroReady} onFail={() => setVideoFail(true)} />
              ) : (
                <Canopy seed={SEED} scheme={scheme} palette={pal} onReady={onHeroReady} />
              )}
              <div className="ovs-falls" aria-hidden="true">
                {Array.from({ length: 14 }, (_, i) => (
                  <span key={i} className="ovs-fall" data-fall={i < 5 ? "idle" : "burst"}>
                    <svg className="ovs-svg" viewBox="0 0 24 24" style={{ color: i % 3 ? "var(--ovs-accent)" : "var(--ovs-soft)" }}>
                      <path fill="currentColor" d="M2 12C6 5 14 3.5 22 12c-8 8.5-16 7-20 0z" />
                      <path d="M3 12h17" stroke="rgba(0,0,0,.25)" strokeWidth="0.8" />
                    </svg>
                  </span>
                ))}
              </div>
              <div className="ovs-copy">
                <p className="ovs-hero-marca">
                  <Image src={SIMBOLO} alt="" width={96} height={96} className="ovs-hero-marca-ico" priority />
                  <span>{pt.marca.nomeLogo}</span>
                </p>
                <h1 className="ovs-h1">
                  <span className="ovs-line">
                    <span>{H.lead}</span>
                  </span>
                  <span className="ovs-line">
                    <span>
                      {H.antes}{" "}
                      <span className="ovs-sr">{words.join(", ")} </span>
                      <span aria-hidden="true">
                        <WordMorph words={words} still={still} />
                      </span>{" "}
                      <span className="ovs-h1-fim">{H.tail}</span>
                    </span>
                  </span>
                </h1>
                <p className="ovs-trusted">{H.trusted}</p>
                <div className="ovs-actions ovs-hero-acoes">
                  <Link className="ovs-btn ovs-btn-xl ovs-hero-criar" href={S.ui.criarHref}>
                    {H.criar} <Arrow />
                  </Link>
                  <Link className="ovs-btn ovs-btn-xl ovs-hero-ver" href={H.exemplosHref}>
                    {H.exemplos}
                  </Link>
                </div>
                <div className="ovs-logos" role="list" aria-label={H.destaquesLabel}>
                  {[S.destaques.slice(0, 2), S.destaques.slice(2)].map((row, r) => (
                    <div key={r} className="ovs-logo-row">
                      {row.map((l, i) => (
                        <span role="listitem" key={l.name}>
                          <Logo logo={l as OvsLogo} uid={uid + "h" + r + i} />
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <a className="ovs-cue" href="#problemas" onClick={go("#problemas")}>
                <span className="ovs-cue-line" />
                {H.cue}
              </a>
              <div className="ovs-veil" aria-hidden="true">
                <p className="ovs-above">{H.acima}</p>
              </div>
            </div>
          </section>
        ) : (
          /* ------------------------------------------- cabeçalho de página */
          <section className="ovs-phead" data-phead data-sec="top" aria-labelledby={uid + "ph"}>
            <div className="ovs-phead-win">
              <VideoFundo video={videos[header.video ?? "cabecalho"]} still={still} />
              <div className="ovs-phead-copy">
                <p className="ovs-kicker ovs-phead-k">
                  <span className="ovs-kicker-n">( ✦ )</span>
                  <span>{header.kicker}</span>
                </p>
                <h1 id={uid + "ph"} className="ovs-h1 ovs-phead-h">
                  <span className="ovs-line">
                    <span>{header.title}</span>
                  </span>
                </h1>
                {header.text ? <p className="ovs-phead-text">{header.text}</p> : null}
              </div>
            </div>
          </section>
        )}

        {sections.map(renderSection)}
      </main>

      {/* ---------------------------------------------------------- rodapé */}
      <footer className="ovs-foot">
        <div className="ovs-wrap">
          <div className="ovs-foot-top">
            <form className="ovs-news" onSubmit={subscribe} noValidate>
              <label htmlFor={uid + "mail"}>{S.rodape.newsletter}</label>
              <div className="ovs-news-row">
                <input
                  id={uid + "mail"}
                  type="email"
                  autoComplete="email"
                  placeholder={S.rodape.placeholder}
                  value={mail}
                  onChange={(e) => {
                    setMail(e.target.value)
                    if (mailState !== "sending") setMailState("idle")
                  }}
                  aria-invalid={mailState === "invalid" || mailState === "error"}
                  aria-describedby={uid + "mailmsg"}
                />
                <button type="submit" className="ovs-btn ovs-btn-lime" disabled={mailState === "sending"}>
                  {mailState === "sending" ? S.rodape.aEnviar : S.rodape.subscrever}
                </button>
              </div>
              <p id={uid + "mailmsg"} className="ovs-news-msg" aria-live="polite" data-state={mailState}>
                {mailState === "invalid" ? S.rodape.invalido : mailState === "error" ? S.rodape.erro : mailState === "done" ? S.rodape.feito : ""}
              </p>
            </form>
            <div className="ovs-foot-cols">
              {S.rodape.columns.map((col) => (
                <div key={col.title}>
                  <p>{col.title}</p>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <SmartLink href={l.href}>{l.label}</SmartLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div>
                <p>{S.rodape.city}</p>
                <ul>
                  <li className="ovs-clock">
                    <i />
                    <Clock timeZone={S.rodape.timeZone} />
                  </li>
                  <li>
                    <a href={"mailto:" + EMAIL}>{EMAIL}</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="ovs-wordmark" data-wordmark aria-hidden="true">
          {Array.from(pt.marca.nomeLogo).map((ch, i) => (
            <span key={i}>{ch === " " ? NBSP : ch}</span>
          ))}
        </div>
        <div className="ovs-wrap ovs-foot-bottom">
          <span>
            © {new Date().getFullYear()} {BRAND}
          </span>
          <span>{S.rodape.note}</span>
          <div className="ovs-tema" role="radiogroup" aria-label={S.ui.tema} title={S.ui.temaAjuda}>
            <span className="ovs-tema-l" aria-hidden="true">
              {S.ui.tema}
            </span>
            {(["auto", "light", "dark"] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={preferencia === t} onClick={() => escolherTema(t)}>
                {S.ui.temas[t]}
              </button>
            ))}
          </div>
          <button type="button" className="ovs-top" onClick={toTop}>
            {S.ui.voltarTopo}
            <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  )
}
