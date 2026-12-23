import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import type { Stop } from "./beats";
import { clamp, lerp } from "./motion";

const STEPS_PER_SECOND = 240;
// Seconds the rig gets to settle before the first hit.
const WARM_UP = 3;
// The site draws y downward.
export const UP = new Vector3(0, -1, 0);

interface Angle {
  // How far behind, beside and above the light the camera wants to sit.
  back: number;
  side: number;
  rise: number;
}

// Low, high, tight and long by turns, so no two arrivals look alike.
const ANGLES: Angle[] = [
  { back: 0.15, side: 0.07, rise: -0.05 },
  { back: 0.17, side: -0.1, rise: 0.09 },
  { back: 0.12, side: 0.11, rise: -0.08 },
  { back: 0.2, side: -0.06, rise: 0.1 },
  { back: 0.13, side: 0.1, rise: -0.06 },
  { back: 0.16, side: 0.1, rise: 0.08 },
  { back: 0.14, side: -0.08, rise: -0.06 },
];

export interface Pose {
  position: Vector3;
  target: Vector3;
  up: Vector3;
  roll: number;
  fov: number;
  // How fast the camera moves, from 0 to 1.
  speed: number;
}

export interface Chase {
  // How far along the route the light is, counted in stops. It waits at a stop, then shoots off.
  getHead: (time: number) => number;
  getSpot: (head: number) => Vector3;
  getPose: (time: number) => Pose;
  // Jumps to 1 on each hit, then fades.
  getImpact: (time: number) => number;
}

// Films a light that runs from stop to stop, with a rig on springs: it falls behind when the light
// bolts, then swings in late.
export const createChase = (stops: Stop[], places: number[][], end: number): Chase => {
  const last = stops.length - 1;
  const first = stops[0].hit;
  const route = new CatmullRomCurve3(
    stops.map((stop) => new Vector3(...places[stop.target])),
    false,
    "centripetal",
  );

  const getLeg = (time: number) =>
    Math.max(
      0,
      stops.findLastIndex((stop) => time >= stop.hit),
    );
  const getHead = (time: number) => {
    const leg = getLeg(time);
    if (leg === last) return last;
    const { leaves } = stops[leg];
    return leg + clamp((time - leaves) / (stops[leg + 1].hit - leaves)) ** 1.7;
  };
  const getSpot = (head: number) => route.getPoint(clamp(head / last));

  const getMount = (time: number) => {
    const head = getHead(time);
    const leg = Math.min(last - 1, Math.floor(head));
    const blend = MathUtils.smoothstep(head - leg, 0, 1);
    const from = ANGLES[leg];
    const to = ANGLES[leg + 1];
    const tangent = route.getTangent(clamp(head / last, 0.002, 0.998));
    const side = new Vector3().crossVectors(tangent, UP).normalize();
    const waited = Math.max(0, time - stops[getLeg(time)].hit);
    return tangent
      .multiplyScalar(-lerp(from.back, to.back, blend))
      .addScaledVector(side, lerp(from.side, to.side, blend))
      .addScaledVector(UP, lerp(from.rise, to.rise, blend))
      .applyAxisAngle(UP, Math.min(waited, 1) * 0.22)
      .add(getSpot(head));
  };

  const step = 1 / STEPS_PER_SECOND;
  const start = first - WARM_UP;
  const position = getMount(start);
  const target = getSpot(0);
  const velocity = new Vector3();
  const turn = new Vector3();
  const force = new Vector3();
  const side = new Vector3();
  const view = new Vector3();
  const up = UP.clone();
  let roll = 0;
  let rollSpeed = 0;
  let fov = 44;
  let speed = 0;
  const poses: Pose[] = [];
  for (let index = 0; index <= (end - start) * STEPS_PER_SECOND + 1; index++) {
    const time = start + index * step;
    // The springs tighten as the hits speed up.
    const pull = lerp(8.5, 14, clamp((time - first) / (stops[last].hit - first)));
    force
      .copy(getMount(time))
      .sub(position)
      .multiplyScalar(pull * pull);
    velocity.addScaledVector(force.addScaledVector(velocity, -1.45 * pull), step);
    position.addScaledVector(velocity, step);
    const aim = pull * 2.3;
    force
      .copy(getSpot(getHead(time)))
      .sub(target)
      .multiplyScalar(aim * aim);
    turn.addScaledVector(force.addScaledVector(turn, -1.6 * aim), step);
    target.addScaledVector(turn, step);

    // Carries the horizon along, since the route runs almost straight down in places.
    view.copy(target).sub(position).normalize();
    up.addScaledVector(UP, step * 1.2 * (1 - Math.abs(view.dot(UP))));
    up.addScaledVector(view, -up.dot(view)).normalize();
    side.copy(view).cross(up);
    const lean = clamp(turn.dot(side) * 0.75, -0.6, 0.6);
    rollSpeed += ((lean - roll) * 90 - rollSpeed * 13) * step;
    roll += rollSpeed * step;
    speed += (clamp(velocity.length() / 0.95) - speed) * step * 14;
    fov += (44 + 44 * speed - fov) * step * 16;
    poses.push({
      position: position.clone(),
      target: target.clone(),
      up: up.clone(),
      roll,
      fov,
      speed,
    });
  }

  return {
    getHead,
    getSpot,
    getPose: (time) => {
      const at = clamp(time - start, 0, end - start) * STEPS_PER_SECOND;
      const from = poses[Math.floor(at)];
      const to = poses[Math.floor(at) + 1];
      const blend = at - Math.floor(at);
      return {
        position: from.position.clone().lerp(to.position, blend),
        target: from.target.clone().lerp(to.target, blend),
        up: from.up.clone().lerp(to.up, blend),
        roll: lerp(from.roll, to.roll, blend),
        fov: lerp(from.fov, to.fov, blend),
        speed: lerp(from.speed, to.speed, blend),
      };
    },
    getImpact: (time) => {
      const hit = stops.findLast((stop) => stop.hit <= time)?.hit ?? -9;
      return Math.exp(-(time - hit) * 6.5);
    },
  };
};
