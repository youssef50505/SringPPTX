#!/usr/bin/env node
/**
 * Production build: minified, self-contained output in ./dist.
 *
 * Sources stay readable and directly openable; this script produces the
 * artefact that actually gets deployed.
 */
import { transform } from 'esbuild';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');

// Concatenated in order: dependencies first, then the UI layer.
const JS_BUNDLE = { out: 'assets/app.js', inputs: ['deck-core.js','app.js'] };
const CSS_BUNDLE = { out: 'assets/style.css', inputs: ['styles.css'] };
const HTML_FILES = ['index.html'];
const COPY = ['assets'];
// Source reference -> built reference. null removes the tag entirely.
const REWRITE = {'styles.css':'assets/style.css','deck-core.js':null,'app.js':'assets/app.js'};

async function copyRecursive(from, to) {
  const stat = await fsp.stat(from);
  if (stat.isDirectory()) {
    await fsp.mkdir(to, { recursive: true });
    for (const entry of await fsp.readdir(from)) {
      await copyRecursive(path.join(from, entry), path.join(to, entry));
    }
  } else {
    await fsp.mkdir(path.dirname(to), { recursive: true });
    await fsp.copyFile(from, to);
  }
}

const rows = [];
const gzip = (buf) => zlib.gzipSync(buf, { level: 9 }).length;

async function build() {
  await fsp.rm(OUT, { recursive: true, force: true });
  await fsp.mkdir(OUT, { recursive: true });

  if (JS_BUNDLE.inputs.length) {
    const jsSource = JS_BUNDLE.inputs.map((file) => fs.readFileSync(path.join(ROOT, file), 'utf8')).join('\n');
    const js = await transform(jsSource, { loader: 'js', minify: true, target: 'es2020', charset: 'utf8' });
    const jsOut = path.join(OUT, JS_BUNDLE.out);
    await fsp.mkdir(path.dirname(jsOut), { recursive: true });
    await fsp.writeFile(jsOut, js.code);
    rows.push([JS_BUNDLE.out, Buffer.byteLength(jsSource), Buffer.byteLength(js.code)]);
  }

  if (CSS_BUNDLE.inputs.length) {
    const cssSource = CSS_BUNDLE.inputs.map((file) => fs.readFileSync(path.join(ROOT, file), 'utf8')).join('\n');
    const css = await transform(cssSource, { loader: 'css', minify: true, charset: 'utf8' });
    const cssOut = path.join(OUT, CSS_BUNDLE.out);
    await fsp.mkdir(path.dirname(cssOut), { recursive: true });
    await fsp.writeFile(cssOut, css.code);
    rows.push([CSS_BUNDLE.out, Buffer.byteLength(cssSource), Buffer.byteLength(css.code)]);
  }

  for (const file of HTML_FILES) {
    const original = fs.readFileSync(path.join(ROOT, file), 'utf8');
    let html = original;
    for (const [from, to] of Object.entries(REWRITE)) {
      if (to === null) {
        html = html
          .replace(new RegExp(`\\s*<script src="${from}"></script>`, 'g'), '')
          .replace(new RegExp(`\\s*<link[^>]*href="${from}"[^>]*>`, 'g'), '');
      } else {
        html = html.split(`"${from}"`).join(`"${to}"`);
      }
    }
    const outFile = path.join(OUT, file);
    await fsp.mkdir(path.dirname(outFile), { recursive: true });
    await fsp.writeFile(outFile, html);
    rows.push([file, Buffer.byteLength(original), Buffer.byteLength(html)]);
  }

  for (const entry of COPY) {
    await copyRecursive(path.join(ROOT, entry), path.join(OUT, entry));
  }

  console.log('file                 source      built      gzip');
  let before = 0;
  let after = 0;
  let gz = 0;
  for (const [name, src, out] of rows) {
    before += src;
    after += out;
    const bytes = fs.readFileSync(path.join(OUT, name));
    gz += gzip(bytes);
    console.log(`${name.padEnd(20)} ${String(src).padStart(9)}  ${String(out).padStart(9)}  ${String(gzip(bytes)).padStart(8)}`);
  }
  const saved = before === 0 ? 0 : Math.round((1 - after / before) * 100);
  console.log(`\ntotal ${before} -> ${after} bytes (${saved}% smaller), ${gz} bytes gzipped`);
  console.log(`build written to ${path.relative(ROOT, OUT)}/`);
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
