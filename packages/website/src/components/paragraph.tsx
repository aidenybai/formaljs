import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { justifyHtml } from "../lib/justify-html";

interface ParagraphProps {
  className?: string;
  children: ReactNode;
}

export const Paragraph = (props: ParagraphProps) => (
  <p
    className={props.className}
    dangerouslySetInnerHTML={{ __html: justifyHtml(renderToStaticMarkup(props.children)) }}
  />
);
