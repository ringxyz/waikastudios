import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const target = new URL('.publicacion-local/', root);
const { name, version, engines, type, scripts, dependencies } = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));

// The Node server serves its sibling dist directory, which already contains the verified Astro build.
await mkdir(new URL('worker/', target), { recursive: true });
for (const file of ['server.js', 'worker/index.js', 'worker/precios.js']) {
  await copyFile(new URL(file, root), new URL(file, target));
}
const runtime = { name, version, private: true, type, engines, scripts: { start: scripts.start }, dependencies };
await writeFile(new URL('package.json', target), JSON.stringify(runtime, null, 2) + '\n');
console.log('Versión preparada en .publicacion-local/ para ejecutarla con npm start.');
