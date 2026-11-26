import { Header } from "@/components/Header";
import { HeroVideo } from "@/components/HeroVideo";
import { getHeroMedia } from "@/lib/media";

export default function Home() {
  const heroMedia = getHeroMedia();

  return (
    <>
      <Header />
      <main>
        <HeroVideo media={heroMedia} />
        {/* Próximos passos: InviteFan, Experience, Collection, Pricing, FinalCta, Footer */}
      </main>
    </>
  );
}
