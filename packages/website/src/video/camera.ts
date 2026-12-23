import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import { places } from "../bug-map/scene";
import { ENDING, DURATION, IGNITION, MEANING, PLUNGE, PROMPT, STOPS, WIDE } from "./beats";
import { createChase, type Pose, UP } from "./chase";
import { getProgress, lerp } from "./motion";

export const chase = createChase(STOPS, places, DURATION);
const FIRST_HIT = STOPS[0].hit;
const LAST_HIT = STOPS[STOPS.length - 1].hit;
const firstBug = chase.getSpot(0);
// The map is centered on the origin.
const center = new Vector3();
const WIDE_ROLL = -0.95;

// Only ever speeds up, so the hit is what stops it.
const easeDive = (amount: number) => amount ** 3.2;
// Backs off slowly, snaps away, then coasts.
const easePullOut = (amount: number) =>
  amount < 0.36 ? 0.42 * (amount / 0.36) ** 2.8 : 1 - 0.58 * ((1 - amount) / 0.64) ** 3.2;

const getRush = (time: number, start: number, seconds: number) =>
  Math.sin(Math.PI * getProgress(time, start, seconds, (amount) => amount)) ** 2;

export const getImpact = (time: number) => (time < FIRST_HIT ? 0 : chase.getImpact(time));

// Backs away at a steady rate of zoom, so a long pull-out never lurches.
const zoomOut = (pose: Pose, far: Vector3, amount: number) => {
  const near = pose.position.clone().sub(pose.target);
  const away = near.clone().normalize().lerp(far.clone().normalize(), amount).normalize();
  const distance = Math.exp(lerp(Math.log(near.length()), Math.log(far.length()), amount));
  pose.target.lerp(center, amount);
  pose.position.copy(pose.target).addScaledVector(away, distance);
};

// Bobs like a camera carried by hand, harder at speed and right after a hit.
const bobPose = (pose: Pose, time: number, impact: number, calm: number) => {
  const reach = pose.position.distanceTo(pose.target);
  const bob = (0.006 + 0.012 * pose.speed) * (1 - 0.85 * calm);
  const shake = 0.012 * impact;
  const sway =
    bob * (Math.sin(time * 3.1) + 0.5 * Math.sin(time * 7.3 + 1)) + shake * Math.sin(time * 61);
  const lift =
    bob * (Math.sin(time * 6.2 + 0.6) + 0.4 * Math.sin(time * 11.7)) +
    shake * Math.sin(time * 73 + 2);
  const view = pose.target.clone().sub(pose.position).normalize();
  const right = view.clone().cross(pose.up).normalize();
  pose.target.addScaledVector(right, sway * reach).addScaledVector(right.cross(view), lift * reach);
  pose.roll += sway * 0.9;
  return pose;
};

const getWideOffset = (time: number) => {
  // Wheels around the map as the prompt flies out of it, and again as the logo lands.
  const wheel = getProgress(time, PROMPT.start - 1, 2.6);
  const last = getProgress(time, ENDING - 0.5, 2.4);
  const yaw = 0.25 + (time - WIDE) * 0.05 + 1.1 * wheel + 0.7 * last;
  const away = 2.25 - (time - WIDE) * 0.03 - 0.35 * wheel;
  return new Vector3(-Math.sin(yaw) * away, 0, Math.cos(yaw) * away);
};

export const getPose = (time: number): Pose => {
  const pose = chase.getPose(time);
  const out = getProgress(time, IGNITION, WIDE - IGNITION, easePullOut);
  const impact = getImpact(time) * (1 - out);
  // Waits in front of the map with the first bug dead ahead, then falls straight into it.
  const dive = getProgress(time, PLUNGE, FIRST_HIT - PLUNGE, easeDive);
  if (dive < 1) {
    const near = pose.position.clone().sub(pose.target);
    const away = near
      .clone()
      .normalize()
      .lerp(firstBug.clone().normalize(), 0.8 * (1 - dive))
      .normalize();
    pose.position
      .copy(pose.target)
      .addScaledVector(away, lerp(1.25 - 0.09 * time, near.length(), dive));
    pose.roll += (0.35 - 0.05 * time) * (1 - dive);
    pose.fov = lerp(44, 92, dive ** 1.5);
    pose.speed = dive ** 1.2;
  } else {
    // Brakes hard: the lens snaps back as the first bug bursts.
    pose.fov += 48 * Math.exp(-(time - FIRST_HIT) * 9);
    pose.speed = Math.max(pose.speed, Math.exp(-(time - FIRST_HIT) * 7));
  }
  // Leans in on the last bug with a long lens before letting go.
  pose.fov =
    lerp(pose.fov, 34, getProgress(time, LAST_HIT + 0.05, IGNITION - LAST_HIT + 0.1)) - impact * 5;
  if (out > 0) {
    zoomOut(pose, getWideOffset(time), out);
    pose.up.lerp(UP, out).normalize();
    pose.roll = lerp(pose.roll, WIDE_ROLL, out);
    const rush = getRush(time, IGNITION, WIDE - IGNITION);
    pose.fov = lerp(pose.fov, 34, out) + rush * 26;
    pose.speed =
      lerp(pose.speed, 0, out) +
      rush * 0.7 +
      0.35 * (getRush(time, PROMPT.start - 1, 2) + getRush(time, ENDING - 0.5, 1.8)) +
      0.1 * getRush(time, MEANING.start - 0.3, 1);
  }
  return bobPose(pose, time, impact, out);
};

// The light waits inside the map, then races the camera to the first bug.
const lightStart = firstBug.clone().addScaledVector(firstBug.clone().normalize(), 0.5);
export const getLight = (time: number) => {
  if (time >= FIRST_HIT) return chase.getSpot(chase.getHead(time));
  const leap = getProgress(time, PLUNGE - 0.15, FIRST_HIT - PLUNGE, (amount) => amount ** 2);
  return lightStart.clone().lerp(firstBug, leap);
};

export const placeCamera = (camera: PerspectiveCamera, pose: Pose) => {
  camera.position.copy(pose.position);
  camera.up.copy(pose.up);
  camera.lookAt(pose.target);
  camera.rotateZ(pose.roll);
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};
