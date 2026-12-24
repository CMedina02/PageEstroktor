import {
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Euler,
  Group,
  HalfFloatType,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { azar, serie } from "./azar";

const FORMAS = 4;
const HOJAS = 420;
const LADO = 256;

/** Dibuja un árbol completo una sola vez y devuelve su imagen: así el fondo casi no cuesta. */
function retrata(pintor: WebGLRenderer, semilla: number) {
  const al = azar(semilla);
  const escena = new Scene();
  const hojas = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshLambertMaterial(), HOJAS);
  const [matriz, color] = [new Matrix4(), new Color()];
  /* el follaje se reparte en la superficie de varias copas encimadas */
  const copas = serie(6).map((i) => ({
    centro: new Vector3((al() - 0.5) * 0.5, 0.52 + al() * 0.26, (al() - 0.5) * 0.4),
    radio: i ? 0.12 + al() * 0.08 : 0.24,
  }));
  for (const i of serie(HOJAS)) {
    const { centro, radio } = copas[i % copas.length];
    const [vuelta, alza] = [al() * Math.PI * 2, al() * 2 - 1];
    const plano = Math.sqrt(1 - alza * alza);
    const punto = new Vector3(Math.cos(vuelta) * plano, alza * 0.8, Math.sin(vuelta) * plano)
      .multiplyScalar(radio * (0.75 + al() * 0.35))
      .add(centro);
    const hoja = 0.018 + al() * 0.026;
    matriz.compose(
      punto,
      new Quaternion().setFromEuler(new Euler(al() * 6, al() * 6, 0)),
      new Vector3(hoja * 1.5, hoja * 0.8, hoja),
    );
    hojas.setMatrixAt(i, matriz);
    hojas.setColorAt(i, color.set("#24413f").multiplyScalar(0.6 + al() * 0.8));
  }
  const tronco = new Mesh(
    new CylinderGeometry(0.014, 0.026, 0.55, 8).translate(0, 0.27, 0),
    new MeshLambertMaterial({ color: "#2b2a29" }),
  );
  const sol = new DirectionalLight("#ffe3c8", 2.4);
  sol.position.set(-1, 0.9, 1);
  escena.add(hojas, tronco, sol, new HemisphereLight("#a9c4db", "#24313c", 1.3));

  const imagen = new WebGLRenderTarget(LADO, LADO, {
    samples: 4,
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  });
  const camara = new OrthographicCamera(-0.5, 0.5, 1, 0, -2, 2);
  pintor.setRenderTarget(imagen);
  pintor.setClearColor("#1a2f33", 0);
  pintor.clear();
  pintor.render(escena, camara);
  pintor.setRenderTarget(null);
  hojas.dispose();
  return imagen.texture;
}

/** Árboles a los lados del camino y al fondo, de frente a la cámara. */
export function creaArboles(pintor: WebGLRenderer, giro: number) {
  const al = azar(41);
  const lugares: Matrix4[][] = serie(FORMAS).map(() => []);
  const frente = new Quaternion().setFromEuler(new Euler(0, giro, 0));
  serie(620)
    .map((i) => {
      const fondo = i > 170;
      const z = fondo ? -75 - al() * 190 : -20 - al() * 60;
      const x = (al() < 0.5 ? -1 : 1) * (fondo ? 19 + al() * 190 : 25 + al() * 65);
      return { x, z, alto: 5 + al() * 4.5, ancho: 0.95 + al() * 0.5, forma: Math.floor(al() * FORMAS) };
    })
    .forEach(({ x, z, alto, ancho, forma }) =>
      lugares[forma].push(
        new Matrix4().compose(new Vector3(x, -0.1, z), frente, new Vector3(alto * ancho, alto, 1)),
      ),
    );
  const bosque = new Group();
  lugares.forEach((matrices, i) => {
    const material = new MeshBasicMaterial({
      map: retrata(pintor, 11 + i * 17),
      alphaTest: 0.45,
      alphaToCoverage: true,
      side: DoubleSide,
    });
    const malla = new InstancedMesh(new PlaneGeometry().translate(0, 0.5, 0), material, matrices.length);
    matrices.forEach((matriz, k) => malla.setMatrixAt(k, matriz));
    malla.frustumCulled = false;
    bosque.add(malla);
  });
  return bosque;
}
