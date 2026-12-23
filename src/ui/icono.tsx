import correo from "@material-symbols/svg-300/outlined/mail.svg";
import whatsapp from "@mdi/svg/svg/whatsapp.svg";
import estilos from "./icono.module.css";

/* Material Symbols y Material Design Icons; se pintan con el color del texto */
const ICONOS = { correo, whatsapp };

export type NombreIcono = keyof typeof ICONOS;

export function Icono({ nombre, placa = false }: { nombre: NombreIcono; placa?: boolean }) {
  const mascara = `url("${ICONOS[nombre].src}")`;
  const icono = (
    <span
      aria-hidden="true"
      className={estilos.icono}
      style={{ maskImage: mascara, WebkitMaskImage: mascara }}
    />
  );
  return placa ? <span className={estilos.placa}>{icono}</span> : icono;
}
