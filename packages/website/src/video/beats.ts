import { bugs, places } from "../bug-map/scene";
import { createRandom } from "./motion";

export interface Stop {
  // Which bug the light hits.
  target: number;
  // When it hits, and when it shoots off again, in seconds.
  hit: number;
  leaves: number;
}

export const DURATION = 20;
export const OPENING = 0.15;
// When the camera dives through the opening line at the first bug.
export const PLUNGE = 2.85;

const ROUTE = [
  { slug: "date-fns-year-zero-leap-day", hit: 3.65 },
  { slug: "dayjs-english-date-format-overwrite", hit: 5.15 },
  { slug: "antd-azerbaijani-time-range-dates", hit: 6.2 },
  { slug: "echarts-persian-january-bahman", hit: 7 },
  { slug: "slate-unhang-before-link-lost-mention", hit: 7.6 },
  { slug: "three-cubic-end-slope", hit: 8.1 },
  { slug: "chartjs-stepped-line-y-intersection", hit: 8.52 },
];

// When every bug starts to catch fire, and how far the fire spreads each second.
export const IGNITION = 8.78;
const SPREAD = 1.15;
export const WIDE = 10.4;

export const getBug = (slug: string) => {
  const index = bugs.findIndex((bug) => bug.slug === slug);
  if (index === -1) throw new Error(`The map has no bug ${slug}`);
  return index;
};

export const STOPS = ROUTE.map(({ slug, hit }, index): Stop => {
  const next = ROUTE[index + 1]?.hit;
  const leaves = next === undefined ? IGNITION + 0.3 : Math.max((hit + next) / 2, next - 0.8);
  return { target: getBug(slug), hit, leaves };
});

export const COUNT = { bugs: 9.75, projects: 10.35, end: 12.3 };
// When the fire goes out under the line about formal verification.
export const MEANING = { start: 12.55, end: 15.45 };
// When the first letter of the prompt lands, and how many seconds they all take.
export const PROMPT = { start: 15.95, seconds: 1, end: 18 };
// How long each letter flies.
export const FLIGHT = 0.8;
export const ENDING = 18.1;

// The second each bug catches fire: on its stop, or as the fire reaches it from the last one.
const getRandom = createRandom(11);
const origin = places[STOPS[STOPS.length - 1].target];
export const hits = places.map((place, index) => {
  const stop = STOPS.find((entry) => entry.target === index);
  if (stop) return stop.hit;
  const reach = Math.hypot(...place.map((value, axis) => value - origin[axis]));
  return IGNITION + reach / SPREAD + getRandom() * 0.16;
});
