import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite-plus";

const ROOT = '<div id="root"></div>';
const STYLESHEET = /<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/;

const fillRoot = async (html: string, path: string, server: ViteDevServer) => {
  const page = await server.ssrLoadModule("/src/prerender.tsx");
  return html.replace(ROOT, () => `<div id="root">${page.getHtml(path)}</div>`);
};

// Renders the page to static HTML. Only the bug map, the tooltip and the copy button ship JavaScript.
const prerender = (): Plugin => ({
  name: "prerender",
  hotUpdate(update) {
    if (update.file.endsWith(".tsx")) update.server.ws.send({ type: "full-reload" });
  },
  transformIndexHtml: {
    order: "post",
    async handler(html, context) {
      if (context.server) return fillRoot(html, context.path, context.server);
      const server = await createServer({
        server: { middlewareMode: true },
        appType: "custom",
        cacheDir: "node_modules/.vite-prerender",
      });
      const page = await fillRoot(html, context.path, server);
      await server.close();
      const preloads = Object.values(context.bundle ?? {})
        .filter((asset) => asset.fileName.endsWith(".woff2"))
        .map(
          (asset) =>
            `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${asset.fileName}">`,
        );
      return page
        .replace("</head>", () => `${preloads.join("")}</head>`)
        .replace(STYLESHEET, (link, fileName) => {
          const styles = context.bundle?.[fileName];
          return styles?.type === "asset" ? `<style>${styles.source}</style>` : link;
        });
    },
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss(), prerender()],
  // Node can't import the icons, because the package leaves out file extensions.
  ssr: { noExternal: ["@pierre/icons"] },
  // The page preloads its fonts, so they must stay files.
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { input: ["index.html", "404.html", "video.html"] },
  },
});
