import estilos from "./panel.module.css";

/** Barras horizontales con su cifra; la más larga marca el máximo. */
export function Barras({ titulo, datos }: { titulo: string; datos: (readonly [string, number])[] }) {
  const maximo = Math.max(1, ...datos.map(([, n]) => n));
  return (
    <section className="ficha">
      <h2>{titulo}</h2>
      <ul className={estilos.barras}>
        {datos.map(([nombre, n]) => (
          <li key={nombre}>
            <span>{nombre}</span>
            <i aria-hidden="true" style={{ width: `${(n / maximo) * 100}%` }} />
            <b>{n}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
