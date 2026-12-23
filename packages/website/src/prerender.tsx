import { renderToStaticMarkup } from "react-dom/server";
import { NotFound } from "./not-found";
import { Page } from "./page";

export const getHtml = (path: string) =>
  renderToStaticMarkup(path === "/404.html" ? <NotFound /> : <Page />);
