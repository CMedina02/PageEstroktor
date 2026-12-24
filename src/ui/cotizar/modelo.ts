import {
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  Shape,
  SphereGeometry,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { azar, serie } from "./azar";

/* Medidas aproximadas en metros. x: a lo largo del puente, y: altura, z: hacia quien mira. */
type Punto = [x: number, y: number, z: number];
type Tubo = [desde: Punto, hasta: Punto, radio: number];
type Caja = [centro: Punto, medida: Punto, giro?: number];

const FIN = 16;
const PANEL = 2;
const PANELES = (FIN * 2) / PANEL;
const ANCHO = 1.3;
export const PISO = 6.3;
const TECHO = PISO + 2.3;
const LADOS = [-1, 1];

const nudo = (i: number) => -FIN + i * PANEL;
const limita = (n: number) => Math.min(1, Math.max(0, n));
/** Parte del avance entre dos momentos, con llegada suave. */
export const tramo = (avance: number, desde: number, hasta: number) =>
  1 - (1 - limita((avance - desde) / (hasta - desde))) ** 3;

/* ---------- materiales ---------- */

/** Grano fino para que el concreto y el asfalto no se vean lisos. */
function grano(base: number, contraste: number, repite: number) {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 128;
  const c = lienzo.getContext("2d")!;
  const datos = c.createImageData(128, 128);
  const al = azar(7);
  for (let i = 0; i < datos.data.length; i += 4) {
    datos.data.fill(base + (al() - 0.5) * contraste, i, i + 3);
    datos.data[i + 3] = 255;
  }
  c.putImageData(datos, 0, 0);
  const textura = new CanvasTexture(lienzo);
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.repeat.set(repite, repite);
  return textura;
}

export function creaMateriales() {
  const metal = (color: string, roughness: number) =>
    new MeshStandardMaterial({ color, roughness, metalness: 0.7 });
  return {
    concreto: new MeshStandardMaterial({ color: "#b9c0c6", roughness: 0.95, map: grano(225, 55, 2) }),
    concretoOscuro: new MeshLambertMaterial({ color: "#8d98a1", map: grano(225, 55, 2) }),
    asfalto: new MeshLambertMaterial({ color: "#4a5965", map: grano(205, 90, 40) }),
    terreno: new MeshLambertMaterial({ color: "#2c3f49" }),
    pintura: new MeshLambertMaterial({ color: "#dce6ef" }),
    aluminio: metal("#e3eaf0", 0.36),
    tubo: metal("#cfd9e2", 0.32),
    acero: metal("#8494a3", 0.5),
    cubierta: metal("#5f6f7e", 0.65),
    cable: metal("#3a4650", 0.6),
    amarillo: new MeshStandardMaterial({ color: "#d9a13a", roughness: 0.5 }),
    cristal: metal("#0c141c", 0.12),
    lampara: new MeshStandardMaterial({ color: "#fff", emissive: "#ffd9a0", emissiveIntensity: 0 }),
    faro: new MeshBasicMaterial({ color: "#fff3d6" }),
    calavera: new MeshBasicMaterial({ color: "#d1382c" }),
  };
}
type Materiales = ReturnType<typeof creaMateriales>;

/* ---------- piezas ---------- */

const EJE = new Vector3(0, 1, 0);

/** Muchos tubos en una sola malla: `count` permite irlos mostrando uno por uno. */
function tubos(lista: Tubo[], material: Material, lados = 10) {
  const malla = new InstancedMesh(new CylinderGeometry(1, 1, 1, lados), material, lista.length);
  const [giro, matriz] = [new Quaternion(), new Matrix4()];
  lista.forEach(([a, b, radio], i) => {
    const [desde, hasta] = [new Vector3(...a), new Vector3(...b)];
    const direccion = hasta.clone().sub(desde);
    const largo = direccion.length();
    giro.setFromUnitVectors(EJE, direccion.divideScalar(largo));
    matriz.compose(desde.add(hasta).multiplyScalar(0.5), giro, new Vector3(radio, largo, radio));
    malla.setMatrixAt(i, matriz);
  });
  return conSombra(malla);
}

function cajas(lista: Caja[], material: Material) {
  const malla = new InstancedMesh(new BoxGeometry(), material, lista.length);
  const matriz = new Matrix4();
  lista.forEach(([centro, medida, giro = 0], i) => {
    matriz.compose(
      new Vector3(...centro),
      new Quaternion().setFromEuler(new Euler(0, 0, giro)),
      new Vector3(...medida),
    );
    malla.setMatrixAt(i, matriz);
  });
  return conSombra(malla);
}

function conSombra<T extends Object3D>(malla: T) {
  malla.castShadow = malla.receiveShadow = true;
  malla.frustumCulled = false;
  return malla;
}

function grupo(...hijos: Object3D[]) {
  const g = new Group();
  g.add(...hijos);
  return g;
}

export type Etapa = { grupo: Group; avanza: (avance: number) => void };

/* ---------- 1. columnas ---------- */

function columnas(m: Materiales): Etapa {
  const forma = new Shape();
  /* cabezal con los extremos en ménsula, visto desde el camino */
  forma
    .moveTo(-1.1, 0)
    .lineTo(1.1, 0)
    .lineTo(2.1, 0.75)
    .lineTo(2.1, 1.15)
    .lineTo(-2.1, 1.15)
    .lineTo(-2.1, 0.75);
  const cabezal = new ExtrudeGeometry(forma, {
    depth: 2.1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  cabezal.translate(0, 0, -1.05).rotateY(Math.PI / 2);

  const partes = LADOS.map((s) => {
    const x = s * (FIN + 0.75);
    const zapata = conSombra(new Mesh(new BoxGeometry(3.6, 0.6, 3.6), m.concretoOscuro));
    zapata.position.set(x, 0.2, 0);
    const fuste = conSombra(
      new Mesh(new CylinderGeometry(0.95, 0.95, 4.6, 48).translate(0, 2.3, 0), m.concreto),
    );
    fuste.position.set(x, 0.4, 0);
    /* juntas de la cimbra */
    const juntas = tubos(
      [1.5, 3].map((y): Tubo => [[0, y, 0], [0, y + 0.035, 0], 0.958]),
      m.concretoOscuro,
      40,
    );
    fuste.add(juntas);
    const tapa = conSombra(new Mesh(cabezal, m.concreto));
    tapa.position.set(x, 4.9, 0);
    /* apoyos donde descansa la armadura */
    const apoyos = cajas(
      LADOS.map((z): Caja => [
        [x - s * 0.55, 6.08, z * ANCHO],
        [0.6, 0.12, 0.5],
      ]),
      m.cable,
    );
    return { zapata, fuste, tapa, apoyos };
  });

  return {
    grupo: grupo(...partes.flatMap((p) => Object.values(p))),
    avanza(avance) {
      partes.forEach(({ zapata, fuste, tapa, apoyos }, i) => {
        const a = avance * 1.15 - i * 0.15;
        zapata.scale.setScalar(Math.max(0.001, tramo(a, 0, 0.25)));
        fuste.scale.y = Math.max(0.001, tramo(a, 0.15, 0.7));
        tapa.visible = a > 0.6;
        tapa.position.y = 4.9 + (1 - tramo(a, 0.6, 0.95)) * 3;
        apoyos.visible = a > 0.95;
      });
    },
  };
}

/* ---------- 2. escaleras ---------- */

function accesos(m: Materiales): Etapa {
  const ESCALONES = 18;
  const [huella, peralte] = [0.32, 6.05 / (ESCALONES * 2)];
  const pisos: Caja[] = [];
  const macizos: Caja[] = [];
  const barandal: Tubo[] = [];
  const apoyos: Tubo[] = [];

  for (const s of LADOS) {
    let x = FIN + 1.6;
    let y = 6.05;
    const descanso = (largo: number) => {
      pisos.push([
        [s * (x + largo / 2), y - 0.12, 0],
        [largo, 0.24, 2.4],
      ]);
      for (const z of [-1.12, 1.12])
        for (const alto of [0.35, 0.65, 1.05])
          barandal.push([[s * x, y + alto, z], [s * (x + largo), y + alto, z], alto > 1 ? 0.04 : 0.022]);
      x += largo;
    };
    const baja = () => {
      const [x0, y0] = [x, y];
      for (const i of serie(ESCALONES)) {
        y -= peralte;
        pisos.push([
          [s * (x + huella / 2), y - 0.04, 0],
          [huella + 0.03, 0.09, 2.3],
        ]);
        if (i % 3 === 0)
          for (const z of [-1.12, 1.12]) barandal.push([[s * x, y, z], [s * x, y + peralte + 1.05, z], 0.03]);
        x += huella;
      }
      const giro = -s * Math.atan2(y0 - y, x - x0);
      const largo = Math.hypot(x - x0, y0 - y);
      for (const z of [-1.12, 1.12]) {
        macizos.push([[(s * (x0 + x)) / 2, (y0 + y) / 2 - 0.16, z], [largo, 0.34, 0.12], giro]);
        for (const alto of [0.35, 0.65, 1.05])
          barandal.push([[s * x0, y0 + alto, z], [s * x, y + alto, z], alto > 1 ? 0.04 : 0.022]);
      }
    };
    descanso(0.9);
    baja();
    apoyos.push([[s * (x + 0.8), 0, 0], [s * (x + 0.8), y - 0.2, 0], 0.32]);
    descanso(1.6);
    baja();
  }

  const partes = [cajas(macizos, m.concretoOscuro), cajas(pisos, m.concreto), tubos(barandal, m.tubo)];
  const postes = tubos(apoyos, m.concreto, 24);
  return {
    grupo: grupo(...partes, postes),
    avanza(avance) {
      postes.scale.y = Math.max(0.001, tramo(avance, 0, 0.35));
      /* cada lado se arma escalón por escalón, desde el cabezal */
      partes.forEach((p, i) => {
        const a = tramo(avance, 0.15 + i * 0.12, 0.75 + i * 0.12);
        p.count = Math.round(a * p.instanceMatrix.count);
      });
    },
  };
}

/* ---------- 3. armadura ---------- */

function armadura(m: Materiales): Etapa {
  const vigas: Tubo[] = [];
  /* el lado de atrás va en un tono más oscuro para que se lea la profundidad */
  const costados = LADOS.map((s) => {
    const z = s * ANCHO;
    const barras: Tubo[] = [];
    const placas: Caja[] = [];
    const cuerdas: Caja[] = [
      [
        [0, PISO, z],
        [FIN * 2 + 0.5, 0.46, 0.3],
      ],
      [
        [0, TECHO, z],
        [FIN * 2 + 0.5, 0.3, 0.3],
      ],
      /* marcos de los extremos */
      ...LADOS.map((l): Caja => [
        [l * FIN, (PISO + TECHO) / 2, z],
        [0.34, TECHO - PISO, 0.3],
      ]),
    ];
    for (const i of serie(PANELES + 1)) {
      barras.push([[nudo(i), PISO, z], [nudo(i), TECHO, z], 0.115]);
      const afuera = z + s * 0.165;
      for (const y of [PISO + 0.18, TECHO - 0.14])
        placas.push([
          [nudo(i), y, afuera],
          [0.62, 0.5, 0.04],
        ]);
    }
    for (const i of serie(PANELES)) {
      /* las diagonales bajan hacia el centro del claro */
      const [a, b] = i < PANELES / 2 ? [TECHO, PISO] : [PISO, TECHO];
      barras.push([[nudo(i), a, z], [nudo(i + 1), b, z], 0.095]);
    }
    const material = s > 0 ? m.aluminio : m.acero;
    return grupo(cajas(cuerdas, material), tubos(barras, material, 14), cajas(placas, m.acero));
  });
  for (const i of serie(PANELES + 1)) {
    vigas.push([[nudo(i), PISO - 0.28, -ANCHO], [nudo(i), PISO - 0.28, ANCHO], 0.13]);
    /* cartelas en triángulo bajo la cuerda inferior */
    for (const s of LADOS)
      vigas.push([[nudo(i), PISO - 0.5, s * 0.55], [nudo(i), PISO - 0.2, s * ANCHO], 0.07]);
    vigas.push([[nudo(i), PISO - 0.5, -0.55], [nudo(i), PISO - 0.5, 0.55], 0.07]);
    if (i < PANELES) {
      const s = i % 2 ? 1 : -1;
      vigas.push([[nudo(i), PISO - 0.2, s * ANCHO], [nudo(i + 1), PISO - 0.2, -s * ANCHO], 0.07]);
    }
  }
  const piso = cajas(
    serie(PANELES).map((i): Caja => [
      [nudo(i) + 1, PISO - 0.1, 0],
      [PANEL - 0.02, 0.2, ANCHO * 2 - 0.1],
    ]),
    m.cubierta,
  );

  /* balancín y gancho de la grúa */
  const alto = TECHO + 5;
  const izaje = grupo(
    tubos([[[-9, alto, 0], [9, alto, 0], 0.16]], m.amarillo),
    tubos(
      [
        ...[-9, 9].flatMap((x) => LADOS.map((z): Tubo => [[x, alto, 0], [x, TECHO, z * ANCHO], 0.035])),
        ...[-9, 9].map((x): Tubo => [[x, alto, 0], [0, alto + 4, 0], 0.04]),
        ...[-0.12, 0.12].map((x): Tubo => [[x, alto + 4, 0], [x, alto + 45, 0], 0.035]),
      ],
      m.cable,
    ),
    cajas(
      [
        [
          [0, alto + 4.4, 0],
          [0.55, 1, 0.45],
        ],
      ],
      m.amarillo,
    ),
  );

  const g = grupo(...costados, tubos(vigas, m.acero, 8), piso, izaje);
  return {
    grupo: g,
    avanza(avance) {
      const baja = limita(avance / 0.82);
      const falta = 1 - baja * baja * (3 - 2 * baja);
      g.position.y = falta * 9.5;
      g.rotation.z = Math.sin(baja * 9) * 0.02 * falta;
      g.rotation.y = falta * 0.22;
      const suelta = tramo(avance, 0.84, 1);
      izaje.position.y = suelta * 30;
      izaje.visible = suelta < 0.99;
    },
  };
}

/* ---------- 4. protección ---------- */

function proteccion(m: Materiales): Etapa {
  const LADOS_ARCO = 10;
  const arco = (t: number) => [TECHO + 1.25 * Math.sin(t), ANCHO * Math.cos(t)];
  const punto = (x: number, t: number): Punto => [x, ...(arco(t) as [number, number])];
  const lista: Tubo[] = [];
  const arcos: Tubo[] = [];
  /* se guarda tablero por tablero para que avance de un extremo al otro */
  for (const i of serie(PANELES + 1)) {
    for (const k of serie(LADOS_ARCO)) {
      const [a, b] = [(Math.PI * k) / LADOS_ARCO, (Math.PI * (k + 1)) / LADOS_ARCO];
      arcos.push([punto(nudo(i), a), punto(nudo(i), b), i % PANELES ? 0.075 : 0.13]);
    }
    if (i === PANELES) break;
    for (const z of [-ANCHO + 0.1, ANCHO - 0.1])
      for (const k of serie(6)) {
        const y = PISO + 0.34 + k * 0.32;
        lista.push([[nudo(i), y, z], [nudo(i + 1), y, z], k === 3 ? 0.055 : 0.032]);
      }
    for (const k of serie(11)) {
      const t = (Math.PI * (k + 1)) / 12;
      lista.push([punto(nudo(i), t), punto(nudo(i + 1), t), 0.034]);
    }
  }
  const partes = [tubos(arcos, m.aluminio, 8), tubos(lista, m.tubo, 6)];
  const focos = cajas(
    serie(PANELES / 2).map((i): Caja => [
      [nudo(i * 2 + 1), TECHO + 1.1, 0],
      [0.9, 0.07, 0.16],
    ]),
    m.lampara,
  );
  focos.castShadow = false;
  return {
    grupo: grupo(...partes, focos),
    avanza(avance) {
      partes.forEach((p, i) => {
        p.count = Math.round(limita(avance * 1.12 - i * 0.12) * p.instanceMatrix.count);
      });
      focos.count = Math.round(tramo(avance, 0.6, 1) * (PANELES / 2));
    },
  };
}

/** Cada etapa lleva sus propios materiales para poder iluminarla por separado. */
export const creaEtapas = (m: Materiales) =>
  [columnas, accesos, armadura, proteccion].map((crea) => {
    const { lampara, ...resto } = m;
    const propios = Object.fromEntries(
      Object.entries(resto).map(([nombre, material]) => [nombre, material.clone()]),
    );
    const brillan = Object.values(propios).filter(
      (material) => "emissive" in material,
    ) as MeshStandardMaterial[];
    for (const material of brillan) material.emissive.set("#ff9a3d");
    return {
      ...crea({ ...propios, lampara } as Materiales),
      brilla(cuanto: number) {
        for (const material of brillan) material.emissiveIntensity = cuanto;
      },
    };
  });

/* ---------- entorno ---------- */

export function creaEntorno(m: Materiales) {
  const plano = (ancho: number, largo: number, x: number, y: number, material: Material) => {
    const malla = new Mesh(new PlaneGeometry(ancho, largo).rotateX(-Math.PI / 2), material);
    malla.position.set(x, y, 60 - largo / 2);
    malla.receiveShadow = true;
    return malla;
  };
  const LARGO = 460;
  const rayas: Caja[] = [];
  const postes: Tubo[] = [];
  const luces: Caja[] = [];
  const defensa: Caja[] = [];
  for (const s of LADOS) {
    for (const x of [1.4, 12.4])
      rayas.push([
        [s * x, 0.03, 60 - LARGO / 2],
        [0.14, 0.01, LARGO],
      ]);
    for (const x of [5.1, 8.7])
      for (const i of serie(40))
        rayas.push([
          [s * x, 0.03, 32 - i * 9],
          [0.14, 0.01, 4],
        ]);
    defensa.push([
      [s * 13.6, 0.62, 60 - LARGO / 2],
      [0.07, 0.32, LARGO],
    ]);
    for (const i of serie(60))
      defensa.push([
        [s * 13.68, 0.35, 30 - i * 4],
        [0.1, 0.7, 0.14],
      ]);
  }
  /* arbotantes en el camellón */
  for (const i of serie(8)) {
    const z = -24 - i * 32;
    postes.push(
      [[0, 0, z], [0, 10, z], 0.11],
      [[-2.4, 10.3, z], [0, 9.8, z], 0.06],
      [[2.4, 10.3, z], [0, 9.8, z], 0.06],
    );
    for (const s of LADOS)
      luces.push([
        [s * 2.6, 10.25, z],
        [0.9, 0.1, 0.3],
      ]);
  }

  /* muro del camellón, con su perfil inclinado */
  const perfil = new Shape();
  perfil
    .moveTo(-0.38, 0)
    .lineTo(0.38, 0)
    .lineTo(0.28, 0.22)
    .lineTo(0.1, 0.8)
    .lineTo(-0.1, 0.8)
    .lineTo(-0.28, 0.22);
  const muro = conSombra(
    new Mesh(new ExtrudeGeometry(perfil, { depth: LARGO, bevelEnabled: false }), m.concretoOscuro),
  );
  muro.position.z = 60 - LARGO;

  return grupo(
    plano(900, LARGO + 200, 0, -0.03, m.terreno),
    plano(27.6, LARGO, 0, 0, m.asfalto),
    cajas(rayas, m.pintura),
    cajas(defensa, m.acero),
    tubos(postes, m.acero, 8),
    cajas(luces, m.faro),
    muro,
  );
}

/* ---------- vehículos y personas ---------- */

function llantas(m: Materiales, xs: number, zs: number[], r: number) {
  return tubos(
    zs.flatMap((z) => LADOS.map((s): Tubo => [[s * xs - 0.13, r, z], [s * xs + 0.13, r, z], r])),
    m.cristal,
    18,
  );
}

/** Todos miran hacia +z; al ir en sentido contrario se giran. */
function auto(m: Materiales, color: string) {
  const pintura = new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.4 });
  const perfil = new Shape();
  perfil.moveTo(-2.2, 0.35).lineTo(2.2, 0.35).lineTo(2.2, 0.8).lineTo(1.2, 0.98).lineTo(0.55, 1.5);
  perfil.lineTo(-1.15, 1.5).lineTo(-1.8, 1).lineTo(-2.2, 0.95);
  const cuerpo = new ExtrudeGeometry(perfil, {
    depth: 1.6,
    bevelSize: 0.08,
    bevelThickness: 0.1,
    bevelSegments: 3,
  });
  cuerpo.translate(0, 0, -0.8).rotateY(-Math.PI / 2);
  return grupo(
    conSombra(new Mesh(cuerpo, pintura)),
    cajas(
      [
        [
          [0, 1.22, 0.1],
          [1.84, 0.36, 1.7],
        ],
        [
          [0, 1.22, 0.3],
          [1.45, 0.36, 1.35],
        ],
      ],
      m.cristal,
    ),
    cajas(
      LADOS.map((s): Caja => [
        [s * 0.65, 0.72, 2.28],
        [0.36, 0.15, 0.06],
      ]),
      m.faro,
    ),
    cajas(
      LADOS.map((s): Caja => [
        [s * 0.68, 0.78, -2.28],
        [0.34, 0.14, 0.06],
      ]),
      m.calavera,
    ),
    llantas(m, 0.82, [1.35, -1.35], 0.34),
  );
}

function camion(m: Materiales) {
  const cabina = new MeshStandardMaterial({ color: "#dfe7ee", roughness: 0.4, metalness: 0.3 });
  return grupo(
    cajas(
      [
        [
          [0, 1.75, 3.6],
          [2.4, 2.3, 1.9],
        ],
        [
          [0, 0.75, -0.6],
          [2.3, 0.3, 9],
        ],
      ],
      cabina,
    ),
    cajas(
      [
        [
          [0, 2.25, -1.4],
          [2.5, 2.9, 7.6],
        ],
      ],
      m.aluminio,
    ),
    cajas(
      [
        [
          [0, 2.2, 4.56],
          [2.1, 0.85, 0.04],
        ],
        [
          [0, 1.2, 4.56],
          [1.3, 0.5, 0.04],
        ],
      ],
      m.cristal,
    ),
    cajas(
      LADOS.map((s): Caja => [
        [s * 0.92, 0.95, 4.57],
        [0.36, 0.22, 0.06],
      ]),
      m.faro,
    ),
    cajas(
      LADOS.map((s): Caja => [
        [s * 1, 0.85, -5.22],
        [0.3, 0.18, 0.06],
      ]),
      m.calavera,
    ),
    llantas(m, 1.02, [3.4, -2.6, -3.8], 0.48),
  );
}

/** `z` es la posición al empezar; `v` la velocidad en metros por segundo. */
export function creaTrafico(m: Materiales) {
  return [
    { figura: auto(m, "#8c2f2b"), x: -3.3, z: -70, v: 24 },
    { figura: camion(m), x: 10.3, z: 24, v: -15 },
    { figura: auto(m, "#d5dde4"), x: -6.9, z: -105, v: 25 },
    { figura: auto(m, "#35597c"), x: 6.9, z: 44, v: -23 },
    { figura: auto(m, "#c9ced3"), x: 3.3, z: 62, v: -26 },
  ].map((vehiculo) => {
    vehiculo.figura.rotation.y = vehiculo.v < 0 ? Math.PI : 0;
    vehiculo.figura.visible = false;
    return vehiculo;
  });
}

export function creaGente() {
  const ropa = (color: string) => new MeshStandardMaterial({ color, roughness: 0.9 });
  const piel = ropa("#b98a6a");
  return [
    /* `para`: dónde se detiene; `sale`: segundos que tarda en aparecer */
    { blusa: "#f2f5f8", pantalon: "#2c3e50", para: 3.2, sentido: 1, sale: 0, z: 0.5 },
    { blusa: "#e08a2e", pantalon: "#1d2a36", para: -6.8, sentido: 1, sale: 1.2, z: 0.2 },
    { blusa: "#6fb0e6", pantalon: "#39424b", para: -2.6, sentido: -1, sale: 0.4, z: -0.3 },
    { blusa: "#d2473e", pantalon: "#222c35", para: 8.7, sentido: -1, sale: 1.6, z: 0.6 },
    { blusa: "#f0c75e", pantalon: "#2a3440", para: -11.2, sentido: 1, sale: 2.6, z: 0.55 },
  ].map(({ blusa, pantalon, ...paso }) => {
    const miembro = (radio: number, largo: number, x: number, y: number, z: number, color: Material) => {
      const malla = conSombra(
        new Mesh(new CapsuleGeometry(radio, largo, 4, 10).translate(0, -largo / 2, 0), color),
      );
      malla.position.set(x, y, z);
      return malla;
    };
    const [tela, mezclilla] = [ropa(blusa), ropa(pantalon)];
    const cabeza = conSombra(new Mesh(new SphereGeometry(0.13, 16, 12), piel));
    cabeza.position.y = 1.62;
    const piernas = LADOS.map((s) => miembro(0.085, 0.68, 0, 0.84, s * 0.09, mezclilla));
    const brazos = LADOS.map((s) => miembro(0.055, 0.5, 0, 1.36, s * 0.24, tela));
    const figura = grupo(cabeza, miembro(0.17, 0.4, 0, 1.28, 0, tela), ...piernas, ...brazos);
    figura.visible = false;
    return { figura, piernas, brazos, ...paso };
  });
}
