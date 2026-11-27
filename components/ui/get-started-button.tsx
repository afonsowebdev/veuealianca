"use client"

import Link from "next/link"
import { useRef, useState } from "react"

/**
 * Botão de ação principal ("Criar convite"): pílula branca com borda branca.
 * Ao passar o rato só a seta se mexe: avança um pouco e inclina-se para o
 * cursor. É uma ligação real (<a>), porque leva a outra página.
 */

// caminho mais curto entre dois ângulos, para a seta não dar a volta inteira
function shortestAngle(from: number, to: number) {
  const diff = ((to - from + 540) % 360) - 180
  return from + diff
}

const REPOUSO = 0

export interface GetStartedButtonProps {
  label: string
  href: string
  className?: string
  onClick?: () => void
}

export default function GetStartedButton({ label, href, className, onClick }: GetStartedButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [angle, setAngle] = useState(REPOUSO)
  const lastAngle = useRef(REPOUSO)
  const [mexe, setMexe] = useState(false)

  const aponta = (alvo: number) => {
    const next = shortestAngle(lastAngle.current, alvo)
    lastAngle.current = next
    setAngle(next)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    // a seta inclina-se para o cursor, mas nunca aponta para trás (máx. 35°)
    const dx = Math.max(e.clientX - cx, r.width / 2)
    const graus = Math.atan2(e.clientY - cy, dx) * (180 / Math.PI)
    aponta(Math.max(-35, Math.min(35, graus)))
  }

  return (
    <Link
      ref={ref}
      href={href}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerEnter={(e) => e.pointerType === "mouse" && setMexe(true)}
      onPointerLeave={() => {
        setMexe(false)
        aponta(REPOUSO)
      }}
      onFocus={() => setMexe(true)}
      onBlur={() => {
        setMexe(false)
        aponta(REPOUSO)
      }}
      className={[
        "group relative inline-flex h-[45px] items-center justify-center gap-2 px-5",
        "rounded-full border border-white bg-white !text-[#10150d]",
        "font-inter text-[14.5px] font-semibold tracking-[-0.01em] [text-shadow:none]",
        "shadow-[0_8px_24px_-14px_rgba(10,20,8,0.55)]",
        "transition-transform duration-300 active:scale-[.97] motion-reduce:transition-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10150d] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
        className ?? "",
      ].join(" ")}
    >
      <span>{label}</span>
      <svg
        aria-hidden="true"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:!transform-none"
        style={{ transform: `translateX(${mexe ? 3 : 0}px) rotate(${angle}deg)` }}
      >
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    </Link>
  )
}
