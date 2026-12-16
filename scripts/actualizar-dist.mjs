import { cp, readdir, rm } from 'node:fs/promises';

// Preserve original media and scripts. Replace only the pages and styles produced by Astro.
const from = new URL('../.publicacion-local/dist/', import.meta.url);
const to = new URL('../dist/', import.meta.url);
for (const name of await readdir(from)) {
  if (name.endsWith('.html') || /^styles(?:-[a-z-]+)?\.css$/.test(name) || ['site-ui.js', '_astro', 'keystatic'].includes(name)) {
    const dest = new URL(name, to);
    if (name === '_astro') await rm(dest, { recursive: true, force: true });
    await cp(new URL(name, from), dest, { recursive: true });
  }
}
