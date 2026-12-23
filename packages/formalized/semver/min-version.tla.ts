import minVersion from "semver/ranges/min-version.js";

let minimum = "";
let expected = "";

export const choose = (isReversed: boolean, isNewer: boolean) => {
  expected = isNewer ? "3.0.0" : "2.0.0";
  const empty = ">1.0.0 <1.0.1";
  const range = isReversed ? `${expected} || ${empty}` : `${empty} || ${expected}`;
  minimum = minVersion(range)?.version ?? "none";
};

export const findsTheOnlyRelease = () => minimum === expected;
