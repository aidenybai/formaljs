import data from "./bugs.json";

interface Logo {
  viewBox: string;
  path: string;
}

export interface Bug {
  slug: string;
  project: string;
  stars: number;
  title: string;
  logo: Logo | undefined;
}

export type Place = [across: number, down: number, depth: number];

export interface Rotation {
  yaw: number;
  pitch: number;
}

export interface BugMarker {
  bug: Bug;
  index: number;
  left: number;
  top: number;
  depth: number;
}

const logos = new Map<string, Logo>(Object.entries(data.logos));
export const bugs: Bug[] = data.bugs.map((bug) => ({ ...bug, logo: logos.get(bug.project) }));
const bugPoints = data.bugs.map((bug) => bug.point);

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

const RADIUS = Math.max(...bugPoints.map((point) => Math.hypot(point[0], point[1], point[2])));
const ROLL = Math.PI / 6;
const MAX_FEATURED = 7;
const MIN_SPACING = 0.35;
const MAX_LINK = 0.28;
const LABEL_GAP_PX = 10;
const ACTIVE_GAP_PX = 18;
// How far the map reaches from its center. It stays the same, so that the map keeps its size.
const REACH = 0.97;

const offCenter = bugPoints.map((point) => {
  const horizontal = (point[2] * Math.cos(ROLL) - point[1] * Math.sin(ROLL)) / RADIUS;
  const vertical = (point[1] * Math.cos(ROLL) + point[2] * Math.sin(ROLL)) / RADIUS;
  return {
    horizontal,
    vertical,
    depth: -point[0] / RADIUS,
  };
});

const getMiddle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
const middle = {
  horizontal: getMiddle(offCenter.map((position) => position.horizontal)),
  vertical: getMiddle(offCenter.map((position) => position.vertical)),
  depth: getMiddle(offCenter.map((position) => position.depth)),
};
// Centered, so that the map turns in place.
const positions = offCenter.map((position) => ({
  horizontal: position.horizontal - middle.horizontal,
  vertical: position.vertical - middle.vertical,
  depth: position.depth - middle.depth,
}));

export const places = positions.map(({ horizontal, vertical, depth }): Place => [
  horizontal,
  vertical,
  depth,
]);

const getDistance = (first: number, second: number) =>
  Math.hypot(
    positions[first].horizontal - positions[second].horizontal,
    positions[first].vertical - positions[second].vertical,
    positions[first].depth - positions[second].depth,
  );

export const edges = bugPoints.flatMap((point, index) => {
  const nearest = point[3];
  const isRepeated = nearest < index && bugPoints[nearest][3] === index;
  return isRepeated || getDistance(index, nearest) > MAX_LINK ? [] : [{ from: index, to: nearest }];
});

export const createBugScene = (matches: Bug[]) => {
  const matching = new Set(matches);
  const points: BugMarker[] = bugs.map((bug, index) => ({ bug, index, left: 0, top: 0, depth: 0 }));
  const shown = points.filter((point) => matching.has(point.bug));
  const markers = new Map(shown.map((point) => [point.bug, point]));
  return { points, shown, markers };
};

export type BugScene = ReturnType<typeof createBugScene>;

export const getFeaturedBugs = (plot: BugScene) => {
  const featured: BugMarker[] = [];
  const candidates = plot.shown
    .filter((point) => point.bug.logo)
    .sort((first, second) => second.bug.stars - first.bug.stars);
  for (const point of candidates) {
    if (featured.length === MAX_FEATURED) break;
    const isCrowded = featured.some(
      (other) =>
        other.bug.project === point.bug.project ||
        getDistance(other.index, point.index) < MIN_SPACING,
    );
    if (!isCrowded) featured.push(point);
  }
  return featured.map((point) => point.bug);
};

interface View {
  width: number;
  height: number;
  rotation: Rotation;
}

// Places every bug on the canvas, and returns the frame that the shaders use to do the same.
export const projectBugs = (points: BugMarker[], view: View) => {
  const cosine = Math.cos(view.rotation.yaw);
  const sine = Math.sin(view.rotation.yaw);
  const tilt = Math.sin(view.rotation.pitch);
  const level = Math.cos(view.rotation.pitch);
  const scale = Math.min(view.width * 0.43, view.height * 0.42) / REACH;
  const top = view.height * 0.47;
  let start = Infinity;
  let end = -Infinity;
  for (const [index, position] of positions.entries()) {
    const distance = position.depth * cosine - position.horizontal * sine;
    const depth = position.vertical * tilt + distance * level;
    const perspective = 1 / (1 - depth * 0.5);
    const across = (position.horizontal * cosine + position.depth * sine) * perspective * scale;
    const down = position.vertical * level - distance * tilt;
    const point = points[index];
    point.left = across;
    start = Math.min(start, across);
    end = Math.max(end, across);
    point.top = top + down * perspective * scale;
    point.depth = depth;
  }
  // The map is lopsided, so the middle of what shows moves as it turns.
  const left = view.width / 2 - (start + end) / 2;
  for (const point of points) point.left += left;
  return { scale, top, left };
};

interface Labels {
  plot: BugScene;
  featured: Bug[];
  hovered: Bug | undefined;
  labels: Map<Bug, HTMLAnchorElement>;
  width: number;
  height: number;
}

export const placeLabels = (scene: Labels) => {
  const placed: { left: number; top: number }[] = [];
  const focus = scene.hovered && scene.plot.markers.get(scene.hovered);
  const labeled = [...scene.labels.keys()]
    .flatMap((bug) => scene.plot.markers.get(bug) ?? [])
    .sort(
      (first, second) =>
        Number(second === focus) - Number(first === focus) || second.depth - first.depth,
    );
  for (const point of labeled) {
    const isActive = point === focus;
    const isFeatured = scene.featured.includes(point.bug);
    const label = scene.labels.get(point.bug);
    if (!label) continue;
    const inset = isActive ? 138 : 70;
    const left = clamp(point.left, inset, scene.width - inset);
    const gap = isActive ? ACTIVE_GAP_PX : LABEL_GAP_PX;
    const top = point.top + (isFeatured ? gap : -gap);
    const isVisible =
      isActive ||
      (point.left > 0 &&
        point.left < scene.width &&
        point.top > 0 &&
        point.top < scene.height * 0.9 &&
        placed.every(
          (other) => Math.abs(other.top - top) > 30 || Math.abs(other.left - left) > 116,
        ));
    if (isVisible) placed.push({ left, top });
    label.style.transform = `translate(${left}px, ${top}px) translate(-50%, ${isFeatured ? 0 : -100}%)`;
    label.style.opacity = isVisible ? (isActive ? "1" : `${0.825 + point.depth * 0.175}`) : "0";
    label.style.pointerEvents = isVisible ? "auto" : "none";
  }
};
