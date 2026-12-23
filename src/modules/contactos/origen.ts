export const CANALES = ["whatsapp", "formulario", "correo"] as const;
export const ORIGENES = ["google", "chatgpt_ads", "directo", "otro", "sin_dato"] as const;

export type Canal = (typeof CANALES)[number];
export type Origen = (typeof ORIGENES)[number];

export const NOMBRE_CANAL: Record<Canal, string> = {
  whatsapp: "WhatsApp",
  formulario: "Formulario",
  correo: "Correo",
};
export const NOMBRE_ORIGEN: Record<Origen, string> = {
  google: "Google",
  chatgpt_ads: "ChatGPT Ads",
  directo: "Directo",
  otro: "Otro sitio",
  sin_dato: "Sin dato",
};

/** Lo que el navegador sabe de la visita. `procedencia` es el dominio anterior; vacío si no hubo. */
export type Visita = {
  procedencia?: string;
  fuente?: string;
  medio?: string;
  campana?: string;
  anuncioGoogle?: boolean;
};

const PAGADO = /^(cpc|ppc|paid|ads?|paid[-_ ]?\w+)$/i;

/**
 * Clasifica de dónde llegó la visita. ChatGPT solo cuenta como anuncio si el enlace trae
 * utm_source=openai&utm_medium=paid&utm_campaign={campaign_id} (Ads Manager pone el identificador); sus enlaces gratuitos quedan como "otro".
 */
export function clasificaOrigen(visita: Visita | null): Origen {
  if (!visita) return "sin_dato";
  const { procedencia = "", fuente = "", medio = "", anuncioGoogle } = visita;

  if (/chatgpt|openai/i.test(fuente)) return PAGADO.test(medio) ? "chatgpt_ads" : "otro";
  if (anuncioGoogle || /^google/i.test(fuente)) return "google";
  if (fuente) return "otro";
  if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/i.test(procedencia)) return "google";
  return procedencia ? "otro" : "directo";
}
