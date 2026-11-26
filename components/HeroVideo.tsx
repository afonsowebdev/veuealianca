"use client";

import { useEffect, useState } from "react";
import { pt } from "@/content/pt";
import type { HeroMedia } from "@/lib/media";

const t = pt.hero;

type HeroVideoProps = {
  media: HeroMedia;
  /** Peça principal do topo: à direita no desktop, por baixo do texto no telemóvel. */
  children?: React.ReactNode;
};

export function HeroVideo({ media, children }: HeroVideoProps) {
  const hasVideo = media.mp4 || media.webm;
  // O vídeo só entra depois de montar, para respeitar prefers-reduced-motion
  // sem começar a tocar por um instante. Até lá vê-se o gradiente (ou o poster).
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    if (!hasVideo) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShowVideo(!reduce.matches);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, [hasVideo]);

  const poster = media.poster ? "/videos/hero-poster.jpg" : undefined;

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-gradiente-bordo px-5 pb-16 pt-32 lg:px-10 lg:pt-28">
      {/* Fundo: vídeo (ou poster) + véu bordô. Sem vídeo, fica só o gradiente. */}
      {hasVideo && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {showVideo ? (
            <video
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={poster}
            >
              {media.mobileMp4 && (
                <source src="/videos/hero-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
              )}
              {media.webm && <source src="/videos/hero.webm" type="video/webm" />}
              {media.mp4 && <source src="/videos/hero.mp4" type="video/mp4" />}
            </video>
          ) : (
            poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
            )
          )}
          <div className="hero-overlay absolute inset-0" />
        </div>
      )}

      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p className="font-cormorant text-[22px] italic text-texto-claro">{t.sobretitulo}</p>

          <h1 className="mt-5 max-w-[640px] text-balance font-lamoric text-[40px] leading-[1.15] tracking-[1px] text-ouro-300 md:text-[52px] lg:text-[64px] lg:leading-[1.08]">
            {t.titulo}
          </h1>

          <span aria-hidden="true" className="mt-8 h-px w-16 bg-ouro-500" />

          <p className="mt-8 max-w-[520px] text-[17px] leading-relaxed text-texto-claro">{t.texto}</p>

          <div className="mt-10 flex w-full flex-col items-stretch gap-4 sm:w-auto sm:flex-row sm:items-center">
            <a href={pt.header.criarHref} className="btn-ouro">
              {t.botaoPrincipal}
            </a>
            <a href="#modelos" className="btn-contorno-marfim">
              {t.botaoSecundario}
            </a>
          </div>
        </div>

        {children && <div className="w-full">{children}</div>}
      </div>
    </section>
  );
}
