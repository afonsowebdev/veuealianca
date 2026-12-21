import SculptureHero from "@/components/ui/liquid-sculpture-hero";
import { pt } from "@/content/pt";
import { cores } from "@/data/cores";
import styles from "./HeroEscultura.module.scss";

const t = pt.hero;
// Símbolo dourado com fundo transparente: as partículas são tiradas dos seus píxeis.
const SIMBOLO = "/brand/simbolo-mais-curto-ouro.png";

// Topo da página inicial: o símbolo da marca desfaz-se em partículas douradas
// quando o cursor (ou o dedo) passa por cima e volta a formar-se.
// O componente em components/ui é de terceiros; aqui só se aplicam textos, cores e fontes da marca.
export function HeroEscultura() {
  return (
    <SculptureHero
      className={styles.hero}
      src={SIMBOLO}
      darkSrc={SIMBOLO}
      mobileSrc={SIMBOLO}
      mobileDarkSrc={SIMBOLO}
      imageAlt={pt.imagens.simbolo}
      showNav={false}
      eyebrow={t.sobretitulo}
      headline={t.titulo}
      headlineAccent=""
      body={t.texto}
      primaryCta={{ label: t.botaoPrincipal, href: pt.header.criarHref }}
      secondaryCta={{ label: t.botaoSecundario, href: "#modelos" }}
      hint={t.dica}
      hintTouch={t.dicaToque}
      backdropText={t.palavraFundo}
      background={cores.bordo[800]}
      darkBackground={cores.bordo[800]}
      textColor={cores["texto-claro"]}
      accentColor={cores.ouro[300]}
      headingFont="var(--font-lamoric), Georgia, serif"
      accentFont="var(--font-cormorant), Georgia, serif"
      bodyFont="var(--font-inter), system-ui, sans-serif"
      loadFonts={false}
      sculptureScale={0.85}
      mobileSculptureScale={0.8}
      radius={180}
      liquid={0.8}
    />
  );
}
