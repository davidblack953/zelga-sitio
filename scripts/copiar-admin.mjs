/* Prepara el panel de administración en public/admin/.
 *
 * Se autohospeda a propósito: el bundle de Sveltia pide su tipografía y sus
 * iconos a un CDN, y sin ellos los iconos se ven como palabras sueltas. Acá
 * se copian las mismas fuentes desde node_modules y se reescriben las URLs,
 * así el panel funciona igual sin conexión. Correr con: npm run admin
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const DESTINO = 'public/admin';
const BUNDLE = 'node_modules/@sveltia/cms/dist/sveltia-cms.js';

const FUENTES = [
  {
    desde: 'node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
    como: 'source-sans-3.woff2',
    cdn: /https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/source-sans-3:vf@[\d.]+\/latin-wght-normal\.woff2/g,
  },
  {
    desde: 'node_modules/@fontsource-variable/material-symbols-outlined/files/material-symbols-outlined-latin-wght-normal.woff2',
    como: 'material-symbols.woff2',
    cdn: /https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/material-symbols-outlined:vf@[\d.]+\/latin-wght-normal\.woff2/g,
  },
];

await mkdir(`${DESTINO}/fonts`, { recursive: true });

let codigo = await readFile(BUNDLE, 'utf8');
let reemplazos = 0;

for (const f of FUENTES) {
  await copyFile(f.desde, `${DESTINO}/fonts/${f.como}`);
  const antes = codigo;
  codigo = codigo.replace(f.cdn, `/admin/fonts/${f.como}`);
  if (codigo !== antes) reemplazos++;
  else console.warn(`Aviso: no se encontró la URL de ${f.como}. Puede que Sveltia haya cambiado de versión de fuente.`);
}

await writeFile(`${DESTINO}/sveltia-cms.js`, codigo);
console.log(`Panel listo en ${DESTINO}/ (${reemplazos} de ${FUENTES.length} fuentes servidas en local)`);
