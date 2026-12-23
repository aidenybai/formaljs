import { createLogo } from "../bug-map/bug-link";
import { bugs } from "../bug-map/scene";
import { createMap, type Visit } from "./map";
import { ease, easeOut, getShare } from "./timing";

const SECONDS = 20;
// The frame stays black for a moment first, so that the recording has room to trim.
const LEAD_SECONDS = 1;
const PROMPT = "Read https://formaljs.com/llms.txt and formalize a package with me.";
const VISITS: Visit[] = [
  { slug: "date-fns-json", from: 5.1, to: 6.4 },
  { slug: "zod", from: 6.75, to: 8 },
  { slug: "lodash-map", from: 8.35, to: 9.6 },
];
const projectCount = new Set(bugs.map((bug) => bug.project)).size;

const find = (id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`The page has no #${id}`);
  return element;
};

const stage = find("stage");
const hint = find("hint");
const card = find("card");
const count = find("count");
const typed = find("typed");
const copy = find("copy");
const canvas = stage.querySelector("canvas");
if (!canvas) throw new Error("The page has no canvas");
const drawMap = createMap(canvas, VISITS);

const splitWords = (element: HTMLElement) => {
  const words = (element.textContent ?? "").trim().split(/\s+/);
  const spans = words.map((word) => {
    const span = document.createElement("span");
    span.textContent = word;
    return span;
  });
  element.replaceChildren(...spans.flatMap((span) => [span, " "]));
  return spans;
};
const openingWords = splitWords(find("opening"));
const meaningWords = splitWords(find("meaning"));

const show = (element: HTMLElement | SVGElement, amount: number, rise = 0) => {
  element.style.opacity = `${amount}`;
  element.style.transform = `translateY(calc(${(1 - amount) * rise} * var(--unit)))`;
};

const showWords = (words: HTMLElement[], time: number, from: number) => {
  for (const [index, word] of words.entries()) {
    const start = from + index * 0.075;
    show(word, easeOut(time, start, start + 0.6), 26);
  }
};

const cards = VISITS.map((visit) => {
  const bug = bugs.find((other) => other.slug === visit.slug);
  if (!bug) throw new Error(`The map has no bug ${visit.slug}`);
  const logo = createLogo(bug);
  logo?.removeAttribute("class");
  return { ...visit, logo, project: bug.project, title: bug.title.replaceAll("`", "") };
});
let shownCard = "";
const drawCard = (time: number) => {
  const current = cards.find((other) => time < other.to + 0.15) ?? cards[cards.length - 1];
  if (shownCard !== current.slug) {
    shownCard = current.slug;
    card.querySelector("strong")?.replaceChildren(current.logo ?? "", current.project);
    card.querySelector("span")?.replaceChildren(current.title);
  }
  const amount =
    easeOut(time, current.from, current.from + 0.4) *
    (1 - ease(time, current.to - 0.1, current.to + 0.15));
  show(card, amount, 24);
};

const strokes = document.querySelectorAll<SVGPathElement>(".stroke");
const drawEnding = (time: number) => {
  show(find("ending"), easeOut(time, 16.9, 17.1));
  const logo = document.querySelector<SVGElement>("#logo");
  if (logo) {
    logo.style.opacity = `${easeOut(time, 16.9, 17.2)}`;
    logo.style.transform = `scale(${0.8 + 0.2 * easeOut(time, 16.9, 17.7)})`;
  }
  for (const [index, stroke] of strokes.entries()) {
    const from = 17.1 + index * 0.4;
    // A hidden line would still show its corners.
    stroke.style.opacity = time > from ? "1" : "0";
    stroke.style.strokeDashoffset = `${1 - ease(time, from, from + 0.45)}`;
  }
  show(find("name"), easeOut(time, 17.5, 18.1), 30);
  show(find("call"), easeOut(time, 17.9, 18.5), 24);
  show(find("address"), easeOut(time, 18.3, 18.9), 20);
};

const draw = (time: number) => {
  drawMap(time);
  show(find("opening"), 1 - ease(time, 2.9, 3.35));
  showWords(openingWords, time, 0.15);
  drawCard(time);
  const found = Math.round(bugs.length * easeOut(time, 3.6, 5));
  count.textContent = `${found.toLocaleString("en-US")} bugs in ${projectCount} projects`;
  show(count, easeOut(time, 3.6, 4) * (1 - ease(time, 9.4, 9.7)));
  show(find("meaning"), 1 - ease(time, 13, 13.4));
  showWords(meaningWords, time, 10);
  show(find("help"), easeOut(time, 13.5, 14) * (1 - ease(time, 16.5, 16.85)), 24);
  typed.textContent = PROMPT.slice(0, Math.round(PROMPT.length * getShare(time, 14.1, 15.3)));
  const pressed = ease(time, 15.65, 15.75) - ease(time, 15.75, 15.95);
  copy.style.transform = `scale(${1 - 0.1 * pressed})`;
  const done = easeOut(time, 15.75, 15.95);
  for (const [index, icon] of copy.querySelectorAll("svg").entries()) {
    const amount = index === 0 ? 1 - done : done;
    icon.style.opacity = `${amount}`;
    icon.style.transform = `scale(${0.5 + 0.5 * amount})`;
  }
  drawEnding(time);
};

let request = 0;
const play = () => {
  cancelAnimationFrame(request);
  stage.classList.add("playing");
  hint.style.display = "none";
  draw(0);
  const startedAt = performance.now() + LEAD_SECONDS * 1000;
  request = requestAnimationFrame(function step(now) {
    const time = Math.max(0, now - startedAt) / 1000;
    draw(Math.min(time, SECONDS));
    if (time < SECONDS) request = requestAnimationFrame(step);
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
if (still) {
  hint.style.display = "none";
  draw(Number(still));
}
