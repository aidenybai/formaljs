import { createLight } from "../bug-map/light";
import { createRenderer } from "../bug-map/renderer";
import { type Bug, bugs, createBugScene, edges, getFeaturedBugs, places } from "../bug-map/scene";
import { createCamera } from "./camera";
import { ease, easeOut } from "./timing";

const PAPER: [number, number, number] = [0.039, 0.039, 0.039];
const MAX_PIXEL_RATIO = 2;
const IGNITES_AT = 3.4;
const CALMS_AT = 10.2;
const CLEARING = 0.075;

export interface Visit {
  slug: string;
  from: number;
  to: number;
}

export const createMap = (canvas: HTMLCanvasElement, visits: Visit[]) => {
  const stops = visits.map((visit) => ({
    ...visit,
    bug: bugs.findIndex((bug) => bug.slug === visit.slug),
  }));
  const featured = getFeaturedBugs(createBugScene(bugs)).map((bug: Bug) => bugs.indexOf(bug));
  const { route, getLight } = createLight(featured.map((index) => places[index]));
  const render = createRenderer(canvas, places, edges, route);
  const origin = places[featured[0]];
  const reaches = places.map((place) =>
    Math.hypot(...place.map((value, axis) => value - origin[axis])),
  );
  const getPose = createCamera(
    [
      { at: 0, seconds: 0, bug: undefined, zoom: 1 },
      ...stops.map((stop) => ({ at: stop.from - 0.65, seconds: 1, bug: stop.bug, zoom: 2.7 })),
      { at: stops[stops.length - 1].to - 0.1, seconds: 1.3, bug: undefined, zoom: 1 },
    ],
    -0.5,
  );
  const looks = new Float32Array(places.length * 2);

  return (time: number) => {
    const opacity = 1 - ease(time, 13, 13.5);
    canvas.style.opacity = `${opacity}`;
    if (time < IGNITES_AT - 0.4 || opacity === 0) {
      canvas.style.opacity = "0";
      return;
    }
    canvas.style.opacity = `${opacity * easeOut(time, IGNITES_AT - 0.4, IGNITES_AT + 0.2)}`;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);

    // A wave spreads out from the same bug as the fire, and puts it out.
    const front = (time - CALMS_AT) * 1.05;
    for (const [index, reach] of reaches.entries()) {
      const gap = front - reach;
      looks[index * 2] = 1 - Math.min(1, Math.max(0, gap / 0.16));
      looks[index * 2 + 1] = 1 + 1.1 * Math.exp(-((gap / 0.09) ** 2));
    }
    let dim = 1;
    let focus = -1;
    for (const stop of stops) {
      const amount =
        ease(time, stop.from - 0.35, stop.from + 0.1) *
        (1 - ease(time, stop.to - 0.2, stop.to + 0.2));
      dim -= amount * 0.62;
      // The cubes around this one, and between it and the camera, make room for it.
      const [across, down, depth] = places[stop.bug];
      const radius = Math.hypot(across, depth);
      for (const [index, place] of places.entries()) {
        const near = ((place[0] - across) * across + (place[2] - depth) * depth) / radius;
        const side = ((place[2] - depth) * across - (place[0] - across) * depth) / radius;
        const gap = Math.hypot(side, place[1] - down, Math.min(0, near));
        if (gap < CLEARING) looks[index * 2 + 1] *= 1 - amount * (1 - gap / CLEARING) ** 0.3;
      }
      looks[stop.bug * 2 + 1] = Math.max(1, looks[stop.bug * 2 + 1]);
      looks[stop.bug * 2] += amount * 0.6;
      looks[stop.bug * 2 + 1] += amount * 2.2;
      if (amount > 0.5) focus = stop.bug;
    }
    const pose = getPose(time);
    const scale = (Math.min(width * 0.43, height * 0.36) * pose.zoom) / 0.97;
    const light = getLight(0);
    render({
      width,
      height,
      yaw: pose.yaw,
      pitch: 0,
      scale,
      left: width / 2,
      top: height * pose.middle - pose.down * scale,
      ignition: Math.max(0, time - IGNITES_AT) * 1.5,
      ripple: light.ripple,
      head: { ...light.head, power: 0 },
      isDark: true,
      paper: PAPER,
      dim: Math.max(0.38, dim),
      states: looks,
      focus,
    });
  };
};
