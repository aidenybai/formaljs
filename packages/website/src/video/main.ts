import { createLogo } from "../bug-map/bug-link";
import { bugs, createBugScene, getFeaturedBugs } from "../bug-map/scene";
import {
  COUNT,
  DURATION,
  ENDING,
  FLIGHT,
  IGNITION,
  MEANING,
  OPENING,
  PLUNGE,
  PROMPT,
  STOPS,
} from "./beats";
import { createInk, splitLetters } from "./ink";
import { clamp, createRandom, easeOut, getProgress, lerp } from "./motion";
import { createWorld } from "./world";

// The frame stays black for a moment first, so that the recording has room to trim.
const LEAD_SECONDS = 1;
const linear = (amount: number) => amount;

const find = (id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`The page has no #${id}`);
  return element;
};

const stage = find("stage");
const hint = find("hint");
const canvas = stage.querySelector("canvas");
if (!canvas) throw new Error("The page has no canvas");

const opening = find("opening");
const meaning = find("meaning");
const help = find("help");
const prompt = find("prompt");
const ending = find("ending");
const bugCount = find("bug-count");
const projectCount = find("project-count");
bugCount.textContent = `${bugs.length.toLocaleString("en-US")} bugs`;
projectCount.textContent = `${new Set(bugs.map((bug) => bug.project)).size} projects`;

await document.fonts.ready;
const world = createWorld(canvas);
const writeOpening = createInk(opening, OPENING, 0.027);
const writeBugCount = createInk(bugCount, COUNT.bugs, 0.03, 1.4);
const writeProjectCount = createInk(projectCount, COUNT.projects, 0.03, 1.4);
const writeMeaning = createInk(meaning, MEANING.start, 0.018, 1.2);
const writeHelp = createInk(find("help-title"), PROMPT.start - 0.55, 0.02, 1.4);
const writeName = createInk(find("name"), ENDING + 0.05, 0.023, 1.35);
const writeCall = createInk(find("call"), ENDING + 0.4, 0.01, 1.6);

const getUnit = () => Math.min(innerWidth / 1920, innerHeight / 1080);

const addProject = (parent: HTMLElement, bug: number) => {
  const name = document.createElement("div");
  name.className = "project";
  const logo = createLogo(bugs[bug]);
  logo?.removeAttribute("class");
  name.append(logo ?? "", bugs[bug].project);
  parent.append(name);
};

const overlay = find("labels");
const labels = STOPS.map((stop) => {
  const element = document.createElement("div");
  element.className = "label";
  addProject(element, stop.target);
  const title = document.createElement("div");
  title.className = "title";
  title.textContent = bugs[stop.target].title.replaceAll("`", "");
  element.append(title);
  overlay.append(element);
  return { ...stop, element };
});
const named = getFeaturedBugs(createBugScene(bugs)).map((bug) => bugs.indexOf(bug));
const names = [...named, STOPS[1].target, STOPS[3].target, STOPS[4].target].map((bug) => {
  const element = document.createElement("div");
  element.className = "name";
  addProject(element, bug);
  overlay.append(element);
  return { bug, element };
});

// Every letter of the prompt flies out of a bug.
const pickBug = createRandom(23);
const letters = splitLetters(prompt).map((element, index, all) => ({
  element,
  lands: PROMPT.start + (PROMPT.seconds * index) / all.length,
  bug: Math.floor(pickBug() * bugs.length),
  bend: pickBug() - 0.5,
}));

const drawOpening = (time: number) => {
  // The camera dives through the line.
  const dive = getProgress(time, PLUNGE - 0.05, 0.5, (amount) => amount ** 3);
  const scale = (1 + 0.012 * time) / (1 - 0.94 * dive);
  opening.style.opacity = `${getProgress(time, 0, 0.12) * (1 - getProgress(dive, 0.45, 0.5, linear))}`;
  opening.style.transform = `scale(${scale})`;
  opening.style.filter = dive > 0 ? `blur(${dive * 14 * getUnit()}px)` : "";
  writeOpening(time);
};

const drawLabels = (time: number) => {
  const unit = getUnit();
  for (const { target, hit, leaves, element } of labels) {
    const shown = getProgress(time, hit, 0.12, easeOut);
    const gone = getProgress(time, leaves - 0.05, 0.15, linear);
    const spot = world.getSpot(target);
    const opacity = spot.isAhead ? shown * (1 - gone) : 0;
    element.style.opacity = `${opacity}`;
    if (opacity === 0) continue;
    // Sized like its cube, so it swings past the camera with it.
    const room = (innerWidth - 40 * unit - spot.left) / (118 * unit + element.offsetWidth);
    const size = clamp(0.2 / spot.away, 0.85, 3) * lerp(1.12, 1, shown);
    const scale = Math.min(size, Math.max(0.5, room));
    element.style.transform = `translate(${spot.left}px, ${spot.top}px) scale(${scale}) translate(${118 * unit}px, -50%)`;
  }
  for (const [index, { bug, element }] of names.entries()) {
    const shown = getProgress(time, COUNT.bugs + 0.7 + index * 0.05, 0.35);
    const opacity = shown * (1 - getProgress(time, COUNT.end - 0.2, 0.3));
    element.style.opacity = `${opacity}`;
    if (opacity === 0) continue;
    const spot = world.getSpot(bug);
    // Keeps clear of the two big counts.
    const isUnderCount =
      spot.left < innerWidth * 0.66 &&
      (spot.top < innerHeight * 0.3 || spot.top > innerHeight * 0.68);
    if (isUnderCount) element.style.opacity = "0";
    element.style.transform = `translate(${spot.left}px, ${spot.top + lerp(26, 14, shown) * unit}px) translate(-50%, 0)`;
  }
};

const drawPrompt = (time: number) => {
  const shown =
    getProgress(time, PROMPT.start - 0.55, 0.12) * (1 - getProgress(time, PROMPT.end - 0.1, 0.2));
  help.style.opacity = `${shown}`;
  if (shown === 0) return;
  writeHelp(time);
  const unit = getUnit();
  for (const { element, lands, bug, bend } of letters) {
    const flight = clamp((time - lands) / FLIGHT + 1);
    element.style.opacity = `${clamp(flight * 5)}`;
    element.style.transform = "";
    element.style.color = "";
    if (flight === 0 || flight === 1) continue;
    // Leaps at the camera, then slams back into its place in the line.
    const home = element.getBoundingClientRect();
    const spot = world.getSpot(bug);
    const left = 1 - flight ** 2.2;
    const arc = Math.sin(Math.PI * flight);
    const x = (spot.left - home.left - home.width / 2) * left + arc * bend * 420 * unit;
    const y = (spot.top - home.top - home.height / 2) * left - arc * 90 * unit;
    element.style.transform = `translate(${x}px, ${y}px) rotate(${bend * 260 * left}deg) scale(${0.4 + 0.6 * flight + 2.4 * arc})`;
    const cooled = flight ** 3;
    element.style.color = `rgb(255 ${lerp(70, 245, cooled)} ${lerp(56, 245, cooled)})`;
  }
};

const logo = find("logo");
const strokes = stage.querySelectorAll<SVGPathElement>(".stroke");
const drawEnding = (time: number) => {
  ending.style.opacity = `${getProgress(time, ENDING, 0.12)}`;
  const landed = getProgress(time, ENDING, 0.5, (amount) => 1 - (1 - amount) ** 4);
  logo.style.transform = `scale(${lerp(2.6, 1, landed)}) rotate(${lerp(-24, 0, landed)}deg)`;
  for (const [index, stroke] of strokes.entries()) {
    const from = ENDING + 0.2 + index * 0.25;
    // A hidden line would still show its corners.
    stroke.style.opacity = time > from ? "1" : "0";
    stroke.style.strokeDashoffset = `${1 - getProgress(time, from, 0.32)}`;
  }
  writeName(time);
  writeCall(time);
  find("address").style.opacity = `${getProgress(time, ENDING + 0.75, 0.34)}`;
};

const draw = (time: number) => {
  world.draw(time);
  drawOpening(time);
  drawLabels(time);
  const counted = 1 - getProgress(time, COUNT.end - 0.2, 0.3);
  bugCount.style.opacity = `${getProgress(time, COUNT.bugs, 0.12) * counted}`;
  projectCount.style.opacity = `${getProgress(time, COUNT.projects, 0.12) * counted}`;
  writeBugCount(time);
  writeProjectCount(time);
  meaning.style.opacity = `${getProgress(time, MEANING.start - 0.05, 0.12) * (1 - getProgress(time, MEANING.end - 0.25, 0.3))}`;
  writeMeaning(time);
  drawPrompt(time);
  drawEnding(time);
  // The map steps back behind the words.
  const dimmed = getProgress(time, MEANING.start - 0.2, 0.8);
  canvas.style.opacity = `${getProgress(time, 0, 0.3) * (1 - 0.35 * dimmed + 0.3 * getProgress(time, ENDING, 0.6))}`;
};

const soundtrack = new Audio("/video.mp3");
soundtrack.preload = "auto";
let request = 0;
const play = () => {
  cancelAnimationFrame(request);
  stage.classList.add("playing");
  hint.style.display = "none";
  soundtrack.pause();
  soundtrack.currentTime = 0;
  draw(0);
  let startedAt = performance.now() + LEAD_SECONDS * 1000;
  request = requestAnimationFrame(function step(now) {
    const time = (now - startedAt) / 1000;
    if (time > 0 && soundtrack.paused && time < DURATION - 0.5) void soundtrack.play();
    // Sound starts a moment late, so the picture eases back until they match.
    if (soundtrack.currentTime > 0 && time < DURATION - 0.5)
      startedAt += (time - soundtrack.currentTime) * 50;
    draw(clamp(time, 0, DURATION));
    if (time < DURATION) request = requestAnimationFrame(step);
  });
};

document.addEventListener("keydown", (event) => {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.code === "Space") {
    event.preventDefault();
    play();
  }
  if (event.code !== "KeyF") return;
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
});
stage.addEventListener("click", play);

// /video?at=12 shows the frame at 12 seconds.
const still = new URLSearchParams(location.search).get("at");
if (still) hint.style.display = "none";
// Draws a frame from each part first, so that no shader compiles while the video plays.
for (const time of [STOPS[0].hit, IGNITION + 0.5, Number(still ?? 0)]) draw(time);
if (!still) canvas.style.opacity = "0";
stage.dataset.state = "ready";
