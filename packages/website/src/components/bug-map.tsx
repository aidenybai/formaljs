import { IconSearch } from "@pierre/icons";
import type { ReactNode } from "react";
import { Link } from "./link";

const PAUSE_BARS = [
  "[clip-path:polygon(15.6%_12.5%,43.75%_12.5%,43.75%_87.5%,15.6%_87.5%)] group-data-paused/map:[clip-path:polygon(25%_12%,56.25%_29.7%,56.25%_70.3%,25%_88%)]",
  "[clip-path:polygon(56.25%_12.5%,84.4%_12.5%,84.4%_87.5%,56.25%_87.5%)] group-data-paused/map:[clip-path:polygon(56.25%_29.7%,92%_50%,92%_50%,56.25%_70.3%)]",
];

interface ControlProps {
  action: string;
  label: string;
  className?: string;
  children: ReactNode;
}

const Control = (props: ControlProps) => (
  <button
    type="button"
    data-action={props.action}
    aria-label={props.label}
    className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-full not-disabled:hover:bg-muted not-disabled:hover:text-foreground disabled:cursor-default disabled:opacity-50 pointer-coarse:size-11 ${props.className ?? ""}`}
  >
    {props.children}
  </button>
);

interface IconProps {
  path: string;
  viewBox?: string;
}

const Icon = (props: IconProps) => (
  <svg aria-hidden viewBox={props.viewBox ?? "0 0 16 16"} className="size-4 fill-current">
    <path fillRule="evenodd" clipRule="evenodd" d={props.path} />
  </svg>
);

// src/bug-map/view.ts draws the map and handles the controls.
export const BugMap = () => (
  <figure
    id="bug-map"
    aria-label="Map of the bugs TLA-ts found"
    className="group/map relative mt-16 mb-10 flex h-[min(100vw+10rem,44rem)] w-full flex-col text-sm lg:sticky lg:top-0 lg:my-0 lg:h-svh"
  >
    <search className="invisible relative z-20 mx-auto w-full max-w-[644px] px-6 group-data-[state=ready]/map:visible lg:max-w-[31rem] lg:pt-20">
      <label className="relative flex items-center">
        <IconSearch className="pointer-events-none absolute left-3 size-4 text-faint" />
        <input
          type="search"
          aria-label="Search bugs"
          placeholder="Search bugs"
          autoComplete="off"
          className="h-9 w-full min-w-0 rounded-lg border bg-card pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-faint focus-visible:outline-solid pointer-coarse:h-11 pointer-coarse:text-base [&::-webkit-search-cancel-button]:appearance-none"
        />
      </label>
      <div
        data-results
        hidden
        className="absolute inset-x-6 top-full mt-2 overflow-hidden rounded-[0.875rem] border bg-popover shadow-md"
      >
        <ul />
        <p role="status" className="px-4 py-2.5 text-xs wrap-anywhere text-muted-foreground" />
      </div>
    </search>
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
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-6 lg:pb-8">
      <div
        role="group"
        aria-label="Map controls"
        className="invisible pointer-events-auto flex items-center gap-0.5 rounded-full bg-popover p-1 text-muted-foreground shadow-md ring-1 ring-foreground/10 group-data-[state=ready]/map:visible"
      >
        <Control action="rotate" label="Pause rotation" className="motion-reduce:hidden">
          <span aria-hidden className="relative size-4">
            {PAUSE_BARS.map((shape) => (
              <span
                key={shape}
                className={`absolute inset-0 bg-current transition-[clip-path] duration-300 ease-out forced-colors:bg-[ButtonText] ${shape}`}
              />
            ))}
          </span>
        </Control>
        <Control action="zoom-in" label="Zoom in">
          <Icon path="M8 3a.75.75 0 0 1 .75.75v3.5h3.5a.75.75 0 0 1 0 1.5h-3.5v3.5a.75.75 0 0 1-1.5 0v-3.5h-3.5a.75.75 0 0 1 0-1.5h3.5v-3.5A.75.75 0 0 1 8 3" />
        </Control>
        <Control action="zoom-out" label="Zoom out">
          <Icon path="M13 8a.75.75 0 0 0-.75-.75h-8.5a.75.75 0 0 0 0 1.5h8.5A.75.75 0 0 0 13 8" />
        </Control>
        <Control action="reset" label="Reset view">
          <Icon
            viewBox="0 0 18 16"
            path="M6.97 7.97a.75.75 0 1 1 1.06 1.06L5.56 11.5h1.69a.75.75 0 0 1 0 1.5h-3.5a.75.75 0 0 1-.75-.75v-3.5a.75.75 0 0 1 1.5 0v1.69zM14.25 3a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5.56l-2.47 2.47a.75.75 0 1 1-1.06-1.06l2.47-2.47h-1.69a.75.75 0 0 1 0-1.5zM15.25 0A2.75 2.75 0 0 1 18 2.75v10.5A2.75 2.75 0 0 1 15.25 16H2.75A2.75 2.75 0 0 1 0 13.25V2.75A2.75 2.75 0 0 1 2.75 0zM2.75 1.5c-.69 0-1.25.56-1.25 1.25v10.5c0 .69.56 1.25 1.25 1.25h12.5c.69 0 1.25-.56 1.25-1.25V2.75c0-.69-.56-1.25-1.25-1.25z"
          />
        </Control>
      </div>
    </div>
  </figure>
);
