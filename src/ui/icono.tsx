import anuncio from "@material-symbols/svg-300/outlined/ads_click.svg";
import camino from "@material-symbols/svg-300/outlined/add_road.svg";
import bajar from "@material-symbols/svg-300/outlined/arrow_downward.svg";
import subir from "@material-symbols/svg-300/outlined/arrow_upward.svg";
import plano from "@material-symbols/svg-300/outlined/architecture.svg";
import montaje from "@material-symbols/svg-300/outlined/construction.svg";
import edificio from "@material-symbols/svg-300/outlined/domain.svg";
import cerca from "@material-symbols/svg-300/outlined/fence.svg";
import correo from "@material-symbols/svg-300/outlined/mail.svg";
import periodico from "@material-symbols/svg-300/outlined/newspaper.svg";
import fabrica from "@material-symbols/svg-300/outlined/precision_manufacturing.svg";
import techo from "@material-symbols/svg-300/outlined/roofing.svg";
import nave from "@material-symbols/svg-300/outlined/warehouse.svg";
import whatsapp from "@mdi/svg/svg/whatsapp.svg";
import estilos from "./icono.module.css";

/* Material Symbols y Material Design Icons; se pintan con el color del texto */
const ICONOS = {
  anuncio,
  bajar,
  camino,
  periodico,
  subir,
  cerca,
  correo,
  edificio,
  fabrica,
  montaje,
  nave,
  plano,
  techo,
  whatsapp,
};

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
