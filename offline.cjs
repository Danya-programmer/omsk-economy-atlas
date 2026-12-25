const fs = require("fs");
const { outputFiles } = require("esbuild").buildSync({
  stdin: {
    contents:
      "import Home from './app/page.jsx';import {createRoot} from 'react-dom/client';import '@fontsource-variable/inter';import '@fontsource-variable/manrope';import './app/style.css';createRoot(document.querySelector('main-root')).render(<Home/>)",
    resolveDir: process.cwd(),
    loader: "jsx",
  },
  bundle: true,
  jsx: "automatic",
  write: false,
  outfile: "offline.js",
  loader: { ".woff2": "dataurl" },
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
let files = {};
for (const id of ["jobs", "retail", "osm"])
  files["/" + id + ".csv"] =
    "data:text/csv;base64," +
    fs.readFileSync("public/" + id + ".csv").toString("base64");
const js = outputFiles
  .find((x) => x.path.endsWith(".js"))
  .text.replace(/<\/script/gi, "<\\/script");
fs.writeFileSync(
  "Omsk.html",
  '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Анализ данных об экономике Омской области</title><style>' +
    outputFiles.find((x) => x.path.endsWith(".css")).text +
    '</style><body><main-root style="display:block"></main-root><script>' +
    js +
    ";const files=" +
    JSON.stringify(files) +
    ';document.addEventListener("click",e=>{let a=e.target.closest("a[download]");if(a&&files[a.getAttribute("href")]){const n=a.getAttribute("href");a.download=n.slice(1);a.href=files[n];setTimeout(()=>a.href=n,300)}},true)</script></body></html>',
);
