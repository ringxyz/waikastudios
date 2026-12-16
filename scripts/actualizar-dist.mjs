import { cp, readdir } from 'node:fs/promises';

// Preserve original media and scripts. Replace only the pages and styles produced by Astro.
const from = new URL('../.publicacion-local/dist/', import.meta.url);
const to = new URL('../dist/', import.meta.url);
for (const name of await readdir(from)) {
  if (name.endsWith('.html') || ['styles.css', 'site-ui.js', '_astro', 'keystatic'].includes(name)) {
    await cp(new URL(name, from), new URL(name, to), { recursive: true });
  }
}
