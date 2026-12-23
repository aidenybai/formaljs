import { IconCheck, IconCopy, IconX } from "@pierre/icons";

const GUIDE_URL = "https://formaljs.com/llms.txt";
const TASKS = [
  { label: "Formalize", prompt: `Read ${GUIDE_URL} and formalize a package with me.` },
  { label: "Audit", prompt: `Read ${GUIDE_URL} and audit a model with me.` },
  { label: "Submit", prompt: `Read ${GUIDE_URL} and submit the model I wrote.` },
];
const COPY_ICONS = [
  {
    Icon: IconCopy,
    className:
      "group-data-[copy=copied]/prompt:scale-50 group-data-[copy=copied]/prompt:opacity-0 group-data-[copy=failed]/prompt:scale-50 group-data-[copy=failed]/prompt:opacity-0",
  },
  {
    Icon: IconCheck,
    className:
      "scale-50 opacity-0 group-data-[copy=copied]/prompt:scale-100 group-data-[copy=copied]/prompt:opacity-100",
  },
  {
    Icon: IconX,
    className:
      "scale-50 opacity-0 group-data-[copy=failed]/prompt:scale-100 group-data-[copy=failed]/prompt:opacity-100",
  },
];

// The Prompt and ToggleGroup of tla-ts.com. src/agent-prompt.ts handles the buttons.
export const AgentPrompt = () => (
  <div id="agent-prompt" className="group/prompt flex flex-col gap-3">
    <div
      role="group"
      aria-label="What your agent should do"
      className="flex w-fit shrink-0 items-center rounded-full bg-muted p-0.5"
    >
      {TASKS.map((task, index) => (
        <button
          key={task.label}
          type="button"
          data-prompt={task.prompt}
          aria-pressed={index === 0}
          className="relative inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-xs text-foreground/80 outline-none hover:text-foreground focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-faint focus-visible:outline-solid aria-pressed:text-foreground motion-safe:active:not-aria-pressed:scale-[0.985] dark:text-muted-foreground dark:aria-pressed:text-foreground forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:-outline-offset-2 forced-colors:aria-pressed:outline-[Highlight] forced-colors:aria-pressed:outline-solid pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2"
        >
          {index === 0 && (
            <span
              data-indicator
              className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-black/5 dark:bg-input dark:ring-white/10"
            />
          )}
          <span className="relative flex">{task.label}</span>
        </button>
      ))}
    </div>
    <div className="flex items-start gap-2 rounded-[14px] bg-card py-1.5 pr-1.5 pl-4 shadow-raised forced-colors:border">
      <p data-text className="min-w-0 flex-1 py-1.5 text-sm wrap-anywhere text-foreground">
        {TASKS[0].prompt}
      </p>
      <button
        type="button"
        data-copy
        aria-label="Copy the prompt"
        className="raised raised-outline relative isolate inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:transition-[scale] before:duration-200 before:ease-(--ease-raise) motion-safe:active:before:scale-[0.985] pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
      >
        <span aria-hidden className="grid size-4 place-items-center">
          {COPY_ICONS.map(({ Icon, className }) => (
            <span
              key={className}
              className={`col-start-1 row-start-1 flex transition-[opacity,scale] duration-200 ease-out motion-reduce:scale-100 ${className}`}
            >
              <Icon />
            </span>
          ))}
        </span>
      </button>
    </div>
    <span role="status" className="sr-only" />
  </div>
);
