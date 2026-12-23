import { IconBrandDiscord, IconBrandGithub } from "@pierre/icons";
import { CopyIcon } from "./copy-icon";

const BUTTON_CLASS_NAME =
  "raised relative isolate inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-transparent ps-2 pe-2.5 text-sm whitespace-nowrap select-none before:pointer-events-none before:absolute before:-inset-px before:-z-10 before:rounded-[inherit] before:transition-[scale] before:duration-200 before:ease-(--ease-raise) motion-safe:active:before:scale-[0.985] pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:inset-x-0";

// The ProjectLinks of tla-ts.com. src/agent-prompt.ts copies the prompt.
export const ProjectLinks = () => (
  <div className="flex flex-wrap gap-2 pointer-coarse:gap-3">
    <button
      type="button"
      data-copy-prompt
      className={`group/copy raised-primary text-primary-foreground ${BUTTON_CLASS_NAME}`}
    >
      <CopyIcon />
      Copy agent prompt
    </button>
    <a
      href="https://github.com/aidenybai/formaljs"
      className={`raised-outline text-foreground ${BUTTON_CLASS_NAME}`}
    >
      <IconBrandGithub aria-hidden className="size-4" />
      GitHub
    </a>
    <a
      href="https://discord.gg/8NY56CfQ4M"
      className={`raised-outline text-foreground ${BUTTON_CLASS_NAME}`}
    >
      <IconBrandDiscord aria-hidden className="size-4" />
      Discord
    </a>
  </div>
);
