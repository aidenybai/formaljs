import { addHyphenation, addKerning, prepare } from "fast-justify";
import { hyphenate } from "fast-justify/english";
import { renderStatic } from "fast-justify/static";
import { BODY_SIZE, measureText } from "./measure-text";

const MIN_WIDTH = 240;
const MAX_WIDTH = 596;
const STYLE = /<style>.*?<\/style>|style="[^"]*"/gs;
const PIXELS = /(-?[\d.]+)px/g;
const TOKEN = /<(\/?)([a-z]+)[^>]*>|([^<]+)/g;
const ENTITY = /&(amp|lt|gt|quot|#x27);/g;
const ENTITIES = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["#x27", "'"],
]);

const getRuns = (html: string) => {
  const runs: { text: string; style: string }[] = [];
  let link = "";
  for (const [tag, slash, name, text] of html.matchAll(TOKEN)) {
    if (text !== undefined) {
      runs.push({
        text: text.replace(ENTITY, (_entity, entity: string) => ENTITIES.get(entity) ?? ""),
        style: link,
      });
    } else if (name === "a") {
      link = slash ? "" : tag;
    } else {
      throw new Error(`A justified paragraph can't hold <${name}>.`);
    }
  }
  return runs;
};

/** The paragraph set once for every width, shown by container queries. */
export const justifyHtml = (html: string) =>
  renderStatic(
    addKerning(
      addHyphenation(prepare(getRuns(html), measureText), hyphenate, measureText),
      measureText,
    ),
    MIN_WIDTH,
    MAX_WIDTH,
    { renderRun: (text, link) => (link ? `${link}${text}</a>` : text) },
  ).replace(STYLE, (style) =>
    // Lengths in em keep the lines right when the reader enlarges the text.
    style.replace(PIXELS, (_length, pixels: string) => `${Number(pixels) / BODY_SIZE}em`),
  );
