import { dibujaNave, limita } from "./nave";

/* Debe coincidir con la media query de historia.module.css */
const CON_MOVIMIENTO =
  "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 500px)";

/** Parte del recorrido en que la foto se pliega; el resto se reparte entre las cuatro etapas. */
const PLIEGUE = 0.22;

/** Liga la portada al desplazamiento de la página. Devuelve la función que la desconecta. */
export function animaHistoria(historia: HTMLElement) {
  const parte = <T extends HTMLElement | SVGElement = HTMLElement>(nombre: string) =>
    historia.querySelector<T>(`[data-parte="${nombre}"]`)!;
  const [escenario, cielo, saludo, rotulo, panel] = ["escenario", "cielo", "saludo", "rotulo", "panel"].map(
    (nombre) => parte(nombre),
  );
  const suelo = parte<SVGElement>("suelo");
  const final = parte("final");
  const lienzo = historia.querySelector("canvas")!;
  const pasos = [...historia.querySelectorAll("article")];
  const botones = [...historia.querySelectorAll<HTMLButtonElement>("[data-parte=etapas] button")];

  const movimiento = matchMedia(CON_MOVIMIENTO);
  const control = new AbortController();
  const { signal } = control;
  let medidas = { alto: 0, recorrido: 1, arriba: 0, lado: 0 };
  let cuadro = 0;
  let ultimo = -1;

  function mide() {
    medidas = {
      alto: escenario.offsetHeight,
      recorrido: Math.max(1, historia.offsetHeight - escenario.offsetHeight),
      arriba: panel.offsetTop,
      lado: panel.offsetLeft,
    };
    ultimo = -1;
    pide();
  }

  function pinta() {
    cuadro = 0;
    if (!movimiento.matches) {
      for (const e of [cielo, saludo, rotulo, panel, suelo, final]) e.removeAttribute("style");
      dibujaNave(lienzo, 5, -0.55);
      return;
    }

    const { alto, recorrido, arriba, lado } = medidas;
    const avanceTotal = limita(-historia.getBoundingClientRect().top / recorrido);
    if (avanceTotal === ultimo) return;
    ultimo = avanceTotal;

    /* la foto se pliega hacia arriba y sube el panel */
    const pliegue = 1 - (1 - limita(avanceTotal / PLIEGUE)) ** 2;
    const recorte = (alto - arriba + 14) * pliegue;
    cielo.style.clipPath = `inset(0 ${lado * pliegue}px ${recorte}px round 0 0 ${28 * pliegue}px ${28 * pliegue}px)`;
    saludo.style.opacity = String(limita(1 - pliegue * 1.8));
    saludo.style.transform = `translateY(${-90 * pliegue}px)`;
    saludo.style.visibility = pliegue > 0.6 ? "hidden" : "";
    rotulo.style.opacity = String(limita((pliegue - 0.6) / 0.4));
    panel.style.transform = `translateY(${(1 - pliegue) * (alto * 0.82 - arriba)}px)`;
    suelo.style.transform = `translateY(${pliegue * 110}%)`;

    /* las etapas arman la nave y al final aparece la foto */
    const q = limita((avanceTotal - PLIEGUE) / (1 - PLIEGUE));
    const etapa = Math.min(3, Math.floor(q * 4));
    const armado =
      q < 0.25 ? 1 + 2.4 * q : q < 0.5 ? 1.6 + 5.6 * (q - 0.25) : 3 + 2 * limita((q - 0.5) / 0.22);
    dibujaNave(lienzo, armado, -0.8 + q * 0.5);
    final.style.opacity = String(limita((q - 0.75) / 0.07));
    pasos.forEach((paso, i) => paso.toggleAttribute("data-activo", i === etapa));
    botones.forEach((boton, i) => {
      if (i === etapa) boton.setAttribute("aria-current", "step");
      else boton.removeAttribute("aria-current");
      boton.style.setProperty("--avance", String(limita(q * 4 - i)));
    });
  }

  function pide() {
    cuadro ||= requestAnimationFrame(pinta);
  }

  const irA = (i: number) =>
    scrollTo({
      top: historia.offsetTop + medidas.recorrido * (PLIEGUE + ((1 - PLIEGUE) * (i + 0.9)) / 4),
    });

  botones.forEach((boton, i) => {
    boton.addEventListener("click", () => irA(i), { signal });
    boton.addEventListener("focus", () => boton.matches(":focus-visible") && irA(i), { signal });
  });
  addEventListener("scroll", pide, { passive: true, signal });
  movimiento.addEventListener("change", mide, { signal });
  const tamano = new ResizeObserver(mide);
  tamano.observe(escenario);
  tamano.observe(lienzo);

  return () => {
    control.abort();
    tamano.disconnect();
    cancelAnimationFrame(cuadro);
  };
}
