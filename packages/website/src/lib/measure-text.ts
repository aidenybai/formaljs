import { readFileSync } from "node:fs";
import { Blob, Buffer, Face, Feature, Font, Variation, shape } from "harfbuzzjs";
import subsetFont from "subset-font";
import { FONT_TEXT } from "./font-text";

export const BODY_SIZE = 16;
const BODY_WEIGHT = 400;
const LIGATURES_OFF = ["liga", "clig", "calt", "dlig", "hlig"].map((tag) => new Feature(tag, 0));

// Measures the font file that the page ships. HarfBuzz can't read WOFF2, so this only unpacks it.
const face = new Face(
  new Blob(
    await subsetFont(
      readFileSync(new URL("../generated/inter.woff2", import.meta.url)),
      FONT_TEXT,
      { targetFormat: "sfnt" },
    ),
  ),
);
const font = new Font(face);
font.setVariations([new Variation("wght", BODY_WEIGHT)]);

export const measureText = (text: string) => {
  const buffer = new Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  shape(font, buffer, LIGATURES_OFF);
  if (buffer.getGlyphInfos().some((glyph) => glyph.codepoint === 0)) {
    throw new Error(`Inter has no glyph for part of "${text}".`);
  }
  let advance = 0;
  for (const position of buffer.getGlyphPositions()) advance += position.xAdvance;
  return (advance * BODY_SIZE) / face.upem;
};
