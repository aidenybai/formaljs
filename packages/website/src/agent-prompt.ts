const RESET_DELAY_MS = 1500;
const SLIDE_MS = 250;
// The spring that tla-ts.com uses for its tabs: critically damped, so it never overshoots.
const SPRING =
  "linear(0, 0.114, 0.321, 0.516, 0.671, 0.783, 0.86, 0.911, 0.944, 0.966, 0.979, 0.987, 0.992, 0.995, 0.997, 0.998, 1)";
const STATUS_TEXT = { copied: "Copied", failed: "Couldn’t copy. The prompt is selected." };

const root = document.getElementById("agent-prompt");
const text = root?.querySelector("[data-text]");
const status = root?.querySelector("[role=status]");
const tasks = Array.from(root?.querySelectorAll<HTMLButtonElement>("[data-prompt]") ?? []);

const indicator = root?.querySelector("[data-indicator]");

const slideIndicator = (task: HTMLButtonElement) => {
  if (!indicator || indicator.parentElement === task) return;
  const from = indicator.getBoundingClientRect();
  for (const animation of indicator.getAnimations()) animation.cancel();
  task.prepend(indicator);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = indicator.getBoundingClientRect();
  indicator.animate(
    [
      { translate: `${from.left - to.left}px`, width: `${from.width}px` },
      { translate: "0px", width: `${to.width}px` },
    ],
    { duration: SLIDE_MS, easing: SPRING },
  );
};

// Centers the note over the line of the link that was clicked, since the link can wrap.
const placeNote = (link: HTMLElement, note: HTMLElement, clickedAt: number) => {
  const block = note.offsetParent?.getBoundingClientRect();
  const lines = Array.from(link.getClientRects());
  const line = lines.find((rect) => clickedAt >= rect.top && clickedAt <= rect.bottom) ?? lines[0];
  if (!block) return;
  const reach = note.offsetWidth / 2;
  const middle = line.left + line.width / 2 - block.left;
  note.style.left = `${Math.min(Math.max(middle, reach), block.width - reach)}px`;
  note.style.top = `${line.top - block.top}px`;
};

if (root && text && status) {
  let resetTimer = 0;
  const reset = () => {
    clearTimeout(resetTimer);
    status.textContent = "";
  };

  for (const task of tasks) {
    task.addEventListener("click", () => {
      for (const other of tasks) other.setAttribute("aria-pressed", String(other === task));
      slideIndicator(task);
      text.textContent = task.dataset.prompt ?? "";
      reset();
    });
  }

  const copyPrompt = async () => {
    const result = await navigator.clipboard.writeText(text.textContent).then(
      () => "copied" as const,
      () => "failed" as const,
    );
    // Selects the prompt, so that the reader can copy it.
    if (result === "failed") getSelection()?.selectAllChildren(text);
    reset();
    status.textContent = STATUS_TEXT[result];
    resetTimer = window.setTimeout(reset, RESET_DELAY_MS);
    return result;
  };

  for (const control of document.querySelectorAll<HTMLElement>("[data-copy-prompt]")) {
    const note = control.querySelector<HTMLElement>("[data-note]");
    let resultTimer = 0;
    control.addEventListener("click", async (event) => {
      event.preventDefault();
      const result = await copyPrompt();
      if (result === "failed") root.scrollIntoView({ block: "nearest" });
      if (note) {
        note.textContent = result === "copied" ? "Copied" : "Couldn’t copy";
        placeNote(control, note, event.clientY);
      }
      control.dataset.result = result;
      clearTimeout(resultTimer);
      resultTimer = window.setTimeout(() => delete control.dataset.result, RESET_DELAY_MS);
    });
  }
}

export {};
