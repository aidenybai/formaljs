import { type Bug, bugs } from "./scene";
import { BUGS_URL, createLogo } from "./bug-link";

const MAX_ROWS = 100;
const ROW_CLASS_NAME =
  "group/row block scroll-my-1 rounded-lg px-3 py-1.5 outline-none aria-selected:bg-foreground/8";

interface SearchProps {
  figure: HTMLElement;
  showMatches: (matches: Bug[], isSearching: boolean) => void;
  spotlight: (bug: Bug | undefined) => void;
}

const getTerms = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);

// Puts the bugs of the project that the reader named first, then the most popular projects.
const findBugs = (query: string) => {
  const terms = getTerms(query);
  const getRank = (project: string) => {
    const name = project.toLowerCase();
    if (terms.length === 0 || name === terms.join(" ")) return 0;
    if (name.startsWith(terms[0])) return 1;
    return terms.some((term) => name.includes(term)) ? 2 : 3;
  };
  return bugs
    .filter((bug) => {
      const text = `${bug.project} ${bug.title}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .toSorted(
      (first, second) =>
        getRank(first.project) - getRank(second.project) ||
        second.stars - first.stars ||
        first.project.localeCompare(second.project),
    );
};

const appendMarked = (element: HTMLElement, text: string, terms: string[]) => {
  const pattern = terms.map((term) => term.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const parts = pattern ? text.split(new RegExp(`(${pattern})`, "i")) : [text];
  for (const [index, part] of parts.entries()) {
    if (index % 2 === 0) {
      element.append(part);
      continue;
    }
    const mark = document.createElement("mark");
    mark.className = "bg-transparent font-medium text-foreground";
    mark.textContent = part;
    element.append(mark);
  }
};

const createRow = (bug: Bug, index: number, terms: string[], isNamed: boolean) => {
  const row = document.createElement("a");
  row.id = `bug-result-${index}`;
  row.role = "option";
  row.tabIndex = -1;
  row.href = `${BUGS_URL}/${bug.slug}`;
  row.className = ROW_CLASS_NAME;
  row.setAttribute("aria-selected", "false");
  const title = bug.title.replaceAll("`", "");
  row.setAttribute("aria-label", `${bug.project}. ${title}`);
  if (isNamed) {
    const name = document.createElement("span");
    name.className = "flex items-center gap-1.5 text-sm text-foreground";
    const logo = createLogo(bug);
    if (logo) name.append(logo);
    const project = document.createElement("span");
    project.className = "truncate";
    project.textContent = bug.project;
    name.append(project);
    row.append(name);
  }
  const summary = document.createElement("span");
  summary.className = "line-clamp-2 text-xs/5 text-muted-foreground";
  appendMarked(summary, title, terms);
  row.append(summary);
  return row;
};

export const mountSearch = (props: SearchProps) => {
  const search = props.figure.querySelector("search");
  const input = props.figure.querySelector("input");
  const clear = search?.querySelector<HTMLButtonElement>("[data-clear]");
  const panel = search?.querySelector<HTMLElement>("[data-results]");
  const list = search?.querySelector<HTMLElement>("[role=listbox]");
  const status = search?.querySelector("[role=status]");
  if (!search || !input || !clear || !panel || !list || !status) return;

  let matches: Bug[] = [];
  let active = -1;

  const setActive = (next: number) => {
    list.children[active]?.setAttribute("aria-selected", "false");
    active = next;
    const row = list.children[active];
    row?.setAttribute("aria-selected", "true");
    if (row) input.setAttribute("aria-activedescendant", row.id);
    else input.removeAttribute("aria-activedescendant");
  };

  // Fades the edges of the list where there are more rows to scroll to.
  const updateFade = () => {
    const below = list.scrollHeight - list.clientHeight - list.scrollTop;
    list.parentElement?.toggleAttribute("data-above", list.scrollTop > 1);
    list.parentElement?.toggleAttribute("data-below", below > 1);
  };

  const setOpen = (isOpen: boolean) => {
    panel.hidden = !isOpen;
    input.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) updateFade();
    else props.spotlight(undefined);
  };

  const update = () => {
    const query = input.value.trim();
    const terms = getTerms(query);
    matches = findBugs(query);
    clear.hidden = input.value === "";
    props.showMatches(matches, query !== "");
    active = -1;
    list.replaceChildren(
      ...matches
        .slice(0, MAX_ROWS)
        .map((bug, index) =>
          createRow(bug, index, terms, matches[index - 1]?.project !== bug.project),
        ),
    );
    list.scrollTop = 0;
    // Enter opens the row that's selected.
    setActive(query && matches.length > 0 ? 0 : -1);
    const count = matches.length.toLocaleString("en-US");
    if (matches.length === 0) status.textContent = `No bugs match “${query}”`;
    else if (matches.length > MAX_ROWS) status.textContent = `First ${MAX_ROWS} of ${count} bugs`;
    else status.textContent = matches.length === 1 ? "1 bug" : `${count} bugs`;
  };

  const getRow = (event: Event) => {
    const row = event.target instanceof Element && event.target.closest("[role=option]");
    return row ? Array.from(list.children).indexOf(row) : -1;
  };

  input.addEventListener("input", () => {
    update();
    setOpen(true);
  });
  input.addEventListener("focus", () => setOpen(true));
  input.addEventListener("click", () => setOpen(true));
  input.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (input.value === "") {
        setOpen(false);
        input.blur();
        return;
      }
      input.value = "";
      update();
      setOpen(true);
      return;
    }
    if (event.key === "Enter") {
      const row = list.children[active];
      if (panel.hidden || !(row instanceof HTMLAnchorElement)) return;
      if (event.metaKey || event.ctrlKey) window.open(row.href, "_blank", "noopener");
      else location.assign(row.href);
      return;
    }
    const step = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    const count = list.children.length;
    if (step === 0 || count === 0) return;
    event.preventDefault();
    setOpen(true);
    setActive(active === -1 && step < 0 ? count - 1 : (active + step + count) % count);
    list.children[active].scrollIntoView({ block: "nearest" });
    props.spotlight(matches[active]);
  });

  // Keeps the focus in the input while the reader uses the list.
  panel.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("pointermove", (event) => {
    const index = getRow(event);
    if (event.pointerType !== "mouse" || index === -1 || index === active) return;
    setActive(index);
    props.spotlight(matches[index]);
  });
  list.addEventListener("scroll", updateFade, { passive: true });
  list.addEventListener("pointerleave", () => props.spotlight(undefined));
  clear.addEventListener("click", () => {
    input.value = "";
    update();
    setOpen(true);
    input.focus();
  });
  search.addEventListener("focusout", (event) => {
    if (!(event.relatedTarget instanceof Node) || !search.contains(event.relatedTarget))
      setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    const isTyping =
      event.target instanceof HTMLElement && event.target.closest("input, textarea, select");
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isTyping) return;
    event.preventDefault();
    input.focus();
    input.select();
  });

  update();
};
