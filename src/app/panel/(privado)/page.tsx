import { exigeUsuario } from "@/modules/usuarios/sesion";

export default async function Resumen() {
  const usuario = await exigeUsuario();
  return (
    <>
      <h1>Hola, {usuario.name}</h1>
      <p>Aquí verás el resumen de contactos.</p>
    </>
  );
}
