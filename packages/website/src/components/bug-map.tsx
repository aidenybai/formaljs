import { IconSearch, IconX } from "@pierre/icons";
import { Link } from "./link";

// src/bug-map/view.ts draws the map, and src/bug-map/search.ts runs the search.
export const BugMap = () => (
  <figure
    id="bug-map"
    aria-label="Map of the bugs TLA-ts found"
    className="group/map relative mt-16 mb-10 flex h-[min(100vw+10rem,44rem)] w-full flex-col text-sm lg:sticky lg:top-0 lg:z-40 lg:my-0 lg:h-svh lg:transition-opacity lg:duration-500 lg:ease-out lg:data-dimmed:opacity-25"
  >
    <div className="relative isolate min-h-0 flex-1 overflow-hidden">
      <p className="absolute inset-0 hidden place-items-center text-muted-foreground group-data-[state=failed]/map:grid">
        <span>
          The map could not load.{" "}
          <Link href="https://www.tla-ts.com/bugs">See the bugs as a list</Link>
        </span>
      </p>
      <canvas
        role="img"
        aria-label="3D map of bugs. Use the arrow keys to rotate."
        tabIndex={0}
        className="relative block size-full cursor-grab touch-pan-y focus:touch-none focus-visible:-outline-offset-2 active:cursor-grabbing group-data-[state=failed]/map:hidden"
      />
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-3 lg:pb-8">
      <div className="invisible pointer-events-auto relative z-40 flex min-w-0 items-center gap-0.5 rounded-full bg-popover p-1 text-muted-foreground shadow-md ring-1 ring-foreground/10 group-data-[state=ready]/map:visible">
        <search className="min-w-0">
          <label className="group/field relative flex items-center">
            <IconSearch className="pointer-events-none absolute left-2.5 size-4" />
            <input
              type="text"
              role="combobox"
              aria-label="Search bugs"
              aria-expanded={false}
              aria-controls="bug-results"
              aria-autocomplete="list"
              placeholder="Search bugs"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              className="h-8 w-72 max-w-full min-w-0 rounded-full bg-transparent pr-8 pl-8.5 text-sm text-foreground outline-none placeholder:text-muted-foreground hover:bg-muted focus:bg-muted pointer-coarse:h-11 pointer-coarse:text-base"
            />
            <kbd
              aria-hidden
              className="pointer-events-none absolute right-2 hidden size-5 place-items-center rounded-sm border font-sans text-xs lg:grid lg:group-focus-within/field:hidden lg:group-has-[input:not(:placeholder-shown)]/field:hidden pointer-coarse:hidden!"
            >
              /
            </kbd>
            <button
              type="button"
              data-clear
              hidden
              aria-label="Clear search"
              className="absolute right-1 grid size-6 cursor-pointer place-items-center rounded-full hover:text-foreground pointer-coarse:right-0 pointer-coarse:size-10"
            >
              <IconX aria-hidden className="size-3.5" />
            </button>
          </label>
          <div
            data-results
            hidden
            className="absolute bottom-full left-1/2 mb-2 w-[min(100vw-1.5rem,26rem)] -translate-x-1/2 overflow-hidden rounded-[0.875rem] bg-popover shadow-lg ring-1 ring-foreground/10"
          >
            <div className="relative before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-1 before:h-8 before:bg-linear-to-b before:from-popover before:opacity-0 before:transition-opacity after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-8 after:bg-linear-to-t after:from-popover after:opacity-0 after:transition-opacity data-above:before:opacity-100 data-below:after:opacity-100">
              <div
                id="bug-results"
                role="listbox"
                aria-label="Bugs"
                className="max-h-[min(11rem,40svh)] scroll-py-8 overflow-y-auto overscroll-contain p-1 empty:hidden lg:max-h-[min(17rem,40svh)]"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t px-4 py-2 text-xs">
              <p role="status" className="min-w-0 truncate" />
              <p aria-hidden className="shrink-0 pointer-coarse:hidden">
                ↑↓ to browse, Enter to open
              </p>
            </div>
          </div>
        </search>
      </div>
    </div>
  </figure>
);
