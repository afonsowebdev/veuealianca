import Image from "next/image";
import { pt } from "@/content/pt";

type LogoProps = {
  /** Tamanho do símbolo em píxeis. */
  size?: number;
  /** Mostrar o nome por baixo (vertical) ou ao lado (horizontal). */
  layout?: "vertical" | "horizontal";
  className?: string;
};

// Símbolo dourado (fundo transparente) + "VÉU & ALIANÇA".
// O símbolo é decorativo: o nome em texto já identifica a marca.
export function Logo({ size = 40, layout = "horizontal", className = "" }: LogoProps) {
  const vertical = layout === "vertical";
  return (
    <span
      className={`inline-flex items-center ${vertical ? "flex-col gap-2" : "gap-3"} ${className}`}
    >
      <Image src="/brand/simbolo-ouro.png" alt="" width={size} height={size} priority />
      {/* Os acentos da Lamoric são muito finos: abaixo de 18px deixam de se ver. */}
      <span className="whitespace-nowrap font-lamoric text-[18px] tracking-[3px] text-ouro-300 md:text-[20px]">
        {pt.marca.nomeLogo}
      </span>
    </span>
  );
}
