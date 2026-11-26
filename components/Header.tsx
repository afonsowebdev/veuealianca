"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { pt } from "@/content/pt";
import { Logo } from "@/components/Logo";

const t = pt.header;
const SCROLL_LIMIT = 40;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Fundo bordô depois de 40px de scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_LIMIT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu do telemóvel: bloqueia o scroll, fecha com Escape, gere o foco
  useEffect(() => {
    if (!menuOpen) return;
    const menuButton = menuButtonRef.current;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || menuOpen ? "bg-bordo-800/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        {/* Esquerda: navegação (desktop) */}
        <nav aria-label={t.navegacaoPrincipal} className="hidden lg:block">
          <ul className="flex gap-8">
            {t.navegacao.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[13px] uppercase tracking-[2px] text-texto-claro transition-colors hover:text-ouro-300"
                >
                  {item.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logótipo: à esquerda no telemóvel, ao centro no desktop */}
        <Link href="/" aria-label={t.inicio} className="lg:justify-self-center">
          <Logo size={36} />
        </Link>

        {/* Direita: Entrar + Criar convite (desktop) */}
        <div className="hidden items-center justify-end gap-6 lg:flex">
          <Link
            href={t.entrarHref}
            className="text-[13px] uppercase tracking-[2px] text-texto-claro transition-colors hover:text-ouro-300"
          >
            {t.entrar}
          </Link>
          <Link href={t.criarHref} className="btn-contorno-ouro px-5 py-2.5">
            {t.criarConvite}
          </Link>
        </div>

        {/* Botão hamburger (telemóvel) */}
        <button
          ref={menuButtonRef}
          type="button"
          className="relative z-50 flex h-11 w-11 items-center justify-center lg:hidden"
          aria-label={menuOpen ? t.fecharMenu : t.abrirMenu}
          aria-expanded={menuOpen}
          aria-controls="menu-movel"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" className="relative block h-3.5 w-6">
            <span
              className={`absolute left-0 top-0 h-px w-6 bg-ouro-300 transition-transform duration-300 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[7px] h-px w-6 bg-ouro-300 transition-opacity duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[14px] h-px w-6 bg-ouro-300 transition-transform duration-300 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Painel em ecrã inteiro (telemóvel) */}
      <div
        id="menu-movel"
        hidden={!menuOpen}
        className="fixed inset-0 top-20 z-40 bg-bordo-800 lg:hidden"
      >
        <nav aria-label={t.navegacaoPrincipal} className="flex h-full flex-col items-center justify-center gap-10 px-6 pb-20">
          <ul className="flex flex-col items-center gap-8">
            {t.navegacao.map((item, i) => (
              <li key={item.href}>
                <a
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={closeMenu}
                  className="font-lamoric text-2xl tracking-[3px] text-ouro-300"
                >
                  {item.rotulo.toUpperCase()}
                </a>
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="h-px w-16 bg-ouro-500" />
          <div className="flex w-full max-w-xs flex-col items-stretch gap-4">
            <Link href={t.criarHref} onClick={closeMenu} className="btn-ouro">
              {t.criarConvite}
            </Link>
            <Link href={t.entrarHref} onClick={closeMenu} className="btn-contorno-marfim">
              {t.entrar}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
