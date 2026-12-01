// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cambiar por el dominio real antes de publicar.
  site: 'https://zelga.example',
  build: { format: 'directory' },
  vite: {
    build: {
      /* El minificador por defecto mete animation-timeline dentro del atajo
         "animation" (animation: x linear both scroll(root)) y los navegadores
         descartan esa regla: los efectos al hacer scroll desaparecían en la
         versión publicada. esbuild deja las propiedades por separado. */
      cssMinify: 'esbuild',
    },
  },
});
