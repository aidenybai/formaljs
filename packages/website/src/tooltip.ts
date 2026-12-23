const CLOSE_DELAY_MS = 100;

const logo = document.getElementById("logo");
const button = logo?.querySelector("button");

if (logo && button) {
  let closeTimer = 0;
  const setOpen = (isOpen: boolean) => {
    clearTimeout(closeTimer);
    logo.toggleAttribute("data-open", isOpen);
  };

  logo.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setOpen(true);
  });
  // The delay lets the pointer cross the gap between the logo and the tooltip.
  logo.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  });
  button.addEventListener("click", (event) => {
    const isMouse = event instanceof PointerEvent && event.pointerType === "mouse";
    setOpen(isMouse || !logo.hasAttribute("data-open"));
  });
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) setOpen(true);
  });
  button.addEventListener("blur", () => setOpen(false));
  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Node && !logo.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}
export {};
