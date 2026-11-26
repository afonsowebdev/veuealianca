import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { pt } from "@/content/pt";
import "./globals.css";

// Lamoric Rowen: títulos e logótipo (só tem maiúsculas).
const lamoric = localFont({
  src: "../public/fonts/LamoricRowen.ttf",
  variable: "--font-lamoric",
  weight: "400",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${pt.marca.dominio}`),
  title: pt.metadados.titulo,
  description: pt.metadados.descricao,
  openGraph: {
    title: pt.metadados.titulo,
    description: pt.metadados.descricao,
    siteName: pt.marca.nome,
    locale: "pt_PT",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#4A0E1A",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-PT"
      className={`${lamoric.variable} ${cormorant.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
