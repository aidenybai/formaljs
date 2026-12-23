// src/tooltip.ts opens and closes the tooltip.
export const Logo = () => (
  <div id="logo" className="group/logo relative flex">
    <button
      type="button"
      aria-label="About the ∀ symbol"
      aria-describedby="logo-tooltip"
      className="relative cursor-help touch-manipulation after:absolute after:-inset-2.5"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6">
        <path fill="#f7df1e" d="M0 0h24v24H0z" />
        <path
          fill="none"
          stroke="#000"
          strokeWidth="2.4"
          strokeMiterlimit="1.5"
          d="M8.2 7.2L14.5 20.32L20.8 7.2M10.6 11.79H18.4"
        />
      </svg>
    </button>
    <div
      id="logo-tooltip"
      role="tooltip"
      className="invisible absolute top-full left-0 z-20 mt-2.5 w-64 origin-[12px_0] scale-96 rounded-lg border bg-popover px-3.5 py-3 text-sm text-pretty text-muted-foreground opacity-0 shadow-lg transition-[opacity,scale,visibility] duration-150 ease-out group-data-open/logo:visible group-data-open/logo:scale-100 group-data-open/logo:opacity-100 motion-reduce:scale-100"
    >
      <p className="text-foreground">∀ means &ldquo;for all&rdquo;</p>
      <p className="mt-1">
        In logic, it says something is true in every case, not only the ones you tested.
      </p>
    </div>
  </div>
);
