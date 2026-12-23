import { type Place, places } from "../bug-map/scene";
import { ease } from "./timing";

interface Stop {
  // When the camera starts to move here, and how many seconds it takes.
  at: number;
  seconds: number;
  bug: number | undefined;
  zoom: number;
}

interface Pose {
  yaw: number;
  zoom: number;
  // How far below the center of the map the camera looks.
  down: number;
  middle: number;
}

const FULL_TURN = Math.PI * 2;

const getPose = (stop: Stop, yaw: number): Pose => {
  if (stop.bug === undefined) return { yaw, zoom: stop.zoom, down: 0, middle: 0.38 };
  const [across, down, depth]: Place = places[stop.bug];
  const facing = Math.atan2(-across, depth);
  return {
    // Turns the bug to the front, the shorter way around.
    yaw: facing + Math.round((yaw - facing) / FULL_TURN) * FULL_TURN,
    zoom: stop.zoom,
    down: down / (1 - Math.hypot(across, depth) * 0.5),
    middle: 0.42,
  };
};

export const createCamera = (stops: Stop[], start: number) => {
  let yaw = start;
  const poses = stops.map((stop) => {
    const pose = getPose(stop, yaw);
    yaw = pose.yaw;
    return pose;
  });
  return (time: number) => {
    const pose = { ...poses[0] };
    for (const [index, stop] of stops.entries()) {
      const amount = index === 0 ? 1 : ease(time, stop.at, stop.at + stop.seconds);
      const next = poses[index];
      pose.yaw += (next.yaw - pose.yaw) * amount;
      pose.zoom *= (next.zoom / pose.zoom) ** amount;
      pose.down += (next.down - pose.down) * amount;
      pose.middle += (next.middle - pose.middle) * amount;
    }
    return { ...pose, yaw: pose.yaw + 0.05 * Math.sin(time * 0.8) };
  };
};
