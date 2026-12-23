import {
  Box3,
  Group,
  type Material,
  Mesh,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

/** Draws the sensor in a square. It knows the model, its light and the camera, not the page. */
export interface Look {
  /** Degrees. */
  turn: number;
  tilt: number;
  /** Seconds since it appeared: the floating and the blinking light. */
  time: number;
}

export interface Drawing {
  /** Side of the square in CSS pixels, and pixels per CSS pixel. */
  fit: (side: number, ratio: number) => void;
  draw: (look: Look) => void;
  dispose: () => void;
}

/** How it rests, and how it is in the picture shown meanwhile (espera.webp). */
export const REST = { turn: -40, tilt: 24 };

const FILES = '/folleto/sensor';
const FIELD_OF_VIEW = 22;
const RAD = Math.PI / 180;

/** Comes on at once, fades slowly, stays off: 0 to 1. It starts lit, like the picture. */
const lightAt = (time: number): number => {
  const f = (time / 3.2 + 0.05) % 1;
  if (f < 0.05) return f / 0.05;
  if (f < 0.12) return 1;
  return f < 0.5 ? (1 - (f - 0.12) / 0.38) ** 2.4 : 0;
};

/** Throws without WebGL, or if a file does not arrive: the picture stays. */
export const createDrawing = async (canvas: HTMLCanvasElement): Promise<Drawing> => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); // before the download
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;

  const [{ scene: model }, studio] = await Promise.all([
    new GLTFLoader().loadAsync(`${FILES}/sensor.glb`),
    new HDRLoader().loadAsync(`${FILES}/estudio.hdr`),
  ]);

  const scene = new Scene();
  const maker = new PMREMGenerator(renderer);
  scene.environment = maker.fromEquirectangular(studio).texture;
  // The lamps were placed around the sensor as it rests; they stay put when it turns.
  scene.environmentRotation.set(REST.tilt * RAD, REST.turn * RAD, 0);
  maker.dispose();
  studio.dispose();

  let light: Material | undefined;
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    if (part.material.name === 'Luz') light = part.material;
    // The label is seen at an angle: without this its letters blur.
    if (part.material.map) part.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // The brushed steel: as it comes, each line shines on its own and it looks like a pile of paper.
    if (part.material.metalness && part.material.normalMap) {
      part.material.roughness = 0.5;
      part.material.normalScale.multiplyScalar(0.3);
    }
  });

  // Whatever its measures and wherever its origin is: centred, in a sphere of
  // radius 1, so it fits the square however it is turned.
  const { center, radius } = new Box3().setFromObject(model).getBoundingSphere(new Sphere());
  model.position.sub(center);
  const body = new Group().add(model);
  body.scale.setScalar(1 / radius);
  scene.add(body);

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 20);
  camera.position.z = 1.05 / Math.sin((FIELD_OF_VIEW / 2) * RAD); // 5 % of room, to float in

  return {
    fit: (side, ratio) => {
      renderer.setPixelRatio(ratio);
      renderer.setSize(side, side, false);
    },
    draw: ({ turn, tilt, time }) => {
      body.rotation.set(tilt * RAD, (turn + 2 * Math.sin(time * 0.5)) * RAD, 0);
      body.position.y = 0.04 * Math.sin(time * 0.9);
      if (light) light.opacity = lightAt(time);
      renderer.render(scene, camera);
    },
    dispose: () => {
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
};
