import {
  ACESFilmicToneMapping,
  BackSide,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLRenderer,
} from "three";
import { creaArboles } from "./arboles";
import { creaEntorno, creaEtapas, creaGente, creaMateriales, creaTrafico, PISO } from "./modelo";

const HORIZONTE = "#5d7890";
/** Segundos que tarda en construirse cada etapa. */
const DURACIONES = [1.3, 1.3, 2.6, 1.6];
const CAMINATA = 12;
const DISTANCIA = 50;
const OJO = 3.4;

/** Cielo del anochecer: arriba se funde con el fondo del pie. */
const creaCielo = () =>
  new Mesh(
    new SphereGeometry(420, 32, 24),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        alto: { value: new Color("#0b1826") },
        medio: { value: new Color("#27435e") },
        bajo: { value: new Color(HORIZONTE) },
        sol: { value: new Color("#c79a7c") },
      },
      vertexShader:
        "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec3 d; uniform vec3 alto, medio, bajo, sol;
        void main(){
          vec3 n = normalize(d);
          float h = max(n.y, 0.);
          vec3 c = mix(bajo, medio, smoothstep(0., .13, h));
          c = mix(c, alto, smoothstep(.1, .3, h));
          c = mix(c, sol, .6 * exp(-h * 26.) * smoothstep(.2, -.75, n.x));
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  );

export type Estado = { etapas: boolean[]; enUso: boolean };

/** Monta el puente en el lienzo. Solo dibuja mientras algo se mueve y está a la vista. */
export function montaEscena(lienzo: HTMLCanvasElement) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const pintor = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "low-power" });
  let nitidez = Math.min(devicePixelRatio, 1.5);
  pintor.setPixelRatio(nitidez);
  pintor.toneMapping = ACESFilmicToneMapping;
  pintor.toneMappingExposure = 1.15;
  pintor.shadowMap.enabled = true;
  pintor.shadowMap.autoUpdate = false;

  const escena = new Scene();
  escena.fog = new Fog(HORIZONTE, 90, 330);
  const camara = new PerspectiveCamera(20, 1, 1, 900);

  const cielo = creaCielo();
  const reflejo = new Scene();
  reflejo.add(cielo);
  const generador = new PMREMGenerator(pintor);
  escena.environment = generador.fromScene(reflejo, 0, 1, 900).texture;
  escena.environmentIntensity = 1.3;
  generador.dispose();
  escena.add(cielo);

  const sol = new DirectionalLight("#ffe3c8", 2.9);
  sol.position.set(-34, 26, 34);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1536, 1536);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -36, right: 36, top: 24, bottom: -20, near: 5, far: 110 });
  escena.add(sol, new HemisphereLight("#a9c4db", "#24313c", 1.5));

  const materiales = creaMateriales();
  const etapas = creaEtapas(materiales);
  const trafico = creaTrafico(materiales);
  const gente = creaGente();
  const foco = new PointLight("#ffc98a", 0, 30, 1.2);
  foco.position.set(0, PISO + 2.6, 0);
  escena.add(
    creaEntorno(materiales),
    creaArboles(pintor, -0.35),
    ...[...etapas, ...trafico, ...gente].map((e) => ("grupo" in e ? e.grupo : e.figura)),
    foco,
  );

  const avances = etapas.map(() => 0);
  let meta: Estado = { etapas: etapas.map(() => false), enUso: false };
  /* cada dato que se escribe ilumina su parte del puente */
  const brillos = etapas.map(() => 0);
  let luz = 0;
  let giro = 0;
  /* segundos desde que arrancó cada recorrido; terminado: Infinity */
  let [rodando, caminando] = [0, 0];
  let visible = false;
  let cuadro = 0;
  let antes = 0;
  let [cuadros, demora] = [0, 0];
  let lista = false;

  function coloca() {
    avances.forEach((avance, i) => {
      const { grupo, avanza, brilla } = etapas[i];
      grupo.visible = avance > 0;
      if (grupo.visible) avanza(avance);
      brilla(0.55 * Math.sin(Math.PI * brillos[i] ** 2));
    });
    for (const { figura, x, z, v } of trafico) {
      figura.position.set(x, 0, z + v * rodando);
      figura.visible = figura.position.z < 45 && figura.position.z > -260 && rodando < 9;
    }
    for (const { figura, piernas, brazos, para, sentido, sale, z } of gente) {
      /* al llegar entran al puente; al enviar la solicitud, siguen hacia el otro lado */
      const [desde, hasta] = meta.enUso ? [para, -para] : [-15.5 * sentido, para];
      const lado = Math.sign(hasta - desde);
      const andado = quieto.matches ? Infinity : Math.max(0, caminando - sale) * 2.3;
      const camina = andado > 0 && andado < Math.abs(hasta - desde);
      figura.position.set(desde + lado * Math.min(andado, Math.abs(hasta - desde)), PISO + 0.01, z);
      figura.rotation.y = lado < 0 ? Math.PI : 0;
      figura.visible = avances[3] === 1 && (meta.enUso || andado > 0);
      const paso = camina ? Math.sin(caminando * 7 + para) * 0.5 : 0.06;
      piernas.forEach((p, i) => (p.rotation.z = i ? -paso : paso));
      brazos.forEach((b, i) => (b.rotation.z = (i ? paso : -paso) * 0.7));
    }
    materiales.lampara.emissiveIntensity = 0.8 + luz * 2.6;
    foco.intensity = 20 + luz * 70;

    /* la vista gira un poco conforme avanza la obra */
    const angulo = -0.42 + giro * 0.14;
    camara.position.set(Math.sin(angulo) * DISTANCIA, OJO, Math.cos(angulo) * DISTANCIA);
    camara.lookAt(0, OJO, 0);
  }

  /** Lleva un valor hacia su meta a velocidad constante. */
  const acerca = (valor: number, fin: number, paso: number) =>
    quieto.matches ? fin : valor + Math.sign(fin - valor) * Math.min(paso, Math.abs(fin - valor));

  /** Si el equipo va lento, baja la resolución del dibujo para que el movimiento sea fluido. */
  function ajustaNitidez(dt: number) {
    cuadros++;
    demora += dt;
    if (cuadros % 15) return;
    if (demora / 15 > 0.034 && nitidez > 0.8) {
      nitidez = Math.max(0.8, nitidez * 0.8);
      pintor.setPixelRatio(nitidez);
    }
    demora = 0;
  }

  function pinta(ahora: number) {
    /* si la pestaña estuvo detenida, no se salta la animación */
    const dt = Math.min(0.1, (ahora - antes) / 1000 || 0);
    antes = ahora;
    ajustaNitidez(dt);
    /* el puente se arma solo al llegar: cada etapa empieza cuando la anterior va avanzada */
    avances.forEach((avance, i) => {
      if (!i || avances[i - 1] > 0.75) avances[i] = acerca(avance, 1, dt / DURACIONES[i]);
      brillos[i] = acerca(brillos[i], 0, dt / 2.4);
    });
    const listo = avances[3] === 1;
    luz = acerca(luz, Number(meta.enUso && listo), dt / 1.2);
    const fin = avances.reduce((a, b) => a + b) / avances.length;
    giro = quieto.matches ? fin : giro + (fin - giro) * Math.min(1, dt * 2.5);
    rodando = quieto.matches || rodando > 9 ? Infinity : rodando + dt;
    if (listo) caminando = quieto.matches || caminando > CAMINATA ? Infinity : caminando + dt;
    coloca();
    /* las sombras cambian poco entre cuadros: basta con una de cada tres */
    pintor.shadowMap.needsUpdate = cuadros % 3 === 0;
    pintor.render(escena, camara);

    const sigue =
      !listo ||
      luz !== Number(meta.enUso) ||
      Math.abs(giro - fin) > 0.001 ||
      rodando < 9 ||
      caminando < CAMINATA ||
      brillos.some(Boolean);
    cuadro = visible && sigue ? requestAnimationFrame(pinta) : 0;
    if (!sigue) dibujaFijo();
  }
  /** Cuadro final, con las sombras al día. */
  function dibujaFijo() {
    coloca();
    pintor.shadowMap.needsUpdate = true;
    pintor.render(escena, camara);
  }
  const pide = () => {
    if (!cuadro && visible && lista) {
      antes = performance.now();
      cuadro = requestAnimationFrame(pinta);
    }
  };

  function mide() {
    const { clientWidth: ancho, clientHeight: alto } = lienzo;
    if (!ancho || !alto) return;
    pintor.setSize(ancho, alto, false);
    /* metros que caben a lo ancho: en celular, el claro; en pantallas grandes, también las escaleras */
    const metros = 39 + 14 * Math.min(1, Math.max(0, (ancho - 500) / 700));
    const porMetro = ancho / metros;
    camara.aspect = ancho / alto;
    camara.fov = (Math.atan(alto / porMetro / 2 / DISTANCIA) * 360) / Math.PI;
    /* el pie de las columnas queda a esta altura del borde inferior */
    const base = 34 + ancho * 0.024;
    const horizonte = alto - base - OJO * porMetro;
    camara.setViewOffset(ancho, alto, 0, alto / 2 - horizonte, ancho, alto);
    pide();
    if (!cuadro && lista) dibujaFijo();
  }
  const tamano = new ResizeObserver(mide);
  tamano.observe(lienzo);
  quieto.addEventListener("change", pide);

  /* prepara los materiales sin detener la página */
  const preparada = pintor.compileAsync(escena, camara).then(() => {
    lista = true;
    dibujaFijo();
    pide();
  });

  return {
    preparada,
    actualiza(estado: Estado) {
      estado.etapas.forEach((lista, i) => {
        if (lista && !meta.etapas[i] && !estado.enUso) brillos[i] = 1;
      });
      if (estado.enUso !== meta.enUso) caminando = estado.enUso ? 0 : Infinity;
      if (estado.enUso) rodando = 0;
      meta = estado;
      pide();
    },
    muestra(si: boolean) {
      visible = si;
      pide();
    },
    quita() {
      visible = false;
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      quieto.removeEventListener("change", pide);
      pintor.dispose();
    },
  };
}
