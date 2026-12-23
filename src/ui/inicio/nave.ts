/* Dibujo en tres dimensiones de una nave que se arma por etapas. x = ancho, y = altura, z = largo, en metros. */
type Punto = [number, number, number];
type Barra = { a: Punto; b: Punto; etapa: number; orden: number; grosor: number; cae: number };
type Placa = { puntos: Punto[]; orden: number; color: string };

const TINTA = "#0b1826";
const PIZARRA = "#334b64";
const ACERO = "#5a7896";

const ANCHO = 20;
const LARGO = 36;
const ALTO = 7;
const CUMBRE = ALTO + ANCHO * 0.14;
const VANOS = 6;
const X0 = -ANCHO / 2;
const X1 = ANCHO / 2;
const Z0 = -LARGO / 2;
const Z1 = LARGO / 2;

export const limita = (v: number) => Math.min(1, Math.max(0, v));

const marco = (i: number) => Z0 + (LARGO * i) / VANOS;
const techo = (x: number) => CUMBRE - ((CUMBRE - ALTO) * Math.abs(x)) / X1;

function construye() {
  const barras: Barra[] = [];
  const placas: Placa[] = [];
  const barra = (a: Punto, b: Punto, etapa: number, orden: number, grosor: number, cae = 0) =>
    barras.push({ a, b, etapa, orden, grosor, cae });

  /* 1: columnas; 2: armaduras */
  for (let i = 0; i <= VANOS; i++) {
    const orden = i / VANOS;
    const z = marco(i);
    for (const x of [X0, X1]) barra([x, 0, z], [x, ALTO, z], 1, orden, 4);
    barra([X0, ALTO, z], [X1, ALTO, z], 2, orden, 2.5, 4);
    barra([X0, ALTO, z], [0, CUMBRE, z], 2, orden, 3, 4);
    barra([0, CUMBRE, z], [X1, ALTO, z], 2, orden, 3, 4);
    for (let j = 1; j < 8; j++) {
      const x = X0 + (ANCHO * j) / 8;
      const siguiente = x + ((x < 0 ? 1 : -1) * ANCHO) / 8;
      barra([x, ALTO, z], [x, techo(x), z], 2, orden, 1.3, 4);
      if (j !== 4) barra([x, techo(x), z], [siguiente, ALTO, z], 2, orden, 1.3, 4);
    }
  }

  /* 3: largueros y contraventeo */
  for (let j = 0; j <= 6; j++) {
    const x = X0 + (ANCHO * j) / 6;
    barra([x, techo(x), Z0], [x, techo(x), Z1], 3, j / 6, 1.6, 2);
  }
  for (const x of [X0, X1]) {
    for (const y of [ALTO / 2, ALTO]) barra([x, y, Z0], [x, y, Z1], 3, y / ALTO, 1.6);
    for (const i of [0, VANOS - 1]) {
      barra([x, 0, marco(i)], [x, ALTO, marco(i + 1)], 3, 0.8, 1);
      barra([x, ALTO, marco(i)], [x, 0, marco(i + 1)], 3, 0.9, 1);
    }
  }

  /* 4: cubierta */
  for (let i = 0; i < VANOS; i++) {
    for (const x of [X0, X1]) {
      placas.push({
        puntos: [
          [x, ALTO, marco(i)],
          [0, CUMBRE, marco(i)],
          [0, CUMBRE, marco(i + 1)],
          [x, ALTO, marco(i + 1)],
        ],
        orden: i / VANOS,
        color: x < 0 ? "#adc2d5" : "#88a7c1",
      });
    }
  }
  return { barras, placas };
}

const NAVE = construye();

/** Dibuja la nave. `avance` va de 1 (solo cimentación) a 5 (terminada); `giro` está en radianes. */
export function dibujaNave(lienzo: HTMLCanvasElement, avance: number, giro: number) {
  const ancho = lienzo.clientWidth;
  const alto = lienzo.clientHeight;
  const g = lienzo.getContext("2d");
  if (!ancho || !alto || !g) return;

  const densidad = Math.min(2, devicePixelRatio || 1);
  const [w, h] = [Math.round(ancho * densidad), Math.round(alto * densidad)];
  if (lienzo.width !== w) lienzo.width = w;
  if (lienzo.height !== h) lienzo.height = h;
  g.setTransform(densidad, 0, 0, densidad, 0, 0);
  g.clearRect(0, 0, ancho, alto);

  const [s, c, si, ci] = [Math.sin(giro), Math.cos(giro), Math.sin(0.42), Math.cos(0.42)];
  const lejos = LARGO * 3;
  const plano = ([x, y, z]: Punto) => {
    const fondo = x * s + z * c;
    const k = lejos / (lejos + (y * si + fondo * ci) * 0.9);
    return [(x * c - z * s) * k, -(y * ci - fondo * si) * k] as const;
  };

  /* encuadre: la nave terminada siempre cabe */
  const esquinas = [X0 - 3, X1 + 3].flatMap((x) =>
    [Z0 - 3, Z1 + 3].flatMap((z) => [0, CUMBRE].map((y) => plano([x, y, z]))),
  );
  const xs = esquinas.map((p) => p[0]);
  const ys = esquinas.map((p) => p[1]);
  const [izq, der, sup, inf] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const escala = Math.min((ancho - 24) / (der - izq), (alto - 24) / (inf - sup));
  const enPantalla = (p: Punto) => {
    const [x, y] = plano(p);
    return [ancho / 2 + (x - (izq + der) / 2) * escala, alto / 2 + (y - (sup + inf) / 2) * escala] as const;
  };
  const linea = (a: Punto, b: Punto, color: string, grosor: number) => {
    g.strokeStyle = color;
    g.lineWidth = grosor;
    g.beginPath();
    g.moveTo(...enPantalla(a));
    g.lineTo(...enPantalla(b));
    g.stroke();
  };

  /* cimentación */
  g.lineCap = "round";
  g.globalAlpha = 1;
  for (const x of [X0, 0, X1]) linea([x, 0, Z0 - 3], [x, 0, Z1 + 3], PIZARRA, 0.7);
  for (let i = 0; i <= VANOS; i++) {
    linea([X0 - 3, 0, marco(i)], [X1 + 3, 0, marco(i)], PIZARRA, 0.7);
    g.fillStyle = ACERO;
    for (const x of [X0, X1]) {
      const [px, py] = enPantalla([x, 0, marco(i)]);
      g.fillRect(px - 4, py - 3, 8, 6);
    }
  }

  const grueso = ancho < 500 ? 0.7 : 1;
  for (const { a, b, etapa, orden, grosor, cae } of NAVE.barras) {
    const t = limita((avance - etapa - orden * 0.65) / 0.35);
    if (!t) continue;
    /* unas piezas bajan a su lugar; las demás crecen desde su base */
    const sube = (1 - t) * cae;
    const crece = (i: 0 | 1 | 2) => (cae ? b[i] : a[i] + (b[i] - a[i]) * t);
    g.globalAlpha = cae ? t : 1;
    linea(
      [a[0], a[1] + sube, a[2]],
      [crece(0), crece(1) + sube, crece(2)],
      t < 1 ? ACERO : TINTA,
      grosor * grueso,
    );
  }

  for (const { puntos, orden, color } of NAVE.placas) {
    const t = limita((avance - 4 - orden * 0.65) / 0.35);
    if (!t) continue;
    g.globalAlpha = 0.9 * t;
    g.fillStyle = color;
    g.strokeStyle = TINTA;
    g.lineWidth = 1;
    g.beginPath();
    for (const [x, y, z] of puntos) g.lineTo(...enPantalla([x, y + (1 - t) * 3, z]));
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.globalAlpha = 1;
}
