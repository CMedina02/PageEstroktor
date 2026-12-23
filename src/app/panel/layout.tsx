import type { Metadata } from "next";
import type { ReactNode } from "react";
import estilos from "@/ui/panel/panel.module.css";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };

export default function LayoutPanel({ children }: { children: ReactNode }) {
  return <div className={estilos.fondo}>{children}</div>;
}
