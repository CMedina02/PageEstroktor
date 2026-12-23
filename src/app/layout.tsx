import type { Metadata, Viewport } from "next";
import { Archivo, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

/* next/font descarga las fuentes al compilar y las sirve desde el propio sitio */
const texto = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--fuente-texto" });
const titulares = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--fuente-titulares" });

export const metadata: Metadata = {
  title: { default: "Estroktor", template: "%s | Estroktor" },
  description: "Estructuras de acero y aluminio en México.",
};

export const viewport: Viewport = { themeColor: "#0b1826" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX" className={`${texto.variable} ${titulares.variable}`}>
      <body>{children}</body>
    </html>
  );
}
