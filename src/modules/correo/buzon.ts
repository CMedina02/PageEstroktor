import { ImapFlow, type MessageStructureObject } from "imapflow";
import { htmlATexto } from "./texto";

const PRIMERA_LECTURA = 30; /* días hacia atrás */
const POR_LECTURA = 200;
const PESO_TEXTO = 64 * 1024;
const ENCABEZADOS = ["list-unsubscribe", "list-id", "precedence", "auto-submitted"];

export type Mensaje = {
  idMensaje: string;
  nombre: string;
  correo: string;
  asunto: string;
  texto: string;
  encabezados: string;
  recibidoEn: Date;
};

export const hayBuzon = () => Boolean(process.env.IMAP_HOST && process.env.IMAP_USER);

/** Primera parte de texto que no sea un adjunto; se prefiere el texto simple al HTML. */
function parteDeTexto(raiz: MessageStructureObject | undefined) {
  const partes: MessageStructureObject[] = [];
  const recorre = (nodo: MessageStructureObject) => {
    if (nodo.type.startsWith("text/") && nodo.disposition !== "attachment") partes.push(nodo);
    nodo.childNodes?.forEach(recorre);
  };
  if (raiz) recorre(raiz);
  const parte = partes.find((p) => p.type === "text/plain") ?? partes.find((p) => p.type === "text/html");
  return parte && { numero: parte.part ?? "1", html: parte.type === "text/html" };
}

/**
 * Entrega los mensajes nuevos de la bandeja de entrada, del más antiguo al más reciente.
 * La abre en modo de solo lectura: no marca, mueve ni borra, y nunca descarga adjuntos.
 */
export async function leeBuzon(
  previo: { buzon: string; ultimo: number } | null,
  recibe: (mensaje: Mensaje) => Promise<void>,
) {
  const host = process.env.IMAP_HOST!;
  const cliente = new ImapFlow({
    host,
    port: Number(process.env.IMAP_PORT || 993),
    /* siempre cifrado; solo un servidor de pruebas en este equipo puede ir sin cifrar */
    secure: host !== "127.0.0.1",
    auth: { user: process.env.IMAP_USER!, pass: process.env.IMAP_PASSWORD },
    logger: false,
    connectionTimeout: 15_000,
    socketTimeout: 60_000,
  });
  /* sin esto, un corte de conexión detendría la aplicación; el error llega también a quien espera */
  cliente.on("error", () => {});

  await cliente.connect();
  try {
    const { uidValidity } = await cliente.mailboxOpen("INBOX", { readOnly: true });
    const buzon = `${process.env.IMAP_USER} ${uidValidity}`;
    let ultimo = previo?.buzon === buzon ? previo.ultimo : 0;

    const desde = new Date(Date.now() - PRIMERA_LECTURA * 24 * 60 * 60_000);
    const encontrados =
      (await cliente.search(ultimo ? { uid: `${ultimo + 1}:*` } : { since: desde }, { uid: true })) || [];
    /* "n:*" siempre incluye el último mensaje, aunque ya se haya leído */
    const nuevos = encontrados
      .filter((uid) => uid > ultimo)
      .sort((a, b) => a - b)
      .slice(0, POR_LECTURA);

    for (const uid of nuevos) {
      const datos = await cliente.fetchOne(
        String(uid),
        { envelope: true, bodyStructure: true, internalDate: true, headers: ENCABEZADOS },
        { uid: true },
      );
      const remitente = datos ? datos.envelope?.from?.[0] : undefined;
      if (datos && remitente?.address) {
        const parte = parteDeTexto(datos.bodyStructure);
        let texto = "";
        if (parte) {
          const { content } = await cliente.download(String(uid), parte.numero, {
            uid: true,
            maxBytes: PESO_TEXTO,
          });
          const trozos: Buffer[] = [];
          for await (const trozo of content ?? []) trozos.push(trozo as Buffer);
          texto = Buffer.concat(trozos).toString("utf8");
          if (parte.html) texto = htmlATexto(texto);
        }
        await recibe({
          idMensaje: datos.envelope?.messageId ?? "",
          nombre: remitente.name || remitente.address.split("@")[0],
          correo: remitente.address,
          asunto: datos.envelope?.subject?.trim() || "Sin asunto",
          texto,
          encabezados: datos.headers?.toString("utf8") ?? "",
          recibidoEn: new Date(datos.internalDate ?? Date.now()),
        });
      }
      ultimo = uid;
    }
    return { buzon, ultimo };
  } finally {
    await cliente.logout().catch(() => cliente.close());
  }
}
