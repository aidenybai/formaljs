import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "./page";

export const getHtml = () => renderToStaticMarkup(<Page />);
