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

if (root && text && status) {
  let resetTimer = 0;
  const reset = () => {
    clearTimeout(resetTimer);
    delete root.dataset.copy;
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
    root.dataset.copy = result;
    status.textContent = STATUS_TEXT[result];
    resetTimer = window.setTimeout(reset, RESET_DELAY_MS);
    return result;
  };
  root.querySelector("[data-copy]")?.addEventListener("click", copyPrompt);

  const link = document.querySelector<HTMLElement>("[data-copy-prompt]");
  const note = link?.querySelector("[data-note]");
  let noteTimer = 0;
  link?.addEventListener("click", async (event) => {
    event.preventDefault();
    const result = await copyPrompt();
    if (result === "failed") root.scrollIntoView({ block: "center" });
    if (note) note.textContent = result === "copied" ? "Copied" : "Couldn’t copy";
    link.dataset.result = result;
    clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => delete link.dataset.result, RESET_DELAY_MS);
  });
}

export {};
