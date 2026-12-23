import type { IUniform, Material, ShaderMaterialParameters } from "three";
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  DepthTexture,
  DoubleSide,
  Float32BufferAttribute,
  FloatType,
  HalfFloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { edges, places } from "../bug-map/scene";
import { ENDING, hits, IGNITION, MEANING, PLUNGE, STOPS, WIDE } from "./beats";
import { chase, getImpact, getLight, getPose, placeCamera } from "./camera";
import { clamp, createRandom, getProgress, lerp } from "./motion";
import {
  COMET_FRAGMENT,
  COMET_VERTEX,
  CUBE_FRAGMENT,
  CUBE_VERTEX,
  DUST_FRAGMENT,
  DUST_VERTEX,
  FINISH_FRAGMENT,
  LENS_FRAGMENT,
  LINK_FRAGMENT,
  LINK_VERTEX,
  SCREEN_VERTEX,
} from "./shaders";

const ROUTE_PIECES = 420;
const DUST = 5200;
const NEAR = 0.01;
const FAR = 9;
// How long the shutter stays open, in seconds.
const SHUTTER = 0.022;
// Caps the picture's height, which keeps every frame quick enough for 60 fps.
const MOST_LINES = 1080;
const FIRST_HIT = STOPS[0].hit;

interface Piece {
  start: Vector3;
  end: Vector3;
  hits: [number, number];
}

const setInstances = (
  geometry: InstancedBufferGeometry,
  name: string,
  values: number[],
  size: number,
) => geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(values), size));

const createMesh = (geometry: BufferGeometry, material: Material) => {
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
};

// The route as one long link, which lights up as the light runs down it.
const getRoute = (): Piece[] => {
  const last = STOPS.length - 1;
  // The second the light reaches a spot, by halving, since the light never turns back.
  const getArrival = (head: number) => {
    let early = FIRST_HIT;
    let late = STOPS[last].hit;
    for (let step = 0; step < 24; step++) {
      const middle = (early + late) / 2;
      if (chase.getHead(middle) < head) early = middle;
      else late = middle;
    }
    return late;
  };
  return Array.from({ length: ROUTE_PIECES }, (_piece, index) => {
    const from = (index / ROUTE_PIECES) * last;
    const to = ((index + 1) / ROUTE_PIECES) * last;
    return {
      start: chase.getSpot(from),
      end: chase.getSpot(to),
      hits: [getArrival(from), getArrival(to)],
    };
  });
};

export const createWorld = (canvas: HTMLCanvasElement) => {
  const getRandom = createRandom(7);
  const points = places.map((place) => new Vector3(...place));
  const world = {
    time: { value: 0 },
    head: { value: new Vector3() },
    power: { value: 0 },
    lift: { value: 1 },
    veil: { value: 1 },
    calm: { value: MEANING.start - 0.15 },
    formal: { value: ENDING - 0.1 },
    heart: { value: new Vector3() },
    red: { value: new Vector3(1, 0.13, 0.11) },
  };
  const screenHeight = { value: 1080 };
  const comet = { value: 0 };

  const createCubes = () => {
    const box = new BoxGeometry(1, 1, 1);
    const geometry = new InstancedBufferGeometry();
    geometry.index = box.index;
    for (const name of ["position", "normal", "uv"])
      geometry.setAttribute(name, box.getAttribute(name));
    geometry.instanceCount = points.length;
    setInstances(geometry, "center", places.flat(), 3);
    const seeds = places.map(() => getRandom());
    setInstances(geometry, "seed", seeds, 1);
    setInstances(geometry, "hit", hits, 1);
    return createMesh(
      geometry,
      new ShaderMaterial({
        uniforms: { ...world, size: { value: 0.0135 }, spread: { value: IGNITION } },
        vertexShader: CUBE_VERTEX,
        fragmentShader: CUBE_FRAGMENT,
      }),
    );
  };

  const linkMaterials: ShaderMaterial[] = [];
  const createLinks = (pieces: Piece[], width: number, gain: number) => {
    const geometry = new InstancedBufferGeometry();
    const corners = [0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0];
    geometry.setAttribute("position", new Float32BufferAttribute(corners, 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.instanceCount = pieces.length;
    const starts = pieces.flatMap((piece) => piece.start.toArray());
    const ends = pieces.flatMap((piece) => piece.end.toArray());
    const lit = pieces.flatMap((piece) => piece.hits);
    setInstances(geometry, "start", starts, 3);
    setInstances(geometry, "end", ends, 3);
    setInstances(geometry, "hits", lit, 2);
    const material = new ShaderMaterial({
      uniforms: {
        ...world,
        width: { value: width },
        gain: { value: gain },
        pixel: { value: 0.001 },
      },
      vertexShader: LINK_VERTEX,
      fragmentShader: LINK_FRAGMENT,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    linkMaterials.push(material);
    return createMesh(geometry, material);
  };

  const createPoints = (
    geometry: BufferGeometry,
    settings: Pick<
      ShaderMaterialParameters,
      "uniforms" | "vertexShader" | "fragmentShader" | "depthTest"
    >,
  ) => {
    const material = new ShaderMaterial({
      ...settings,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const cloud = new Points(geometry, material);
    cloud.frustumCulled = false;
    return cloud;
  };

  const createDust = () => {
    const geometry = new BufferGeometry();
    const spots = Array.from({ length: DUST }, () => {
      const near = places[Math.floor(getRandom() * places.length)];
      return near.map((value) => value + (getRandom() + getRandom() + getRandom() - 1.5) * 0.34);
    });
    const seeds = spots.map(() => getRandom());
    geometry.setAttribute("position", new Float32BufferAttribute(spots.flat(), 3));
    geometry.setAttribute("seed", new Float32BufferAttribute(seeds, 1));
    return createPoints(geometry, {
      uniforms: { ...world, height: screenHeight },
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
    });
  };

  // The light itself, so there's always something to follow between two bugs.
  const createComet = () => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute([0, 0, 0], 3));
    return createPoints(geometry, {
      uniforms: { head: world.head, red: world.red, comet, height: screenHeight },
      vertexShader: COMET_VERTEX,
      fragmentShader: COMET_FRAGMENT,
      depthTest: false,
    });
  };

  const scene = new Scene();
  scene.add(
    createCubes(),
    createLinks(
      edges.map(({ from, to }) => ({
        start: points[from],
        end: points[to],
        hits: [hits[from], hits[to]],
      })),
      0.0007,
      0.9,
    ),
    createLinks(getRoute(), 0.0019, 1.5),
    createDust(),
    createComet(),
  );

  const camera = new PerspectiveCamera(46, 16 / 9, NEAR, FAR);
  const renderer = new WebGLRenderer({ canvas, antialias: false });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 1);

  const sharp = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: 4,
    depthTexture: new DepthTexture(1, 1, FloatType),
  });
  const soft = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.42, 0.5, 0.75);

  const createScreen = (fragmentShader: string, uniforms: Record<string, IUniform>) => {
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: SCREEN_VERTEX,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    return new FullScreenQuad(material);
  };
  const focus = { value: 1 };
  const aperture = { value: 0 };
  const resolution = { value: new Vector2() };
  const lens = createScreen(LENS_FRAGMENT, {
    picture: { value: sharp.texture },
    depth: { value: sharp.depthTexture },
    range: { value: new Vector2(NEAR, FAR) },
    focus,
    aperture,
    resolution,
  });
  const toWorld = { value: new Matrix4() };
  const toEarlier = { value: new Matrix4() };
  const speed = { value: 0 };
  const punch = { value: 0 };
  const finish = createScreen(FINISH_FRAGMENT, {
    picture: { value: soft.texture },
    depth: { value: sharp.depthTexture },
    toWorld,
    toEarlier,
    speed,
    punch,
    time: world.time,
  });

  let sizeKey = "";
  const resize = () => {
    const ratio = Math.min(devicePixelRatio, MOST_LINES / innerHeight);
    const key = `${innerWidth}x${innerHeight}x${ratio}`;
    if (key === sizeKey) return;
    sizeKey = key;
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    const width = Math.round(innerWidth * ratio);
    const height = Math.round(innerHeight * ratio);
    sharp.setSize(width, height);
    soft.setSize(width, height);
    bloom.setSize(width / 2, height / 2);
    resolution.value.set(width, height);
    camera.aspect = innerWidth / innerHeight;
    screenHeight.value = height;
  };

  const draw = (time: number) => {
    resize();
    placeCamera(camera, getPose(Math.max(0, time - SHUTTER)));
    toEarlier.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const pose = getPose(time);
    placeCamera(camera, pose);
    toWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);

    const impact = getImpact(time);
    const pullOut = getProgress(time, IGNITION, WIDE - IGNITION);
    const flight = clamp((chase.getHead(time) % 1) * 30);
    world.time.value = time;
    world.head.value.copy(getLight(time));
    comet.value =
      time < FIRST_HIT
        ? 1.7 * getProgress(time, PLUNGE - 0.4, 0.4)
        : flight * (1 - getProgress(time, IGNITION, 0.3));
    world.power.value =
      getProgress(time, PLUNGE - 0.5, 0.7) *
      (1 + 0.9 * impact) *
      (1 - getProgress(time, IGNITION + 0.6, 1));
    world.lift.value = lerp(1.9, 1, getProgress(time, PLUNGE, FIRST_HIT - PLUNGE));
    // The map waits in the dark behind the opening line.
    world.veil.value = lerp(
      0.42 * getProgress(time, 0.1, 1.6),
      1,
      getProgress(time, PLUNGE - 0.25, 0.5),
    );

    const target = time < PLUNGE ? pose.target : world.head.value;
    focus.value = pose.position.distanceTo(target);
    aperture.value = lerp(0.0125, 0.002, pullOut);
    speed.value = pose.speed;
    punch.value = impact * (1 - pullOut);
    for (const material of linkMaterials)
      material.uniforms.pixel.value =
        (Math.tan((pose.fov * Math.PI) / 360) * 1.5) / resolution.value.y;

    renderer.setRenderTarget(sharp);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(soft);
    lens.render(renderer);
    bloom.render(renderer, soft, soft, 0, false);
    renderer.setRenderTarget(null);
    finish.render(renderer);
  };

  const projected = new Vector3();
  // Where a bug is in the window, in pixels.
  const getSpot = (bug: number) => {
    projected.copy(points[bug]);
    const away = projected.distanceTo(camera.position);
    projected.project(camera);
    return {
      left: ((projected.x + 1) * innerWidth) / 2,
      top: ((1 - projected.y) * innerHeight) / 2,
      away,
      isAhead: projected.z < 1,
    };
  };

  return { draw, getSpot };
};
