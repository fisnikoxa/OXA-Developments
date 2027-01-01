import { defineConfig, type Plugin } from "vite";
import fs from "node:fs";
import path from "node:path";
import { pages, sitemapXml } from "./src/pages";

// Every page is written out as a real HTML file before Vite runs, so each game has its own
// address, search engines and link previews can read it, and the site works without JavaScript.
const root = path.resolve(__dirname, ".site");

function write() {
  fs.rmSync(root, { recursive: true, force: true });
  const input: string[] = [];
  for (const [file, html] of Object.entries(pages())) {
    const to = path.join(root, file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, html);
    input.push(to);
  }
  return input;
}

// A change to the texts or templates restarts the dev server, which writes the pages again.
const restartOnPageChange: Plugin = {
  name: "restart-on-page-change",
  apply: "serve",
  configureServer(server) {
    const watched = ["games.ts", "pages.ts", "auto.json"].map((f) => path.resolve(__dirname, "src", f));
    server.watcher.add(watched);
    server.watcher.on("change", (f) => {
      if (watched.includes(path.resolve(f))) server.restart();
    });
  },
};

const sitemap: Plugin = {
  name: "sitemap",
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml() });
  },
};

// Every page asks for its font right away, so the letters never change while you look at them.
// The home page also asks for the 3D code, so the loading screen is over sooner.
const openingFirst: Plugin = {
  name: "opening-first",
  transformIndexHtml: {
    order: "post",
    handler(_html, ctx) {
      if (!ctx.bundle) return;
      const find = (test: RegExp) => Object.keys(ctx.bundle!).find((f) => test.test(f));
      const scene = ctx.path === "/index.html" && find(/scene-.*\.js$/), font = find(/mona-sans-latin-wdth-normal.*\.woff2$/);
      return [
        ...(scene ? [{ tag: "link", attrs: { rel: "modulepreload", href: `/${scene}` }, injectTo: "head" as const }] : []),
        ...(font ? [{ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `/${font}` }, injectTo: "head" as const }] : []),
      ];
    },
  },
};

export default defineConfig(() => {
  const input = write();
  return {
    root,
    publicDir: path.resolve(__dirname, "public"),
    appType: "mpa" as const,
    resolve: { alias: [{ find: /^\/src\//, replacement: path.resolve(__dirname, "src").replace(/\\/g, "/") + "/" }] },
    server: { port: 8080, fs: { allow: [__dirname] } },
    build: { outDir: path.resolve(__dirname, "dist"), emptyOutDir: true, rollupOptions: { input } },
    plugins: [restartOnPageChange, sitemap, openingFirst],
  };
});
