import type { Bug } from "./scene";

export const BUGS_URL = "https://www.tla-ts.com/bugs";

export const createLogo = (bug: Bug) => {
  if (!bug.logo) return;
  const logo = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  logo.setAttribute("viewBox", bug.logo.viewBox);
  logo.setAttribute(
    "class",
    "size-[14px] shrink-0 fill-current drop-shadow-[0_0_3px_var(--background)]",
  );
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", bug.logo.path);
  logo.append(path);
  return logo;
};
