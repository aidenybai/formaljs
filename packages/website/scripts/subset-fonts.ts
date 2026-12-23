import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subsetFont from "subset-font";

const PACKAGE_DIRECTORY = join(import.meta.dirname, "..");
const GENERATED_DIRECTORY = join(PACKAGE_DIRECTORY, "src/generated");
const TEXT = `${Array.from({ length: 95 }, (_code, index) => String.fromCodePoint(0x20 + index)).join("")}\u00a0\u2018\u2019\u201c\u201d\u2026`;

const FONTS = [
  {
    family: "Inter",
    fileName: "inter.woff2",
    source: "node_modules/inter-ui/variable/InterVariable.woff2",
    text: TEXT,
    weight: "400 600",
    variationAxes: { wght: { min: 400, max: 600 }, opsz: 16 },
  },
  {
    family: "TeX Gyre Schola",
    fileName: "schola.woff2",
    source: "fonts/tex-gyre-schola/texgyreschola-regular.otf",
    text: TEXT,
    weight: "400",
    variationAxes: undefined,
  },
  {
    family: "Caveat",
    fileName: "caveat.woff2",
    source: "node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff2",
    text: "Aiden Bai",
    weight: "600",
    variationAxes: undefined,
  },
];

mkdirSync(GENERATED_DIRECTORY, { recursive: true });
const faces = await Promise.all(
  FONTS.map(async (font) => {
    const subset = await subsetFont(readFileSync(join(PACKAGE_DIRECTORY, font.source)), font.text, {
      targetFormat: "woff2",
      variationAxes: font.variationAxes,
    });
    writeFileSync(join(GENERATED_DIRECTORY, font.fileName), subset);
    return `@font-face {
  font-family: "${font.family}";
  src: url("./${font.fileName}") format("woff2");
  font-weight: ${font.weight};
  font-display: swap;
}
`;
  }),
);
writeFileSync(join(GENERATED_DIRECTORY, "fonts.css"), faces.join("\n"));
