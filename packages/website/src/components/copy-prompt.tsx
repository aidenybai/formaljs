interface CopyPromptProps {
  children: string;
}

// src/agent-prompt.ts copies the prompt instead of following the link, and places the note over it.
export const CopyPrompt = (props: CopyPromptProps) => (
  <a
    href="#agent-prompt"
    data-copy-prompt
    className="group/copy rounded-xs text-foreground underline decoration-input decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-faint pointer-coarse:py-1.5"
  >
    {props.children}
    <span
      aria-hidden
      data-note
      className="pointer-events-none absolute inline-block -translate-x-1/2 -translate-y-[calc(100%+2px)] rounded-md bg-popover px-2 py-1 text-xs whitespace-nowrap text-foreground opacity-0 shadow-md ring-1 ring-foreground/10 transition-[opacity,translate] duration-150 ease-out group-data-result/copy:-translate-y-[calc(100%+6px)] group-data-result/copy:opacity-100 motion-reduce:transition-none"
    />
  </a>
);
