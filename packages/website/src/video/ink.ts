import { clamp } from "./motion";

type Color = [red: number, green: number, blue: number, alpha: number];

const FAINT: Color = [255, 255, 255, 0.1];
const EDGE: Color = [250, 98, 56, 0.1];
const CREST: Color = [249, 54, 0, 1];
const FULL: Color = [255, 255, 255, 1];
// When each color is reached, in seconds after the wave gets to a letter.
const STEPS: [at: number, color: Color][] = [
  [0, FAINT],
  [0.084, EDGE],
  [0.21, CREST],
  [0.7, FULL],
];

const getColor = (since: number) => {
  const next = STEPS.findIndex(([at]) => since < at);
  if (next === 0) return "rgb(255 255 255 / 0.1)";
  if (next === -1) return "rgb(255 255 255 / 1)";
  const [start, from] = STEPS[next - 1];
  const [end, to] = STEPS[next];
  const amount = clamp((since - start) / (end - start));
  const [red, green, blue, alpha] = from.map(
    (channel, index) => channel + (to[index] - channel) * amount,
  );
  return `rgb(${red} ${green} ${blue} / ${alpha})`;
};

// Splits a line into letters, and keeps every word whole so that lines only break between them.
export const splitLetters = (element: HTMLElement) => {
  const words = (element.textContent ?? "").trim().split(/\s+/);
  const letters: HTMLElement[] = [];
  element.replaceChildren(
    ...words.flatMap((text) => {
      const word = document.createElement("span");
      word.className = "word";
      for (const character of text) {
        const letter = document.createElement("span");
        letter.textContent = character;
        word.append(letter);
        letters.push(letter);
      }
      return [word, " "];
    }),
  );
  return letters;
};

// Writes a line in as a wave of ink: each letter goes from faint, through an orange-red crest, to white.
export const createInk = (element: HTMLElement, start: number, stagger: number, pace = 1) => {
  const letters = splitLetters(element);
  return (time: number) => {
    for (const [index, letter] of letters.entries())
      letter.style.color = getColor((time - start - index * stagger) * pace);
  };
};
