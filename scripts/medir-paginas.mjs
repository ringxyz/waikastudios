import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { parse } from 'parse5';
import { atributo, elementos } from '../src/contenido/html.mjs';

// Mismo conjunto de recursos críticos y nivel de compresión en ambas versiones.
// No representa el tráfico de una visita, ni mide métricas de campo.
const revision = process.argv[2];
if (revision && !/^[a-f0-9]{7,40}$/.test(revision)) throw new Error('Indica el hash de un commit.');
const cache = new Map();
function recurso(file) {
  if (!cache.has(file)) {
    // Las fuentes originales se preparan en la instalación y no se versionan.
    // Usamos el mismo WOFF2 local para comparar ambas revisiones.
    const installedFont = /^fonts\/satoshi\/Satoshi-Variable(?:Italic)?\.woff2$/.test(file);
    const bytes = revision && !installedFont
      ? execFileSync('git', ['show', revision + ':dist/' + file], { maxBuffer: 8 * 1024 * 1024 })
      : readFileSync(join('dist', file));
    const br = /\.(css|js|html|svg)$/.test(file)
      ? brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }).length
      : bytes.length;
    cache.set(file, { bytes, br });
  }
  return cache.get(file);
}
const result = {};
for (const page of ['index', 'onboarding', 'planes', 'trabajos', 'aplicaciones', 'preguntas']) {
  const file = page + '.html';
  const assets = new Set([file]);
  for (const node of elementos(parse(recurso(file).bytes.toString()))) {
    if (node.tagName === 'link' && !['stylesheet', 'preload'].includes(atributo(node, 'rel'))) continue;
    if (node.tagName === 'img' && atributo(node, 'loading') === 'lazy') continue;
    if (!['img', 'script', 'link'].includes(node.tagName)) continue;
    const ref = atributo(node, node.tagName === 'link' ? 'href' : 'src');
    if (!ref) continue;
    const url = new URL(ref, 'https://waikastudios.com/');
    if (url.origin !== 'https://waikastudios.com') throw new Error('Recurso externo en ' + file);
    assets.add(decodeURIComponent(url.pathname.slice(1)));
  }
  const sizes = [...assets].map(recurso);
  result[page] = {
    archivos: assets.size,
    bytes: sizes.reduce((n, r) => n + r.bytes.length, 0),
    brotli: sizes.reduce((n, r) => n + r.br, 0),
    recursos: Object.fromEntries([...assets].map(name => [name, recurso(name).br]))
  };
}
console.log(JSON.stringify(result, null, 2));
