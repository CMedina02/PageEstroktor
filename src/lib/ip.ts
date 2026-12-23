import { headers } from "next/headers";

/** IP del visitante según el servidor web. Solo sirve para límites: quien ataca puede falsearla. */
export async function ipVisitante() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "desconocida";
}
