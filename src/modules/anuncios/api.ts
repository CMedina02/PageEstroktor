import { z } from "zod";

/* https://developers.openai.com/ads/reporting */
const API = "https://api.ads.openai.com";
const POR_PAGINA = 2000;
const PAGINAS = 20;

const esquemaCuenta = z.object({
  currency_code: z.string().regex(/^[A-Z]{3}$/),
  timezone: z.string().nullish(),
});
const esquemaCifras = z.object({
  data: z.array(
    z.object({
      readable_time: z.iso.date(),
      campaign_id: z.string().min(1).max(120),
      campaign_name: z.string().nullish(),
      impressions: z.int().min(0).nullish(),
      clicks: z.int().min(0).nullish(),
      spend: z.number().min(0).nullish(),
    }),
  ),
  has_more: z.boolean().nullish(),
  last_id: z.string().nullish(),
});

export type Cifra = {
  dia: string;
  campanaId: string;
  nombre: string;
  impresiones: number;
  clics: number;
  gasto: number;
};

/** Ads Manager rechazó la clave. */
export class ClaveRechazada extends Error {}

export const hayClave = () => Boolean(process.env.ADS_CLAVE);

async function pide<T>(ruta: string, esquema: z.ZodType<T>, parametros?: URLSearchParams): Promise<T> {
  const respuesta = await fetch(`${process.env.ADS_API || API}/v1/${ruta}?${parametros ?? ""}`, {
    headers: { Authorization: `Bearer ${process.env.ADS_CLAVE}` },
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
    /* la clave nunca debe seguir una redirección a otro sitio */
    redirect: "error",
  });
  if (respuesta.status === 401 || respuesta.status === 403) throw new ClaveRechazada();
  if (!respuesta.ok) throw Object.assign(new Error("Ads Manager"), { code: `HTTP ${respuesta.status}` });
  return esquema.parse(await respuesta.json());
}

/** Resultados por campaña y día desde `desde` (AAAA-MM-DD) hasta hoy. Solo consulta; no cambia nada en la cuenta. */
export async function leeCifras(desde: string, ahora = new Date()) {
  const { currency_code: moneda, timezone } = await pide("ad_account", esquemaCuenta);
  /* "hoy" según la cuenta: la API no acepta fechas futuras */
  const hasta = ahora.toLocaleDateString("en-CA", { timeZone: timezone || "UTC" });
  const cifras: Cifra[] = [];
  if (hasta < desde) return { moneda, cifras };

  const parametros = new URLSearchParams({
    aggregation_level: "campaign",
    time_granularity: "daily",
    limit: String(POR_PAGINA),
    "time_ranges[]": JSON.stringify({ type: "date_range", since: desde, until: hasta }),
  });
  for (const campo of ["readable_time", "campaign_id", "campaign_name", "impressions", "clicks", "spend"]) {
    parametros.append("fields[]", campo);
  }
  for (let pagina = 0; pagina < PAGINAS; pagina++) {
    const { data, has_more, last_id } = await pide("ad_account/insights", esquemaCifras, parametros);
    for (const f of data) {
      cifras.push({
        dia: f.readable_time,
        campanaId: f.campaign_id,
        nombre: f.campaign_name || f.campaign_id,
        impresiones: f.impressions ?? 0,
        clics: f.clicks ?? 0,
        gasto: f.spend ?? 0,
      });
    }
    if (!has_more) return { moneda, cifras };
    if (!last_id) break;
    parametros.set("after", last_id);
  }
  /* con cifras incompletas los totales serían falsos: se conservan las anteriores */
  throw Object.assign(new Error("Ads Manager"), { code: "RESPUESTA_INCOMPLETA" });
}
