import type { ReactNode } from "react";

interface LinkProps {
  href: string;
  children: ReactNode;
}

export const Link = (props: LinkProps) => (
  <a
    href={props.href}
    className="rounded-xs text-foreground underline decoration-input decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-faint pointer-coarse:py-1.5"
  >
    {props.children}
  </a>
);
