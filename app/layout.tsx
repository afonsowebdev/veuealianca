import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cormorant_Garamond, Inter, Poppins } from "next/font/google";
import { pt } from "@/content/pt";
import "./globals.scss";
import "../styles/overstory.css";
// fontes dos sites de casamento (data/fontes.ts): só se descarregam quando usadas
import "../styles/fontes-casamento.css";
// site do casal e editor por partes (/criar)
import "../styles/site-casal.css";
import "../styles/modelos/index.css";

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

// Poppins: na palavra que muda no título do topo e nas ligações do menu do Rosas Brancas (em teste).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${pt.marca.dominio}`),
  title: {
    default: pt.metadados.titulo,
    template: `%s · ${pt.marca.nome}`,
  },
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
      className={`${lamoric.variable} ${cormorant.variable} ${inter.variable} ${poppins.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
