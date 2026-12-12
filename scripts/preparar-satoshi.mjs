import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { unzipSync } from 'fflate';

// Fontshare supplies the original, unmodified webfonts. Keep binaries out of the public Git repository.
const dir = new URL('../dist/fonts/satoshi/', import.meta.url);
const files = new Map([
  ['Satoshi_Complete/Fonts/WEB/fonts/Satoshi-Variable.woff2', 'Satoshi-Variable.woff2'],
  ['Satoshi_Complete/Fonts/WEB/fonts/Satoshi-VariableItalic.woff2', 'Satoshi-VariableItalic.woff2'],
  ['Satoshi_Complete/License/FFL.txt', 'FFL.txt'],
]);
const source = 'https://api.fontshare.com/v2/fonts/download/satoshi';

async function download() {
  const response = await fetch(source, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Fontshare respondió con ' + response.status);
  return new Uint8Array(await response.arrayBuffer());
}

if (![...files.values()].every(name => existsSync(new URL(name, dir)))) {
  const zip = process.env.SATOSHI_ZIP ? await readFile(process.env.SATOSHI_ZIP) : await download();
  const data = unzipSync(zip, { filter: entry => files.has(entry.name) && entry.originalSize < 2_000_000 });
  await mkdir(dir, { recursive: true });
  for (const [path, name] of files) {
    const bytes = data[path];
    if (!bytes?.length || (name.endsWith('.woff2') && Buffer.from(bytes.subarray(0,4)).toString() !== 'wOF2')) {
      throw new Error('Revisa el paquete oficial de Satoshi. Falta un archivo válido para ' + name);
    }
    await writeFile(new URL(name, dir), bytes);
  }
}
