export const BUGS_URL = "https://www.tla-ts.com/bugs";

// Counted from BUGS_URL on this date.
export const COUNTED_ON = "December 22, 2026";
export const BUG_COUNT = 1097;
export const PROJECT_COUNT = 500;

export const PACKAGES = [
  {
    name: "TypeScript",
    bugs: 1,
    slug: "typescript",
    finding: "Dropped parent directories in relative paths",
  },
  {
    name: "Three.js",
    bugs: 2,
    slug: "three-bezier-flat-time",
    finding: "Moved a marker nearly 13 pixels too far",
  },
  {
    name: "Lodash",
    bugs: 4,
    slug: "lodash-map",
    finding: "Treated a map key and its value as interchangeable",
  },
  {
    name: "Day.js",
    bugs: 31,
    slug: "dayjs-weeks",
    finding: "Left the date unchanged after adding a week",
  },
  { name: "Zod", bugs: 1, slug: "zod", finding: "Accepted an odd integer as a multiple of two" },
  {
    name: "Motion",
    bugs: 2,
    slug: "motion-dom-stagger-missing-last-cell",
    finding: "Started a grid stagger from an empty cell",
  },
  {
    name: "date-fns",
    bugs: 105,
    slug: "date-fns-week",
    finding: "Accepted week 53 in a year with 52 weeks",
  },
  {
    name: "Floating UI",
    bugs: 1,
    slug: "floating-ui-limit-shift-detached-label",
    finding: "Detached a label from its button",
  },
  { name: "Jotai", bugs: 1, slug: "jotai", finding: "Threw when a removed row held zero" },
  {
    name: "semver",
    bugs: 4,
    slug: "semver-minimum",
    finding: "Missed the only version in a range",
  },
];
