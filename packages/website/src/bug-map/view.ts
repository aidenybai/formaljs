import { createLight } from "./light";
import { createRenderer } from "./renderer";
import {
  type Bug,
  bugs,
  createBugScene,
  edges,
  getFeaturedBugs,
  placeLabels,
  type Place,
  places,
  projectBugs,
} from "./scene";

const BUGS_URL = "https://www.tla-ts.com/bugs";
const DRAG_PX = 4;
const ZOOM_STEP = 1.25;
const MAX_RESULTS = 4;
const MAX_PIXEL_RATIO = 2;
const FEATURED_SIZE = 2;
const FOCUS_SIZE = 2.2;
const IGNITION_SPEED = 1.3;
const IGNITED = 4;
// The map drifts from side to side, this far in radians and once in this many seconds.
const DRIFT = 0.38;
const DRIFT_SECONDS = 26;
// How far the reader scrolls before the map beside the text dims.
const DIM_AFTER_PX = 24;
const GLIDE_WITHIN_MS = 100;
// --background in globals.css.
const DARK_PAPER: Place = [0.039, 0.039, 0.039];
const LIGHT_PAPER: Place = [1, 1, 1];
const LABEL_CLASS_NAME =
  "group absolute top-0 left-0 flex min-h-[44px] min-w-[44px] cursor-pointer justify-center transition-opacity duration-300 ease-out select-none data-active:z-10";
const NAME_CLASS_NAME =
  "flex max-w-[260px] flex-col gap-0.5 rounded-md border border-transparent px-[8px] py-[4px] font-serif text-sm whitespace-nowrap text-foreground italic [text-shadow:0_0_2px_var(--background),0_0_4px_var(--background),0_0_6px_var(--background),0_0_10px_var(--background),0_0_14px_var(--background)] group-data-active:w-max group-data-active:border-faint group-data-active:bg-popover group-data-active:[text-shadow:none]";

const createLabel = (bug: Bug, isFeatured: boolean) => {
  const link = document.createElement("a");
  link.href = `${BUGS_URL}/${bug.slug}`;
  link.draggable = false;
  link.className = `${LABEL_CLASS_NAME} ${isFeatured ? "items-start" : "items-end"}`;
  const title = bug.title.replaceAll("`", "");
  link.setAttribute("aria-label", `${bug.project}. ${title}`);
  const body = document.createElement("span");
  body.className = NAME_CLASS_NAME;
  const name = document.createElement("span");
  name.className = "flex items-center justify-center gap-1.5 group-data-active:justify-start";
  if (bug.logo) {
    const logo = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    logo.setAttribute("viewBox", bug.logo.viewBox);
    logo.setAttribute(
      "class",
      "size-[14px] shrink-0 fill-current drop-shadow-[0_0_3px_var(--background)]",
    );
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", bug.logo.path);
    logo.append(path);
    name.append(logo);
  }
  const project = document.createElement("span");
  project.className = "truncate";
  project.textContent = bug.project;
  name.append(project);
  const summary = document.createElement("span");
  summary.className =
    "hidden text-left font-sans text-xs whitespace-normal text-prose not-italic group-data-active:block";
  summary.textContent = title;
  body.append(name, summary);
  link.append(body);
  return link;
};

const findBugs = (query: string) => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = bugs.filter((bug) => {
    const text = `${bug.project} ${bug.title}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const isNamed = (bug: Bug) => terms.some((term) => bug.project.toLowerCase().includes(term));
  return matches.toSorted((first, second) => Number(isNamed(second)) - Number(isNamed(first)));
};

const createResult = (bug: Bug) => {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = `${BUGS_URL}/${bug.slug}`;
  link.className =
    "block border-b px-4 py-2.5 outline-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-faint focus-visible:outline-solid";
  const project = document.createElement("span");
  project.className = "block truncate text-foreground";
  project.textContent = bug.project;
  const title = document.createElement("span");
  title.className = "line-clamp-2 text-xs text-muted-foreground";
  title.textContent = bug.title.replaceAll("`", "");
  link.append(project, title);
  item.append(link);
  return { item, link };
};

export const mountBugMap = (figure: HTMLElement) => {
  const canvas = figure.querySelector("canvas");
  const layer = canvas?.parentElement;
  const rotate = figure.querySelector<HTMLButtonElement>("[data-action=rotate]");
  const zoomIn = figure.querySelector<HTMLButtonElement>("[data-action=zoom-in]");
  const zoomOut = figure.querySelector<HTMLButtonElement>("[data-action=zoom-out]");
  const reset = figure.querySelector<HTMLButtonElement>("[data-action=reset]");
  const search = figure.querySelector("search");
  const input = figure.querySelector("input");
  const results = figure.querySelector<HTMLElement>("[data-results]");
  const list = results?.querySelector("ul");
  const status = results?.querySelector("[role=status]");
  if (!canvas || !layer || !rotate || !zoomIn || !zoomOut || !reset) return;
  if (!search || !input || !results || !list || !status) return;

  let plot = createBugScene(bugs);
  let featured = getFeaturedBugs(plot);
  const light = createLight(featured.map((bug) => places[bugs.indexOf(bug)]));
  let render = createRenderer(canvas, places, edges, light.route);
  // For each bug, how lit it is and how much larger than normal.
  const states = Float32Array.from({ length: bugs.length * 2 }, () => 1);
  let clock = 0;
  let dim = 1;
  let isSearching = false;
  const labels = new Map<Bug, HTMLAnchorElement>();
  const rotation = { yaw: 0, pitch: 0 };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const darkTheme = matchMedia("(prefers-color-scheme: dark)");
  const isBesideText = matchMedia("(min-width: 64rem)");
  let hovered: Bug | undefined;
  let zoom = 1;
  let isRotating = true;
  let isInView = false;
  let isDimmed = false;
  let frame = 0;
  // How much of its full speed the drift has, so that it starts and stops gently.
  let pace = 0;
  let phase = 0;
  // How fast the map still turns after a drag, in radians a second.
  const glide = { yaw: 0, pitch: 0, at: 0 };
  let drag: { left: number; top: number; yaw: number; pitch: number; didMove: boolean } | undefined;

  const getTarget = (index: number) => {
    const bug = bugs[index];
    const isLit = plot.markers.has(bug);
    if (bug === hovered) return { lit: 1.6, size: FOCUS_SIZE };
    return {
      lit: Number(isLit),
      size: isLit && featured.includes(bug) ? FEATURED_SIZE : isLit && isSearching ? 1.35 : 1,
    };
  };

  // Moves each bug towards how it should look, and returns whether they're all there.
  const settle = (share: number) => {
    let gap = 0;
    for (let index = 0; index < bugs.length; index++) {
      const target = getTarget(index);
      for (const [offset, value] of [target.lit, target.size].entries()) {
        const slot = index * 2 + offset;
        const change = value - states[slot];
        states[slot] += change * share;
        gap = Math.max(gap, Math.abs(change));
      }
    }
    const change = (hovered ? 0.55 : 1) - dim;
    dim += change * share;
    return Math.max(gap, Math.abs(change)) < 0.01;
  };

  const draw = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    const isStill = reducedMotion.matches;
    const projection = projectBugs(plot.points, { width, height, rotation, zoom });
    const { head, ripple } = light.getLight(clock);
    render({
      ...projection,
      ...rotation,
      width,
      height,
      ignition: isStill ? IGNITED : clock * IGNITION_SPEED,
      ripple,
      head: { ...head, power: isStill || isSearching ? 0 : head.power },
      isDark: darkTheme.matches,
      paper: darkTheme.matches ? DARK_PAPER : LIGHT_PAPER,
      dim,
      states,
      focus: hovered ? bugs.indexOf(hovered) : -1,
    });
    placeLabels({ plot, featured, hovered, labels, width, height });
  };

  const update = () => {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) {
      settle(1);
      draw();
      return;
    }
    let previous = performance.now();
    frame = requestAnimationFrame(function step(now) {
      const seconds = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      const isTurning = isRotating && isInView && !hovered && !isDimmed;
      const isIgniting = isInView && clock * IGNITION_SPEED < 2.4;
      pace += (Number(isTurning) - pace) * (1 - Math.exp(-seconds * (isTurning ? 3 : 6)));
      const nextPhase = phase + (seconds * pace * 2 * Math.PI) / DRIFT_SECONDS;
      rotation.yaw += DRIFT * (Math.sin(nextPhase) - Math.sin(phase));
      phase = nextPhase;
      clock += seconds * (isIgniting ? 1 : pace);
      const isGliding = !drag && Math.hypot(glide.yaw, glide.pitch) > 0.01;
      if (isGliding) {
        rotation.yaw += glide.yaw * seconds;
        rotation.pitch += glide.pitch * seconds;
        glide.yaw *= Math.exp(-seconds * 4);
        glide.pitch *= Math.exp(-seconds * 4);
      }
      const isSettled = settle(1 - Math.exp(-seconds * 12));
      draw();
      const isMoving = isTurning || isIgniting || isGliding || pace > 0.01;
      if (isMoving || !isSettled) frame = requestAnimationFrame(step);
    });
  };

  const setRotating = (next: boolean) => {
    isRotating = next;
    figure.toggleAttribute("data-paused", !next);
    rotate.setAttribute("aria-label", next ? "Pause rotation" : "Start rotation");
    update();
  };

  const setDimmed = (next: boolean) => {
    if (next === isDimmed) return;
    isDimmed = next;
    figure.toggleAttribute("data-dimmed", next);
    update();
  };

  const setZoom = (next: number) => {
    zoom = next;
    zoomIn.disabled = zoom >= 4;
    zoomOut.disabled = zoom <= 0.5;
    figure.toggleAttribute("data-zoomed", zoom > 1);
    draw();
  };

  const setHovered = (next: Bug | undefined) => {
    if (next === hovered) return;
    if (hovered) {
      labels.get(hovered)?.removeAttribute("data-active");
      if (!featured.includes(hovered)) {
        labels.get(hovered)?.remove();
        labels.delete(hovered);
      }
    }
    hovered = next;
    if (next) {
      if (!labels.has(next)) addLabel(next);
      labels.get(next)?.setAttribute("data-active", "");
    }
    canvas.style.cursor = next ? "pointer" : "";
    update();
  };

  const addLabel = (bug: Bug) => {
    const link = createLabel(bug, featured.includes(bug));
    let press = { left: 0, top: 0 };
    link.addEventListener("pointerdown", (event) => {
      press = { left: event.clientX, top: event.clientY };
    });
    link.addEventListener("click", (event) => {
      if (event.detail === 0) return;
      if (Math.hypot(event.clientX - press.left, event.clientY - press.top) >= DRAG_PX)
        event.preventDefault();
    });
    link.addEventListener("focus", () => {
      setRotating(false);
      if (link.matches(":focus-visible")) setHovered(bug);
    });
    link.addEventListener("blur", () => setHovered(undefined));
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") setHovered(bug);
    });
    link.addEventListener("pointerleave", () => setHovered(undefined));
    labels.set(bug, link);
    layer.append(link);
  };

  const pick = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    let distance = event.pointerType === "touch" ? 20 : 9;
    let closest: Bug | undefined;
    for (const point of plot.shown) {
      const gap = Math.hypot(
        event.clientX - bounds.left - point.left,
        event.clientY - bounds.top - point.top,
      );
      if (gap > distance) continue;
      closest = point.bug;
      distance = gap;
    }
    return closest;
  };

  const resetView = () => {
    rotation.yaw = 0;
    rotation.pitch = 0;
    glide.yaw = 0;
    glide.pitch = 0;
    pace = 0;
    phase = 0;
    setRotating(false);
    setHovered(undefined);
    setZoom(1);
  };

  const showMatches = () => {
    const query = input.value.trim();
    isSearching = query !== "";
    const matches = findBugs(query);
    setHovered(undefined);
    for (const label of labels.values()) label.remove();
    labels.clear();
    plot = createBugScene(matches);
    featured = getFeaturedBugs(plot);
    for (const bug of featured) addLabel(bug);
    update();

    results.hidden = query === "";
    list.replaceChildren(
      ...matches.slice(0, query ? MAX_RESULTS : 0).map((bug) => {
        const { item, link } = createResult(bug);
        link.addEventListener("pointerenter", (event) => {
          if (event.pointerType === "mouse") setHovered(bug);
        });
        link.addEventListener("pointerleave", () => setHovered(undefined));
        link.addEventListener("focus", () => setHovered(bug));
        link.addEventListener("blur", () => setHovered(undefined));
        return item;
      }),
    );
    if (matches.length === 0) status.textContent = `No bugs match “${query}”.`;
    else if (matches.length > MAX_RESULTS)
      status.textContent = `${matches.length.toLocaleString("en-US")} bugs. Keep typing, or pick one on the map.`;
    else status.textContent = matches.length === 1 ? "1 bug" : `${matches.length} bugs`;
  };

  input.addEventListener("input", showMatches);
  input.addEventListener("focus", () => {
    results.hidden = input.value.trim() === "";
  });
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    input.value = "";
    showMatches();
    input.focus();
  });
  // Closes the list but keeps the matches on the map.
  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Node && !search.contains(event.target)) results.hidden = true;
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    setRotating(false);
    pace = 0;
    glide.yaw = 0;
    glide.pitch = 0;
    glide.at = event.timeStamp;
    canvas.setPointerCapture(event.pointerId);
    drag = { left: event.clientX, top: event.clientY, ...rotation, didMove: false };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!event.isPrimary) return;
    if (!drag) {
      if (event.pointerType === "mouse") setHovered(pick(event));
      return;
    }
    const across = event.clientX - drag.left;
    const down = event.clientY - drag.top;
    if (!drag.didMove && Math.hypot(across, down) < DRAG_PX) return;
    if (!drag.didMove) setHovered(undefined);
    drag.didMove = true;
    const yaw = drag.yaw + across / 180;
    const pitch = drag.pitch - down / 180;
    const seconds = Math.max(0.008, (event.timeStamp - glide.at) / 1000);
    glide.yaw += ((yaw - rotation.yaw) / seconds - glide.yaw) * 0.4;
    glide.pitch += ((pitch - rotation.pitch) / seconds - glide.pitch) * 0.4;
    glide.at = event.timeStamp;
    rotation.yaw = yaw;
    rotation.pitch = pitch;
    draw();
  });
  canvas.addEventListener("pointerup", (event) => {
    if (!event.isPrimary || !drag || drag.didMove) return;
    const bug = pick(event);
    if (!bug) return;
    const href = `${BUGS_URL}/${bug.slug}`;
    if (event.metaKey || event.ctrlKey) window.open(href, "_blank", "noopener");
    else location.assign(href);
  });
  canvas.addEventListener("touchend", (event) => event.preventDefault());
  canvas.addEventListener("lostpointercapture", (event) => {
    drag = undefined;
    // A pointer that rests before it lets go leaves the map where it is.
    if (reducedMotion.matches || event.timeStamp - glide.at > GLIDE_WITHIN_MS) {
      glide.yaw = 0;
      glide.pitch = 0;
    }
    update();
  });
  canvas.addEventListener("pointerleave", (event) => {
    const target = event.relatedTarget;
    const isOverLabel =
      target instanceof Node && [...labels.values()].some((label) => label.contains(target));
    if (!isOverLabel) setHovered(undefined);
  });
  canvas.addEventListener("keydown", (event) => {
    if (event.key === "Escape") return resetView();
    const across = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    const down = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    if (!across && !down) return;
    event.preventDefault();
    rotation.yaw += across / 8;
    rotation.pitch -= down / 8;
    setRotating(false);
    setHovered(undefined);
    draw();
  });
  // Dims the map while the reader scrolls the text beside it, until they come back to the map.
  const dimOnScroll = () => {
    const isInUse = figure.matches(":hover, :focus-within");
    setDimmed(isBesideText.matches && scrollY > DIM_AFTER_PX && (isDimmed || !isInUse));
  };
  addEventListener("scroll", dimOnScroll, { passive: true });
  isBesideText.addEventListener("change", dimOnScroll);
  figure.addEventListener("pointerenter", () => setDimmed(false));
  figure.addEventListener("focusin", () => setDimmed(false));

  rotate.addEventListener("click", () => setRotating(!isRotating));
  zoomIn.addEventListener("click", () => setZoom(zoom * ZOOM_STEP));
  zoomOut.addEventListener("click", () => setZoom(zoom / ZOOM_STEP));
  reset.addEventListener("click", resetView);
  reducedMotion.addEventListener("change", update);
  darkTheme.addEventListener("change", draw);
  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => {
    render = createRenderer(canvas, places, edges, light.route);
    draw();
  });
  new IntersectionObserver(
    (entries) => {
      isInView = entries[entries.length - 1].isIntersecting;
      update();
    },
    { threshold: 0.25 },
  ).observe(canvas);

  showMatches();
  new ResizeObserver(draw).observe(canvas);
  figure.dataset.state = "ready";
};
