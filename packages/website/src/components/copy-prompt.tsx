interface CopyPromptProps {
  children: string;
}

// src/agent-prompt.ts copies the prompt instead of following the link.
export const CopyPrompt = (props: CopyPromptProps) => (
  <a
    href="#agent-prompt"
    data-copy-prompt
    className="group/copy relative rounded-xs text-foreground underline decoration-input decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-faint pointer-coarse:py-1.5"
  >
    {props.children}
    <span
      aria-hidden
      data-note
      className="pointer-events-none absolute bottom-full left-1/2 mb-1 inline-block -translate-x-1/2 translate-y-1 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background opacity-0 transition-[opacity,translate] duration-150 ease-out group-data-result/copy:translate-y-0 group-data-result/copy:opacity-100 motion-reduce:translate-y-0"
    />
  </a>
);
