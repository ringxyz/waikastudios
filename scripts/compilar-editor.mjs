import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

export async function compilarEditor(destino) {
  const salida = join(destino, 'keystatic');
  const resultado = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      target: 'es2022',
      rolldownOptions: {
        input: 'src/editor/panel.tsx',
        output: { codeSplitting: false, entryFileNames: 'panel.js' },
      },
    },
  });
  const [entrada, ...resto] = resultado.output;
  if (entrada?.type !== 'chunk' || resto.length) throw Error('Revisar archivos del editor ' + resultado.output.map(f => f.fileName).join(', '));
  const version = createHash('sha256').update(entrada.code).digest('hex').slice(0, 12);
  await mkdir(salida, { recursive: true });
  await writeFile(join(salida, 'panel.js'), entrada.code);
  await writeFile(join(salida, 'index.html'), `<!doctype html>
<html lang="es"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Editar la web · Waika Studios</title>
<script type="module" src="/keystatic/panel.js?v=${version}"></script>
</head><body style="margin:0"><div id="panel"><p>Abriendo Keystatic…</p></div></body></html>
`);
}
