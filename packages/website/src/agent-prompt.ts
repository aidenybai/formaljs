const RESET_DELAY_MS = 1500;
const STATUS_TEXT = { copied: "Copied", failed: "Couldn’t copy. The prompt is selected." };

const root = document.getElementById("agent-prompt");
const text = root?.querySelector("[data-text]");
const status = root?.querySelector("[role=status]");
const tasks = Array.from(root?.querySelectorAll<HTMLButtonElement>("[data-prompt]") ?? []);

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
      text.textContent = task.dataset.prompt ?? "";
      reset();
    });
  }

  root.querySelector("[data-copy]")?.addEventListener("click", async () => {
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
  });
}

export {};
