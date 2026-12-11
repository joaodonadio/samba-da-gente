import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Mesmo arquivo da referência v6 (Big Shoulders Display, variável 700–900).
const big = localFont({
  src: "./fonts/BigShouldersDisplay-latin.woff2",
  variable: "--font-big",
  weight: "700 900",
  display: "swap",
});
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

const title = "Samba da Gente | Última do Ano — 13/12 em São Carlos";
const description =
  "Última roda do ano do Samba da Gente: domingo, 13 de dezembro de 2026, das 14h às 22h, na AFUJUSCAR em São Carlos (SP). Grupo Tem Fuzuê em homenagem ao Grupo Sensação, Lukinha, Lê Lopes, Lucas Vaz e DJ Xandão. Dress code branco.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://samba-da-gente.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "pt_BR", siteName: "Samba da Gente" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#1A0E06" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${big.variable} ${instrument.variable} ${manrope.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
