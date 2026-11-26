import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

// Verifica no servidor se um ficheiro existe em public/ (ex.: "/videos/hero.mp4").
export function publicFileExists(publicPath: string): boolean {
  return existsSync(path.join(process.cwd(), "public", publicPath));
}

export type HeroMedia = {
  mp4: boolean;
  webm: boolean;
  mobileMp4: boolean;
  poster: boolean;
};

export function getHeroMedia(): HeroMedia {
  return {
    mp4: publicFileExists("/videos/hero.mp4"),
    webm: publicFileExists("/videos/hero.webm"),
    mobileMp4: publicFileExists("/videos/hero-mobile.mp4"),
    poster: publicFileExists("/videos/hero-poster.jpg"),
  };
}
