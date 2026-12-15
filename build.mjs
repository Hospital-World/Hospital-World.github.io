import { build, context } from "esbuild";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const dev = process.argv.includes("--dev");
async function compile() {
  const common = {
    bundle: true,
    format: "esm",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  };
  await build({
    ...common,
    platform: "node",
    packages: "external",
    entryPoints: ["src/server.jsx"],
    outfile: ".cache/server.mjs",
  });
  const { render, routes } = await import(
    pathToFileURL(".cache/server.mjs") + "?v=" + Date.now()
  );
  const out = ".cache/next";
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.cpSync("assets", out + "/assets", { recursive: true });
  await build({
    ...common,
    entryPoints: ["src/client.jsx"],
    outfile: out + "/app.js",
    minify: !dev,
  });
  fs.writeFileSync(out + "/.nojekyll", "");
  for (const [route, title] of Object.entries(routes)) {
    const base = route ? "../".repeat(route.split("/").length) : "./";
    fs.mkdirSync(out + "/" + route, { recursive: true });
    fs.writeFileSync(
      out + "/" + route + "/index.html",
      `<!doctype html><html lang="en" data-theme="dark"><head><meta name="color-scheme" content="dark"><meta charset="utf-8"><base href="${base}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Hospital World</title><meta name="description" content="Hospital World explores healthcare AI benchmarks, hospital software and real-world data research."><link rel="icon" href="assets/icon.svg?v=2"><link rel="stylesheet" href="assets/style.css"></head><body><div id="app" data-route="${route}">${render(route)}</div><script type="module" src="app.js"></script></body></html>`,
    );
  }
  // Static redirects also work under a GitHub Pages project prefix.
  for (const route of Object.keys(routes)) {
    const [section, ...rest] = route.split("/");
    const aliases = { software: ["systems", "saas"], blog: ["research"] };
    for (const legacy of aliases[section] ?? []) {
      const dir = [out, legacy, ...rest].join("/");
      const target = "../".repeat(1 + rest.length) + route + "/";
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        dir + "/index.html",
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="dark"><title>Hospital World</title><script>location.replace("${target}" + location.search + location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript></head><body><a href="${target}">Continue</a></body></html>`,
      );
    }
  }
  fs.rmSync("dist", { recursive: true, force: true });
  fs.renameSync(out, "dist");
  console.log("Built", Object.keys(routes).length, "pages");
}
await compile();
if (dev) {
  const server = await context({ entryPoints: [], outdir: "dist" });
  const { port } = await server.serve({
    host: "127.0.0.1",
    port: Number(process.env.PORT || 4173),
    servedir: "dist",
  });
  console.log("http://127.0.0.1:" + port);
  let timer,
    queue = Promise.resolve();
  for (const dir of ["src", "assets"])
    fs.watch(dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        queue = queue.then(compile).catch(console.error);
      }, 230);
    });
}
