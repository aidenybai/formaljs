import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  children: ReactNode;
}

export const Section = (props: SectionProps) => (
  <section className="flex flex-col gap-4">
    <h2 className="font-serif text-[1.1875rem] text-balance text-foreground">{props.title}</h2>
    {props.children}
  </section>
);
